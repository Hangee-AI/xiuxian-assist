import bpy
import sys
import math

args = sys.argv[sys.argv.index('--') + 1:]

for fbx in args:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=fbx, use_anim=True)
    arm = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
    if not arm:
        print('NO ARM', fbx)
        continue
    acts = [a for a in bpy.data.actions if a.fcurves]
    if not acts:
        print('NO ACTION', fbx)
        continue
    best = max(acts, key=lambda a: len(a.fcurves))
    arm.animation_data_create()
    arm.animation_data.action = best
    s, e = int(best.frame_range[0]), int(best.frame_range[1])
    print('\n== FILE', fbx)
    print('ARM', arm.name, 'ROT', [round(math.degrees(v), 1) for v in arm.rotation_euler])
    print('ACTION', best.name, 'fcurves', len(best.fcurves), 'frames', s, e)
    names = {b.name for b in arm.data.bones}
    for key in ['mixamorig:LeftArm', 'mixamorig:RightArm', 'mixamorig:LeftHand', 'mixamorig:RightHand', 'mixamorig:LeftUpLeg']:
        print('  has', key, key in names)
    # 每个候选骨骼在起始/中点/结束的世界坐标
    frames = [s, s + (e - s) // 4, s + (e - s) // 2, e]
    tracks = {}
    for f in frames:
        bpy.context.scene.frame_set(f)
        bpy.context.view_layer.update()
        row = {}
        for bn in ['mixamorig:LeftHand', 'mixamorig:RightHand', 'mixamorig:LeftFoot', 'mixamorig:RightFoot', 'mixamorig:Hips']:
            pb = arm.pose.bones.get(bn)
            if pb:
                m = arm.matrix_world @ pb.head
                row[bn] = [round(m.x, 3), round(m.y, 3), round(m.z, 3)]
        tracks[f] = row
    for f, row in tracks.items():
        print('  frame', f, row)
