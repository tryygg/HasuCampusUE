// Geometry and captions are compiled from walkFloorPlans, in the same metres as the native postmarks.
struct FRoomPlan
{
    struct FZone
    {
        TArray<FVector2f> Polygon;
        TArray<SlateIndex> Triangles;
        FString Key, Caption, Door;
        float Height=0;
        FVector2f Center=FVector2f::ZeroVector;
        bool Contains(FVector2f P) const
        {
            bool In=false;
            for (int32 I=0,J=Polygon.Num()-1;I<Polygon.Num();J=I++)
            {
                auto A=Polygon[I], D=Polygon[J];
                if ((A.Y>P.Y)!=(D.Y>P.Y) && P.X<(D.X-A.X)*(P.Y-A.Y)/(D.Y-A.Y)+A.X) In=!In;
            }
            return In;
        }
    };
    TArray<FZone> Zones;
    TArray<FVector3f> Doors;
    TSharedPtr<const FCompositeFont> Face;
    const FSlateBrush* Arrow=nullptr;
    FVector2f Player=FVector2f::ZeroVector;
    float Floor=0, Yaw=0;
    int32 Current=INDEX_NONE;
    bool Dorm=false, Dark=false, Cells=false;
    void Move(FVector3f Here,float Angle)
    {
        Player=FVector2f(Here.X,Here.Y);
        Yaw=Angle;
        if (Zones.IsEmpty()) return;
        if (Dorm || Cells) Floor=0.f;
        else
        {
            float Best=MAX_flt;
            for (const auto& Z:Zones)
            {
                float D=FMath::Abs(Here.Z-Z.Height);
                if (D<Best) { Best=D; Floor=Z.Height; }
            }
        }
        Current=INDEX_NONE;
        for (int32 I=0;I<Zones.Num();++I)
            if (FMath::Abs(Zones[I].Height-Floor)<1.5f && Zones[I].Contains(Player)) Current=I;
    }
};
class SIndoorPlan final : public SLeafWidget
{
  public:
    SLATE_BEGIN_ARGS(SIndoorPlan) {}
        SLATE_ARGUMENT(TSharedPtr<FRoomPlan>, Model)
    SLATE_END_ARGS()
    void Construct(const FArguments& In)
    {
        Plan=In._Model;
        SetClipping(EWidgetClipping::ClipToBounds);
        SetVisibility(EVisibility::HitTestInvisible);
    }
    virtual FVector2D ComputeDesiredSize(float) const override { return FVector2D(226,244); }
    virtual int32 OnPaint(const FPaintArgs&,const FGeometry& G,const FSlateRect&,FSlateWindowElementList& Draw,
                          int32 Layer,const FWidgetStyle& Style,bool) const override
    {
        const auto& M=*Plan;
        const FLinearColor Tint=Style.GetColorAndOpacityTint();
        const auto White=FCoreStyle::Get().GetBrush("WhiteBrush");
        const FVector2f Size(G.GetLocalSize());
        const float Unit=Size.X/(M.Dorm ? 15.6f : M.Cells ? 16.f : 44.f);
        const float Half=Size.Y*.5f/Unit;
        const auto Center=M.Dorm?FVector2f(0,FMath::Clamp(M.Player.Y,-31.f+Half,39.f-Half)):M.Player;
        auto Project=[&](FVector2f P){return Size*.5f+(P-Center)*Unit;};
        const FLinearColor Back(M.Dark?FColor(49,68,95):FColor(181,219,197));
        FSlateDrawElement::MakeBox(Draw,Layer,G.ToPaintGeometry(),&Ground,ESlateDrawEffect::None,Back*Tint);
        TArray<FSlateVertex> Vertices;
        TArray<SlateIndex> Indices;
        TArray<int32,TInlineAllocator<32>> Order;
        for (int32 I=0;I<M.Zones.Num();++I)
            if (FMath::Abs(M.Zones[I].Height-M.Floor)<1.5f && (I!=M.Current || M.Cells))
                Order.Add(I);
        if (!M.Cells && M.Zones.IsValidIndex(M.Current)) Order.Add(M.Current);
        const FLinearColor Line(M.Dark ? FColor(29,44,68) : FColor(74,143,115));
        for (const auto Index:Order)
        {
            const auto& Z=M.Zones[Index];
            FLinearColor Fill(M.Dark ? FColor(143,163,189):FColor(255,250,240));
            if (M.Cells || Index==M.Current) Fill=FLinearColor(FColor(251,213,226));
            if (Z.Key==TEXT("#")) Fill=Back;
            if (M.Dorm && Z.Door.IsEmpty()) Fill=FLinearColor(M.Dark ? FColor(166,106,114):FColor(233,167,160));
            const auto Base=Vertices.Num();
            TArray<FVector2f> Edges;
            const FColor Color=(Fill*Tint).ToFColor(true);
            for (const auto Point:Z.Polygon)
            {
                const auto XY=Project(Point);
                Vertices.Add(FSlateVertex::Make<ESlateVertexRounding::Disabled>(
                    G.GetAccumulatedRenderTransform(),XY,FVector2f(.5f,.5f),Color));
                Edges.Add(XY);
            }
            for (const auto Id:Z.Triangles) Indices.Add(Base+Id);
            if (!M.Cells && !(M.Dorm && Z.Door.IsEmpty()) && !Edges.IsEmpty())
            {
                Edges.Add(Edges[0]);
                FSlateDrawElement::MakeLines(Draw,Layer+2,G.ToPaintGeometry(),Edges,ESlateDrawEffect::None,Line*Tint,true,1.4f);
            }
        }
        if (!Vertices.IsEmpty())
            FSlateDrawElement::MakeCustomVerts(Draw,Layer+1,White->GetRenderingResource(Size,1.f),Vertices,Indices,nullptr,0,0);
        for (auto& Door:M.Doors)
        {
            if (!M.Dorm && FMath::Abs(Door.Z-M.Floor)>1.5f) continue;
            const FVector2f P(Door.X,Door.Y);
            const FLinearColor Color((P-M.Player).SizeSquared()<3.24f ? FColor(92,187,146):FColor(201,138,75));
            FVector2f Extent=M.Dorm ? FVector2f(.35f,.9f)*Unit:FVector2f(Size.X/47.5f);
            FSlateDrawElement::MakeBox(Draw,Layer+3,G.ToPaintGeometry(Extent,FSlateLayoutTransform(Project(P)-Extent*.5f)),
                                        &Spot,ESlateDrawEffect::None,Color*Tint);
        }
        if (M.Dorm)
            for (int32 I=0;I<9;++I)
                FSlateDrawElement::MakeBox(Draw,Layer+3,G.ToPaintGeometry(FVector2f(1.2f,3*Unit),
                    FSlateLayoutTransform(Project({-6.f+I*.26f,24.5f}))),White,ESlateDrawEffect::None,Tint);
        const auto FontMeasure=FSlateApplication::Get().GetRenderer()->GetFontMeasureService();
        TArray<FSlateRect,TInlineAllocator<24>> Used;
        for (int32 J=Order.Num()-1; J>=0; --J)
        {
            const auto& Z=M.Zones[Order[J]];
            if (Z.Caption.IsEmpty() || M.Cells) continue;
            auto P=Project(Z.Center);
            const FSlateFontInfo Font(M.Face,9.65f,NAME_None,FFontOutlineSettings(2,FLinearColor::White));
            const FVector2f Extent(FontMeasure->Measure(Z.Caption,Font));
            const float H=Z.Door.IsEmpty() ? 16.f:28.f, W=Extent.X;
            if (P.X<-.2f*W || P.X>Size.X+.2f*W || P.Y<-.3f*H || P.Y>Size.Y+.3f*H) continue;
            P.X=FMath::Clamp(P.X,W*.5f+3.f,Size.X-W*.5f-3.f);
            P.Y=FMath::Clamp(P.Y,H*.5f+2.f,Size.Y-H*.5f-2.f);
            const FSlateRect Area(P.X-W*.5f,P.Y-H*.5f,P.X+W*.5f,P.Y+H*.5f);
            if (Used.ContainsByPredicate([&](const auto& R){return FSlateRect::DoRectanglesIntersect(R,Area);})) continue;
            Used.Add(Area);
            auto LabelAt=[&](const FString& Name,const FSlateFontInfo& F,float Shift)
            {
                const FVector2f Dim(FontMeasure->Measure(Name,F));
                FSlateDrawElement::MakeText(Draw,Layer+4,G.ToPaintGeometry(Dim,FSlateLayoutTransform(P-Dim*.5f+FVector2f(0,Shift))),
                    Name,F,ESlateDrawEffect::None,FLinearColor(FColor(31,74,61))*Tint);
            };
            LabelAt(Z.Caption,Font,Z.Door.IsEmpty()?0:-6.4f);
            if (!Z.Door.IsEmpty()) LabelAt(Z.Door,FSlateFontInfo(M.Face,7.9f,NAME_None,FFontOutlineSettings(1,FLinearColor::White)),7.f);
        }
        FSlateDrawElement::MakeRotatedBox(Draw,Layer+5,G.ToPaintGeometry(FVector2f(38),FSlateLayoutTransform(Project(M.Player)-FVector2f(19))),
            M.Arrow,ESlateDrawEffect::None,M.Yaw,TOptional<FVector2f>(),FSlateDrawElement::RelativeToElement,Tint);
        return Layer+5;
    }
  private:
    TSharedPtr<FRoomPlan> Plan;
    FSlateRoundedBoxBrush Spot{FLinearColor::White};
    FSlateRoundedBoxBrush Ground{FLinearColor::White,18.f};
};
