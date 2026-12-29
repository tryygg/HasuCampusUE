using UnrealBuildTool;
public class HasuCampusUEEditorTarget : TargetRules
{
    public HasuCampusUEEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
        ExtraModuleNames.Add("HasuCampusUE");
    }
}
