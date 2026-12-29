void UWalkBridge::ReleaseAvatar(bool ReturnToStart)
{
    auto* PC = Player.Get();
    auto* Pawn = Walker.Get();
    if (PC && Pawn && !Avatar.IsEmpty())
    {
        if (ReturnToStart && AvatarBack.Place == MapId &&
            FVector::Dist2D(Pawn->GetActorLocation(), AvatarAnchor) < 60.)
        {
            ClearMotion();
            Pawn->SetActorLocation(AvatarBack.Where, false, nullptr, ETeleportType::TeleportPhysics);
            PC->SetControlRotation(AvatarBack.Facing);
        }
        if (!Lens.IsValid())
            PC->SetViewTarget(Pawn);
        if (PC->PlayerCameraManager)
            PC->PlayerCameraManager->SetGameCameraCutThisFrame();
        UE_LOG(LogCampusUI, Log, TEXT("Released campus resident %s"), *Avatar);
    }
    if (AvatarLens.IsValid())
        AvatarLens->Destroy();
    AvatarLens.Reset();
    Avatar.Reset();
    AvatarBack = FReturnLocation{};
}
void UWalkBridge::PossessResident(const FString& Id, bool First)
{
    auto* Pawn = Walker.Get();
    auto* PC = Player.Get();
    if (!Pawn || !PC || !Residents || !ShowPeople || Lens.IsValid() || !FWalkResidents::IsCampus(MapId))
        return;
    if (Id.IsEmpty())
    {
        ReleaseAvatar(true);
        return;
    }
    FVector Feet;
    double Yaw;
    if (!Avatar.IsEmpty() || !Residents->CanEnter(Id, Feet, Yaw))
        return;
    AvatarBack = FReturnLocation{MapId, Pawn->GetActorLocation(), PC->GetControlRotation()};
    Avatar = Id;
    AvatarAnchor = Feet + FVector(0., 0., Pawn->GetCapsuleComponent()->GetScaledCapsuleHalfHeight() + 2.);
    ClearMotion();
    Pawn->SetActorLocation(AvatarAnchor, false, nullptr, ETeleportType::TeleportPhysics);
    FirstPerson = First;
    PC->SetControlRotation(
        FRotator(FMath::RadiansToDegrees(First ? -.06 : -.19), -90. - FMath::RadiansToDegrees(Yaw), 0.));
    PC->PlayerCameraManager->SetGameCameraCutThisFrame();
    UE_LOG(LogCampusUI, Log, TEXT("Possessed %s in %s first=%d"), *Id, *MapId, int32(First));
}
void UWalkBridge::SetResidentsVisible(bool Show)
{
    ShowPeople = Show;
    if (!Show)
    {
        ReleaseAvatar(true);
        Residents.Reset();
    }
}
void UWalkBridge::UpdateResidents()
{
    if (!ShowPeople || !FWalkResidents::IsCampus(MapId) || !Walker.IsValid())
        return;
    if (MapId != TEXT("L_campus") && MapId != TEXT("L_room_dorm2f") && Avatar.IsEmpty())
    {
        Residents.Reset();
        return;
    }
    if (!Residents)
        Residents = MakeShared<FWalkResidents>();
    // Preserve the time and weather palette without applying a second
    // physically based lighting pass over the hand-painted actor sheets.
    const float Palette = float(TimeOfDay + (MapId == TEXT("L_campus") ? 0 : 4) + (Cloudy || Sky != 0 ? 8 : 0));
    const FLinearColor Ink(float(PortraitKey.X), float(PortraitKey.Y), float(PortraitKey.Z), Palette);
    Residents->Tick(Walker.Get(), MapId, Avatar, !Lens.IsValid() && FirstPerson, Ink);
}
void UWalkBridge::FollowResident(FRotator Rotation, float HorizontalFov)
{
    auto* PC = Player.Get();
    auto* Pawn = Walker.Get();
    if (!PC || !Pawn || !Residents || Avatar.IsEmpty() || Lens.IsValid())
        return;
    if (!AvatarLens.IsValid())
    {
        FActorSpawnParameters Params;
        Params.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
        Params.ObjectFlags = RF_Transient;
        AvatarLens = GetWorld()->SpawnActor<ACameraActor>(FVector::ZeroVector, FRotator::ZeroRotator, Params);
    }
    ACameraActor* Follow = AvatarLens.Get();
    if (!Follow)
        return;
    const FVector Feet =
        Pawn->GetActorLocation() - FVector(0., 0., Pawn->GetCapsuleComponent()->GetScaledCapsuleHalfHeight());
    const double Height = Residents->Height(Avatar);
    const FVector Forward = FRotator(0., Rotation.Yaw, 0.).Vector();
    FVector Position;
    if (FirstPerson)
        Position = Feet + Forward * 6. + FVector(0., 0., Height + .28 * Residents->Lift(Avatar));
    else
    {
        Rotation.Pitch = FMath::Clamp(Rotation.Pitch, -67.609, 40.107);
        const FVector Focus = Feet + FVector(0., 0., .70 * Height);
        const double Range = MapId == TEXT("L_campus") ? 315. : 225.;
        const FVector Direction = Rotation.Vector();
        FVector Wanted = Focus - Direction * Range;
        Wanted.Z = FMath::Max(Wanted.Z, Feet.Z + 27.);
        FCollisionQueryParams Query(SCENE_QUERY_STAT(CampusFollow), false, Pawn);
        const FCollisionShape Shape = FCollisionShape::MakeSphere(9.f);
        auto Test = [&](const FVector& End)
        {
            FVector Inside;
            if (MapId == TEXT("L_room_dorm2f") && Residents->DormView(Focus, End, Inside))
                return Inside;
            FHitResult Wall;
            if (GetWorld()->SweepSingleByChannel(Wall, Focus, End, FQuat::Identity, ECC_Camera, Shape, Query))
                return Focus + (End - Focus).GetSafeNormal() * FMath::Max(0., Wall.Distance - 3.);
            return End;
        };
        Position = Test(Wanted);
        if (FVector::Dist2D(Position, Feet) < 73.)
        {
            // Close to a wall use the source's elevated view, also sweep
            // upward to stop at a low ceiling.
            const double Back = FMath::Max(10., FVector::Dist2D(Position, Feet));
            Position = Test(Feet - Forward * Back + FVector(0., 0., FMath::Min(229., Height + 79.)));
            Rotation = (Feet + FVector(0., 0., Height * .72) - Position).Rotation();
        }
    }
    Follow->SetActorLocationAndRotation(Position, Rotation);
    Follow->GetCameraComponent()->SetConstraintAspectRatio(false);
    Follow->GetCameraComponent()->SetFieldOfView(HorizontalFov);
    if (PC->GetViewTarget() != Follow)
        PC->SetViewTarget(Follow);
}
