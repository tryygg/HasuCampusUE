"""UE 5.9 commandlet. Preserve fine masked silhouettes and import the authored campus maps."""
import unreal as ue
from pathlib import Path

content = Path(ue.Paths.convert_relative_path_to_full(ue.Paths.project_content_dir()))

always_full = (
    'prop_pillar_380', 'stage_props_122', 'dorm_tufts_326','hill_weeds_345',
    'live_set_358_0','live_set_358_1', 'dorm_rail_324', 'hill_fence_344',
)
for suffix in always_full:
    path='/Game/Hasu/Art/Scenes/campus/SM_campus_'+suffix
    mesh=ue.load_asset(path)
    assert mesh,path
    settings=mesh.get_editor_property('nanite_settings')
    before=settings.enabled
    if before:
        settings.enabled=False
        mesh.set_editor_property('nanite_settings',settings)
        assert ue.EditorAssetLibrary.save_loaded_asset(mesh,False)
    assert not mesh.get_editor_property('nanite_settings').enabled
    ue.log('CAMPUS_MESH %s %d %d'%(suffix,before,mesh.get_num_triangles(0) if hasattr(mesh,"get_num_triangles") else -1))

tools=ue.AssetToolsHelpers.get_asset_tools()
for phase in ('day','morning','dusk','night'):
    path='/Game/Hasu/MapArt'
    key='T_Campus_'+phase
    if ue.EditorAssetLibrary.does_asset_exist(path+'/'+key):continue
    task=ue.AssetImportTask()
    task.automated=True
    task.filename=str(content/'WalkUI/Maps'/(phase+'.png'))
    task.destination_path=path
    task.destination_name=key
    task.save=True
    task.replace_existing=False
    tools.import_asset_tasks([task])
    ue.log('CAMPUS_MAP '+str(task.imported_object_paths))
    assert task.imported_object_paths
ue.log('PREPARE_CAMPUS_OK')

