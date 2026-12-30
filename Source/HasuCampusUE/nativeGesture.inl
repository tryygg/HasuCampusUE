// Slate owns pointer input in photo mode, and in the optional touch layout.
// Each pad captures its own pointer; no OS cursor warps or global input hooks.
struct FWalkGesture
{
    FVector2f Orbit=FVector2f::ZeroVector;
    FVector2f Stick=FVector2f::ZeroVector;
    float Wheel=0;
};
class SViewGesture final : public SLeafWidget
{
  public:
    SLATE_BEGIN_ARGS(SViewGesture) : _Stick(false) {}
        SLATE_ARGUMENT(TSharedPtr<FWalkGesture>, Motion)
        SLATE_ARGUMENT(bool, Stick)
    SLATE_END_ARGS()
    void Construct(const FArguments& A) { Input=A._Motion; IsStick=A._Stick; }
    virtual FVector2D ComputeDesiredSize(float) const override {return FVector2D(1,1);}
    virtual FReply OnMouseButtonDown(const FGeometry& G,const FPointerEvent& E) override
    {
        if (E.GetEffectingButton()!=EKeys::LeftMouseButton && !E.IsTouchEvent()) return FReply::Unhandled();
        if (Pointer!=INDEX_NONE) return FReply::Unhandled();
        Pointer=int32(E.GetPointerIndex());
        Prev=FVector2f(G.AbsoluteToLocal(E.GetScreenSpacePosition()));
        if (IsStick) Place(G,Prev);
        return FReply::Handled().CaptureMouse(SharedThis(this)).PreventThrottling();
    }
    void Place(const FGeometry& G,FVector2f Point)
    {
        auto P=(Point-FVector2f(G.GetLocalSize())*.5f)/53.f;
        if (P.SizeSquared()>1.f) P.Normalize();
        Input->Stick=P;
        Invalidate(EInvalidateWidgetReason::Paint);
    }
    void Cancel()
    {
        Pointer=INDEX_NONE;
        if (IsStick)
        {
            Input->Stick=FVector2f::ZeroVector;
            Invalidate(EInvalidateWidgetReason::Paint);
        }
    }
    virtual void OnMouseCaptureLost(const FCaptureLostEvent& E) override
    { Cancel(); SLeafWidget::OnMouseCaptureLost(E); }
    virtual FReply OnMouseButtonUp(const FGeometry&,const FPointerEvent& E) override
    {
        if (Pointer!=int32(E.GetPointerIndex())) return FReply::Unhandled();
        Cancel();
        return FReply::Handled().ReleaseMouseCapture();
    }
    virtual FReply OnMouseMove(const FGeometry& G,const FPointerEvent& E) override
    {
        if (Pointer!=int32(E.GetPointerIndex())) return FReply::Unhandled();
        const auto P=FVector2f(G.AbsoluteToLocal(E.GetScreenSpacePosition()));
        if (IsStick) Place(G,P);
        else Input->Orbit+=P-Prev;
        Prev=P;
        return FReply::Handled();
    }
    virtual FReply OnTouchStarted(const FGeometry& G,const FPointerEvent& E) override {return OnMouseButtonDown(G,E);}
    virtual FReply OnTouchMoved(const FGeometry& G,const FPointerEvent& E) override {return OnMouseMove(G,E);}
    virtual FReply OnTouchEnded(const FGeometry& G,const FPointerEvent& E) override {return OnMouseButtonUp(G,E);}
    virtual FReply OnMouseWheel(const FGeometry&,const FPointerEvent& E) override
    {
        Input->Wheel+=E.GetWheelDelta();
        return FReply::Handled();
    }
    virtual FCursorReply OnCursorQuery(const FGeometry&,const FPointerEvent&) const override
    {
        return FCursorReply::Cursor(Pointer!=INDEX_NONE?EMouseCursor::GrabHandClosed:EMouseCursor::Default);
    }
    virtual int32 OnPaint(const FPaintArgs&,const FGeometry& G,const FSlateRect&,FSlateWindowElementList& Draw,
                          int32 Layer,const FWidgetStyle& Style,bool) const override
    {
        if (!IsStick) return Layer;
        const auto Tint=Style.GetColorAndOpacityTint();
        FSlateDrawElement::MakeBox(Draw,Layer,G.ToPaintGeometry(),&Ring,ESlateDrawEffect::None,Tint);
        auto P=FVector2f(G.GetLocalSize())*.5f+Input->Stick*51.f-FVector2f(24);
        FSlateDrawElement::MakeBox(Draw,Layer+1,G.ToPaintGeometry(FVector2f(48),FSlateLayoutTransform(P)),&Handle,
            ESlateDrawEffect::None,Tint);
        return Layer+1;
    }
  private:
    int32 Pointer=INDEX_NONE;
    bool IsStick=false;
    FVector2f Prev=FVector2f::ZeroVector;
    TSharedPtr<FWalkGesture> Input;
    FSlateRoundedBoxBrush Ring{FLinearColor(1,1,1,.25f),FLinearColor(1,1,1,.85f),2.f};
    FSlateRoundedBoxBrush Handle{FLinearColor(1,1,1,.87f)};
};
