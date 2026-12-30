// Included by FWalkClimate. Sources stay in world space. The camera only selects
// nearby batches for rendering. Turning in place never regenerates the particles.
struct FBranch
{
    FVector Center;
    float Radius, Drop;
    bool Blossom;
};
static constexpr float CanopyCell = 2600.f;
TMap<FIntPoint, TArray<FBranch>> Branches;
TSharedPtr<FJsonObject> CitySites;
TWeakObjectPtr<UProceduralMeshComponent> Drift;
TArray<TWeakObjectPtr<AVolumetricCloud>> StockClouds;
FVector DriftCenter = FVector::ZeroVector, CullEye = FVector::ZeroVector;
int32 NearbyKinds = -1;
int32 BlossomSites = 0, DriftMode = 0, PetalCount = 0, LeafCount = 0;
float FallingPetals = 0.f, FallingLeaves = 0.f, FallSeason = 0.f;

static FIntPoint TreeCell(const FVector& Location)
{
    return FIntPoint(FMath::FloorToInt(Location.X / CanopyCell), FMath::FloorToInt(Location.Y / CanopyCell));
}

void AddBranch(const FVector& At, float Radius, float Drop, bool Blossom)
{
    if (Drop < 90.f || Radius < 30.f)
        return;
    Branches.FindOrAdd(TreeCell(At)).Add(FBranch{At, FMath::Min(Radius, 560.f), FMath::Min(Drop, 1200.f), Blossom});
    BlossomSites += Blossom;
}

void BindCanopies(UWalkBridge& B)
{
    UWorld* W = B.GetWorld();
    if (UProceduralMeshComponent* Field = Drift.Get())
        Field->GetOwner()->Destroy();
    Drift.Reset();
    Branches.Reset();
    BlossomSites = DriftMode = PetalCount = LeafCount = 0;
    NearbyKinds = -1;
    StockClouds.Reset();
    // The levels retain the stock actor for editing. Suppress the actual scene
    // proxy too, even if the quality level or a console override enables clouds.
    for (TActorIterator<AVolumetricCloud> It(W); It; ++It)
    {
        if (USceneComponent* Root = It->GetRootComponent())
            Root->SetVisibility(false);
        It->SetActorHiddenInGame(true);
        StockClouds.Add(*It);
    }
    // Legacy LeafDance follows BP_Walker, including over open water and inside
    // buildings. Keep the actor for Blueprint references but retire its renderer.
    for (const auto& Weak : Fx[2])
        if (AActor* Actor = Weak.Get())
        {
            Actor->SetActorHiddenInGame(true);
            if (auto* Renderer = Actor->FindComponentByClass<UStaticMeshComponent>())
                Renderer->SetVisibility(false);
        }
    if (Indoor)
        return;

    const bool Campus = B.MapId == TEXT("L_campus");
    const TSharedPtr<FJsonObject>* City = nullptr;
    if (!Campus)
    {
        if (!CitySites.IsValid())
        {
            FString TextData;
            const FString Path = FPaths::ProjectContentDir() / TEXT("Hasu/Climate/CanopySites.json");
            if (!FFileHelper::LoadFileToString(TextData, *Path) ||
                !FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(TextData), CitySites))
                return;
        }
        if (!CitySites.IsValid() || !CitySites->TryGetObjectField(B.MapId, City))
            return;
    }
    TArray<AActor*> Geometry;
    UGameplayStatics::GetAllActorsWithTag(W, TEXT("Geo"), Geometry);
    for (AActor* Actor : Geometry)
    {
        if (Actor->IsHidden())
            continue;
        TInlineComponentArray<UStaticMeshComponent*> Components(Actor);
        for (UStaticMeshComponent* Part : Components)
        {
            UStaticMesh* Model = Part->GetStaticMesh();
            if (!Model || !Part->IsVisible())
                continue;
            if (Campus)
            {
                // HISM bounds encompass the entire avenue. Resolve the crown on
                // each tree, excluding bark, hedges and MI_Sakura_cherryspray.
                auto* Trees = Cast<UInstancedStaticMeshComponent>(Part);
                if (!Trees || !Trees->GetMaterial(0))
                    continue;
                const FName Material = Trees->GetMaterial(0)->GetFName();
                const bool Cherry = Material == TEXT("MI_Canopy_cherryspray");
                if (!Cherry && Material != TEXT("MI_Canopy_leafspray"))
                    continue;
                const FBox Box = Model->GetBoundingBox();
                for (int32 I = 0; I < Trees->GetInstanceCount(); ++I)
                {
                    FTransform Tree;
                    if (!Trees->GetInstanceTransform(I, Tree, true))
                        continue;
                    const FVector Center = Tree.TransformPosition(Box.GetCenter());
                    const FVector Extent = Box.GetExtent() * Tree.GetScale3D().GetAbs();
                    const float Radius = float((Extent.X + Extent.Y) * .46);
                    const float Drop = float(Center.Z - Tree.GetLocation().Z);
                    AddBranch(Center, Radius, Drop, Cherry);
                }
            }
            else
            {
                // In the city a single mesh contains multiple species. Bake
                // positions in mesh-local cm and apply the live transform here.
                const TArray<TSharedPtr<FJsonValue>>* Sites = nullptr;
                if (!(*City)->TryGetArrayField(Model->GetName(), Sites))
                    continue;
                const FTransform& Xf = Part->GetComponentTransform();
                const FBox Bounds = Model->GetBoundingBox().ExpandBy(2.);
                for (const auto& Row : *Sites)
                {
                    const auto& Data = Row->AsArray();
                    if (Data.Num() != 5)
                        continue;
                    const FVector Local(Data[0]->AsNumber(), Data[1]->AsNumber(), Data[2]->AsNumber());
                    const float Radius = float(Data[3]->AsNumber());
                    if (Bounds.IsInsideOrOn(Local))
                        AddBranch(Xf.TransformPosition(Local), FMath::Abs(Radius), float(Data[4]->AsNumber()), Radius > 0.f);
                }
            }
        }
    }
}

