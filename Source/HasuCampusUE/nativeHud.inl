// Normal play and small menus share a single 1:1 viewport layout.
double WalkHintUntil=0.;
TWeakPtr<SWidget> HelpStrip;
FSlateRoundedBoxBrush KeyFace{FLinearColor::White,9.f};
FSlateRoundedBoxBrush KeyEdge{FLinearColor(FColor(199,220,209)),9.f};
FSlateRoundedBoxBrush SoftGreen{FLinearColor(FColor(241,247,243)),12.f};
FSlateRoundedBoxBrush PickGreen{FLinearColor(FColor(42,134,103)),11.f};
FSlateRoundedBoxBrush ButtonRose{FLinearColor(FColor(222,75,132))};
static const TCHAR* LightLabel(int32 Phase)
{
    static const TCHAR* Names[]={TEXT("白昼"),TEXT("夕照"),TEXT("夜晚"),TEXT("清晨")};
    return Names[FMath::Clamp(Phase,0,3)];
}
TSharedRef<SWidget> FloatingLabel(const FString& Caption,float Px,int32 Stroke=2)
{
    auto Sign=Type(Caption,Px,SignInk,true,Stroke);
    Sign->SetShadowOffset(FVector2D(0,2));
    Sign->SetShadowColorAndOpacity(FLinearColor(.015f,.043f,.036f,.32f));
    return Sign;
}
TSharedRef<SWidget> LittleLabel(const FString& Caption,TFunction<void()> Fn)
{
    return Tap(SNew(SBorder).BorderImage(&PillBack).Padding(FMargin(13,0))
        .BorderBackgroundColor(FLinearColor(1,1,1,.94f))[LineText(Caption,13,34,StickerInk,true)],MoveTemp(Fn));
}
void FreeCamera()
{
    const bool Return=B.Free;
    CursorBeforePage=false;
    Open({});
    B.Camera(Return ? TEXT("") : TEXT("free"));
    Dirty=true;
}
TSharedRef<SWidget> Instructions()
{
    auto RowBox=SNew(SHorizontalBox);
    auto Key=[&](const TCHAR* Short,const TCHAR* Help)
    {
        auto Cap=SNew(SOverlay)
            +SOverlay::Slot().Padding(0,2,0,-2)[SNew(SImage).Image(&KeyEdge)]
            +SOverlay::Slot()[SNew(SBorder).BorderImage(&KeyFace).Padding(FMargin(9,0))[LineText(Short,14,29,StickerInk,true)]];
        RowBox->AddSlot().AutoWidth().VAlign(VAlign_Center).Padding(10,0,5,0)[Cap];
        RowBox->AddSlot().AutoWidth().VAlign(VAlign_Center).Padding(0,0,10,0)[FloatingLabel(Help,16)];
    };
    Key(TEXT("W A S D"),TEXT("行走"));
    Key(TEXT("鼠标"),TEXT("转头"));
    Key(TEXT("Shift"),TEXT("快走"));
    Key(TEXT("Alt"),TEXT("鼠标指针"));
    HelpStrip=RowBox;
    return RowBox;
}
void UpdateHud()
{
    const double Now=FPlatformTime::Seconds();
    if (WalkHintUntil==0.) WalkHintUntil=Now+8.0;
    if (auto Help=HelpStrip.Pin())
    {
        const float A=FMath::Clamp(float((WalkHintUntil-Now)/.38),0.f,1.f);
        Help->SetRenderOpacity(A);
        if (A<=0)
        {
            Help->SetVisibility(EVisibility::Collapsed);
            HelpStrip.Reset();
        }
    }
}
void AddHud(SOverlay& Screen)
{
    const bool Play=Page.IsEmpty();
    if (!Play) Screen.AddSlot()[OutsideDismiss()];
    else if (TouchMode()) AddGesture(Screen,true);
    const auto Place=[&](float X,float Y,TSharedRef<SWidget> W)
    { Screen.AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Top).Padding(X,Y,0,0)[W]; };
    const auto Right=[&](float X,float Y,TSharedRef<SWidget> W)
    { Screen.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Top).Padding(0,Y,X,0)[W]; };
    const bool HasMap=B.MapId==TEXT("L_campus") || OnVisit() || B.MapId.StartsWith(TEXT("L_room_"));
    if (HasMap) Place(26,26,PositionDisplay());
    const bool BigPlan=Plan && !Plan->Cells;
    auto* Nearby=B.Stops.Find(PlaceKey);
    FString Name=Nearby ? Nearby->Label : FString();
    if (OnVisit())
        for (const auto& V:Entries(Atlas,TEXT("city")))
        {
            const auto Site=V->AsObject();
            if (B.Landing.StartsWith(TEXT("@")+Text(Site,TEXT("id"))+TEXT("/")))
            {
                Name=Text(Site,TEXT("title"));
                break;
            }
        }
    if (!Name.IsEmpty())
    {
        const float X=BigPlan ? 277.f : HasMap ? 171.f : 26.f;
        Place(X,HasMap ? 49.f : 25.f,FloatingLabel(Name,Name.Len()>12 ? 22.f : 32.f,3));
        Place(X+2.f,HasMap ? 93.f : 69.f,FloatingLabel(LightLabel(B.TimeOfDay),18));
    }
    if (Page!=TEXT("设置"))
    {
        Place(BigPlan ? 115:62,BigPlan ? 287:164,IconButton(MusicEnabled && Track>=0 ? TEXT("music_on") : TEXT("music"),TEXT("音乐   M"),
            [this](){ Toggle(TEXT("音乐")); }));
        Place(BigPlan ? 115:62,BigPlan ? 350:227,IconButton(SeasonIcon(B.Season),TEXT("四季与天气   B"),[this](){ Toggle(TEXT("天气")); }));
    }
    Right(219,20,IconButton(TEXT("pin"),TEXT("传送   T"),[this](){ Open(TEXT("地图")); }));
    Right(153,20,IconButton(TEXT("photo"),TEXT("相机   C"),[this](){ Open(TEXT("俯瞰")); }));
    Right(87,20,IconButton(SunIcon(B.TimeOfDay),TEXT("时段   1–4"),[this](){ Toggle(TEXT("时段")); }));
    Right(21,20,IconButton(TEXT("settings"),TEXT("设置   Esc"),[this](){ Toggle(TEXT("设置")); }));
    if (Page!=TEXT("设置"))
        Screen.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(0,0,20,135)
            [LittleLabel(B.Free ? TEXT("G · 返回   空格 ↑ Ctrl ↓") : TEXT("G · 自由相机"),[this](){ FreeCamera(); })];
    if (OnVisit())
    {
        auto Attribution=Type(TEXT("© PLATEAU 2024　·　国土地理院（加工）"),10,FLinearColor::White);
        Attribution->SetShadowOffset(FVector2D(0,1));
        Attribution->SetShadowColorAndOpacity(FLinearColor(0,0,0,.72f));
        Screen.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(0,0,14,9)[Attribution];
    }
    if ((Play || Page==TEXT("角色")) && !WardrobeOwner().IsEmpty())
        Screen.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(0,0,20,183)
            [LittleLabel(TEXT("角色"),[this](){ Toggle(TEXT("角色")); })];
    if (!Play) return;
    if (Action.Len())
        Screen.AddSlot().HAlign(HAlign_Center).VAlign(VAlign_Bottom).Padding(20)
            [LittleLabel(Action,[this](){ Open({}); B.Interact(); })];
    else if (!B.Free && !Cursor && !TouchMode() && FPlatformTime::Seconds()<WalkHintUntil)
        Screen.AddSlot().HAlign(HAlign_Center).VAlign(VAlign_Bottom).Padding(0,0,0,25)[Instructions()];
    if ((!B.Avatar.IsEmpty() || !Near.IsEmpty()) && !B.Lens.IsValid() && B.Residents)
    {
        auto Bar=SNew(SHorizontalBox);
        Bar->AddSlot().AutoWidth()[LittleLabel(B.Avatar.IsEmpty()?Tr(TEXT("操控"))+TEXT("  ")+B.Residents->NameOf(Near)+TEXT("   V"):
            B.FirstPerson ? TEXT("第三人称  V") : TEXT("第一人称  V"),[this](){ Possess(); })];
        if (!B.Avatar.IsEmpty())
            Bar->AddSlot().AutoWidth().Padding(8,0,0,0)
                [LittleLabel(TEXT("退出  X"),[this](){ Open({}); B.ReleaseAvatar(true); Dirty=true; })];
        Screen.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(20,20,20,81)[Bar];
    }
    if (!Toast.IsEmpty() && Toast!=Name && Toast!=TEXT("莲之空女学院"))
        Screen.AddSlot().HAlign(HAlign_Center).VAlign(VAlign_Top).Padding(18,82)
            [SNew(SBorder).BorderImage(&Paper).Padding(FMargin(20,10))[Type(Toast,17,Ink,true)]];
    if (Cursor)
        Screen.AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Bottom).Padding(26)
            [LittleLabel(TEXT("Alt   继续漫步"),[this](){ Cursor=false; B.FocusPanel(); Dirty=true; })];
    AddPostcard(Screen);
}
