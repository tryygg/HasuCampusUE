// Keep the atlas, controls, reel and clock on the same palette as the sky.
// The travel cover, keys and small floating action pills keep their white paper.
int32 UiPhase=INDEX_NONE;
FLinearColor PaperTone=FLinearColor::White;
FLinearColor SecondaryTone{FColor(241,247,242)};
FLinearColor EdgeTone{FColor(216,230,220)};
FLinearColor AccentTone{FColor(165,42,98)};
FLinearColor StickerInk{FColor(31,74,61)};
FLinearColor SignInk{FColor(16,47,41)};
FLinearColor SignEdge=FLinearColor::White;
FSlateBrush PaperShadow;
FMargin ShadeBounds{0};
void MakePaperShadow()
{
    if (PaperShadow.GetResourceObject()) return;
    // A single nine-slice mask. The soft edge retains a fixed radius even as
    // the destination list changes height. No fullscreen blur or Slate filter.
    constexpr int32 N=128;
    FImage Field(N,N,ERawImageFormat::BGRA8,EGammaSpace::sRGB);
    auto Pixels=Field.AsBGRA8();
    for (int32 Y=0;Y<N;++Y)
        for (int32 X=0;X<N;++X)
        {
            const float Dx=FMath::Max(0.f,FMath::Abs(X+.5f-N*.5f)-14.f);
            const float Dy=FMath::Max(0.f,FMath::Abs(Y+.5f-N*.5f)-14.f);
            const float D=FMath::Sqrt(Dx*Dx+Dy*Dy)-21.f;
            const float A=1.f/(1.f+FMath::Exp(0.161f*D));
            Pixels[Y*N+X]=FColor(255,255,255,uint8(A*255.f+.5f));
        }
    if (auto* Texture=FImageUtils::CreateTexture2DFromImage(Field))
    {
        Artwork.Emplace(Texture);
        PaperShadow.SetResourceObject(Texture);
        PaperShadow.ImageType=ESlateBrushImageType::FullColor;
        PaperShadow.DrawAs=ESlateBrushDrawType::Box;
        PaperShadow.Margin=FMargin(.453125f);
    }
}
void UiLighting()
{
    if (UiPhase==B.TimeOfDay) return;
    UiPhase=B.TimeOfDay;
    const bool Night=UiPhase==2, Dusk=UiPhase==1;
    Ink=Night ? FLinearColor(FColor(234,243,247)):StickerInk;
    MutedInk=FLinearColor(Night?FColor(169,191,208):Dusk?FColor(107,106,85):FColor(86,117,104));
    Mint=FLinearColor(Night?FColor(101,211,169):FColor(47,143,107));
    PaperTone=FLinearColor(Night?FColor(29,44,68):Dusk?FColor(255,250,243):FColor::White);
    SecondaryTone=FLinearColor(Night?FColor(40,58,86):Dusk?FColor(251,238,224):FColor(241,247,242));
    EdgeTone=FLinearColor(Night?FColor(58,78,109):Dusk?FColor(239,220,200):FColor(216,230,220));
    AccentTone=FLinearColor(Night?FColor(255,213,228):FColor(165,42,98));
    const auto BloomColor=FLinearColor(Night?FColor(90,51,80):FColor(251,213,226));
    SignInk=FLinearColor(Night?FColor(247,250,255):FColor(16,47,41));
    SignEdge=FLinearColor(Night?FColor(16,47,41):FColor::White);
    MakePaperShadow();
    PaperShadow.TintColor=Night?FLinearColor(0,0,0,.58f):FLinearColor(FColor(18,53,42,56));
    PaperShadow.ImageSize=Night?FVector2f(152):FVector2f(128);
    ShadeBounds=Night?FMargin(-34,-26,-34,-42):FMargin(-28,-22,-28,-34);
    AlbumPaper.TintColor=PaperTone;
    AlbumShadow.TintColor=PaperShadow.TintColor;
    Paper.TintColor=PaperTone;
    CardBack.TintColor=SecondaryTone;
    SoftGreen.TintColor=SecondaryTone;
    Dot.TintColor=EdgeTone;
    SongBox=FSlateRoundedBoxBrush(SecondaryTone,12.f,EdgeTone,1.4f);
    SeasonTint=FSlateRoundedBoxBrush(BloomColor,12.f,Pink,1.5f);
    CheckBoxFace=FSlateRoundedBoxBrush(PaperTone,3.f,MutedInk,1.3f);
    Button.SetNormal(FSlateRoundedBoxBrush(PaperTone,14.f,EdgeTone,1.f))
        .SetHovered(FSlateRoundedBoxBrush(FMath::Lerp(PaperTone,Mint,.13f),14.f,Mint,1.3f))
        .SetPressed(FSlateRoundedBoxBrush(BloomColor,14.f));
    Selected=Button;
    Selected.SetNormal(FSlateRoundedBoxBrush(BloomColor,14.f,Pink,1.2f))
        .SetHovered(FSlateRoundedBoxBrush(FMath::Lerp(BloomColor,Pink,.2f),14.f,Pink,1.5f));
    auto Box=SearchStyle.TextBoxStyle;
    Box.SetForegroundColor(Ink).SetFocusedForegroundColor(Ink)
        .SetBackgroundImageNormal(FSlateRoundedBoxBrush(SecondaryTone,12.f))
        .SetBackgroundImageHovered(FSlateRoundedBoxBrush(SecondaryTone,12.f,Mint,1.f))
        .SetBackgroundImageFocused(FSlateRoundedBoxBrush(PaperTone,12.f,Pink,1.5f));
    Box.TextStyle.SetColorAndOpacity(Ink);
    SearchStyle.SetTextBoxStyle(Box);
    SearchStyle.GlassImage.TintColor=MutedInk;
    SearchStyle.ClearImage.TintColor=Ink;
    ProgressStyle.SetBackgroundImage(FSlateRoundedBoxBrush(EdgeTone,3.f));
    AlbumStyled=false;
    Dirty=true;
}
