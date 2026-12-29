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
        Panel->UnbindUObject(TEXT("walk"), this, true);
        if (ViewHost.IsValid())
            ViewHost->RemoveViewportWidgetContent(Panel.ToSharedRef());
        Panel.Reset();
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
    if (!IWebBrowserModule::Get().IsWebModuleAvailable())
    {
        UE_LOG(LogCampusUI, Error, TEXT("WebBrowser module unavailable"));
        Live = false;
        return false;
    }
    const FString AddressUI = Address();
    TWeakObjectPtr<UWalkBridge> Weak(this);
    SAssignNew(Panel, SWebBrowserView)
        .InitialURL(TEXT("about:blank"))
        .SupportsTransparency(true)
        .BrowserFrameRate(60)
        .BackgroundColor(FColor::Transparent)
        .ShowErrorMessage(false)
        .SupportsThumbMouseButtonNavigation(false)
        .JSBindingsInMainFrameOnly(true)
        .OnBeforePopup_Lambda([](FString, FString) { return true; })
        .OnSuppressContextMenu_Lambda([]() { return true; })
        .OnBeforeNavigation_Lambda(
            [AddressUI](const FString& Url, const FWebNavigationRequest&)
            {
                if (Url == TEXT("about:blank"))
                    return false;
                // Do not allow navigation away from the packaged local interface.
                return !Url.Equals(AddressUI, ESearchCase::IgnoreCase);
            })
        .OnLoadCompleted_Lambda(
            [Weak]()
            {
                if (Weak.IsValid())
                    UE_LOG(LogCampusUI, Log, TEXT("UI document loaded"));
            })
        .OnLoadError_Lambda([]() { UE_LOG(LogCampusUI, Warning, TEXT("UI document not loaded")); })
        .OnConsoleMessage_Lambda(
            [](const FString& Msg, const FString&, int32 Line, EWebBrowserConsoleLogSeverity)
            {
#if !UE_BUILD_SHIPPING
                UE_LOG(LogCampusUI, Log, TEXT("UI line %d %s"), Line, *Msg.Left(220));
#endif
            });
    ViewHost = Host;
    Host->AddViewportWidgetContent(Panel.ToSharedRef(), 50);
    Keyboard = MakeShared<FWalkKeys>(Panel);
    FSlateApplication::Get().RegisterInputPreProcessor(Keyboard);
    Panel->BindUObject(TEXT("walk"), this, true);
    Panel->LoadURL(AddressUI);
    Attached = FPlatformTime::Seconds();
    UE_LOG(LogCampusUI, Log, TEXT("Attached local UI"));
    return true;
}
void UWalkBridge::Execute(const FString& Script)
{
    if (Panel)
        Panel->ExecuteJavascript(Script);
}
void UWalkBridge::Dispatch(const FString& Body)
{
    if (!Live || Body.Len() > 3072 || Inbox.Num() > 128)
        return;
    Json Message;
    if (FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(Body), Message) && Message.IsValid())
        Inbox.Add(MoveTemp(Message));
}
void UWalkBridge::FocusPanel()
{
    APlayerController* PC = Player.Get();
    if (!PC || !Panel)
        return;
    FInputModeGameAndUI Mode;
    Mode.SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock)
        .SetHideCursorDuringCapture(false)
        .SetWidgetToFocus(Panel);
    PC->SetInputMode(Mode);
    PC->SetShowMouseCursor(true);
    FSlateApplication::Get().SetKeyboardFocus(Panel, EFocusCause::SetDirectly);
    Panel->SetBrowserKeyboardFocus();
}
