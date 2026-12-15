import bpy, sys, os, math

argv = sys.argv[sys.argv.index('--') + 1:]
src, outdir = argv[0], argv[1]
os.makedirs(outdir, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)

arm = None
for o in bpy.data.objects:
    if o.type == 'ARMATURE':
        arm = o
        break

print('ACTIONS', [(a.name, a.frame_range[:]) for a in bpy.data.actions])
print('ARMATURE', arm.name if arm else None)

# scene setup
scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
scene.render.resolution_x = 640
scene.render.resolution_y = 900
scene.render.film_transparent = False
scene.display.shading.light = 'STUDIO'
scene.display.shading.color_type = 'TEXTURE'
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.display.render_aa = '8'
world = bpy.data.worlds.new('w')
scene.world = world
world.color = (0.13, 0.14, 0.16)

# bounds
import mathutils
mn = mathutils.Vector((1e9, 1e9, 1e9))
mx = mathutils.Vector((-1e9, -1e9, -1e9))
for o in bpy.data.objects:
    if o.type != 'MESH':
        continue
    for v in o.bound_box:
        w = o.matrix_world @ mathutils.Vector(v)
        mn = mathutils.Vector((min(mn[i], w[i]) for i in range(3)))
        mx = mathutils.Vector((max(mx[i], w[i]) for i in range(3)))
center = (mn + mx) * 0.5
height = mx.z - mn.z
print('BOUNDS', tuple(round(v, 3) for v in mn), tuple(round(v, 3) for v in mx), 'h', round(height, 3))

cam_data = bpy.data.cameras.new('cam')
cam = bpy.data.objects.new('cam', cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam_data.type = 'ORTHO'
cam_data.ortho_scale = height * 1.25
cam.location = (center.x, mn.y - 6, center.z)
cam.rotation_euler = (math.radians(90), 0, 0)

# actions: render one representative frame of each interesting action
if arm:
    arm.animation_data_create()

targets = []
for a in bpy.data.actions:
    if a.name.startswith('animation_') or a.name in ('calm', 'run'):
        targets.append(a)

for a in targets:
    arm.animation_data.action = a
    fr = a.frame_range
    mid = (fr[0] + fr[1]) * 0.5
    for tag, frame in (('a', fr[0] + max(1, (fr[1] - fr[0]) * 0.25)), ('b', mid), ('c', fr[0] + max(2, (fr[1] - fr[0]) * 0.7))):
        scene.frame_set(int(round(frame)))
        scene.render.filepath = os.path.join(outdir, f'{a.name}-{tag}.png')
        bpy.ops.render.render(write_still=True)
        print('WROTE', scene.render.filepath)
