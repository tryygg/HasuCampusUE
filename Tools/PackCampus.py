"""Rebuild the UE wardrobe and festival geometry from the supplied campus files.

Requires Python 3.10+, NumPy and ffmpeg. Run from this project's Tools directory.
  python PackCampus.py path/to/HasuCampus/data path/to/empty-stage
Only writes to the new staging directory. No existing build is modified.
"""

from pathlib import Path
from collections import Counter
import argparse, base64, collections, gzip, hashlib, io, json, math, re, struct, subprocess
import numpy as np

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("data", type=Path, help="Campus web data directory")
parser.add_argument(
    "stage", type=Path, help="New output directory for People and Festival"
)
args = parser.parse_args()
if not __debug__:
    raise RuntimeError("Validation requires Python without -O")
wb = args.data.resolve()
a = wb / "assets"
s = (a / "campus-wardrobe.js").read_text("utf8")
source_ui = Path(__file__).resolve().parents[1] / "Content/WalkUI"
ui = args.stage.resolve()
if ui.exists() and any(ui.iterdir()):
    raise RuntimeError("Output must be empty")
if (
    source_ui.is_relative_to(ui)
    or ui.is_relative_to(source_ui)
    or ui.is_relative_to(wb)
):
    raise RuntimeError("Use a separate staging folder")
folder = ui / "People"
texDir = folder / "Atlas"
motions = folder / "Steps"
out = ui / "Festival"
names = json.loads(
    (source_ui / "People/manifest.js")
    .read_text("utf8")
    .split("window.walkCast=", 1)[1]
    .strip()
    .rstrip(";")
)
names = {key: data["label"] for key, data in names.items()}


