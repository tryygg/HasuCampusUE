// Owned by FWalkPanel. Rebuilding a list replaces its content, not its transition clock.
TSharedPtr<SOverlay> LiveLayer, LeavingLayer;
FString LayerName;
double ShownAt = 0, LeftAt = 0;
float ExitAlpha = 1;
bool Entering = false;
TSharedPtr<SImage> DialBody;
FVector2f DialFrom = FVector2f::ZeroVector, DialTo = FVector2f::ZeroVector;
double DialAt = 0;
int32 DialPhase = INDEX_NONE;
FSlateRoundedBoxBrush Dot{FLinearColor(FColor(216, 230, 220)), 3.f};
FSlateRoundedBoxBrush Horizon{FLinearColor(FColor(92, 187, 146)), 3.f};
FSlateRoundedBoxBrush Accent{FLinearColor(FColor(234, 106, 158)), 3.f};
FSlateRoundedBoxBrush Surface{FLinearColor::White, 22.f, FLinearColor(1, 1, 1, .92f), 2.f};

struct FHoverMotion
{
    TWeakPtr<SButton> Widget;
    TWeakPtr<SWidget> Hint, Photo;
    TWeakPtr<STextBlock> AlbumText;
    float Strength = 0;
    bool Active = false, GlyphMode = false;
    double Stamp = 0;
};
using FHoverQueue = TArray<TSharedRef<FHoverMotion>>;
TSharedRef<FHoverQueue> Hovering = MakeShared<FHoverQueue>();

// Register only moving controls. Idle HUDs do no per-button polling.
TSharedRef<SButton> Lift(TSharedRef<SButton> Widget, bool GlyphMode = false, TSharedPtr<SWidget> Hint = nullptr,
                        TSharedPtr<SWidget> Photo = nullptr, TSharedPtr<STextBlock> AlbumText = nullptr)
{
    auto Motion = MakeShared<FHoverMotion>();
    Motion->Widget = Widget;
    Motion->Hint = Hint;
    Motion->Photo = Photo;
    Motion->AlbumText = AlbumText;
    Motion->GlyphMode = GlyphMode;
    Widget->SetRenderTransformPivot(FVector2D(.5, .5));
    Widget->SetOnHovered(FSimpleDelegate::CreateLambda([Queue = Hovering, Motion]() {
        Motion->Active = true;
        Motion->Stamp = FPlatformTime::Seconds();
        Queue->AddUnique(Motion);
    }));
    Widget->SetOnUnhovered(FSimpleDelegate::CreateLambda([Queue = Hovering, Motion]() {
        Motion->Active = false;
        Motion->Stamp = FPlatformTime::Seconds();
        Queue->AddUnique(Motion);
    }));
    return Widget;
}

SOverlay& StartLayer()
{
    const double Now = FPlatformTime::Seconds();
    const FString Name = Page.IsEmpty() && Hidden ? TEXT("_hidden") : Page;
    if (!LiveLayer || LayerName != Name)
    {
        // Keep at most one departing page. Input immediately belongs to the new page.
        const bool Hide = Hidden && Page.IsEmpty();
        LeavingLayer = Hide ? TSharedPtr<SOverlay>() : LiveLayer;
        B.Panel->ClearChildren();
        if (LeavingLayer)
        {
            LeftAt = Now;
            ExitAlpha = LeavingLayer->GetRenderOpacity();
            LeavingLayer->SetVisibility(EVisibility::HitTestInvisible);
            B.Panel->AddSlot()[LeavingLayer.ToSharedRef()];
        }
        LayerName = Name;
        LiveLayer = SNew(SOverlay).Visibility(EVisibility::SelfHitTestInvisible);
        B.Panel->AddSlot()[LiveLayer.ToSharedRef()];
        ShownAt = Now;
        Entering = !Hide;
        DialPhase = INDEX_NONE;
    }
    LiveLayer->ClearChildren();
    Hovering->Reset();
    DialBody.Reset();
    return *LiveLayer;
}

