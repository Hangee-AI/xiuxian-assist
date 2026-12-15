"""把 Mixamo FBX 的局部骨骼动作逐帧拷到同名目标骨架上。

和 retarget.py 的区别：不做世界空间 Copy Rotation，而是直接复制源骨骼的
pose 局部旋转/位移/缩放。两套 Mixamo 骨架的 rest 变换相同时，这是最稳妥的
重定向方式，不会因为骨架对象变换不同而把腿折起来。
"""
import bpy
import os
import sys

args = sys.argv[sys.argv.index('--') + 1:]
hero_path = args[0]
out_dir = args[1]
jobs = []
for i in range(2, len(args), 2):
    jobs.append((args[i], args[i + 1]))

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30
bpy.ops.import_scene.gltf(filepath=hero_path)

target = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
if target is None:
    raise RuntimeError('no target armature')
print('TARGET', target.name, len(target.data.bones))

os.makedirs(out_dir, exist_ok=True)

for fbx_path, clip_name in jobs:
    before_objs = set(bpy.data.objects)
    before_actions = set(bpy.data.actions)
    bpy.ops.import_scene.fbx(filepath=fbx_path, use_anim=True)
    src = next((o for o in bpy.data.objects if o not in before_objs and o.type == 'ARMATURE'), None)
    if src is None:
        print('SKIP no armature', fbx_path)
        continue
    best = None
    for a in bpy.data.actions:
        if a.name in before_actions or not a.fcurves:
            continue
        if best is None or len(a.fcurves) > len(best.fcurves):
            best = a
    if best is None:
        print('SKIP no action', fbx_path)
        continue
    src.animation_data_create()
    src.animation_data.action = best
    start, end = int(best.frame_range[0]), int(best.frame_range[1])
    print('CLIP', clip_name, 'action', best.name, 'frames', start, end)

    target.animation_data_create()
    tact = bpy.data.actions.new(clip_name)
    target.animation_data.action = tact

    matched = 0
    for fr in range(start, end + 1):
        bpy.context.scene.frame_set(fr)
        for pb in target.pose.bones:
            spb = src.pose.bones.get(pb.name)
            if spb is None:
                continue
            pb.rotation_mode = 'QUATERNION'
            pb.rotation_quaternion = spb.rotation_quaternion.copy()
            # 只拷旋转：FBX 的 Hips 局部位移带着源骨架的单位/轴向，直接拷会把
            # 目标骨架甩到几百米外；上下起伏在 three.js 里另外补。
            pb.keyframe_insert('rotation_quaternion', frame=fr)
            matched += 1
    print('MATCHED KEYS', matched)
    for fc in tact.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'LINEAR'
    tact.use_fake_user = True

    out = os.path.join(out_dir, clip_name + '.glb')
    for o in bpy.data.objects:
        o.select_set(False)
    target.select_set(True)
    bpy.context.view_layer.objects.active = target
    bpy.ops.export_scene.gltf(
        filepath=out,
        export_format='GLB',
        use_selection=True,
        export_animations=True,
        export_animation_mode='ACTIONS',
        export_anim_slide_to_zero=True,
        export_apply=False,
        export_yup=True,
    )
    print('EXPORTED', out)

    for o in [o for o in bpy.data.objects if o not in before_objs]:
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.actions.remove(best)
    target.animation_data.action = None

print('DONE')
