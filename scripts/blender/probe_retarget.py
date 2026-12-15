import bpy, sys, math
from mathutils import Matrix, Vector

args = sys.argv[sys.argv.index('--') + 1:]
hero_path, fbx_path = args[0], args[1]
frames = [int(x) for x in args[2:]] or [1, 6, 12, 18, 23]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30
bpy.ops.import_scene.gltf(filepath=hero_path)
target = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
before_objs = set(bpy.data.objects); before_actions = set(bpy.data.actions)
bpy.ops.import_scene.fbx(filepath=fbx_path, use_anim=True)
src = next(o for o in bpy.data.objects if o not in before_objs and o.type == 'ARMATURE')
best = max([a for a in bpy.data.actions if a not in before_actions and a.fcurves], key=lambda a: len(a.fcurves))
src.animation_data_create(); src.animation_data.action = best

ordered = []
def walk(b):
    ordered.append(b.name)
    for c in b.children:
        walk(c)
for b in target.data.bones:
    if b.parent is None:
        walk(b)
rest_rot = {pb.name: pb.bone.matrix_local.to_quaternion().copy() for pb in target.pose.bones}
for pb in target.pose.bones:
    pb.rotation_mode = 'QUATERNION'
T_W = target.matrix_world.to_quaternion()
S_W = src.matrix_world.to_quaternion()

def norm(v):
    return v.normalized() if v.length > 1e-9 else v

names = ['mixamorig:Hips', 'mixamorig:Spine', 'mixamorig:LeftUpLeg', 'mixamorig:LeftLeg',
         'mixamorig:LeftFoot', 'mixamorig:RightUpLeg', 'mixamorig:RightLeg', 'mixamorig:RightFoot',
         'mixamorig:LeftArm', 'mixamorig:LeftForeArm', 'mixamorig:RightArm', 'mixamorig:RightForeArm']

for fr in frames:
    bpy.context.scene.frame_set(fr)
    bpy.context.view_layer.update()
    for name in ordered:
        pb = target.pose.bones.get(name); spb = src.pose.bones.get(name)
        if pb is None or spb is None:
            continue
        Rs = spb.bone.matrix_local.to_quaternion(); Qs = spb.matrix.to_quaternion()
        D = (S_W @ Qs) @ (S_W @ Rs).inverted()
        Mt = T_W.inverted() @ (D @ (T_W @ rest_rot[name]))
        loc = pb.matrix.to_translation()
        pb.matrix = Matrix.Translation(loc) @ Mt.to_matrix().to_4x4()
        bpy.context.view_layer.update()
    print('=== FRAME', fr)
    # 源骨架缩放 0.01，方向向量不受影响
    for name in names:
        pb = target.pose.bones.get(name); spb = src.pose.bones.get(name)
        if not pb or not spb:
            continue
        td = norm(pb.tail - pb.head)
        sd = norm(spb.tail - spb.head)
        dot = td.dot(sd)
        print('%s target_dir=(%.2f,%.2f,%.2f) src_dir=(%.2f,%.2f,%.2f) dot=%.3f' % (
            name.replace('mixamorig:', ''), td.x, td.y, td.z, sd.x, sd.y, sd.z, dot))
    th = target.pose.bones['mixamorig:Hips'].head
    tf = target.pose.bones['mixamorig:LeftFoot'].head
    tr = target.pose.bones['mixamorig:RightFoot'].head
    print('hips', [round(v, 2) for v in th], 'Lfoot', [round(v, 2) for v in tf], 'Rfoot', [round(v, 2) for v in tr])
