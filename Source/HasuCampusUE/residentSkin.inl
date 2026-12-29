inline float Sat(float X)
{
    return FMath::Clamp(X, 0.f, 1.f);
}
inline void SkinVertex(const FVertex& V, const float* T, bool Robe, bool Cloth, bool IsSkirt, FVector& Position)
{
    const float Hip = T[78], Shoulder = T[79], Radius = T[82];
    const float Roll = T[83], Lean = T[84], Twist = T[85], Sway = T[86], Breath = T[87];
    const float Q = T[88], Run = T[89], Beat = T[90], Hem = T[91], Grip = T[92], Pose = T[93], Wink = T[94];
    const float Amount = V.Digit ? FMath::Lerp(Grip, T[97 + V.Digit], Pose) : Grip;
    const float X = V.X + V.GripX * Amount, Y = V.Y + V.GripY * Amount, Z = V.Z + V.GripZ * Amount;
    float BodyX = X, BodyY = Y, BodyZ = Z, Arms = 0, Legs = 0;
    for (int32 K = 0; K < 4; K += 2)
    {
        const int32 Bone = V.Weight[K];
        if (!Bone)
            continue;
        const float* Row = T + Bone * 4;
        const float Weight = V.Weight[K + 1] * (1.f / 255.f);
        const bool Arm = (Bone - 1) % 5 >= 3;
        if (Arm)
            Arms += Weight;
        else
            Legs += Weight;
        float LocalY = Row[0] * Y - Row[1] * Z + Row[2], LocalZ = Row[1] * Y + Row[0] * Z + Row[3];
        if (Arm && Pose > .0001f)
        {
            const bool Right = Bone > 5;
            const float* IK = T + 44 + ((Right ? 2 : 0) + (Bone % 5 == 0 ? 1 : 0)) * 8;
            const float C = IK[3], S = IK[4], A = IK[5], B = IK[6], Offset = IK[7];
            const float SX = X - T[Right ? 81 : 80], SY = Y - Shoulder, SN = Right ? .29237f : -.29237f;
            const float Across = .9563f * SX + SN * SY, Down = SN * SX - .9563f * SY - Offset,
                        Drop = C * Down - S * Across;
            float Tx = IK[0] + C * Across + S * Down, Ty = IK[1] - A * Drop + B * Z, Tz = IK[2] + B * Drop + A * Z;
            // Explicit hand targets for peace signs and the salute.
            if (Offset != 0.f && Down > Offset - .018f)
            {
                const float L = Down - Offset, Split = T[Right ? 97 : 96], Salute = Right ? T[95] : 0.f;
                const float Strength = Sat((L + .018f) / .038f) * FMath::Max(Split, Salute);
                if (Strength > 0.f)
                {
                    const int32 Tag = (int32(V.Digit) - 1) % 5;
                    const float Spread = Split *
                                         (Tag == 1   ? 1.f
                                          : Tag == 2 ? -1.f
                                                     : 0.f) *
                                         FMath::Max(0.f, L - .065f) * .21f;
                    const float Lateral = Z + Spread * (Right ? 1.f + Wink * .65f : 1.f);
                    float Sin, Cos;
                    FMath::SinCos(&Sin, &Cos, Right ? .71f * Wink : 0.f);
                    const float Hx =
                        Salute > 0.f ? -.90f * L + .43f * Lateral : (Right ? -1.f : 1.f) * Lateral * Cos - L * Sin;
                    const float Hy = Salute > 0.f ? .43f * L + .90f * Lateral : L * Cos - Lateral * Sin;
                    Tx += Strength * (IK[0] + S * Offset + Hx - Tx);
                    Ty += Strength * (IK[1] - A * C * Offset + Hy - Ty);
                    Tz += Strength * (IK[2] + B * C * Offset + Across * (Right ? 1.f : -1.f) - Tz);
                }
            }
            BodyX += Weight * Pose * (Tx - X);
            LocalY += Pose * (Ty - LocalY);
            LocalZ += Pose * (Tz - LocalZ);
        }
        BodyY += Weight * (LocalY - Y);
        BodyZ += Weight * (LocalZ - Z);
    }
    const float H = Hip - Y;
    if (Legs > .3f && !Cloth && H > 0.f && H < .245f && FMath::Abs(BodyX) < .185f)
    {
        const float Limit = .097f + .45f * (Radius - .097f) + H * .27f;
        if (FMath::Abs(BodyZ) > Limit)
            BodyZ = FMath::Sign(BodyZ) * (Limit + .14f * (FMath::Abs(BodyZ) - Limit));
    }
    if (Cloth && H > 0.f && Arms < .1f && Y > .23f && !Robe)
    {
        const float Edge = std::tanh(Z * 16.f), Flap = FMath::Lerp(T[76], T[77], Sat(.5f + BodyX * 5.f));
        const float Spread = FMath::Max3(Edge * T[76], Edge * T[77], 0.f), Coverage = Sat(1.f - Legs);
        BodyZ += Coverage * H * (Flap * .18f + Edge * (Spread * (.57f + Radius - .097f) + .055f * Q) + .046f * Hem);
        if (IsSkirt)
            BodyZ = Z + FMath::Clamp(BodyZ - Z, -H * .54f, H * .54f);
        BodyY += H * (.095f * Spread + .025f * Q) * Coverage;
        BodyX *= 1.f + .026f * Q;
    }
    const float Upper = FMath::Max(Arms, Sat((Y - Hip) / .355f)), Torso = Sat((Y - Hip + .16f) / .27f);
    const float Rz = Roll * Upper, Ry = Twist * (Upper * 1.45f - .45f) * FMath::Max(Arms, Torso), Rx = Lean * Upper;
    if (Arms > 0.f && Pose < .999f)
    {
        const float Reach = Sat((Shoulder - Y) * 2.8f);
        BodyX += (1.f - Pose) * FMath::Sign(BodyX) * Arms * Reach *
                 (.015f + .024f * Run * Q + .012f * Q * FMath::Abs(Beat) -
                  .144f * Run * Q * FMath::Max(0.f, BodyZ - .11f));
    }
    const float DeltaY = BodyY - Hip;
    Position = World(BodyX + Ry * BodyZ - Rz * DeltaY + Sway * (.35f + .65f * Torso),
                     BodyY + Rz * BodyX - Rx * BodyZ - .5f * Rx * Rx * DeltaY + Upper * .004f * Breath,
                     BodyZ + Rx * DeltaY - Ry * BodyX);
}