def js(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def write(path, data):
    return (ui / path).write_text(data, encoding="utf8", newline="\n")


def compact(data):
    return js(data)


def put(f, result):
    if isinstance(result, str):
        result = result.encode("utf8")
    if not f.is_file() or f.read_bytes() != result:
        f.write_bytes(result)


ward = json.JSONDecoder().raw_decode(
    (wb / "wardrobe.js").read_text("utf8").split("=", 1)[1]
)[0]
finger = json.JSONDecoder().raw_decode(s.split(",fingerIds=", 1)[1])[0]
bank = json.JSONDecoder().raw_decode(s.split(";const bank=", 1)[1])[0]
official = json.JSONDecoder().raw_decode(s.split(";const official=", 1)[1])[0]
local_map = json.loads(
    (source_ui / "rooms.js").read_text("utf8").partition("=")[2].rstrip(";\n")
)
info = {}
for room in local_map["dorm"]:
    right = room["door"] > 17
    sign = -1 if right else 1
    parent = math.pi if right else 0
    who = room["id"]
    info[who] = {
        "label": names[who],
        "x": float(4 * sign),
        "z": round(room["z"] - 0.45 * sign, 5),
        "yaw": parent - 1.29,
        "parent": parent,
    }
info["maika"] = dict(label="錦上マイカ", x=-3.92, z=60.15, yaw=0.265, parent=0)
assert set(ward) == set(info)


def packet(f, r):
    a = r.encode("ascii")
    assert 0 < len(a) < 160
    f.write(struct.pack("<I", len(a)))
    f.write(a)


def rgb(png):
    data = png.read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    wide, hi = struct.unpack(">II", data[16:24])
    assert max(wide, hi) <= 8192
    key = hashlib.sha256(data).hexdigest()
    path = texDir / (key + ".png")
    if not path.exists():
        put(path, data)
    assert path.stat().st_size == len(data)
    return key


def mesh(cp, b, n, src, digit, wear, morphs):
    pts = np.array(b["xyz"], dtype="<f4").reshape(-1, 3)
    uv = np.array(b["uv"], dtype="<f4").reshape(-1, 2)
    size = len(pts)
    assert (
        len(uv) == size
        and 0 < size < 150000
        and np.isfinite(pts).all()
        and np.isfinite(uv).all()
    ), (n, size)
    uv[:, 1] = 1 - uv[:, 1]
    digitseq = np.zeros((size, 4), np.uint8)
    rest = np.zeros((size, 3), np.float32)
    code = src.get("weights", {}).get(n)
    mapped = bool(code)
    weights = (
        np.frombuffer(base64.b64decode(code), dtype=np.uint8).reshape(-1, 4).copy()
        if mapped
        else np.zeros((size, 4), np.uint8)
    )
    assert len(weights) == size and weights[:, ::2].max() <= 10, (
        n,
        size,
        len(weights),
        weights[:, ::2].max(),
    )
    head = bool(re.match("^(Hair|Eye|Face|Brow|Hat)", n, re.I))
    skirt = n == "Skirt"
    drape = n.lower() in ("cos", "mant", "shirt")
    if mapped and not head and not skirt and wear != "2019":
        x, y = pts[:, :2].T
        foot = (y < 0.195) & ((weights[:, 0] == 0) | (y < 0.056))
        adj = (y < 0.195) & ~foot & (weights[:, 1].astype("i") + weights[:, 3] < 255)
        weights[foot, 0] = ((x >= 0) * 5 + np.where(y < 0.115, 3, 2))[foot]
        weights[foot, 1] = 255
        weights[foot, 2:] = 0
        weights[adj, 1] = 255 - weights[adj, 3]
    digits = base64.b64decode(digit.get(n, ""))
    grip = src.get("grip", {}).get(n, [])
    for j, (v, a, c, e) in enumerate(grip):
        rest[v, :] = a, c, e
        if j < len(digits):
            digitseq[v, 0] = digits[j]
    assert digitseq.max() <= 10
    arr = np.column_stack([pts, uv, rest]).astype("<f4")
    raw = np.column_stack([arr.view("u1"), weights, digitseq]).tobytes()
    assert len(raw) == size * 40
    out = []
    for ind, faces in enumerate(
        b["tris"] if n == "Eye" else [[x for r in b["tris"] for x in r]]
    ):
        if not faces:
            continue
        t = b.get("tex", "")
        if not t:
            t = (
                "hair"
                if n.startswith("Hair")
                else ("eye_highlightmain" if ind == 0 else "eye")
                if n == "Eye"
                else "face"
                if n in ("Face", "Brow")
                else "skin"
                if n == "Skin"
                else "cos"
            )
        if n.lower() == "sotai":
            t = "skin"
        indices = np.array(faces, dtype="<u4")
        assert (
            len(indices) % 3 == 0 and 0 < len(indices) < 900000 and indices.max() < size
        )
        flags = (
            int(head)
            + int(skirt) * 2
            + int(drape) * 4
            + 8 * int(t == "eye_highlightmain")
            + 16 * int(t in ("skin", "face"))
        )
        f = io.BytesIO()
        packet(f, n)
        packet(f, rgb(cp / (t + ".png")))
        f.write(struct.pack("<III", flags, size, len(indices)))
        f.write(raw)
        f.write(indices.tobytes())
        keys = {k: a for k, a in morphs.get(n, {}).items() if a}
        f.write(struct.pack("<I", len(keys)))
        for key, rows in keys.items():
            packet(f, key)
            assert all(0 <= i < size for i, x, y, z in rows)
            f.write(struct.pack("<I", len(rows)))
            for row in rows:
                f.write(struct.pack("<Ifff", *row))
        out.append(f.getvalue())
        stats["vertices"] += size
        stats["triangles"] += len(indices) // 3
    return out


def save(f, sections):
    assert 0 < len(sections) <= 80
    put(f, b"HSU2" + struct.pack("<I", len(sections)) + b"".join(sections))


stats = Counter()


def loadcast():
    manifest = {}
    table = []
    for who, items in ward.items():
        dest = folder / who
        dest.mkdir(exist_ok=True)
        name = wb / "maika" if who == "maika" else wb / "dorm" / who
        model = json.loads((name / "model.json").read_bytes())
        moods = json.loads((name / "moods2.json").read_bytes())
        base = [v for v in model if not v["name"].endswith("_FesOnly")]
        face = [v for v in base if v["name"] in ("Eye", "Face", "Brow")]
        yy = next(v for v in face if v["name"] == "Eye")["xyz"][1::3]
        eyes = (min(yy) + max(yy)) / 2
        slots = []
        for v in face:
            slots.extend(mesh(name, v, v["name"], {}, {}, "", moods))
        save(dest / "head.wmesh", slots)
        parts = {v["name"] for v in face}
        fits = {}
        for code, title in items:
            assert re.fullmatch("[0-9]{4,6}", code)
            src = wb / "wardrobe" / who / code
            data = json.loads((src / "body.json").read_bytes())
            fits[code] = data["joints"]
            body = data["body"]
            actual = body or {v["name"]: v for v in base if v["name"] not in parts}
            slots = []
            for n, b in actual.items():
                assert n not in parts
                slots.extend(
                    mesh(
                        src if body else name,
                        b,
                        n,
                        data,
                        finger.get(who, {}).get(code, {}),
                        code,
                        {},
                    )
                )
            save(dest / (code + ".wmesh"), slots)
            stats["fits"] += 1
        print(who, len(fits), round(eyes, 3), len(list(texDir.iterdir())), flush=True)
        manifest[who] = {
            **info[who],
            "height": eyes,
            "faces": {k: v for k, v in moods.items() if k not in parts},
            "fits": fits,
        }
        table.append(
            dict(
                id=who,
                x=info[who]["x"],
                z=info[who]["z"],
                yaw=info[who]["yaw"],
                height=eyes,
                fits=list(fits),
            )
        )
    assert stats["fits"] == 398
    put(
        folder / "manifest.js",
        "window.campusWardrobe="
        + compact(ward)
        + ";\nwindow.walkCast="
        + compact(manifest)
        + ";\n",
    )
    put(folder / "places.json", compact(table))
    print(stats)


def motion():
    groups = {}
    missing = []
    for k in bank:
        if k in official:
            continue
        assert re.fullmatch(r"[0-9]{1,10}(?:_[0-9]+)?(?:-r)?", k), k
        file = wb / "motionbank" / (k + ".json")
        if not file.is_file():
            missing.append(k)
            continue
        val = json.loads(file.read_bytes())
        assert val.get("a") or val.get("l")
        group = str(int(k[:5]) % 32)
        groups.setdefault(group, {})[k] = val
    for group, d in groups.items():
        put(motions / (group + ".js"), "window.walkSteps?.(" + compact(d) + ");\n")
    print(
        "featured",
        len(official),
        "bank",
        len(bank),
        "groups",
        len(groups),
        "absent",
        len(missing),
        missing[:6],
    )
    assert not missing


def read(f):
    return gzip.decompress(next(a.glob(f + ".*.bin")).read_bytes())


def decode(b, i, count, k, n):
    data = np.frombuffer(b, dtype="u1", count=count * n * k, offset=i).reshape(
        k, n, count
    )
    raw = data[:, 0, :].astype("i")
    if n == 2:
        raw |= data[:, 1, :].astype("i") << 8
    delta = (raw >> 1) ^ (-(raw & 1))
    return np.bitwise_and(delta.cumsum(axis=1).T, (1 << (8 * n)) - 1)


def convert(tex):
    if not tex:
        return "white"
    f = next(a.glob("bakedtex-" + tex + ".*.webp"))
    key = hashlib.sha256(f.read_bytes()).hexdigest()
    name = out / "Atlas" / (key + ".png")
    if not name.is_file():
        subprocess.run(
            [
                "ffmpeg",
                "-nostdin",
                "-loglevel",
                "error",
                "-hide_banner",
                "-threads",
                "1",
                "-i",
                str(f),
                "-pix_fmt",
                "rgba",
                "-c:v",
                "png",
                "-threads",
                "1",
                "-compression_level",
                "5",
                str(name),
            ],
            check=True,
        )
    return key


def pack(name):
    data = read("baked-" + name)
    offset = int.from_bytes(data[:4], "little") + 4
    header = json.loads(data[4:offset])
    groups = collections.defaultdict(list)
    for m in header["meshes"]:
        n, k = m["n"], m["k"]
        at = offset + m["at"]
        assert k % 3 == 0
        pos = decode(data, at, n, 3, 2) * (np.array(m["span"]) / 65535.0) + m["lo"]
        uv = (
            decode(data, at + n * 6, n, 2, 2) * (np.array(m["us"]) / 65535.0) + m["ulo"]
        )
        light = decode(data, at + n * 10, n, 4, 1).astype("u1")
        raw = (
            np.frombuffer(data, dtype="u1", count=3 * k, offset=at + n * 14)
            .reshape(3, k)
            .astype("i")
        )
        values = raw[0] + (raw[1] << 8) + (raw[2] << 16)
        idx = (values == 0).cumsum() - (values == 0) - values
        idx = idx.reshape(-1, 3)[:, [0, 2, 1]].reshape(-1)
        assert (
            idx.max() < n
            and idx.min() >= 0
            and np.isfinite(pos).all()
            and np.isfinite(uv).all()
        )
        color = np.array(m.get("tint", m.get("color", [1.0, 1.0, 1.0])))
        if "tint" in m or m.get("kit"):
            color = np.where(
                color <= 0.04045, color / 12.92, np.power((color + 0.055) / 1.055, 2.4)
            )
        encoded = np.rint(np.sqrt(np.clip(color / 2, 0, 1)) * 255).astype("u1")
        tint = np.tile(
            np.r_[encoded, np.uint8(round(m.get("alpha", 1.0) * 255))], (n, 1)
        )
        vtx = np.column_stack([pos, uv]).astype("<f4")
        assert vtx.shape == (n, 5) and light.shape == (n, 4) and tint.shape == (n, 4)
        grp = (m["tex"], m["surface"] == 1)
        groups[grp].append(
            (np.column_stack([np.ascontiguousarray(vtx).view("u1"), light, tint]), idx)
        )
    sink = io.BytesIO()
    sink.write(b"HSF1" + struct.pack("<I", len(groups)))
    total = verts = 0
    for (tex, glass), sections in groups.items():
        key = convert(tex)
        packet(sink, key)
        pts = []
        inds = []
        base = 0
        for v, i in sections:
            pts.append(v)
            inds.append(i + base)
            base += len(v)
        v = np.concatenate(pts)
        i = np.concatenate(inds).astype("<u4")
        assert len(v) < 280000 and len(i) < 1500000 and v.shape[1] == 28
        sink.write(struct.pack("<III", int(glass), len(v), len(i)))
        sink.write(v.tobytes())
        sink.write(i.tobytes())
        total += len(i) // 3
        verts += len(v)
    f = out / (name + ".wmesh")
    f.write_bytes(sink.getvalue())
    print(name, len(header["meshes"]), len(groups), verts, total, flush=True)
    return [len(groups), verts, total]


def grid(key):
    data = read("bakedgrid-" + key)
    x, z, a0, b0 = struct.unpack("<iiff", data[:16])
    p = np.frombuffer(data, "<i2", offset=16)
    assert p.size == x * z
    blocked = p == -32768
    (out / (key + ".floor")).write_bytes(
        data[:16] + np.packbits(blocked, bitorder="little").tobytes()
    )


def export_festival():
    (out / "Atlas").mkdir(exist_ok=True, parents=True)
    plans = json.loads(
        (source_ui / "rooms.js").read_text("utf8").split("=", 1)[1].rstrip(";\n")
    )
    data = []
    names = {
        "schoolHall": ["hall_fest", "hall_fest_1f"],
        "hall2f": ["hall_fest", "hall_fest_2f"],
        "hall3f": ["hall_fest", "hall_fest_b"],
        "hall4f": ["hall_fest", "hall_fest_b"],
        "exhibit": ["exhibit_fest"],
        "lobby2f": ["lobby_fest"],
        "music": ["music_fest"],
    }
    counts = {}
    for building in ["school", "recital"]:
        for room in plans["inside"][building]["rooms"]:
            which = room["key"]
            for name in names.get(which, []):
                if name not in counts:
                    counts[name] = pack(name)
                    grid(name)
                data.append(
                    dict(
                        map="L_room_" + building,
                        place=which,
                        name=name,
                        **room["frame"],
                    )
                )
    grid("music_plain")
    assert len(counts) == 7 and len(data) == 11
    write("Festival/layout.json", js(data))
    print(
        "draws,verts,tris",
        np.sum([counts[d["name"]] for d in data], axis=0),
        len(list((out / "Atlas").glob("*.png"))),
        "maps",
    )


def export_camera():
    """Compact, double-sided sight-line data for individual dorm rooms.

    The navigation surface also blocks *walking* across low beds and chairs.
    Use the visible room triangles for camera clearance instead. Positions
    are stored relative to the resident marker in millimetres, UE axes.
    """
    for name, place in info.items():
        if name == "maika":
            continue
        data = read("baked-" + name)
        offset = int.from_bytes(data[:4], "little") + 4
        header = json.loads(data[4:offset])
        assert header["id"] == name
        sign = 1 if place["x"] > 0 else -1
        chunks = []
        for item in header["meshes"]:
            if "alpha" in item["tex"].lower():
                continue
            n, k = item["n"], item["k"]
            at = offset + item["at"]
            vertices = decode(data, at, n, 3, 2)
            xyz = vertices * (np.array(item["span"]) / 65535.0) + item["lo"]
            xyz = (xyz[:, [0, 2, 1]] - [-1.1, 0.015, 0]) * [sign, sign, 1]
            raw = (
                np.frombuffer(data, dtype="u1", count=3 * k, offset=at + n * 14)
                .reshape(3, k)
                .astype("i")
            )
            values = raw[0] + (raw[1] << 8) + (raw[2] << 16)
            idx = (values == 0).cumsum() - (values == 0) - values
            assert idx.max() < n and idx.min() >= 0 and k % 3 == 0
            tri = xyz[idx.reshape(-1, 3)]
            # The lens stays above ankle height. Keep even small furniture
            # details at eye level and walls over the full vertical range.
            chunks.append(tri[tri[:, :, 2].max(axis=1) > 0.08])
        tri = np.rint(np.concatenate(chunks) * 1000.0)
        assert np.isfinite(tri).all() and np.abs(tri).max() < 12000
        edges = tri[:, 1:] - tri[:, :1]
        area = np.cross(edges[:, 0], edges[:, 1])
        tri = tri[np.any(area, axis=1)]
        assert 1000 < len(tri) < 250000
        # Sort by Morton code so runtime can form a balanced tree with a
        # single contiguous array and no triangle index or node file.
        centers = tri.mean(axis=1)
        lo, hi = centers.min(axis=0), centers.max(axis=0)
        grid = np.rint(1023.0 * (centers - lo) / (hi - lo)).astype(np.uint32)
        keys = np.zeros(len(tri), dtype=np.uint32)
        for bit in range(10):
            for axis in range(3):
                keys |= ((grid[:, axis] >> bit) & 1) << (3 * bit + axis)
        ordered = tri[np.argsort(keys, kind="stable")].astype("<i2")
        dst = folder / name
        dst.mkdir(exist_ok=True, parents=True)
        put(dst / "sight.bin", struct.pack("<4sI", b"HLC1", len(tri)) + ordered.tobytes())


def export_poses():
    data = (
        s[s.index("const nativePhysics=") : s.index(",fingerIds=")]
        + ";const "
        + s[
            s.index("bank={", s.index(",fingerIds=")) : s.index(
                "const categories=", s.index(",fingerIds=")
            )
        ]
        + s[s.index("const walkFrames=") : s.index("function stepPlayer(")]
    )
    assert len(data) < 500000 and "fingerIds" not in data
    put(folder / "poses.js", data)


if __name__ == "__main__":
    texDir.mkdir(parents=True, exist_ok=True)
    motions.mkdir(exist_ok=True)
    loadcast()
    motion()
    export_poses()
    export_camera()
    export_festival()
