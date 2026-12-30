// The in-world wardrobe stays beside the character. Only the selected row set
// is exposed to Slate, and the 2,432 pose rows are virtualized by SListView.
struct FCostumeRow
{
    FString Id, Title, Category, Index;
    int32 Favorite=INDEX_NONE;
};
using FCostumeItem=TSharedPtr<FCostumeRow>;
using SCostumeList=SListView<FCostumeItem>;
Json ClosetData;
FString DressedId, SelectionPage, GestureFilter=TEXT("popular");
TArray<FCostumeItem> AllMoves, VisibleChoices, Filters;
TWeakPtr<SCostumeList> OpenChoices;
TWeakPtr<SSearchBox> PoseField;
FSlateRoundedBoxBrush ClosetOn{FLinearColor(FColor(25,88,71)),10.f};
FSlateRoundedBoxBrush ClosetBox{FLinearColor(FColor(242,251,247)),12.f,FLinearColor(FColor(170,201,190)),1.f};
FSlateRoundedBoxBrush ClosetRow{FLinearColor(FColor(225,246,236)),9.f};
FSlateRoundedBoxBrush ClosetReset{FLinearColor::White,16.f,FLinearColor(FColor(238,204,204)),1.f};
FSearchBoxStyle PoseSearchStyle;
FTableRowStyle ClosetTableStyle=[]()
{
    FTableRowStyle Style;
    Style.SetEvenRowBackgroundBrush(FSlateNoResource()).SetOddRowBackgroundBrush(FSlateNoResource())
        .SetEvenRowBackgroundHoveredBrush(FSlateRoundedBoxBrush(FLinearColor(FColor(236,248,242)),8.f))
        .SetOddRowBackgroundHoveredBrush(FSlateRoundedBoxBrush(FLinearColor(FColor(236,248,242)),8.f));
    return Style;
}();
const FLinearColor Pine=FLinearColor(FColor(25,88,71));

