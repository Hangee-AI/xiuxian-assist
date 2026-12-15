import bpy, sys, os, math, mathutils

args = sys.argv[sys.argv.index('--') + 1:]
fbx, outdir = args[0], args[1]
os.makedirs(outdir, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30
bpy.ops.import_scene.fbx(filepath=fbx, use_anim=True)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
acts = [a for a in bpy.data.actions if a.fcurves]
best = max(acts, key=lambda a: len(a.fcurves))
arm.animation_data_create()
arm.animation_data.action = best
s, e = int(best.frame_range[0]), int(best.frame_range[1])
print('CLIP', best.name, s, e)

scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
scene.render.resolution_x = 640
scene.render.resolution_y = 960
scene.display.shading.light = 'STUDIO'
scene.display.shading.color_type = 'TEXTURE'
scene.display.shading.show_shadows = True
scene.display.render_aa = '8'

mn = mathutils.Vector((1e9,)*3); mx = mathutils.Vector((-1e9,)*3)
for o in bpy.data.objects:
    if o.type != 'MESH':
        continue
    for v in o.bound_box:
        w = o.matrix_world @ mathutils.Vector(v)
        mn = mathutils.Vector((min(mn[i], w[i]) for i in range(3)))
        mx = mathutils.Vector((max(mx[i], w[i]) for i in range(3)))
print('BOUNDS', [round(v,2) for v in mn], [round(v,2) for v in mx])
cam_data = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_data)
scene.collection.objects.link(cam); scene.camera = cam
cam_data.type = 'ORTHO'; cam_data.ortho_scale = max(2.0, (mx.z - mn.z) * 1.3)
cx = (mn.x + mx.x) * 0.5
cam.location = (cx, mn.y - 8, (mn.z + mx.z) * 0.5)
cam.rotation_euler = (math.radians(90), 0, 0)
for tag, f in (('a', s), ('b', s + (e - s)//3), ('c', s + 2*(e - s)//3), ('d', e)):
    scene.frame_set(f)
    scene.render.filepath = os.path.join(outdir, f'{tag}.png')
    bpy.ops.render.render(write_still=True)
