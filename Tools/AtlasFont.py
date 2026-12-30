"""Build the two original rounded weights with OFL CJK fallback for the native album.

Usage: python Tools/AtlasFont.py <original data/assets> [NotoSansSC-VF.ttf]
The original web subset does not contain the later city/forecast strings. Browser
font fallback hid that. Include every label from the local title, routes and UI.
"""
from pathlib import Path
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.transformPen import TransformPen

src = Path(sys.argv[1])
fallback = Path(sys.argv[2] if len(sys.argv)>2 else "C:/Windows/Fonts/NotoSansSC-VF.ttf")
root = Path(__file__).resolve().parents[1]
out = root / "Content/WalkUI/NativeAtlas"
rounded = TTFont(next(src.glob("font-cn.*.woff2")))
other = TTFont(fallback)
for f in (rounded, other):
    assert "SIL Open Font License" in f["name"].getDebugName(13)
    for table in ("GPOS","GDEF","VORG","VVAR","vhea","vmtx"):
        if table in f:
            del f[table]

inputs = [out/"atlas.json",out/"looks.json", out.parent/"routes.json", out.parent/"tracks.json",
          *(root/"Source/HasuCampusUE").glob("*.inl"), *(root/"Source/HasuCampusUE").glob("*.cpp")]
letters = set(range(32,127))
for file in inputs:
    letters.update(ord(c) for c in file.read_text("utf-8-sig") if c.isprintable())
wanted = letters - set(rounded.getBestCmap())
s = subset.Subsetter()
s.populate(unicodes=wanted)
s.subset(other)
license_text = (out/"OFL.txt").read_text("utf-8-sig")
notice = "Resource Han Rounded CN and Noto Sans SC subsets for Hasu Atlas.\n" + "\n".join(
    f["name"].getDebugName(0) for f in (rounded,other))
(out/"OFL.txt").write_text(notice+"\n\n"+license_text[license_text.index("SIL OPEN FONT LICENSE"):],encoding="utf-8")

for weight, name in ((500,"Regular"),(700,"Bold")):
    primary = instantiateVariableFont(rounded, {"wght":weight,"ROND":100},downgradeCFF2=True,static=True)
    secondary = instantiateVariableFont(other, {"wght":weight}, static=True)
    em = primary["head"].unitsPerEm
    glyphs = {}
    hmtx = {}
    cmap = {}
    for f in (primary,secondary):
        shapes = f.getGlyphSet()
        scale = em/f["head"].unitsPerEm
        mapping = f.getBestCmap()
        for cp, key in [(None, ".notdef"),*sorted(mapping.items())]:
            glyph = ".notdef" if cp is None else "uni%04X"%cp
            if glyph in glyphs:
                continue
            if cp is not None:
                cmap[cp]=glyph
            advance, offset = f["hmtx"][key]
            hmtx[glyph] = round(advance*scale), round(offset*scale)
            pen = T2CharStringPen(hmtx[glyph][0], shapes)
            shapes[key].draw(TransformPen(pen,(scale,0,0,scale,0,0)))
            glyphs[glyph] = pen.getCharString()
    family = "Hasu Atlas"
    full = family+" "+name
    postscript = "HasuAtlas-"+name
    fb = FontBuilder(em,isTTF=False)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap(cmap)
    fb.setupCFF(postscript,{"FullName":full,"FamilyName":family,"Weight":name}, glyphs, {})
    fb.setupHorizontalMetrics(hmtx)
    fb.setupHorizontalHeader(ascent=primary["hhea"].ascent,descent=primary["hhea"].descent)
    fb.setupNameTable(dict(familyName=family,styleName=name,uniqueFontIdentifier=postscript,
                           fullName=full,psName=postscript,version="Version 1.0",copyright=notice,
                           licenseDescription=primary["name"].getDebugName(13),
                           licenseInfoURL=primary["name"].getDebugName(14)))
    fb.setupOS2(usWeightClass=weight,sTypoAscender=880,sTypoDescender=-120,usWinAscent=1160,usWinDescent=288)
    fb.setupPost()
    fb.font.recalcTimestamp=False
    fb.font["head"].created=fb.font["head"].modified=primary["head"].modified
    fb.save(out/("Atlas"+name+".otf"))
    print(name, len(cmap), "glyphs, engine fallback:", "".join(map(chr,sorted(letters.difference(cmap)))))
