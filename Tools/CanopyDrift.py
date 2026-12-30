"""Create the native canopy particle shader and restore the city tree species mask.
Run with Unreal's Python commandlet after SeasonResponse.py and KagaWinter.py.
"""
import unreal as u

assets, graph = u.EditorAssetLibrary, u.MaterialEditingLibrary
base = "/Game/Hasu/Materials/"
sky, climate = [assets.load_asset(base + "MPC_" + key) for key in ("Skylight", "Climate")]


def node(cls, x, y, **properties):
    item = graph.create_material_expression(mat, cls, x, y)
    for key, value in properties.items():
        item.set_editor_property(key, value)
    return item


def param(bank, name, y):
    return node(u.MaterialExpressionCollectionParameter, -1150, y, collection=bank, parameter_name=name)


def custom(name, code, connections, x, y, scalar=False):
    dtype = u.CustomMaterialOutputType.CMOT_FLOAT1 if scalar else u.CustomMaterialOutputType.CMOT_FLOAT3
    pins = []
    for key in connections:
        pin = u.CustomInput()
        pin.set_editor_property("input_name", key)
        pins.append(pin)
    expr = node(u.MaterialExpressionCustom, x, y, desc=name, description=name, code=code,
                output_type=dtype, inputs=pins)
    for key, link in connections.items():
        source, port = link if isinstance(link, tuple) else (link, "")
        assert graph.connect_material_expressions(source, port, expr, key), (name, key)
    return expr


# Off-campus leaf-spray draws interleave ordinary trees and cherry crowns.
# The importer stores kind 18 as alpha 220. Feed only that mask into the existing
# summer/autumn response. The festival installation uses a different parent.
mat = assets.load_asset(base + "M_Canopy")
expressions = list(graph.get_material_expressions(mat))
tag = "City cherry crown"
if not any(str(n.get_editor_property("desc")) == tag for n in expressions):
    cherry, = [n for n in expressions if isinstance(n, u.MaterialExpressionScalarParameter)
               and str(n.get_editor_property("parameter_name")) == "Cherry"]
    targets = []
    for n in expressions:
        if isinstance(n, u.MaterialExpressionMultiply):
            for port, source in zip(graph.get_material_expression_input_names(n),
                                    graph.get_inputs_for_material_expression(mat, n)):
                if source == cherry:
                    targets.append((n, str(port)))
    assert len(targets) == 1, targets
    vertex = node(u.MaterialExpressionVertexColor, -4300, -560)
    mask = custom(tag, """
float cityCherry = 1.0 - step(0.012,abs(Species - 220.0/255.0));
// Disambiguate the crown atlas from unrelated vegetation with similar alpha.
float pink = step(Ink.g * 1.055,Ink.r) * step(Ink.g * .81,Ink.b);
return max(Tree, pink * cityCherry);
""", {"Tree": cherry, "Ink": (vertex, "RGB"), "Species": (vertex, "A")},
                  -3890, -560, True)
    assert graph.connect_material_expressions(mask, "", *targets[0])
    assert assets.save_loaded_asset(mat, False)

# UV0 = unit corner, UV1 = fall height and signed half-size in cm.
# All four vertices have identical phase, speed, sway and density seeds.
# Compute the cycle in the vertex stage, with no wrapping around the camera.
motion = """
float drop = max(70., Span.x);
float spring = step(0., Span.y);
float density = lerp(LeafFall, Bloom, spring);
float speed = lerp(39., 74.,Seeds.y) * lerp(1.24, 1., spring);
float t = frac(Seeds.x + Moment*speed/drop);
float angle = 6.2831853*Seeds.z;
float wave = angle + Moment*(1.23+Seeds.y*.68);
float gust = sin(Moment*.92 + angle*.21);
float2 wind = float2(.86,-.51)*min(100.,.16*drop)*t;
wind += float2(36.*sin(wave*.83)+13.*gust, 22.*sin(wave*1.17))*smoothstep(0.,.23,t);
float3 delta = float3(wind, -drop*t + 4.*sin(wave*2.4));
float3 initial = float3(Corner.x, 0., Corner.y);
float d = length((PointCm - EyeCm) - initial + delta);
float fade = smoothstep(.0,.12,t)*(1.-smoothstep(.83,1.,t)) *
             smoothstep(38.,103.,d)*(1.-smoothstep(1550.,2370.,d));
fade *= smoothstep(0.,.105,1.105*density-Pick);
float spin = angle + sin(wave)*.84 + Moment*(.38+Seeds.x*.5);
float2 q = Corner * float2(.69+.22*sin(wave*1.41), .56+.44*abs(cos(wave*1.9)));
float sn, cs;
sincos(spin,sn,cs);
float2 plane = float2(q.x*cs-q.y*sn, q.x*sn+q.y*cs);
float3 card = ResolvedView.ViewRight*plane.x + ResolvedView.ViewUp*plane.y;
return delta-initial + card*abs(Span.y)*fade*(1.+min(.32,d*.00022));
"""

