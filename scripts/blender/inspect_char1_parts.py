import bpy, sys, collections
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
path = argv[0]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=path)

meshes = [o for o in bpy.data.objects if o.type == 'MESH']
print('MESHES', [(o.name, len(o.data.vertices), len(o.data.polygons)) for o in meshes])
arms = [o for o in bpy.data.objects if o.type == 'ARMATURE']
print('ARMATURES', [(a.name, len(a.data.bones)) for a in arms])
print('ACTIONS', [(a.name, tuple(round(v, 2) for v in a.frame_range)) for a in bpy.data.actions])
print('VGROUPS', [g.name for g in meshes[0].vertex_groups] if meshes else [])

for o in meshes:
    me = o.data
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

    comps = collections.defaultdict(list)
    for i in range(n):
        comps[find(i)].append(i)

    ranked = sorted(comps.values(), key=len, reverse=True)
    print('COMPONENTS', len(ranked), 'top sizes', [len(c) for c in ranked[:25]])
    for ci, c in enumerate(ranked[:25]):
        co = [me.vertices[i].co for i in c]
        mn = Vector((min(v.x for v in co), min(v.y for v in co), min(v.z for v in co)))
        mx = Vector((max(v.x for v in co), max(v.y for v in co), max(v.z for v in co)))
        cen = sum(co, Vector()) / len(co)
        print('  part', ci, 'verts', len(c), 'min', tuple(round(v, 2) for v in mn), 'max', tuple(round(v, 2) for v in mx), 'center', tuple(round(v, 2) for v in cen))
