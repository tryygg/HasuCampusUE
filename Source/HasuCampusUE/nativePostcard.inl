// Location text follows the walker. Navigation and return points always retain their actual IDs.
FString PlaceKey, LastLanding;
FVector LastPlaceTest = FVector(1.e9);
double PlaceAt = 0;
void FollowPlace()
{
    const bool Arrival = B.ShowArrival || LastLanding != B.Landing;
    if (Arrival)
    {
        LastLanding = PlaceKey = B.Landing;
        LastPlaceTest = B.Walker->GetActorLocation();
        Dirty = true;
        return;
    }
    const double Now = FPlatformTime::Seconds();
    if (Now < PlaceAt || B.Lens.IsValid() || !Page.IsEmpty())
        return;
    PlaceAt = Now + .35;
    const FVector P = B.Walker->GetActorLocation();
    if (FVector::DistSquared(P, LastPlaceTest) < 100.*100.)
        return;
    LastPlaceTest = P;
    const FName MapId(*B.MapId);
    const bool Campus = B.MapId == TEXT("L_campus");
    const double Radius = Campus ? 5300. : B.MapId.StartsWith(TEXT("L_room_")) ? 1500. : 3100.;
    double Limit = Radius;
    FString Best = Campus ? TEXT("~campus/main") : B.Landing;
    for (const auto& It : B.Stops)
    {
        const auto& S = It.Value;
        if (S.Map != MapId || It.Key.StartsWith(TEXT("~")) || S.Label.IsEmpty())
            continue;
        const double Height = FMath::Abs(S.Center.Z - P.Z);
        if (Height > (Campus ? 550. : 270.))
            continue;
        const double Dist = FVector::Dist2D(P, S.Center) + Height * .8 - (It.Key == PlaceKey ? 230. : 0.);
        if (Dist < Limit)
        {
            Best = It.Key;
            Limit = Dist;
        }
    }
    if (Best != PlaceKey)
    {
        PlaceKey = Best;
        Dirty = true;
    }
}

// Make the preview from the existing photo readback. No second screenshot or file decode.
TStrongObjectPtr<UTexture2D> PrintTexture;
FSlateBrush PrintBrush;
TWeakPtr<SWidget> PrintCard;
double PrintAt = 0;
FVector2f PrintSize = FVector2f::ZeroVector;
void ShowPrint(int32 W, int32 H, const TArray<FColor>& Pixels)
{
    const double Scale = FMath::Min(512./W, 340./H);
    FImage Thumb(FMath::Max(1,FMath::RoundToInt(W*Scale)), FMath::Max(1,FMath::RoundToInt(H*Scale)),
                 ERawImageFormat::BGRA8, EGammaSpace::sRGB);
    FImageCore::ResizeImage(FImageView(Pixels.GetData(), W, H), Thumb);
    for (auto& Pixel : Thumb.AsBGRA8())
        Pixel.A = 255;
    PrintTexture.Reset(FImageUtils::CreateTexture2DFromImage(Thumb));
    PrintSize = FVector2f(Thumb.SizeX * .5f, Thumb.SizeY * .5f);
    PrintBrush.SetResourceObject(PrintTexture.Get());
    PrintBrush.DrawAs = ESlateBrushDrawType::Image;
    PrintBrush.ImageType = ESlateBrushImageType::FullColor;
    PrintAt = FPlatformTime::Seconds();
    Dirty = true;
}
void TickPrint()
{
    if (!PrintTexture.IsValid())
        return;
    const float T = float(FPlatformTime::Seconds() - PrintAt);
    if (T >= 3.2f)
    {
        if (auto Card = PrintCard.Pin())
            Card->SetVisibility(EVisibility::Collapsed);
        PrintBrush.SetResourceObject(nullptr);
        PrintTexture.Reset();
        PrintCard.Reset();
        return;
    }
    if (auto Card = PrintCard.Pin())
    {
        const float A = EaseOut(FMath::Min(T / .33f, (3.2f - T) / .36f));
        Card->SetRenderOpacity(A);
        Card->SetRenderTransform(TOptional<FSlateRenderTransform>(
            FSlateRenderTransform(FQuat2D(.037f), FVector2f(0.f, (1.f-A)*24.f))));
    }
}
void AddPostcard(SOverlay& Root)
{
    if (!PrintTexture.IsValid())
        return;
    auto Card = SNew(SBorder)
                    .Visibility(EVisibility::HitTestInvisible)
                    .BorderImage(&Paper)
                    .Padding(FMargin(10, 10, 10, 12))[
                        SNew(SVerticalBox) +
                        SVerticalBox::Slot().AutoHeight()[SNew(SBox).WidthOverride(PrintSize.X).HeightOverride(PrintSize.Y)
                            [SNew(SImage).Image(&PrintBrush)]] +
                        SVerticalBox::Slot().AutoHeight().Padding(4,9,4,0)[Label(TEXT("照片已保存"),12)]];
    Card->SetRenderTransformPivot(FVector2D(.5, .5));
    PrintCard = Card;
    Root.AddSlot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(29,0,29,Page==TEXT("俯瞰") && !ReelHidden ? 254:29)[Card];
}
