// FWalkPanel. Shared, locally packaged art for the atlas, viewfinder and small HUD.
using AtlasArray = TArray<TSharedPtr<FJsonValue>>;
Json Atlas;
TSharedPtr<const FCompositeFont> RegularFace, TitleFace;
TSharedPtr<FCampusProjection> Projection = MakeShared<FCampusProjection>();
FSlateRoundedBoxBrush CardBack{FLinearColor(FColor(232,243,235)),12.f};
FSlateRoundedBoxBrush PinkFrame{FLinearColor::Transparent,14.f,FLinearColor(FColor(255,107,160)),3.f};
FSlateRoundedBoxBrush PillBack{FLinearColor::White};
FSlateRoundedBoxBrush CoverPaper{FLinearColor(FColor(255,254,250)),22.f,FLinearColor::White,2.f};
FSlateRoundedBoxBrush AlbumPaper{FLinearColor::White,22.f};
FSlateRoundedBoxBrush IconLine{FLinearColor::White,2.f};
FSlateRoundedBoxBrush AlbumShadow{FLinearColor(.004f,.027f,.015f,.12f),22.f};
FButtonStyle ClearButton;
FLinearColor Pink = FLinearColor(FColor(255,107,160)), MutedInk = FLinearColor(FColor(82,117,103));
FVector2f ViewExtent=FVector2f(1600,900);
float ViewDpi=1.f;
double LastPhotoVisit=0.;

