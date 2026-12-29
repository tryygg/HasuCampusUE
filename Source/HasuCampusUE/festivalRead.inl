// Static decorations and walk masks belong to the two original festival
// interiors. Each floor uses its authored frame. The outdoor stage is separate.
namespace WalkFestival
{
using namespace WalkResidents;
struct FDisplayVertex
{
    float X, Y, Z, U, V;
    uint8 Shade, Window, Lamp, Pane, R, G, B, A;
};
static_assert(sizeof(FDisplayVertex) == 28, "Festival stream");
struct FDisplayPiece
{
    bool Glass = false;
    FString Atlas;
    TArray<FVector> Positions, Normals;
    TArray<FVector2D> UV, Light, Glow;
    TArray<FColor> Albedo;
    TArray<int32> Indices;
};
struct FDecor
{
    bool Valid = false;
    TMap<FString, TArray<FDisplayPiece>> Parts;
    TMap<FString, TArray<FImage>> Atlases;
};
struct FLayout
{
    FString Name;
    FTransform Frame = FTransform::Identity;
    TArray<uint8> Blocked;
    int32 Width = 0, Depth = 0;
    float West = 0, North = 0;
    bool Plain = false;
    bool Contains(const FVector& Feet) const
    {
        const FVector Local = Frame.InverseTransformPosition(Feet);
        if (FMath::Abs(Local.Z) > 172.)
            return false;
        const int32 X = FMath::FloorToInt((Local.X * .01 - West) * 20.);
        const int32 Z = FMath::FloorToInt((Local.Y * .01 - North) * 20.);
        if (X < 0 || X >= Width || Z < 0 || Z >= Depth)
            return false;
        const int32 Index = Z * Width + X;
        return (Blocked[Index >> 3] & (1 << (Index & 7))) != 0;
    }
};
FString Directory()
{
    return FPaths::ProjectContentDir() / TEXT("WalkUI/Festival");
}
bool Grid(FLayout& Layout)
{
    FReader R;
    const auto Path = Directory() / (Layout.Name + TEXT(".floor"));
    if (!FFileHelper::LoadFileToArray(R.Bytes, *Path) || !R.Read(&Layout.Width, 4) || !R.Read(&Layout.Depth, 4) ||
        !R.Read(&Layout.West, 4) || !R.Read(&Layout.North, 4))
        return false;
    if (Layout.Width < 1 || Layout.Depth < 1 || Layout.Width > 4096 || Layout.Depth > 4096 ||
        !FMath::IsFinite(Layout.West) || !FMath::IsFinite(Layout.North))
        return false;
    return R.List(Layout.Blocked, (Layout.Width * Layout.Depth + 7) / 8);
}
bool ReadSections(const FString& Name, FDecor& Result)
{
    if (Result.Parts.Contains(Name))
        return true;
    auto& List = Result.Parts.FindOrAdd(Name);
    FReader Reader;
    const auto File = Directory() / (Name + TEXT(".wmesh"));
    if (!FFileHelper::LoadFileToArray(Reader.Bytes, *File))
        return false;
    uint32 Magic, Parts;
    if (!Reader.Number(Magic) || Magic != 0x31465348 || !Reader.Number(Parts) || Parts == 0 || Parts > 96)
        return false;
    for (uint32 J = 0; J < Parts; J++)
    {
        auto& Part = List.AddDefaulted_GetRef();
        TArray<FDisplayVertex> Buffer;
        uint32 Flag, N, NumIndices;
        if (!Reader.Word(Part.Atlas) || !LocalKey(Part.Atlas) || !Reader.Number(Flag) || !Reader.Number(N) ||
            !Reader.Number(NumIndices) || N > 280000 || NumIndices > 1500000 || NumIndices % 3 ||
            !Reader.List(Buffer, N) || !Reader.List(Part.Indices, NumIndices))
            return false;
        Part.Glass = Flag != 0;
        Part.Positions.Reserve(N);
        Part.Normals.SetNumZeroed(N);
        Part.UV.Reserve(N);
        Part.Light.Reserve(N);
        Part.Glow.Reserve(N);
        Part.Albedo.Reserve(N);
        for (const auto& V : Buffer)
        {
            if (!(FMath::Abs(V.X) + FMath::Abs(V.Y) + FMath::Abs(V.Z) < 200.f) ||
                !(FMath::Abs(V.U) + FMath::Abs(V.V) < 10000.f))
                return false;
            Part.Positions.Emplace(V.X * 100., V.Z * 100., V.Y * 100.);
            Part.UV.Emplace(V.U, V.V);
            Part.Light.Emplace(V.Shade / 255., V.Window / 255.);
            Part.Glow.Emplace(V.Lamp / 255., V.Pane / 255.);
            Part.Albedo.Emplace(V.R, V.G, V.B, V.A);
        }
        for (int32 I = 0; I < Part.Indices.Num(); I += 3)
        {
            const uint32 A = Part.Indices[I], B = Part.Indices[I + 1], C = Part.Indices[I + 2];
            if (A >= N || B >= N || C >= N)
                return false;
            const auto& P = Part.Positions;
            const auto Normal = (P[B] - P[A]) ^ (P[C] - P[A]);
            Part.Normals[A] += Normal;
            Part.Normals[B] += Normal;
            Part.Normals[C] += Normal;
            Swap(Part.Indices[I + 1], Part.Indices[I + 2]);
        }
        for (auto& Normal : Part.Normals)
            if (!Normal.Normalize())
                Normal = FVector::UpVector;
        if (!Part.Glass)
            Result.Atlases.FindOrAdd(Part.Atlas);
    }
    return Reader.Cursor == Reader.Bytes.Num();
}
TSharedPtr<FDecor, ESPMode::ThreadSafe> Load(const TArray<FString>& Names, IImageWrapperModule& Reader)
{
    auto Result = MakeShared<FDecor, ESPMode::ThreadSafe>();
    for (const auto& Name : Names)
        if (!ReadSections(Name, *Result))
            return Result;
    for (auto& Entry : Result->Atlases)
    {
        if (Entry.Key == TEXT("white"))
        {
            FImage& Image = Entry.Value.AddDefaulted_GetRef();
            Image.Init(1, 1, ERawImageFormat::BGRA8, EGammaSpace::sRGB);
            Image.RawData.Init(255, 4);
        }
        else if (!Decode(Entry.Key, Reader, Entry.Value, Directory()))
            return Result;
    }
    Result->Valid = true;
    return Result;
}
} // namespace WalkFestival
