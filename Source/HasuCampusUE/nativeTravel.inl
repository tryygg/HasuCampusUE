// FWalkPanel. The same projection drives painting, dragging, zooming and picking.
#include "nativeAlbumArt.inl"
FScrollBoxStyle AtlasScrollStyle=FCoreStyle::Get().GetWidgetStyle<FScrollBoxStyle>("ScrollBox");
struct FDrawerReveal
{
    TWeakPtr<SWidget> Layer;
    FString Key;
    double At=0;
    FVector2f Shift=FVector2f::ZeroVector;
    void Tick()
    {
        if (auto Panel=Layer.Pin())
        {
            const float T=FMath::Clamp(float((FPlatformTime::Seconds()-At)/.20),0.f,1.f);
            Panel->SetRenderOpacity(1.f-(1.f-T)*(1.f-T));
            Panel->SetRenderTransform(FSlateRenderTransform(Shift*(1.f-T)*(1.f-T)*(1.f-T)));
            if (T>=1.f) Layer.Reset();
        }
    }
    TSharedRef<SWidget> Show(TSharedRef<SWidget> Pane,const FString& Id,FVector2f From)
    {
        if (Id!=Key) { At=FPlatformTime::Seconds(); Key=Id; Shift=From; }
        Layer=Pane;
        Tick();
        return Pane;
    }
};
FDrawerReveal FloorReveal, AlbumReveal;
void LeaveLocation()
{
    CursorBeforePage=false;
    Open({});
    B.ReturnFromVisit();
}
TWeakPtr<SSearchBox> TravelInput;
TWeakPtr<SVerticalBox> TravelMatches;
TWeakPtr<SScrollBox> FloorScroll,CityScroll;
FString TravelEnter,PendingTravel,Topic,RoomCard;
bool TravelEditing=false,MapEntering=false,VisitOpen=false;
float AlbumReturn=0.f;
int32 LastFloor=INDEX_NONE;
bool OnVisit() const { return B.Landing.StartsWith(TEXT("@")); }

