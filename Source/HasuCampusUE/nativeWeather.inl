// The visible season and sky can change while a slider owns mouse capture.
// Bind the few changing values directly instead of rebuilding the page on each tick.
FSliderStyle ClimateSlider = []() {
    FSliderStyle Style;
    FSlateRoundedBoxBrush Rail{FLinearColor(FColor(185, 220, 206)), 3.f};
    FSlateRoundedBoxBrush Thumb{FLinearColor(FColor(231, 112, 152)), 9.f, FLinearColor::White, 2.f};
    Thumb.SetImageSize(FVector2f(18, 18));
    Style.SetBarThickness(5.f)
        .SetNormalBarImage(Rail)
        .SetHoveredBarImage(FSlateRoundedBoxBrush(FLinearColor(FColor(111, 195, 158)), 3.f))
        .SetNormalThumbImage(Thumb)
        .SetHoveredThumbImage(Thumb);
    return Style;
}();
FSlateRoundedBoxBrush SnowFill{FLinearColor(FColor(105, 177, 220)), 3.f};

static const TCHAR* SkyCaption(int32 Value)
{
    static const TCHAR* Names[] = {TEXT("随季节"), TEXT("晴天"), TEXT("下雨"),
                                   TEXT("下雪"),   TEXT("薄雾"), TEXT("多云")};
    return Names[FMath::Clamp(Value, -1, 4) + 1];
}
int32 CurrentSky() const
{
    return B.Cloudy ? 4 : B.Sky;
}
float ClimateAmount(bool Leaves) const
{
    const FWalkClimate& C = *B.Climate;
    return Leaves ? (C.Manual < 0.f ? C.Loss : C.Manual) : float(B.RainScale);
}
static FText ClimatePercent(float Fraction)
{
    static const auto Values = []() {
        TArray<FText> List;
        List.Reserve(101);
        for (int32 N = 0; N <= 100; ++N)
            List.Add(FText::FromString(FString::FromInt(N) + TEXT("%")));
        return List;
    }();
    return Values[FMath::Clamp(FMath::RoundToInt(Fraction * 100.f), 0, 100)];
}

FSlateRoundedBoxBrush SeasonTint{FLinearColor(FColor(252,221,233)),12.f,FLinearColor(FColor(255,107,160)),1.5f};
FSlateRoundedBoxBrush CheckBoxFace{FLinearColor::White,3.f,FLinearColor(FColor(154,171,165)),1.3f};
FSlateRoundedBoxBrush CheckBoxOn{FLinearColor(FColor(51,155,118)),3.f};
TSharedRef<SWidget> ClimateChoice(bool IsSeason,int32 Value)
{
    static const TCHAR* Seasons[]={TEXT("春"),TEXT("夏"),TEXT("秋"),TEXT("冬")};
    static const TCHAR* Skies[]={TEXT("auto"),TEXT("sun"),TEXT("rain"),TEXT("snow"),TEXT("mist"),TEXT("cloud")};
    const auto Chosen=[this,IsSeason,Value](){return IsSeason ? B.Season==Value : B.Climate->Choice==Value;};
    const auto* Picture=Icon(IsSeason ? SeasonIcon(Value) : Skies[Value+1]);
    const float Size=IsSeason ? 26.f : 17.f;
    auto Image=SNew(SBox).WidthOverride(Size).HeightOverride(Size)[SNew(SImage).Image(Picture)];
    auto Caption=SNew(STextBlock).Text(FText::FromString(Tr(IsSeason ? Seasons[Value] : SkyCaption(Value))))
        .Font(AtlasFont(13,true)).ColorAndOpacity_Lambda([this,Chosen]()->FSlateColor
        { return Chosen() ? AccentTone : Ink; });
    auto Center=SNew(SBox).VAlign(VAlign_Center).HAlign(HAlign_Center).HeightOverride(IsSeason ? 68.f:40.f);
    if (IsSeason)
        Center->SetContent(SNew(SVerticalBox)
            +SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Center)[Image]
            +SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Center).Padding(0,3,0,0)[Caption]);
    else
        Center->SetContent(SNew(SHorizontalBox)
            +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[Image]
            +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(5,0,0,0)[Caption]);
    auto Face=SNew(SOverlay)
        +SOverlay::Slot()[SNew(SImage).Image(&SoftGreen)]
        +SOverlay::Slot()[SNew(SImage).Image(&SeasonTint)
            .Visibility_Lambda([Chosen](){ return Chosen()? EVisibility::HitTestInvisible:EVisibility::Hidden; })
            .ColorAndOpacity_Lambda([Chosen,A=Chosen()?1.f:0.f,Last=FPlatformTime::Seconds()]() mutable
            {
                const double Now=FPlatformTime::Seconds();
                const float U=FMath::Min(1.f,float((Now-Last)/.18));
                Last=Now;
                A=FMath::Clamp(A+(Chosen()?U:-U),0.f,1.f);
                return FLinearColor(1,1,1,A*A*(3.f-2.f*A));
            })]
        +SOverlay::Slot()[Center];
    return Lift(Tap(Face,[this,IsSeason,Value]()
    {
        if (IsSeason)
        {
            B.Season=Value;
            B.Climate->SeasonChanged(B);
            Dirty=true;
        }
        else
        {
            B.Climate->Choice=Value;
            B.Climate->WeatherChanged(B);
        }
    }));
}

