// Native, searchable Kanazawa album. Photos are thumbnails only. Every visit uses the real UE route.
FSlateRoundedBoxBrush BadgeLine{FLinearColor::Transparent,22.f,FLinearColor(FColor(243,138,176)),2.f};
FSlateRoundedBoxBrush BadgeCamera{FLinearColor::Transparent,3.f,FLinearColor(FColor(24,91,72)),1.4f};
FSlateRoundedBoxBrush BadgeLens{FLinearColor::Transparent,5.f,FLinearColor(FColor(24,91,72)),1.3f};
FSlateRoundedBoxBrush EpisodeTag{FLinearColor(FColor(23,56,50,181)),6.f};
FSlateRoundedBoxBrush BadgeTop{FLinearColor(FColor(24,91,72)),1.f};
TWeakPtr<STextBlock> PlaceCount;
FSearchBoxStyle AlbumSearch;
bool AlbumStyled=false;
struct FVisitCard
{
    FString Id,Title,Caption,Image;
    Json Location;
    int32 Sort=0;
    FString Episode=FString();
};
void OpenVisit(bool Show)
{
    Group.Reset();
    VisitOpen=Show;
    TravelEditing=false;
    PendingTravel.Reset();
    if (!Show)
    {
        TravelInput.Reset();
        Search.Reset();
        Topic.Reset();
        AlbumReturn=0.f;
    }
    Dirty=true;
}
bool TravelBack()
{
    if (Page!=TEXT("地图") || !VisitOpen) return false;
    if (!Group.IsEmpty())
    {
        Group.Reset();
        Dirty=true;
        return true;
    }
    if (!Search.IsEmpty() || TravelEditing)
    {
        Search.Reset();
        if (auto Field=TravelInput.Pin()) Field->SetText(FText::GetEmpty());
        RefreshVisits();
        FSlateApplication::Get().SetAllUserFocusToGameViewport();
        TravelEditing=false;
        return true;
    }
    OpenVisit(false);
    return true;
}
TSharedRef<SWidget> PhotoBadge(const Json& Location)
{
    auto Camera=SNew(SOverlay);
    Camera->AddSlot().VAlign(VAlign_Top).HAlign(HAlign_Center)
        [SNew(SBox).WidthOverride(6).HeightOverride(3)[SNew(SImage).Image(&BadgeTop)]];
    Camera->AddSlot().Padding(0,2,0,0)[SNew(SImage).Image(&BadgeCamera)];
    Camera->AddSlot().Padding(0,2,0,0).VAlign(VAlign_Center).HAlign(HAlign_Center)
        [SNew(SBox).WidthOverride(6).HeightOverride(6)[SNew(SImage).Image(&BadgeLens)]];
    const int32 Count=Entries(Location,TEXT("shots")).Num();
    auto Content=SNew(SHorizontalBox)
        +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(0,0,6,0)
            [SNew(SBox).WidthOverride(16).HeightOverride(14)[Camera]]
        +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)
            [LineText(FString::FromInt(Count),13,19,StickerInk,true)];
    return Tap(SNew(SBorder).BorderImage(&PillBack).Padding(FMargin(8,5)).BorderBackgroundColor(FLinearColor(1,1,1,.94f))[Content],
        [this,Key=Text(Location,TEXT("id"))]()
        {
            if (auto List=CityScroll.Pin()) AlbumReturn=List->GetScrollOffset();
            Group=Key;
            TravelEditing=false;
            Dirty=true;
        },TEXT("查看拍照机位"),true);
}
// Keep the city gallery's pink frame separate from the raised green campus tiles.
FSlateRoundedBoxBrush AlbumFocus{FLinearColor::Transparent,16.f,FLinearColor(FColor(241,125,168)),3.f};
FSlateRoundedBoxBrush ChipFocus{FLinearColor::Transparent,22.f,FLinearColor(FColor(82,190,155)),2.f};
bool NarrowAlbum() const { return ViewExtent.X <= 1050.f; }
float AlbumWidth() const
{
    return NarrowAlbum() ? FMath::Min(634.f,.65f*ViewExtent.X) : FMath::Min(736.f,.64f*ViewExtent.X);
}
float AlbumGap() const { return NarrowAlbum() ? 13.f : 18.f; }
TSharedRef<SWidget> AlbumCard(const FVisitCard& Item)
{
    const bool Small=NarrowAlbum();
    const float Width=(AlbumWidth()-(Small ? 32.f : 48.f)-2.f*AlbumGap())/3.f;
    const bool At=Item.Location ? B.Landing.StartsWith(TEXT("@")+Text(Item.Location,TEXT("id"))+TEXT("/")) : B.Landing==Item.Id;
    auto Tile=SNew(SVerticalBox);
    auto Face=SNew(SOverlay);
    Face->AddSlot().Padding(0,1)[Thumbnail(Item.Image,false)];
    auto Border=SNew(SImage).Image(&AlbumFocus).Visibility(At ? EVisibility::HitTestInvisible : EVisibility::Hidden);
    Border->SetRenderOpacity(At?1.f:0.f);
    Face->AddSlot().Padding(-3,-2)[Border];
    Tile->AddSlot().AutoHeight()[SNew(SBox).WidthOverride(Width).HeightOverride(Width*9.f/16.f)[Face]];
    auto Label=Type(Item.Title,Small?14:16,At ? AccentTone : Ink,true);
    Tile->AddSlot().AutoHeight().Padding(2,5,0,0)
        [SNew(SBox).HeightOverride(Small?20:22).VAlign(VAlign_Center)[Label]];
    if (!Item.Caption.IsEmpty())
        Tile->AddSlot().AutoHeight().Padding(2,0,0,0)
            [LineText(At && Item.Location ? TEXT("正在这里") : Item.Caption,Small?11:12,Small?16:18,MutedInk)];
    auto Link=Tap(Tile,[this,Id=Item.Id](){ Go(Id); });
    if (!At) Lift(Link,false,Border,nullptr,Label);
    auto Frame=SNew(SOverlay);
    Frame->AddSlot()[Link];
    if (Item.Location && !Entries(Item.Location,TEXT("shots")).IsEmpty())
        Frame->AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Top).Padding(0,5,5,0)[PhotoBadge(Item.Location)];
    if (!Item.Episode.IsEmpty())
        Frame->AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Top).Padding(7,8,0,0)
            [SNew(SBorder).Visibility(EVisibility::HitTestInvisible).BorderImage(&EpisodeTag).Padding(FMargin(6,3))
                [Type(Item.Episode,12,FLinearColor::White,true)]];
    return SNew(SBox).WidthOverride(Width)[Frame];
}
void RefreshVisits(bool ToStart=true)
{
    auto Grid=TravelMatches.Pin();
    if (!Grid) return;
    Grid->ClearChildren();
    TravelEnter.Reset();
    if (ToStart)
    {
        if (auto Scroller=CityScroll.Pin()) Scroller->ScrollToStart();
        AlbumReturn=0.f;
    }
    TArray<FVisitCard> Cards;
    const FString Query=TravelTerm(Search);
    FString Exact;
    int32 ExactCount=0;
    auto Match=[&](const FString& Alias,const FString& Parent=FString())
    {
        const auto Test=TravelTerm(Alias);
        if (Query.IsEmpty() || Test.Contains(Query)) return true;
        if (!Parent.IsEmpty())
        {
            TArray<FString> Names;
            TravelTerm(Parent).ParseIntoArray(Names,TEXT("|"));
            for (const auto& Name:Names)
                if (Query.StartsWith(Name) && Test.Contains(Query.RightChop(Name.Len()))) return true;
        }
        return false;
    };
    for (const auto& Local:Entries(Atlas,TEXT("city")))
    {
        const auto City=Local->AsObject();
        const FString Id=Text(City,TEXT("id")), Name=Text(City,TEXT("title"));
        const FString Key=Text(City,TEXT("route")), Image=Text(City,TEXT("image"));
        if (!Group.IsEmpty())
        {
            if (Id!=Group) continue;
            for (const auto& Shot:Entries(City,TEXT("shots")))
            {
                auto Obj=Shot->AsObject();
                Cards.Add({Text(Obj,TEXT("id")),Text(Obj,TEXT("title")),{},Text(Obj,TEXT("image")),nullptr,0});
            }
            Cards.Add({Key,TEXT("默认位置"),{},Image,nullptr,0});
            break;
        }
        FString Prefix;
        int32 Order=0;
        if (!Topic.IsEmpty())
        {
            Order=INDEX_NONE;
            for (const auto& Meta:Entries(City,TEXT("meta")))
            {
                const auto Part=Meta->AsObject();
                if (Text(Part,TEXT("id"))!=Topic) continue;
                Order=int32(Value(Part,TEXT("order")));
                const FString Ep=Text(Part,TEXT("ep"));
                if (!Ep.IsEmpty()) Prefix=TEXT("#")+Ep;
                break;
            }
            if (Order==INDEX_NONE) continue;
        }
        const FString Terms=Text(City,TEXT("terms"))+TEXT("|")+Id;
        if (Match(Terms))
        {
            Cards.Add({Key,Name,Tr(Text(City,TEXT("info"))),Image,City,Order,Prefix});
            if (!Query.IsEmpty() && (TEXT("|")+TravelTerm(Terms)+TEXT("|")).Contains(TEXT("|")+Query+TEXT("|")))
            {
                Exact=Key;
                ++ExactCount;
            }
            continue;
        }
        for (const auto& Shot:Entries(City,TEXT("shots")))
        {
            auto Obj=Shot->AsObject();
            if (Match(Text(Obj,TEXT("terms"))+TEXT("|")+Text(Obj,TEXT("id")),Terms))
                Cards.Add({Text(Obj,TEXT("id")),Text(Obj,TEXT("title")),Name,Text(Obj,TEXT("image")),nullptr,Order});
        }
    }
    if (Topic.IsEmpty() && !Query.IsEmpty() && Group.IsEmpty())
    {
        for (const auto& Pin:Projection->Points)
            for (auto& Sec:Entries(Pin.Info,TEXT("sections")))
                for (auto& Entry:Entries(Sec->AsObject(),TEXT("cards")))
                {
                    auto Obj=Entry->AsObject();
                    if (Match(Text(Obj,TEXT("title"))+TEXT("|")+Text(Obj,TEXT("id")),Pin.Title))
                        Cards.Add({Text(Obj,TEXT("id")),Text(Obj,TEXT("title")),Pin.Title,Text(Obj,TEXT("image")),nullptr,0});
                }
    }
    if (!Topic.IsEmpty()) Cards.StableSort([](const FVisitCard& A,const FVisitCard& Other){return A.Sort<Other.Sort;});
    if (!Query.IsEmpty() && Group.IsEmpty())
        TravelEnter=Cards.Num()==1 ? Cards[0].Id : (ExactCount==1 ? Exact : FString());
    if (auto Count=PlaceCount.Pin())
        Count->SetText(FText::FromString(FString::FromInt(Cards.Num())+Tr(TEXT("处"))));
    TSharedPtr<SHorizontalBox> Line;
    for (int32 I=0; I<Cards.Num(); ++I)
    {
        if (!(I%3))
        {
            Line=SNew(SHorizontalBox);
            const float RowGap=Group.IsEmpty() ? (NarrowAlbum()?15.f:19.f) : 13.f;
            Grid->AddSlot().AutoHeight().Padding(0,I ? RowGap:0.f,0,0)[Line.ToSharedRef()];
        }
        Line->AddSlot().AutoWidth().VAlign(VAlign_Top).Padding(I%3 ? AlbumGap():0.f,0,0,0)[AlbumCard(Cards[I])];
    }
    if (Cards.IsEmpty())
    {
        Grid->AddSlot().AutoHeight().HAlign(HAlign_Center).Padding(0,30,0,12)[Type(TEXT("没找到这个地点"),15,MutedInk)];
        Grid->AddSlot().AutoHeight().HAlign(HAlign_Center)[Tap(Type(TEXT("清空搜索"),14,AccentTone,true),[this]()
        {
            if (auto Field=TravelInput.Pin())
            {
                Field->SetText(FText::GetEmpty());
                FSlateApplication::Get().SetKeyboardFocus(Field,EFocusCause::SetDirectly);
            }
        })];
    }
}
TSharedRef<SWidget> VisitSearch()
{
    if (!AlbumStyled)
    {
        AlbumSearch=SearchStyle;
        auto Style=SearchStyle.TextBoxStyle;
        const auto Font=AtlasFont(14);
        Style.SetBackgroundImageNormal(FSlateRoundedBoxBrush(SecondaryTone,24.f))
            .SetBackgroundImageHovered(FSlateRoundedBoxBrush(FMath::Lerp(SecondaryTone,Mint,.08f),24.f))
            .SetBackgroundImageFocused(FSlateRoundedBoxBrush(PaperTone,24.f,Pink,1.5f))
            .SetPadding(FMargin(8,2)).SetFont(Font);
        AlbumSearch.SetTextBoxStyle(Style).SetActiveFont(Font).SetImagePadding(FMargin(4,0));
        AlbumStyled=true;
    }
    auto Field=SNew(SSearchBox).Style(&AlbumSearch)
        .HintText(FText::FromString(Tr(TEXT("搜地点或店名")))).InitialText(FText::FromString(Search))
        .SelectAllTextWhenFocused(false).DelayChangeNotificationsWhileTyping(false)
        .OnKeyDownHandler_Lambda([](const FGeometry&,const FKeyEvent& Event)
        {
            return Event.GetKey()==EKeys::Escape ? FReply::Handled() : FReply::Unhandled();
        })
        .OnTextChanged_Lambda([this](const FText& NewValue)
        {
            if (Page!=TEXT("地图") || !VisitOpen || !Group.IsEmpty() || NewValue.ToString()==Search) return;
            Search=NewValue.ToString();
            RefreshVisits();
        })
        .OnTextCommitted_Lambda([this](const FText&,ETextCommit::Type How)
        {
            if (How==ETextCommit::OnEnter && Page==TEXT("地图") && Group.IsEmpty())
                PendingTravel=TravelEnter;
        });
    TravelInput=Field;
    if (TravelEditing) FSlateApplication::Get().SetKeyboardFocus(Field,EFocusCause::SetDirectly);
    return SNew(SBox).WidthOverride(NarrowAlbum()?165:202).HeightOverride(34)[Field];
}
TSharedRef<SWidget> SeasonTabs()
{
    const bool Compact=NarrowAlbum();
    auto Tabs=SNew(SHorizontalBox);
    const TCHAR* Keys[]={TEXT(""),TEXT("103"),TEXT("104"),TEXT("105"),TEXT("story")};
    const TCHAR* Titles[]={TEXT("全部"),TEXT("103期"),TEXT("104期"),TEXT("105期"),TEXT("活动记录")};
    for (int32 I=0;I<5;++I)
    {
        const bool On=Topic==Keys[I];
        auto Tab=SNew(SBorder).BorderImage(&PillBack).Padding(FMargin(Compact?10:15,0))
            .BorderBackgroundColor(On ? FLinearColor(FColor(39,130,104)) : SecondaryTone)
            [LineText(Titles[I],Compact?13:14,Compact?30:33,On ? FLinearColor::White : MutedInk,true)];
        auto Focus=SNew(SImage).Image(&ChipFocus).Visibility(EVisibility::Hidden);
        auto ButtonFace=SNew(SOverlay)+SOverlay::Slot()[Tab]+SOverlay::Slot()[Focus];
        auto Pick=Tap(ButtonFace,[this,Key=FString(Keys[I])]()
        {
            Search.Reset();
            Topic=Key;
            AlbumReturn=0.f;
            CityScroll.Reset();
            TravelEditing=false;
            Dirty=true;
        });
        Pick->SetOnHovered(FSimpleDelegate::CreateLambda([Focus](){ Focus->SetVisibility(EVisibility::HitTestInvisible); }));
        Pick->SetOnUnhovered(FSimpleDelegate::CreateLambda([Focus](){ Focus->SetVisibility(EVisibility::Hidden); }));
        Tabs->AddSlot().AutoWidth().Padding(0,0,Compact?4:6,0)[Pick];
    }
    return Tabs;
}
void DrawAlbum(SOverlay& Screen)
{
    FString CoverPhoto=TEXT("kanazawa_kenrokuen"), CoverLabel=TEXT("校外");
    if (OnVisit())
        for (const auto& ValuePtr:Entries(Atlas,TEXT("city")))
        {
            const auto Site=ValuePtr->AsObject();
            if (B.Landing.StartsWith(TEXT("@")+Text(Site,TEXT("id"))+TEXT("/")))
            {
                CoverPhoto=Text(Site,TEXT("image"));
                CoverLabel=Text(Site,TEXT("title"));
                break;
            }
        }
    auto Cover=SNew(SHorizontalBox);
    Cover->AddSlot().AutoWidth()[PlatePhoto(CoverPhoto,88,false,true)];
    Cover->AddSlot().FillWidth(1).Padding(12,0,4,2).VAlign(VAlign_Center)
        [SNew(SVerticalBox)
            +SVerticalBox::Slot().AutoHeight()[LineText(CoverLabel,13,18,FLinearColor(FColor(81,134,114)),true)]
            +SVerticalBox::Slot().AutoHeight()[LineText(TEXT("漫步金泽"),19,24,StickerInk,true)]];
    Cover->AddSlot().AutoWidth().VAlign(VAlign_Center).Padding(0,0,9,0)
        [Mark(VisitOpen ? ELineMark::Up : ELineMark::Right,16,Pink,2.6f)];
    auto Plate=SNew(SOverlay);
    Plate->AddSlot()[PaperCard(Cover,FMargin(9),true)];
    auto HoverLine=SNew(SImage).Image(&BadgeLine).Visibility(EVisibility::Hidden);
    Plate->AddSlot()[HoverLine];
    auto Launch=Lift(Tap(Plate,[this](){ OpenVisit(!VisitOpen); }),false,HoverLine,Plate);
    Screen.AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Bottom).Padding(26,0,0,26)
        [SNew(SBox).WidthOverride(Language>=2 ? 266:235).HeightOverride(81)[Launch]];
    PlaceCount.Reset();
    if (!VisitOpen) { AlbumReveal.Key.Reset(); return; }
    auto Head=SNew(SHorizontalBox);
    auto Column=SNew(SVerticalBox);
    Column->AddSlot().AutoHeight()[Head];
    if (Group.IsEmpty())
    {
        Head->AddSlot().AutoWidth().VAlign(VAlign_Center).Padding(-3,0,3,0)
            [SNew(SBox).WidthOverride(30).HeightOverride(30)[SNew(SImage).Image(Icon(TEXT("pin")))]];
        Head->AddSlot().AutoWidth().VAlign(VAlign_Center)[Type(TEXT("漫步金泽"),22,Ink,true)];
        auto Count=Type(TEXT(""),13,MutedInk,true);
        PlaceCount=Count;
        Head->AddSlot().FillWidth(1).Padding(8,0,0,0).VAlign(VAlign_Center)[Count];
        Head->AddSlot().AutoWidth().Padding(0,0,12,0).VAlign(VAlign_Center)[VisitSearch()];
        auto Nav=SNew(SHorizontalBox);
        Nav->AddSlot().FillWidth(1)[SeasonTabs()];
        if (OnVisit())
        {
            auto Return=SNew(SHorizontalBox)
                +SHorizontalBox::Slot().AutoWidth().Padding(0,0,7,0).VAlign(VAlign_Center)[Mark(ELineMark::Left,12,AccentTone,2)]
                +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[LineText(TEXT("返回校园"),14,33,AccentTone,true)];
            Nav->AddSlot().AutoWidth()[Tap(SNew(SBorder).BorderImage(&PillBack).Padding(FMargin(14,0))
                .BorderBackgroundColor(B.TimeOfDay==2?FLinearColor(FColor(90,51,80)):FLinearColor(FColor(251,213,226)))
                [Return],[this](){ LeaveLocation(); })];
        }
        Column->AddSlot().AutoHeight().Padding(0,12,0,11)[Nav];
    }
    else
    {
        Head->AddSlot().AutoWidth().VAlign(VAlign_Center).Padding(0,0,8,0)
            [Tap(SNew(SBorder).BorderImage(&PillBack).Padding(FMargin(9))
                .BorderBackgroundColor(SecondaryTone)[Mark(ELineMark::Left,16,Ink,2.4f)],
                [this](){ TravelBack(); },TEXT("返回地点列表"),true)];
        for (const auto& V:Entries(Atlas,TEXT("city")))
        {
            const auto City=V->AsObject();
            if (Text(City,TEXT("id"))!=Group) continue;
            Head->AddSlot().AutoWidth().VAlign(VAlign_Center)[Type(Text(City,TEXT("title")),22,Ink,true)];
            Head->AddSlot().FillWidth(1).VAlign(VAlign_Center).Padding(7,0,0,0)
                [Type(FString::FromInt(Entries(City,TEXT("shots")).Num())+Tr(TEXT("个机位")),13,MutedInk,true)];
            Column->AddSlot().AutoHeight().Padding(0,11,0,11)
                [LineText(Tr(TEXT("拍照机位"))+TEXT(" · ")+Tr(Text(City,TEXT("info"))),13,20,MutedInk)];
            break;
        }
    }
    Head->AddSlot().AutoWidth().VAlign(VAlign_Center)
        [Tap(SNew(SBox).WidthOverride(32).HeightOverride(34).VAlign(VAlign_Center).HAlign(HAlign_Center)
            [Mark(ELineMark::Cross,16,Ink,2.f)],[this](){ OpenVisit(false); },TEXT("关闭相册"),true)];
    auto Grid=SNew(SVerticalBox);
    auto List=SNew(SScrollBox).Style(&AtlasScrollStyle).ScrollBarVisibility(EVisibility::Collapsed)
        .AllowOverscroll(EAllowOverscroll::No).WheelScrollMultiplier(1.8f).AnimateWheelScrolling(true);
    List->AddSlot().Padding(3,3,3,16)[Grid];
    Column->AddSlot().FillHeight(1).Padding(-2,0,-2,0)[List];
    Screen.AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Bottom).Padding(26,0,0,120)
        [AlbumReveal.Show(SNew(SBox).WidthOverride(AlbumWidth()).HeightOverride(FMath::Min(660.f,ViewExtent.Y-202.f))
            [PaperCard(Column,NarrowAlbum() ? FMargin(15,13,15,10) : FMargin(20,18,20,13))],Topic+TEXT("/")+Group,
                Group.IsEmpty() ? FVector2f(0,12) : FVector2f(10,0))];
    TravelMatches=Grid;
    CityScroll=List;
    RefreshVisits(false);
    if (Group.IsEmpty()) List->SetScrollOffset(AlbumReturn);
}
