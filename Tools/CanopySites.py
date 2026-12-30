"""Bake local branch origins from the imported city GLBs. Run with Python + NumPy.

The city importer keeps species in vertex alpha. A single draw can contain several
dozen trees and ground cover. Never use the bounds of that draw as one emitter.
The campus has individual tree transforms, which are read live in the game.
"""
import json
import struct
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "ArtSource/raw"
OUTPUT = ROOT / "Content/Hasu/Climate/CanopySites.json"
CHERRY, MAPLE, LEAF = 220, 199, 146


def foliage(path):
    with path.open("rb") as fp:
        header = fp.read(12)
        assert header[:4] == b"glTF", path
        size, tag = struct.unpack("<I4s", fp.read(8))
        assert tag == b"JSON", path
        scene = json.loads(fp.read(size))
        start = fp.tell() + 8

        def read(index, kind, channels):
            accessor = scene["accessors"][index]
            view = scene["bufferViews"][accessor["bufferView"]]
            assert "byteStride" not in view and accessor["componentType"] == (5126 if kind == "<f4" else 5121)
            fp.seek(start + view.get("byteOffset", 0) + accessor.get("byteOffset", 0))
            return np.fromfile(fp, kind, accessor["count"] * channels).reshape(-1, channels)

        for mesh in scene.get("meshes", []):
            name = mesh["name"]
            lookout = name.startswith("SM_utatsu_Lookout_") and 214 <= int(name.rsplit("_", 1)[1]) <= 234
            if "_flora_" not in name and not lookout:
                continue
            for primitive in mesh["primitives"]:
                attrs = primitive["attributes"]
                colors = read(attrs["COLOR_0"], "u1", 4)
                alpha = colors[:, 3]
                # Utatsu uses its own atlas. Kind 16 (deciduous) is alpha 112,
                # kind 21 (hedge) is 147. Never interpret either as cherry.
                if lookout:
                    alpha = np.where(alpha == 112, LEAF, 0)
                yield name, read(attrs["POSITION"], "<f4", 3), alpha


def sites(points, blossom):
    # Group crown fragments in metres, taking the inner part of the actual
    # lower branches. The source has Y up, Unreal has Z up and uses cm.
    _, index, counts = np.unique(np.floor(points[:, [0, 2]] / 3.7), axis=0,
                                     return_inverse=True, return_counts=True)
    order = np.argsort(index.reshape(-1), kind="stable")
    for group in np.split(order, counts.cumsum()[:-1]):
        if len(group) < 28:
            continue
        p = points[group]
        low, height, high = np.percentile(p[:, 1], (3, 45, 97))
        if high - low < (0.65 if blossom else 1.4):
            continue  # includes grass and scattered low shrubs in the leaf draw
        center = np.array([p[:, 0].mean(), height, p[:, 2].mean()])
        x, y, z = p[np.argmin(((p - center) ** 2).sum(axis=1))]
        radius = np.clip(np.linalg.norm(np.ptp(p[:, [0, 2]], axis=0)) * 0.36, .48, 1.70)
        # Use the sign of radius to distinguish blossom sites from autumn-only sites.
        yield [round(float(v) * 100) for v in (x, z, y, radius if blossom else -radius,
                                               np.clip(y - low + 2.1, 1.45, 8.5))]


def generate():
    data = {}
    for path in sorted(RAW.glob("*/*.glb")):
        for name, vertices, alpha in foliage(path):
            for kind in (CHERRY, MAPLE, LEAF):
                # 146 in the brush draw identifies needles, which do not shed in autumn.
                if kind == LEAF and "_flora_" in name and not name.endswith("_1"):
                    continue
                rows = list(sites(vertices[alpha == kind], kind == CHERRY)) if kind in alpha else []
                if rows:
                    level = data.setdefault("L_" + path.parent.name, {})
                    level.setdefault(name, []).extend(rows)
    assert data and any(row[3] > 0 for g in data["L_saigawa"].values() for row in g)
    assert not any(row[3] > 0 for g in data.get("L_masuho", {}).values() for row in g)
    return data


if __name__ == "__main__":
    result = generate()
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_bytes((json.dumps(result, separators=(",", ":"), sort_keys=True) + "\n").encode())
    for key, meshes in result.items():
        rows = [row for group in meshes.values() for row in group]
        print(key, len(rows), sum(row[3] > 0 for row in rows))
