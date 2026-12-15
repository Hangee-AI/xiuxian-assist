"""世界（骨架空间）旋转增量重定向。

不同 Mixamo 骨架的骨骼 rest 朝向可能不同（hero-char1 的手臂 rest 和
run.fbx 就不一样），直接拷 local rotation 会把四肢拧成麻花。
这里改成：先求源骨骼相对自身 rest 的骨架空间旋转增量 D，再把 D 作用到
目标骨骼的 rest 朝向上，得到目标骨骼应有的骨架空间朝向，最后写回
matrix_basis（只动旋转，不动位移/缩放）。
"""
import bpy
import os
import sys

args = sys.argv[sys.argv.index('--') + 1:]
hero_path, fbx_path, out_path = args[0], args[1], args[2]
clip_name = args[3] if len(args) > 3 else 'run'
render_dir = args[4] if len(args) > 4 else ''
start_override = int(args[5]) if len(args) > 5 else None

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30
bpy.ops.import_scene.gltf(filepath=hero_path)
target = next(o for o in bpy.data.objects if o.type == 'ARMATURE')

before_objs = set(bpy.data.objects)
before_actions = set(bpy.data.actions)
bpy.ops.import_scene.fbx(filepath=fbx_path, use_anim=True)
src = next(o for o in bpy.data.objects if o not in before_objs and o.type == 'ARMATURE')

best = None
for a in bpy.data.actions:
    if a.name in before_actions or not a.fcurves:
        continue
    if best is None or len(a.fcurves) > len(best.fcurves):
        best = a
src.animation_data_create()
src.animation_data.action = best
start, end = int(best.frame_range[0]), int(best.frame_range[1])
print('CLIP', clip_name, best.name, start, end)

# 目标骨骼按层级排序，父级先算
ordered = []
def walk(b):
    ordered.append(b.name)
    for c in b.children:
        walk(c)
for b in target.data.bones:
    if b.parent is None:
        walk(b)

target.animation_data_create()
tact = bpy.data.actions.new(clip_name)
target.animation_data.action = tact

# 记录目标 rest 朝向（骨架空间）
rest_rot = {pb.name: pb.bone.matrix_local.to_quaternion().copy() for pb in target.pose.bones}
for pb in target.pose.bones:
    pb.rotation_mode = 'QUATERNION'

# 源 FBX 骨架对象带着 90°X（Y-up -> Z-up），目标 GLB 没有。
# 旋转增量必须在世界空间里算，否则两套坐标轴会差 90°。
T_W = target.matrix_world.to_quaternion()
S_W = src.matrix_world.to_quaternion()

for fr in range(start, end + 1):
    bpy.context.scene.frame_set(fr)
    bpy.context.view_layer.update()
    for name in ordered:
        pb = target.pose.bones.get(name)
        spb = src.pose.bones.get(name)
        if pb is None or spb is None:
            continue
        Rs = spb.bone.matrix_local.to_quaternion()
        Qs = spb.matrix.to_quaternion()
        # 世界空间里源骨骼相对 rest 的旋转增量
        D = (S_W @ Qs) @ (S_W @ Rs).inverted()
        # 把增量作用到目标 rest 的世界朝向上，再转回目标骨架空间
        Mt = T_W.inverted() @ (D @ (T_W @ rest_rot[name]))
        loc = pb.matrix.to_translation()
        from mathutils import Matrix, Vector
        pb.matrix = Matrix.Translation(loc) @ Mt.to_matrix().to_4x4()
        bpy.context.view_layer.update()
        pb.keyframe_insert('rotation_quaternion', frame=fr)
    print('FRAME', fr, 'done')

for fc in tact.fcurves:
    for kp in fc.keyframe_points:
        kp.interpolation = 'LINEAR'
tact.use_fake_user = True

# 渲染几个姿态做人工检查
if render_dir:
    os.makedirs(render_dir, exist_ok=True)
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.render.resolution_x = 640
    scene.render.resolution_y = 960
    scene.display.shading.light = 'STUDIO'
    scene.display.shading.color_type = 'TEXTURE'
    scene.display.shading.show_shadows = True
    scene.display.render_aa = '8'
    import math, mathutils
    mn = mathutils.Vector((1e9, 1e9, 1e9)); mx = mathutils.Vector((-1e9, -1e9, -1e9))
    for o in bpy.data.objects:
        if o.type != 'MESH':
            continue
        for v in o.bound_box:
            w = o.matrix_world @ mathutils.Vector(v)
            mn = mathutils.Vector((min(mn[i], w[i]) for i in range(3)))
            mx = mathutils.Vector((max(mx[i], w[i]) for i in range(3)))
    cam_data = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_data)
    scene.collection.objects.link(cam); scene.camera = cam
    cam_data.type = 'ORTHO'; cam_data.ortho_scale = 7.2
    cx = (mn.x + mx.x) * 0.5
    cam.location = (cx, mn.y - 8, 2.6)
    cam.rotation_euler = (math.radians(90), 0, 0)
    for tag, f in (('a', start), ('b', start + (end - start) // 3),
                   ('c', start + 2 * (end - start) // 3), ('d', end)):
        scene.frame_set(f)
        scene.render.filepath = os.path.join(render_dir, f'{clip_name}-{tag}.png')
        bpy.ops.render.render(write_still=True)

for o in bpy.data.objects:
    o.select_set(False)
target.select_set(True)
bpy.context.view_layer.objects.active = target
bpy.ops.export_scene.gltf(
    filepath=out_path,
    export_format='GLB',
    use_selection=True,
    export_animations=True,
    export_animation_mode='ACTIONS',
    export_anim_slide_to_zero=True,
    export_apply=False,
    export_yup=True,
)
print('EXPORTED', out_path)
