void UWalkBridge::ReturnFromVisit()
{
    PendingReturn = MapId.StartsWith(TEXT("L_room_")) ? BeforeRoom : BeforeTrip;
    const FString Target = PendingReturn.Place.IsEmpty() ? ExitMark : PendingReturn.Place;
    Travel(Target);
}
void UWalkBridge::Interact()
{
    auto* Pawn = Walker.Get();
    auto* HUD = Album.Get();
    if (!Pawn || !HUD || Departing)
        return;
    RefreshHint();
    if (!DoorHint.IsEmpty())
    {
        const FString Target = DoorHint;
        Travel(Target);
    }
    else if (MapId == TEXT("L_campus"))
    {
        const FVector P = Pawn->GetActorLocation() * .01;
        const double Dx = P.X + 163.9, Dz = P.Y - 23.;
        const double LocalX = -.252 * Dx - .968 * Dz, LocalZ = .968 * Dx - .252 * Dz;
        if (FMath::Abs(LocalX) < 30. && LocalZ > -30. && LocalZ < 14.)
            Event(HUD, TEXT("ChangeStage"));
    }
}
void UWalkBridge::ZoomCamera(double Delta, bool Reset)
{
    const double Factor = FMath::Exp(FMath::Clamp(Delta, -1200., 1200.) * .0012);
    if (Lens.IsValid() && !Free)
    {
        const bool All = ViewId == TEXT("all");
        CamRange = FMath::Clamp(CamRange * Factor, All ? 600. : 400., All ? 90000. : 36000.);
    }
    else if (MapId != TEXT("L_campus") && !MapId.StartsWith(TEXT("L_room_")))
        Zoom = Reset ? SizeHint : FMath::Clamp(Zoom * Factor, 13., 72.);
}
void UWalkBridge::ToggleFullscreen()
{
    if (ViewHost.IsValid())
        ViewHost->HandleToggleFullscreenCommand();
}
void UWalkBridge::Tick(float Dt)
{
    UWorld* World = GetWorld();
    if (!World || !World->IsGameWorld() || !World->HasBegunPlay())
        return;
    auto* PC = GetGameInstance()->GetFirstLocalPlayerController();
    ACharacter* Pawn = PC ? PC->GetCharacter() : nullptr;
    AHUD* HUD = PC ? PC->GetHUD() : nullptr;
    if (!PC || !HUD || !Pawn || !PC->PlayerCameraManager || !TryAttach())
        return;
    if (Album.Get() != HUD || Player.Get() != PC || Walker.Get() != Pawn)
        OnLevel(PC, Pawn, HUD);
    const double Now = FPlatformTime::Seconds();
    Set<FBoolProperty>(GetGameInstance(), TEXT("MenuActive"), true);
    if (!Started)
        StartHere();
    if (!Started || Departing)
        return;
    if (ArrivalGuard > 0.f)
    {
        ArrivalGuard -= Dt;
        if (!Keyboard->Held.IsEmpty() || PendingPose.Place != Landing || Lens.IsValid() || !Avatar.IsEmpty())
            ArrivalGuard = 0.f;
        else if (FVector::DistSquared2D(Pawn->GetActorLocation(),PendingPose.Where) > 100.*100.)
        {
            const auto* Record=Stops.Find(Landing);
            // Correct only an arrival at a postmark from this world. Never
            // undo free movement or a collision/out-of-bounds correction.
            for (const auto& Pair : Stops)
                if (Record && Pair.Value.Map==Record->Map && Pair.Value.Mark==Record->Mark &&
                    FVector::DistSquared2D(Pawn->GetActorLocation(),Pair.Value.Center) < 100.*100.)
                {
                    PendingReturn=PendingPose;
                    StartHere();
                    break;
                }
        }
    }
    Menu->Process();
    if (Departing)
        return;
    Climate->Tick(*this, Dt);
    if (RequestPhoto && Now - CaptureAt > 7.)
    {
        StopCapture();
        Notify(TEXT("拍照超时"));
    }
    if (Festival)
        Festival->Tick(World, Decorated, TimeOfDay);
    UpdateCamera(Dt);
    UpdateResidents();
    Menu->Sync();
    Menu->TickEnvironment(Dt);
}
