// One continuous weather simulation per game instance. Only world references are replaced on travel.
struct FWalkClimate
{
    int32 Choice = -1;
    bool Cycle = false;
    double SeasonAge = 0., WeatherAge = 0.;
    float Loss = 0.f, Manual = -1.f, Pack = 0.f, Wet = 0.f;
    float Autumn = 0.f, Summer = 0.f, Spring = 1.f;
    FVector4f Air = FVector4f(0, 0, 0, 0);
    bool Initialized = false, Indoor = false;
    float ClearFogFalloff = 0.f;

    int32 Weather(const UWalkBridge& B) const
    {
        static constexpr int32 Forecast[][6] = {
            {0,4,1,0,3,0}, {0,1,4,0,1,0}, {0,3,0,4,1,0}, {2,4,2,0,3,2}
        };
        return Choice < 0 ? Forecast[B.Season][int32(WeatherAge / 110.) % 6] : Choice;
    }
    void Resolve(UWalkBridge& B)
    {
        const int32 Mode = Weather(B);
        B.Cloudy = Mode == 4;
        B.Sky = B.Cloudy ? 0 : Mode;
        B.HasPreset = true;
    }
    void Load(UWalkBridge& B)
    {
        GConfig->GetInt(TEXT("Campus"), TEXT("Season"), B.Season, GGameUserSettingsIni);
        GConfig->GetInt(TEXT("Campus"), TEXT("Weather"), Choice, GGameUserSettingsIni);
        GConfig->GetBool(TEXT("Campus"), TEXT("CycleSeasons"), Cycle, GGameUserSettingsIni);
        B.Season = FMath::Clamp(B.Season, 0, 3);
        Choice = FMath::Clamp(Choice, -1, 4);
        Resolve(B);
    }
    void Save(const UWalkBridge& B) const
    {
        GConfig->SetInt(TEXT("Campus"), TEXT("Season"), B.Season, GGameUserSettingsIni);
        GConfig->SetInt(TEXT("Campus"), TEXT("Weather"), Choice, GGameUserSettingsIni);
        GConfig->SetBool(TEXT("Campus"), TEXT("CycleSeasons"), Cycle, GGameUserSettingsIni);
        GConfig->SetDouble(TEXT("Campus"), TEXT("RainScale"), B.RainScale, GGameUserSettingsIni);
        GConfig->Flush(false, GGameUserSettingsIni);
    }
    void WeatherChanged(UWalkBridge& B)
    {
        WeatherAge = 0.;
        Resolve(B);
        B.SetLight();
        Save(B);
    }
    void SeasonChanged(UWalkBridge& B)
    {
        Manual = -1.f;
        SeasonAge = 0.;
        WeatherChanged(B);
    }

