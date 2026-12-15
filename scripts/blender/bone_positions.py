import bpy, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
path = argv[0]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=path)

arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
print('ARM matrix', [[round(v, 2) for v in row] for row in arm.matrix_world])
want = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm',
        'LeftHand', 'LeftHandIndex1', 'LeftHandMiddle1', 'LeftUpLeg', 'LeftLeg', 'LeftFoot',
        'RightArm', 'RightForeArm', 'RightHand', 'RightUpLeg', 'RightLeg']
for b in arm.data.bones:
    short = b.name.split(':')[-1]
    if short in want:
        h = arm.matrix_world @ b.head_local
        t = arm.matrix_world @ b.tail_local
        print('BONE', short, 'head', tuple(round(v, 3) for v in h), 'tail', tuple(round(v, 3) for v in t), 'len', round((t - h).length, 3))