static const AtlasArray& Entries(const Json& Obj,const TCHAR* Key)
{
    const AtlasArray* List = nullptr;
    static const AtlasArray Empty;
    return Obj && Obj->TryGetArrayField(Key,List) && List ? *List : Empty;
}
int32 Language=0;
TMap<FString,FString> Glossary;
FString Tr(const FString& Source) const
{
    if (Language==0) return Source;
    if (auto* Term=Glossary.Find(Source)) return *Term;
    return Source;
}
void ApplyLanguage(int32 Id,bool Persist=true)
{
    Language=FMath::Clamp(Id,0,3);
    Glossary.Reset();
    const Json* Phrases=nullptr;
    if (Language && Atlas && Atlas->TryGetObjectField(TEXT("phrases"),Phrases))
        for (auto& Pair:(*Phrases)->Values)
        {
            const auto& Words=Pair.Value->AsArray();
            if (Words.IsValidIndex(Language-1)) Glossary.Add(FString(*Pair.Key),Words[Language-1]->AsString());
        }
    for (auto& P:Projection->Points)
        P.Title=Tr(Text(P.Info,TEXT("title")));
    if (Persist)
    {
        GConfig->SetInt(TEXT("Campus"),TEXT("Language"),Language,GGameUserSettingsIni);
        GConfig->Flush(false,GGameUserSettingsIni);
        Dirty=true;
    }
}
void ReadAtlas()
{
    if (Atlas) return;
    ClearButton=Glyph;
    ClearButton.SetHovered(FSlateNoResource()).SetPressed(FSlateNoResource());
    FString Raw;
    if (!FFileHelper::LoadFileToString(Raw,*(Files()/TEXT("NativeAtlas/atlas.json"))) ||
        !FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(Raw),Atlas))
    {
        Atlas=MakeShared<FJsonObject>();
        return;
    }
    const auto Font = [](const TCHAR* Name)
    {
        auto Face=MakeShared<FStandaloneCompositeFont>(NAME_None,Files()/TEXT("NativeAtlas")/Name,
                                                       EFontHinting::AutoLight,EFontLoadingPolicy::LazyLoad);
        Face->FallbackTypeface.Typeface.AppendFont(NAME_None,FPaths::EngineContentDir()/TEXT("Slate/Fonts/DroidSansFallback.ttf"),
                                                  EFontHinting::Default,EFontLoadingPolicy::LazyLoad);
        return Face;
    };
    RegularFace=Font(TEXT("AtlasRegular.otf"));
    TitleFace=Font(TEXT("AtlasBold.otf"));
    auto& M=*Projection;
    M.Typeface=TitleFace;
    M.Aerial=&Chart;
    M.Arrow=Icon(TEXT("arrow"));
    for (const auto& ValuePtr : Entries(Atlas,TEXT("campus")))
    {
        auto& P=M.Points.AddDefaulted_GetRef();
        P.Info=ValuePtr->AsObject();
        P.Key=Text(P.Info,TEXT("id"));
        P.Title=Text(P.Info,TEXT("title"));
        P.Metres=FVector2f(Value(P.Info,TEXT("x")),Value(P.Info,TEXT("y")));
        P.Plain=Icon(TEXT("pin"));
        P.Chosen=Icon(TEXT("pin_active"));
    }
    GConfig->GetInt(TEXT("Campus"),TEXT("Language"),Language,GGameUserSettingsIni);
    ApplyLanguage(Language,false);
}
FSlateFontInfo AtlasFont(float Px,bool Title=false,int32 Stroke=0) const
{
    auto Face=Title ? TitleFace : RegularFace;
    if (!Face) return FCoreStyle::GetDefaultFontStyle("Bold",FMath::RoundToInt(.75f*Px));
    return FSlateFontInfo(Face,Px*.75f,NAME_None,FFontOutlineSettings(Stroke,SignEdge));
}
TSharedRef<STextBlock> Type(const FString& Caption,float Size,FLinearColor Color,bool Title=false,int32 Stroke=0) const
{
    return SNew(STextBlock).Text(FText::FromString(Tr(Caption))).Font(AtlasFont(Size,Title,Stroke)).ColorAndOpacity(Color)
        .OverflowPolicy(ETextOverflowPolicy::Ellipsis).Visibility(EVisibility::HitTestInvisible);
}
TSharedRef<SWidget> LineText(const FString& Caption,float Size,float Height,FLinearColor Color,bool Title=false) const
{
    return SNew(SBox).HeightOverride(Height).VAlign(VAlign_Center)[Type(Caption,Size,Color,Title)];
}
TSharedRef<SButton> Tap(TSharedRef<SWidget> Face,TFunction<void()> Fn,FString Tooltip=FString(),bool Float=false)
{
    auto W=SNew(SButton).IsFocusable(false).Cursor(EMouseCursor::Hand).ClickMethod(EButtonClickMethod::MouseDown)
        .ContentPadding(0).HAlign(HAlign_Fill).VAlign(VAlign_Fill).ButtonStyle(&ClearButton)
        .OnClicked_Lambda([Fn=MoveTemp(Fn)](){ Fn(); return FReply::Handled(); })[Face];
    if (!Tooltip.IsEmpty()) W->SetToolTipText(FText::FromString(Tr(Tooltip)));
    return Float ? Lift(W,true) : W;
}
// Thin vector strokes, independent of OS font coverage.
enum class ELineMark : uint8 { Up,Down,Left,Right,Minus,Cross };
TSharedRef<SWidget> Mark(ELineMark Kind,float Size,FLinearColor Color,float Thick=3.f)
{
    auto Canvas=SNew(SConstraintCanvas).Visibility(EVisibility::HitTestInvisible);
    auto Stroke=[&](float X,float Y,float Length,float Degrees)
    {
        Canvas->AddSlot().Anchors(FAnchors(.5f,.5f)).Alignment(FVector2D(.5,.5))
            .Offset(FMargin(X*Size,Y*Size,Length*Size,Thick))
            [SNew(SImage).Image(&IconLine).ColorAndOpacity(Color).RenderTransformPivot(FVector2D(.5,.5))
                .RenderTransform(FSlateRenderTransform(FQuat2D(FMath::DegreesToRadians(Degrees))))];
    };
    if (Kind==ELineMark::Minus) Stroke(0,0,1,0);
    else if (Kind==ELineMark::Cross) { Stroke(0,0,1.14f,45); Stroke(0,0,1.14f,-45); }
    else if (Kind==ELineMark::Left || Kind==ELineMark::Right)
    {
        const float A=Kind==ELineMark::Left ? -45.f : 45.f;
        Stroke(0,-.198f,.7f,A); Stroke(0,.198f,.7f,-A);
    }
    else
    {
        const float A=Kind==ELineMark::Up ? -45.f : 45.f;
        Stroke(-.198f,0,.7f,A); Stroke(.198f,0,.7f,-A);
    }
    return SNew(SBox).WidthOverride(Size).HeightOverride(Size)[Canvas];
}
TSharedRef<SWidget> MarkButton(ELineMark Kind,FString Title,TFunction<void()> Fn,float PadSize=41.f)
{
    return Tap(SNew(SBox).WidthOverride(PadSize).HeightOverride(PadSize)
        .HAlign(HAlign_Center).VAlign(VAlign_Center)[Mark(Kind,18.f,Ink,3.5f)],MoveTemp(Fn),Title,true);
}
TSharedRef<SOverlay> PixelLayer(SOverlay& Root)
{
    auto Plane=SNew(SOverlay).Visibility(EVisibility::SelfHitTestInvisible);
    Root.AddSlot()[SNew(SDPIScaler).DPIScale(1.f/ViewDpi).Visibility(EVisibility::SelfHitTestInvisible)[Plane]];
    return Plane;
}
TSharedRef<SWidget> PaperCard(TSharedRef<SWidget> Content,FMargin Inset,bool Cover=false)
{
    return SNew(SOverlay)
        +SOverlay::Slot().Padding(ShadeBounds)[SNew(SImage).Image(PaperShadow.GetResourceObject()?&PaperShadow:&AlbumShadow)
            .Visibility(EVisibility::HitTestInvisible)]
        +SOverlay::Slot()[SNew(SBorder).BorderImage(Cover?&CoverPaper:&AlbumPaper).Padding(Inset)[Content]];
}

