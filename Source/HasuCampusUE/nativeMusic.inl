// Included in FWalkPanel. Only numeric MP3 names from the bundled playlist are accepted.
enum class EMusicOrder : uint8
{
    Shuffle,
    Sequential,
    Repeat
};
EMusicOrder MusicOrder = EMusicOrder::Shuffle;
bool MusicLoaded = false, MusicEnabled = true, MusicFailed = false;
int32 MusicVolume = 40;
TArray<int32> MusicBag, MusicHistory;
TWeakPtr<STextBlock> MusicTimer;
TWeakPtr<SProgressBar> MusicProgress;
double NextMusicUpdate = 0.;

// Media callbacks outlive the panel on shutdown. They only signal the next game tick.
struct FMusicEvents
{
    std::atomic<bool> Ended{false}, Failed{false};
};
TSharedPtr<FMusicEvents, ESPMode::ThreadSafe> MusicEvents;

void SaveMusic()
{
    GConfig->SetInt(TEXT("Campus.Music"),TEXT("Field"),FieldVolume,GGameUserSettingsIni);
    GConfig->SetInt(TEXT("Campus.Music"),TEXT("Steps"),StepVolume,GGameUserSettingsIni);
    GConfig->SetInt(TEXT("Campus.Music"),TEXT("Breath"),AirVolume,GGameUserSettingsIni);
    GConfig->SetInt(TEXT("Campus.Music"), TEXT("Track"), Track, GGameUserSettingsIni);
    GConfig->SetInt(TEXT("Campus.Music"), TEXT("Volume"), MusicVolume, GGameUserSettingsIni);
    GConfig->SetInt(TEXT("Campus.Music"), TEXT("Order"), int32(MusicOrder), GGameUserSettingsIni);
    GConfig->SetBool(TEXT("Campus.Music"), TEXT("Playing"), MusicEnabled, GGameUserSettingsIni);
    GConfig->Flush(false, GGameUserSettingsIni);
}

void SpeakerForLevel()
{
    if (!Audio.IsValid() || !B.Walker.IsValid())
        return;
    if (auto* Current = Speaker.Get())
    {
        if (Current->GetOwner() == B.Walker.Get())
            return;
        Current->Stop();
        Current->SetMediaPlayer(nullptr);
        Current->DestroyComponent();
    }
    auto* Component = NewObject<UMediaSoundComponent>(B.Walker.Get());
    Component->bIsUISound = true;
    Component->SetMediaPlayer(Audio.Get());
    Component->RegisterComponent();
    Component->Start();
    Component->SetVolumeMultiplier(MusicVolume * .01f);
    Speaker = Component;
}

void MusicError()
{
    MusicEnabled = false;
    MusicFailed = true;
    Note(TEXT("读取失败，请切换曲目"));
}

void PlayMusic(int32 Index, bool Remember = true)
{
    if (!Tracks.IsValidIndex(Index))
        return;
    if (Remember && Tracks.IsValidIndex(Track) && Track != Index)
    {
        if (MusicHistory.Num() >= 128)
            MusicHistory.RemoveAt(0, 1, EAllowShrinking::No);
        MusicHistory.Add(Track);
    }
    Track = Index;
    MusicFailed = false;
    MusicEnabled = true;
    Dirty = true;
    if (!Audio.IsValid())
    {
        Audio.Reset(NewObject<UMediaPlayer>());
        MusicEvents = MakeShared<FMusicEvents, ESPMode::ThreadSafe>();
        Audio->OnMediaEvent().AddLambda([Signals = MusicEvents](EMediaEvent Kind)
        {
            if (Kind == EMediaEvent::PlaybackEndReached)
                Signals->Ended.store(true);
            else if (Kind == EMediaEvent::MediaOpenFailed)
                Signals->Failed.store(true);
        });
    }
    SpeakerForLevel();
    MusicEvents->Ended.store(false);
    MusicEvents->Failed.store(false);
    Audio->PlayOnOpen = true;
    Audio->SetLooping(MusicOrder == EMusicOrder::Repeat);
    if (!Audio->OpenFile(Files() / Text(Tracks[Track]->AsObject(), TEXT("f"))))
        MusicError();
    if (Remember)
        SaveMusic();
}

