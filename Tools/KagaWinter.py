"""Adapt the existing seasonal materials to keep the hand-painted surface detail.
Run after SeasonResponse.py with the Unreal Python commandlet. Safe to re-run.
"""
import unreal as u
a = u.EditorAssetLibrary
g = u.MaterialEditingLibrary
folder = "/Game/Hasu/Materials/"
town = a.load_asset(folder + "MPC_Town")
sky = a.load_asset(folder + "MPC_Skylight")
weather = a.load_asset(folder + "MPC_Climate")
foot_count = 12

def params(prop, cls, names):
    items = list(town.get_editor_property(prop))
    have = {str(e.get_editor_property("parameter_name")) for e in items}
    for key in names:
        if key not in have:
            item = cls()
            item.set_editor_property("parameter_name", key)
            item.set_editor_property("default_value", u.LinearColor(0,0,0,0) if prop.startswith("vector") else 0.)
            items.append(item)
    if len(items) != len(have):
        town.set_editor_property(prop, items)

params("scalar_parameters", u.CollectionScalarParameter, ["KagaRain","KagaDusk","TrackCount"])
steps = ["Boot%d" % i for i in range(foot_count)]
params("vector_parameters", u.CollectionVectorParameter, steps)
assert a.save_loaded_asset(town, True)

def node(cls, x, y):
    return g.create_material_expression(m, cls, x, y)

def parameter(key, pos=0, bank=town):
    p = node(u.MaterialExpressionCollectionParameter,-2270,3000+pos*140)
    p.set_editor_property("collection",bank)
    p.set_editor_property("parameter_name",key)
    return p

def inputs(n):
    return {str(k):(p,str(pin)) for k,p,pin in zip(g.get_material_expression_input_names(n),
        g.get_inputs_for_material_expression(m,n),g.get_input_node_output_names_for_material_expression(n)) if p}

def find(tag):
    for n in g.get_material_expressions(m):
        if str(n.get_editor_property("desc")) == tag:
            return n

def code_node(tag,code,wires,x,y,scalar=False):
    n=node(u.MaterialExpressionCustom,x,y)
    n.set_editor_property("description",tag)
    n.set_editor_property("desc",tag)
    n.set_editor_property("code",code)
    n.set_editor_property("output_type",u.CustomMaterialOutputType.CMOT_FLOAT1 if scalar else u.CustomMaterialOutputType.CMOT_FLOAT3)
    pins=[]
    for name in wires:
        q=u.CustomInput()
        q.set_editor_property("input_name",name)
        pins.append(q)
    n.set_editor_property("inputs",pins)
    for name,pair in wires.items():
        source,pin=pair if type(pair)==tuple else (pair,"")
        assert g.connect_material_expressions(source,pin,n,name),(tag,name,pin)
    return n

