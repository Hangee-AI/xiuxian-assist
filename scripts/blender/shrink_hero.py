"""把高模角色减面到可进游戏的级别，保留蒙皮权重、骨骼和动画。

用法：
  blender -b -P scripts/blender/shrink_hero.py -- <in.glb> <out.glb> [ratio]

Decimate 必须放在 Armature 之前应用，否则 Blender 会拿已变形的网格去减面；
顶点组权重由 Decimate 自动插值保留，裙摆/手指骨仍然有效。
"""
import bpy
import sys

argv = sys.argv[sys.argv.index('--') + 1:]
src, out = argv[0], argv[1]
ratio = float(argv[2]) if len(argv) > 2 else 0.2

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30
bpy.ops.import_scene.gltf(filepath=src)

mesh = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
arm = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
print('MESH', mesh.name, 'verts', len(mesh.data.vertices), 'polys', len(mesh.data.polygons))
print('ARM', arm.name if arm else None)

bpy.ops.object.select_all(action='DESELECT')
mesh.select_set(True)
bpy.context.view_layer.objects.active = mesh

# 布料形态键会阻止 Decimate 应用；下摆的摆动改由 Skirt 骨骼 + 程序化风场承担。
if mesh.data.shape_keys:
    print('SHAPEKEYS', len(mesh.data.shape_keys.key_blocks))
    mesh.shape_key_clear()

mod = mesh.modifiers.new('Shrink', 'DECIMATE')
mod.decimate_type = 'COLLAPSE'
mod.ratio = ratio
mod.use_collapse_triangulate = True
# 放到最前面，先减面再蒙皮
bpy.ops.object.modifier_move_to_index(modifier=mod.name, index=0)
bpy.ops.object.modifier_apply(modifier=mod.name)

print('AFTER verts', len(mesh.data.vertices), 'polys', len(mesh.data.polygons))
print('GROUPS', len(mesh.vertex_groups))

for o in bpy.data.objects:
    o.select_set(True)
bpy.context.view_layer.objects.active = arm or mesh
bpy.ops.export_scene.gltf(
    filepath=out,
    export_format='GLB',
    use_selection=True,
    export_animations=True,
    export_animation_mode='ACTIONS',
    export_anim_slide_to_zero=True,
    export_apply=False,
    export_yup=True,
    export_skins=True,
)
print('EXPORTED', out)