static float EaseOut(float T)
{
    const float K = 1.f - FMath::Clamp(T, 0.f, 1.f);
    return 1.f - K * K * K;
}
FVector2f DialPosition(double Now) const
{
    // Invert x to preserve the authored 600 ms cubic-bezier(.3,.8,.3,1) timing.
    const float X = float((Now - DialAt) / .6);
    if (X >= 1.f || DialFrom == DialTo)
        return DialTo;
    if (X <= 0.f)
        return DialFrom;
    float Low = 0.f, High = 1.f;
    for (int32 I = 0; I < 14; ++I)
    {
        const float T = (Low + High) * .5f;
        if (.9f * T * (1.f - T) + T * T * T < X)
            Low = T;
        else
            High = T;
    }
    const float T = (Low + High) * .5f;
    const float A = T * (2.4f + T * (-1.8f + T * .4f));
    FVector2f P = FMath::Lerp(DialFrom, DialTo, A);
    // Follow the arc even on a direct jump from dawn to night.
    const float DX = DialTo.X - DialFrom.X;
    P.Y -= .0042f * DX * DX * A * (1.f-A);
    return P;
}
void TickEase()
{
    if (!Entering && !LeavingLayer && Hovering->IsEmpty() && !DialBody)
        return;
    const double Now = FPlatformTime::Seconds();
    if (LeavingLayer)
    {
        const float T = FMath::Min(float((Now - LeftAt) / .14), 1.f);
        if (T >= 1)
        {
            B.Panel->RemoveSlot(LeavingLayer.ToSharedRef());
            LeavingLayer.Reset();
        }
        else
        {
            LeavingLayer->SetRenderOpacity(ExitAlpha * (1.f - T));
            LeavingLayer->SetRenderTransform(
                TOptional<FSlateRenderTransform>(FSlateRenderTransform(FVector2f(0.f, -6.f * T * T))));
        }
    }
    if (Entering)
    {
        const float T = FMath::Min(float((Now - ShownAt) / .25), 1.f);
        const float Rest = 1.f - EaseOut(T);
        LiveLayer->SetRenderOpacity(EaseOut(T * 1.6f));
        const float Dy = LayerName == TEXT("时段") ? -14.f : LayerName.IsEmpty() ? -5.f : 12.f;
        LiveLayer->SetRenderTransform(
            TOptional<FSlateRenderTransform>(FSlateRenderTransform(FVector2f(0.f, Dy * Rest))));
        Entering = T < 1;
    }
    if (DialBody)
    {
        DialBody->SetRenderTransform(TOptional<FSlateRenderTransform>(FSlateRenderTransform(DialPosition(Now))));
        if (Now >= DialAt + .6 || DialFrom == DialTo)
            DialBody.Reset();
    }
    for (int32 I = Hovering->Num() - 1; I >= 0; --I)
    {
        auto& H = *(*Hovering)[I];
        auto W = H.Widget.Pin();
        if (!W)
        {
            Hovering->RemoveAtSwap(I);
            continue;
        }
        const float Step = float(Now - H.Stamp) / (H.AlbumText.IsValid() ? .13f : .18f);
        H.Stamp = Now;
        H.Strength = FMath::Clamp(H.Strength + (H.Active ? Step : -Step), 0.f, 1.f);
        const float U = H.Strength * H.Strength * (3.f - 2.f * H.Strength);
        const FSlateRenderTransform Transform =
            H.GlyphMode ? FSlateRenderTransform(FQuat2D(-.05236f * U), FVector2f(0, -2.f * U))
                        : FSlateRenderTransform(1.f + .012f * U, FVector2f(0, -1.f * U));
        if (auto Label=H.AlbumText.Pin())
            Label->SetColorAndOpacity(FMath::Lerp(Ink,AccentTone,U));
        else if (auto Photo=H.Photo.Pin())
            Photo->SetRenderTransform(FSlateRenderTransform(FVector2f(0,-2.f*U)));
        else
            W->SetRenderTransform(TOptional<FSlateRenderTransform>(Transform));
        if (auto Tip = H.Hint.Pin())
        {
            if (H.Photo.IsValid() || H.AlbumText.IsValid()) Tip->SetVisibility(U>.01f ? EVisibility::HitTestInvisible : EVisibility::Hidden);
            Tip->SetRenderOpacity(U);
        }
        if (H.Strength == (H.Active ? 1.f : 0.f))
            Hovering->RemoveAtSwap(I);
    }
}

