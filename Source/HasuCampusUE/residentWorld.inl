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
void FWalkResidents::Apply(const FJsonObject& Packet)
{
    using namespace WalkResidents;
    FString Id, Fit, Mood;
    if (!Packet.TryGetStringField(TEXT("id"), Id) || !Packet.TryGetStringField(TEXT("fit"), Fit) ||
        !Packet.TryGetStringField(TEXT("mood"), Mood) || Mood.Len() > 64)
        return;
    const FSpot* Spot = Data->Places.Find(Id);
    auto* Owner = Data->Visible.Find(Id);
    if (!Spot || !Owner || !Spot->Fits.Contains(Fit))
        return;
    const TArray<TSharedPtr<FJsonValue>>* Values = nullptr;
    const TArray<TSharedPtr<FJsonValue>>* Face = nullptr;
    if (!Packet.TryGetArrayField(TEXT("frame"), Values) || Values->Num() != PoseSize ||
        !Packet.TryGetArrayField(TEXT("face"), Face) || Face->Num() > 10 || Face->Num() % 2 != 0)
        return;
    FPose Pose;
    for (int32 I = 0; I < PoseSize; ++I)
    {
        double V;
        if (!(*Values)[I]->TryGetNumber(V) || !FMath::IsFinite(V) || FMath::Abs(V) > (I == 115 ? 100000. : 8.))
            return;
        Pose.Frame[I] = float(V);
    }
    for (int32 I = 0; I < Face->Num(); I += 2)
    {
        FString Key;
        double Weight;
        if (!(*Face)[I]->TryGetString(Key) || Key.Len() > 64 || !(*Face)[I + 1]->TryGetNumber(Weight) ||
            Weight < 0. || Weight > 1.)
            return;
        Pose.Face.Emplace(Key, float(Weight));
    }
    Pose.Mood = Mood;
    auto& Actor = **Owner;
    Actor.Wanted = Fit;
    Actor.Latest = MoveTemp(Pose);
    Actor.Dirty = true;
}
void FWalkResidents::Publish(FJsonObject& State) const
{
    TArray<TSharedPtr<FJsonValue>> Actors;
    for (const auto& Entry : Data->Visible)
    {
        TArray<TSharedPtr<FJsonValue>> Row;
        Row.Add(MakeShared<FJsonValueString>(Entry.Key));
        Row.Add(MakeShared<FJsonValueString>(Entry.Value->Current()));
        Row.Add(MakeShared<FJsonValueString>(Entry.Value->Failed));
        Actors.Add(MakeShared<FJsonValueArray>(MoveTemp(Row)));
    }
    State.SetArrayField(TEXT("nearby"), MoveTemp(Actors));
    State.SetStringField(TEXT("near"), Data->Near);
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
