import bpy, sys, collections
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
path = argv[0]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=path)

mesh = max([o for o in bpy.data.objects if o.type == 'MESH'], key=lambda o: len(o.data.vertices))
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
print('MESH', mesh.name, len(mesh.data.vertices), 'ARM', arm.name)

# connected components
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

def vgroups_of(i):
    out = []
    for ge in me.vertices[i].groups:
        if ge.weight > 0.001:
            out.append((groups.get(ge.group, str(ge.group)), round(ge.weight, 3)))
    out.sort(key=lambda t: -t[1])
    return out[:4]

# rest positions
arm.data.pose_position = 'REST'
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
ev = mesh.evaluated_get(dg).to_mesh()
rest = [v.co.copy() for v in ev.vertices]
mesh.evaluated_get(dg).to_mesh_clear()

for action in bpy.data.actions:
    arm.data.pose_position = 'POSE'
    ad = arm.animation_data or arm.animation_data_create()
    for tr in ad.nla_tracks:
        tr.mute = True
    ad.action = action
    start, end = action.frame_range
    frame = int((start + end) * 0.4)
    bpy.context.scene.frame_set(frame)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    ev = mesh.evaluated_get(dg).to_mesh()
    disp = []
    for i, v in enumerate(ev.vertices):
        d = (v.co - rest[i]).length
        disp.append((d, i))
    mesh.evaluated_get(dg).to_mesh_clear()
    disp.sort(reverse=True)
    print('ACTION', action.name, 'frame', frame)
    seen = set()
    shown = 0
    for d, i in disp:
        cid = comp_of[i]
        if cid in seen:
            continue
        seen.add(cid)
        vs = [j for j in range(n) if comp_of[j] == cid]
        co = [rest[j] for j in vs]
        mn = Vector((min(v.x for v in co), min(v.y for v in co), min(v.z for v in co)))
        mx = Vector((max(v.x for v in co), max(v.y for v in co), max(v.z for v in co)))
        cen = sum(co, Vector()) / len(co)
        # aggregate group weights in component
        agg = collections.Counter()
        for j in vs:
            for gname, w in vgroups_of(j):
                agg[gname] += w
        top = agg.most_common(4)
        print('  d=%.3f comp=%d verts=%d bbox=%s..%s cen=%s groups=%s vgroups_here=%s' % (
            d, cid, len(vs),
            tuple(round(x, 2) for x in mn), tuple(round(x, 2) for x in mx),
            tuple(round(x, 2) for x in cen),
            [(k, round(v, 1)) for k, v in top],
            vgroups_of(i),
        ))
        shown += 1
        if shown >= 14:
            break
