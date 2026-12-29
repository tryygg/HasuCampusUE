struct FFestivalState
{
    TArray<WalkFestival::FLayout> Floors;
    TWeakObjectPtr<AActor> Items;
    TArray<TWeakObjectPtr<UMaterialInstanceDynamic>> Lit;
    TFuture<TSharedPtr<WalkFestival::FDecor, ESPMode::ThreadSafe>> Job;
    TSharedPtr<WalkFestival::FDecor, ESPMode::ThreadSafe> Ready;
    TMap<FString, TStrongObjectPtr<UTexture2D>> Textures;
    TStrongObjectPtr<UMaterialInterface> Material, Glass;
    bool Shown = false, Failed = false;
    int32 LastPhase = -1;
    void Start()
    {
        TArray<FString> Names;
        for (const auto& Floor : Floors)
            if (!Floor.Plain)
                Names.AddUnique(Floor.Name);
        Material.Reset(LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Hasu/Materials/M_Festival.M_Festival")));
        Glass.Reset(
            LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Hasu/Materials/M_FestivalGlass.M_FestivalGlass")));
        if (!Names.Num() || !Material.IsValid() || !Glass.IsValid())
        {
            Failed = true;
            return;
        }
        auto* Module = &FModuleManager::LoadModuleChecked<IImageWrapperModule>(TEXT("ImageWrapper"));
        Job = Async(EAsyncExecution::ThreadPool, [Names, Module]() { return WalkFestival::Load(Names, *Module); });
    }
    void Commit(UWorld* World)
    {
        // Spread texture uploads across frames. Do not expose half a display.
        if (!Ready || !Ready->Valid)
        {
            Failed = true;
            return;
        }
        const double Until = FPlatformTime::Seconds() + .002;
        for (auto It = Ready->Atlases.CreateIterator(); It;)
        {
            auto* Texture = WalkResidents::Upload(It.Value());
            if (!Texture)
            {
                Failed = true;
                return;
            }
            Textures.Add(It.Key(), TStrongObjectPtr<UTexture2D>(Texture));
            It.RemoveCurrent();
            ++It;
            if (FPlatformTime::Seconds() > Until)
                return;
        }
        FActorSpawnParameters P;
        P.ObjectFlags = RF_Transient;
        P.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
        AActor* A = World->SpawnActor<AActor>(FVector::ZeroVector, FRotator::ZeroRotator, P);
        if (!A)
        {
            Failed = true;
            return;
        }
        A->Tags.Add(TEXT("InteriorFestival"));
        auto* Root = NewObject<USceneComponent>(A, NAME_None, RF_Transient);
        A->AddInstanceComponent(Root);
        A->SetRootComponent(Root);
        Root->RegisterComponent();
        Items = A;
        int32 Draws = 0;
        for (const auto& Place : Floors)
        {
            if (Place.Plain)
                continue;
            auto* M = NewObject<UProceduralMeshComponent>(A, NAME_None, RF_Transient);
            A->AddInstanceComponent(M);
            M->SetupAttachment(Root);
            M->SetRelativeTransform(Place.Frame);
            M->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            M->SetGenerateOverlapEvents(false);
            M->SetCanEverAffectNavigation(false);
            M->SetVisibleInRayTracing(false);
            M->SetAffectDistanceFieldLighting(false);
            M->SetCastShadow(true);
            M->RegisterComponent();
            int32 Section = 0;
            for (const auto& Piece : Ready->Parts.FindChecked(Place.Name))
            {
                UMaterialInterface* Surface = Glass.Get();
                if (!Piece.Glass)
                {
                    UMaterialInstanceDynamic* MID = UMaterialInstanceDynamic::Create(Material.Get(), M);
                    MID->SetTextureParameterValue(TEXT("Atlas"), Textures.FindChecked(Piece.Atlas).Get());
                    Lit.Add(MID);
                    Surface = MID;
                }
                M->SetMaterial(Section, Surface);
                M->CreateMeshSection(Section, Piece.Positions, Piece.Indices, Piece.Normals, Piece.UV, Piece.Light,
                                     Piece.Glow, {}, Piece.Albedo, {}, false);
                ++Section;
                ++Draws;
            }
        }
        Textures.Reset();
        Ready.Reset();
        UE_LOG(LogResidents, Log, TEXT("Interior festival loaded %d sections"), Draws);
    }
    void Phase(int32 Day)
    {
        if (LastPhase == Day)
            return;
        LastPhase = Day;
        static const FLinearColor Room[] = {
            {.86f, .87f, .90f}, {.66f, .58f, .62f}, {.24f, .22f, .27f}, {.26f, .21f, .43f}};
        static const FLinearColor Sun[] = {
            {4.1f, 4.1f, 4.f}, {3.9f, 2.62f, 1.72f}, {.22f, .29f, .55f}, {1.5f, 1.16f, 2.32f}};
        static const FLinearColor Lamp[] = {
            {.95f, .76f, .5f}, {2.3f, 1.68f, 1.02f}, {4.f, 2.95f, 1.85f}, {.46f, .36f, .36f}};
        const int32 K = FMath::Clamp(Day, 0, 3);
        for (auto Weak : Lit)
            if (auto* MID = Weak.Get())
            {
                MID->SetVectorParameterValue(TEXT("Room"), Room[K]);
                MID->SetVectorParameterValue(TEXT("Window"), Sun[K]);
                MID->SetVectorParameterValue(TEXT("Lamp"), Lamp[K]);
            }
    }
};
FWalkFestival::FWalkFestival(const FString& Map) : State(MakeUnique<FFestivalState>())
{
    using namespace WalkFestival;
    FString Doc;
    TArray<TSharedPtr<FJsonValue>> Rows;
    if (!FFileHelper::LoadFileToString(Doc, *(Directory() / TEXT("layout.json"))) ||
        !FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(Doc), Rows) || Rows.Num() > 32)
        return;
    for (const auto& Value : Rows)
    {
        if (Value->Type != EJson::Object)
            continue;
        auto Obj = Value->AsObject();
        FString Which, Key;
        double X = 0., Y = 0., Z = 0., Yaw = 0.;
        if (!Obj->TryGetStringField(TEXT("map"), Which) || Which != Map ||
            !Obj->TryGetStringField(TEXT("name"), Key) || !LocalKey(Key.Replace(TEXT("_"), TEXT(""))) ||
            !Obj->TryGetNumberField(TEXT("x"), X) || !Obj->TryGetNumberField(TEXT("y"), Y) ||
            !Obj->TryGetNumberField(TEXT("z"), Z) || !Obj->TryGetNumberField(TEXT("yaw"), Yaw) ||
            !(FMath::Abs(X) + FMath::Abs(Y) + FMath::Abs(Z) + FMath::Abs(Yaw) < 300.))
            continue;
        FLayout Layout;
        Layout.Name = Key;
        Layout.Frame = FTransform(FRotator(0., -FMath::RadiansToDegrees(Yaw), 0.), FVector(X, Z, Y) * 100.);
        if (Grid(Layout))
            State->Floors.Add(Layout);
        if (Key == TEXT("music_fest"))
        {
            Layout.Name = TEXT("music_plain");
            Layout.Plain = true;
            if (Grid(Layout))
                State->Floors.Add(MoveTemp(Layout));
        }
    }
}
FWalkFestival::~FWalkFestival()
{
    if (AActor* A = State->Items.Get())
        if (!A->IsActorBeingDestroyed())
            A->Destroy();
}
void FWalkFestival::Tick(UWorld* World, bool Enabled, int32 DayPhase)
{
    if (!World || State->Failed)
        return;
    if (Enabled && !State->Items.IsValid())
    {
        if (!State->Ready)
        {
            if (!State->Job.IsValid())
            {
                State->Start();
                return;
            }
            if (!State->Job.IsReady())
                return;
            State->Ready = State->Job.Get();
        }
        State->Commit(World);
        if (State->Failed)
            UE_LOG(LogResidents, Warning, TEXT("Could not load interior festival"));
    }
    if (auto* Items = State->Items.Get())
    {
        if (State->Shown != Enabled)
        {
            Items->SetActorHiddenInGame(!Enabled);
            State->Shown = Enabled;
            UE_LOG(LogResidents, Log, TEXT("Interior festival visible=%d"), int32(Enabled));
        }
        if (Enabled)
            State->Phase(DayPhase);
    }
}
bool FWalkFestival::Blocks(const FVector& Feet) const
{
    for (const auto& Floor : State->Floors)
        if (Floor.Plain != State->Shown && Floor.Contains(Feet))
            return true;
    return false;
}
