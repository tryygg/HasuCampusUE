// Native Slate resources. No disk access or layout rebuild on a camera turn.
TMap<FString, TSharedPtr<FSlateBrush>> Art;
TArray<TStrongObjectPtr<UTexture2D>> Artwork;
FButtonStyle Glyph;
FSlateRoundedBoxBrush Ring{FLinearColor::White};
FSlateRoundedBoxBrush Miniature{FLinearColor::White, 60.f};
TSharedPtr<SImage> MapCrop, HeadingArrow;
TSharedPtr<FStreamableHandle> ChartRequest;
TSharedPtr<SScrollBox> Scroll;
FString LastPage;
FVector LastXYZ = FVector(1e8);
double LastYaw = 1e8;
// BP_Album, the sun, sky, character palette and festival all use day/dusk/night/dawn.
// Keep this order inside the game. Only the human-facing list and 1–4 start at dawn.
static constexpr int32 ClockPhase(int32 Slot)
{
    return (Slot + 3) % 4;
}
static const TCHAR* SunIcon(int32 I)
{
    static const TCHAR* Phases[] = {TEXT("day"), TEXT("dusk"), TEXT("night"), TEXT("morning")};
    return Phases[FMath::Clamp(I, 0, 3)];
}
static const TCHAR* SeasonIcon(int32 I)
{
    static const TCHAR* Names[] = {TEXT("spring"), TEXT("summer"), TEXT("autumn"), TEXT("winter")};
    return Names[FMath::Clamp(I, 0, 3)];
}
const FSlateBrush* Icon(const FString& Key)
{
    if (auto* Found = Art.Find(Key))
        return Found->Get();
    auto Brush = MakeShared<FSlateBrush>();
    const FString File = Files() / TEXT("NativeIcons") / (Key + TEXT(".png"));
    UTexture2D* Source = nullptr;
    const bool Season =
        Key == TEXT("spring") || Key == TEXT("summer") || Key == TEXT("autumn") || Key == TEXT("winter");
    if (Season)
    {
        // Reproduce the original white keyline with a small, cached alpha dilation.
        FImage Raster;
        if (FImageUtils::LoadImage(*File, Raster) && Raster.SizeX == 128 && Raster.SizeY == 128)
        {
            Raster.ChangeFormat(ERawImageFormat::BGRA8, EGammaSpace::sRGB);
            const auto Pixels = Raster.AsBGRA8();
            TArray<uint8> Mask;
            Mask.SetNumZeroed(128 * 128);
            for (int32 Y = 0; Y < 128; ++Y)
                for (int32 X = 0; X < 128; ++X)
                {
                    const uint8 A = Pixels[Y * 128 + X].A;
                    if (!A)
                        continue;
                    for (int DY = -4; DY <= 4; ++DY)
                        for (int DX = -4; DX <= 4; ++DX)
                        {
                            if (DX * DX + DY * DY > 16 || uint32(X + DX) >= 128 || uint32(Y + DY) >= 128)
                                continue;
                            auto& P = Mask[(Y + DY) * 128 + X + DX];
                            P = FMath::Max(P, A);
                        }
                }
            for (int32 I = 0; I < Mask.Num(); ++I)
            {
                auto& P = Pixels[I];
                if (Mask[I] <= P.A)
                    continue;
                const uint32 K = uint32(P.A) * 255 / Mask[I];
                P = FColor((P.R * K + 255 * (255 - K)) / 255, (P.G * K + 255 * (255 - K)) / 255,
                           (P.B * K + 255 * (255 - K)) / 255, Mask[I]);
            }
            Source = FImageUtils::CreateTexture2DFromImage(Raster);
        }
    }
    if (!Source)
        Source = FImageUtils::ImportFileAsTexture2D(File);
    if (auto* Image = Source)
    {
        Artwork.Emplace(Image);
        Brush->SetResourceObject(Image);
        Brush->DrawAs = ESlateBrushDrawType::Image;
        Brush->ImageType = ESlateBrushImageType::FullColor;
    }
    else
        Brush->DrawAs = ESlateBrushDrawType::NoDrawType;
    Art.Add(Key, Brush);
    return &Brush.Get();
}
#include "nativeEase.inl"
TSharedRef<SWidget> IconButton(const FString& Key, FString Hint, TFunction<void()> Fn, float Size = 58)
{
    auto* Brush = Icon(Key);
    if (!Brush->GetResourceObject())
        return Pad(Hint, MoveTemp(Fn));
    auto GlyphFace = SNew(SOverlay);
    GlyphFace->AddSlot().Padding(
        0, 3, 0, 0)[SNew(SImage).Image(Brush).ColorAndOpacity(FLinearColor(.01f, .04f, .025f, .18f))];
    GlyphFace->AddSlot().Padding(0, 0, 0, 3)[SNew(SImage).Image(Brush)];
    auto Control = SNew(SButton)
                       .ClickMethod(EButtonClickMethod::MouseDown)
                       .ButtonStyle(&Glyph)
                       .IsFocusable(false)
                       .ContentPadding(FMargin(0))
                       .Cursor(EMouseCursor::Hand)
                       .OnClicked_Lambda([Fn = MoveTemp(Fn)]() {
                           Fn();
                           return FReply::Handled();
                       })[GlyphFace];
    auto Frame = SNew(SOverlay);
    TSharedPtr<SWidget> HoverHint;
    if (Size >= 50.f)
    {
        auto Type = AtlasFont(14,true);
        Type.OutlineSettings = FFontOutlineSettings(2, SignEdge);
        HoverHint = SNew(STextBlock)
                        .Visibility(EVisibility::HitTestInvisible)
                        .Text(FText::FromString(Tr(Hint)))
                        .Font(Type)
                        .ColorAndOpacity(SignInk);
        HoverHint->SetRenderOpacity(0);
        auto Below = SNew(SConstraintCanvas).Visibility(EVisibility::HitTestInvisible);
        const float X = Key == TEXT("settings") ? 1.f : Key.StartsWith(TEXT("music")) ? 0.f : .5f;
        Below->AddSlot()
            .Anchors(FAnchors(X, 1.f))
            .Offset(FMargin(0, 1, 0, 0))
            .AutoSize(true)
            .Alignment(FVector2D(X, 0))[HoverHint.ToSharedRef()];
        Frame->AddSlot()[Below];
    }
    else
        Control->SetToolTipText(FText::FromString(Tr(Hint)));
    Frame->AddSlot()[Lift(Control, true, HoverHint)];
    return SNew(SBox).WidthOverride(Size).HeightOverride(Size + 3.f)[Frame];
}
TStrongObjectPtr<UTexture2D> OldChart;
FSlateBrush ChartFrom;
double ChartAt=0.;
void RefreshChart()
{
    if (OldChart.IsValid())
    {
        const float T=FMath::Clamp(float((FPlatformTime::Seconds()-ChartAt)/.36),0.f,1.f);
        Projection->ChartFade=T*T*(3.f-2.f*T);
        if (Page!=TEXT("地图") || T>=1.f)
        {
            Projection->ChartFade=1.f;
            Projection->PreviousChart=nullptr;
            ChartFrom.SetResourceObject(nullptr);
            OldChart.Reset();
        }
    }
    if (B.MapId != TEXT("L_campus") && Page != TEXT("地图"))
        return;
    const int Desired = FMath::Clamp(B.TimeOfDay, 0, 3);
    if (MapTime != Desired)
    {
        // Keep the previous chart alive until its replacement is ready.
        MapTime = Desired;
        FString Name = TEXT("T_Campus_") + FString(SunIcon(MapTime));
        FSoftObjectPath Path(TEXT("/Game/Hasu/MapArt/") + Name + TEXT(".") + Name);
        ChartRequest = UAssetManager::GetStreamableManager().RequestAsyncLoad(Path);
    }
    if (ChartRequest && ChartRequest->HasLoadCompleted())
    {
        auto* Loaded = Cast<UTexture2D>(ChartRequest->GetLoadedAsset());
        ChartRequest.Reset();
        if (!Loaded)
            return;
        if (Page==TEXT("地图") && ChartTexture.IsValid() && ChartTexture.Get()!=Loaded)
        {
            OldChart.Reset(ChartTexture.Get());
            ChartFrom=Chart;
            Projection->PreviousChart=&ChartFrom;
            Projection->ChartFade=0;
            ChartAt=FPlatformTime::Seconds();
        }
        ChartTexture.Reset(Loaded);
        Chart.SetResourceObject(ChartTexture.Get());
        Chart.DrawAs = ESlateBrushDrawType::Image;
        Miniature.SetResourceObject(ChartTexture.Get());
        Miniature.ImageType = ESlateBrushImageType::FullColor;
        Dirty = true;
    }
}
#include "nativeLocator.inl"
void Option(const FString& Key, const FString& Txt, TFunction<void()> Fn, bool On)
{
    Body->AddSlot().AutoHeight().Padding(2)[Lift(
        SNew(SButton)
            .ClickMethod(EButtonClickMethod::MouseDown)
            .ButtonStyle(On ? &Selected : &Button)
            .IsFocusable(false)
            .OnClicked_Lambda([Fn = MoveTemp(Fn)]() {
                Fn();
                return FReply::Handled();
            })[SNew(SHorizontalBox) +
               SHorizontalBox::Slot().AutoWidth().Padding(
                   6, 0, 15, 0)[SNew(SBox).WidthOverride(31).HeightOverride(31)[SNew(SImage).Image(Icon(Key))]] +
               SHorizontalBox::Slot().VAlign(VAlign_Center)[Label(Txt)] +
               SHorizontalBox::Slot()
                   .AutoWidth()
                   .VAlign(VAlign_Center)
                   .Padding(6, 0)[Label(On ? TEXT("●") : TEXT(""))]])];
}
