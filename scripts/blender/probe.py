import bpy
import sys

args = sys.argv[sys.argv.index('--') + 1:]
hero_path, fbx_path = args[0], args[1]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=hero_path)
hero_arms = [o for o in bpy.data.objects if o.type == 'ARMATURE']
print('HERO ARMS', [(o.name, len(o.data.bones), tuple(round(v, 3) for v in o.rotation_euler)) for o in hero_arms])
ha = hero_arms[0]
for bn in ['mixamorig:Hips', 'mixamorig:Spine', 'mixamorig:LeftUpLeg', 'mixamorig:RightArm']:
    b = ha.data.bones.get(bn)
    print('HERO BONE', bn, b and [round(x, 4) for x in b.matrix_local.to_quaternion()])
print('HERO ACTIONS', [(a.name, len(a.fcurves), tuple(round(x, 2) for x in a.frame_range)) for a in bpy.data.actions])

before = set(o.name for o in bpy.data.objects)
bpy.ops.import_scene.fbx(filepath=fbx_path)
after = [o for o in bpy.data.objects if o.name not in before]
print('FBX OBJECTS', [(o.name, o.type) for o in after])
src_arms = [o for o in after if o.type == 'ARMATURE']
print('FBX ARMS', [(o.name, len(o.data.bones), tuple(round(v, 3) for v in o.rotation_euler)) for o in src_arms])
sa = src_arms[0]
for bn in ['mixamorig:Hips', 'mixamorig:Spine', 'mixamorig:LeftUpLeg', 'mixamorig:RightArm']:
    b = sa.data.bones.get(bn)
    print('FBX BONE', bn, b and [round(x, 4) for x in b.matrix_local.to_quaternion()])
print('FBX ACTIONS', [(a.name, len(a.fcurves), tuple(round(x, 2) for x in a.frame_range)) for a in bpy.data.actions])
print('FBX BONES HEAD', [b.name for b in sa.data.bones][:12])
