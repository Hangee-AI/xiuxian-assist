import bpy
import sys
import math
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
hero_path, char_path, out_path = args[0], args[1], args[2]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30
bpy.ops.import_scene.gltf(filepath=hero_path)

arm = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
hero_mesh = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
print('HERO', arm.name, 'mesh', hero_mesh.name, len(hero_mesh.data.vertices))

def bbox(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return mn, mx

hmn, hmx = bbox(hero_mesh)
hh = hmx.z - hmn.z
print('HERO BBOX', [round(v, 3) for v in hmn], [round(v, 3) for v in hmx], 'height', round(hh, 3))

before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=char_path)
char = None
for o in bpy.data.objects:
    if o in before or o.type != 'MESH':
        continue
    char = o
print('CHAR', char.name, len(char.data.vertices))
cmn, cmx = bbox(char)
ch = cmx.z - cmn.z
s = hh / max(ch, 1e-6)
char.scale = (s, s, s)
bpy.context.view_layer.update()
cmn, cmx = bbox(char)
char.location.x += ((hmn.x + hmx.x) / 2) - ((cmn.x + cmx.x) / 2)
char.location.y += ((hmn.y + hmx.y) / 2) - ((cmn.y + cmx.y) / 2)
char.location.z += hmn.z - cmn.z
bpy.context.view_layer.update()
print('CHAR ALIGNED scale', round(s, 4), 'loc', [round(v, 3) for v in char.location])

# 用主角网格的蒙皮权重做最近面插值，给静态衣服套上骨架
bpy.context.view_layer.objects.active = char
char.select_set(True)
for o in bpy.data.objects:
    if o is not char:
        o.select_set(False)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

print('HERO GROUPS', len(hero_mesh.vertex_groups), [g.name for g in hero_mesh.vertex_groups][:6])
# 目标网格先建同名空组，Data Transfer 才能落权重
for vg in hero_mesh.vertex_groups:
    char.vertex_groups.new(name=vg.name)

dt = char.modifiers.new('WeightTransfer', 'DATA_TRANSFER')
dt.object = hero_mesh
dt.use_vert_data = True
dt.data_types_verts = {'VGROUP_WEIGHTS'}
dt.vert_mapping = 'POLYINTERP_NEAREST'
dt.layers_vgroup_select_src = 'ALL'
dt.layers_vgroup_select_dst = 'NAME'
bpy.ops.object.modifier_apply(modifier=dt.name)
print('TRANSFERRED groups', len(char.vertex_groups))

# 挂到原骨架上，保留原有动作
char.parent = arm
char.matrix_parent_inverse = arm.matrix_world.inverted()
mod = char.modifiers.new('Armature', 'ARMATURE')
mod.object = arm
mod.use_vertex_groups = True

# 删掉原主角网格，只导出新衣服
bpy.data.objects.remove(hero_mesh, do_unlink=True)
for a in bpy.data.actions:
    a.use_fake_user = True

for o in bpy.data.objects:
    o.select_set(o is char or o is arm)
bpy.context.view_layer.objects.active = arm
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
