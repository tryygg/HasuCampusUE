// Camera presets reuse the exact captions, thumbnail order and camera poses.
TSharedPtr<FWalkGesture> Gesture=MakeShared<FWalkGesture>();
int32 Controls=0;
bool ReelHidden=false;
bool TouchMode() const
{
    return Controls==1 || (Controls==0 && FSlateApplication::Get().IsFakingTouchEvents());
}
FSlateRoundedBoxBrush Shutter{FLinearColor::Transparent,FLinearColor::White,2.5f};
TWeakPtr<SScrollBox> Filmstrip;
void AddGesture(SOverlay& Screen,bool Joystick)
{
    Screen.AddSlot()[SNew(SViewGesture).Motion(Gesture)];
    if (Joystick)
        Screen.AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Bottom).Padding(40,0,0,44)
            [SNew(SBox).WidthOverride(156).HeightOverride(156)[SNew(SViewGesture).Motion(Gesture).Stick(true)]];
}
void DrawReel(SOverlay& Root)
{
    auto Screen=PixelLayer(Root);
    const bool Framing=B.Lens.IsValid() && !B.Free;
    AddGesture(*Screen,false);
    Screen->AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Top).Padding(0,25,26,0)
        [IconButton(TEXT("close"),TEXT("关闭   Esc"),[this](){ ClosePage(); },48)];
    if (ReelHidden)
        Screen->AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(0,0,26,26)
            [IconButton(TEXT("list"),TEXT("展开俯瞰列表"),[this](){ ReelHidden=false; Dirty=true; },54)];
    auto Head=SNew(SHorizontalBox);
    Head->AddSlot().FillWidth(1).VAlign(VAlign_Center)[Type(TEXT("俯瞰"),18,Ink,true)];
    Head->AddSlot().AutoWidth().VAlign(VAlign_Center).Padding(0,0,8,0)
        [IconButton(SunIcon(B.TimeOfDay),TEXT("时段   1–4"),[this](){ Time((B.TimeOfDay+1)%4); },38)];
    auto Shoot=SNew(SHorizontalBox)
        +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(0,0,8,0)
            [SNew(SBox).WidthOverride(22).HeightOverride(22)[SNew(SImage).Image(&Shutter)]]
        +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[LineText(TEXT("拍一张"),14,40,FLinearColor::White,true)];
    Head->AddSlot().AutoWidth().VAlign(VAlign_Center).Padding(0,0,9,0)
        [Tap(SNew(SBorder).BorderImage(&ButtonRose).Padding(FMargin(14,0))[Shoot],[this](){ B.Photograph(); },TEXT("P"))];
    Head->AddSlot().AutoWidth().VAlign(VAlign_Center)
        [MarkButton(ELineMark::Minus,TEXT("收起俯瞰列表"),[this](){ ReelHidden=true; Dirty=true; })];
    auto Strip=SNew(SScrollBox).Orientation(Orient_Horizontal).ScrollBarVisibility(EVisibility::Collapsed)
        .AllowOverscroll(EAllowOverscroll::No).AnimateWheelScrolling(true);
    if (auto Previous=Filmstrip.Pin()) Strip->SetScrollOffset(Previous->GetScrollOffset());
    Filmstrip=Strip;
    for (const auto& V:Entries(Atlas,TEXT("views")))
    {
        const auto Obj=V->AsObject();
        const FString Id=Text(Obj,TEXT("id")), Name=Text(Obj,TEXT("title"));
        const bool Active=Framing && B.ViewId==Id;
        if (Active)
        {
            Screen->AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Top).Padding(23,19,0,0)
                [FloatingLabel(Name,30,4)];
            Screen->AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Top).Padding(26,66,0,0)
                [FloatingLabel(TEXT("拖动旋转，滚轮缩放"),15,2)];
        }
        if (!ReelHidden)
        {
            auto Photo=SNew(SVerticalBox)
                +SVerticalBox::Slot().AutoHeight()[PlatePhoto(Text(Obj,TEXT("image")),176.f,Active)]
                +SVerticalBox::Slot().AutoHeight().Padding(1,5,0,0)[LineText(Name,14,18,Active?Pink:Ink,true)];
            Strip->AddSlot().Padding(3,3,9,3)[SNew(SBox).WidthOverride(176)[Tap(Photo,[this,Id]()
            {
                B.Camera(Id);
                Dirty=true;
            })]];
        }
    }
    if (!ReelHidden)
    {
        auto Stack=SNew(SVerticalBox)
            +SVerticalBox::Slot().AutoHeight().Padding(7,0,0,0)[Head]
            +SVerticalBox::Slot().AutoHeight().Padding(0,10,0,0)[SNew(SBox).HeightOverride(128)[Strip]];
        Screen->AddSlot().HAlign(HAlign_Fill).VAlign(VAlign_Bottom).Padding(26,0,26,26)
            [PaperCard(Stack,FMargin(17,15,20,16))];
    }
    Screen->AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(0,0,20,135)
        [LittleLabel(B.Free ? TEXT("G · 返回   空格 ↑ Ctrl ↓") : TEXT("G · 自由相机"),[this](){ FreeCamera(); })];
    AddPostcard(*Screen);
}
