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

target = None
for o in bpy.data.objects:
    if o.type == 'ARMATURE':
        target = o
        break
if target is None:
    raise RuntimeError('no hero armature')
print('TARGET', target.name, len(target.data.bones))
print('TARGET BONES', [b.name for b in target.data.bones][:8])

for fbx_path, clip_name in jobs:
    before = set(o.name for o in bpy.data.objects)
    before_actions = set(a.name for a in bpy.data.actions)
    bpy.ops.import_scene.fbx(filepath=fbx_path, use_anim=True)
    new_objs = [o for o in bpy.data.objects if o.name not in before]
    src = None
    for o in new_objs:
        if o.type == 'ARMATURE':
            src = o
            break
    if src is None:
        print('SKIP no armature', fbx_path)
        continue

    # 只看这次导入产生的动作，别误选主角自带的 animation_1/2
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
    print('CLIP', clip_name, 'src', src.name, 'action', best.name, len(best.fcurves), start, end)

    tgt = target
    tgt.animation_data_create()
    act = bpy.data.actions.new(clip_name)
    tgt.animation_data.action = act

    matched = 0
    for pb in tgt.pose.bones:
        sb = src.data.bones.get(pb.name)
        if not sb:
            continue
        c = pb.constraints.new('COPY_ROTATION')
        c.name = 'RETARGET'
        c.target = src
        c.subtarget = sb.name
        c.target_space = 'WORLD'
        c.owner_space = 'WORLD'
        matched += 1
    print('MATCHED BONES', matched)

    bpy.context.view_layer.objects.active = tgt
    for o in bpy.context.selected_objects:
        o.select_set(False)
    tgt.select_set(True)
    bpy.ops.object.mode_set(mode='POSE')
    bpy.ops.pose.select_all(action='SELECT')
    bpy.context.scene.frame_start = start
    bpy.context.scene.frame_end = end
    bpy.ops.nla.bake(
        frame_start=start,
        frame_end=end,
        step=1,
        only_selected=True,
        visual_keying=True,
        clear_constraints=True,
        clear_parents=False,
        use_current_action=True,
        bake_types={'POSE'},
    )
    bpy.ops.object.mode_set(mode='OBJECT')
    act.name = clip_name
    act.use_fake_user = True

    out = os.path.join(out_dir, clip_name + '.glb')
    for o in bpy.data.objects:
        o.select_set(False)
    tgt.select_set(True)
    bpy.context.view_layer.objects.active = tgt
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

    # 清掉 FBX 临时对象与动作，避免污染下一轮
    for o in new_objs:
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.actions.remove(best)
    tgt.animation_data.action = None

print('DONE')