void Morph(FPart& Part, const FPose& Pose, bool Transition, float Dt)
{
    if (Transition)
    {
        Part.Previous = Part.Positions;
        Part.Fade = 0.f;
    }
    Part.Fade = FMath::Min(1.f, Part.Fade + Dt * 6.f);
    for (int32 I = 0; I < Part.Rest.Num(); ++I)
    {
        const auto& V = Part.Rest[I];
        Part.Positions[I] = World(V.X, V.Y, V.Z);
    }
    const bool Smile = Pose.Mood == TEXT("wink-smile-r");
    for (const auto& Pair : Pose.Face)
    {
        const auto* Data = Part.Expressions.Find(Pair.Key);
        if (!Data || Pair.Value <= 0.f)
            continue;
        const bool Closed = Pair.Key == TEXT("@smile-close");
        const bool Wink = Smile && (Closed || Pair.Key == TEXT("@smile"));
        const bool Brow = Part.Name == TEXT("Brow");
        if (Wink && Brow && Closed)
            continue;
        for (const auto& Offset : *Data)
        {
            const float Strength =
                (Wink && !Brow) ? Sat(.5f + (Closed ? 50.f : -50.f) * Part.Rest[Offset.Index].X) : Pair.Value;
            Part.Positions[Offset.Index] += World(Offset.X, Offset.Y, Offset.Z) * Strength;
        }
    }
    if (Part.Fade < 1.f && Part.Previous.Num() == Part.Positions.Num())
    {
        for (int32 I = 0; I < Part.Positions.Num(); ++I)
            Part.Positions[I] = FMath::Lerp(Part.Previous[I], Part.Positions[I], Part.Fade);
    }
}
