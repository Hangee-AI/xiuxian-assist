import bpy, sys, collections
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
path = argv[0]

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

sizes = collections.Counter(comp_of)
groups = {g.index: g.name for g in mesh.vertex_groups}

HAND = ('Hand', 'Thumb', 'Index', 'Middle', 'Ring', 'Pinky')

def is_hand(name):
    return any(h in name for h in HAND)

def is_finger(name):
    return any(h in name for h in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'))

rows = []
for cid in range(len(comps)):
    pass

# accumulate per component
agg = collections.defaultdict(collections.Counter)
for i, v in enumerate(me.vertices):
    c = comp_of[i]
    for ge in v.groups:
        if ge.weight > 0.001:
            agg[c][groups.get(ge.group, str(ge.group))] += ge.weight

verts = collections.defaultdict(list)
for i in range(n):
    verts[comp_of[i]].append(i)

for cid, vs in verts.items():
    total = sum(agg[cid].values())
    if total <= 0:
        continue
    hand = sum(w for k, w in agg[cid].items() if is_hand(k))
    finger = sum(w for k, w in agg[cid].items() if is_finger(k))
    co = [me.vertices[i].co for i in vs]
    mn = Vector((min(v.x for v in co), min(v.y for v in co), min(v.z for v in co)))
    mx = Vector((max(v.x for v in co), max(v.y for v in co), max(v.z for v in co)))
    zspan = mx.z - mn.z
    diag = (mx - mn).length
    if hand / total > 0.4 and zspan > 0.35:
        cen = sum(co, Vector()) / len(co)
        rows.append((len(vs), zspan, diag, hand / total, finger / total, ci_dummy := cid, mn, mx, cen, agg[cid].most_common(4)))

rows.sort(key=lambda r: -(r[1] * r[0]))
print('LONG HAND-WEIGHTED PARTS', len(rows))
for r in rows[:40]:
    cnt, zspan, diag, hf, ff, cid, mn, mx, cen, top = r
    print('comp=%d verts=%d zspan=%.2f diag=%.2f handfrac=%.2f fingerfrac=%.2f bbox=%s..%s cen=%s groups=%s' % (
        cid, cnt, zspan, diag, hf, ff,
        tuple(round(x, 2) for x in mn), tuple(round(x, 2) for x in mx),
        tuple(round(x, 2) for x in cen), [(k, round(v, 1)) for k, v in top]))