void LoadMusic()
{
    MusicLoaded = true;
    FString Document;
    TArray<TSharedPtr<FJsonValue>> Entries;
    if (!FFileHelper::LoadFileToString(Document, *(Files() / TEXT("tracks.json"))) ||
        !FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(Document), Entries))
        return;
    for (const auto& Entry : Entries)
    {
        if (!Entry.IsValid() || Entry->Type != EJson::Object)
            continue;
        const auto Source = Entry->AsObject();
        const FString Path = Text(Source, TEXT("f"));
        const FString Stem = FPaths::GetBaseFilename(Path);
        bool Numeric = !Stem.IsEmpty();
        for (TCHAR C : Stem)
            Numeric &= C >= '0' && C <= '9';
        if (!Numeric || Path != TEXT("music/") + Stem + TEXT(".mp3") || Text(Source, TEXT("title")).IsEmpty())
            continue;
        Tracks.Add(Entry);
    }
    if (!Tracks.Num())
        return;
    int32 Order = 0;
    GConfig->GetInt(TEXT("Campus.Music"), TEXT("Track"), Track, GGameUserSettingsIni);
    GConfig->GetInt(TEXT("Campus.Music"), TEXT("Volume"), MusicVolume, GGameUserSettingsIni);
    GConfig->GetInt(TEXT("Campus.Music"), TEXT("Order"), Order, GGameUserSettingsIni);
    GConfig->GetBool(TEXT("Campus.Music"), TEXT("Playing"), MusicEnabled, GGameUserSettingsIni);
    MusicVolume = FMath::Clamp(MusicVolume, 0, 100);
    MusicOrder = EMusicOrder(FMath::Clamp(Order, 0, 2));
    if (!Tracks.IsValidIndex(Track))
        Track = 0;
    if (FParse::Param(FCommandLine::Get(), TEXT("Unattended")) || FParse::Param(FCommandLine::Get(), TEXT("NoSound")))
        MusicEnabled = false;
    if (MusicEnabled)
        PlayMusic(Track, false);
}

void NextMusic()
{
    if (MusicOrder == EMusicOrder::Shuffle && Tracks.Num() > 1)
    {
        if (MusicBag.IsEmpty())
            for (int32 I = 0; I < Tracks.Num(); ++I)
                if (I != Track)
                    MusicBag.Add(I);
        const int32 Slot = FMath::RandHelper(MusicBag.Num());
        const int32 Index = MusicBag[Slot];
        MusicBag.RemoveAtSwap(Slot, 1, EAllowShrinking::No);
        PlayMusic(Index);
    }
    else if (Tracks.Num())
        PlayMusic((Track + 1) % Tracks.Num());
}

void PreviousMusic()
{
    if (!Tracks.Num())
        return;
    const int32 Index = MusicHistory.IsEmpty() ? (Track + Tracks.Num() - 1) % Tracks.Num()
                                                : MusicHistory.Pop(EAllowShrinking::No);
    MusicBag.RemoveSwap(Index, EAllowShrinking::No);
    PlayMusic(Index, false);
    SaveMusic();
}

void ToggleMusic()
{
    if (Audio.IsValid() && MusicEnabled)
    {
        Audio->PlayOnOpen = false;
        Audio->Pause();
        MusicEnabled = false;
    }
    else if (Audio.IsValid() && !MusicFailed && Audio->IsPaused() && Audio->Play())
        MusicEnabled = true;
    else
        PlayMusic(Track, false);
    SaveMusic();
    Dirty = true;
}

void UpdateMusicProgress()
{
    const bool Available = Audio.IsValid() && !MusicFailed;
    const double Elapsed = Available ? FMath::Max(0., Audio->GetTime().GetTotalSeconds()) : 0.;
    const double Total = Available ? FMath::Max(0., Audio->GetDuration().GetTotalSeconds()) : 0.;
    if (auto Bar = MusicProgress.Pin())
        Bar->SetPercent(TOptional<float>(Total > 0. ? float(FMath::Clamp(Elapsed / Total, 0., 1.)) : 0.f));
    if (auto Timer = MusicTimer.Pin())
    {
        const auto Stamp = [](double Seconds)
        {
            const int32 T = int32(FMath::Min(Seconds, 86400.));
            return FString::Printf(TEXT("%d:%02d"), T / 60, T % 60);
        };
        Timer->SetText(FText::FromString(Stamp(Elapsed)));
    }
    NextMusicUpdate = FPlatformTime::Seconds() + .25;
}

void TickMusic()
{
    if (!MusicLoaded)
        LoadMusic();
    if (!Audio.IsValid())
        return;
    SpeakerForLevel();
    if (MusicEvents->Failed.exchange(false) && !MusicFailed)
        MusicError();
    if (MusicEvents->Ended.exchange(false) && MusicEnabled)
    {
        if (MusicOrder != EMusicOrder::Repeat)
            NextMusic();
        else if (!Audio->IsLooping())
            PlayMusic(Track, false);
    }
    if (Page == TEXT("音乐") && FPlatformTime::Seconds() >= NextMusicUpdate)
        UpdateMusicProgress();
}

