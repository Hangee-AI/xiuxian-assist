import bpy
import sys
import math

hero = sys.argv[sys.argv.index('--') + 1]
char = sys.argv[sys.argv.index('--') + 2]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=hero)
arm = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
print('ARM', arm.name, 'matrix', [round(v, 3) for v in arm.matrix_world.to_translation()], 'scale', [round(v, 3) for v in arm.scale])
for o in meshes:
    bb = [o.matrix_world @ __import__('mathutils').Vector(c) for c in o.bound_box]
    xs = [v.x for v in bb]; ys = [v.y for v in bb]; zs = [v.z for v in bb]
    print('HERO MESH', o.name, 'x', round(min(xs), 3), round(max(xs), 3), 'y', round(min(ys), 3), round(max(ys), 3), 'z', round(min(zs), 3), round(max(zs), 3))
for bn in ['mixamorig:Hips', 'mixamorig:Spine', 'mixamorig:Head', 'mixamorig:LeftShoulder', 'mixamorig:LeftArm', 'mixamorig:LeftHand', 'mixamorig:LeftUpLeg', 'mixamorig:LeftFoot', 'mixamorig:RightFoot']:
    pb = arm.pose.bones.get(bn)
    if pb:
        h = arm.matrix_world @ pb.head
        t = arm.matrix_world @ pb.tail
        print('BONE', bn, 'head', [round(v, 3) for v in h], 'tail', [round(v, 3) for v in t])

before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=char)
for o in bpy.data.objects:
    if o in before or o.type != 'MESH':
        continue
    bb = [o.matrix_world @ __import__('mathutils').Vector(c) for c in o.bound_box]
    xs = [v.x for v in bb]; ys = [v.y for v in bb]; zs = [v.z for v in bb]
    print('CHAR MESH', o.name, 'verts', len(o.data.vertices), 'x', round(min(xs), 3), round(max(xs), 3), 'y', round(min(ys), 3), round(max(ys), 3), 'z', round(min(zs), 3), round(max(zs), 3))
    print('CHAR matrix', [round(v, 3) for v in o.matrix_world.to_translation()], 'scale', [round(v, 3) for v in o.scale])
