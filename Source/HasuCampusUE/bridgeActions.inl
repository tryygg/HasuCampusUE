void UWalkBridge::Handle(const Json& Obj)
{
    const FString Action = Text(Obj, TEXT("op"));
    auto* PC = Player.Get();
    auto* Pawn = Walker.Get();
    auto* HUD = Album.Get();
    if (!PC || !Pawn || !HUD || Departing)
        return;
    if (Action == TEXT("ready"))
    {
        if (!Ready)
        {
            Ready = true;
            FocusPanel();
            UE_LOG(LogCampusUI, Log, TEXT("Connected original campus controls"));
        }
        ShowArrival = true;
        return;
    }
    if (!Ready || !Started)
        return;
    if (Action == TEXT("people"))
    {
        SetResidentsVisible(Bool(Obj, TEXT("on")));
        return;
    }
    if (Action == TEXT("pose"))
    {
        if (ShowPeople && Residents && FWalkResidents::IsCampus(MapId))
            Residents->Apply(*Obj);
        return;
    }
    if (Action == TEXT("person"))
    {
        PossessResident(Text(Obj, TEXT("id")), Bool(Obj, TEXT("first")));
        return;
    }
    if (Action == TEXT("perspective"))
    {
        if (!Avatar.IsEmpty() && Residents && !Lens.IsValid())
        {
            FirstPerson = Bool(Obj, TEXT("first"));
            FRotator Look = PC->GetControlRotation();
            Look.Pitch = FMath::RadiansToDegrees(FirstPerson ? -.06 : -.19);
            PC->SetControlRotation(Look);
            PC->PlayerCameraManager->SetGameCameraCutThisFrame();
        }
        return;
    }
    if (Action == TEXT("typing"))
    {
        if (Keyboard)
            Keyboard->Paused = Bool(Obj, TEXT("blocked"));
        if (Keyboard && Keyboard->Paused)
            ClearMotion();
        return;
    }
    if (Action == TEXT("drive"))
    {
        auto Axis = [&](const TCHAR* Name) { return FMath::Clamp(Value(Obj, Name), -1., 1.); };
        Side = Axis(TEXT("side"));
        Ahead = Axis(TEXT("forward"));
        Vertical = Axis(TEXT("up"));
        Sprint = Bool(Obj, TEXT("run"));
        Pan = Axis(TEXT("horizontal"));
        Tilt = Axis(TEXT("vertical"));
        Azimuth += FMath::Clamp(Value(Obj, TEXT("yaw")), -6.29, 6.29);
        Elevation += FMath::Clamp(Value(Obj, TEXT("pitch")), -3.15, 3.15);
        if (Bool(Obj, TEXT("reset")))
        {
            FRotator Rot = PC->GetControlRotation();
            Rot.Pitch = 0.;
            PC->SetControlRotation(Rot);
        }
        LastDrive = FPlatformTime::Seconds();
        return;
    }
    if (Action == TEXT("stop"))
    {
        ClearMotion();
        return;
    }
    if (Action == TEXT("go"))
    {
        Travel(Text(Obj, TEXT("id")));
        return;
    }
    if (Action == TEXT("exit") || Action == TEXT("return"))
    {
        PendingReturn = Action == TEXT("exit") ? BeforeRoom : BeforeTrip;
        const FString Target = PendingReturn.Place.IsEmpty() ? ExitMark : PendingReturn.Place;
        Travel(Target);
        return;
    }
    if (Action == TEXT("action"))
    {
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
        return;
    }
    if (Action == TEXT("settings"))
    {
        SetResidentsVisible(Bool(Obj, TEXT("people")));
        Decorated = Bool(Obj, TEXT("festival"));
        Eye = FMath::Clamp(Value(Obj, TEXT("eye"), 1.62), 1.45, 1.78);
        Pace = FMath::Clamp(Value(Obj, TEXT("pace"), 2.85), 2.4, 2.85);
        RunPace = FMath::Clamp(Value(Obj, TEXT("run"), 3.5), 3., 5.);
        const double Light = FMath::Clamp(Value(Obj, TEXT("light"), 1.), .60, 1.60);
        if (!FMath::IsNearlyEqual(Brightness, Light))
        {
            Brightness = Light;
            SetLight();
        }
        ApplyPawnSettings();
    }
    else if (Action == TEXT("clock"))
    {
        OverrideTime = true;
        TimeOfDay = int32(FMath::Clamp(Value(Obj, TEXT("phase")), 0., 3.));
        SetLight();
    }
    else if (Action == TEXT("weather"))
    {
        const FString Weather = Text(Obj, TEXT("sky"));
        HasPreset = true;
        Season = int32(FMath::Clamp(Value(Obj, TEXT("season")), 0., 3.));
        Sky = Weather == TEXT("rain") ? 1 : Weather == TEXT("snow") ? 2 : Weather == TEXT("mist") ? 3 : 0;
        Cloudy = Weather == TEXT("cloud");
        RainScale = FMath::Clamp(Value(Obj, TEXT("strength"), .8), .2, 1.);
        SetLight();
    }
    else if (Action == TEXT("zoom"))
    {
        const double Factor = FMath::Exp(FMath::Clamp(Value(Obj, TEXT("delta")), -1200., 1200.) * .0012);
        if (Lens.IsValid() && !Free)
        {
            const bool All = ViewId == TEXT("all");
            CamRange = FMath::Clamp(CamRange * Factor, All ? 600. : 400., All ? 90000. : 36000.);
        }
        else if (MapId != TEXT("L_campus") && !MapId.StartsWith(TEXT("L_room_")))
            Zoom = Bool(Obj, TEXT("reset")) ? SizeHint : FMath::Clamp(Zoom * Factor, 13., 72.);
    }
    else if (Action == TEXT("photo"))
        Photograph();
    else if (Action == TEXT("fullscreen"))
    {
        if (ViewHost.IsValid())
            ViewHost->HandleToggleFullscreenCommand();
    }
    else if (Action == TEXT("view"))
    {
        const FString Id = Text(Obj, TEXT("id"));
        if (Id.IsEmpty() || Id == TEXT("all") || Id == TEXT("lake") || Id == TEXT("dorm") || Id == TEXT("halls") ||
            Id == TEXT("dome") || Id == TEXT("pavilion"))
            Camera(Id);
    }
    else if (Action == TEXT("free"))
        Camera(Bool(Obj, TEXT("on")) ? TEXT("free") : TEXT(""));
}
void UWalkBridge::PostState(bool Arrived)
{
    if (!Started || !Ready || !Player.IsValid() || !Walker.IsValid() || !Panel || Departing)
        return;
    auto* Pawn = Walker.Get();
    auto* PC = Player.Get();
    RefreshHint();
    auto State = MakeShared<FJsonObject>();
    const auto* Here = Stops.Find(Landing);
    State->SetStringField(TEXT("id"), Here && !Here->Alias.IsEmpty() ? Here->Alias : Landing);
    const FVector P = Pawn->GetActorLocation() * .01;
    State->SetNumberField(TEXT("x"), FMath::RoundToDouble(P.X * 100.) * .01);
    State->SetNumberField(
        TEXT("y"),
        FMath::RoundToDouble((P.Z - .01 * Pawn->GetCapsuleComponent()->GetScaledCapsuleHalfHeight()) * 100.) * .01);
    State->SetNumberField(TEXT("z"), FMath::RoundToDouble(P.Y * 100.) * .01);
    const FRotator R = PC->GetControlRotation();
    State->SetNumberField(TEXT("yaw"), FMath::DegreesToRadians(-90. - R.Yaw));
    State->SetNumberField(TEXT("pitch"), FMath::DegreesToRadians(FRotator::NormalizeAxis(R.Pitch)));
    State->SetBoolField(TEXT("arrive"), Arrived);
    if (Residents && ShowPeople && FWalkResidents::IsCampus(MapId))
    {
        State->SetStringField(TEXT("player"), Avatar);
        Residents->Publish(*State);
    }
    State->SetBoolField(TEXT("keyboard"), Keyboard.IsValid());
    if (Free)
        State->SetNumberField(TEXT("angle"), FMath::DegreesToRadians(-90. - FlightRot.Yaw));
    State->SetNumberField(TEXT("time"), TimeOfDay);
    State->SetNumberField(TEXT("season"), Season);
    State->SetNumberField(TEXT("sky"), Sky);
    State->SetBoolField(TEXT("preset"), HasPreset);
    const auto* Stop = Stops.Find(DoorHint);
    State->SetStringField(TEXT("door"), Stop ? Stop->Label : FString{});
    State->SetStringField(TEXT("doorKey"), Stop && !Stop->Alias.IsEmpty() ? Stop->Alias : DoorHint);
    const double Dx = P.X + 163.9, Dz = P.Y - 23.;
    const double LocalX = -.252 * Dx - .968 * Dz, LocalZ = .968 * Dx - .252 * Dz;
    const bool Stage = MapId == TEXT("L_campus") && FMath::Abs(LocalX) < 30. && LocalZ > -30. && LocalZ < 14.;
    State->SetStringField(TEXT("action"), Stage ? TEXT("scene") : TEXT(""));
    State->SetNumberField(TEXT("stage"), Read<FIntProperty>(GetGameInstance(), TEXT("StageIndex")));
    bool Full = false;
    if (auto Window = ViewHost->GetWindow())
        Full = Window->GetWindowMode() != EWindowMode::Windowed;
    State->SetBoolField(TEXT("full"), Full);
    FString Frame = JsonText(State);
    if (Arrived || Frame != RecentFrame)
    {
        Execute(TEXT("window.campusState&&window.campusState(") + Frame + TEXT(")"));
        RecentFrame = MoveTemp(Frame);
        if (Arrived)
            UE_LOG(LogCampusUI, Log, TEXT("Arrival %s"), *RecentFrame);
    }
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
    if (!Started && ++InitialFrames > 9 && World->GetTimeSeconds() > .102)
        StartHere();
    TArray<Json> Messages = MoveTemp(Inbox);
    for (const auto& Obj : Messages)
        Handle(Obj);
    if (!Started || Departing)
        return;
    if (RequestPhoto && Now - CaptureAt > 7.)
    {
        StopCapture();
        Execute(TEXT("window.campusPicture('')"));
    }
    if (Festival)
        Festival->Tick(World, Decorated, TimeOfDay);
    UpdateResidents();
    UpdateCamera(Dt);
    if (Ready && (ShowArrival || Now - SentAt >= .033))
    {
        PostState(ShowArrival);
        ShowArrival = false;
        SentAt = Now;
    }
    if (!Ready && Now - Attached > 35.)
    {
        // Keep the trip playable if the optional UI process is unavailable.
        UE_LOG(LogCampusUI, Warning, TEXT("Using native input after interface timeout"));
        Set<FBoolProperty>(GetGameInstance(), TEXT("MenuActive"), false);
        Set<FBoolProperty>(HUD, TEXT("HideTips"), false);
        HUD->bShowHUD = true;
        HUD->EnableInput(PC);
        Pawn->EnableInput(PC);
        PC->SetShowMouseCursor(false);
        PC->SetInputMode(FInputModeGameOnly());
        ReleasePanel();
        Live = false;
    }
}
