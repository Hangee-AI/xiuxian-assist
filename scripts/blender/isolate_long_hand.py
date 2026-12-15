import bpy, sys, collections, os
from mathutils import Vector
import bmesh

argv = sys.argv[sys.argv.index('--') + 1:]
path = argv[0]
out = argv[1]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=path)

mesh = max([o for o in bpy.data.objects if o.type == 'MESH'], key=lambda o: len(o.data.vertices))
me = mesh.data
n = len(me.vertices)
parent = list(range(n))

def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

def union(a, b):
    ra, rb = find(a), find(b)
    if ra != rb:
        parent[rb] = ra

for e in me.edges:
    union(e.vertices[0], e.vertices[1])

comp_of = [0] * n
comps = {}
for i in range(n):
    r = find(i)
    if r not in comps:
        comps[r] = len(comps)
    comp_of[i] = comps[r]

groups = {g.index: g.name for g in mesh.vertex_groups}
HAND = ('Hand', 'Thumb', 'Index', 'Middle', 'Ring', 'Pinky')
def is_hand(name):
    return any(h in name for h in HAND)

agg = collections.defaultdict(collections.Counter)
for i, v in enumerate(me.vertices):
    c = comp_of[i]
    for ge in v.groups:
        if ge.weight > 0.001:
            agg[c][groups.get(ge.group, str(ge.group))] += ge.weight

verts = collections.defaultdict(list)
for i in range(n):
    verts[comp_of[i]].append(i)

keep = set()
for cid, vs in verts.items():
    total = sum(agg[cid].values())
    if total <= 0:
        continue
    hand = sum(w for k, w in agg[cid].items() if is_hand(k))
    zs = [me.vertices[i].co.z for i in vs]
    zspan = max(zs) - min(zs)
    if hand / total > 0.3 and zspan > 0.45:
        keep.add(cid)

print('KEEP components', len(keep), 'verts', sum(len(verts[c]) for c in keep))

bm = bmesh.new()
bm.from_mesh(me)
bm.verts.ensure_lookup_table()
dead = [v for v in bm.verts if comp_of[v.index] not in keep]
bmesh.ops.delete(bm, geom=dead, context='VERTS')
new_me = bpy.data.meshes.new('longhand')
bm.to_mesh(new_me)
bm.free()
new_obj = bpy.data.objects.new('longhand', new_me)
bpy.context.collection.objects.link(new_obj)

for o in list(bpy.data.objects):
    if o is not new_obj:
        bpy.data.objects.remove(o, do_unlink=True)

os.makedirs(os.path.dirname(out), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB')
print('WROTE', out)
