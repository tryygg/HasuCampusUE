#include "WalkResidents.h"
#include <cmath>
#include "HAL/FileManager.h"
#include "Modules/ModuleManager.h"
#include "Async/Async.h"
#include "Components/CapsuleComponent.h"
#include "Dom/JsonObject.h"
#include "Engine/Engine.h"
#include "Engine/Texture2D.h"
#include "Engine/World.h"
#include "GameFramework/Character.h"
#include "IImageWrapperModule.h"
#include "ImageCore.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "ProceduralMeshComponent.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "TextureResource.h"
#include "UObject/StrongObjectPtr.h"

DEFINE_LOG_CATEGORY_STATIC(LogResidents, Log, All);
namespace WalkResidents
{
constexpr int32 PoseSize = 116;
struct FPose
{
    // Classic two-influence skinning, two arms with an upper and lower IK
    // transform, gait and cloth factors, ten finger curls, head and root.
    float Frame[PoseSize]{};
    TArray<TPair<FString, float>> Face;
    FString Mood;
};
struct FSpot
{
    FVector Feet = FVector::ZeroVector;
    double Yaw = 0., Height = 1.5;
    TSet<FString> Fits;
};
struct FVertex
{
    float X, Y, Z, U, V, GripX, GripY, GripZ;
    uint8 Weight[4], Digit, Pad[3];
};
struct FDelta
{
    uint32 Index;
    float X, Y, Z;
};
static_assert(sizeof(FVertex) == 40 && sizeof(FDelta) == 16, "Wardrobe stream layout");
enum EPartFlags : uint32
{
    Head = 1,
    Skirt = 2,
    Drape = 4,
    Shine = 8,
    Skin = 16
};
struct FPart
{
    FString Name, Atlas;
    uint32 Flags = 0;
    int32 Section = 0;
    TArray<FVertex> Rest;
    TArray<int32> Indices;
    TArray<FVector> Positions, Normals, Previous;
    TArray<FVector2D> UV;
    TMap<FString, TArray<FDelta>> Expressions;
    float Fade = 1.f;
};
struct FOutfit
{
    TArray<FPart> Parts;
    TMap<FString, TArray<FImage>> Images;
    int64 TextureBytes = 0;
    FString Fit;
    bool Valid = false;
};

FString Root()
{
    return FPaths::ProjectContentDir() / TEXT("WalkUI/People");
}
bool LocalKey(const FString& Str)
{
    if (Str.IsEmpty() || Str.Len() > 64)
        return false;
    for (TCHAR C : Str)
        if (!((C >= 'a' && C <= 'z') || (C >= '0' && C <= '9')))
            return false;
    return true;
}
FVector World(float X, float Y, float Z)
{
    // Three's actor has a mirrored local X. Source metres become UE cm.
    return FVector(-X, Z, Y) * 100.;
}
struct FReader
{
    TArray<uint8> Bytes;
    int32 Cursor = 0;
    bool Read(void* Out, int32 Count)
    {
        if (Count < 0 || Count > Bytes.Num() - Cursor)
            return false;
        FMemory::Memcpy(Out, Bytes.GetData() + Cursor, Count);
        Cursor += Count;
        return true;
    }
    bool Number(uint32& N)
    {
        return Read(&N, sizeof(N));
    }
    bool Word(FString& Word)
    {
        uint32 N = 0;
        ANSICHAR Temp[161]{};
        if (!Number(N) || !N || N > 159 || !Read(Temp, N))
            return false;
        Word = UTF8_TO_TCHAR(Temp);
        return Word.Len() == int32(N);
    }
    template <typename T> bool List(TArray<T>& Out, int32 Count)
    {
        if (Count <= 0 || Count > (Bytes.Num() - Cursor) / int32(sizeof(T)))
            return false;
        Out.SetNumUninitialized(Count);
        return Read(Out.GetData(), Count * int32(sizeof(T)));
    }
};
bool MeshFile(const FString& File, FOutfit& Target)
{
    FReader R;
    const int64 Length = IFileManager::Get().FileSize(*File);
    if (Length < 8 || Length > 32 * 1024 * 1024 || !FFileHelper::LoadFileToArray(R.Bytes, *File))
        return false;
    uint32 Magic, Count;
    if (!R.Number(Magic) || Magic != 0x32555348 || !R.Number(Count) || !Count || Count > 80)
        return false;
    for (uint32 I = 0; I < Count; ++I)
    {
        auto& Part = Target.Parts.AddDefaulted_GetRef();
        uint32 V, N, M;
        if (!R.Word(Part.Name) || !R.Word(Part.Atlas) || Part.Atlas.Len() != 64 || !LocalKey(Part.Atlas) ||
            !R.Number(Part.Flags) || Part.Flags > 31 || !R.Number(V) || V > 150000 || !R.Number(N) || N > 900000 ||
            N % 3 || !R.List(Part.Rest, V) || !R.List(Part.Indices, N) || !R.Number(M) || M > 512)
            return false;
        Part.Positions.Reserve(V);
        Part.UV.Reserve(V);
        for (const auto& A : Part.Rest)
        {
            if (A.Weight[0] > 10 || A.Weight[2] > 10 || A.Digit > 10 ||
                !(FMath::Abs(A.X) + FMath::Abs(A.Y) + FMath::Abs(A.Z) < 20.f) ||
                !(FMath::Abs(A.GripX) + FMath::Abs(A.GripY) + FMath::Abs(A.GripZ) < 5.f) ||
                !(FMath::Abs(A.U) + FMath::Abs(A.V) < 1e4f))
                return false;
            Part.UV.Emplace(A.U, A.V);
            Part.Positions.Add(World(A.X, A.Y, A.Z));
        }
        Part.Normals.SetNumZeroed(V);
        for (int32 J = 0; J < Part.Indices.Num(); J += 3)
        {
            const uint32 A = Part.Indices[J], B = Part.Indices[J + 1], C = Part.Indices[J + 2];
            if (A >= V || B >= V || C >= V)
                return false;
            const auto& P = Part.Positions;
            const FVector Normal = (P[B] - P[A]) ^ (P[C] - P[A]);
            Part.Normals[A] += Normal;
            Part.Normals[B] += Normal;
            Part.Normals[C] += Normal;
            Swap(Part.Indices[J + 1], Part.Indices[J + 2]);
        }
        for (auto& Normal : Part.Normals)
            if (!Normal.Normalize())
                Normal = FVector::UpVector;
        for (uint32 J = 0; J < M; ++J)
        {
            FString Key;
            uint32 Size;
            if (!R.Word(Key) || !R.Number(Size) || Size > V)
                return false;
            auto& Entries = Part.Expressions.FindOrAdd(Key);
            if (!R.List(Entries, Size))
                return false;
            for (const FDelta& D : Entries)
                if (D.Index >= V || !(FMath::Abs(D.X) + FMath::Abs(D.Y) + FMath::Abs(D.Z) < 5))
                    return false;
        }
        Target.Images.FindOrAdd(Part.Atlas);
    }
    return R.Cursor == R.Bytes.Num();
}
bool Decode(const FString& Key, IImageWrapperModule& Reader, TArray<FImage>& Mips, const FString& Folder = Root())
{
    TArray<uint8> Src;
    const FString Name = Folder / TEXT("Atlas") / (Key + TEXT(".png"));
    if (!FFileHelper::LoadFileToArray(Src, *Name) || Src.Num() < 32 || Src.Num() > 48 * 1024 * 1024)
        return false;
    // Check the PNG dimensions before invoking the decoder.
    auto Dim = [&](int32 I)
    { return (uint32(Src[I]) << 24) | (uint32(Src[I + 1]) << 16) | (uint32(Src[I + 2]) << 8) | Src[I + 3]; };
    if (Dim(0) != 0x89504e47 || Dim(12) != 0x49484452 || Dim(16) > 4096 || Dim(20) > 4096)
        return false;
    Mips.Reserve(14);
    auto& Top = Mips.AddDefaulted_GetRef();
    if (!Reader.DecompressImage(Src.GetData(), Src.Num(), Top) || Top.NumSlices != 1)
        return false;
    Top.ChangeFormat(ERawImageFormat::BGRA8, EGammaSpace::sRGB);
    // Build in linear light on a worker. Distant hair strands and uniform
    // embroidery get filtered while close-ups retain the original top mip.
    if (FMath::IsPowerOfTwo(Top.SizeX) && FMath::IsPowerOfTwo(Top.SizeY))
    {
        while (Mips.Last().SizeX > 1 || Mips.Last().SizeY > 1)
        {
            const FImage& From = Mips.Last();
            FImage Next;
            From.ResizeTo(Next, FMath::Max(1, From.SizeX / 2), FMath::Max(1, From.SizeY / 2), ERawImageFormat::BGRA8,
                          EGammaSpace::sRGB);
            Mips.Add(MoveTemp(Next));
        }
    }
    return true;
}
UTexture2D* Upload(TArray<FImage>& Images)
{
    if (!Images.Num())
        return nullptr;
    const auto& Top = Images[0];
    UTexture2D* Texture = UTexture2D::CreateTransient(Top.SizeX, Top.SizeY, PF_B8G8R8A8, NAME_None, Top.RawData);
    if (!Texture)
        return nullptr;
    auto& Mips = Texture->GetPlatformData()->Mips;
    for (int32 I = 1; I < Images.Num(); ++I)
    {
        const auto& Img = Images[I];
        auto* Mip = new FTexture2DMipMap;
        Mip->SizeX = Img.SizeX;
        Mip->SizeY = Img.SizeY;
        Mip->SizeZ = 1;
        Mip->BulkData.Lock(LOCK_READ_WRITE);
        FMemory::Memcpy(Mip->BulkData.Realloc(Img.RawData.Num()), Img.RawData.GetData(), Img.RawData.Num());
        Mip->BulkData.Unlock();
        Mips.Add(Mip);
    }
    Texture->SRGB = true;
    Texture->NeverStream = true;
    Texture->AddressX = TA_Wrap;
    Texture->AddressY = TA_Wrap;
    Texture->Filter = TF_Default;
    Texture->LODGroup = TEXTUREGROUP_Character;
    Texture->UpdateResource();
    return Texture;
}

#include "residentSkin.inl"
#include "residentActor.inl"
#include "Misc/ConfigCacheIni.h"
#include "residentMotion.inl"
#include "residentWorld.inl"
#include "festivalRead.inl"
#include "festivalFlow.inl"
