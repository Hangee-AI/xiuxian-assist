import bpy, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
path = argv[0]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=path)
for o in bpy.data.objects:
    if o.type == 'MESH':
        me = o.data
        xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]; zs = [v.co.z for v in me.vertices]
        print('MESH', o.name, 'verts', len(me.vertices))
        print('  local x', round(min(xs), 3), round(max(xs), 3), 'y', round(min(ys), 3), round(max(ys), 3), 'z', round(min(zs), 3), round(max(zs), 3))
        print('  world matrix', [[round(v, 3) for v in row] for row in o.matrix_world])
        print('  scale', [round(v, 4) for v in o.scale])
    if o.type == 'ARMATURE':
        print('ARM', o.name, 'scale', [round(v, 4) for v in o.scale], 'rot', [round(v, 2) for v in o.rotation_euler])