static FVector CanopyEye(const UWalkBridge& B)
{
    if (const APlayerController* PC = B.Player.Get())
        if (PC->PlayerCameraManager)
            return PC->PlayerCameraManager->GetCameraLocation();
    return B.Walker.IsValid() ? B.Walker->GetActorLocation() : FVector::ZeroVector;
}

template <typename Visitor>
void Nearby(const FVector& Eye, Visitor Visit) const
{
    const FIntPoint Mid = TreeCell(Eye);
    for (int32 Y = Mid.Y-2; Y <= Mid.Y+2; ++Y)
        for (int32 X = Mid.X-2; X <= Mid.X+2; ++X)
            if (const TArray<FBranch>* Cell = Branches.Find(FIntPoint(X,Y)))
                for (const FBranch& Branch : *Cell)
                    Visit(Branch);
}

static int32 AppendDrift(FProcMeshSection& Section, const FBranch& Branch, bool Petal)
{
    // Seeds depend only on the branch. Overlapping batches produce the same
    // positions and phases, even when teleporting or returning to a tree.
    FRandomStream Random(GetTypeHash(FIntVector(Branch.Center)) ^ (Petal ? 35933u : 9341u));
    const int32 Count = FMath::Clamp(FMath::RoundToInt(FMath::Square(Branch.Radius) *
        (Petal ? .000134f : .000068f)), Petal ? 3 : 2, Petal ? 31 : 15);
    for (int32 I = 0; I < Count; ++I)
    {
        const float Angle = Random.FRand() * UE_TWO_PI;
        const float R = FMath::Sqrt(Random.FRand()) * Branch.Radius;
        const float H = Random.FRandRange(-.14f, .10f) * Branch.Drop;
        const FVector Source = Branch.Center + FVector(R*FMath::Cos(Angle), R*FMath::Sin(Angle), H);
        const float Radius = Petal ? Random.FRandRange(2.1f, 3.55f) : -Random.FRandRange(3.4f, 5.15f);
        const FColor Seed(Random.RandRange(1,254), Random.RandRange(1,254),
                          Random.RandRange(1,254), Random.RandRange(1,254));
        const int32 Start = Section.ProcVertexBuffer.Num();
        for (int32 J = 0; J < 4; ++J)
        {
            const float X = J & 1 ? 1.f : -1.f, Z = J & 2 ? 1.f : -1.f;
            FProcMeshVertex V;
            V.Position = Source + FVector(X,0.,Z);
            V.Normal = FVector(0.,-1.,0.);
            V.UV0 = FVector2D(X,Z);
            V.UV1 = FVector2D(Branch.Drop+H, Radius);
            V.Color = Seed;
            Section.ProcVertexBuffer.Add(V);
        }
        for (int32 N : {0,1,2,2,1,3})
            Section.ProcIndexBuffer.Add(Start+N);
        Section.SectionLocalBox += Source + FVector(165.,165.,15.);
        Section.SectionLocalBox += Source - FVector(165.,165.,Branch.Drop+H+15.);
    }
    return Count;
}

