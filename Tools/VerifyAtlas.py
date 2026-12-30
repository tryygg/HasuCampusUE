"""Check the native travel index, its full set of UE routes and a staged package.

From the project root, run python Tools/VerifyAtlas.py [Builds/Native/Windows].
Uses Pillow only for decoding the UI thumbnails.
"""
import json
import math
import re
import sys
from pathlib import Path
from PIL import Image

base = Path(__file__).resolve().parents[1] / "Content"
ui = base / "WalkUI"
atlas_dir = ui / "NativeAtlas"
atlas = json.loads((atlas_dir / "atlas.json").read_text("utf-8-sig"))
routes = json.loads((ui / "routes.json").read_text("utf-8-sig"))
checked, images, worlds = set(), set(), set()


def require(ok, context):
    if not ok:
        raise ValueError(context)


def check(card, key="id"):
    route = card[key]
    require(route in routes and route not in checked, route)
    data = routes[route]
    level = data["level"]
    require(level.startswith("L_") and data["id"] == route, route)
    require(data["site"].startswith(("Postmark_", "Portal_")), route)
    require(all(math.isfinite(data[k]) for k in ("x", "y", "z", "pitch", "yaw")), route)
    require((base / "Hasu/Maps" / (level + ".umap")).is_file(), level)
    if level.startswith("L_room_"):
        require(level in atlas["rooms"], level)
    worlds.add(level)
    checked.add(route)
    require(card["title"].strip(), route)
    images.add(card["image"])


for poi in atlas["campus"]:
    require(all(math.isfinite(poi[k]) for k in ("x", "y")), poi["id"])
    for section in poi["sections"]:
        for item in section["cards"]:
            check(item)
campus_count = len(checked)
for city in atlas["city"]:
    check(city, "route")
    require(math.isfinite(city["north"]), city["id"])
    for shot in city["shots"]:
        require(shot["id"].startswith("@" + city["id"] + "/"), shot["id"])
        require(routes[shot["id"]]["level"] == routes[city["route"]]["level"], shot["id"])
        check(shot)

for view in atlas["views"]:
    images.add(view["image"])
for room, spec in atlas["rooms"].items():
    require(spec["zones"] and room in worlds, room)
    for zone in spec["zones"]:
        n = len(zone["poly"]) // 2
        require(n >= 3 and len(zone["tri"]) == (n - 2) * 3, [room, zone["key"]])
        require(all(0 <= i < n for i in zone["tri"]), [room, zone["key"]])
for name in sorted(images):
    with Image.open(atlas_dir / (name + ".png")) as image:
        image.load()
        require(image.width * 9 == 16 * image.height and image.width >= 320, name)
require(all(len(v) == 3 and all(v) for v in atlas["phrases"].values()), "Incomplete locale table")

print(f"{len(atlas['campus'])} campus areas, {campus_count} campus cards, {len(atlas['rooms'])} floor plans")
print(f"{len(atlas['city'])} city sites, {sum(len(site['shots']) for site in atlas['city'])} photo positions")
print(f"{len(checked)} destination IDs, {len(worlds)} levels, {len(images)} decoded images, {len(atlas['views'])} camera views")
if len(sys.argv) > 1:
    folder = Path(sys.argv[1])
    manifest = set()
    for path in folder.glob("Manifest_*.txt"):
        for line in path.read_text("utf-8-sig").splitlines():
            manifest.add(line.partition("\t")[0].replace("\\", "/"))
    for file in atlas_dir.iterdir():
        if file.is_file():
            require("HasuCampusUE/Content/WalkUI/NativeAtlas/" + file.name in manifest, file)
    for level in worlds:
        require("HasuCampusUE/Content/Hasu/Maps/" + level + ".umap" in manifest, level)
    for entry in manifest:
        require(not re.search(r"CEF3|WebHelper|WebBrowser|\.(?:js|html?)$", entry, re.I), entry)
    print("Packaged manifests contain all mapped levels and native atlas files, no browser runtime or JS/HTML.")

# Menus must point to the same native content the game will actually load.
looks = json.loads((atlas_dir / "looks.json").read_text("utf-8-sig"))
people = ui / "People" if len(sys.argv) == 1 else folder / "HasuCampusUE/Content/WalkUI/People"
cast = json.loads((people / "motion.json").read_text("utf-8-sig"))
require(looks["attire"].keys() == cast["cast"].keys(), "Resident table")
outfits = 0
for person, model in cast["cast"].items():
    require(model["fits"].keys() == looks["attire"][person].keys(), person)
    for outfit in model["fits"]:
        mesh = people / person / (outfit + ".wmesh")
        require(mesh.is_file() and mesh.stat().st_size > 0, mesh)
        outfits += 1
    for channel in ("raw", "mouths", "controls"):
        for key in model["faces"][channel]:
            require(key in looks["expressions"], [person, channel, key])
moves = {item["id"] for item in looks["actions"]}
require(moves == set(cast["gestures"]), "Gesture menu")
frames = set()
for part in range(32):
    file = people / "Steps" / f"{part}.json"
    for key, clip in json.loads(file.read_text("utf-8-sig")).items():
        require(int(key[:5]) % 32 == part and clip["l"] and all(len(row) >= 32 for row in clip["l"]), key)
        frames.add(key)
require(moves == frames, "Gesture lookup")
print(f"{len(cast['cast'])} residents, {outfits} outfit meshes, {len(moves)} indexed motion clips")
