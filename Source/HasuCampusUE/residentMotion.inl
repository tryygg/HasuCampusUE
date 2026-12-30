namespace WalkResidents
{
using FDoc = TSharedPtr<FJsonObject>;
static FDoc LoadMotionTable(const FString& File)
{
    FString S;
    FDoc Table;
    if (FFileHelper::LoadFileToString(S, *File))
        FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(S), Table);
    return Table;
}
static FString Field(const FDoc& D, const FString& Key)
{
    FString S;
    if (D)
        D->TryGetStringField(Key, S);
    return S;
}
struct FMovement
{
    FString Fit, Mood, Gesture, Mouth;
    FDoc Clip;
    double Dir = 0, Phase = 0, Speed = 0, Run = 0, Clock = 0, Stamp = -1, Hem = 0;
    void Restore(const FString& Id, const FSpot& Spot)
    {
        Fit = Id == TEXT("maika") ? TEXT("1001") : TEXT("2007");
        Mood = Id == TEXT("hime") ? TEXT("normal-01") : TEXT("normal");
        Gesture = TEXT("idle");
        Mouth = TEXT("auto");
        Dir = Spot.Yaw;
        const FString Section = TEXT("Campus.") + Id;
        FString Saved;
        if (GConfig->GetString(*Section, TEXT("服装"), Saved, GGameUserSettingsIni) && Spot.Fits.Contains(Saved))
            Fit = Saved;
        GConfig->GetString(*Section, TEXT("表情"), Mood, GGameUserSettingsIni);
        GConfig->GetString(*Section, TEXT("姿势"), Gesture, GGameUserSettingsIni);
        GConfig->GetString(*Section, TEXT("嘴型"), Mouth, GGameUserSettingsIni);
        LoadClip();
    }
    void LoadClip()
    {
        Clock = 0;
        Clip.Reset();
        if (Gesture == TEXT("idle"))
            return;
        const int32 Page = FCString::Atoi(*Gesture.Left(5)) % 32;
        FDoc Table = LoadMotionTable(Root() / FString::Printf(TEXT("Steps/%d.json"), Page));
        const FDoc* Row = nullptr;
        if (Table && Table->TryGetObjectField(Gesture, Row))
            Clip = *Row;
    }
    static float Sample(const TArray<TSharedPtr<FJsonValue>>& Rows, double Phase0, int Column)
    {
        if (!Rows.Num())
            return 0;
        const double Pos = FMath::Frac(Phase0) * Rows.Num();
        int32 I = FMath::FloorToInt(Pos) % Rows.Num();
        const auto V = [&](int32 Index)
        {
            const auto& R = Rows[Index]->AsArray();
            return R.IsValidIndex(Column) ? R[Column]->AsNumber() : 0.;
        };
        return float(FMath::Lerp(V(I), V((I + 1) % Rows.Num()), FMath::Frac(Pos)));
    }
    void Animate(FResident& Actor, const FDoc& Tables, const FDoc& Meta, ACharacter* Walker, bool Active,
                 bool First)
    {
        const double Now = FPlatformTime::Seconds();
        if (!Meta || (!Active && Now - Stamp < .033 && Fit == Actor.Wanted))
            return;
        const double Dt = FMath::Clamp(Now - Stamp, .001, .08);
        Stamp = Now;
        const auto Joint = Meta->GetObjectField(TEXT("fits"))->GetObjectField(Fit);
        if (!Joint)
            return;
        auto At = [&](const TCHAR* Key, int I = 1) { return Joint->GetArrayField(Key)[I]->AsNumber(); };
        const double Hip = At(TEXT("LUpLeg")), Shoulder = At(TEXT("LArm"));
        const FVector Vel = Walker->GetVelocity();
        const double Mps = Active ? Vel.Size2D() * .01 : 0.;
        const bool Moving = Mps > .04;
        Speed = FMath::FInterpTo(Speed, Moving ? 1. : 0., Dt, 11.);
        Run = FMath::FInterpTo(Run, Mps > 2.35 ? 1. : 0., Dt, 8.);
        const double Q = Speed * Speed * (3. - 2. * Speed);
        if (Active && (First || Moving))
        {
            const double Aim = First ? FMath::DegreesToRadians(90. - Walker->GetControlRotation().Yaw)
                                     : FMath::Atan2(Vel.X, Vel.Y);
            Dir += FMath::UnwindRadians(Aim - Dir) * (First ? 1. : 1. - FMath::Exp(-12. * Dt));
        }
        bool Robe = Fit == TEXT("2019");
        Phase = FMath::Frac(Phase + Mps * Dt / ((1.28 + 1.29 * Run) * Hip / .82 * (Robe ? .79 : 1.)));
        auto& Pose = Actor.Latest;
        float* T = Pose.Frame;
        FMemory::Memzero(T, sizeof(Pose.Frame));
        T[0] = 1;
        int Bone = 0;
        auto JointRow = [&](int Parent, double Angle, double Y)
        {
            float* R = T + 4 * Parent;
            float* D = T + 4 * (++Bone);
            D[0] = FMath::Cos(Angle);
            D[1] = FMath::Sin(Angle);
            D[2] = R[2] + (R[0] - D[0]) * Y;
            D[3] = R[3] + (R[1] - D[1]) * Y;
        };
        const auto& WalkRows = Tables->GetArrayField(TEXT("walk"));
        const auto& RunRows = Tables->GetArrayField(TEXT("run"));
        double Lift = 0;
        for (int I = 0; I < 2; I++)
        {
            int Base = I * 5;
            auto Angle = [&](int N, double W, double R, double Bias = 0.)
            {
                return Q * FMath::Lerp(W * Sample(WalkRows, Phase + .29, I * 4 + N),
                                       R * Sample(RunRows, Phase, I * 4 + N) + Bias, Run);
            };
            double Thigh = Angle(0, .88, .73) * (Robe ? .65 : 1.), Shin = Angle(1, .88, .76) * (Robe ? .65 : 1.);
            JointRow(0, Thigh, Hip);
            JointRow(Base + 1, Shin, At(I ? TEXT("RLeg") : TEXT("LLeg")));
            JointRow(Base + 2, FMath::Max(-.16, Shin - .24) * .62, At(I ? TEXT("RFoot") : TEXT("LFoot")));
            double Arm = At(I ? TEXT("RArm") : TEXT("LArm"), 0);
            double Length = FMath::Abs(At(I ? TEXT("RForeArm") : TEXT("LForeArm"), 0) - Arm);
            JointRow(0, Angle(2, .85, .77, -.16) + .04 * (1 - Q), Shoulder);
            JointRow(Base + 4, Angle(3, .84, .86, -.29) - .16 * (1 - Q), Shoulder - Length * .956);
            T[76 + I] = -FMath::Sin(Thigh);
            T[80 + I] = Arm;
            Lift = FMath::Max(Lift, -double(T[(Base + 3) * 4 + 2]) + .116 * FMath::Abs(T[(Base + 3) * 4 + 1]));
        }
        const double Beat = FMath::Sin(2. * UE_DOUBLE_PI * Phase);
        Hem = FMath::FInterpTo(Hem, Beat * Q, Dt, 15.);
        T[78] = Hip;
        T[79] = Shoulder;
        T[82] = .097f;
        T[83] = .035 * Q * FMath::Cos(2. * UE_DOUBLE_PI * Phase);
        const auto& Breath = Tables->GetArrayField(TEXT("breath"));
        T[87] = Breath[int64(Now * 30) % Breath.Num()]->AsNumber();
        T[84] = .012 + .006 * T[87] + Q * .08 * Run;
        T[85] = .06 * Beat * Q;
        T[88] = Q;
        T[89] = Run;
        T[90] = Beat;
        T[91] = Hem;
        T[92] = .27 + .24 * Q + .48 * Q * Run;
        if (Clip)
        {
            Clock += Dt * 15.;
            const TArray<TSharedPtr<FJsonValue>>* Rows = nullptr;
            if (Clip->TryGetArrayField(TEXT("l"), Rows) && Rows->Num())
            {
                double P[25];
                for (int I = 0; I < 25; I++)
                    P[I] = Sample(*Rows, Clock / Rows->Num(), I);
                T[93] = 1 - Q;
                T[94] = Gesture == TEXT("03831") ? 1 : 0;
                T[95] = Gesture == TEXT("06006") ? 1 : 0;
                for (int I = 0; I < 2; I++)
                {
                    double Arm = T[80 + I],
                           Len = FMath::Max(.05, FMath::Abs(At(I ? TEXT("RForeArm") : TEXT("LForeArm"), 0) - Arm));
                    FVector Goal(P[3 * I] * Hip - Arm, (1 + P[3 * I + 1]) * Hip - Shoulder, P[3 * I + 2] * Hip);
                    FVector Axis = Goal.GetSafeNormal(), Pole(I ? .52 : -.52, -1., -.55);
                    double Half = FMath::Min(.999 * Len, Goal.Size() * .5);
                    FVector Elbow = Axis * Half + (Pole - Axis * FVector::DotProduct(Axis, Pole)).GetSafeNormal() *
                                                      FMath::Sqrt(Len * Len - Half * Half);
                    for (int J = 0; J < 2; J++)
                    {
                        FVector V = J ? Axis * (2 * Half) - Elbow : Elbow, A = J ? Elbow : FVector::ZeroVector;
                        float* D = T + 44 + (I * 2 + J) * 8;
                        D[0] = Arm + A.X;
                        D[1] = Shoulder + A.Y;
                        D[2] = A.Z;
                        double Pitch = FMath::Atan2(V.Z, -V.Y),
                               Angle = FMath::Asin(FMath::Clamp(V.X / Len, -1., 1.));
                        D[3] = FMath::Cos(Angle);
                        D[4] = FMath::Sin(Angle);
                        D[5] = FMath::Cos(Pitch);
                        D[6] = FMath::Sin(Pitch);
                        D[7] = J ? Len : 0;
                    }
                    int K = 17 + I * 4;
                    T[96 + I] = Sat((FMath::Min(P[K], P[K + 1]) - P[K + 2] - .55) * .9);
                    for (int J = 0; J < 5; J++)
                        T[98 + I * 5 + J] = Sat((.81 - P[J ? K + J - 1 : K + 2]) * .55);
                }
                T[108] = P[12] * .28 * T[93];
                T[110] = P[13] * .26 * T[93];
            }
        }
        T[108] += T[84] * .32;
        T[109] = T[85] * .32;
        T[110] += T[83] * .48;
        const double Neck = Meta->GetNumberField(TEXT("height")) - .105;
        T[111] = -T[83] * (Neck - Hip) + FMath::Sin(T[110]) * Neck;
        T[112] = Neck * (1. - FMath::Cos(T[110]) * FMath::Cos(T[108])) + .004 * T[87];
        T[113] = T[84] * (Neck - Hip) - FMath::Sin(T[108]) * Neck;
        T[114] = Lift;
        T[115] = Dir;
        const auto& Faces = Meta->GetObjectField(TEXT("faces"));
        FString Art = Field(Faces->GetObjectField(TEXT("aliases")), Mood);
        FString Closed = Field(Faces->GetObjectField(TEXT("blinks")), Mood);
        FString Lip = Field(Faces->GetObjectField(TEXT("defaults")), Mood);
        if (Lip.IsEmpty())
            Lip = Field(Faces->GetObjectField(TEXT("defaults")), TEXT("normal"));
        if (Mouth!=TEXT("auto") && Mouth.StartsWith(TEXT(":"))) Lip=Mouth;
        double Blink =
            Closed.IsEmpty() ? 0. : FMath::Clamp(1. - FMath::Abs(FMath::Fmod(Now, 4.3) - .11) / .11, 0., 1.);
        Pose.Face.Reset();
        Pose.Face.Emplace(Art.IsEmpty() ? Mood : Art, 1. - Blink);
        if (Blink > 0)
            Pose.Face.Emplace(Closed, Blink);
        if (!Lip.IsEmpty())
            Pose.Face.Emplace(Lip, 1.f);
        Pose.Mood = Mood;
        Actor.Wanted = Fit;
        Actor.Dirty = true;
    }
};
} // namespace WalkResidents