void UpdateDrift(UWalkBridge& B)
{
    const FVector Eye = CanopyEye(B);
    // Stop the draw entirely outside the last possible visible branch. Allow for
    // the GPU fade, wind, and the distance walked between these coarse checks.
    if ((FallingPetals > .001f || FallingLeaves > .001f) &&
        (NearbyKinds < 0 || FVector::DistSquared(CullEye, Eye) >= FMath::Square(150.)))
    {
        CullEye = Eye;
        NearbyKinds = 0;
        Nearby(Eye, [&](const FBranch& Branch)
        {
            if (NearbyKinds == 3 || Eye.Z > Branch.Center.Z + .1f*Branch.Drop + 2550. ||
                Eye.Z < Branch.Center.Z - Branch.Drop - 2550.)
                return;
            if (FVector::DistSquared2D(Branch.Center, Eye) <= FMath::Square(2700. + Branch.Radius))
                NearbyKinds |= Branch.Blossom ? 3 : 2;
        });
    }
    if ((NearbyKinds & 1) == 0 || FallingPetals <= .001f)
        FallingPetals = 0.f;
    if ((NearbyKinds & 2) == 0 || FallingLeaves <= .001f)
        FallingLeaves = 0.f;
    const int32 Mode = (FallingPetals > 0.f ? 1 : 0) | (FallingLeaves > 0.f ? 2 : 0);
    auto* Field = Drift.Get();
    if (!Mode)
    {
        if (Field && Field->IsVisible())
            Field->SetVisibility(false);
        DriftMode = PetalCount = LeafCount = 0;
        return;
    }
    // Guard band > 23.7 m fade + 5.6 m crown + 1.65 m wind + 12 m travel.
    if (DriftMode == Mode && FVector::DistSquared2D(DriftCenter, Eye) < FMath::Square(1200.))
        return;
    DriftCenter = Eye;
    DriftMode = Mode;
    FProcMeshSection Section;
    Section.bEnableCollision = false;
    PetalCount = LeafCount = 0;
    Nearby(Eye, [&](const FBranch& Branch)
    {
        if (FVector::DistSquared2D(Eye, Branch.Center) > FMath::Square(4500.))
            return;
        if ((Mode & 1) && Branch.Blossom)
            PetalCount += AppendDrift(Section, Branch, true);
        if (Mode & 2)
            LeafCount += AppendDrift(Section, Branch, false);
    });
    if (Section.ProcVertexBuffer.IsEmpty())
    {
        if (Field)
            Field->SetVisibility(false);
        return;
    }
    if (!Field)
    {
        auto* Material = LoadObject<UMaterialInterface>(nullptr,
            TEXT("/Game/Hasu/Materials/M_CanopyDrift.M_CanopyDrift"));
        if (!Material)
            return;
        FActorSpawnParameters Params;
        Params.ObjectFlags |= RF_Transient;
        AActor* Root = B.GetWorld()->SpawnActor<AActor>(Params);
        if (!Root)
            return;
        Field = NewObject<UProceduralMeshComponent>(Root);
        Root->SetRootComponent(Field);
        Field->SetMobility(EComponentMobility::Movable);
        Field->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Field->SetCanEverAffectNavigation(false);
        Field->SetGenerateOverlapEvents(false);
        Field->SetCastShadow(false);
        Field->SetVisibleInRayTracing(false);
        Field->SetReceivesDecals(false);
        Field->bUseAsOccluder = false;
        Field->SetMaterial(0, Material);
        Field->RegisterComponent();
        Field->SetComponentTickEnabled(false);
        Drift = Field;
    }
    Field->SetProcMeshSection(0, Section);
    Field->SetVisibility(true);
}
