using UnrealBuildTool;
public class HasuCampusUETarget : TargetRules
{
    public HasuCampusUETarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
        ExtraModuleNames.Add("HasuCampusUE");
    }
}