TSharedRef<SWidget> OutsideDismiss()
{
    auto Back = SNew(SButton)
                    .ClickMethod(EButtonClickMethod::MouseDown)
                    .ButtonStyle(&Glyph)
                    .IsFocusable(false)
                    .OnClicked_Lambda([this]() {
                        ClosePage();
                        return FReply::Handled();
                    });
    Back->SetRenderOpacity(.001f);
    return Back;
}

TSharedRef<SWidget> ClockDial()
{
    // Native equivalent of the 312 by 118 dial. Sample the authored Bezier at equal arc lengths.
    auto Arc = SNew(SConstraintCanvas);
    FVector2f Previous(14, 104);
    float Distance = 11.f;
    for (int32 Step = 0; Step <= 128; ++Step)
    {
        const float T = Step / 128.f, U = 1.f - T;
        const FVector2f P = FVector2f(14, 104) * (U * U * U) + FVector2f(70, 8) * (3 * U * U * T) +
                            FVector2f(180, -22) * (3 * U * T * T) + FVector2f(298, 104) * (T * T * T);
        const float Segment = (P - Previous).Size();
        Distance += Segment;
        const FVector2f Point = Segment > 0.f ? P + (Previous - P) * ((Distance - 11.f) / Segment) : P;
        Previous = P;
        if (Distance < 11.f)
            continue;
        Distance -= 11.f;
        Arc->AddSlot()
            .Offset(FMargin(Point.X, Point.Y, 5, 5))
            .Alignment(FVector2D(.5, .5))[SNew(SImage).Image(&Dot)];
    }
    Arc->AddSlot().Offset(FMargin(6, 106, 300, 5)).Alignment(FVector2D(0, 0))[SNew(SImage).Image(&Horizon)];

    static const FVector2f Stops[] = {{11, 56}, {91, 0}, {167, 14}, {247, 66}};
    static const TCHAR* Names[] = {TEXT("清晨"), TEXT("白昼"), TEXT("夕照"), TEXT("夜晚")};
    auto Choices = SNew(SHorizontalBox);
    for (int32 I = 0; I < 4; ++I)
    {
        const int32 Phase = ClockPhase(I);
        if (Phase == B.TimeOfDay && DialPhase != Phase)
        {
            const double Now = FPlatformTime::Seconds();
            DialFrom = DialPhase == INDEX_NONE ? Stops[I] : DialPosition(Now);
            DialTo = Stops[I];
            DialAt = Now;
            DialPhase = Phase;
        }
        auto OptionLabel=SNew(SBox).HeightOverride(42).HAlign(HAlign_Center).VAlign(VAlign_Center)
            [Type(Names[I],15,Phase==B.TimeOfDay ? Ink : MutedInk,true)];
        auto Choice=Tap(SNew(SBorder).Padding(0).BorderImage(Phase==B.TimeOfDay ? &SoftGreen :
            FCoreStyle::Get().GetBrush("NoBrush"))[OptionLabel],[this,Phase](){ Time(Phase); },FString::FromInt(I+1));
        Choices->AddSlot().FillWidth(1)[Lift(Choice)];
    }
    Arc->AddSlot()
        .Offset(FMargin(0, 0, 54, 54))
        .Alignment(FVector2D(0, 0))[SAssignNew(DialBody, SImage).Image(Icon(SunIcon(B.TimeOfDay)))];
    return PaperCard(SNew(SBox).WidthOverride(
        312)[SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight()[SNew(SBox).HeightOverride(118)[Arc]] +
             SVerticalBox::Slot().AutoHeight().Padding(0, 2, 0, 0)[Choices]],FMargin(14,16,14,14));
}