static FCostumeItem CostumeItem(const FString& Id,const FString& Name,const FString& Kind=FString())
{
    auto Item=MakeShared<FCostumeRow>();
    Item->Id=Id;
    Item->Title=Name;
    Item->Category=Kind;
    return Item;
}
void LoadCloset()
{
    if (ClosetData) return;
    FString Source;
    if (!FFileHelper::LoadFileToString(Source,*(Files()/TEXT("NativeAtlas/looks.json"))) ||
        !FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(Source),ClosetData))
        ClosetData=MakeShared<FJsonObject>();
    TMap<FString,int32> Totals;
    for (const auto& Entry:Entries(ClosetData,TEXT("actions")))
    {
        auto D=Entry->AsObject();
        auto Item=CostumeItem(Text(D,TEXT("id")),Text(D,TEXT("name")),Text(D,TEXT("group")));
        Item->Index=Text(D,TEXT("term"))+TEXT(" ")+Item->Title+TEXT(" ")+Item->Category;
        Item->Favorite=int32(Value(D,TEXT("order"),-1));
        ++Totals.FindOrAdd(Item->Category);
        AllMoves.Add(Item);
    }
    Filters.Add(CostumeItem(TEXT("popular"),TEXT("常用动作")));
    Filters.Add(CostumeItem(TEXT("all"),Tr(TEXT("全部动作"))+TEXT(" · ")+FString::FromInt(AllMoves.Num())));
    for (const auto& Name:Entries(ClosetData,TEXT("categories")))
    {
        const auto Key=Name->AsString();
        Filters.Add(CostumeItem(Key,Key+TEXT(" · ")+FString::FromInt(Totals.FindRef(Key))));
    }
    PoseSearchStyle=SearchStyle;
    const auto Font=AtlasFont(13);
    auto Field=SearchStyle.TextBoxStyle;
    Field.SetFont(Font).SetPadding(FMargin(7,4)).SetForegroundColor(Pine).SetFocusedForegroundColor(Pine)
        .SetBackgroundImageNormal(ClosetBox).SetBackgroundImageHovered(ClosetBox)
        .SetBackgroundImageFocused(FSlateRoundedBoxBrush(FLinearColor::White,10.f,Pink,1.f));
    Field.TextStyle.SetColorAndOpacity(Pine);
    PoseSearchStyle.SetTextBoxStyle(Field).SetActiveFont(Font);
    PoseSearchStyle.ClearImage.TintColor=Pine;
    PoseSearchStyle.GlassImage.TintColor=Pine;
}
FString WardrobeOwner() const
{
    if (!B.ShowPeople || !B.Residents || B.Lens.IsValid() || !FWalkResidents::IsCampus(B.MapId)) return {};
    if (!B.Avatar.IsEmpty()) return B.Avatar;
    return !Near.IsEmpty()?Near:B.Residents->VisibleId();
}
TArray<FCostumeItem> FilterMovements() const
{
    TArray<FCostumeItem> Data;
    const FString Query=Search.TrimStartAndEnd();
    for (auto& Item:AllMoves)
    {
        const bool Use=Query.IsEmpty() ?
            (GestureFilter==TEXT("all") || (GestureFilter==TEXT("popular") && Item->Favorite>=0) ||
                Item->Category==GestureFilter) : Item->Index.Contains(Query);
        if (Use) Data.Add(Item);
    }
    if (GestureFilter==TEXT("popular") && Query.IsEmpty())
        Data.Sort([](const FCostumeItem& L,const FCostumeItem& R){return L->Favorite<R->Favorite;});
    if (Query.IsEmpty()) Data.Insert(CostumeItem(TEXT("idle"),TEXT("自然站立")),0);
    return Data;
}
TArray<FCostumeItem> ClosetItems(const FString& Kind)
{
    if (Kind==TEXT("动作分类")) return Filters;
    if (Kind==TEXT("姿势")) return FilterMovements();
    TArray<FCostumeItem> Data;
    if (!B.Residents) return Data;
    const Json *Names=nullptr,*Table=nullptr;
    if (Kind==TEXT("服装"))
    {
        if (ClosetData->TryGetObjectField(TEXT("attire"),Table))
            (*Table)->TryGetObjectField(DressedId,Names);
    }
    else ClosetData->TryGetObjectField(TEXT("expressions"),Names);
    for (const auto& Key:B.Residents->Choices(DressedId,Kind))
    {
        FString Caption,Category;
        if (Key==TEXT("auto")) Caption=TEXT("跟随表情");
        else if (Names)
        {
            if (Kind==TEXT("服装"))
            {
                const Json* Info=nullptr;
                if ((*Names)->TryGetObjectField(Key,Info))
                {
                    Caption=Text(*Info,TEXT("name"));
                    Category=Text(*Info,TEXT("group"));
                }
            }
            else (*Names)->TryGetStringField(Key,Caption);
        }
        Data.Add(CostumeItem(Key,Caption.IsEmpty()?Key:Caption,Category));
    }
    return Data;
}
void SetCostumeChoice(const FString& Kind,const FString& Key)
{
    if (Page!=TEXT("角色") || !B.Residents || DressedId.IsEmpty()) return;
    if (Kind==TEXT("动作分类"))
    {
        GestureFilter=Key;
        Search.Reset();
    }
    else B.Residents->Select(DressedId,Kind,Key);
    SelectionPage.Reset();
    OpenChoices.Reset();
    PoseField.Reset();
    FSlateApplication::Get().SetAllUserFocusToGameViewport();
    Dirty=true;
}
void StepGesture(int32 Delta)
{
    if (!B.Residents) return;
    const FString Current=B.Residents->CurrentValue(DressedId,TEXT("姿势"));
    auto Data=FilterMovements();
    if (Data.IsEmpty()) return;
    const int32 Index=Data.IndexOfByPredicate([&](const auto& Row){ return Row->Id==Current; });
    const int32 Next=Index==INDEX_NONE?(Delta<0?Data.Num()-1:0):(Data.Num()+Index+Delta)%Data.Num();
    SetCostumeChoice(TEXT("姿势"),Data[Next]->Id);
}
TSharedRef<SWidget> ClosetPick(const FString& Kind)
{
    const bool IsFilter=Kind==TEXT("动作分类"), OpenNow=SelectionPage==Kind;
    const auto Data=ClosetItems(Kind);
    const FString Current=IsFilter ? GestureFilter:B.Residents->CurrentValue(DressedId,Kind);
    auto FindCurrent=[&](const auto& Choice){return Choice->Id==Current;};
    const auto* Match=Data.FindByPredicate(FindCurrent);
    if (!Match && Kind==TEXT("姿势")) Match=AllMoves.FindByPredicate(FindCurrent);
    const FString Caption=Match?(*Match)->Title:Current==TEXT("idle") ? TEXT("自然站立"):Current;
    auto Stack=SNew(SVerticalBox);
    auto Choice=SNew(SHorizontalBox)
        +SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[LineText(Caption,14,26,Pine,true)]
        +SHorizontalBox::Slot().AutoWidth().Padding(5,0).VAlign(VAlign_Center)
            [Mark(OpenNow?ELineMark::Up:ELineMark::Down,11,Pine,2)];
    auto Header=Tap(SNew(SBorder).BorderImage(&ClosetBox).Padding(FMargin(10,7))[Choice],[this,Kind,OpenNow]()
    {
        SelectionPage=OpenNow?FString():Kind;
        Dirty=true;
    });
    Stack->AddSlot().AutoHeight().Padding(0,4)[Header];
    if (OpenNow)
    {
        VisibleChoices=Data;
        auto List=SNew(SCostumeList).ListItemsSource(&VisibleChoices)
            .SelectionMode(ESelectionMode::None).AllowOverscroll(EAllowOverscroll::No)
            .OnGenerateRow_Lambda([this,Kind,Current](FCostumeItem Item,const TSharedRef<STableViewBase>& Owner)
                ->TSharedRef<ITableRow>
            {
                auto LabelBox=SNew(SVerticalBox);
                LabelBox->AddSlot().AutoHeight()[LineText(Item->Title,13,25,Pine,true)];
                if (Kind==TEXT("服装") && !Item->Category.IsEmpty())
                    LabelBox->AddSlot().AutoHeight()[LineText(Tr(Item->Category)+TEXT(" · ")+Item->Id,11,16,Pine)];
                auto Control=Tap(SNew(SBorder).Padding(FMargin(8,3)).BorderImage(Current==Item->Id?&ClosetRow:FCoreStyle::Get().GetBrush("NoBrush"))
                    [LabelBox],[this,Kind,Id=Item->Id](){ SetCostumeChoice(Kind,Id); },Item->Title);
                return SNew(STableRow<FCostumeItem>,Owner).Style(&ClosetTableStyle).Padding(0)[Control];
            });
        OpenChoices=List;
        if (Match && Search.IsEmpty()) List->RequestScrollIntoView(*Match);
        const float H=FMath::Clamp(ViewExtent.Y-532.f,78.f,165.f);
        Stack->AddSlot().AutoHeight()[SNew(SBox).HeightOverride(H)[List]];
    }
    return Stack;
}
void ShowWardrobe(SOverlay& Screen)
{
    if (!B.Residents || DressedId.IsEmpty())
    {
        Screen.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(0,0,20,230)
            [PaperCard(Type(TEXT("请靠近校园人物"),14,Pine,true),FMargin(15),true)];
        return;
    }
    LoadCloset();
    auto Stack=SNew(SVerticalBox);
    auto Title=Type(B.Residents->NameOf(DressedId)+TEXT(" · ")+
        FString::FromInt(B.Residents->Choices(DressedId,TEXT("服装")).Num())+Tr(TEXT(" 套")),14,Pine,true);
    Stack->AddSlot().AutoHeight()[Title];
    auto Tabs=SNew(SHorizontalBox);
    for (const TCHAR* Key:{TEXT("服装"),TEXT("表情"),TEXT("姿势"),TEXT("复位")})
    {
        const FString Tab=Key;
        const bool Chosen=Group==Tab;
        auto Cap=SNew(SBorder).Padding(0).BorderImage(Chosen?&ClosetOn:&CoverPaper).HAlign(HAlign_Center)
            [LineText(Tab,Language==3?12:14,32,Chosen?FLinearColor::White:Pine,true)];
        Tabs->AddSlot().FillWidth(1).Padding(1,0)[Tap(Cap,[this,Tab]()
        {
            SelectionPage.Reset(); Search.Reset(); Group=Tab; Dirty=true;
        })];
    }
    Stack->AddSlot().AutoHeight().Padding(0,11,0,7)[Tabs];
    if (Group==TEXT("复位"))
    {
        const auto Reset=FLinearColor(FColor(153,60,57));
        Stack->AddSlot().AutoHeight().Padding(0,5)
            [SNew(STextBlock).Font(AtlasFont(14,true)).ColorAndOpacity(Pine).AutoWrapText(true)
                .Text(FText::FromString(Tr(TEXT("恢复所有角色的默认服装、表情和姿势。"))))];
        Stack->AddSlot().AutoHeight().Padding(0,4)[Tap(SNew(SBorder).Padding(FMargin(9,3)).BorderImage(&ClosetReset)
            .HAlign(HAlign_Center)[LineText(TEXT("全部角色复位"),14,32,Reset,true)],[this]()
            {
                if (B.Residents) B.Residents->ResetAll();
                Group=TEXT("服装"); Search.Reset(); GestureFilter=TEXT("popular"); Dirty=true;
            })];
    }
    else
    {
        if (Group==TEXT("姿势"))
        {
            Stack->AddSlot().AutoHeight()[ClosetPick(TEXT("动作分类"))];
            auto Field=SNew(SSearchBox).Style(&PoseSearchStyle)
                .InitialText(FText::FromString(Search)).HintText(FText::FromString(Tr(TEXT("编号或关键词，如 06080"))))
                .SelectAllTextWhenFocused(false).DelayChangeNotificationsWhileTyping(false)
                .OnTextChanged_Lambda([this](const FText& Input)
                {
                    if (Page!=TEXT("角色") || Group!=TEXT("姿势") || Search==Input.ToString()) return;
                    Search=Input.ToString();
                    if (SelectionPage!=TEXT("姿势"))
                    {
                        SelectionPage=TEXT("姿势");
                        Dirty=true;
                        FocusPose=true;
                    }
                    else if (auto List=OpenChoices.Pin())
                    {
                        VisibleChoices=FilterMovements();
                        List->RequestListRefresh();
                        List->ScrollToTop();
                    }
                })
                .OnTextCommitted_Lambda([this](const FText&,ETextCommit::Type Why)
                {
                    if (Why!=ETextCommit::OnEnter || Page!=TEXT("角色") || Group!=TEXT("姿势")) return;
                    auto Data=FilterMovements();
                    if (!Data.IsEmpty()) SetCostumeChoice(TEXT("姿势"),Data[0]->Id);
                });
            PoseField=Field;
            Stack->AddSlot().AutoHeight().Padding(0,4)[SNew(SBox).HeightOverride(34)[Field]];
        }
        Stack->AddSlot().AutoHeight()[ClosetPick(Group)];
        if (Group==TEXT("表情"))
        {
            Stack->AddSlot().AutoHeight().Padding(0,5,0,1)[Type(TEXT("嘴型"),13,Pine,true)];
            Stack->AddSlot().AutoHeight()[ClosetPick(TEXT("嘴型"))];
        }
        if (Group==TEXT("姿势"))
        {
            auto Buttons=SNew(SHorizontalBox);
            for (int Delta:{-1,1})
                Buttons->AddSlot().FillWidth(1).Padding(2,5)[Tap(SNew(SBorder).Padding(1)
                    .BorderImage(&ClosetRow).HAlign(HAlign_Center)
                    [LineText(Delta<0?TEXT("上一个"):TEXT("下一个"),14,33,Pine,true)],[this,Delta](){ StepGesture(Delta); })];
            Stack->AddSlot().AutoHeight()[Buttons];
        }
    }
    Screen.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(0,0,20,229)
        [SNew(SBox).WidthOverride(Language==3?315:260)[PaperCard(Stack,FMargin(16),true)]];
    if (FocusPose)
    {
        FocusPose=false;
        if (auto Focus=PoseField.Pin()) FSlateApplication::Get().SetKeyboardFocus(Focus,EFocusCause::SetDirectly);
    }
}
bool FocusPose=false;
