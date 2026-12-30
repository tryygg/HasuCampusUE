// Native travel map. The aerial and every marker share the same metric projection.
// All measurements below are in CSS-equivalent viewport pixels, independent of UE's UI DPI curve.
struct FCampusProjection
{
    struct FPlace
    {
        FString Key, Title;
        FVector2f Metres;
        TSharedPtr<FJsonObject> Info;
        const FSlateBrush* Plain = nullptr;
        const FSlateBrush* Chosen = nullptr;
        float Hover = 0.f, SelectScale = 0.f;
    };
    TArray<FPlace> Points;
    TSharedPtr<const FCompositeFont> Typeface;
    const FSlateBrush *Aerial = nullptr, *Arrow = nullptr;
    const FSlateBrush* PreviousChart=nullptr;
    float ChartFade=1.f;
    int32 Selected = 0, Home = 0, Pending = INDEX_NONE;
    int32 Phase = 0;
    FVector2f Player = FVector2f::ZeroVector;
    float Yaw = 0.f;
    bool Inside = false, Folded = false, Hidden = false, Fit = true, Tween = false;
    FVector2f Canvas = FVector2f::ZeroVector, Offset = FVector2f::ZeroVector;
    FVector2f Begin = FVector2f::ZeroVector, End = FVector2f::ZeroVector;
    float Factor = 1.f, Zoom = 1.f, Low = .5f, Width = 1.f, Edge = 26.f;
    double Since = 0.;
    FVector2f Project(FVector2f Metres) const
    {
        return Offset + (Metres + FVector2f(430,210)) * Factor;
    }
    float PinScale() const
    {
        return Factor < 1.5f ? FMath::Clamp(.62f + (Factor-.4f)*.34f,.62f,1.f) : 1.f;
    }
    FVector2f Bounds(FVector2f P, bool Focused) const
    {
        const FVector2f Extent = FVector2f(830.f,528.2f) * Factor;
        FVector2f Upper = (Canvas - Extent) * .5f;
        Upper.X = FMath::Max(0.f, Upper.X);
        Upper.Y = FMath::Max(0.f, Upper.Y);
        FVector2f Lower(Upper.X > 0 ? Upper.X : Canvas.X - Extent.X, Upper.Y > 0 ? Upper.Y : Canvas.Y - Extent.Y);
        if (!Hidden && !Folded && Points.IsValidIndex(Selected))
        {
            FVector2f Farthest = Points[Selected].Metres;
            if (!Focused)
                for (const auto& It : Points)
                {
                    Farthest.X = FMath::Max(It.Metres.X, Farthest.X);
                    Farthest.Y = FMath::Max(It.Metres.Y, Farthest.Y);
                }
            const auto Margin = (Farthest + FVector2f(430,210))*Factor + FVector2f(70,70);
            Lower.X = FMath::Min(Lower.X, Width-Margin.X);
            Lower.Y = FMath::Min(Lower.Y, Canvas.Y-Margin.Y);
        }
        return FVector2f(FMath::Clamp(P.X,Lower.X,Upper.X),FMath::Clamp(P.Y,Lower.Y,Upper.Y));
    }
    void Position(FVector2f Size)
    {
        if (!Points.IsValidIndex(Selected) || Size.X < 1 || Size.Y < 1)
            return;
        if (!Size.Equals(Canvas,.1f) || Fit)
        {
            const bool Animate = Size.Equals(Canvas,.1f) && !Canvas.IsNearlyZero() && Tween;
            Canvas = Size;
            Edge = 26.f;
            const float FreeArea = Size.X - 400.f - Edge;
            Width = Hidden ? Size.X : FreeArea;
            const float Cover = FMath::Max(Size.X/830.f, Size.Y/528.2f);
            const float Base = FMath::Max(FreeArea/480.f, Cover);
            Low = FMath::Min(1.f, Cover*1.06f/Base);
            Zoom = FMath::Clamp(Zoom, Low, 3.f);
            Factor = Base*Zoom;
            Begin = Offset;
            End = Bounds(FVector2f(Width*.5f, Canvas.Y*.52f) -
                         (Points[Selected].Metres+FVector2f(430,210))*Factor,true);
            Since = FPlatformTime::Seconds();
            Fit = false;
            Tween = Animate;
            if (!Tween) Offset = End;
        }
        if (Tween)
        {
            const float T = FMath::Clamp(float((FPlatformTime::Seconds()-Since)/.5),0.f,1.f);
            float L = 0, R = 1;
            for (int32 I=0; I<12; I++)
            {
                const float V = (L+R)*.5f;
                if (.9f*V*(1.f-V)+V*V*V < T) L=V;
                else R=V;
            }
            const float V = (L+R)*.5f;
            Offset = FMath::Lerp(Begin, End, V*(2.4f+V*(-1.8f+V*.4f)));
            if (T >= 1.f)
            {
                Tween = false;
                Offset = End;
            }
        }
    }
    void ScaleBy(float Delta, FVector2f Cursor)
    {
        Tween = false;
        const float K = FMath::Clamp(Zoom * FMath::Exp(Delta*.18f),Low,3.f) / Zoom;
        Zoom *= K;
        Factor *= K;
        Offset = Bounds(Cursor-(Cursor-Offset)*K, false);
    }
};