# Ground detail in metres, with two scales of smooth noise and a distance roll-off on fine grain.
start="""
float3 base = Dry.rgb;
if (Cover < .001 && RainLevel < .001) return base;
float3 p = PositionCm * .01;
// Integer corner hashes keep the value identical on both sides of a tile boundary.
// Use non-axis-aligned coordinates to keep wind-scoured patches off the paving grid.
float2 st=float2(.864*p.x+.504*p.y,.864*p.y-.504*p.x);
float2 broadUV=st*.74+p.z*1.02+.16*sin(2.52*st.yx+.46*st);
float2 fineUV=p.xy*8.7+st*1.7+p.z*.94;
float noise[2];
[unroll] for (int o=0;o<2;o++)
{
    float2 uv = o==0 ? broadUV : fineUV;
    float2 f = frac(uv);
    uint2 cell = asuint(int2(floor(uv)));
    uint4 x = cell.x + uint4(0,1,0,1);
    uint4 y = cell.y + uint4(0,0,1,1);
    uint4 k = x*0x1f123bb5u ^ y*0x5f356495u;
    k=(k^(k>>16u))*0x7feb352du;
    k=(k^(k>>15u))*0x846ca68bu;
    float4 h = float4((k^(k>>16u)) & 0x00ffffffu) * (1./16777215.);
    f=f*f*(3.-2.*f);
    noise[o]=lerp(lerp(h.x,h.y,f.x),lerp(h.z,h.w,f.x),f.y);
}
float broad=noise[0];
float grain=lerp(noise[1],.5,smoothstep(860.,2540.,RangeCm));
float r=.71*broad+.29*grain;
float lum = dot(base,float3(.26,.60,.14));
float up = saturate(FacingUp);
"""
wet="""
if (RainLevel > .002 && up > .05)
{
    float3 sheen = float3(.36,.54,.78);
    base += sheen * RainLevel * up * smoothstep(.44,.85,broad+.18*grain) * .105;
    if (Rainfall > .001 && RangeCm < 1600.)
    {
        float2 cell = p.xy*2.35;
        float key = frac(dot(floor(cell),float2(.1023,.783)));
        key=frac(key*(key+33.7)*67.71);
        float age = frac(Moment*1.84+key*23.);
        float2 jitter = .125*float2(frac(key*43.4)-.5,frac(key*75.3)-.5);
        float ring = abs(length(frac(cell)-.5+jitter)-.355*age);
        base += sheen * Rainfall * up * (1.-smoothstep(.01,.053,ring)) * (1.-age) *
                step(.55,key)*.34*(1.-smoothstep(900.,1600.,RangeCm));
    }
}
"""
ground="""
if (Cover < .001 || up < .001) return base;
float edge = 1.09*Cover+.44*r-.236;
float mask = smoothstep(.18,.70,edge)*up;
float3 shade = lerp(float3(.472,.598,.786),float3(.887,.923,.993),smoothstep(.034,.68,lum));
shade *= lerp(float3(1,1,1),float3(1.055,.956,.938),Twilight);
float3 powder = shade*(.831+.17*r)+base*.077;
powder += (.048*(grain-.5)+.019*(broad-.5));
"""
tracks="""
if (TrackCount > .01 && RangeCm < 1320 && mask > .04)
{
    float4 soles[COUNT] = { BOOTS };
    float imprint=0.;
    [unroll] for (int n=0; n<COUNT; ++n)
    {
        float4 s=soles[n];
        float3 d=PositionCm-s.xyz;
        if (abs(d.z)<14. && dot(d.xy,d.xy)<249. && s.w>0.)
        {
            float a=frac(s.w*.125)*6.2831853;
            float ca,sa;
            sincos(a,sa,ca);
            float2 u=float2(dot(d.xy,float2(ca,sa)),dot(d.xy,float2(-sa,ca)));
            float toe=length((u-float2(4.,0.))/float2(8.5,4.45));
            float heel=length((u+float2(7.,0.))/float2(4.7,3.45));
            float dist=min(toe,heel);
            float pressure=(1.-smoothstep(.60,1.05,dist))-.18*(1.-smoothstep(1.,1.24,dist));
            imprint+=pressure*floor(s.w*.125)/32.;
        }
    }
    powder*=1.-imprint*float3(.475,.395,.294)*(1.-smoothstep(900.,1320.,RangeCm));
}
""".replace("COUNT",str(foot_count)).replace("BOOTS",",".join(steps))
leaves="""
float cap = smoothstep(.15,.91,Cover*1.03+.32*up+.48*r-.275)*smoothstep(0.,.21,Cover);
float3 frost=float3(.662,.786,.972)*(.655+.235*broad+.21*up)+lum*.206;
return lerp(base,frost,cap*(.42+.51*up));
"""
paths = {"M_CampusBase","M_CampusLawn","M_CampusPath","M_CampusHills","M_DormLane",
         "M_Footpath","M_Ground","M_Hillside","M_Landing","M_Meadow","M_Outdoor","M_Paint",
         "M_Plaza","M_Promenade","M_Surface","M_Winter"}
foliage = {"M_Canopy","M_CampusGreen"}
other = {"M_Facade","M_Rock","M_Gate","M_Bark","M_Cutout"}
def snow(name):
    tag = "Kaga Snow"
    veg, walk = name in foliage, name in paths
    weight = .865 if walk else (.925 if name in ("M_Rock","M_Bark") else .79)
    body = start + (leaves if veg else (wet if walk else "")+ground+(tracks if walk else "")+
                    ("return lerp(base, powder, mask * %.3f);"%weight))
    old=find(tag)
    if old:
        if old.get_editor_property("code") != body: old.set_editor_property("code",body)
        return
    exprs=g.get_material_expressions(m)
    mix=None
    for n in exprs:
        if not isinstance(n,u.MaterialExpressionLinearInterpolate): continue
        links=inputs(n)
        b=links.get("B",(None,""))[0]
        if isinstance(b,u.MaterialExpressionConstant3Vector):
            c=b.get_editor_property("constant")
            if abs(c.r-.808)<.0001 and abs(c.g-.887)<.0001 and abs(c.b-.995)<.0001:
                mix=n
                break
    assert mix,name
    links=inputs(mix)
    factor=inputs(links["Alpha"][0])["A"][0]
    facing=inputs(factor)["A"]
    cover=inputs(factor)["B"]
    assert str(cover[0].get_editor_property("parameter_name"))=="Snow"
    prop=u.MaterialProperty.MP_BASE_COLOR
    direct=g.get_material_property_input_node(m,prop)==mix
    uses=[(other,k) for other in exprs for k,(p,_) in inputs(other).items() if p==mix]
    assert direct or uses
    wires={"Dry":links["A"],"Cover":cover,"FacingUp":facing,
           "PositionCm":node(u.MaterialExpressionWorldPosition,-2750,2250),
           "RangeCm":node(u.MaterialExpressionPixelDepth,-2750,2480),
           "RainLevel":parameter("Rain",-2,sky)}
    if not veg:
        wires["Twilight"]=parameter("KagaDusk",-1)
    if walk:
        wires["Rainfall"]=parameter("KagaRain",0)
        wires["Moment"]=node(u.MaterialExpressionTime,-2750,2620)
        wires["TrackCount"]=parameter("TrackCount",1)
        for j,s in enumerate(steps):wires[s]=parameter(s,j+2)
    n=code_node(tag,body,wires,-1760,2800)
    for dst,k in uses:
        assert g.connect_material_expressions(n,"",dst,k)
    if direct: assert g.connect_material_property(n,"",prop)
    # Keep the former branch easy to inspect without evaluating it during play.
    mix.set_editor_property('desc','Former constant snow tint')

