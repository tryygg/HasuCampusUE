void UWalkBridge::Camera(const FString& Id)
{
    auto* PC = Player.Get();
    auto* Pawn = Walker.Get();
    if (!PC || !Pawn)
        return;
    ClearMotion();
    if (Id.IsEmpty())
    {
        if (Lens.IsValid())
        {
            PC->SetViewTarget(Pawn);
            Lens->Destroy();
            Lens.Reset();
            PC->PlayerCameraManager->SetGameCameraCutThisFrame();
        }
        Free = false;
        ViewId.Reset();
        return;
    }
    if (Id != TEXT("free") && MapId != TEXT("L_campus"))
    {
        PresetIntent = Id;
        Travel(TEXT("gate"));
        return;
    }
    if (!Lens.IsValid())
    {
        FActorSpawnParameters Spawn;
        Spawn.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
        Spawn.ObjectFlags |= RF_Transient;
        Lens = GetWorld()->SpawnActor<ACameraActor>(FVector::ZeroVector, FRotator::ZeroRotator, Spawn);
    }
    if (!Lens.IsValid())
        return;
    Lens->GetCameraComponent()->SetConstraintAspectRatio(false);
    const bool bFree = Id == TEXT("free");
    Free = bFree;
    ViewId = Id;
    if (Free)
    {
        FlightPos = Pawn->GetPawnViewLocation();
        FlightRot = PC->GetControlRotation();
        if (!Avatar.IsEmpty())
        {
            FlightPos -= FRotator(0., FlightRot.Yaw, 0.).Vector() * 140.;
            FlightPos.Z += 46.;
        }
    }
    else
    {
        // Coordinates in the authored campus frame, x east, y up, z south.
        auto Shot = [&](FVector Aim, FVector EyePos)
        {
            Pivot = FVector(Aim.X, Aim.Z, Aim.Y) * 100.;
            FlightPos = FVector(EyePos.X, EyePos.Z, EyePos.Y) * 100.;
            FlightRot = (Pivot - FlightPos).Rotation();
            CamRange = FVector::Distance(Pivot, FlightPos);
        };
        if (Id == TEXT("dorm"))
            Shot({-348, -10, 231}, {-308, 23, 293});
        else if (Id == TEXT("lake"))
            Shot({-232, -19.4, -133}, {-186, 42, -36});
        else if (Id == TEXT("pavilion"))
        {
            const double Ground =
                Stops.Contains(TEXT("teahouse")) ? (Stops[TEXT("teahouse")].Center.Z - 96.) * .01 : -15.;
            Shot({-222, Ground + 1., -36}, {-199, Ground + 17., -13});
        }
        else if (Id == TEXT("halls"))
            Shot({-102, -6, 73}, {-126, 16, 119});
        else if (Id == TEXT("dome"))
            Shot({-114, -1, 9}, {-72, 28, 62});
        else
        {
            const auto Sz = ViewHost->Viewport->GetSizeXY();
            const FVector Aim(-.7, -10, -28.5), From(413.8, 402.9, -152);
            Shot(Aim, Aim + (From - Aim) * FMath::Max(.94, 1.5 * Sz.Y / FMath::Max(1, Sz.X)));
        }
    }
    Lens->SetActorLocationAndRotation(FlightPos, FlightRot);
    PC->SetViewTarget(Lens.Get());
    PC->PlayerCameraManager->SetGameCameraCutThisFrame();
}
void UWalkBridge::UpdateCamera(float Dt)
{
    APlayerController* PC = Player.Get();
    ACharacter* Pawn = Walker.Get();
    if (!PC || !Pawn || !PC->PlayerCameraManager || !ViewHost.IsValid() || !ViewHost->Viewport)
        return;
    const FIntPoint Sz = ViewHost->Viewport->GetSizeXY();
    const bool Overview = Lens.IsValid() && !Free;
    const double VerticalFOV = Overview ? (ViewId == TEXT("all") ? 34.5 : 46.) : Zoom;
    const double Aspect = FMath::Clamp(double(Sz.X) / FMath::Max(1, Sz.Y), .3, 5.);
    float Fov = float(
        2. * FMath::RadiansToDegrees(FMath::Atan(FMath::Tan(FMath::DegreesToRadians(VerticalFOV * .5)) * Aspect)));
    Fov = FMath::Clamp(Fov, 10.f, 161.f);
    if (FPlatformTime::Seconds() - LastDrive > .75 && (Ahead || Side || Vertical || Pan || Tilt))
        ClearMotion();
    if (!FSlateApplication::Get().IsActive() && !FApp::IsUnattended())
    {
        if (Ahead || Side || Vertical || Pan || Tilt)
            ClearMotion();
    }
    // Movement cannot wait on a browser paint or an audio file being decoded.
    double AheadNow = Ahead, SideNow = Side, PanNow = Pan, TiltNow = Tilt, VerticalNow = Vertical;
    bool SprintNow = Sprint;
    if (Keyboard && !Keyboard->Paused && !Overview && !Keyboard->Held.IsEmpty())
    {
        const auto& Keys = *Keyboard;
        AheadNow += Keys.Axis(EKeys::W, EKeys::S);
        SideNow += Keys.Axis(EKeys::D, EKeys::A);
        PanNow += Keys.Axis(EKeys::Left, EKeys::Right);
        TiltNow += Keys.Axis(EKeys::Up, EKeys::Down);
        VerticalNow += double(Keys.Held.Contains(EKeys::SpaceBar)) -
                       double(Keys.Held.Contains(EKeys::LeftControl) || Keys.Held.Contains(EKeys::RightControl));
        SprintNow |= Keys.Held.Contains(EKeys::LeftShift) || Keys.Held.Contains(EKeys::RightShift);
    }
    const double Step = FMath::Clamp(double(Dt), 0., .09);
    const double H = FMath::RadiansToDegrees(Azimuth + 1.85 * PanNow * Step);
    const double V = FMath::RadiansToDegrees(Elevation + 1.20 * TiltNow * Step);
    Azimuth = Elevation = 0.;
    if (Lens.IsValid())
    {
        FlightRot.Yaw = FRotator::NormalizeAxis(FlightRot.Yaw - H);
        FlightRot.Pitch = FMath::Clamp(FlightRot.Pitch + V, Free ? -85.94 : -89.98, Free ? 85.94 : 86.);
        if (Free)
        {
            const FVector Forward = FlightRot.Vector();
            const FVector Right = FRotationMatrix(FRotator(0., FlightRot.Yaw, 0.)).GetUnitAxis(EAxis::Y);
            FlightPos += (Forward * AheadNow + Right * SideNow + FVector::UpVector * VerticalNow) *
                         (Step * (SprintNow ? 700. : 220.));
        }
        else
            FlightPos = Pivot - FlightRot.Vector() * CamRange;
        Lens->SetActorLocationAndRotation(FlightPos, FlightRot);
        Lens->GetCameraComponent()->SetFieldOfView(Fov);
        return;
    }
    PC->PlayerCameraManager->DefaultFOV = Fov;
    FRotator R = PC->GetControlRotation();
    R.Yaw = FRotator::NormalizeAxis(R.Yaw - H);
    R.Pitch = FMath::Clamp(FRotator::NormalizeAxis(R.Pitch) + V, -77.35, 77.35);
    R.Roll = 0.;
    if (H || V)
        PC->SetControlRotation(R);
    if (FMath::Abs(AheadNow) + FMath::Abs(SideNow) > KINDA_SMALL_NUMBER)
    {
        const FRotationMatrix Axes(FRotator(0., R.Yaw, 0.));
        FVector Motion = Axes.GetUnitAxis(EAxis::X) * AheadNow + Axes.GetUnitAxis(EAxis::Y) * SideNow;
        Pawn->GetCharacterMovement()->MaxWalkSpeed = float(100. * (SprintNow ? RunPace : Pace) *
                                                           (Avatar.IsEmpty() ? 1.
                                                            : SprintNow      ? .93
                                                                             : .58));
        if (Festival)
        {
            const FVector Feet =
                Pawn->GetActorLocation() - FVector(0., 0., Pawn->GetCapsuleComponent()->GetScaledCapsuleHalfHeight());
            const double Reach = FMath::Max(5., Step * Pawn->GetCharacterMovement()->MaxWalkSpeed + 3.);
            const auto Clear = [&](FVector Axis)
            {
                if (Axis.IsNearlyZero())
                    return false;
                const FVector Unit = Axis.GetSafeNormal();
                for (double S = 4.; S < Reach + 4.; S += 4.)
                    if (Festival->Blocks(Feet + Unit * FMath::Min(S, Reach)))
                        return false;
                return true;
            };
            if (!Festival->Blocks(Feet) && !Clear(Motion))
            {
                const FVector AlongX(Motion.X, 0., 0.), AlongY(0., Motion.Y, 0.);
                if (Clear(AlongX))
                    Motion = AlongX;
                else if (Clear(AlongY))
                    Motion = AlongY;
                else
                {
                    Motion = FVector::ZeroVector;
                    Pawn->GetCharacterMovement()->StopMovementImmediately();
                }
            }
        }
        Pawn->AddMovementInput(Motion.GetSafeNormal(), float(FMath::Min(1., Motion.Size())), true);
    }
    FollowResident(R, Fov);
}
void UWalkBridge::StopCapture()
{
    if (CaptureHandle.IsValid())
        UGameViewportClient::OnScreenshotCaptured().Remove(CaptureHandle);
    CaptureHandle.Reset();
    RequestPhoto = false;
}
void UWalkBridge::Photograph()
{
    if (RequestPhoto || FScreenshotRequest::IsScreenshotRequested())
        return;
    CaptureHandle = UGameViewportClient::OnScreenshotCaptured().AddUObject(this, &UWalkBridge::SavePicture);
    RequestPhoto = true;
    CaptureAt = FPlatformTime::Seconds();
    FScreenshotRequest::RequestScreenshot(false);
}
void UWalkBridge::SavePicture(int32 W, int32 H, const TArray<FColor>& Pixels)
{
    StopCapture();
    if (W <= 0 || H <= 0 || Pixels.Num() != int64(W) * H)
    {
        Execute(TEXT("window.campusPicture('')"));
        return;
    }
    auto& Images = FModuleManager::LoadModuleChecked<IImageWrapperModule>(TEXT("ImageWrapper"));
    auto Jpg = Images.CreateImageWrapper(EImageFormat::JPEG);
    bool Saved = false;
    if (Jpg && Jpg->SetRaw(Pixels.GetData(), int64(W) * H * sizeof(FColor), W, H, ERGBFormat::BGRA, 8))
    {
        auto Data = Jpg->GetCompressed(95);
        const FString Dir = FPaths::ScreenShotDir();
        IFileManager::Get().MakeDirectory(*Dir, true);
        const FString Filename =
            Dir / (TEXT("hasunosora-") + FDateTime::Now().ToString(TEXT("%Y%m%d%H%M%S-%s")) + TEXT(".jpg"));
        Saved = !Data.IsEmpty() && FFileHelper::SaveArrayToFile(Data, *Filename);
        if (Saved)
        {
            const FString Enc = FBase64::Encode(Data.GetData(), uint32(Data.Num()));
            // CEF uses bounded IPC messages. Stream the preview after the file has been saved.
            Execute(TEXT("window._hasuSnap=''"));
            for (int32 Begin = 0; Begin < Enc.Len(); Begin += 49152)
                Execute(FString(TEXT("window._hasuSnap+='")) + Enc.Mid(Begin, 49152) + TEXT("'"));
            Execute(TEXT("window.campusPicture(window._hasuSnap);delete window._hasuSnap"));
            UE_LOG(LogCampusUI, Log, TEXT("Snapshot %dx%d %s"), W, H, *Filename);
        }
    }
    if (!Saved)
        Execute(TEXT("window.campusPicture('')"));
}