class STravelAerial final : public SLeafWidget
{
  public:
    SLATE_BEGIN_ARGS(STravelAerial) {}
        SLATE_ARGUMENT(TSharedPtr<FCampusProjection>, Model)
    SLATE_END_ARGS()
    void Construct(const FArguments& Args)
    {
        Model = Args._Model;
        SetClipping(EWidgetClipping::ClipToBounds);
        SetCanTick(true);
    }
    virtual FVector2D ComputeDesiredSize(float) const override { return FVector2D(1.,1.); }
    virtual void Tick(const FGeometry& G, const double Now, const float Dt) override
    {
        Model->Position(FVector2f(G.GetLocalSize()));
        for (int32 I=0; I<Model->Points.Num(); ++I)
        {
            auto& P=Model->Points[I];
            P.SelectScale=FMath::FInterpConstantTo(P.SelectScale,I==Model->Selected ? 1.f : 0.f,Dt,5.56f);
            P.Hover=FMath::FInterpConstantTo(P.Hover, I==Hover && !Dragging ? 1.f : 0.f, Dt, 5.56f);
        }
        // The locator pulses independently of the input and the mood.
        Invalidate(EInvalidateWidgetReason::Paint);
    }
    int32 Pick(FVector2f P) const
    {
        const auto& M = *Model;
        float Score = 1.e10f;
        int32 Best = INDEX_NONE;
        for (int32 I=0; I<M.Points.Num(); ++I)
        {
            const auto D = (P-M.Project(M.Points[I].Metres))/M.PinScale();
            if (D.Y < (I==M.Selected ? -67 : -51) || D.Y>18 || FMath::Abs(D.X)>60)
                continue;
            if (D.Y < -3 && FMath::Abs(D.X) > (I==M.Selected ? 29 : 23)) continue;
            const float S = D.X*D.X+FMath::Square(D.Y+19.f);
            if (S < Score)
            {
                Score=S;
                Best=I;
            }
        }
        return Best;
    }
    virtual FReply OnMouseButtonDown(const FGeometry& G, const FPointerEvent& E) override
    {
        if (E.GetEffectingButton()!=EKeys::LeftMouseButton) return FReply::Unhandled();
        Start=FVector2f(G.AbsoluteToLocal(E.GetScreenSpacePosition()));
        DragOrigin=Model->Offset;
        Dragging=false;
        Hit=Pick(Start);
        return FReply::Handled().CaptureMouse(SharedThis(this)).PreventThrottling();
    }
    void DragTo(FVector2f P)
    {
        const auto Distance=P-Start;
        if (!Dragging && Distance.SizeSquared()<=25.f) return;
        Dragging=true;
        Model->Tween=false;
        // Resolve motion from the press, including the final (possibly coalesced)
        // move in the release event. Clamping at a map edge cannot accumulate error.
        Model->Offset=Model->Bounds(DragOrigin+Distance,false);
    }
    virtual FReply OnMouseButtonUp(const FGeometry& G, const FPointerEvent& E) override
    {
        if (!HasMouseCapture() || E.GetEffectingButton()!=EKeys::LeftMouseButton) return FReply::Unhandled();
        DragTo(FVector2f(G.AbsoluteToLocal(E.GetScreenSpacePosition())));
        // The chart itself can move while a previous pin is centering. Keep the
        // original hit for a stationary click, never turn a drag into a selection.
        if (!Dragging && Hit!=INDEX_NONE)
            Model->Pending=Hit;
        Dragging=false;
        Hit=INDEX_NONE;
        return FReply::Handled().ReleaseMouseCapture();
    }
    virtual void OnMouseCaptureLost(const FCaptureLostEvent& E) override
    {
        Dragging=false; Hit=INDEX_NONE;
        SLeafWidget::OnMouseCaptureLost(E);
    }
    virtual FReply OnMouseMove(const FGeometry& G, const FPointerEvent& E) override
    {
        const FVector2f P(G.AbsoluteToLocal(E.GetScreenSpacePosition()));
        if (HasMouseCapture()) DragTo(P);
        Hover=Pick(P);
        return FReply::Handled();
    }
    virtual void OnMouseLeave(const FPointerEvent& E) override { Hover=INDEX_NONE; SLeafWidget::OnMouseLeave(E); }
    virtual FReply OnMouseWheel(const FGeometry& G,const FPointerEvent& E) override
    {
        Model->ScaleBy(E.GetWheelDelta(),FVector2f(G.AbsoluteToLocal(E.GetScreenSpacePosition())));
        return FReply::Handled();
    }
    virtual FCursorReply OnCursorQuery(const FGeometry&,const FPointerEvent&) const override
    {
        return FCursorReply::Cursor(Dragging ? EMouseCursor::GrabHandClosed :
                                    Hover!=INDEX_NONE ? EMouseCursor::Hand : EMouseCursor::GrabHand);
    }
    virtual int32 OnPaint(const FPaintArgs&, const FGeometry& G, const FSlateRect&,
                          FSlateWindowElementList& Draw, int32 Layer, const FWidgetStyle& Style, bool) const override
    {
        auto& M=*Model;
        const FLinearColor Tint=Style.GetColorAndOpacityTint();
        const auto White=FCoreStyle::Get().GetBrush("WhiteBrush");
        const auto Box=[&](int32 Z,FVector2f P,FVector2f Ext,const FSlateBrush* Brush,FLinearColor C=FLinearColor::White)
        {
            FSlateDrawElement::MakeBox(Draw,Layer+Z,G.ToPaintGeometry(Ext,FSlateLayoutTransform(P)),Brush,
                                        ESlateDrawEffect::None,C*Tint);
        };
        const FLinearColor Edge=M.Phase==2 ? FLinearColor(FColor(16,31,44)) :
                                M.Phase==1 ? FLinearColor(FColor(124,106,68)) : FLinearColor(FColor(79,138,44));
        Box(0,FVector2f::ZeroVector,M.Canvas,White,Edge);
        const FVector2f Area=FVector2f(830,528.2f)*M.Factor;
        if (M.PreviousChart && M.ChartFade<1.f)
            Box(1,M.Offset,Area,M.PreviousChart);
        if (M.Aerial && M.Aerial->GetResourceObject())
            Box(2,M.Offset,Area,M.Aerial,FLinearColor(1.f,1.f,1.f,M.ChartFade));
        FLinearColor Clear=Edge;
        Clear.A=0.f;
        auto Feather=[&](FVector2f Pos,FVector2f Size,bool Vertical,bool Reverse)
        {
            TArray<FSlateGradientStop> Stops;
            Stops.Emplace(FVector2f::ZeroVector,(Reverse ? Clear : Edge)*Tint);
            Stops.Emplace(Size,(Reverse ? Edge : Clear)*Tint);
            FSlateDrawElement::MakeGradient(Draw,Layer+3,G.ToPaintGeometry(Size,FSlateLayoutTransform(Pos)),
                MoveTemp(Stops),Vertical ? Orient_Horizontal : Orient_Vertical);
        };
        const float X=Area.X*.03f,Y=Area.Y*.04f;
        Feather(M.Offset,FVector2f(X,Area.Y),false,false);
        Feather(M.Offset+FVector2f(Area.X-X,0),FVector2f(X,Area.Y),false,true);
        Feather(M.Offset,FVector2f(Area.X,Y),true,false);
        Feather(M.Offset+FVector2f(0,Area.Y-Y),FVector2f(Area.X,Y),true,true);
        auto Locator=[&](FVector2f P)
        {
            const float T=FMath::Fmod(float(FMath::Fmod(FPlatformTime::Seconds(),1.8)) / 1.8f,1.f);
            const float Wave=1.f-FMath::Pow(1.f-T,2.2f);
            if (Wave>.994f) return;
            // A transparent rounded Slate brush still paints its full outline
            // in a custom draw pass. Fade the stroke itself, leaving the map visible.
            const float Scale=.4f+1.1f*Wave;
            static const TArray<FVector2f> Circle=[]()
            {
                TArray<FVector2f> Arc;
                for (int32 I=0;I<=48;++I)
                {
                    const float A=I*UE_TWO_PI/48.f;
                    Arc.Emplace(FMath::Cos(A)*28.5f,FMath::Sin(A)*28.5f);
                }
                return Arc;
            }();
            FSlateDrawElement::MakeLines(Draw,Layer+4,G.ToPaintGeometry(FVector2f(60.f),FSlateLayoutTransform(Scale,P)),
                Circle,ESlateDrawEffect::None,Tint*FLinearColor(1.f,1.f,1.f,1.f-Wave),true,3.f);
        };
        if (!M.Inside && M.Arrow)
        {
            const auto Here=M.Project(M.Player);
            Locator(Here);
            FSlateDrawElement::MakeRotatedBox(Draw,Layer+8,
                G.ToPaintGeometry(FVector2f(40,40),FSlateLayoutTransform(Here-FVector2f(20,20))),
                M.Arrow,ESlateDrawEffect::None,M.Yaw,TOptional<FVector2f>(),FSlateDrawElement::RelativeToElement,Tint);
        }
        const auto Measure=FSlateApplication::Get().GetRenderer()->GetFontMeasureService();
        TArray<FSlateRect,TInlineAllocator<16>> Occupied;
        const float Scale=M.PinScale();
        const FSlateFontInfo Face(M.Typeface,11.25f*Scale,NAME_None,FFontOutlineSettings(2,FLinearColor::White));
        for (int32 Pass=0;Pass<2;++Pass)
        for (int32 I=0; I<M.Points.Num(); ++I)
        {
            const auto& Pin=M.Points[I];
            const bool On=I==M.Selected;
            const auto At=M.Project(Pin.Metres);
            const bool Here=I==M.Home && M.Inside;
            if ((On || Here)!=(Pass==0) || At.X < -85 || At.Y < -32 || At.X > M.Canvas.X+85 || At.Y > M.Canvas.Y+83)
                continue;
            if (Here) Locator(At);
            const float S=Scale*46.f*(1.f+.36f*Pin.SelectScale+.14f*Pin.Hover*(1.f-Pin.SelectScale));
            const int32 Z=On?10:4;
            const FVector2f TL=At-FVector2f(.5f*S,.92f*S+7.68f*Scale);
            const FSlateBrush* Stamp=On ? Pin.Chosen : Pin.Plain;
            Box(Z,TL+FVector2f(0,3.f),FVector2f(S),Stamp,FLinearColor(.008f,.038f,.024f,.26f));
            Box(Z+1,TL,FVector2f(S),Stamp);
            const FVector2f Dim(Measure->Measure(Pin.Title,Face));
            const auto LabelOrigin=At+FVector2f(-Dim.X*.5f-1.f,-6.5f*Scale);
            const FSlateRect Label(LabelOrigin.X-3,LabelOrigin.Y,LabelOrigin.X+Dim.X+3,LabelOrigin.Y+Dim.Y);
            if (M.Factor < 1.5f && !On && Occupied.ContainsByPredicate([&](const FSlateRect& R){
                    return FSlateRect::DoRectanglesIntersect(R,Label); }))
                continue;
            Occupied.Add(Label);
            FSlateDrawElement::MakeText(Draw,Layer+Z+2,G.ToPaintGeometry(Dim,FSlateLayoutTransform(LabelOrigin)),
                Pin.Title,Face,ESlateDrawEffect::None,Tint*FLinearColor(On ? FColor(201,64,123) : FColor(31,74,61)));
        }
        return Layer+13;
    }
  private:
    TSharedPtr<FCampusProjection> Model;
    FVector2f Start = FVector2f::ZeroVector, DragOrigin = FVector2f::ZeroVector;
    int32 Hover = INDEX_NONE, Hit = INDEX_NONE;
    bool Dragging = false;
};
