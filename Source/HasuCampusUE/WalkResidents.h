#pragma once
#include "CoreMinimal.h"

class ACharacter;
class UWorld;
class FJsonObject;
struct FResidentWorld;

/** The wardrobe can only name rows in People/places.json.
 *  World actors are destroyed and assets released on map exit. */
class FWalkResidents
{
  public:
    FWalkResidents();
    ~FWalkResidents();
    FWalkResidents(const FWalkResidents&) = delete;
    FWalkResidents& operator=(const FWalkResidents&) = delete;
    static bool IsCampus(const FString& Map);
    void Tick(ACharacter* Walker, const FString& Map, const FString& PlayerId, bool HideHead,
              const FLinearColor& Ink);
    FString Nearest() const;
    FString VisibleId() const;
    FString NameOf(const FString& Id) const;
    TArray<FString> Choices(const FString& Id,const FString& Group) const;
    void Select(const FString& Id,const FString& Group,const FString& Value);
    FString CurrentValue(const FString& Id,const FString& Group) const;
    void ResetAll();
    bool DormView(const FVector& Focus, const FVector& Wanted, FVector& Position) const;
    bool CanEnter(const FString& Id, FVector& Feet, double& Yaw) const;
    double Height(const FString& Id) const;
    double Lift(const FString& Id) const;

  private:
    TUniquePtr<FResidentWorld> Data;
};
struct FFestivalState;

class FWalkFestival
{
  public:
    explicit FWalkFestival(const FString& Map);
    ~FWalkFestival();
    void Tick(UWorld* World, bool Enabled, int32 DayPhase);
    bool Blocks(const FVector& Feet) const;

  private:
    TUniquePtr<FFestivalState> State;
};
