"""Export the existing local motion tables and audio index as UE data. No script engine at runtime."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1] / 'Content/WalkUI'
people = root / 'People'
decoder = json.JSONDecoder()
def table(text, marker):
    return decoder.raw_decode(text.split(marker, 1)[1].lstrip())[0]
def write(name, obj):
    (root/name).write_text(json.dumps(obj, ensure_ascii=False, separators=(',',':')), 'utf8')

manifest = (people/'manifest.js').read_text('utf8')
pose = (people/'poses.js').read_text('utf8')
cast = table(manifest, 'window.walkCast=')
steps = table(pose, 'official=')
catalog = table(pose, 'bank=')
for page in range(32):
    clips = table((people/f'Steps/{page}.js').read_text('utf8'),'window.walkSteps?.(')
    clips.update({k:v for k,v in steps.items() if int(k[:5]) % 32 == page})
    for clip in clips.values():
        if not clip.get('l') and clip.get('a'):
            clip['l'] = clip.pop('a')
    assert all(int(k[:5]) % 32 == page for k in clips)
    write(f'People/Steps/{page}.json', clips)
write('People/motion.json',dict(cast=cast,walk=table(pose,'walkFrames='),run=table(pose,'cycles=')['Jog_Fwd_Loop'],
     breath=table(pose,'nativeBreath='),physics=table(pose,'nativePhysics='),gestures=list(dict.fromkeys([*steps,*catalog]))))
write('tracks.json',table((root/'playlist.js').read_text('utf8'),'window.campusTracks='))
print(len(cast),len(catalog))