static FString TravelTerm(const FString& Input)
{
    FString Out;
    for (TCHAR C : Input)
    {
        if (C>=0xff01 && C<=0xff5e) C=TCHAR(C-0xfee0);
        if (!FChar::IsWhitespace(C) && !FCString::Strchr(TEXT("·・ー'’_-.@/"),C))
            Out.AppendChar(FChar::ToLower(C));
    }
    return Out;
}
void TickAtlas()
{
    ReadAtlas();
    UiLighting();
    PumpPhotos();
    if (B.ViewHost.IsValid() && B.ViewHost->Viewport)
    {
        const FIntPoint Pixels=B.ViewHost->Viewport->GetSizeXY();
        const auto Local=B.Panel->GetCachedGeometry().GetLocalSize();
        if (Pixels.X>1 && Pixels.Y>1 && Local.X>1)
        {
            const bool AtlasPage=Page==TEXT("地图");
            const float Fit=FMath::Clamp(FMath::Min(Pixels.X/(AtlasPage?1000.f:1090.f),
                                                    Pixels.Y/(AtlasPage?600.f:682.f)),.35f,1.f);
            const float Dpi=Pixels.X/(float(Local.X)*Fit);
            const FVector2f Size(Pixels.X/Fit,Pixels.Y/Fit);
            if (!Size.Equals(ViewExtent,.5f) || !FMath::IsNearlyEqual(Dpi,ViewDpi,.001f))
            {
                ViewDpi=Dpi;
                ViewExtent=Size;
                Dirty=true;
            }
        }
    }
    if (Page!=TEXT("地图") && Page!=TEXT("俯瞰"))
    {
        if (LastPhotoVisit>0. && FPlatformTime::Seconds()-LastPhotoVisit>35. && RunningPhotos.IsEmpty())
        {
            Photos.Reset();
            LastPhotoVisit=0.;
        }
        return;
    }
    LastPhotoVisit=FPlatformTime::Seconds();
    if (Page!=TEXT("地图")) return;
    auto& M=*Projection;
    FloorReveal.Tick();
    AlbumReveal.Tick();
    M.Phase=B.TimeOfDay;
    M.Inside=B.MapId!=TEXT("L_campus");
    const FVector Foot=B.Walker->GetActorLocation()*.01;
    M.Player=FVector2f(Foot.X,Foot.Y);
    M.Yaw=FMath::DegreesToRadians(B.Player->GetControlRotation().Yaw+90.);
    if (MapEntering)
    {
        M.Hidden=M.Folded=M.Tween=false;
        M.Zoom=1.f;
        M.Pending=INDEX_NONE;
        M.Fit=true;
        M.Home=0;
        float Closest=MAX_flt;
        RoomCard.Reset();
        for (int32 I=0;I<M.Points.Num();++I)
        {
            const auto& P=M.Points[I];
            const float D=M.Inside ? float(I) : (P.Metres-M.Player).SizeSquared();
            if (D<Closest) { Closest=D; M.Home=I; }
            for (const auto& Area:Entries(P.Info,TEXT("sections")))
                for (const auto& It:Entries(Area->AsObject(),TEXT("cards")))
                {
                    FString Id=Text(It->AsObject(),TEXT("id"));
                    if (Id==PlaceKey || (RoomCard.IsEmpty() && M.Inside && Id==B.Landing))
                    {
                        M.Home=I;
                        Closest=-1.f;
                        RoomCard=Id;
                    }
                }
        }
        if (OnVisit()) M.Home=INDEX_NONE;
        M.Selected=FMath::Max(0,M.Home);
        for (int32 I=0;I<M.Points.Num();++I)
        {
            M.Points[I].Hover=0;
            M.Points[I].SelectScale=I==M.Selected ? 1.f : 0.f;
        }
        FloorReveal.Key.Reset();
        AlbumReveal.Key.Reset();
        LastFloor=INDEX_NONE;
        AlbumReturn=0.f;
        VisitOpen=false;
        Topic.Reset();
        MapEntering=false;
        Dirty=true;
    }
    if (M.Points.IsValidIndex(M.Pending))
    {
        M.Selected=M.Pending;
        M.Pending=INDEX_NONE;
        M.Hidden=M.Folded=false;
        M.Fit=M.Tween=true;
        if (ViewExtent.X<1210) VisitOpen=false;
        Dirty=true;
    }
}
TSharedRef<SWidget> PlatePhoto(const FString& Key,float W,bool On=false,bool Crop=false)
{
    auto Frame=SNew(SOverlay);
    Frame->AddSlot()[Thumbnail(Key,Crop)];
    if (On)
        Frame->AddSlot().Padding(-2.5f)[SNew(SImage).Image(&PinkFrame).Visibility(EVisibility::HitTestInvisible)];
    return SNew(SBox).WidthOverride(W).HeightOverride(Crop ? 63.f : W*9.f/16.f)[Frame];
}
FSlateRoundedBoxBrush HoverFrame{FLinearColor::Transparent,14.f,FLinearColor(FColor(92,187,146)),3.f};
TSharedRef<SWidget> PhotoLink(TSharedRef<SVerticalBox> Card,const FString& Id,const FString& Image,float Width,bool Here)
{
    auto Face=SNew(SOverlay);
    Face->AddSlot()[PlatePhoto(Image,Width,Here)];
    auto Highlight=SNew(SImage).Image(&HoverFrame).Visibility(EVisibility::Hidden);
    Highlight->SetRenderOpacity(0.f);
    if (!Here) Face->AddSlot().Padding(-2.f)[Highlight];
    Card->AddSlot().AutoHeight()[Face];
    return Lift(Tap(Card,[this,Id](){ Go(Id); }),false,Highlight,Face);
}
TSharedRef<SWidget> PlaceCard(const Json& Item,float W)
{
    const FString Id=Text(Item,TEXT("id")), Caption=Text(Item,TEXT("title"));
    const bool Here=Id==RoomCard;
    auto Card=SNew(SVerticalBox);
    auto Link=PhotoLink(Card,Id,Text(Item,TEXT("image")),W,Here);
    Card->AddSlot().AutoHeight().Padding(0,4,0,1)[LineText(Caption,14,18,Ink,true)];
    if (Here) Card->AddSlot().AutoHeight()[LineText(TEXT("现在在这里"),12,16,Pink,true)];
    return SNew(SBox).WidthOverride(W)[Link];
}
void ShowDrawer(bool Hide,bool Fold)
{
    auto& M=*Projection;
    M.Hidden=Hide; M.Folded=Fold;
    M.Fit=M.Tween=true;
    Dirty=true;
}
void AddFloors(SOverlay& Screen)
{
    auto& M=*Projection;
    if (!M.Points.IsValidIndex(M.Selected) || (VisitOpen && ViewExtent.X<1210)) return;
    if (M.Hidden)
    {
        FloorReveal.Key.Reset();
        Screen.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Top).Padding(0,84,24,0)
            [IconButton(TEXT("list"),TEXT("显示地点"),[this](){ ShowDrawer(false,false); },52)];
        return;
    }
    auto Box=SNew(SVerticalBox);
    auto Title=SNew(SHorizontalBox);
    const auto& Poi=M.Points[M.Selected];
    const auto Collapse=[this](){ ShowDrawer(false,!Projection->Folded); };
    auto RegionTitle=LineText(Poi.Title,26,44,Ink,true);
    RegionTitle->SetRenderTransform(FSlateRenderTransform(FVector2f(0,-2.f)));
    Title->AddSlot().FillWidth(1).VAlign(VAlign_Center)[Tap(RegionTitle,Collapse)];
    Title->AddSlot().AutoWidth().VAlign(VAlign_Center)
        [MarkButton(M.Folded ? ELineMark::Down : ELineMark::Up,M.Folded? TEXT("展开"):TEXT("收起"),Collapse)];
    Title->AddSlot().AutoWidth().VAlign(VAlign_Center)
        [MarkButton(ELineMark::Minus,TEXT("隐藏地点"),[this](){ ShowDrawer(true,false); })];
    Box->AddSlot().AutoHeight()[Title];
    if (!M.Folded)
    {
        const bool Indoor=B.MapId.StartsWith(TEXT("L_room_"));
        if (Indoor)
        {
            auto Exit=SNew(SHorizontalBox)
                +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(0,0,10,0)[Mark(ELineMark::Left,15,Ink,2.5f)]
                +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[LineText(TEXT("回到室外"),16,24,Ink,true)];
            Box->AddSlot().AutoHeight().Padding(0,14,0,2)
                [Tap(SNew(SBorder).BorderImage(&SoftGreen).Padding(FMargin(16,11)).HAlign(HAlign_Center)
                    [Exit],[this](){ LeaveLocation(); })];
        }
        auto Rows=SNew(SVerticalBox);
        const auto Previous=FloorScroll.Pin();
        const float Restore=Previous && LastFloor==M.Selected ? Previous->GetScrollOffset() : 0.f;
        const auto Scroller=SNew(SScrollBox).Style(&AtlasScrollStyle).ScrollBarVisibility(EVisibility::Collapsed)
            .AllowOverscroll(EAllowOverscroll::No).WheelScrollMultiplier(1.6f).AnimateWheelScrolling(true);
        LastFloor=M.Selected;
        FloorScroll=Scroller;
        Scroller->AddSlot().Padding(3,0,3,21)[Rows];
        Scroller->SetScrollOffset(Restore);
        Box->AddSlot().AutoHeight().Padding(-3,9,-3,0)
            [SNew(SBox).MaxDesiredHeight(ViewExtent.Y-191.f-(Indoor?62.f:0.f))[Scroller]];
        bool FirstSection=true;
        for (const auto& Section:Entries(Poi.Info,TEXT("sections")))
        {
            auto Details=Section->AsObject();
            Rows->AddSlot().AutoHeight().Padding(0,FirstSection ? 10:16,0,7)[LineText(Text(Details,TEXT("title")),14,22,MutedInk,true)];
            const int32 Columns=Text(Details,TEXT("id"))==TEXT("room") ? 3 : 2;
            FirstSection=false;
            const float Gap=Columns==3 ? 10.f : 12.f;
            const float W=(356.f-(Columns-1)*Gap)/Columns;
            TSharedPtr<SHorizontalBox> Line;
            int32 N=0;
            for (auto& V:Entries(Details,TEXT("cards")))
            {
                auto Item=V->AsObject();
                if (N%Columns==0)
                {
                    Line=SNew(SHorizontalBox);
                    Rows->AddSlot().AutoHeight().Padding(0,N ? Gap:0.f,0,0)[Line.ToSharedRef()];
                }
                Line->AddSlot().AutoWidth().VAlign(VAlign_Top).Padding(N%Columns ? Gap:0.f,0,0,0)[PlaceCard(Item,W)];
                ++N;
            }
        }
    }
    Screen.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Top).Padding(0,92,26,26)
        [FloorReveal.Show(SNew(SBox).WidthOverride(400)[PaperCard(Box,FMargin(22,20,22,M.Folded?20:0))],
            Poi.Key+(M.Folded?TEXT("/short"):TEXT("/full")),FVector2f(13,0))];
}
#include "nativeKanazawa.inl"
void DrawTravel(SOverlay& Root)
{
    auto Screen=PixelLayer(Root);
    Screen->AddSlot()[SNew(STravelAerial).Model(Projection)];
    auto HeadingLabel=Type(TEXT("想去哪里？"),30,SignInk,true,4);
    HeadingLabel->SetShadowOffset(FVector2D(0,2));
    HeadingLabel->SetShadowColorAndOpacity(FLinearColor(.015f,.043f,.036f,.25f));
    Screen->AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Top).Padding(22,19,0,0)[HeadingLabel];
    Screen->AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Top).Padding(0,25,26,0)
        [IconButton(TEXT("close"),TEXT("关闭   Esc"),[this](){ Open({}); },48)];
    AddFloors(*Screen);
    DrawAlbum(*Screen);
}
