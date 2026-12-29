using UnrealBuildTool;
public class HasuCampusUE : ModuleRules
{
    public HasuCampusUE(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.NoPCHs;
        PublicDependencyModuleNames.AddRange(new [] { "Core", "CoreUObject", "Engine", "InputCore" });
        PrivateDependencyModuleNames.AddRange(new [] { "Json", "Slate", "SlateCore", "WebBrowser", "ApplicationCore", "ImageWrapper", "ImageCore", "ProceduralMeshComponent", "RenderCore", "RHI" });
    }
}
