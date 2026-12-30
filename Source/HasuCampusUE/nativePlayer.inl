bool PlaylistShown=false;
FSlateRoundedBoxBrush SongBox{FLinearColor(FColor(241,247,243)),12.f,FLinearColor(FColor(221,235,225)),1.4f};
FSlateRoundedBoxBrush PlayLime{FLinearColor(FColor(205,225,89))};
void MusicWindow(SOverlay& Screen)
{
    Body=SNew(SVerticalBox);
    const auto Song=Tracks.IsValidIndex(Track)?Tracks[Track]->AsObject():Json();
    const auto Timer=Type(TEXT("0:00"),12,MutedInk,true);
    const auto Progress=SNew(SProgressBar).Style(&ProgressStyle).Percent(0.f).FillColorAndOpacity(Mint);
    MusicTimer=Timer;
    MusicProgress=Progress;
    UpdateMusicProgress();
    const FString Tag=FString::Printf(TEXT("%s · %d / %d"),*Text(Song,TEXT("group")),Track+1,Tracks.Num());
    Body->AddSlot().AutoHeight()
        [SNew(SHorizontalBox)
            +SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[Type(TEXT("音乐"),19,Ink,true)]
            +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[Type(Tag,12,MutedInk,true)]
            +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(10,0,0,0)[Timer]];
    auto SelectSong=SNew(SHorizontalBox)
        +SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[LineText(Text(Song,TEXT("title")),14,39,Ink,true)]
        +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)
            [Mark(PlaylistShown?ELineMark::Up:ELineMark::Down,10,Ink,2.f)];
    Body->AddSlot().AutoHeight().Padding(0,10,0,0)
        [Tap(SNew(SBorder).BorderImage(&SongBox).Padding(FMargin(12,0,7,0))[SelectSong],
            [this](){PlaylistShown=!PlaylistShown;Dirty=true;})];
    if (PlaylistShown)
    {
        auto List=SNew(SScrollBox).AllowOverscroll(EAllowOverscroll::No).AnimateWheelScrolling(true);
        FString Section;
        for (int32 I=0; I<Tracks.Num(); ++I)
        {
            const auto Entry=Tracks[I]->AsObject();
            const FString Category=Text(Entry,TEXT("group"));
            if (Category!=Section)
            {
                Section=Category;
                List->AddSlot().Padding(8,9,4,6)[Type(Section,12,Mint,true)];
            }
            const FString Title=FString::Printf(TEXT("%02d    %s"),I+1,*Text(Entry,TEXT("title")));
            auto Item=Tap(SNew(SBorder).BorderImage(I==Track ? &SoftGreen : &AlbumPaper).Padding(FMargin(9,7))
                [SNew(STextBlock).Text(FText::FromString(Title)).AutoWrapText(true)
                    .ColorAndOpacity(I==Track?Mint:Ink).Font(AtlasFont(13,true))],
                [this,I](){ MusicBag.Reset(); PlaylistShown=false; PlayMusic(I); });
            List->AddSlot().Padding(2)[Item];
            if (I==Track) List->ScrollDescendantIntoView(Item,false,EDescendantScrollDestination::Center);
        }
        Body->AddSlot().AutoHeight().Padding(0,7)
            [SNew(SBox).HeightOverride(FMath::Clamp(ViewExtent.Y-500.f,126.f,275.f))[List]];
    }
    auto Transport=SNew(SHorizontalBox);
    int32 Position=0;
    auto Control=[&](const TCHAR* Caption,TFunction<void()> Act,bool Lime=false)
    {
        auto Key=SNew(SBorder).BorderImage(Lime ? &PlayLime:&PillBack)
            .BorderBackgroundColor(Lime?FLinearColor::White:SecondaryTone)
            .HAlign(HAlign_Center).Padding(0)
            [LineText(Caption,Language==2?12:13,35,Lime?StickerInk:Ink,true)];
        Transport->AddSlot().FillWidth(1).Padding(Position++?5:0,0,0,0)[Lift(Tap(Key,MoveTemp(Act)))];
    };
    Control(TEXT("上一首"),[this](){PreviousMusic();});
    Control(MusicEnabled ? TEXT("暂停"):TEXT("播放"),[this](){ToggleMusic();},true);
    Control(TEXT("下一首"),[this](){NextMusic();});
    static const TCHAR* Modes[]={TEXT("随机"),TEXT("顺序"),TEXT("单曲")};
    Control(Modes[int32(MusicOrder)],[this]()
    {
        MusicOrder=EMusicOrder((int32(MusicOrder)+1)%3);
        MusicBag.Reset();
        if (Audio.IsValid()) Audio->SetLooping(MusicOrder==EMusicOrder::Repeat);
        SaveMusic();
        Dirty=true;
    });
    Body->AddSlot().AutoHeight().Padding(0,10,0,11)[Transport];
    Body->AddSlot().AutoHeight().Padding(0,0,0,4)[SNew(SBox).HeightOverride(3)[Progress]];
    if (MusicFailed)
        Body->AddSlot().AutoHeight()[Type(TEXT("读取失败，请切换曲目"),13,Pink,true)];
    auto Volume=[this](const TCHAR* Caption,int32* Level)
    {
        const auto Number=Type(FString::FromInt(*Level),14,MutedInk,true);
        Number->SetJustification(ETextJustify::Right);
        auto Slider=GreenSlider(0,100,1,[Level](){ return float(*Level); },
            [this,Level,Number](float Amount)
            {
                *Level=FMath::Clamp(FMath::RoundToInt(Amount),0,100);
                Number->SetText(FText::FromString(FString::FromInt(*Level)));
                if (Level==&MusicVolume && Speaker.IsValid()) Speaker->SetVolumeMultiplier(*Level*.01f);
            },[this](){ SaveMusic(); });
        Body->AddSlot().AutoHeight()[SNew(SBox).HeightOverride(31)
            [SNew(SHorizontalBox)
                +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)
                    [SNew(SBox).WidthOverride(68)[Type(Caption,13,MutedInk,true)]]
                +SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[Slider]
                +SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(SBox).WidthOverride(35)[Number]]]];
    };
    Volume(TEXT("音乐"),&MusicVolume);
    Volume(TEXT("环境声"),&FieldVolume);
    Volume(TEXT("脚步"),&StepVolume);
    Volume(TEXT("跑步换气"),&AirVolume);
    Screen.AddSlot().HAlign(HAlign_Left).VAlign(VAlign_Top).Padding(Plan && !Plan->Cells?278:130,166,0,16)
        [SNew(SBox).WidthOverride(324)[PaperCard(Body.ToSharedRef(),FMargin(18,15,18,12))]];
}
