// One procedural stream for non-music sounds. The thread pool reads the original
// local PCM bank; only the audio callback advances voices. No UObject or world
// references are captured by the callback.
struct FAmbience
{
    static constexpr int32 Total=43, Rate=24000;
    struct FSpan { int32 Offset=0,Length=0; };
    struct FVoice { int32 Cursor=0; float Gain=0; };
    TArray<uint8> Bytes;
    FSpan Table[Total];
    std::atomic<float> Targets[Total]{};
    std::atomic<int32> Strike{INDEX_NONE};
    std::atomic<float> Level{0};
    struct FPlayback
    {
        FVoice Voices[Total];
        TArray<float> Bus;
        TArray<int16> Output;
    };
    static TSharedPtr<FAmbience> Load(const FString& File)
    {
        TSharedPtr<FAmbience> Bank=MakeShared<FAmbience>();
        auto& Data=Bank->Bytes;
        if (!FFileHelper::LoadFileToArray(Data,*File) || Data.Num()<12 || FMemory::Memcmp(Data.GetData(),"KAGA",4)) return {};
        auto U32=[&](int32 Offset)
        {
            uint32 Word=0;
            FMemory::Memcpy(&Word,Data.GetData()+Offset,4);
            return Word;
        };
        if (U32(4)!=Total || U32(8)!=Rate) return {};
        int32 Cursor=12;
        for (auto& Clip:Bank->Table)
        {
            if (Cursor+4>Data.Num()) return {};
            const uint32 Frames=U32(Cursor);
            Cursor+=4;
            if (!Frames || Frames>Rate*60u || Frames>uint32(Data.Num()-Cursor)/2) return {};
            Clip.Offset=Cursor;
            Clip.Length=int32(Frames);
            Cursor+=Frames*2;
        }
        if (Cursor!=Data.Num()) return {};
        return Bank;
    }
    void Render(int32 Count,FPlayback& Playback)
    {
        auto& Bus=Playback.Bus;
        auto& Output=Playback.Output;
        Count=FMath::Clamp(Count,1024,16384);
        Bus.Reset(); Bus.AddZeroed(Count);
        Output.SetNumUninitialized(Count,EAllowShrinking::No);
        const int32 Hit=Strike.exchange(INDEX_NONE);
        for (int32 I=0;I<Total;I++)
        {
            const auto& Clip=Table[I];
            auto& V=Playback.Voices[I];
            const bool Step=I>=10 && I<35;
            if (Step && I==Hit) { V.Cursor=0; V.Gain=Level.load(); }
            float Goal=Step ? V.Gain : Targets[I].load();
            if (V.Gain<=0.f && Goal<=0.f) continue;
            const float Speed=1.f/(I>=35?1800.f:6200.f);
            const int16* Source=reinterpret_cast<const int16*>(Bytes.GetData()+Clip.Offset);
            for (int32 N=0;N<Count;++N)
            {
                V.Gain+=FMath::Clamp(Goal-V.Gain,-Speed,Speed);
                Bus[N]+=Source[V.Cursor++]*V.Gain;
                if (V.Cursor==Clip.Length)
                {
                    V.Cursor=0;
                    if (Step) { V.Gain=0; break; }
                }
                if (V.Gain<=0.f && Goal<=0.f) break;
            }
        }
        for (int32 N=0;N<Count;++N)
            Output[N]=int16(FMath::Clamp(Bus[N],-32767.f,32767.f));
    }
};
int32 FieldVolume=44,StepVolume=46,AirVolume=27;
bool FieldRequested=false;
TFuture<TSharedPtr<FAmbience>> FetchField;
TSharedPtr<FAmbience> FieldBank;
TWeakObjectPtr<UAudioComponent> Environment;
float FieldTimer=0.f,SinceRun=0.f,ShoeTravel=0.f;
int32 LastStep=0;
FVector LastFoot=FVector::ZeroVector;
FRandomStream ShoeRandom{633549};
void StopEnvironment()
{
    if (auto* C=Environment.Get())
    {
        C->Stop();
        C->DestroyComponent();
    }
    Environment.Reset();
}
void TickEnvironment(float Dt)
{
    if (!FieldRequested)
    {
        GConfig->GetInt(TEXT("Campus.Music"),TEXT("Field"),FieldVolume,GGameUserSettingsIni);
        GConfig->GetInt(TEXT("Campus.Music"),TEXT("Steps"),StepVolume,GGameUserSettingsIni);
        GConfig->GetInt(TEXT("Campus.Music"),TEXT("Breath"),AirVolume,GGameUserSettingsIni);
        FieldVolume=FMath::Clamp(FieldVolume,0,100);
        StepVolume=FMath::Clamp(StepVolume,0,100);
        AirVolume=FMath::Clamp(AirVolume,0,100);
        FieldRequested=true;
        if (!FParse::Param(FCommandLine::Get(),TEXT("nosound")) || FParse::Param(FCommandLine::Get(),TEXT("CampusPerf")))
            FetchField=Async(EAsyncExecution::ThreadPool,[File=Files()/TEXT("NativeAtlas/foley.bank")](){ return FAmbience::Load(File); });
    }
    if (!FieldBank && FetchField.IsValid() && FetchField.IsReady())
    {
        FieldBank=FetchField.Get();
        FetchField=TFuture<TSharedPtr<FAmbience>>();
        if (FieldBank && FParse::Param(FCommandLine::Get(),TEXT("CampusPerf")))
        {
            // Offline signal check works even when the packaged QA window has no audio device.
            int32 Audible=0;
            for (int32 I=0;I<FAmbience::Total;++I)
            {
                const auto& Clip=FieldBank->Table[I];
                const auto* Data=reinterpret_cast<const int16*>(FieldBank->Bytes.GetData()+Clip.Offset);
                for (int32 J=0;J<Clip.Length;++J)
                    if (Data[J]>10 || Data[J]<-10) { ++Audible; break; }
            }
            // Test the real mix path before starting the audio component. Keep the
            // test playback separate and never enqueue it on the live wave.
            auto Peak=[&](int32 Channel)
            {
                FAmbience::FPlayback Probe;
                FieldBank->Targets[Channel].store(.5f);
                FieldBank->Level.store(.5f);
                FieldBank->Strike.store(Channel);
                FieldBank->Render(16384,Probe);
                FieldBank->Targets[Channel].store(0.f);
                FieldBank->Level.store(0.f);
                int32 Top=0;
                for (int16 V:Probe.Output) Top=FMath::Max(Top,FMath::Abs(int32(V)));
                return Top;
            };
            const int32 FieldPeak=Peak(0), ShoePeak=Peak(10), AirPeak=Peak(35);
            FFileHelper::SaveStringToFile(FString::Printf(
                TEXT("PCM %d Hz, %d/%d active clips. Offline mix peak: ambient=%d footstep=%d breath=%d"),
                FAmbience::Rate,Audible,FAmbience::Total,FieldPeak,ShoePeak,AirPeak),
                *(FPaths::ProjectSavedDir()/TEXT("CampusFoley.txt")));
        }
    }
    if (!FieldBank || !B.Walker.IsValid() || !FApp::CanEverRenderAudio()) return;
    auto* Pawn=B.Walker.Get();
    if (!Environment.IsValid() || Environment->GetOwner()!=Pawn)
    {
        StopEnvironment();
        // Separate cursors per world, so a finishing voice never races its replacement.
        auto* Wave=NewObject<USoundWaveProcedural>(Pawn);
        Wave->SetSampleRate(FAmbience::Rate);
        Wave->NumChannels=1;
        Wave->Duration=INDEFINITELY_LOOPING_DURATION;
        Wave->bLooping=false;
        Wave->VirtualizationMode=EVirtualizationMode::PlayWhenSilent;
        Wave->OnSoundWaveProceduralUnderflow.BindLambda([Bank=FieldBank,State=MakeShared<FAmbience::FPlayback>()](USoundWaveProcedural* Stream,int32 Count)
        {
            Bank->Render(Count,*State);
            Stream->QueueAudio(reinterpret_cast<const uint8*>(State->Output.GetData()),State->Output.Num()*2);
        });
        auto* Emitter=NewObject<UAudioComponent>(Pawn);
        Emitter->bAutoActivate=false;
        Emitter->bAllowSpatialization=false;
        Emitter->SetSound(Wave);
        Emitter->RegisterComponent();
        Emitter->Play();
        Environment=Emitter;
        LastFoot=Pawn->GetActorLocation();
        FieldTimer=SinceRun=ShoeTravel=0.f;
    }
    auto& Mix=*FieldBank;
    const FVector P=Pawn->GetActorLocation();
    const float D=FVector::Dist2D(P,LastFoot);
    LastFoot=P;
    const float Speed=Pawn->GetVelocity().Size2D();
    const bool Running=Speed>300.f;
    const bool Moving=!B.Lens.IsValid() && Speed>28.f && D<140.f && Pawn->GetCharacterMovement()->IsMovingOnGround();
    if (Moving) ShoeTravel+=D;
    else ShoeTravel=0.f;
    SinceRun=Moving && Running ? SinceRun+Dt : 0.f;
    const auto& C=*B.Climate;
    if (ShoeTravel>=(Running?89.f:67.f) && StepVolume>0)
    {
        ShoeTravel=0.f;
        const bool Wood=PlaceKey==TEXT("pier") || PlaceKey==TEXT("liveStage") || PlaceKey==TEXT("recital")
            || PlaceKey==TEXT("teahouse") || B.MapId==TEXT("L_room_dorm2f");
        const int32 Ground=PlaceKey==TEXT("shore") || (!C.Indoor && C.Pack>.48f) ? 4 : Wood ? 3 :
            C.Indoor ? 2 : PlaceKey==TEXT("track") || PlaceKey==TEXT("lawn") ? 1 : 0;
        LastStep=(LastStep+ShoeRandom.RandRange(1,4))%5;
        Mix.Level.store(StepVolume*(Running?.0061f:.0044f));
        Mix.Strike.store(10+5*Ground+LastStep);
    }
    FieldTimer-=Dt;
    if (FieldTimer>0.f) return;
    FieldTimer=.06f;
    const float Rain=C.Air.Z, Snow=C.Air.W;
    const float Open=1.f-.84f*Rain-.68f*Snow;
    const bool Winter=B.Season==3, Night=B.TimeOfDay==2;
    const float Fade=FieldVolume*.01f*(C.Indoor?.32f:1.f),Bright=Night?.04f:1.f;
    const bool Lake=PlaceKey==TEXT("lake") || PlaceKey==TEXT("shore") || PlaceKey==TEXT("pier") ||
        B.MapId==TEXT("L_kenrokuen") || B.MapId.Contains(TEXT("beach")) || B.MapId.Contains(TEXT("masuho"));
    const bool Water=B.MapId.Contains(TEXT("kazuemachi")) || B.MapId.Contains(TEXT("river")) || B.MapId.Contains(TEXT("asano"));
    const bool Shop=B.MapId==TEXT("L_omicho") || B.MapId==TEXT("L_higashi");
    const bool Road=PlaceKey==TEXT("bus") || PlaceKey==TEXT("slope") || B.MapId==TEXT("L_station");
    const float Levels[]={.23f+.21f*Rain+.105f*Snow,Rain*(C.Indoor?.52f:1.04f),C.Indoor?.8f*Rain:.14f*Rain,
        (.25f+.18f*C.Spring+(B.TimeOfDay==3?.26f:0.f))*Bright*Open*(Winter?.22f:1.f),
        B.Season==1?.435f*Bright*Open:0.f,.27f*(B.Season==1?1.f:C.Autumn+.18f*C.Spring)*Open*(Night?1.f:.38f*C.Dusk),
        Lake?(Winter?.65f:.86f):0,Water?.38f+.086f*Rain:0,Road?(Night?.22f:.4f):0,Shop?.55f*Bright:0};
    for (int32 I=0;I<10;++I) Mix.Targets[I].store(FMath::Max(0.f,Levels[I])*Fade);
    static const TCHAR* Ids[]={TEXT("kaho"),TEXT("ginko"),TEXT("izumi"),TEXT("ceras"),TEXT("megumi"),
                               TEXT("sayaka"),TEXT("rurino"),TEXT("hime")};
    for (int32 I=0;I<8;++I)
        Mix.Targets[35+I].store(SinceRun>=.65f && B.Avatar==Ids[I]?AirVolume*.01f:0.f);
}