    struct FLightState
    {
        FQuat Rotation = FQuat::Identity;
        FLinearColor Direct = FLinearColor::White, Ambient = FLinearColor::White;
        float Power = 0, Fill = 0, Density = 0, Distance = 0, Night = 0, Twilight = 0;
    };
    struct FLamp
    {
        TWeakObjectPtr<ULightComponent> Light;
        float Full = 0, Start = 0, End = 0;
    };
    TWeakObjectPtr<UDirectionalLightComponent> Sun;
    TWeakObjectPtr<USkyLightComponent> SkyLight;
    TWeakObjectPtr<UExponentialHeightFogComponent> Fog;
    TArray<FLamp> Lamps;
    TArray<TWeakObjectPtr<AActor>> Fx[3];
    TWeakObjectPtr<UMaterialParameterCollectionInstance> Surface, WeatherFx;
    FLightState From, To;
    float Age = 0, Duration = 0, Dusk = 0, LastAmount = -1;
    int32 LastPhase = -1;

#include "nativeSnow.inl"
#include "nativeCanopy.inl"
    void Bind(UWalkBridge& B)
    {
        auto* W = B.GetWorld();
        ResetTracks();
        Sun.Reset();
        SkyLight.Reset();
        Fog.Reset();
        Lamps.Reset();
        Indoor = B.MapId.StartsWith(TEXT("L_room_"));
        auto Instance = [W](const TCHAR* Path) -> UMaterialParameterCollectionInstance* {
            auto* P = LoadObject<UMaterialParameterCollection>(nullptr, Path);
            return P ? W->GetParameterCollectionInstance(P) : nullptr;
        };
        Paths = Instance(TEXT("/Game/Hasu/Materials/MPC_Town.MPC_Town"));
        Surface = Instance(TEXT("/Game/Hasu/Materials/MPC_Skylight.MPC_Skylight"));
        WeatherFx = Instance(TEXT("/Game/Hasu/Materials/MPC_Climate.MPC_Climate"));
        for (TActorIterator<ADirectionalLight> I(W); I; ++I)
            if (I->ActorHasTag(TEXT("Sun")))
                Sun = Cast<UDirectionalLightComponent>(I->GetLightComponent());
        for (TActorIterator<ASkyLight> I(W); I; ++I)
            if (I->ActorHasTag(TEXT("Sky")))
                SkyLight = I->GetLightComponent();
        for (TActorIterator<AExponentialHeightFog> I(W); I; ++I)
            if (I->ActorHasTag(TEXT("Fog")) || !Fog.IsValid())
                Fog = I->GetComponent();
        for (TActorIterator<APointLight> I(W); I; ++I)
            if (I->ActorHasTag(TEXT("Lantern")))
                if (auto* L = I->GetLightComponent())
                    Lamps.Add(FLamp{L, L->Intensity});
        static const FName Tags[] = {TEXT("Drizzle"), TEXT("Flurry"), TEXT("LeafDance")};
        for (int32 I = 0; I < 3; ++I)
        {
            Fx[I].Reset();
            TArray<AActor*> Actors;
            UGameplayStatics::GetAllActorsWithTag(W, Tags[I], Actors);
            for (AActor* Actor : Actors)
                Fx[I].Add(Actor);
        }
        BindCanopies(B);
        ClearFogFalloff = Fog.IsValid() ? Fog->FogHeightFalloff : 0.f;
        LastPhase = -1;
    }
    FLightState ReadLights() const
    {
        FLightState S;
        if (const auto* L = Sun.Get())
        {
            S.Rotation = L->GetComponentQuat();
            S.Power = L->Intensity;
            S.Direct = L->GetLightColor();
        }
        if (const auto* L = SkyLight.Get())
        {
            S.Fill = L->Intensity;
            S.Ambient = L->GetLightColor();
        }
        if (const auto* F = Fog.Get())
        {
            S.Density = F->FogDensity;
            S.Distance = F->StartDistance;
        }
        if (auto* P = Surface.Get())
            P->GetScalarParameterValue(TEXT("Night"), S.Night);
        S.Twilight = Dusk;
        return S;
    }
    void Blend(UWalkBridge& B, float T)
    {
        const float A = T*T*(3.f - 2.f*T);
        if (auto* L = Sun.Get())
        {
            L->SetWorldRotation(FQuat::Slerp(From.Rotation, To.Rotation, A));
            L->SetLightColor(FMath::Lerp(From.Direct, To.Direct, A));
            L->SetIntensity(FMath::Lerp(From.Power, To.Power, A));
            B.PortraitKey = -L->GetForwardVector();
        }
        if (auto* L = SkyLight.Get())
        {
            L->SetLightColor(FMath::Lerp(From.Ambient, To.Ambient, A));
            L->SetIntensity(FMath::Lerp(From.Fill, To.Fill, A));
        }
        if (auto* F = Fog.Get())
        {
            F->SetFogDensity(FMath::Lerp(From.Density, To.Density, A));
            F->SetStartDistance(FMath::Lerp(From.Distance, To.Distance, A));
        }
        for (auto& Lamp : Lamps)
        {
            if (T > 0.f && T < 1.f && Lamp.Start == Lamp.End)
                continue;
            if (auto* L = Lamp.Light.Get())
            {
                const float Power = FMath::Lerp(Lamp.Start, Lamp.End, A);
                L->SetVisibility(Power > 0.f);
                L->SetIntensity(Power > 0.f ? Power : Lamp.Full);
            }
        }
        Dusk = FMath::Lerp(From.Twilight, To.Twilight, A);
        if (auto* P = Surface.Get())
            P->SetScalarParameterValue(TEXT("Night"), FMath::Lerp(From.Night, To.Night, A));
    }
    void Relight(UWalkBridge& B)
    {
        const bool Arrival = !B.Started;
        if (Arrival)
            Bind(B);
        // Read the authored targets once, then restore the exact in-flight state within this frame.
        // This also handles interrupted transitions without compounding the brightness setting.
        From = ReadLights();
        for (auto& Lamp : Lamps)
            if (auto* L = Lamp.Light.Get())
            {
                Lamp.Start = L->IsVisible() ? L->Intensity : 0.f;
                L->SetIntensity(Lamp.Full);
            }
        Event(B.Album.Get(), TEXT("Relight"));
        To = ReadLights();
        for (auto& Lamp : Lamps)
            if (auto* L = Lamp.Light.Get())
            {
                Lamp.Full = L->Intensity;
                // Leave the dusk sources at a lower level while sunlight still fills the scene.
                Lamp.End = L->IsVisible() ? Lamp.Full * (B.TimeOfDay == 1 ? .36f : 1.f) : 0.f;
            }
        To.Twilight = B.TimeOfDay == 1 ? 1.f : (B.TimeOfDay == 3 ? .30f : 0.f);
        To.Power *= float(B.Brightness);
        if (!Indoor)
        {
            if (B.Cloudy)
            {
                To.Power *= .50f;
                To.Density *= 1.38f;
            }
            else if (B.Sky == 3)
                To.Density *= float(.58 + .525 * B.RainScale);
        }
        LastAmount = float(B.RainScale);
        Duration = Arrival ? 0.f : (B.TimeOfDay == LastPhase ? 2.15f : 3.6f);
        LastPhase = B.TimeOfDay;
        Age = 0.f;
        Blend(B, Arrival ? 1.f : 0.f);
        Advance(B, 0.f);
    }

