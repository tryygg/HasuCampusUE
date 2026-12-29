#include "WalkBridge.h"
#include "WalkResidents.h"
#include "CollisionShape.h"
#include "SWebBrowserView.h"
#include "IWebBrowserWindow.h"
#include "WebBrowserModule.h"
#include "Engine/LocalPlayer.h"
#include "Components/AudioComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Engine/ExponentialHeightFog.h"
#include "Materials/MaterialParameterCollection.h"
#include "Kismet/KismetMaterialLibrary.h"
#include "Engine/Texture2D.h"
#include "Misc/CoreDelegates.h"
#include "Misc/DateTime.h"
#include "Containers/StringConv.h"
#include "Misc/CommandLine.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Camera/PlayerCameraManager.h"
#include "Components/CapsuleComponent.h"
#include "Components/LightComponent.h"
#include "Engine/DirectionalLight.h"
#include "Engine/Engine.h"
#include "Engine/GameInstance.h"
#include "Engine/GameViewportClient.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "Framework/Application/SlateApplication.h"
#include "Framework/Application/IInputProcessor.h"
#include "InputCoreTypes.h"
#include "GameFramework/Character.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/GameUserSettings.h"
#include "GameFramework/HUD.h"
#include "GameFramework/PlayerController.h"
#include "Kismet/GameplayStatics.h"
#include "Misc/Base64.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Policies/CondensedJsonPrintPolicy.h"
#include "Serialization/JsonWriter.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "UObject/UnrealType.h"
#include "IImageWrapper.h"
#include "IImageWrapperModule.h"
#include "UnrealClient.h"
#include "Slate/SceneViewport.h"
#include "Widgets/SWindow.h"

DEFINE_LOG_CATEGORY_STATIC(LogCampusUI, Log, All);
namespace Walk
{
using Json = TSharedPtr<FJsonObject>;
static FString Text(const Json& Object, const TCHAR* Key)
{
    FString Value;
    if (Object)
        Object->TryGetStringField(Key, Value);
    return Value;
}
static bool Bool(const Json& Object, const TCHAR* Key)
{
    bool Value = false;
    if (Object)
        Object->TryGetBoolField(Key, Value);
    return Value;
}
static double Value(const Json& Object, const TCHAR* Key, double Fallback = 0.)
{
    double X = Fallback;
    return Object && Object->TryGetNumberField(Key, X) && FMath::IsFinite(X) ? X : Fallback;
}
template <class Property> static auto Read(UObject* Object, FName Key)
{
    auto* Field = Object ? FindFProperty<Property>(Object->GetClass(), Key) : nullptr;
    using V = decltype(Field->GetPropertyValue_InContainer(Object));
    return Field ? Field->GetPropertyValue_InContainer(Object) : V{};
}
template <class Property, class ValueType> static void Set(UObject* Object, FName Key, ValueType Val)
{
    if (Object)
    {
        if (auto* Field = FindFProperty<Property>(Object->GetClass(), Key))
        {
            Field->SetPropertyValue_InContainer(Object, Val);
            return;
        }
    }
    UE_LOG(LogCampusUI, Warning, TEXT("No property for %s"), *Key.ToString());
}
static bool Event(UObject* Object, const TCHAR* Key)
{
    auto* Fn = Object ? Object->FindFunction(FName(Key)) : nullptr;
    if (!Fn || Fn->NumParms)
    {
        UE_LOG(LogCampusUI, Warning, TEXT("Missing event %s"), Key);
        return false;
    }
    Object->ProcessEvent(Fn, nullptr);
    return true;
}
static FString JsonText(const Json& Object)
{
    FString Output;
    auto Writer = TJsonWriterFactory<TCHAR, TCondensedJsonPrintPolicy<TCHAR>>::Create(&Output);
    FJsonSerializer::Serialize(Object.ToSharedRef(), Writer);
    return Output;
}
static FString Files()
{
    return FPaths::ConvertRelativePathToFull(FPaths::ProjectContentDir() / TEXT("WalkUI"));
}
static FString Address()
{
    FString Filename = Files() / TEXT("index.html");
    FPaths::NormalizeFilename(Filename);
    // CEF canonicalizes file URLs before OnBeforeNavigation. Use escaped
    // UTF-8 even if the portable folder contains spaces or Chinese text.
    FString Url(TEXT("file:///"));
    const FTCHARToUTF8 Encoded(*Filename);
    const TCHAR Hex[] = TEXT("0123456789ABCDEF");
    for (int32 i = 0; i < Encoded.Length(); ++i)
    {
        const uint8 C = uint8(Encoded.Get()[i]);
        if ((C >= 'a' && C <= 'z') || (C >= 'A' && C <= 'Z') || (C >= '0' && C <= '9') || C == '/' || C == ':' ||
            C == '_' || C == '.' || C == '-' || C == '~' || C == '(' || C == ')' || C == '!' || C == '&' ||
            C == '+' || C == ',' || C == '@' || C == 36 || C == 39 || C == '=' || C == ';')
            Url.AppendChar(TCHAR(C));
        else
        {
            Url.AppendChar('%');
            Url.AppendChar(Hex[C >> 4]);
            Url.AppendChar(Hex[C & 15]);
        }
    }
    return Url;
}
} // namespace Walk
using namespace Walk;

// A held movement key belongs to the game viewport only. Returning false
// lets the original web controls see the same event (shortcuts, IME and audio).
// No process-wide or OS keyboard hooks are installed.
struct FWalkKeys final : IInputProcessor
{
    explicit FWalkKeys(const TSharedPtr<SWebBrowserView>& View) : Panel(View) {}
    TWeakPtr<SWebBrowserView> Panel;
    TSet<FKey> Held;
    bool Paused = true;
    bool OwnsFocus() const
    {
        const auto View = Panel.Pin();
        return View && View->HasAnyUserFocusOrFocusedDescendants();
    }
    virtual void Tick(const float, FSlateApplication&, TSharedRef<ICursor>) override
    {
        if (!Held.IsEmpty() && (Paused || !OwnsFocus()))
            Held.Reset();
    }
    virtual bool HandleKeyDownEvent(FSlateApplication&, const FKeyEvent& Event) override
    {
        const FKey K = Event.GetKey();
        if (Paused || Event.IsAltDown() || Event.IsCommandDown() || !OwnsFocus())
            return false;
        if (K == EKeys::LeftControl || K == EKeys::RightControl)
        {
            Held.Add(K);
            return false;
        }
        if (Event.IsControlDown())
            return false;
        if (K == EKeys::W || K == EKeys::A || K == EKeys::S || K == EKeys::D || K == EKeys::Left ||
            K == EKeys::Right || K == EKeys::Up || K == EKeys::Down || K == EKeys::LeftShift ||
            K == EKeys::RightShift || K == EKeys::SpaceBar)
            Held.Add(K);
        return false;
    }
    virtual bool HandleKeyUpEvent(FSlateApplication&, const FKeyEvent& Event) override
    {
        Held.Remove(Event.GetKey());
        return false;
    }
    double Axis(const FKey& Pos, const FKey& Neg) const
    {
        return double(Held.Contains(Pos)) - double(Held.Contains(Neg));
    }
    virtual const TCHAR* GetDebugName() const override
    {
        return TEXT("Campus movement");
    }
};
#include "bridgeStartup.inl"
#include "bridgeScene.inl"
#include "bridgeCamera.inl"
#include "bridgePeople.inl"
#include "bridgeActions.inl"
