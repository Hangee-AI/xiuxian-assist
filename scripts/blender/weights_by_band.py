import bpy, sys, collections
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
path = argv[0]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=path)
mesh = max([o for o in bpy.data.objects if o.type == 'MESH'], key=lambda o: len(o.data.vertices))
me = mesh.data
groups = {g.index: g.name for g in mesh.vertex_groups}
band = 12
counts = collections.defaultdict(collections.Counter)
for v in me.vertices:
    y = v.co.z
    b = int((y + 2.9) / 5.7 * band)
    b = max(0, min(band - 1, b))
    best = None; bw = 0
    for ge in v.groups:
        if ge.weight > bw:
            bw = ge.weight; best = groups.get(ge.group)
    counts[b][best] += 1
for b in range(band):
    lo = -2.9 + 5.7 * b / band
    hi = -2.9 + 5.7 * (b + 1) / band
    top = counts[b].most_common(6)
    print('band %2d y %.2f..%.2f n=%d %s' % (b, lo, hi, sum(counts[b].values()), top))
