import bpy
import sys
import math
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
hero_path, fbx_path = args[0], args[1]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30
bpy.ops.import_scene.gltf(filepath=hero_path)
target = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
print('TARGET', target.name, 'rot', [round(math.degrees(v), 2) for v in target.rotation_euler],
      'scale', [round(v, 4) for v in target.scale])
print('TARGET MATRIX', [[round(v, 3) for v in row] for row in target.matrix_world])

bpy.ops.import_scene.fbx(filepath=fbx_path, use_anim=True)
src = next(o for o in bpy.data.objects if o.type == 'ARMATURE' and o is not target)
print('SRC', src.name, 'rot', [round(math.degrees(v), 2) for v in src.rotation_euler],
      'scale', [round(v, 4) for v in src.scale])
print('SRC MATRIX', [[round(v, 3) for v in row] for row in src.matrix_world])

names = ['mixamorig:Hips', 'mixamorig:Spine', 'mixamorig:LeftUpLeg', 'mixamorig:LeftLeg',
         'mixamorig:LeftFoot', 'mixamorig:RightUpLeg', 'mixamorig:LeftArm', 'mixamorig:RightArm']
for name in names:
    tb = target.data.bones.get(name)
    sb = src.data.bones.get(name)
    if not tb or not sb:
        print(name, 'missing')
        continue
    tm = target.matrix_world @ tb.matrix_local
    sm = src.matrix_world @ sb.matrix_local
    tq = tm.to_quaternion()
    sq = sm.to_quaternion()
    ang = math.degrees(tq.rotation_difference(sq).angle)
    print(name, 'delta_deg', round(ang, 2))
    print('   target head', [round(v, 3) for v in (target.matrix_world @ tb.head_local)],
          'quat', [round(v, 3) for v in tq])
    print('   source head', [round(v, 3) for v in (src.matrix_world @ sb.head_local)],
          'quat', [round(v, 3) for v in sq])
