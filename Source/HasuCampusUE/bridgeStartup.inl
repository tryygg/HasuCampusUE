void UWalkBridge::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    if (IsRunningCommandlet() || IsRunningDedicatedServer() || !FSlateApplication::IsInitialized())
        return;
#if !UE_BUILD_SHIPPING
    if (FParse::Param(FCommandLine::Get(), TEXT("ScenePass")))
        return;
#endif
    Live = ReadStops();
    UE_LOG(LogCampusUI, Log, TEXT("Campus interface routes %d"), Stops.Num());
}
void UWalkBridge::Deinitialize()
{
    Live = false;
    ReleaseAvatar(false);
    Residents.Reset();
    Festival.Reset();
    StopCapture();
    ReleasePanel();
    Super::Deinitialize();
}
void UWalkBridge::ReleasePanel()
{
    if (Keyboard)
    {
        if (FSlateApplication::IsInitialized())
            FSlateApplication::Get().UnregisterInputPreProcessor(Keyboard);
        Keyboard.Reset();
    }
    if (Panel)
    {
        if (ViewHost.IsValid())
            ViewHost->RemoveViewportWidgetContent(Panel.ToSharedRef());
        Panel.Reset();
        Menu.Reset();
    }
    ViewHost.Reset();
}
bool UWalkBridge::IsTickable() const
{
    return !IsTemplate() && Live;
}
UWorld* UWalkBridge::GetTickableGameObjectWorld() const
{
    return GetWorld();
}
TStatId UWalkBridge::GetStatId() const
{
    RETURN_QUICK_DECLARE_CYCLE_STAT(UWalkBridge, STATGROUP_Tickables);
}

bool UWalkBridge::ReadStops()
{
    FString Doc;
    if (!FFileHelper::LoadFileToString(Doc, *(Files() / TEXT("routes.json"))))
        return false;
    Json Root;
    if (!FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(Doc), Root) || !Root)
        return false;
    for (const auto& Entry : Root->Values)
    {
        auto Obj = Entry.Value->AsObject();
        FString Level = Text(Obj, TEXT("level")), Mark = Text(Obj, TEXT("site"));
        if (!Level.StartsWith(TEXT("L_")) ||
            !(Mark.StartsWith(TEXT("Postmark_")) || Mark.StartsWith(TEXT("Portal_"))))
            continue;
        bool Legal = true;
        for (TCHAR C : Level)
            if (!(FChar::IsAlnum(C) || C == '_'))
                Legal = false;
        if (!Legal)
            continue;
        FWalkStop& Stop = Stops.Add(Text(Obj, TEXT("id")), FWalkStop{});
        Stop.Map = FName(Level);
        Stop.Mark = FName(Mark);
        Stop.Page = FMath::Clamp(int(Value(Obj, TEXT("page"))), 0, 11);
        Stop.Slot = FMath::Clamp(int(Value(Obj, TEXT("slot"))), 0, 11);
        Stop.Center = FVector(Value(Obj, TEXT("x")), Value(Obj, TEXT("y")), Value(Obj, TEXT("z")));
        Stop.Looking = FRotator(Value(Obj, TEXT("pitch")), Value(Obj, TEXT("yaw")), 0.);
        Stop.Label = Text(Obj, TEXT("title"));
        Stop.Alias = Text(Obj, TEXT("alias"));
        Stop.VerticalFov = Value(Obj, TEXT("fov"));
        Stop.UsePose = Bool(Obj, TEXT("custom"));
    }
    return Stops.Contains(TEXT("gate"));
}
bool UWalkBridge::TryAttach()
{
    auto* Instance = GetGameInstance();
    auto* Host = Instance ? Instance->GetGameViewportClient() : nullptr;
    if (!Host || !Host->Viewport || !Host->GetGameViewportWidget().IsValid())
        return false;
    if (Panel && ViewHost.Get() == Host)
        return true;
    ReleasePanel();
    Panel = SNew(SOverlay);
    Menu = MakeShared<FWalkPanel>(*this);
    ViewHost = Host;
    Host->AddViewportWidgetContent(Panel.ToSharedRef(), 50);
    Keyboard = MakeShared<FWalkKeys>();
    FSlateApplication::Get().RegisterInputPreProcessor(Keyboard);
    Menu->StartVideo();
    return true;
}
void UWalkBridge::FocusPanel()
{
    auto* PC = Player.Get();
    if (!PC || !Keyboard || !Menu)
        return;
    const bool Open = Menu->Page.Len() || Menu->Cursor || Menu->TouchMode();
    Keyboard->Paused = Open;
    Keyboard->IgnoreMouseFrames = 3;
    Keyboard->Held.Reset();
    Keyboard->Wheel = 0;
    PC->SetShowMouseCursor(Open);
    if (Open)
    {
        // Keyboard shortcuts use the Slate input processor even while the game has released its mouse.
        auto& App = FSlateApplication::Get();
        App.ReleaseAllPointerCapture();
        FInputModeUIOnly Mode;
        Mode.SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock);
        PC->SetInputMode(Mode);
    }
    else
    {
        PC->SetInputMode(FInputModeGameOnly());
        FSlateApplication::Get().SetAllUserFocusToGameViewport();
    }
}
void UWalkBridge::RefreshMenu()
{
    if (Menu)
        Menu->Dirty = true;
}
void UWalkBridge::Notify(const FString& Message)
{
    if (Menu)
        Menu->Note(Message);
}
void UWalkBridge::SetUpscaling(int32& Mode)
{
    float Scale = 80;
    bool Active = false;
#if CAMPUS_DLSS
    if (Menu->CanDLSS)
    {
        bool Supported = false, Fixed = false;
        float Best = 0, MinScale = 0, MaxScale = 0, Sharpness = 0;
        if (Mode >= 0 && Mode < 3)
        {
            static constexpr UDLSSMode Modes[] = {UDLSSMode::Quality, UDLSSMode::Balanced, UDLSSMode::Performance};
            UDLSSLibrary::GetDLSSModeInformation(Modes[Mode], FVector2D(ViewHost->Viewport->GetSizeXY()), Supported,
                                                 Best, Fixed, MinScale, MaxScale, Sharpness);
        }
        UDLSSLibrary::EnableDLSS(Supported && Best > 0);
        Active = Supported && Best > 0 && UDLSSLibrary::IsDLSSEnabled();
        if (Active)
            Scale = Best;
    }
#endif
    if (!Active)
    {
        if (Mode < 3 || Mode > 5)
            Mode = 4;
        Scale = Mode == 3 ? 100.f : Mode == 4 ? 80.f : 67.f;
    }
    if (auto* C = IConsoleManager::Get().FindConsoleVariable(TEXT("r.ScreenPercentage")))
        C->Set(Scale, ECVF_SetByCode);
    Menu->ScalePercent = Scale;
    UE_LOG(LogCampusUI, Display, TEXT("Native view: scaler=%d, render %.2f%%"), Mode, Scale);
}
