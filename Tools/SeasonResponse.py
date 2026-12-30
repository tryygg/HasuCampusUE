"""Add continuously adjustable weather to the authored campus materials. Run with UE Python."""
import unreal as u

assets = u.EditorAssetLibrary
graph = u.MaterialEditingLibrary
base = "/Game/Hasu/Materials/"
params = ["RainDrops", "SnowFlakes", "Leaves", "LeafLoss", "Clouds", "Twilight"]
name = "MPC_Climate"
if not assets.does_asset_exist(base + name):
    collection = u.AssetToolsHelpers.get_asset_tools().create_asset(
        name, base.rstrip("/"), u.MaterialParameterCollection, u.MaterialParameterCollectionFactoryNew())
    entries = []
    for key in params:
        entry = u.CollectionScalarParameter()
        entry.set_editor_property("parameter_name", key)
        entry.set_editor_property("default_value", 1.0 if key == "Leaves" else 0.0)
        entries.append(entry)
    collection.set_editor_property("scalar_parameters", entries)
    assert assets.save_loaded_asset(collection, False)
else:
    collection = assets.load_asset(base + name)
assert [str(x.get_editor_property("parameter_name")) for x in collection.get_editor_property("scalar_parameters")] == params

def extend(asset, prop, code, inputs, rgb=False):
    mat = assets.load_asset(base + asset)
    src = graph.get_material_property_input_node(mat, prop)
    assert src, (asset, prop)
    marker = "SeasonResponseV1"
    if str(src.get_editor_property("desc")) == marker:
        assert assets.save_loaded_asset(mat, True)
        return
    out = graph.get_material_property_input_node_output_name(mat, prop)
    expr = graph.create_material_expression(mat, u.MaterialExpressionCustom, -400, 1100)
    expr.set_editor_property("desc", marker)
    expr.set_editor_property("description", "Season response")
    expr.set_editor_property("code", code)
    expr.set_editor_property("output_type", u.CustomMaterialOutputType.CMOT_FLOAT3 if rgb else u.CustomMaterialOutputType.CMOT_FLOAT1)
    wires = [("Original", src, out)]
    for index, key in enumerate(inputs):
        kind = {"Seed": u.MaterialExpressionVertexColor, "PositionCm": u.MaterialExpressionWorldPosition,
                "EyeRay": u.MaterialExpressionCameraVectorWS}.get(key, u.MaterialExpressionCollectionParameter)
        node = graph.create_material_expression(mat, kind, -800, 1000+index*210)
        if key in params:
            node.set_editor_property("collection", collection)
            node.set_editor_property("parameter_name", key)
        wires.append((key, node, "A" if key == "Seed" else ""))
    pins = []
    for key, node, output in wires:
        pin = u.CustomInput()
        pin.set_editor_property("input_name", key)
        pins.append(pin)
    expr.set_editor_property("inputs", pins)
    for key, node, output in wires:
        assert graph.connect_material_expressions(node, output, expr, key), (asset, key, output)
    assert graph.connect_material_property(expr, "", prop)
    assert assets.save_loaded_asset(mat, False)
    u.log("Season response saved " + asset)

# Each quad has a stable independent vertex-alpha seed. No shimmer from screen-space dithering.
for asset, key in [("M_Drizzle", "RainDrops"), ("M_Flurry", "SnowFlakes"), ("M_LeafDance", "Leaves")]:
    extend(asset, u.MaterialProperty.MP_OPACITY,
           f"return Original * smoothstep(0.0, 0.065, {key}*1.065 - Seed);", [key, "Seed"])

# Smooth world-space clusters open gaps in the crown. Leave grass, hedges and festival blossoms intact.
extend("M_Canopy", u.MaterialProperty.MP_OPACITY_MASK, """
float3 p = PositionCm * 0.034;
float3 q = p + 0.85*sin(p.yzx*1.8 + p.zxy*0.54);
float cluster = dot(sin(q), float3(0.18,0.22,0.20)) + 0.14*sin(dot(q,float3(1.7,-1.4,1.9)));
return Original * (1 - smoothstep(0.54+cluster,0.88+cluster,LeafLoss)*smoothstep(0,0.46,LeafLoss));
""", ["LeafLoss", "PositionCm"])

# Preserve the painted sky detail, with a peach horizon and a cooler, lower-contrast storm sky.
extend("M_KagaSky", u.MaterialProperty.MP_EMISSIVE_COLOR, """
float horizon = 1.0 - smoothstep(0.01,0.63,abs(EyeRay.z));
float3 light = Original * lerp(float3(1,1,1),float3(1.30,0.90,0.73),horizon*Twilight);
float luma = dot(light,float3(0.2126,0.7152,0.0722));
return lerp(light, 0.28*light + float3(0.49,0.54,0.59)*luma, saturate(Clouds));
""", ["Clouds", "Twilight", "EyeRay"], True)
