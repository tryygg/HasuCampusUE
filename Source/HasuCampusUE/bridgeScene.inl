void UWalkBridge::ClearMotion()
{
    Side = Ahead = Vertical = Pan = Tilt = Azimuth = Elevation = 0.;
    Sprint = false;
    if (Keyboard)
        Keyboard->Held.Reset();
    if (Walker.IsValid())
        Walker->GetCharacterMovement()->StopMovementImmediately();
}
void UWalkBridge::OnLevel(APlayerController* PC, ACharacter* Pawn, AHUD* HUD)
{
    Player = PC;
    Walker = Pawn;
    Album = HUD;
    MapId = UGameplayStatics::GetCurrentLevelName(PC, true);
    Residents.Reset();
    AvatarLens.Reset();
    Festival.Reset();
    if (MapId == TEXT("L_room_school") || MapId == TEXT("L_room_recital"))
        Festival = MakeShared<FWalkFestival>(MapId);
    const bool bCampus = FWalkResidents::IsCampus(MapId);
    // M_Paint is also used on campus. Enable the pavement correction only
    // in the separate travel maps, once per world and independent of weather.
    if (auto* Params = LoadObject<UMaterialParameterCollection>(
            nullptr, TEXT("/Game/Hasu/Materials/MPC_Town.MPC_Town")))
    {
        UKismetMaterialLibrary::SetScalarParameterValue(PC, Params, TEXT("OffCampus"), bCampus ? 0.f : 1.f);
    }
    if (!bCampus)
    {
        Avatar.Reset();
        AvatarBack = FReturnLocation{};
    }
    InitialFrames = 0;
    Started = false;
    Departing = false;
    ClearMotion();
    Lens.Reset();
    Free = false;
    ViewId.Reset();
    DoorMark = DoorLevel = NAME_None;
    DoorHint.Reset();
    PC->GetHUD()->DisableInput(PC);
    Pawn->DisableInput(PC);
    // Suppress only the old control handlers. BP_Walker still updates its
    // precipitation, collision volumes and out-of-world recovery on Tick.
    Set<FBoolProperty>(GetGameInstance(), TEXT("MenuActive"), true);
    Set<FBoolProperty>(HUD, TEXT("HideTips"), true);
    HUD->bShowHUD = false;
    if (Read<FBoolProperty>(GetGameInstance(), TEXT("MusicOn")))
        Event(HUD, TEXT("Music"));
    Set<FBoolProperty>(GetGameInstance(), TEXT("MusicOn"), false);
    if (!OverrideTime)
        TimeOfDay = Read<FIntProperty>(HUD, TEXT("TimeMode"));
    if (!HasPreset)
    {
        Season = Read<FIntProperty>(HUD, TEXT("LeafMode"));
        Sky = Read<FIntProperty>(HUD, TEXT("CloudMode"));
        Cloudy = false;
    }
    const auto* Wanted = Stops.Find(Landing);
    if (!Wanted || Wanted->Map != FName(*MapId))
    {
        FString Key = MapId.Mid(2);
        Landing = FString(TEXT("@")) + Key + TEXT("/main");
        if (!Stops.Contains(Landing))
            Landing = FString(TEXT("~")) + Key + TEXT("/main");
    }
    if (Ready)
        FocusPanel();
    UE_LOG(LogCampusUI, Log, TEXT("Map %s destination %s"), *MapId, *Landing);
}
void UWalkBridge::ApplyPawnSettings()
{
    if (!Player.IsValid() || !Walker.IsValid())
        return;
    ACharacter* Pawn = Walker.Get();
    Pawn->BaseEyeHeight =
        static_cast<float>(FMath::Max(26., 100. * Eye - Pawn->GetCapsuleComponent()->GetScaledCapsuleHalfHeight()));
    auto* Movement = Pawn->GetCharacterMovement();
    Movement->MaxWalkSpeed = 100. * Pace;
    Movement->BrakingDecelerationWalking = 4600.f;
    Movement->MaxAcceleration = 5200.f;
    Movement->GroundFriction = 9.f;
}
void UWalkBridge::StartHere()
{
    const auto* Stop = Stops.Find(Landing);
    auto* PC = Player.Get();
    if (!Stop || !PC || !PC->PlayerCameraManager || !Walker.IsValid())
        return;
    // Move through the scene's own postmarks. The web entry is just past the arch.
    const bool Restore = PendingReturn.Place == Landing;
    if (Landing == TEXT("gate") || Stop->UsePose || Restore)
    {
        auto* Pawn = Walker.Get();
        Pawn->GetCharacterMovement()->StopMovementImmediately();
        Pawn->SetActorLocation(Restore ? PendingReturn.Where : Stop->Center, false, nullptr,
                               ETeleportType::TeleportPhysics);
        PC->SetControlRotation(Restore ? PendingReturn.Facing : Stop->Looking);
        PendingReturn = FReturnLocation{};
        Set<FBoolProperty>(GetGameInstance(), TEXT("NearDoor"), false);
    }
    else
    {
        Set<FNameProperty>(GetGameInstance(), TEXT("Destination"), Stop->Mark);
        Event(Walker.Get(), TEXT("Arrive"));
    }
    ApplyPawnSettings();
    // Source values are vertical degrees. Keep the same vertical coverage
    // when changing between native window and full screen.
    SizeHint = Stop->VerticalFov > 0. ? FMath::Clamp(Stop->VerticalFov, 13., 85.) : 63.;
    Zoom = SizeHint;
    SetLight();
    ClearMotion();
    PC->PlayerCameraManager->SetGameCameraCutThisFrame();
    Started = true;
    ShowArrival = true;
    Departing = false;
    if (Ready)
        FocusPanel();
    if (!PresetIntent.IsEmpty())
    {
        const FString P = PresetIntent;
        PresetIntent.Reset();
        Camera(P);
    }
}
void UWalkBridge::Travel(const FString& StopId)
{
    if (Departing || !Album.IsValid() || !Stops.Contains(StopId))
        return;
    const bool Campus = MapId == TEXT("L_campus");
    const bool Room = MapId.StartsWith(TEXT("L_room_"));
    const FString To = Stops[StopId].Map.ToString();
    if ((Campus || Room) && Walker.IsValid() && Player.IsValid())
    {
        const FReturnLocation Origin{Landing, Walker->GetActorLocation(), Player->GetControlRotation()};
        if (To != TEXT("L_campus") && !To.StartsWith(TEXT("L_room_")))
            BeforeTrip = Origin;
        if (Campus && To.StartsWith(TEXT("L_room_")))
        {
            BeforeRoom = Origin;
            ExitMark = Landing;
        }
    }
    ChangeMap(StopId);
}
void UWalkBridge::ChangeMap(const FString& StopId)
{
    const auto* Stop = Stops.Find(StopId);
    if (!Stop || !Album.IsValid() || !Walker.IsValid() || !Player.IsValid())
        return;
    ClearMotion();
    Camera(TEXT(""));
    if (!FWalkResidents::IsCampus(Stop->Map.ToString()))
    {
        ReleaseAvatar(false);
        Residents.Reset();
    }
    else if (FName(*MapId) != Stop->Map)
    {
        AvatarBack = FReturnLocation{};
        Residents.Reset();
    }
    Landing = StopId;
    auto* HUD = Album.Get();
    Set<FNameProperty>(HUD, TEXT("ChosenMap"), Stop->Map);
    Set<FNameProperty>(HUD, TEXT("ChosenSite"), Stop->Mark);
    Set<FIntProperty>(HUD, TEXT("PageSlot"), Stop->Page);
    Set<FIntProperty>(HUD, TEXT("MarkSlot"), Stop->Slot);
    Set<FBoolProperty>(HUD, TEXT("MenuActive"), false);
    Set<FBoolProperty>(GetGameInstance(), TEXT("NearDoor"), false);
    if (FName(*MapId) == Stop->Map)
    {
        StartHere();
    }
    else
    {
        Festival.Reset();
        Departing = true;
        Event(HUD, TEXT("Departure"));
    }
}
void UWalkBridge::SetLight()
{
    auto* GI = GetGameInstance();
    auto* HUD = Album.Get();
    UWorld* World = GetWorld();
    if (!GI || !HUD || !World)
        return;
    Set<FBoolProperty>(GI, TEXT("UseClock"), OverrideTime);
    Set<FBoolProperty>(GI, TEXT("UseSeason"), HasPreset);
    Set<FBoolProperty>(GI, TEXT("UseClimate"), HasPreset);
    Set<FIntProperty>(GI, TEXT("SunPhase"), TimeOfDay);
    Set<FIntProperty>(GI, TEXT("Quarter"), Season);
    Set<FIntProperty>(GI, TEXT("Climate"), Sky);
    Set<FIntProperty>(HUD, TEXT("TimeMode"), TimeOfDay);
    Set<FIntProperty>(HUD, TEXT("LeafMode"), Season);
    Set<FIntProperty>(HUD, TEXT("CloudMode"), Sky);
    Event(HUD, TEXT("Relight"));
    // Relight sets absolute intensities, so repeated time or sky selection
    // never compounds the user brightness multiplier.
    PortraitKey = FVector(-.24, .45, .84);
    for (TActorIterator<ADirectionalLight> It(World); It; ++It)
    {
        if (!It->ActorHasTag(TEXT("Sun")))
            continue;
        if (auto* Light = Cast<UDirectionalLightComponent>(It->GetLightComponent()))
        {
            Light->SetIntensity(Light->Intensity * Brightness * (Cloudy ? .50 : 1.));
            PortraitKey = -Light->GetForwardVector();
        }
    }
    if (Cloudy || Sky == 3)
    {
        for (TActorIterator<AExponentialHeightFog> It(World); It; ++It)
            if (auto* Fog = It->GetComponent())
                Fog->SetFogDensity(Fog->FogDensity * (Cloudy ? 1.38f : float(.58 + .525 * RainScale)));
    }
    if (Sky == 1 && !MapId.StartsWith(TEXT("L_room_")))
    {
        if (auto* Params = LoadObject<UMaterialParameterCollection>(
                nullptr, TEXT("/Game/Hasu/Materials/MPC_Skylight.MPC_Skylight")))
            UKismetMaterialLibrary::SetScalarParameterValue(World, Params, TEXT("Rain"), float(RainScale));
    }
    UE_LOG(LogCampusUI, Log, TEXT("Scene lighting %d season %d sky %d clouds %d"), TimeOfDay, Season, Sky,
           int(Cloudy));
}
void UWalkBridge::RefreshHint()
{
    auto* GI = GetGameInstance();
    FName Target = Read<FBoolProperty>(GI, TEXT("NearDoor")) ? Read<FNameProperty>(GI, TEXT("DoorMap")) : NAME_None;
    FName Point = Target.IsNone() ? NAME_None : Read<FNameProperty>(GI, TEXT("DoorPoint"));
    if (DoorLevel != Target || DoorMark != Point)
    {
        DoorLevel = Target;
        DoorMark = Point;
        DoorHint.Reset();
        if (!Target.IsNone())
        {
            for (const auto& It : Stops)
            {
                if (It.Value.Map == Target && It.Value.Mark == Point && It.Key != TEXT("gate"))
                {
                    DoorHint = It.Key;
                    break;
                }
            }
        }
    }
}