void ClimateRange(bool Leaves)
{
    auto Gauge = SNew(SSlider)
                     .Style(&ClimateSlider)
                     .MinValue(Leaves ? 0.f : 20.f)
                     .MaxValue(100.f)
                     .StepSize(1.f)
                     .IsFocusable(false)
                     .MouseUsesStep(true)
                     .PreventThrottling(true)
                     .Value_Lambda([this, Leaves]() { return ClimateAmount(Leaves) * 100.f; })
                     .OnValueChanged_Lambda([this, Leaves](float Percent) {
                         const float Fraction = FMath::RoundToInt(Percent) * .01f;
                         if (Leaves)
                             B.Climate->Manual = FMath::Clamp(Fraction, 0.f, 1.f);
                         else
                             B.RainScale = FMath::Clamp(Fraction, .2f, 1.f);
                     })
                     .OnMouseCaptureEnd_Lambda([this]() { B.Climate->Save(B); });
    auto Meter = SNew(STextBlock)
                     .Font(AtlasFont(13,true))
                     .ColorAndOpacity(Ink)
                     .Justification(ETextJustify::Right)
                     .Text_Lambda([this, Leaves]() { return ClimatePercent(ClimateAmount(Leaves)); });
    auto Line = SNew(SHorizontalBox).Visibility_Lambda([this, Leaves]() {
        const bool Show = Leaves ? B.Season >= 2 : CurrentSky() != 0;
        return Show ? EVisibility::SelfHitTestInvisible : EVisibility::Collapsed;
    }) + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[Label(Leaves ? TEXT("落叶") : TEXT("强度"), 10)] +
                SHorizontalBox::Slot()
                    .FillWidth(1)
                    .VAlign(VAlign_Center)
                    .Padding(12, 0)[SNew(SBox).HeightOverride(28)[Gauge]] +
                SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(SBox).WidthOverride(40)[Meter]];
    if (Leaves)
    {
        auto Follow=Tap(SNew(SBorder).BorderImage(&SoftGreen).Padding(FMargin(8,3))[Type(TEXT("跟随"),12,Mint,true)],
            [this](){ B.Climate->Manual=-1.f; B.Climate->Save(B); });
        // Reserve this slot while in automatic mode so the rail never shortens under the cursor.
        Line->AddSlot()
            .AutoWidth()
            .VAlign(VAlign_Center)
            .Padding(9, 0, 0, 0)[SNew(SBox).Visibility_Lambda([this]() {
                return B.Climate->Manual < 0.f ? EVisibility::Hidden : EVisibility::SelfHitTestInvisible;
            })[Follow]];
    }
    Body->AddSlot().AutoHeight().Padding(8, 3)[Line];
}