    static float Chase(float V, float Target, float Gain)
    {
        return FMath::Abs(Target - V) < .0005f ? Target : FMath::Lerp(V, Target, Gain);
    }
    void Advance(UWalkBridge& B, float Dt)
    {
        // The four channels are cloud cover, haze, rain and snow in the original forecast.
        static constexpr float SkyTable[5][4] = {
            {0,0,0,0}, {.96f,.28f,1,0}, {.877f,.247f,0,1}, {.64f,.96f,0,0}, {.72f,.08f,0,0}
        };
        const float* Target = SkyTable[Weather(B)];
        const float Amount = float(B.RainScale);
        const float Gain = Initialized ? 1.f - FMath::Exp(-1.34f * Dt) : 1.f;
        for (int32 I = 0; I < 4; ++I)
            Air[I] = Chase(Air[I], Target[I] * (I < 2 ? .55f + .54f*Amount : Amount), Gain);
        // A shallow layer of haze softens distant hills; retain every level's own clear falloff.
        if (!Indoor && ClearFogFalloff > 0.f)
            if (auto* F = Fog.Get())
            {
                const float Falloff = ClearFogFalloff * (1.f - .27f * Air.Y);
                if (!FMath::IsNearlyEqual(F->FogHeightFalloff, Falloff, .00002f))
                    F->SetFogHeightFalloff(Falloff);
            }
        Spring = Chase(Spring, B.Season == 0 ? 1.f : 0.f, Gain);
        // Zero on both channels is the pink spring atlas. Keep the evergreen base and some
        // ochre in winter, especially during the seconds before snow has covered the crown.
        Summer = Chase(Summer, (B.Season == 1 || B.Season == 3) ? 1.f : 0.f, Gain);
        Autumn = Chase(Autumn, B.Season == 2 ? 1.f : (B.Season == 3 ? .30f : 0.f), Gain);
        const float SeasonalLoss = B.Season == 3 ? 1.f : (B.Season == 2 ? FMath::Min(.86f, .12f + float(SeasonAge/133.)) : 0.f);
        Loss = Chase(Loss, Manual >= 0.f ? Manual : SeasonalLoss, Gain);
        const float SnowTarget = B.Sky == 2 ? 1.f : (B.Season == 3 ? (B.Sky == 1 ? .11f : .42f) : 0.f);
        if (!Initialized)
            Pack = B.Season == 3 ? SnowTarget * .46f : 0.f;
        const bool Melting = SnowTarget < Pack;
        const float Rate = Melting ? (B.Sky == 1 ? .21f : (B.Season == 3 ? .024f : .17f)) : .102f * (.2f + Amount);
        Pack = Chase(Pack, SnowTarget, 1.f - FMath::Exp(-Dt*Rate));
        const float Moisture = FMath::Max(Air.Z, Melting ? Pack * .49f : 0.f);
        Wet = Initialized ? Chase(Wet, Moisture, 1.f - FMath::Exp(-Dt * (Air.Z > .01f ? .79f : .125f))) : Moisture * .52f;
        Initialized = true;

        // Winter uses a warm tint on the trees. Only an actual autumn can shed leaves.
        FallSeason = Chase(FallSeason, B.Season == 2 ? 1.f : 0.f, Gain);
        const float Dry = Indoor ? 0.f : (1.f - FMath::SmoothStep(.04f,.48f,Air.W)) *
            (1.f - FMath::SmoothStep(.04f,.40f,Pack)) * (1.f - .80f*FMath::Min(1.f,Air.Z));
        FallingPetals = BlossomSites ? Spring * Dry * .78f * (1.f-FMath::SmoothStep(.55f,.95f,Loss)) : 0.f;
        FallingLeaves = Branches.IsEmpty() ? 0.f :
            FallSeason * Dry * (.25f + .75f * FMath::Sin(Loss * UE_PI));
        UpdateDrift(B);
        const float Amounts[] = {Air.Z, Air.W};
        Precipitation(0,Indoor || Air.Z < .001f);
        Precipitation(1,Indoor || Air.W < .001f);
        UpdateSnowprints(B,Dt);
        for (int32 I = 0; I < UE_ARRAY_COUNT(Amounts); ++I)
            for (const auto& Weak : Fx[I])
                if (AActor* A = Weak.Get())
                {
                    const bool Hide = Indoor || Amounts[I] < .001f;
                    if (Hide != A->IsHidden())
                        A->SetActorHiddenInGame(Hide);
                }
        if (auto* P = Surface.Get())
        {
            P->SetScalarParameterValue(TEXT("Summer"), Summer);
            P->SetScalarParameterValue(TEXT("Autumn"), Autumn);
            P->SetScalarParameterValue(TEXT("Petal"), FallingPetals);
            P->SetScalarParameterValue(TEXT("Rain"), Indoor ? 0.f : Wet);
            P->SetScalarParameterValue(TEXT("Snow"), Indoor ? 0.f : Pack);
        }
        if (auto* P = WeatherFx.Get())
        {
            P->SetScalarParameterValue(TEXT("RainDrops"), Indoor ? 0.f : Air.Z);
            P->SetScalarParameterValue(TEXT("SnowFlakes"), Indoor ? 0.f : Air.W);
            P->SetScalarParameterValue(TEXT("Leaves"), FallingLeaves);
            // Leave a connected silhouette at full loss. The canopy atlas includes evergreen clusters.
            P->SetScalarParameterValue(TEXT("LeafLoss"), Loss * .76f);
            P->SetScalarParameterValue(TEXT("Clouds"), Air.X);
            P->SetScalarParameterValue(TEXT("Twilight"), Dusk);
        }
    }
    void Tick(UWalkBridge& B, float Dt)
    {
        Dt = FMath::Clamp(Dt, 0.f, .5f);
        SeasonAge += Dt;
        WeatherAge += Dt;
        if (Cycle && SeasonAge >= 180.)
        {
            B.Season = (B.Season + 1) % 4;
            SeasonAge = FMath::Fmod(SeasonAge, 180.);
            WeatherAge = SeasonAge;
            Manual = -1.f;
            Resolve(B);
            B.SetLight();
            Save(B);
            B.RefreshMenu();
        }
        else if (Weather(B) != (B.Cloudy ? 4 : B.Sky))
        {
            Resolve(B);
            B.SetLight();
        }
        // Strength is a live slider. Avoid re-running the level script while dragging it.
        if (LastAmount != float(B.RainScale))
        {
            if (B.Sky == 3 && !Indoor)
            {
                To.Density *= (.58f + .525f*float(B.RainScale)) / (.58f + .525f*LastAmount);
                if (Age >= Duration)
                {
                    From = ReadLights();
                    Duration = .35f;
                    Age = 0.f;
                }
            }
            LastAmount = float(B.RainScale);
        }
        if (Age < Duration)
        {
            Age = FMath::Min(Age + Dt, Duration);
            Blend(B, Age / Duration);
        }
        Advance(B, Dt);
        Trace(B, Dt);
    }

