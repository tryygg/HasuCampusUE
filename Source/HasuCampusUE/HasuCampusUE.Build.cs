using UnrealBuildTool;
public class HasuCampusUE : ModuleRules
{
    public HasuCampusUE(ReadOnlyTargetRules Target) : base(Target)
    {
        bool Dlss = Target.Platform == UnrealTargetPlatform.Win64 &&
            System.IO.File.Exists(System.IO.Path.Combine(ModuleDirectory,"../../Plugins/DLSS/DLSS.uplugin"));
        if (Dlss) PrivateDependencyModuleNames.Add("DLSSBlueprint");
        PublicDefinitions.Add("CAMPUS_DLSS=" + (Dlss ? "1" : "0"));
        foreach (string Data in new [] { "routes.json", "tracks.json", "People/places.json", "People/motion.json", "People/Steps/*.json" })
            RuntimeDependencies.Add("$(ProjectDir)/Content/WalkUI/" + Data, StagedFileType.NonUFS);
        RuntimeDependencies.Add("$(ProjectDir)/Content/Hasu/Climate/CanopySites.json", StagedFileType.UFS);
        RuntimeDependencies.Add("$(ProjectDir)/Content/WalkUI/NativeIcons/*.png", StagedFileType.UFS);
        // Declare the two indexes individually so incremental native builds
        // always refresh their staging receipt when a new index is added.
        foreach (string Index in new [] { "atlas.json", "looks.json" })
            RuntimeDependencies.Add("$(ProjectDir)/Content/WalkUI/NativeAtlas/" + Index, StagedFileType.UFS);
        foreach (string Ext in new [] { "png", "otf", "txt", "bank" })
            RuntimeDependencies.Add("$(ProjectDir)/Content/WalkUI/NativeAtlas/*." + Ext, StagedFileType.UFS);
        PCHUsage = PCHUsageMode.NoPCHs;
        PublicDependencyModuleNames.AddRange(new [] { "Core", "CoreUObject", "Engine", "InputCore" });
        PrivateDependencyModuleNames.AddRange(new [] { "Json", "Slate", "SlateCore", "MediaAssets", "AudioMixer", "ApplicationCore", "ImageWrapper", "ImageCore", "ProceduralMeshComponent", "RenderCore", "RHI" });
    }
}
