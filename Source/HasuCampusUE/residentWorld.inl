// The walk mesh contains tall blocking faces around low furniture. A lens
// should see across a desk. Use only opaque source geometry from this room.
namespace WalkResidents
{
struct FRoomSight
{
    struct FTriangle
    {
        int16 P[9];
        FVector3f At(int32 N) const
        {
            return FVector3f(float(P[N]), float(P[N + 1]), float(P[N + 2])) * .1f;
        }
    };
    static_assert(sizeof(FTriangle) == 18);
    struct FBranch
    {
        FBox3f Box{ForceInit};
        int32 First = 0, Count = 0, Skip = 0;
    };
    TArray<FTriangle> Faces;
    TArray<FBranch> Tree;
    FString Id;
    FVector Anchor = FVector::ZeroVector;
    // Contiguous pre-order nodes. Skip points to the first node outside
    // this branch. No allocations or recursive calls during camera motion.
    FBox3f Build(int32 Start, int32 Count)
    {
        const int32 Slot = Tree.AddDefaulted();
        FBox3f Bounds(ForceInit);
        if (Count > 32)
        {
            const int32 Left = Count / 2;
            Bounds = Build(Start, Left);
            Bounds += Build(Start + Left, Count - Left);
        }
        else
        {
            for (int32 I = Start; I < Start + Count; ++I)
            {
                const FTriangle& T = Faces[I];
                Bounds += T.At(0);
                Bounds += T.At(3);
                Bounds += T.At(6);
            }
            Tree[Slot].First = Start;
            Tree[Slot].Count = Count;
        }
        Tree[Slot].Box = Bounds.ExpandBy(.12f);
        Tree[Slot].Skip = Tree.Num();
        return Bounds;
    }
    void Load(const FString& Name, const FVector& Home)
    {
        if (Id == Name)
            return;
        Id = Name;
        Anchor = Home;
        Faces.Reset();
        Tree.Reset();
        const FString Path = Root() / Name / TEXT("sight.bin");
        const int64 Length = IFileManager::Get().FileSize(*Path);
        FReader Src;
        uint32 Magic = 0, Count = 0;
        if (Length < 8 || Length > 4500008 || !FFileHelper::LoadFileToArray(Src.Bytes, *Path) || !Src.Number(Magic) ||
            Magic != 0x31434c48 || !Src.Number(Count) || !Count || Count > 250000 ||
            Length != 8 + int64(Count) * 18 || !Src.List(Faces, int32(Count)))
            return;
        Tree.Reserve(Count / 8 + 2);
        Build(0, Faces.Num());
    }
    float Cast(const FVector3f& Origin, const FVector3f& Ray, float Limit) const
    {
        const FVector3f End = Origin + Ray;
        const FVector3f Inverse = Ray.Reciprocal();
        for (int32 I = 0; I < Tree.Num();)
        {
            const auto& Node = Tree[I++];
            if (!FMath::LineBoxIntersection(Node.Box, Origin, End, Ray, Inverse))
            {
                I = Node.Skip;
                continue;
            }
            for (int32 J = Node.First; J < Node.First + Node.Count; ++J)
            {
                const auto& Face = Faces[J];
                const FVector3f A = Face.At(0);
                const FVector3f E = Face.At(3) - A, F = Face.At(6) - A;
                const FVector3f P = Ray ^ F;
                const float Det = E | P;
                if (FMath::Abs(Det) < .0001f)
                    continue;
                const FVector3f S = Origin - A;
                const float U = (S | P) / Det;
                if (U < 0.f || U > 1.f)
                    continue;
                const FVector3f Q = S ^ E;
                const float V = (Ray | Q) / Det;
                if (V < 0.f || U + V > 1.f)
                    continue;
                const float T = (F | Q) / Det;
                if (T > 0.f && T < Limit)
                    Limit = T;
            }
        }
        return Limit;
    }
    bool Shorten(const FVector& Focus, const FVector& Desired, FVector& Out) const
    {
        if (Tree.IsEmpty())
            return false;
        const FVector Delta = Desired - Focus;
        const double Length = Delta.Size();
        if (Length < 1.)
        {
            Out = Focus;
            return true;
        }
        // Follow the centre and the four edges of the near plane. This
        // keeps a corner or shelf out of the image as the player rotates.
        FVector Right, Up;
        (Delta / Length).FindBestAxisVectors(Right, Up);
        const FVector3f From(Focus - Anchor), Ray(Delta);
        float T = Cast(From, Ray, 1.f);
        for (const auto& Offset : {Right * 9., Right * -9., Up * 9., Up * -9.})
            T = Cast(From, Ray + FVector3f(Offset), T);
        // Room doors can be open. Keep the camera inside this room even
        // when the sight line continues all the way into the corridor.
        if (Desired.X * Anchor.X < 0. || FMath::Abs(Desired.X) < 150.)
        {
            if (FMath::Abs(Delta.X) > 1.)
                T = FMath::Min(T, float((FMath::Sign(Anchor.X) * 145. - Focus.X) / Delta.X));
        }
        Out = Focus + Delta * (T >= 1.f ? 1. : FMath::Max(0., double(T) - 10. / Length));
        return true;
    }
};
} // namespace WalkResidents
struct FResidentWorld
{
    TMap<FString, WalkResidents::FSpot> Places;
    TMap<FString, TUniquePtr<WalkResidents::FResident>> Visible;
    TStrongObjectPtr<UMaterialInterface> Surface, Eyes;
    IImageWrapperModule* ImageReader = nullptr;
    WalkResidents::FRoomSight Sight;
    bool UseSight = false;
    int64 RetiredBytes = 0;
    FString Near;
    WalkResidents::FDoc Tables;
    TMap<FString,WalkResidents::FMovement> Motion;
};
FWalkResidents::FWalkResidents() : Data(MakeUnique<FResidentWorld>())
{
    using namespace WalkResidents;
    FString Doc;
    TArray<TSharedPtr<FJsonValue>> Rows;
    if (!FFileHelper::LoadFileToString(Doc, *(Root() / TEXT("places.json"))) ||
        !FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(Doc), Rows) || Rows.Num() != 12)
        return;
    for (auto& Row : Rows)
    {
        if (!Row.IsValid() || Row->Type != EJson::Object)
            return;
        const auto Obj = Row->AsObject();
        FString Id;
        double X = 0., Z = 0., Yaw = 0., HeightM = 0.;
        const TArray<TSharedPtr<FJsonValue>>* Fits = nullptr;
        if (!Obj->TryGetStringField(TEXT("id"), Id) || !LocalKey(Id) || !Obj->TryGetNumberField(TEXT("x"), X) ||
            !Obj->TryGetNumberField(TEXT("z"), Z) || !Obj->TryGetNumberField(TEXT("height"), HeightM) ||
            !Obj->TryGetNumberField(TEXT("yaw"), Yaw) || !Obj->TryGetArrayField(TEXT("fits"), Fits) || HeightM < 1. ||
            HeightM > 2. || !FMath::IsFinite(X + Z + Yaw + HeightM) || FMath::Abs(X) > 10. || FMath::Abs(Z) > 70. ||
            FMath::Abs(Yaw) > 7.)
            return;
        auto& Spot = Data->Places.FindOrAdd(Id);
        Spot.Feet = FVector(X * 100., Z * 100., 0.);
        Spot.Yaw = Yaw;
        Spot.Height = HeightM;
        for (const auto& Entry : *Fits)
        {
            FString Code;
            if (Entry->TryGetString(Code) && LocalKey(Code) && Code.IsNumeric() && Code.Len() == 4)
                Spot.Fits.Add(Code);
        }
    }
    Data->Tables=LoadMotionTable(Root()/TEXT("motion.json"));
    if(!Data->Tables)return;
    for(const auto& Pair:Data->Places)Data->Motion.Add(Pair.Key).Restore(Pair.Key,Pair.Value);
    Data->Surface.Reset(LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Hasu/Materials/M_Resident.M_Resident")));
    Data->Eyes.Reset(
        LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Hasu/Materials/M_ResidentShine.M_ResidentShine")));
    Data->ImageReader = &FModuleManager::LoadModuleChecked<IImageWrapperModule>(TEXT("ImageWrapper"));
    UE_LOG(LogResidents, Log, TEXT("Campus wardrobe %d residents, materials=%d"), Data->Places.Num(),
           int32(Data->Surface.IsValid() && Data->Eyes.IsValid()));
}
FWalkResidents::~FWalkResidents() = default;
bool FWalkResidents::IsCampus(const FString& Map)
{
    return Map == TEXT("L_campus") || Map.StartsWith(TEXT("L_room_"));
}
void FWalkResidents::Tick(ACharacter* Walker, const FString& Map, const FString& PlayerId, bool HideHead,
                          const FLinearColor& Ink)
{
    using namespace WalkResidents;
    if (!Walker || !IsCampus(Map) || !Data->ImageReader || !Data->Surface.IsValid() || !Data->Eyes.IsValid())
        return;
    UWorld* U = Walker->GetWorld();
    const FVector Feet =
        Walker->GetActorLocation() - FVector(0., 0., Walker->GetCapsuleComponent()->GetScaledCapsuleHalfHeight());
    Data->Near.Reset();
    Data->UseSight = false;
    for (const auto& Pair : Data->Places)
    {
        const auto& Id = Pair.Key;
        const bool Gate = Id == TEXT("maika"), Active = Id == PlayerId;
        const FVector Pos = Pair.Value.Feet;
        const double Distance = FVector::Dist2D(Pos, Feet);
        const bool Dorm = Map == TEXT("L_room_dorm2f") && !Gate && Feet.X * Pos.X > 0 &&
                          FMath::Abs(Feet.Y - Pos.Y) < 167. && FMath::Abs(Feet.X) > 92.;
        if (Dorm && !PlayerId.IsEmpty() && FMath::Abs(Feet.X) > 140.)
        {
            Data->Sight.Load(Id, Pos);
            Data->UseSight = true;
        }
        // The dorms have separate rooms, do not offer control through walls.
        const bool Existing = Data->Visible.Contains(Id);
        const bool Close = Gate ? Map == TEXT("L_campus") && Distance < (Existing ? 5600. : 4800.) : Dorm;
        if (!Active && !Close)
        {
            if (auto* Prior = Data->Visible.Find(Id))
            {
                if ((*Prior)->Wearing)
                    Data->RetiredBytes += (*Prior)->Wearing->TextureBytes;
                Data->Visible.Remove(Id);
            }
            continue;
        }
        auto& Owner = Data->Visible.FindOrAdd(Id);
        if (!Owner)
        {
            Owner = MakeUnique<FResident>();
            Owner->Id = Id;
            Owner->Home = Pos;
            FHitResult Ground;
            FCollisionQueryParams Query(SCENE_QUERY_STAT(CampusHome), false, Walker);
            if (Close &&
                U->LineTraceSingleByChannel(Ground, Pos + FVector(0., 0., 47.), Pos - FVector(0., 0., 64.),
                                            ECC_Visibility, Query) &&
                Ground.ImpactNormal.Z > .7)
                Owner->Home.Z = Ground.ImpactPoint.Z;
        }
        const FVector At = Active ? Feet : Owner->Home;
        Data->Motion.FindChecked(Id).Animate(*Owner,Data->Tables,Data->Tables->GetObjectField(TEXT("cast"))->GetObjectField(Id),
                                               Walker,Active,HideHead);
        const auto Previous = Owner->Wearing;
        Owner->Update(U, At, Active && HideHead, Data->Surface.Get(), Data->Eyes.Get(), Data->ImageReader);
        Owner->Illuminate(Ink);
        if (Previous && Previous != Owner->Wearing)
            Data->RetiredBytes += Previous->TextureBytes;
        if (PlayerId.IsEmpty() && Owner->Actor.IsValid() && Distance < (Gate ? 265. : 245.) &&
            FMath::Abs(Feet.Z - At.Z) < 45.)
            Data->Near = Id;
    }
    // Full-resolution transient clothing atlases must not accumulate over
    // repeated wardrobe changes or a rapid tour of all eleven rooms.
    if (Data->RetiredBytes >= (int64(192) << 20) && GEngine && U->IsGameWorld())
    {
        GEngine->ForceGarbageCollection(false);
        Data->RetiredBytes = 0;
    }
}
bool FWalkResidents::DormView(const FVector& Focus, const FVector& Wanted, FVector& Position) const
{
    return Data->UseSight && Data->Sight.Shorten(Focus, Wanted, Position);
}
FString FWalkResidents::Nearest() const {return Data->Near;}
FString FWalkResidents::VisibleId() const
{
    for(const auto& Pair:Data->Visible)return Pair.Key;
    return {};
}
FString FWalkResidents::NameOf(const FString& Id) const
{
    return Data->Tables?WalkResidents::Field(Data->Tables->GetObjectField(TEXT("cast"))->GetObjectField(Id),TEXT("label")):Id;
}
TArray<FString> FWalkResidents::Choices(const FString& Id,const FString& Group) const
{
    TArray<FString> Result;
    if(!Data->Tables || !Data->Motion.Contains(Id))return Result;
    if(Group==TEXT("服装"))
    {
        Result=Data->Places.FindChecked(Id).Fits.Array();
        Result.Sort();
        return Result;
    }
    if (Group==TEXT("姿势"))
    {
        Result.Add(TEXT("idle"));
        for (const auto& Row:Data->Tables->GetArrayField(TEXT("gestures"))) Result.Add(Row->AsString());
        return Result;
    }
    auto Faces=Data->Tables->GetObjectField(TEXT("cast"))->GetObjectField(Id)->GetObjectField(TEXT("faces"));
    if (Group==TEXT("嘴型"))
    {
        Result.Add(TEXT("auto"));
        for (const auto& Row:Faces->GetArrayField(TEXT("mouths"))) Result.Add(Row->AsString());
    }
    else if (Group==TEXT("表情"))
    {
        for (const auto& Row:Faces->GetArrayField(TEXT("controls"))) Result.Add(Row->AsString());
        const FString Neutral=Result.Contains(TEXT("normal")) ? TEXT("normal") : TEXT("normal-01");
        if (Result.Remove(Neutral)) Result.Insert(Neutral,0);
        TSet<FString> Aliased;
        for (const auto& Entry:Faces->GetObjectField(TEXT("aliases"))->Values) Aliased.Add(Entry.Value->AsString());
        for (const auto& Entry:Faces->GetArrayField(TEXT("raw")))
            if (!Aliased.Contains(Entry->AsString())) Result.AddUnique(Entry->AsString());
    }
    return Result;
}
FString FWalkResidents::CurrentValue(const FString& Id,const FString& Group) const
{
    const auto* Item=Data->Motion.Find(Id);
    if (!Item) return {};
    if (Group==TEXT("服装")) return Item->Fit;
    if (Group==TEXT("表情")) return Item->Mood;
    if (Group==TEXT("嘴型")) return Item->Mouth;
    return Item->Gesture;
}
void FWalkResidents::ResetAll()
{
    for (auto& Entry:Data->Motion)
    {
        const FString Section=TEXT("Campus.")+Entry.Key;
        for (const auto* Key:{TEXT("服装"),TEXT("表情"),TEXT("嘴型"),TEXT("姿势")})
            GConfig->RemoveKey(*Section,Key,GGameUserSettingsIni);
        Entry.Value.Restore(Entry.Key,Data->Places.FindChecked(Entry.Key));
    }
    GConfig->Flush(false,GGameUserSettingsIni);
}
void FWalkResidents::Select(const FString& Id,const FString& Group,const FString& Value)
{
    auto* Item=Data->Motion.Find(Id);
    if(!Item)return;
    const FString Section=TEXT("Campus.")+Id;
    if(Group==TEXT("reset"))
    {
        for (const auto* Key:{TEXT("服装"),TEXT("表情"),TEXT("嘴型"),TEXT("姿势")})
            GConfig->RemoveKey(*Section,Key,GGameUserSettingsIni);
        Item->Restore(Id,Data->Places.FindChecked(Id));
    }
    else if(Choices(Id,Group).Contains(Value))
    {
        if(Group==TEXT("服装"))Item->Fit=Value;
        else if(Group==TEXT("表情"))Item->Mood=Value;
        else if(Group==TEXT("嘴型"))Item->Mouth=Value;
        else {Item->Gesture=Value;Item->LoadClip();}
        GConfig->SetString(*Section,*Group, *Value,GGameUserSettingsIni);
    }
    GConfig->Flush(false,GGameUserSettingsIni);
}
bool FWalkResidents::CanEnter(const FString& Id, FVector& Feet, double& Yaw) const
{
    const auto* Owner = Data->Visible.Find(Id);
    const auto* Place = Data->Places.Find(Id);
    if (!Place || !Owner || Data->Near != Id || !(*Owner)->Actor.IsValid())
        return false;
    Feet = (*Owner)->Home;
    Yaw = (*Owner)->Prior.Frame[115] + (Id == TEXT("maika") ? UE_DOUBLE_PI : 0.);
    return true;
}
double FWalkResidents::Height(const FString& Id) const
{
    const auto* P = Data->Places.Find(Id);
    return P ? P->Height * 100. : 156.;
}
double FWalkResidents::Lift(const FString& Id) const
{
    const auto* Owner = Data->Visible.Find(Id);
    return Owner ? (*Owner)->Prior.Frame[114] * 100. : 0.;
}
