// Included in FWalkClimate. One non-colliding draw per active precipitation type.
// Corners and seeds are immutable. The GPU wraps falling particles around the actual camera.
TWeakObjectPtr<UProceduralMeshComponent> CloseField[2];
TWeakObjectPtr<UMaterialParameterCollectionInstance> Paths;
struct FBoot
{
    FVector At = FVector::ZeroVector;
    float Heading = 0.f;
    float Life = 0.f;
    int32 Opacity = 0;
};
static constexpr int32 MaxFootprints = 12;
FBoot Soles[MaxFootprints];
int32 NextBoot = 0;
FVector PreviousFeet = FVector::ZeroVector;
bool Stepping = false;
float Walked = 0.f, FadeClock = 0.f;

void ResetTracks()
{
    for (auto& Component : CloseField)
    {
        if (auto* Mesh = Component.Get())
            Mesh->DestroyComponent();
        Component.Reset();
    }
    for (auto& Boot : Soles)
        Boot = FBoot{};
    NextBoot = 0;
    Stepping = false;
    Walked = 0.f;
    FadeClock = 0.f;
}
void Precipitation(int32 Index, bool Hide)
{
    if (!CloseField[Index].IsValid() && !Hide && !Fx[Index].IsEmpty())
    {
        auto* Anchor = Fx[Index][0].Get();
        auto* Original = Anchor ? Anchor->FindComponentByClass<UStaticMeshComponent>() : nullptr;
        if (!Original || !Original->GetMaterial(0))
            return;
        auto* Mesh = NewObject<UProceduralMeshComponent>(Anchor);
        Mesh->SetupAttachment(Original);
        Mesh->SetMobility(EComponentMobility::Movable);
        Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Mesh->SetCanEverAffectNavigation(false);
        Mesh->SetGenerateOverlapEvents(false);
        Mesh->SetCastShadow(false);
        Mesh->SetVisibleInRayTracing(false);
        Mesh->SetReceivesDecals(false);
        Mesh->bUseAsOccluder = false;
        Mesh->SetMaterial(0, Original->GetMaterial(0));
        const int32 Count = Index == 0 ? 3750 : 6200;
        FRandomStream Random(170052 + Index);
        FProcMeshSection Section;
        Section.bEnableCollision = false;
        Section.ProcVertexBuffer.Reserve(Count * 4);
        Section.ProcIndexBuffer.Reserve(Count * 6);
        for (int32 I = 0; I < Count; ++I)
        {
            const FColor Seed(Random.RandRange(0,255), Random.RandRange(0,255),
                              Random.RandRange(0,255), Random.RandRange(0,255));
            const FVector Center((double(Seed.R)-128.)*6., (double(Seed.G)-128.)*6., (double(Seed.B)-128.)*4.);
            for (int32 J = 0; J < 4; ++J)
            {
                const float X = (J & 1) ? 1.f : -1.f, Z = (J & 2) ? 1.f : -1.f;
                FProcMeshVertex V;
                V.Position = Center + FVector(0.,X,Z);
                V.Normal = FVector(-1.,0.,0.);
                V.UV0 = FVector2D(4.f+X,Z);
                V.Color = Seed;
                Section.ProcVertexBuffer.Add(V);
            }
            for (int32 Num : {0,1,2,2,1,3})
                Section.ProcIndexBuffer.Add(I*4 + Num);
        }
        // Original is centred above the player to account for the old cards' vertical drift.
        Section.SectionLocalBox = FBox(FVector(-1900.), FVector(1900.));
        Mesh->SetProcMeshSection(0, Section);
        Mesh->RegisterComponent();
        Mesh->SetComponentTickEnabled(false);
        CloseField[Index] = Mesh;
    }
    if (auto* Mesh = CloseField[Index].Get())
        if (Mesh->IsVisible() == Hide)
            Mesh->SetVisibility(!Hide);
}
void UpdateSnowprints(UWalkBridge& B, float Dt)
{
    auto* P = Paths.Get();
    auto* Pawn = B.Walker.Get();
    if (!P || !Pawn)
        return;
    P->SetScalarParameterValue(TEXT("KagaRain"), Indoor ? 0.f : Air.Z);
    P->SetScalarParameterValue(TEXT("KagaDusk"), Dusk);
    const bool Walking = !Indoor && Pack > .12f && !B.Lens.IsValid() &&
                         Pawn->GetCharacterMovement()->IsMovingOnGround();
    bool Changed = false;
    if (Walking)
    {
        const FVector At = Pawn->GetCharacterMovement()->GetActorFeetLocation();
        const FVector Delta = At - PreviousFeet;
        PreviousFeet = At;
        const float Stride = Delta.Size2D();
        const float Length = FMath::Clamp(51.f + Pawn->GetVelocity().Size2D()*.041f,51.,72.);
        if (!Stepping || Stride > 145.f)
            Walked = 0.f;
        else
        {
            Walked += Stride;
            if (Walked >= Length && Stride > KINDA_SMALL_NUMBER)
            {
                const FVector Fwd = Delta.GetSafeNormal2D();
                const FVector Side(-Fwd.Y,Fwd.X,0.);
                const float Sign = (NextBoot & 1) ? 1.f : -1.f;
                FBoot& Boot = Soles[NextBoot];
                Boot.At = At + Side*Sign*9.2 - Fwd*9.;
                Boot.Heading = FMath::Fmod(float(FMath::Atan2(Fwd.Y,Fwd.X)/UE_TWO_PI) + Sign*.019f + 1.f,1.f);
                Boot.Life = 1.f;
                Boot.Opacity = -1;
                NextBoot = (NextBoot+1) % MaxFootprints;
                Walked = FMath::Fmod(Walked,Length);
                Changed = true;
            }
        }
    }
    Stepping = Walking;
    FadeClock += Dt;
    if (FadeClock < .08f && !Changed)
        return;
    int32 Active = 0;
    for (int32 I=0; I<MaxFootprints; ++I)
    {
        auto& Boot = Soles[I];
        if (Boot.Life <= 0.f && Boot.Opacity == 0)
            continue;
        Boot.Life = Pack < .1f ? 0.f : FMath::Max(0.f, Boot.Life - FadeClock*(.024f+.041f*Air.W+.065f*Air.Z));
        const int32 Alpha = FMath::RoundToInt(32.f * FMath::SmoothStep(0.f,.72f,Boot.Life));
        Active += Alpha > 0;
        if (Boot.Opacity != Alpha)
        {
            Boot.Opacity = Alpha;
            // Keep centimetre coordinates intact. The last component packs yaw and 32 fade levels.
            const FName Name(*FString::Printf(TEXT("Boot%d"),I));
            P->SetVectorParameterValue(Name,FLinearColor(float(Boot.At.X),float(Boot.At.Y),float(Boot.At.Z),
                                                       Alpha ? 8.f*(Alpha+Boot.Heading) : 0.f));
        }
    }
    FadeClock = 0.f;
    P->SetScalarParameterValue(TEXT("TrackCount"),float(Active));
}