for name in sorted(paths|foliage|other):
    m=a.load_asset(folder+name)
    snow(name)
    assert a.save_loaded_asset(m,True)
    u.log("Snow detail "+name)


# The close field is a single UE mesh with UV.x > 2. Legacy distant cards retain their authored UVs.
motion = """
if (Card.x < 2.) return Original;
float2 corner=Card-float2(4.,0.);
float3 origin = Seeds.xyz;
float k=Seed;
float seed=frac(dot(origin,float3(21.79,45.31,67.02)));
float speed=83.+74.*k;
float span=1840.;
float3 drift=float3((22.+k*18.)*Moment+41.*sin(Moment*(.67+seed)+seed*73.),
                    8.*Moment+37.*sin(Moment*.54+k*34.),-speed*Moment);
float3 extent=float3(span,span,1480.);
float3 rel=(frac(origin+(drift-EyeCm)/extent+.5)-.5)*extent;
float d=length(rel);
float fade=smoothstep(38.,145.,d)*(1.-smoothstep(565.,737.,d));
float radius=lerp(1.30,3.37,seed)*(1.+.00065*d);
float3 plane=ResolvedView.ViewRight*corner.x+ResolvedView.ViewUp*corner.y;
return (EyeCm-PointCm)+rel+plane*fade*radius*step(k,Density+.065);
"""
alpha = """
if (Card.x < 2.) return Legacy;
float2 q=Card-float2(4.,0.);
float r2=dot(q,q);
float opacity=1.-smoothstep(.067,.94,r2);
return opacity * smoothstep(0.,.065,Density*1.065-Seed) * (.78+.21*Seed);
"""
radiance = """
if (Card.x < 2.) return Original*1.15;
return float3(.94,1.02,1.18)*(.97-.46*AfterDark)*(.84+.35*Seed);
"""
def close_weather(rain):
    global m
    m=a.load_asset(folder+("M_Drizzle" if rain else "M_Flurry"))
    fall=motion
    opacity=alpha
    color=radiance
    if rain:
        fall=(motion.replace("83.+74.*k","895.+405.*k")
            .replace("(22.+k*18.)*Moment+41.*sin(Moment*(.67+seed)+seed*73.)","111.*Moment")
            .replace("8.*Moment+37.*sin(Moment*.54+k*34.)","45.*Moment")
            .replace("lerp(1.30,3.37,seed)*(1.+.00065*d)",".39+.00095*d")
            .replace("+ResolvedView.ViewUp*corner.y","+float3(-2.35,-.95,17.)*corner.y*(.72+k*.63)/radius"))
        opacity=alpha.replace("1.-smoothstep(.067,.94,r2)","(1.-smoothstep(.04,.92,abs(q.x)))*(1.-smoothstep(.11,1.,abs(q.y)))*.73")
        color=radiance.replace(".94,1.02,1.18",".676,.808,.996")
    for pin,tag,body in [(u.MaterialProperty.MP_WORLD_POSITION_OFFSET,"Snow transport",fall),
                         (u.MaterialProperty.MP_OPACITY,"Snow contour",opacity),
                         (u.MaterialProperty.MP_EMISSIVE_COLOR,"Snow light",color)]:
        old=find(tag)
        if old:
            if old.get_editor_property("code")!=body:old.set_editor_property("code",body)
            continue
        start=g.get_material_property_input_node(m,pin)
        out=g.get_material_property_input_node_output_name(m,pin)
        y=3300 if tag=="Snow transport" else 4300 if tag=="Snow contour" else 5250
        wires={"Legacy" if tag=="Snow contour" else "Original":(start,out),
               "Card":node(u.MaterialExpressionTextureCoordinate,-970,y+130)}
        vc=node(u.MaterialExpressionVertexColor,-970,y+310)
        if tag=="Snow transport":
            # The fourth vertex colour channel is a separate output in UE.
            wires["Seeds"]=(vc,"RGB")
            wires["Seed"]=(vc,"A")
            wires["PointCm"]=node(u.MaterialExpressionWorldPosition,-1330,y+110)
            wires["EyeCm"]=node(u.MaterialExpressionCameraPositionWS,-1330,y+290)
            wires["Moment"]=node(u.MaterialExpressionTime,-1330,y+480)
        else:
            wires["Seed"]=(vc,"A")
        if tag=="Snow light":
            wires["AfterDark"]=parameter("Night",17,sky)
        else:
            wires["Density"]=parameter("RainDrops" if rain else "SnowFlakes",14,weather)
        n=code_node(tag,body,wires,-475,y,tag=="Snow contour")
        assert g.connect_material_property(n,"",pin)
    assert a.save_loaded_asset(m,True)
    u.log("Weather mesh "+m.get_name())
close_weather(False)
close_weather(True)