shape = """
float2 p=Corner;
float spring=step(0.,Span.y);
p.x *= 1.+.28*p.y;
float notch = .27*saturate(1.-abs(p.x)*4.8)*saturate(-p.y*3.);
float flower = length(p)+notch;
float leaf = abs(p.x)*.9 + pow(abs(p.y),1.38);
float edge = lerp(leaf,flower,spring);
return (1.-smoothstep(.69,.98,edge))*(.86+.12*Seeds.x);
"""

paint = """
float3 pink = lerp(float3(1.13,.48,.695),float3(1.38,.96,1.11),Seeds.z);
float3 ochre = lerp(float3(.61,.116,.032),float3(1.16,.51,.086),Seeds.z);
float3 tint = lerp(ochre,pink,step(0.,Span.y));
float shade = (.84+.23*Seeds.y+.075*Corner.y)*(1.-.71*AfterDark)*(1.-.25*Clouds);
return tint*shade*lerp(float3(1.,1.,1.),float3(1.13,.83,.73),Dusk);
"""

path = base + "M_CanopyDrift"
if assets.does_asset_exist(path):
    mat = assets.load_asset(path)
    graph.delete_all_material_expressions(mat)
else:
    mat = u.AssetToolsHelpers.get_asset_tools().create_asset(
        "M_CanopyDrift", base.rstrip("/"), u.Material, u.MaterialFactoryNew())
mat.set_editor_property("blend_mode", u.BlendMode.BLEND_TRANSLUCENT)
mat.set_editor_property("shading_model", u.MaterialShadingModel.MSM_UNLIT)
mat.set_editor_property("two_sided", True)
vertex = node(u.MaterialExpressionVertexColor, -1150, -180)
common = {"Corner": node(u.MaterialExpressionTextureCoordinate, -1150, -550),
          "Span": node(u.MaterialExpressionTextureCoordinate, -1150, -365, coordinate_index=1),
          "Seeds": (vertex, "RGB")}
movement = custom("Fall from branch", motion, dict(common, Pick=(vertex, "A"),
    PointCm=node(u.MaterialExpressionWorldPosition, -1150, 40),
    EyeCm=node(u.MaterialExpressionCameraPositionWS, -1150, 220),
    Moment=node(u.MaterialExpressionTime, -1150, 410),
    Bloom=param(sky, "Petal", 600), LeafFall=param(climate, "Leaves", 785)), -510, 10)
contour = custom("Petal notch and leaf", shape, common, -510, -245, True)
light = custom("Canopy colours", paint, dict(common, AfterDark=param(sky, "Night", -745),
    Clouds=param(climate, "Clouds", -925), Dusk=param(climate, "Twilight", -1110)), -510, -610)
for expr, prop in [(movement, u.MaterialProperty.MP_WORLD_POSITION_OFFSET),
                   (contour, u.MaterialProperty.MP_OPACITY), (light, u.MaterialProperty.MP_EMISSIVE_COLOR)]:
    assert graph.connect_material_property(expr, "", prop)
assert assets.save_loaded_asset(mat, False)
u.log_warning("Canopy drift shader ready")
