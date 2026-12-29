#pragma once
#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Tickable.h"
#include "WalkBridge.generated.h"

class ACameraActor;
class ACharacter;
class AHUD;
class APlayerController;
class SWebBrowserView;
class UGameViewportClient;
class FJsonObject;
struct FWalkKeys;
class FWalkResidents;
class FWalkFestival;

struct FWalkStop
{
    FName Map, Mark;
    int32 Page = 0, Slot = 0;
    FVector Center = FVector::ZeroVector;
    FRotator Looking = FRotator::ZeroRotator;
    FString Label, Alias;
    double VerticalFov = 0.;
    bool UsePose = false;
};

/** A local copy of the campus interface controls the UE pawn and its existing Blueprint events.
 *  The browser is only a transparent Slate control. It never draws or captures the game world. */
UCLASS()
class HASUCAMPUSUE_API UWalkBridge : public UGameInstanceSubsystem, public FTickableGameObject
{
    GENERATED_BODY()
  public:
    virtual void Initialize(FSubsystemCollectionBase& Collection) override;
    virtual void Deinitialize() override;
    virtual bool IsTickable() const override;
    virtual UWorld* GetTickableGameObjectWorld() const override;
    virtual TStatId GetStatId() const override;
    virtual void Tick(float DeltaTime) override;

    // The only browser endpoint. Incoming values are parsed as data, never commands.
    UFUNCTION(BlueprintCallable, Category = "Campus")
    void Dispatch(const FString& Body);

  private:
    TSharedPtr<SWebBrowserView> Panel;
    TSharedPtr<FWalkKeys> Keyboard;
    TWeakObjectPtr<UGameViewportClient> ViewHost;
    TWeakObjectPtr<AHUD> Album;
    TWeakObjectPtr<APlayerController> Player;
    TWeakObjectPtr<ACharacter> Walker;
    TWeakObjectPtr<ACameraActor> Lens;
    TMap<FString, FWalkStop> Stops;
    TArray<TSharedPtr<FJsonObject>> Inbox;
    FString Landing = TEXT("gate"), MapId, ViewId, DoorHint;
    FString ExitMark = TEXT("gate");
    struct FReturnLocation
    {
        FString Place;
        FVector Where = FVector::ZeroVector;
        FRotator Facing = FRotator::ZeroRotator;
    };
    FReturnLocation BeforeTrip, BeforeRoom, PendingReturn, AvatarBack;
    TSharedPtr<FWalkResidents> Residents;
    TSharedPtr<FWalkFestival> Festival;
    bool Decorated = true;
    TWeakObjectPtr<ACameraActor> AvatarLens;
    bool ShowPeople = false, FirstPerson = false;
    FString Avatar;
    FVector AvatarAnchor = FVector::ZeroVector;
    void SetResidentsVisible(bool Show);
    void PossessResident(const FString& Id, bool First);
    void ReleaseAvatar(bool ReturnToStart);
    void UpdateResidents();
    void FollowResident(FRotator Rotation, float HorizontalFov);
    FName DoorLevel, DoorMark;
    double Attached = 0., SentAt = 0., LastDrive = 0.;
    int32 InitialFrames = 0;
    bool Live = false, Ready = false, ShowArrival = false, Departing = false;
    bool Started = false, RequestPhoto = false;
    bool Sprint = false, Free = false, HasPreset = false, Cloudy = false;
    bool OverrideTime = false;
    double RainScale = .8;
    FString RecentFrame, PresetIntent;
    FRotator FlightRot = FRotator::ZeroRotator;
    FVector FlightPos = FVector::ZeroVector;
    double Side = 0., Ahead = 0., Vertical = 0., Pan = 0., Tilt = 0.;
    double Azimuth = 0., Elevation = 0., Eye = 1.62, Pace = 2.85, RunPace = 3.5, Brightness = 1.;
    double SizeHint = 43., Zoom = 43., CamRange = 1.;
    FVector Pivot = FVector::ZeroVector;
    int32 Season = 0, Sky = 0, TimeOfDay = 0;
    FVector PortraitKey = FVector(-.24, .45, .84);
    bool TryAttach();
    bool ReadStops();
    void OnLevel(APlayerController* PC, ACharacter* Pawn, AHUD* HUD);
    void FocusPanel();
    void StartHere();
    void Handle(const TSharedPtr<FJsonObject>& Data);
    void Travel(const FString& Stop);
    void SetLight();
    void ChangeMap(const FString& Stop);
    void ApplyPawnSettings();
    void RefreshHint();
    void Camera(const FString& Id);
    void UpdateCamera(float Dt);
    void PostState(bool Arrived);
    FDelegateHandle CaptureHandle;
    double CaptureAt = 0.;
    void Photograph();
    void SavePicture(int32 W, int32 H, const TArray<FColor>& Pixels);
    void StopCapture();
    void ClearMotion();
    void Execute(const FString& Script);
    void ReleasePanel();
};
