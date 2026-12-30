// The original desktop panel is anchored to the flower at the top right.
// Its original controls stay aligned; the native graphics page lives beside the Look title.
FSlateRoundedBoxBrush SwitchRail{FLinearColor::White};
FSlateRoundedBoxBrush SwitchDot{FLinearColor::White};
FSlateRoundedBoxBrush RangeTrack{FLinearColor(FColor(233,238,235)),3.f,FLinearColor(FColor(174,183,177)),1.f};
FSlateRoundedBoxBrush RangeColor{FLinearColor(FColor(46,147,110)),4.f};
FSliderStyle RangeKnob=[]()
{
    FSliderStyle Style;
    FSlateRoundedBoxBrush Thumb{FLinearColor(FColor(45,145,108))};
    Thumb.SetImageSize(FVector2f(16,16));
    Style.SetBarThickness(0).SetNormalBarImage(FSlateNoResource()).SetHoveredBarImage(FSlateNoResource())
        .SetNormalThumbImage(Thumb).SetHoveredThumbImage(Thumb);
    return Style;
}();
TSharedRef<SWidget> GreenSlider(float From,float To,float Increment,TFunction<float()> ReadValue,
                               TFunction<void(float)> Change,TFunction<void()> Done)
{
    auto Range=SNew(SOverlay);
    Range->AddSlot().VAlign(VAlign_Center).Padding(4,0)
        [SNew(SBox).HeightOverride(8)[SNew(SImage).Image(&RangeTrack)]];
    auto Progress=SNew(SHorizontalBox);
    Progress->AddSlot().FillWidth(TAttribute<float>::CreateLambda([From,To,ReadValue]()
        { return FMath::Clamp((ReadValue()-From)/(To-From),0.f,1.f); }))
        [SNew(SImage).Image(&RangeColor)];
    Progress->AddSlot().FillWidth(TAttribute<float>::CreateLambda([From,To,ReadValue]()
        { return FMath::Clamp((To-ReadValue())/(To-From),0.f,1.f); }))[SNullWidget::NullWidget];
    Range->AddSlot().VAlign(VAlign_Center).Padding(4,0)[SNew(SBox).HeightOverride(7)[Progress]];
    Range->AddSlot()[SNew(SSlider).Style(&RangeKnob).MinValue(From).MaxValue(To).StepSize(Increment)
        .MouseUsesStep(true).PreventThrottling(true).IsFocusable(false)
        .Value_Lambda([ReadValue](){ return ReadValue(); })
        .OnValueChanged_Lambda([Change](float Amount){ Change(Amount); })
        .OnMouseCaptureEnd_Lambda([Done](){ Done(); })];
    return SNew(SBox).HeightOverride(29)[Range];
}
void OptionHeader(const FString& Title,bool First=false,TSharedPtr<SWidget> ActionWidget=nullptr)
{
    auto Head=SNew(SHorizontalBox);
    Head->AddSlot().FillWidth(1).VAlign(VAlign_Center)[LineText(Title,14,22,MutedInk,true)];
    if (ActionWidget) Head->AddSlot().AutoWidth().VAlign(VAlign_Center)[ActionWidget.ToSharedRef()];
    Body->AddSlot().AutoHeight().Padding(0,First?0:15,0,7)[Head];
}
void Segments(std::initializer_list<const TCHAR*> Names,int32 Index,TFunction<void(int32)> Change,bool Recommended=false)
{
    auto GroupBar=SNew(SHorizontalBox);
    int32 I=0;
    for (const TCHAR* Name:Names)
    {
        auto Word=SNew(SVerticalBox);
        const auto Color=I==Index ? FLinearColor::White : MutedInk;
        Word->AddSlot().AutoHeight().HAlign(HAlign_Center)[Type(Name,Language==3 ? 13:14,Color,true)];
        if (Recommended && I==1)
            Word->AddSlot().AutoHeight().HAlign(HAlign_Center)[Type(TEXT("推荐"),10,Color,true)];
        auto Segment=SNew(SBorder).BorderImage(Index==I ? &PickGreen : &SoftGreen).Padding(FMargin(1))
            .HAlign(HAlign_Center).VAlign(VAlign_Center)[Word];
        GroupBar->AddSlot().FillWidth(1)[Tap(Segment,[I,Change](){ Change(I); })];
        ++I;
    }
    Body->AddSlot().AutoHeight()[SNew(SBox).HeightOverride(Recommended?57.f:48.f)
        [SNew(SBorder).BorderImage(&SoftGreen).Padding(4)[GroupBar]]];
}
void Preference(const FString& Title,TSharedRef<SWidget> Control)
{
    Body->AddSlot().AutoHeight()[SNew(SBox).HeightOverride(44)
        [SNew(SHorizontalBox)
            +SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[Type(Title,15,Ink,true)]
            +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[Control]]];
}
TSharedRef<SWidget> GreenSwitch(TFunction<bool()> On,TFunction<void()> Change)
{
    auto Slide=SNew(SOverlay);
    Slide->AddSlot()[SNew(SImage).Image(&SwitchRail).ColorAndOpacity_Lambda([this,On]()
        {return On()?FLinearColor(FColor(46,145,108)):EdgeTone;})];
    auto Thumb=SNew(SBox).WidthOverride(21).HeightOverride(21)[SNew(SImage).Image(&SwitchDot)];
    auto Center=SNew(SConstraintCanvas);
    Center->AddSlot().Alignment(FVector2D(0,0))
        .Offset_Lambda([On,X=On()?1.f:0.f,Last=FPlatformTime::Seconds()]() mutable
        {
            const double Now=FPlatformTime::Seconds();
            const float Step=FMath::Min(1.f,float((Now-Last)/.16));
            X=FMath::Clamp(X+(On()? Step:-Step),0.f,1.f);
            Last=Now;
            return FMargin(3.f+19.f*X,3.f,21.f,21.f);
        })[Thumb];
    Slide->AddSlot()[Center];
    return Tap(SNew(SBox).WidthOverride(46).HeightOverride(27)[Slide],[this,Change](){ Change(); Save(); });
}
void KeyLine(const FString& Title,const FString& Key,TFunction<void()> Fn)
{
    auto Line=SNew(SHorizontalBox);
    Line->AddSlot().FillWidth(1).VAlign(VAlign_Center)[Type(Title,15,Ink,true)];
    Line->AddSlot().AutoWidth().VAlign(VAlign_Center)
        [SNew(SBorder).Padding(FMargin(10,4)).BorderImage(&SoftGreen)[Type(Key,13,Ink,true)]];
    Body->AddSlot().AutoHeight()[Tap(SNew(SBox).HeightOverride(44)[Line],MoveTemp(Fn))];
}
void SettingsWindow(SOverlay& Screen,float Restore)
{
    Body=SNew(SVerticalBox);
    OptionHeader(TEXT("语言"),true);
    Segments({TEXT("日本語"),TEXT("简体中文"),TEXT("繁體中文"),TEXT("English")},
        Language==2 ? 0 : Language==0 ? 1 : Language==1 ? 2 : 3,
        [this](int I){ static const int32 Order[]={2,0,1,3}; ApplyLanguage(Order[I]); });
    const bool Campus=FWalkResidents::IsCampus(B.MapId);
    if (Campus)
    {
        OptionHeader(TEXT("室内布置"));
        Segments({TEXT("祭典当天"),TEXT("平日")},B.Decorated?0:1,[this](int I){ B.Decorated=I==0; Save(); Dirty=true; });
    }
    auto Graphics=Tap(SNew(SBorder).BorderImage(&SoftGreen).Padding(FMargin(10,2))
        [Type(TEXT("画质设置"),13,Mint,true)],[this](){ EditVideo=ActiveVideo; Open(TEXT("画质设置")); });
    OptionHeader(TEXT("视角"),false,Graphics);
    Preference(TEXT("转头速度"),SNew(SBox).WidthOverride(154)
        [GreenSlider(.4f,2.f,.02f,[this](){return float(Sensitivity);},
            [this](float X){ Sensitivity=X; },[this](){ Save(); })]);
    Preference(TEXT("上下反转"),GreenSwitch([this](){return Inverted;},[this](){ Inverted=!Inverted; }));
    if (Campus)
        Preference(TEXT("显示人物"),GreenSwitch([this](){return B.ShowPeople;},[this]()
        {
            B.SetResidentsVisible(!B.ShowPeople); Dirty=true;
        }));
    OptionHeader(TEXT("视线高度"));
    Segments({TEXT("低"),TEXT("标准"),TEXT("高")},B.Eye<1.5 ? 0 : B.Eye>1.7 ? 2:1,[this](int I)
    {
        static const double Eye[]={1.45,1.62,1.78};
        B.Eye=Eye[I]; B.ApplyPawnSettings(); Dirty=true; Save();
    });
    OptionHeader(TEXT("快走速度"));
    Segments({TEXT("慢"),TEXT("适中"),TEXT("快")},B.RunPace<3.25?0:B.RunPace>=4?2:1,[this](int I)
    {
        static const double Run[]={3.,3.5,5.};
        B.RunPace=Run[I]; B.Pace=I==0?2.4:2.85; B.ApplyPawnSettings(); Dirty=true; Save();
    },true);
    OptionHeader(TEXT("亮度"));
    auto BrightnessValue=SNew(STextBlock).Font(AtlasFont(15,true)).ColorAndOpacity(Ink)
        .Text_Lambda([this](){return FText::FromString(FString::Printf(TEXT("%.0f%%"),100.*B.Brightness));});
    auto Light=GreenSlider(60,140,1,[this](){return float(100.*B.Brightness);},
        [this](float V){B.Brightness=V*.01;B.SetLight();},[this](){Save();});
    Body->AddSlot().AutoHeight()[SNew(SBox).HeightOverride(39)[SNew(SHorizontalBox)
        +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(SBox).WidthOverride(72)[BrightnessValue]]
        +SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[Light]]];
    OptionHeader(TEXT("操作方式"));
    Segments({TEXT("自动"),TEXT("触屏"),TEXT("键鼠")},Controls,[this](int I)
        { Controls=I; Save(); Dirty=true; });
    Body->AddSlot().AutoHeight()[SNew(SBox).HeightOverride(9)];
    KeyLine(TEXT("全屏"),TEXT("F"),[this](){B.ToggleFullscreen();});
    KeyLine(TEXT("隐藏界面"),TEXT("H"),[this](){Hidden=true;Open({});});
    OptionHeader(TEXT("操作"));
    const TCHAR* Help[][2]={{TEXT("WASD"),TEXT("行走")},{TEXT("鼠标"),TEXT("转头")},
        {TEXT("Shift"),TEXT("快走")},{TEXT("Alt"),TEXT("鼠标指针")},{TEXT("E"),TEXT("门、换布置")},
        {TEXT("T"),TEXT("传送")},{TEXT("C"),TEXT("相机")},{TEXT("1–4"),TEXT("时段")},
        {TEXT("P"),TEXT("拍照")},{TEXT("R"),TEXT("回正门")},{TEXT("B"),TEXT("四季与天气")},
        {TEXT("M"),TEXT("音乐")},{TEXT("G"),TEXT("自由相机")},{TEXT("Esc"),TEXT("返回")}};
    for (const auto& Key:Help)
        Body->AddSlot().AutoHeight().Padding(0,2)[SNew(SHorizontalBox)
            +SHorizontalBox::Slot().AutoWidth()[SNew(SBox).WidthOverride(80)[Type(Key[0],14,Mint,true)]]
            +SHorizontalBox::Slot().FillWidth(1)[Type(Key[1],14,Ink)]];
    Body->AddSlot().AutoHeight().Padding(0,13,0,0)[Tap(SNew(SBorder).BorderImage(&SoftGreen)
        .Padding(FMargin(8)).HAlign(HAlign_Center)[Type(TEXT("退出游戏"),15,Pink,true)],
        [this](){ Open(TEXT("退出游戏")); })];
    auto Scroller=SAssignNew(Scroll,SScrollBox).Style(&AtlasScrollStyle).ScrollBarVisibility(EVisibility::Collapsed)
        .AllowOverscroll(EAllowOverscroll::No).AnimateWheelScrolling(true).WheelScrollMultiplier(1.6f);
    Scroller->AddSlot()[Body.ToSharedRef()];
    Screen.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Top).Padding(0,96,26,26)
        [SNew(SBox).WidthOverride(360).MaxDesiredHeight(ViewExtent.Y-122.f)
            [PaperCard(Scroller,FMargin(20,16,20,16))]];
    Scroller->SetScrollOffset(Restore);
}
