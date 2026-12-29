struct FResident
{
    using FLoading = TFuture<TSharedPtr<FOutfit, ESPMode::ThreadSafe>>;
    FString Id, Wanted, Failed;
    FPose Latest, Prior;
    TWeakObjectPtr<AActor> Actor;
    TWeakObjectPtr<UProceduralMeshComponent> Body, Portrait;
    TSharedPtr<FOutfit, ESPMode::ThreadSafe> Wearing;
    FLoading Loading;
    double Stamp = 0.;
    FLinearColor LastLight{0, 0, 0, -1};
    TArray<TWeakObjectPtr<UMaterialInstanceDynamic>> Paint;
    bool Dirty = false, Hidden = false, Fresh = false;
    FVector Home = FVector::ZeroVector;
    ~FResident()
    {
        if (auto* A = Actor.Get())
            if (!A->IsActorBeingDestroyed())
                A->Destroy();
    }
    FString Current() const
    {
        return Wearing ? Wearing->Fit : FString{};
    }
    void Load(const FString& Fit, IImageWrapperModule* Module)
    {
        if (Fit.IsEmpty() || Loading.IsValid() || Fit == Failed || Fit == Current())
            return;
        // Capture value types only. A fast trip or a second change can retire a
        // ticket while the worker still owns the bytes. No UObject leaves the game thread.
        Loading = Async(EAsyncExecution::ThreadPool,
                        [Person = Id, Fit, Module]() -> TSharedPtr<FOutfit, ESPMode::ThreadSafe>
                        {
                            auto Result = MakeShared<FOutfit, ESPMode::ThreadSafe>();
                            Result->Fit = Fit;
                            const FString Wardrobe = Root() / Person;
                            if (!MeshFile(Wardrobe / TEXT("head.wmesh"), *Result) ||
                                !MeshFile(Wardrobe / (Fit + TEXT(".wmesh")), *Result))
                                return Result;
                            for (auto& Pair : Result->Images)
                                if (!Decode(Pair.Key, *Module, Pair.Value))
                                    return Result;
                            Result->Valid = true;
                            return Result;
                        });
    }
    void EnsureActor(UWorld* WorldPtr)
    {
        if (Actor.IsValid())
            return;
        FActorSpawnParameters Params;
        Params.ObjectFlags = RF_Transient;
        Params.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
        auto* A = WorldPtr->SpawnActor<AActor>(Home, FRotator::ZeroRotator, Params);
        if (!A)
            return;
        Actor = A;
        A->Tags.Add(TEXT("CampusResident"));
        A->Tags.Add(FName(*Id));
        auto Component = [A](const TCHAR* Name, bool HeadPart)
        {
            auto* M = NewObject<UProceduralMeshComponent>(A, FName(Name), RF_Transient);
            A->AddInstanceComponent(M);
            M->SetMobility(EComponentMobility::Movable);
            if (HeadPart)
                M->SetupAttachment(A->GetRootComponent());
            else
                A->SetRootComponent(M);
            M->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            M->SetGenerateOverlapEvents(false);
            M->SetCanEverAffectNavigation(false);
            M->SetVisibleInRayTracing(false);
            M->SetAffectDistanceFieldLighting(false);
            M->SetCastShadow(true);
            M->SetCastHiddenShadow(HeadPart);
            M->SetReceivesDecals(false);
            M->RegisterComponent();
            return M;
        };
        Body = Component(TEXT("Uniform"), false);
        Portrait = Component(TEXT("Expression"), true);
    }
    void Illuminate(const FLinearColor& Ink)
    {
        if (LastLight.Equals(Ink, .0001f))
            return;
        LastLight = Ink;
        for (auto& Layer : Paint)
            if (auto* Instance = Layer.Get())
                Instance->SetVectorParameterValue(TEXT("InkLight"), Ink);
    }
    static float Region(const FPart& Part)
    {
        if (Part.Name == TEXT("Eye"))
            return 5.f;
        if (Part.Name == TEXT("Brow"))
            return 4.f;
        if (Part.Name == TEXT("Face"))
            return 2.f;
        if (Part.Name.StartsWith(TEXT("Hair")))
            return 1.f;
        if (Part.Flags & Skin)
            return 3.f;
        return 0.f;
    }
    bool Bind(UWorld* WorldPtr, FOutfit& Fit, UMaterialInterface* Surface, UMaterialInterface* ShineMat)
    {
        if (!Fit.Valid || !Surface || !ShineMat)
            return false;
        TMap<FString, UTexture2D*> Atlases;
        for (auto& Pair : Fit.Images)
        {
            for (const FImage& Image : Pair.Value)
                Fit.TextureBytes += Image.RawData.Num();
            auto* Tex = Upload(Pair.Value);
            if (!Tex)
                return false;
            Atlases.Add(Pair.Key, Tex);
        }
        Fit.Images.Empty();
        EnsureActor(WorldPtr);
        if (!Body.IsValid() || !Portrait.IsValid())
            return false;
        for (UProceduralMeshComponent* Component : {Body.Get(), Portrait.Get()})
        {
            Component->ClearAllMeshSections();
            Component->EmptyOverrideMaterials();
        }
        Paint.Reset();
        LastLight = FLinearColor(0, 0, 0, -1);
        // The original eye meshes on these seven characters have an
        // inside layer. Match their authored front-side material.
        const bool SingleEye = Id == TEXT("kaho") || Id == TEXT("sayaka") || Id == TEXT("kozue") ||
                               Id == TEXT("tsuzuri") || Id == TEXT("megumi") || Id == TEXT("rurino") ||
                               Id == TEXT("ceras");
        float MinEye = 10.f, MaxEye = -10.f;
        for (const FPart& Part : Fit.Parts)
        {
            if (Part.Name != TEXT("Eye"))
                continue;
            for (const FVertex& Vert : Part.Rest)
            {
                MinEye = FMath::Min(MinEye, Vert.Y);
                MaxEye = FMath::Max(MaxEye, Vert.Y);
            }
        }
        const float EyeLevel = .5f * (MinEye + MaxEye);
        int32 BodySlot = 0, HeadSlot = 0;
        for (FPart& Part : Fit.Parts)
        {
            const bool OnHead = bool(Part.Flags & Head);
            UProceduralMeshComponent* M = OnHead ? Portrait.Get() : Body.Get();
            Part.Section = OnHead ? HeadSlot++ : BodySlot++;
            auto* MID = UMaterialInstanceDynamic::Create(Part.Flags & Shine ? ShineMat : Surface, M);
            MID->SetTextureParameterValue(TEXT("Atlas"), Atlases.FindChecked(Part.Atlas));
            if (!(Part.Flags & Shine))
            {
                MID->SetScalarParameterValue(TEXT("Region"), Region(Part));
                if (Part.Name == TEXT("Eye") && SingleEye)
                    MID->SetScalarParameterValue(TEXT("FrontIris"), 1.f);
            }
            // Both paint and the small hand-drawn glints track the same clock.
            Paint.Add(MID);
            // UV0 is the original painted sheet. UV1 remains attached to
            // the head during facial morphs and every costume change.
            TArray<FVector2D> Painting;
            if (OnHead)
            {
                Painting.Reserve(Part.Rest.Num());
                for (const FVertex& Vert : Part.Rest)
                    Painting.Emplace(Vert.X, Vert.Y - EyeLevel);
            }
            M->SetMaterial(Part.Section, MID);
            M->CreateMeshSection(Part.Section, Part.Positions, Part.Indices, Part.Normals, Part.UV, Painting, {}, {},
                                 {}, {}, false);
        }
        return true;
    }
    static void RebuildNormals(FPart& Part)
    {
        // The file loader swaps the triangle winding once for UE. Use the
        // original winding for the same area-weighted normals after skinning.
        const auto& P = Part.Positions;
        auto& N = Part.Normals;
        for (auto& V : N)
            V = FVector::ZeroVector;
        for (int32 I = 0; I < Part.Indices.Num(); I += 3)
        {
            const int32 A = Part.Indices[I], B = Part.Indices[I + 2], C = Part.Indices[I + 1];
            const FVector Face = (P[B] - P[A]) ^ (P[C] - P[A]);
            N[A] += Face;
            N[B] += Face;
            N[C] += Face;
        }
        for (auto& VertexNormal : N)
            if (!VertexNormal.Normalize())
                VertexNormal = FVector::UpVector;
    }
    void Update(UWorld* WorldPtr, const FVector& Feet, bool Hide, UMaterialInterface* Surface,
                UMaterialInterface* Eyes, IImageWrapperModule* Module)
    {
        if (Loading.IsValid() && Loading.IsReady())
        {
            auto Next = Loading.Get();
            Loading = FLoading{};
            if (Next->Fit == Wanted)
            {
                if (Bind(WorldPtr, *Next, Surface, Eyes))
                {
                    Wearing = MoveTemp(Next);
                    Dirty = Fresh = true;
                    Failed.Reset();
                    UE_LOG(LogResidents, Log, TEXT("Ready %s fit=%s parts=%d"), *Id, *Wearing->Fit,
                           Wearing->Parts.Num());
                }
                else
                {
                    Failed = Wanted;
                    UE_LOG(LogResidents, Warning, TEXT("Could not load %s fit=%s"), *Id, *Failed);
                }
            }
        }
        Load(Wanted, Module);
        if (!Wearing || !Actor.IsValid() || !Body.IsValid() || !Portrait.IsValid())
            return;
        const FPose& Pose = Wearing->Fit == Wanted ? Latest : Prior;
        const float* T = Pose.Frame;
        Actor->SetActorLocationAndRotation(Feet + FVector(0., 0., 100. * T[114]),
                                           FRotator(0., -FMath::RadiansToDegrees(T[115]), 0.));
        if (Hidden != Hide)
        {
            Hidden = Hide;
            Portrait->SetVisibility(!Hide);
            UE_LOG(LogResidents, Log, TEXT("View %s head=%d"), *Id, int32(!Hide));
        }
        if (!Dirty || Wearing->Fit != Wanted)
            return;
        const double Now = FPlatformTime::Seconds();
        const float Dt = float(FMath::Clamp(Now - Stamp, .001, .12));
        Stamp = Now;
        const bool Changed = Prior.Mood != Pose.Mood;
        const bool UpdateFace = Fresh || Changed || Pose.Face != Prior.Face;
        const FQuat HeadRotation = FQuat(FVector::UpVector, T[109]) * FQuat(FVector::ForwardVector, -T[108]) *
                                   FQuat(FVector::RightVector, T[110]);
        Portrait->SetRelativeLocationAndRotation(World(T[111], T[112], T[113]), HeadRotation);
        // Update the normals of animated clothing while walking or holding
        // a pose. Standing characters retain them through idle breathing.
        const bool GeometryChanged =
            Fresh || T[88] > .012f || Prior.Frame[88] > .012f || T[93] > .001f || Prior.Frame[93] > .001f;
        const bool Robe = Wearing->Fit == TEXT("2019");
        for (FPart& Part : Wearing->Parts)
        {
            UProceduralMeshComponent* M;
            if (Part.Flags & Head)
            {
                if (!Part.Expressions.Num() || (!UpdateFace && Part.Fade >= 1.f))
                    continue;
                Morph(Part, Pose, Changed && !Fresh, Dt);
                M = Portrait.Get();
            }
            else
            {
                const bool Cloth = (Part.Flags & (Skirt | Drape)) != 0;
                for (int32 Index = 0; Index < Part.Rest.Num(); ++Index)
                    SkinVertex(Part.Rest[Index], T, Robe, Cloth, (Part.Flags & Skirt) != 0, Part.Positions[Index]);
                M = Body.Get();
            }
            if (GeometryChanged || (Part.Flags & Head))
                RebuildNormals(Part);
            M->UpdateMeshSection(Part.Section, Part.Positions, Part.Normals, {}, {}, {});
        }
        Prior = Pose;
        Fresh = Dirty = false;
    }
};
} // namespace WalkResidents