    // Opt-in samples for validating a packaged build without editor instrumentation.
    double Time = 0., Next = 0.;
    void Trace(UWalkBridge& B, float Dt)
    {
        static const bool Enabled = FParse::Param(FCommandLine::Get(), TEXT("CampusPerf"));
        if (!Enabled)
            return;
        Time += Dt;
        if (Time < Next)
            return;
        const FLightState State = ReadLights();
        float Drops = -1.f;
        if (auto* P = WeatherFx.Get())
            P->GetScalarParameterValue(TEXT("RainDrops"), Drops);
        int32 ActiveClouds = 0, LegacyDraws = 0;
        for (const auto& Cloud : StockClouds)
            if (Cloud.IsValid() && !Cloud->IsHidden() && Cloud->GetRootComponent()->IsVisible())
                ++ActiveClouds;
        for (const auto& Weak : Fx[2])
            if (auto* Actor = Weak.Get())
                if (!Actor->IsHidden() && Actor->GetRootComponent()->IsVisible())
                    ++LegacyDraws;
        const FVector Eye = CanopyEye(B);
        double Nearest = 1.e9;
        Nearby(Eye, [&](const FBranch& Site)
        {
            if (Site.Blossom)
                Nearest = FMath::Min(Nearest, FVector::Dist2D(Eye,Site.Center));
        });
        const FString Line = FString::Printf(TEXT("%.2f,%s,%d,%d,%d,%.3f,%.3f,%.3f,%.4f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%d,%d,%d,%d,%d,%d,%d,%.1f,%.3f,%.3f,%d,%d,%d,%.1f,%.1f,%.1f\n"),
            Time,*B.MapId,B.TimeOfDay,B.Season,Weather(B),State.Power,State.Fill,State.Night,State.Density,Dusk,
            Drops,Air.W,Wet,Pack,Loss,Air.X,Fx[0].Num(),Fx[1].Num(),Fx[2].Num(),Lamps.Num(),
            ActiveClouds,LegacyDraws,BlossomSites,Nearest < 1.e9 ? Nearest*.01 : -1.,
            FallingPetals,FallingLeaves,PetalCount,LeafCount,Drift.IsValid() && Drift->IsVisible() ? 1 : 0,
            Eye.X,Eye.Y,Eye.Z);
        const FString Header = TEXT("second,map,time,season,sky,sun,fill,night,fog,twilight,rain,snow,wet,pack,loss,cloud,rainMesh,snowMesh,leafMesh,lamps,stockClouds,oldLeafDraws,blossomSites,nearestCherryM,bloom,leafFall,petalCards,leafCards,driftDraw,eyeX,eyeY,eyeZ\n");
        FFileHelper::SaveStringToFile(Next == 0 ? Header + Line : Line, *(FPaths::ProjectSavedDir()/TEXT("Climate.csv")),
            FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM, &IFileManager::Get(), Next == 0 ? 0 : FILEWRITE_Append);
        Next = Time + .2;
    }
};