void WeatherPage()
{
    auto Seasons = SNew(SHorizontalBox);
    for (int32 S = 0; S < 4; ++S)
        Seasons->AddSlot().FillWidth(1).Padding(S ? 6:0,0,0,0)[ClimateChoice(true, S)];
    Body->AddSlot().AutoHeight()[Seasons];

    auto Now = SNew(STextBlock)
                   .ColorAndOpacity(Ink)
                   .Font(AtlasFont(13,true))
                   .Text_Lambda([this, Last = int32(INDEX_NONE), Cached = FText()]() mutable {
                       const auto& C = *B.Climate;
                       const int32 Remain =
                           C.Choice < 0 ? FMath::CeilToInt(110. - FMath::Fmod(C.WeatherAge, 110.)) : 0;
                       const int32 Sky = CurrentSky();
                       const int32 Key = Sky * 111 + Remain;
                       if (Last != Key)
                       {
                           Last = Key;
                           FString Result = Tr(TEXT("天气")) + TEXT(" · ") + Tr(SkyCaption(Sky));
                           if (Remain > 0)
                               Result += FString::Printf(TEXT("  %d:%02d"), Remain / 60, Remain % 60);
                           Cached = FText::FromString(Result);
                       }
                       return Cached;
                   });
    auto SnowBar =
        SNew(SOverlay) + SOverlay::Slot()[SNew(SImage).Image(&Dot)] +
        SOverlay::Slot().HAlign(HAlign_Left)[SNew(SBox).WidthOverride_Lambda([this]() {
            return FOptionalSize(FMath::RoundToFloat(43.f * FMath::Clamp(float(B.Climate->Pack), 0.f, 1.f)));
        })[SNew(SImage).Image(&SnowFill)]];
    auto Snow = SNew(SHorizontalBox).Visibility_Lambda([this]() {
        return B.Climate->Pack > .01f || CurrentSky() == 2 ? EVisibility::HitTestInvisible : EVisibility::Collapsed;
    }) + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[Label(TEXT("积雪"), 9)] +
                SHorizontalBox::Slot()
                    .AutoWidth()
                    .VAlign(VAlign_Center)
                    .Padding(7, 0)[SNew(SBox).WidthOverride(43).HeightOverride(6)[SnowBar]] +
                SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(SBox).WidthOverride(
                    46)[SNew(STextBlock)
                            .ColorAndOpacity(Ink)
                            .Font(AtlasFont(12,true))
                            .Justification(ETextJustify::Right)
                            .Text_Lambda([this]() { return ClimatePercent(B.Climate->Pack); })]];
    Body->AddSlot().AutoHeight().Padding(
        0, 9, 0, 5)[SNew(SHorizontalBox) + SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[Now] +
                     SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[Snow]];

    // Match the original row order without coupling it to the game's sky enum.
    static const int32 WeatherIds[] = {-1, 0, 4, 3, 1, 2};
    for (int32 R = 0; R < 2; ++R)
    {
        auto Choices = SNew(SHorizontalBox);
        for (int32 Col = 0; Col < 3; ++Col)
            Choices->AddSlot().FillWidth(1).Padding(Col ? 6:0,0,0,6)[ClimateChoice(false, WeatherIds[R * 3 + Col])];
        Body->AddSlot().AutoHeight()[Choices];
    }
    ClimateRange(false);
    ClimateRange(true);

    Body->AddSlot().AutoHeight().Padding(6, 9)[SNew(SBox).HeightOverride(1)[SNew(SImage).Image(&Dot)]];
    auto ToggleCycle=SNew(SHorizontalBox);
    ToggleCycle->AddSlot().AutoWidth().VAlign(VAlign_Center).Padding(2,0,9,0)
        [SNew(SBox).WidthOverride(18).HeightOverride(18)
            [SNew(SBorder).Padding(0).BorderImage_Lambda([this]()->const FSlateBrush*
                { return B.Climate->Cycle ? &CheckBoxOn : &CheckBoxFace; })
             .HAlign(HAlign_Center).VAlign(VAlign_Center)
                [SNew(SBox).Visibility_Lambda([this](){ return B.Climate->Cycle ?
                    EVisibility::HitTestInvisible : EVisibility::Hidden; })
                    [Mark(ELineMark::Down,12,FLinearColor::White,2.f)]]]];
    ToggleCycle->AddSlot().AutoWidth().VAlign(VAlign_Center)[Type(TEXT("四季轮换"),12,MutedInk,true)];
    Body->AddSlot().AutoHeight().Padding(1,0,1,2)
        [SNew(SHorizontalBox)
            +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)
                [Tap(SNew(SBox).HeightOverride(26)[ToggleCycle],[this](){ B.Climate->Cycle=!B.Climate->Cycle; B.Climate->Save(B); })]
            +SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center).HAlign(HAlign_Right)
                [Type(TEXT("每季 3 分钟"),12,MutedInk,true)]];
}
void WeatherWindow(SOverlay& Screen)
{
    Body=SNew(SVerticalBox);
    Body->AddSlot().AutoHeight().Padding(0,0,0,11)
        [SNew(SHorizontalBox)
            +SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[Type(TEXT("四季与天气"),19,Ink,true)]
            +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)
                [Tap(SNew(SBorder).BorderImage(&PillBack).BorderBackgroundColor(SecondaryTone)
                    .Padding(7)[Mark(ELineMark::Cross,15,Pink,2.2f)],[this](){ ClosePage(); },TEXT("关闭   Esc"),true)]];
    WeatherPage();
    Screen.AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Top).Padding(Plan && !Plan->Cells ? 278:130,166,0,16)
        [SNew(SBox).WidthOverride(334)[PaperCard(Body.ToSharedRef(),FMargin(18,17,18,19))]];
}
