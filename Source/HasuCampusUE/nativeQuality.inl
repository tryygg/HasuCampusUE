// Video settings have their own pending state. Only Apply changes the game.
struct FVideo
{
    int32 Upscaler = 0, Shadow = 3, Indirect = 3, Reflection = 3, Textures = 3, View = 3, Vegetation = 3, FX = 3,
          Post = 3;
    int32 Cap = 0;
    bool Sync = false;
    bool operator==(const FVideo&) const = default;
};
FVideo ActiveVideo, EditVideo;
bool CanDLSS = false;
int32 DefaultScaler = 0;
float ScalePercent = 80;

FString UpscaleName(int32 Mode) const
{
    static const TCHAR* Labels[] = {TEXT("DLSS  质量"), TEXT("DLSS  均衡"), TEXT("DLSS  性能"),
                                    TEXT("TSR  100%"),  TEXT("TSR  80%"),   TEXT("TSR  67%")};
    const FString Raw=Labels[FMath::Clamp(Mode,0,5)];
    return Raw.StartsWith(TEXT("DLSS")) ? TEXT("DLSS  ")+Tr(Raw.Mid(6)) : Raw;
}
void StartVideo()
{
#if CAMPUS_DLSS
    CanDLSS =
        !GIsEditor && !FParse::Param(FCommandLine::Get(), TEXT("NoCampusDLSS")) && UDLSSLibrary::IsDLSSSupported();
#endif
    DefaultScaler = CanDLSS ? 0 : 4;
    ActiveVideo.Upscaler = DefaultScaler;
    GConfig->GetInt(TEXT("Campus"), TEXT("Upscaler"), ActiveVideo.Upscaler, GGameUserSettingsIni);
    if (ActiveVideo.Upscaler < (CanDLSS ? 0 : 3) || ActiveVideo.Upscaler > 5)
        ActiveVideo.Upscaler = DefaultScaler;
    if (auto* S = GEngine->GetGameUserSettings())
    {
        ActiveVideo.Shadow = S->GetShadowQuality();
        ActiveVideo.Indirect = S->GetGlobalIlluminationQuality();
        ActiveVideo.Reflection = S->GetReflectionQuality();
        ActiveVideo.Textures = S->GetTextureQuality();
        ActiveVideo.View = S->GetViewDistanceQuality();
        ActiveVideo.Vegetation = S->GetFoliageQuality();
        ActiveVideo.FX = S->GetVisualEffectQuality();
        ActiveVideo.Post = S->GetPostProcessingQuality();
        ActiveVideo.Sync = S->IsVSyncEnabled();
        ActiveVideo.Cap = FMath::RoundToInt(S->GetFrameRateLimit());
    }
    B.SetUpscaling(ActiveVideo.Upscaler);
    EditVideo = ActiveVideo;
}
FVideo Preset(int32 Id) const
{
    FVideo Result;
    Result.Sync = EditVideo.Sync;
    Result.Cap = EditVideo.Cap;
    Result.Upscaler = DefaultScaler;
    if (Id == 0)
    {
        Result.Upscaler = CanDLSS ? 1 : 5;
        Result.Shadow = Result.Vegetation = Result.View = 1;
        Result.Indirect = Result.Reflection = Result.FX = Result.Post = Result.Textures = 2;
    }
    else if (Id == 1)
    {
        Result.Shadow = Result.Indirect = Result.Reflection = Result.Vegetation = Result.View = Result.FX = 2;
    }
    return Result;
}
void ApplyVideo()
{
    auto* S = GEngine->GetGameUserSettings();
    if (!S || GIsEditor)
    {
        Note(TEXT("请在本地游戏里应用画质"));
        return;
    }
    S->SetShadowQuality(EditVideo.Shadow);
    S->SetGlobalIlluminationQuality(EditVideo.Indirect);
    S->SetReflectionQuality(EditVideo.Reflection);
    S->SetTextureQuality(EditVideo.Textures);
    S->SetViewDistanceQuality(EditVideo.View);
    S->SetFoliageQuality(EditVideo.Vegetation);
    S->SetVisualEffectQuality(EditVideo.FX);
    S->SetPostProcessingQuality(EditVideo.Post);
    S->SetVSyncEnabled(EditVideo.Sync);
    S->SetFrameRateLimit(float(EditVideo.Cap));
    S->ApplyNonResolutionSettings();
    ActiveVideo = EditVideo;
    B.SetUpscaling(ActiveVideo.Upscaler);
    S->SaveSettings();
    GConfig->SetInt(TEXT("Campus"), TEXT("Upscaler"), ActiveVideo.Upscaler, GGameUserSettingsIni);
    GConfig->Flush(false, GGameUserSettingsIni);
    Note(ActiveVideo.Upscaler != EditVideo.Upscaler ? TEXT("当前分辨率不支持该档，已使用 TSR")
                                                    : TEXT("已应用画质设置"));
    EditVideo = ActiveVideo;
}
void Choose(FString Name, TArray<FString> Choices, int32 Current, TFunction<void(int32)> Fn)
{
    auto Line = SNew(SHorizontalBox);
    Line->AddSlot().AutoWidth().VAlign(VAlign_Center).Padding(8, 0)[SNew(SBox).WidthOverride(126)[Label(Name, 14)]];
    for (int32 Id = 0; Id < Choices.Num(); ++Id)
        Line->AddSlot().FillWidth(1).Padding(2, 0)[Pad(
            Choices[Id],
            [this, Fn, Id]()
            {
                Fn(Id);
                Dirty = true;
            },
            Id == Current)];
    Body->AddSlot().AutoHeight().Padding(0, 3)[Line];
}
void VideoPage()
{
    int32 SelectedPreset = INDEX_NONE;
    for (int32 I = 0; I < 3; ++I)
        if (EditVideo == Preset(I))
            SelectedPreset = I;
    Choose(TEXT("画质预设"), {TEXT("流畅"), TEXT("均衡"), TEXT("高画质")}, SelectedPreset,
           [this](int32 Id) { EditVideo = Preset(Id); });
    Heading(TEXT("显示"));
    if (CanDLSS)
        Choose(TEXT("超分辨率"), {TEXT("NVIDIA DLSS"), TEXT("虚幻 TSR")}, EditVideo.Upscaler / 3,
               [this](int32 Id) { EditVideo.Upscaler = Id ? 4 : 0; });
    if (EditVideo.Upscaler < 3)
        Choose(TEXT("DLSS 模式"), {TEXT("质量"), TEXT("均衡"), TEXT("性能")}, EditVideo.Upscaler,
               [this](int32 Id) { EditVideo.Upscaler = Id; });
    else
        Choose(TEXT("TSR 比例"), {TEXT("100%"), TEXT("80%"), TEXT("67%")}, EditVideo.Upscaler - 3,
               [this](int32 Id) { EditVideo.Upscaler = Id + 3; });
    static const TArray<int32> Caps = {0, 30, 60, 90, 120, 144};
    Choose(TEXT("帧率上限"), {TEXT("不限"), TEXT("30"), TEXT("60"), TEXT("90"), TEXT("120"), TEXT("144")},
           Caps.IndexOfByKey(EditVideo.Cap), [this](int32 Id) { EditVideo.Cap = Caps[Id]; });
    Choose(TEXT("垂直同步"), {Language==0 ? TEXT("关闭") : TEXT("关"), TEXT("开启")}, EditVideo.Sync ? 1 : 0,
           [this](int32 Id) { EditVideo.Sync = Id == 1; });
    Heading(TEXT("场景细节"));
    auto Detail = [this](const TCHAR* Key, int32 FVideo::* Field, int32 Min = 1)
    {
        TArray<FString> Levels;
        if (Min == 1)
            Levels.Add(TEXT("低"));
        Levels.Add(TEXT("中"));
        Levels.Add(TEXT("高"));
        Choose(Key, MoveTemp(Levels), EditVideo.*Field - Min,
               [this, Field, Min](int32 Id) { EditVideo.*Field = Id + Min; });
    };
    Detail(TEXT("阴影"), &FVideo::Shadow);
    Detail(TEXT("全局光照"), &FVideo::Indirect, 2);
    Detail(TEXT("反射"), &FVideo::Reflection, 2);
    Detail(TEXT("纹理"), &FVideo::Textures, 2);
    Detail(TEXT("视距"), &FVideo::View);
    Detail(TEXT("植被"), &FVideo::Vegetation);
    Detail(TEXT("特效"), &FVideo::FX);
    Detail(TEXT("后期处理"), &FVideo::Post);
}
TSharedRef<SWidget> VideoFooter()
{
    const auto Size = B.ViewHost->Viewport->GetSizeXY();
    FString Now = FString::Printf(TEXT("%d × %d    ·    %s"), Size.X, Size.Y, *UpscaleName(ActiveVideo.Upscaler));
    return SNew(SHorizontalBox) + SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[Label(Now, 12)] +
           SHorizontalBox::Slot().AutoWidth().Padding(3, 0)[Pad(TEXT("恢复默认"),
                                                                [this]()
                                                                {
                                                                    EditVideo = FVideo{};
                                                                    EditVideo.Upscaler = DefaultScaler;
                                                                    Dirty = true;
                                                                })] +
           SHorizontalBox::Slot().AutoWidth().Padding(3, 0)[Pad(TEXT("取消"), [this]() { Open(TEXT("设置")); })] +
           SHorizontalBox::Slot().AutoWidth().Padding(
               3, 0)[Pad(TEXT("应用"), [this]() { ApplyVideo(); }, !(EditVideo == ActiveVideo))];
}
