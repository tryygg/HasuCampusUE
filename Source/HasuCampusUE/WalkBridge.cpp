#include "WalkBridge.h"
#include "WalkResidents.h"
#include "ProceduralMeshComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/VolumetricCloudComponent.h"
#include "Engine/StaticMesh.h"
#include "Widgets/Layout/SDPIScaler.h"
#include "Widgets/SLeafWidget.h"
#include "Rendering/DrawElements.h"
#include "Fonts/FontMeasure.h"
#include "Async/Async.h"
#include "CollisionShape.h"
#include "Widgets/SOverlay.h"
#include "Widgets/Layout/SScaleBox.h"
#include "Widgets/Layout/SConstraintCanvas.h"
#include "Widgets/Images/SImage.h"
#include "Widgets/Layout/SBorder.h"
#include "Widgets/Layout/SScrollBox.h"
#include "Widgets/Layout/SBox.h"
#include <atomic>
#include "IMediaEventSink.h"
#include "Widgets/Input/SSlider.h"
#include "Widgets/Notifications/SProgressBar.h"
#include "Engine/SkyLight.h"
#include "Engine/PointLight.h"
#include "Components/SkyLightComponent.h"
#include "Components/PointLightComponent.h"
#include "Materials/MaterialParameterCollectionInstance.h"
#include "Widgets/Input/SButton.h"
#include "Widgets/Text/STextBlock.h"
#include "Widgets/Input/SSearchBox.h"
#include "Widgets/Views/SListView.h"
#include "Styling/CoreStyle.h"
#include "Brushes/SlateRoundedBoxBrush.h"
#include "MediaPlayer.h"
#include "MediaSoundComponent.h"
#include "Misc/ConfigCacheIni.h"
#include "HAL/IConsoleManager.h"
#if CAMPUS_DLSS
#include "DLSSLibrary.h"
#endif
#include "Engine/LocalPlayer.h"
#include "Components/AudioComponent.h"
#include "Sound/SoundWaveProcedural.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Engine/ExponentialHeightFog.h"
#include "Materials/MaterialParameterCollection.h"
#include "Kismet/KismetMaterialLibrary.h"
#include "Engine/Texture2D.h"
#include "ImageUtils.h"
#include "ImageCore.h"
#include "Engine/AssetManager.h"
#include "Engine/StreamableManager.h"
#include "Brushes/SlateNoResource.h"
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
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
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
static FString Files()
{
    return FPaths::ConvertRelativePathToFull(FPaths::ProjectContentDir() / TEXT("WalkUI"));
}
} // namespace Walk
using namespace Walk;

struct FWalkKeys final : IInputProcessor
{
    TSet<FKey> Held;
    TArray<FKey> Pressed;
    bool Paused = false;
    int32 IgnoreMouseFrames = 3;
    const bool Tripod = FParse::Param(FCommandLine::Get(), TEXT("CampusTripod"));
    double Wheel = 0;
    bool ResetZoom = false;
    virtual bool HandleMouseButtonDoubleClickEvent(FSlateApplication& App, const FPointerEvent& E) override
    {
        if (App.IsActive() && !Paused && E.GetEffectingButton() == EKeys::LeftMouseButton)
            ResetZoom = true;
        return false;
    }
    virtual void Tick(const float, FSlateApplication& App, TSharedRef<ICursor>) override
    {
        if (!App.IsActive())
        {
            IgnoreMouseFrames = 3;
            Held.Reset();
            Pressed.Reset();
            Wheel = 0;
        }
    }
    virtual bool HandleKeyDownEvent(FSlateApplication& App, const FKeyEvent& Event) override
    {
        if (!App.IsActive() || Event.IsCommandDown())
            return false;
        const FKey K = Event.GetKey();
        if (K == EKeys::LeftAlt || K == EKeys::RightAlt)
        {
            if (!Event.IsRepeat())
                Pressed.Add(K);
            return true;
        }
        if (Event.IsAltDown())
            return false;
        if (K == EKeys::Tab)
        {
            if (!Event.IsRepeat())
                Pressed.Add(K);
            return true;
        }
        if (!Event.IsRepeat())
            Pressed.Add(K);
        if (!Paused)
            Held.Add(K);
        return false;
    }
    virtual bool HandleKeyUpEvent(FSlateApplication&, const FKeyEvent& E) override
    {
        Held.Remove(E.GetKey());
        return false;
    }
    virtual bool HandleMouseWheelOrGestureEvent(FSlateApplication&, const FPointerEvent& E,
                                                const FPointerEvent*) override
    {
        if (!Paused)
            Wheel += E.GetWheelDelta();
        return false;
    }
    double Axis(const FKey& Pos, const FKey& Neg) const
    {
        return double(Held.Contains(Pos)) - double(Held.Contains(Neg));
    }
    virtual const TCHAR* GetDebugName() const override
    {
        return TEXT("Campus native input");
    }
};
#include "bridgeClimate.inl"
#include "nativeAerial.inl"
#include "nativeFloor.inl"
#include "nativeGesture.inl"
#include "nativePanel.inl"
#include "bridgeStartup.inl"
#include "bridgeScene.inl"
#include "bridgeCamera.inl"
#include "bridgePeople.inl"
#include "bridgeActions.inl"
