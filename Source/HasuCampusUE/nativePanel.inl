// The game viewport owns raw mouse input. Slate receives a cursor only for menus.
struct FWalkPanel
{
    UWalkBridge& B;
    FString Page, Toast, Near, Action, Group, Search;
    double Until = 0, Sensitivity = 1;
    bool Cursor = false, CursorBeforePage = false, Hidden = false, Inverted = false, Dirty = true;
    int32 Track = -1, Offset = 0;
    TStrongObjectPtr<UMediaPlayer> Audio;
    TWeakObjectPtr<UMediaSoundComponent> Speaker;
    TArray<TSharedPtr<FJsonValue>> Tracks;
    FSlateRoundedBoxBrush Paper{FLinearColor::White, 19.f};
    FButtonStyle Button, Selected;
    FLinearColor Ink = FLinearColor(FColor(31, 74, 61)), Mint = FLinearColor(FColor(47, 143, 107));
    TSharedPtr<SVerticalBox> Body;
    FSearchBoxStyle SearchStyle = FCoreStyle::Get().GetWidgetStyle<FSearchBoxStyle>("SearchBox");
    FProgressBarStyle ProgressStyle;
    explicit FWalkPanel(UWalkBridge& Bridge) : B(Bridge)
    {
        AtlasScrollStyle.SetTopShadowBrush(FSlateNoResource()).SetBottomShadowBrush(FSlateNoResource());
        Button.SetNormal(FSlateRoundedBoxBrush(FLinearColor(1, 1, 1, .98f), 14.f, FLinearColor(FColor(224, 237, 229)), 1.f))
            .SetHovered(FSlateRoundedBoxBrush(FLinearColor(FColor(225, 248, 236)), 14.f, FLinearColor(FColor(120, 202, 163)), 1.f))
            .SetPressed(FSlateRoundedBoxBrush(FLinearColor(FColor(203, 224, 92)), 14.f))
            .SetNormalPadding(FMargin(12, 8))
            .SetPressedPadding(FMargin(12, 9, 12, 7));
        auto FieldStyle = SearchStyle.TextBoxStyle;
        const auto FieldFont = FCoreStyle::GetDefaultFontStyle("Regular", 13);
        FieldStyle.SetBackgroundImageNormal(FSlateRoundedBoxBrush(FLinearColor(FColor(242, 248, 244)), 12.f,
                                                                  FLinearColor(FColor(207, 227, 216)), 1.f))
            .SetBackgroundImageHovered(FSlateRoundedBoxBrush(FLinearColor::White, 12.f, Mint, 1.f))
            .SetBackgroundImageFocused(FSlateRoundedBoxBrush(FLinearColor::White, 12.f, FLinearColor(FColor(231, 126, 162)), 1.5f))
            .SetFont(FieldFont).SetPadding(FMargin(7, 7))
            .SetForegroundColor(Ink).SetFocusedForegroundColor(Ink).SetBackgroundColor(FLinearColor::White);
        FieldStyle.TextStyle.SetColorAndOpacity(Ink).SetShadowOffset(FVector2D::ZeroVector);
        SearchStyle.SetTextBoxStyle(FieldStyle).SetActiveFont(FieldFont).SetImagePadding(FMargin(5, 0));
        SearchStyle.GlassImage.TintColor = Mint;
        SearchStyle.ClearImage.TintColor = Ink;
        ProgressStyle.SetBackgroundImage(FSlateRoundedBoxBrush(FLinearColor(FColor(211, 231, 220)), 3.f))
            .SetFillImage(FSlateRoundedBoxBrush(FLinearColor::White, 3.f)).SetEnableFillAnimation(false);
        Glyph.SetNormal(FSlateNoResource())
            .SetHovered(FSlateRoundedBoxBrush(FLinearColor(1, 1, 1, .26f), 70.f))
            .SetPressed(FSlateRoundedBoxBrush(FLinearColor(1, 1, 1, .50f), 70.f))
            .SetNormalPadding(0)
            .SetPressedPadding(0);
        Selected = Button;
        Selected.SetNormal(FSlateRoundedBoxBrush(FLinearColor(FColor(251, 213, 226)), 14.f,
                                               FLinearColor(FColor(244, 165, 194)), 1.f))
            .SetHovered(FSlateRoundedBoxBrush(FLinearColor(FColor(255, 227, 238)), 14.f,
                                              FLinearColor(FColor(234, 106, 158)), 1.5f));
        GConfig->GetBool(TEXT("Campus"), TEXT("Invert"), Inverted, GGameUserSettingsIni);
        GConfig->GetBool(TEXT("Campus"), TEXT("Residents"), B.ShowPeople, GGameUserSettingsIni);
        GConfig->GetBool(TEXT("Campus"), TEXT("Festival"), B.Decorated, GGameUserSettingsIni);
        GConfig->GetDouble(TEXT("Campus"), TEXT("RainScale"), B.RainScale, GGameUserSettingsIni);
        GConfig->GetDouble(TEXT("Campus"), TEXT("Brightness"), B.Brightness, GGameUserSettingsIni);
        GConfig->GetDouble(TEXT("Campus"), TEXT("RunPace"), B.RunPace, GGameUserSettingsIni);
        GConfig->GetDouble(TEXT("Campus"), TEXT("Pace"), B.Pace, GGameUserSettingsIni);
        GConfig->GetDouble(TEXT("Campus"), TEXT("Eye"), B.Eye, GGameUserSettingsIni);
        GConfig->GetBool(TEXT("Campus"), TEXT("FirstPerson"), B.FirstPerson, GGameUserSettingsIni);
        GConfig->GetDouble(TEXT("Campus"), TEXT("Sensitivity"), Sensitivity, GGameUserSettingsIni);
        GConfig->GetInt(TEXT("Campus"), TEXT("InputStyle"), Controls, GGameUserSettingsIni);
        Controls=FMath::Clamp(Controls,0,2);
        B.Eye = FMath::Clamp(B.Eye, 1.45, 1.78);
        B.Pace = FMath::Clamp(B.Pace, 2.4, 2.85);
        B.RunPace = FMath::Clamp(B.RunPace, 3., 5.);
        B.Brightness = FMath::Clamp(B.Brightness, .6, 1.4);
        B.RainScale = FMath::Clamp(B.RainScale, .2, 1.);
        Sensitivity = FMath::Clamp(Sensitivity, .4, 2.);
        if (!B.Climate)
        {
            B.Climate = MakeShared<FWalkClimate>();
            B.Climate->Load(B);
        }
    }
    ~FWalkPanel()
    {
        StopEnvironment();
        if (Audio.IsValid())
            Audio->Close();
    }
    void Save()
    {
        GConfig->SetInt(TEXT("Campus"),TEXT("InputStyle"),Controls,GGameUserSettingsIni);
        GConfig->SetBool(TEXT("Campus"), TEXT("Invert"), Inverted, GGameUserSettingsIni);
        GConfig->SetBool(TEXT("Campus"), TEXT("Residents"), B.ShowPeople, GGameUserSettingsIni);
        GConfig->SetBool(TEXT("Campus"), TEXT("Festival"), B.Decorated, GGameUserSettingsIni);
        GConfig->SetDouble(TEXT("Campus"), TEXT("RainScale"), B.RainScale, GGameUserSettingsIni);
        GConfig->SetDouble(TEXT("Campus"), TEXT("Brightness"), B.Brightness, GGameUserSettingsIni);
        GConfig->SetDouble(TEXT("Campus"), TEXT("RunPace"), B.RunPace, GGameUserSettingsIni);
        GConfig->SetDouble(TEXT("Campus"), TEXT("Pace"), B.Pace, GGameUserSettingsIni);
        GConfig->SetDouble(TEXT("Campus"), TEXT("Eye"), B.Eye, GGameUserSettingsIni);
        GConfig->SetBool(TEXT("Campus"), TEXT("FirstPerson"), B.FirstPerson, GGameUserSettingsIni);
        GConfig->SetDouble(TEXT("Campus"), TEXT("Sensitivity"), Sensitivity, GGameUserSettingsIni);
        GConfig->Flush(false, GGameUserSettingsIni);
    }
    void Note(FString Message)
    {
        Toast = MoveTemp(Message);
        Until = FPlatformTime::Seconds() + 2.4;
        Dirty = true;
    }
    void Open(FString Name)
    {
        if (Name!=Page)
        {
            if (Page==TEXT("俯瞰") && B.Lens.IsValid() && !B.Free)
                B.Camera(TEXT(""));
            ReelHidden=false;
            PlaylistShown=false;
            Gesture->Stick=Gesture->Orbit=FVector2f::ZeroVector;
            Gesture->Wheel=0;
        }
        if (Name == TEXT("地图") && Page != Name)
            MapEntering = true;
        if (Name != TEXT("地图"))
        {
            TravelInput.Reset();
            TravelEditing = false;
            PendingTravel.Reset();
        }
        if (Page.IsEmpty() && !Name.IsEmpty())
            CursorBeforePage = Cursor;
        const bool RestoreCursor = !Page.IsEmpty() && Name.IsEmpty() && CursorBeforePage && !Hidden;
        Page = MoveTemp(Name);
        Cursor = RestoreCursor;
        if (Page.IsEmpty()) CursorBeforePage = false;
        Dirty = true;
        Offset = 0;
        Group.Reset();
        Search.Reset();
        SelectionPage.Reset();
        OpenChoices.Reset();
        FocusPose=false;
        PoseField.Reset();
        if (Page==TEXT("角色"))
        {
            DressedId=WardrobeOwner();
            Group=TEXT("服装");
            GestureFilter=TEXT("popular");
            if (B.Residents && !DressedId.IsEmpty())
            {
                const auto Current=B.Residents->CurrentValue(DressedId,TEXT("姿势"));
                if (!Current.IsEmpty() && Current!=TEXT("idle"))
                {
                    LoadCloset();
                    if (!AllMoves.ContainsByPredicate([&](const auto& Row){return Row->Id==Current && Row->Favorite>=0;}))
                        GestureFilter=TEXT("all");
                }
            }
        }
        B.ClearMotion();
        B.FocusPanel();
    }
    void Toggle(FString Name)
    {
        Open(Page == Name ? FString() : Name);
    }
    void Go(FString Id)
    {
        CursorBeforePage = false;
        Open({});
        B.Travel(Id);
    }
#include "nativeSound.inl"
#include "nativeMusic.inl"
#include "nativeWeather.inl"
#include "nativePostcard.inl"
    void Time(int Phase)
    {
        B.TimeOfDay = Phase;
        B.OverrideTime = true;
        B.SetLight();
        Dirty = true;
    }
    void Possess()
    {
        if (B.Lens.IsValid())
            return;
        if (Cursor)
            Open({});
        if (B.Avatar.IsEmpty())
        {
            if (!Near.IsEmpty())
                B.PossessResident(Near, B.FirstPerson);
        }
        else
        {
            B.FirstPerson = !B.FirstPerson;
            Save();
            FRotator Look = B.Player->GetControlRotation();
            Look.Pitch = FMath::RadiansToDegrees(B.FirstPerson ? -.06 : -.19);
            B.Player->SetControlRotation(Look);
            B.Player->PlayerCameraManager->SetGameCameraCutThisFrame();
        }
        Dirty = true;
    }
    void Process()
    {
        auto& K = *B.Keyboard;
        TickMusic();
        auto Pressed = MoveTemp(K.Pressed);
        const auto Field = TravelInput.Pin();
        TravelEditing = Page == TEXT("地图") && Group.IsEmpty() && Field &&
                        (Field->HasKeyboardFocus() || Field->HasFocusedDescendants());
        if (!PendingTravel.IsEmpty())
        {
            FString Target = MoveTemp(PendingTravel);
            PendingTravel.Reset();
            if (Page == TEXT("地图") && Target == TravelEnter && !B.Departing)
            {
                Go(Target);
                return;
            }
        }
        for (const FKey& Key : Pressed)
        {
            if (B.Departing)
                break;
            if (Key == EKeys::Escape)
            {
                if (Page==TEXT("角色") && !SelectionPage.IsEmpty())
                {
                    SelectionPage.Reset();
                    Dirty=true;
                    FSlateApplication::Get().SetAllUserFocusToGameViewport();
                    continue;
                }
                if (TravelBack())
                    continue;
                if (Page.Len() || Cursor)
                    ClosePage();
                else if (B.Lens.IsValid())
                    B.Camera(TEXT(""));
                else if (B.MapId != TEXT("L_campus"))
                    B.ReturnFromVisit();
                else
                    Open(TEXT("设置"));
                Dirty = true;
                continue;
            }
            if (TravelEditing || (FSlateApplication::Get().GetKeyboardFocusedWidget().IsValid() &&
                FSlateApplication::Get().GetKeyboardFocusedWidget()->GetTypeAsString().Contains(TEXT("Editable"))))
                continue;
            if (Key == EKeys::Tab || Key == EKeys::LeftAlt || Key == EKeys::RightAlt)
            {
                if (Page.IsEmpty())
                {
                    Cursor = !Cursor;
                    B.ClearMotion();
                    B.FocusPanel();
                    Dirty = true;
                }
                continue;
            }
            if (Key == EKeys::T)
                Toggle(TEXT("地图"));
            else if (Key == EKeys::B)
                Toggle(TEXT("天气"));
            else if (Key == EKeys::C)
                Toggle(TEXT("俯瞰"));
            else if (Key == EKeys::M)
                Toggle(TEXT("音乐"));
            else if (Key == EKeys::F)
                B.ToggleFullscreen();
            else if (Key == EKeys::P)
                B.Photograph();
            else if (Key == EKeys::R && (Page.IsEmpty() || Page == TEXT("地图")))
                Go(TEXT("gate"));
            else if (Key == EKeys::H)
            {
                Hidden = !Hidden;
                if (Hidden && (!Page.IsEmpty() || Cursor)) Open({});
                Dirty = true;
            }
            else if (Key == EKeys::One)
                Time(ClockPhase(0));
            else if (Key == EKeys::Two)
                Time(ClockPhase(1));
            else if (Key == EKeys::Three)
                Time(ClockPhase(2));
            else if (Key == EKeys::Four)
                Time(ClockPhase(3));
            else if (Key==EKeys::G && Page==TEXT("俯瞰"))
                FreeCamera();
            else if (!K.Paused)
            {
                if (Key == EKeys::E)
                    B.Interact();
                if (Key == EKeys::G)
                {
                    B.Camera(B.Free ? TEXT("") : TEXT("free"));
                    Dirty = true;
                }
                if (Key == EKeys::V)
                    Possess();
                if (Key == EKeys::X)
                {
                    B.ReleaseAvatar(true);
                    Dirty = true;
                }
            }
        }
        if (K.ResetZoom)
        {
            B.ZoomCamera(0, true);
            K.ResetZoom = false;
        }
        if (K.Wheel != 0)
        {
            B.ZoomCamera(-100 * K.Wheel);
            K.Wheel = 0;
        }
    }
    void Sync()
    {
        FollowPlace();
        TickPrint();
        if (B.ShowArrival)
        {
            if (auto* Here = B.Stops.Find(B.Landing))
                Note(Here->Label);
            B.ShowArrival = false;
        }
        if (Toast.Len() && Until < FPlatformTime::Seconds())
        {
            Toast.Reset();
            Dirty = true;
        }
        B.RefreshHint();
        FString Hint;
        if (const auto* Stop = B.Stops.Find(B.DoorHint))
            Hint = TEXT("E   ") + Tr(Stop->Label);
        else if (B.MapId == TEXT("L_campus"))
        {
            FVector P = B.Walker->GetActorLocation() * .01;
            double X = P.X + 163.9, Z = P.Y - 23., L = .968 * X - .252 * Z;
            if (FMath::Abs(-.252 * X - .968 * Z) < 30. && L > -30. && L < 14.)
                Hint = TEXT("E   切换舞台");
        }
        const FString Id = B.Residents ? B.Residents->Nearest() : FString();
        if (Action != Hint || Near != Id)
        {
            Near = Id;
            Action = Hint;
            Dirty = true;
        }
        RefreshChart();
        TickAtlas();
        UpdateHud();
        if (Dirty)
            Draw();
        UpdateMini();
    }
    TSharedRef<SWidget> Label(FString Txt, int32 Size = 13) const
    {
        return SNew(STextBlock)
            .Text(FText::FromString(Tr(Txt)))
            .ColorAndOpacity(Ink)
            .Font(AtlasFont(Size/0.75f,true));
    }
    TSharedRef<SWidget> Pad(FString Txt, TFunction<void()> Fn, bool On = false)
    {
        return Lift(SNew(SButton)
            .ClickMethod(EButtonClickMethod::MouseDown)
            .ButtonStyle(On ? &Selected : &Button)
            .IsFocusable(false)
            .Cursor(EMouseCursor::Hand)
            .HAlign(HAlign_Center)
            .VAlign(VAlign_Center)
            .OnClicked_Lambda(
                [Fn = MoveTemp(Fn)]()
                {
                    Fn();
                    return FReply::Handled();
                })[Label(Txt)]);
    }
    void Row(FString Txt, TFunction<void()> Fn, bool On = false)
    {
        Body->AddSlot().AutoHeight().Padding(2)[Pad(Txt, MoveTemp(Fn), On)];
    }
    void Heading(FString Txt)
    {
        Body->AddSlot().AutoHeight().Padding(9, 13, 4, 7)
            [SNew(SHorizontalBox) +
             SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(0, 0, 8, 0)
                [SNew(SBox).WidthOverride(5).HeightOverride(17)[SNew(SImage).Image(&Horizon)]] +
             SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[Label(Txt, 15)]];
    }
    TStrongObjectPtr<UTexture2D> ChartTexture;
    FSlateBrush Chart;
    int32 MapTime = -1;
#include "nativeArt.inl"
#include "nativeTravel.inl"
#include "nativeQuality.inl"
#include "nativeHud.inl"
#include "nativeReel.inl"
    void ClosePage()
    {
        if (Page == TEXT("画质设置"))
            Open(TEXT("设置"));
        else
            Open({});
    }
#include "nativeOptions.inl"
#include "nativePlayer.inl"
#include "nativePalette.inl"
#include "nativeWardrobe.inl"
    void Draw()
    {
        Dirty = false;
        auto& Root = StartLayer();
        const FString Identity =
            Page + TEXT("|") + Group + TEXT("|") + FString::FromInt(Offset) + TEXT("|") + Search;
        const float Restore = Scroll && LastPage == Identity ? Scroll->GetScrollOffset() : 0;
        LastPage = Identity;
        Body.Reset();
        Scroll.Reset();
        PlanView.Reset();
        Plan.Reset();
        MapCrop.Reset();
        HeadingArrow.Reset();
        const auto Add = [&](EHorizontalAlignment H, EVerticalAlignment V, FMargin Margin, TSharedRef<SWidget> W)
        { Root.AddSlot().HAlign(H).VAlign(V).Padding(Margin)[W]; };
        if (Page==TEXT("俯瞰"))
        {
            DrawReel(Root);
            return;
        }
        if (Page == TEXT("地图"))
        {
            DrawTravel(Root);
            return;
        }
        if (Page.IsEmpty() || Page==TEXT("时段") || Page==TEXT("天气") || Page==TEXT("设置") || Page==TEXT("音乐") || Page==TEXT("角色"))
        {
            if (Page.IsEmpty() && Hidden)
            {
                if (TouchMode())
                    Root.AddSlot()[Tap(SNew(SBox),[this](){ Hidden=false; Dirty=true; })];
                return;
            }
            auto Screen=PixelLayer(Root);
            AddHud(*Screen);
            if (Page==TEXT("角色")) ShowWardrobe(*Screen);
            if (Page==TEXT("设置")) SettingsWindow(*Screen,Restore);
            if (Page==TEXT("音乐")) MusicWindow(*Screen);
            if (Page==TEXT("天气")) WeatherWindow(*Screen);
            if (Page==TEXT("时段"))
                Screen->AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Top).Padding(0,96,34,0)[ClockDial()];
            return;
        }
        Body = SNew(SVerticalBox);
        auto Top = SNew(SHorizontalBox) +
                   SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(6, 0, 2, 0)
                       [SNew(SBox).WidthOverride(6).HeightOverride(22)[SNew(SImage).Image(&Accent)]] +
                   SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center).Padding(8)[Label(Page, 20)] +
                   SHorizontalBox::Slot()
                       .AutoWidth()[IconButton(TEXT("close"), TEXT("关闭   Esc"), [this]() { ClosePage(); }, 38)];
        auto Content = SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().Padding(4, 3, 4, 13)[Top] +
                       SVerticalBox::Slot().FillHeight(
                           1)[SAssignNew(Scroll, SScrollBox) + SScrollBox::Slot()[Body.ToSharedRef()]];
        Add(HAlign_Fill, VAlign_Fill, FMargin(0),
                SNew(SBorder)
                    .BorderImage(FCoreStyle::Get().GetBrush("WhiteBrush"))
                    .BorderBackgroundColor(FLinearColor(.01f, .06f, .04f, .24f)));
        const bool Video = Page == TEXT("画质设置");
        if (Video)
            Content->AddSlot().AutoHeight().Padding(4, 12, 4, 3)[VideoFooter()];
        auto Sheet = SNew(SBorder)
                         .BorderImage(&Surface)
                         .BorderBackgroundColor(SecondaryTone)
                         .Padding(19)[Content];
        Add(HAlign_Center, VAlign_Fill, FMargin(24, 48),
                SNew(SBox).WidthOverride(Video ? 710 : 430)[Sheet]);
        Scroll->SetScrollOffset(Restore);
        if (!Toast.IsEmpty())
            Add(HAlign_Center, VAlign_Bottom, FMargin(10, 6),
                SNew(SBorder).BorderImage(&Paper).Padding(FMargin(15, 6))[Label(Toast)]);
        if (Video)
            VideoPage();
        else if (Page == TEXT("退出游戏"))
        {
            Row(TEXT("继续漫步"), [this]() { Open({}); });
            Row(TEXT("确认退出"), []() { FPlatformMisc::RequestExit(false); });
        }
    }
};