// Decode off the game thread. The texture, brush and invalidation all belong to the game thread.
// Loading a new gallery replaces pending low-priority requests, without invalidating existing cards.
struct FAlbumPhoto
{
    using Decoded = TSharedPtr<FImage,ESPMode::ThreadSafe>;
    TFuture<Decoded> Job;
    TStrongObjectPtr<UTexture2D> Texture;
    FSlateRoundedBoxBrush Brush{FLinearColor::White,12.f};
    TArray<TWeakPtr<SImage>> Clients;
    bool Failed=false;
    double Seen=0.;
};
TMap<FString,TSharedPtr<FAlbumPhoto>> Photos;
TArray<FString> QueuePhotos,RunningPhotos;
TSharedRef<SWidget> Thumbnail(const FString& Key,bool Cropped=false)
{
    auto& Record=Photos.FindOrAdd(Cropped ? Key+TEXT("_crop") : Key);
    if (!Record) Record=MakeShared<FAlbumPhoto>();
    Record->Seen=FPlatformTime::Seconds();
    auto View=SNew(SImage).Image(Record->Texture.IsValid()? &Record->Brush : &CardBack);
    if (!Record->Texture.IsValid() && !Record->Failed)
    {
        Record->Clients.Add(View);
        if (!Record->Job.IsValid()) QueuePhotos.AddUnique(Cropped ? Key+TEXT("_crop") : Key);
    }
    if (Cropped) Record->Brush.SetUVRegion(FBox2f(FVector2f(.107f,0),FVector2f(.893f,1)));
    return View;
}
void PumpPhotos()
{
    if (RunningPhotos.IsEmpty() && QueuePhotos.IsEmpty()) return;
    int32 Budget=3;
    for (int32 I=RunningPhotos.Num()-1; I>=0 && Budget; --I)
    {
        auto& P=*Photos.FindChecked(RunningPhotos[I]);
        if (!P.Job.IsReady()) continue;
        auto Pixels=P.Job.Get();
        P.Job=TFuture<FAlbumPhoto::Decoded>();
        RunningPhotos.RemoveAtSwap(I);
        if (Pixels) P.Texture.Reset(FImageUtils::CreateTexture2DFromImage(*Pixels));
        if (P.Texture.IsValid())
        {
            P.Brush.SetResourceObject(P.Texture.Get());
            P.Brush.ImageType=ESlateBrushImageType::FullColor;
            for (auto& Ref : P.Clients)
                if (auto W=Ref.Pin()) W->SetImage(&P.Brush);
        }
        else P.Failed=true;
        P.Clients.Reset();
        --Budget;
    }
    while (RunningPhotos.Num()<4 && !QueuePhotos.IsEmpty())
    {
        FString Key=QueuePhotos[0];
        QueuePhotos.RemoveAt(0);
        auto& P=*Photos.FindChecked(Key);
        P.Clients.RemoveAll([](auto& Client){ return !Client.IsValid(); });
        if (P.Clients.IsEmpty()) continue;
        RunningPhotos.Add(Key);
        FString Name=Key;
        Name.RemoveFromEnd(TEXT("_crop"));
        P.Job=Async(EAsyncExecution::ThreadPool,[Path=Files()/TEXT("NativeAtlas")/(Name+TEXT(".png"))]()
        {
            auto Img=MakeShared<FImage,ESPMode::ThreadSafe>();
            return FImageUtils::LoadImage(*Path,*Img) ? FAlbumPhoto::Decoded(Img) : FAlbumPhoto::Decoded();
        });
    }
}
