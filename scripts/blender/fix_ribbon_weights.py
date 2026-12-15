"""把长飘带从手/手指权重里摘出来，按连通块整块绑到一根"会动的父骨"上。

背景：char1 是静态模型，权重是从 hero-v1 表面迁移来的。hero-v1 的绑定姿势
里双手垂在胯侧，char1 的飘带正好从那里垂下来，于是整条飘带被迁移成
Hand/手指权重；一播动画就被拽成一块横向硬板。

处理：hand 权重占比高、且竖向跨度大的连通块，整块重新绑到候选骨（前臂、
上臂、躯干、大腿）中当前权重最高的一根；没有候选权重时按飘带顶端到骨骼
线段的距离选最近的一根。整块 1.0 权重，避免同一块布被两根相隔很远的骨骼
撕开。
"""
import bpy, sys, collections, os
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
src = argv[0]
out = argv[1]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)

mesh = max([o for o in bpy.data.objects if o.type == 'MESH'], key=lambda o: len(o.data.vertices))
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
me = mesh.data
n = len(me.vertices)

# ---------- 连通块 ----------
parent = list(range(n))

def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

def union(a, b):
    ra, rb = find(a), find(b)
    if ra != rb:
        parent[rb] = ra

for e in me.edges:
    union(e.vertices[0], e.vertices[1])

comp_of = [0] * n
comps = {}
for i in range(n):
    r = find(i)
    if r not in comps:
        comps[r] = len(comps)
    comp_of[i] = comps[r]

verts = collections.defaultdict(list)
for i in range(n):
    verts[comp_of[i]].append(i)

groups = {g.index: g.name for g in mesh.vertex_groups}
group_by_name = {g.name: g for g in mesh.vertex_groups}
HAND = ('Hand', 'Thumb', 'Index', 'Middle', 'Ring', 'Pinky')

def is_hand(name):
    return any(h in name for h in HAND)

agg = collections.defaultdict(collections.Counter)
for i, v in enumerate(me.vertices):
    c = comp_of[i]
    for ge in v.groups:
        if ge.weight > 0.001:
            agg[c][groups.get(ge.group, str(ge.group))] += ge.weight

# ---------- 候选骨 ----------
# 长飘带只挂到骨盆：手臂和腿的摆幅大，整条布挂上去会变成横板；
# 骨盆在跑动里转得最少，飘带保持自然下垂。
CAND = ['mixamorig:Hips']
CAND = [c for c in CAND if c in group_by_name]

bone_seg = {}
for b in arm.data.bones:
    if b.name in CAND:
        bone_seg[b.name] = (arm.matrix_world @ b.head_local, arm.matrix_world @ b.tail_local)

def seg_dist(p, a, b):
    ab = b - a
    t = 0.0
    denom = ab.length_squared
    if denom > 1e-9:
        t = max(0.0, min(1.0, (p - a).dot(ab) / denom))
    return (p - (a + ab * t)).length

fixed = 0
report = []
for cid, vs in verts.items():
    total = sum(agg[cid].values())
    if total <= 0:
        continue
    hand_w = sum(w for k, w in agg[cid].items() if is_hand(k))
    zs = [me.vertices[i].co.z for i in vs]
    zspan = max(zs) - min(zs)
    if hand_w / total < 0.25 or zspan < 0.45:
        continue

    co = [me.vertices[i].co for i in vs]
    cen = sum(co, Vector()) / len(co)
    # 按左右侧过滤手臂/腿骨，避免右侧布条吸到左侧骨
    allowed = []
    for c in CAND:
        if c.startswith('mixamorig:Left') and cen.x < 0.12:
            continue
        if c.startswith('mixamorig:Right') and cen.x > -0.12:
            continue
        allowed.append(c)

    scores = {c: sum(w for k, w in agg[cid].items() if k == c) for c in allowed}
    pick = max(scores, key=lambda c: scores[c])
    if scores[pick] <= 1e-6:
        # 按飘带顶端离骨骼线段的距离选
        top = sorted(co, key=lambda v: -v.z)[:max(4, len(co) // 6)]
        tip = sum(top, Vector()) / len(top)
        pick = min(allowed, key=lambda c: seg_dist(tip, bone_seg[c][0], bone_seg[c][1]))

    g = group_by_name[pick]
    # 清空该块所有顶点权重，整块绑到 pick
    for i in vs:
        for ge in list(me.vertices[i].groups):
            mesh.vertex_groups[ge.group].remove([i])
        g.add([i], 1.0, 'REPLACE')
    fixed += 1
    report.append((len(vs), round(hand_w / total, 2), round(zspan, 2), pick, tuple(round(x, 2) for x in cen)))

print('FIXED components', fixed, 'verts', sum(r[0] for r in report))
for r in sorted(report, reverse=True)[:20]:
    print('  verts=%d hand=%.2f zspan=%.2f -> %s cen=%s' % r)

os.makedirs(os.path.dirname(out), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=out,
    export_format='GLB',
    export_animations=True,
    export_animation_mode='ACTIONS',
    export_anim_slide_to_zero=True,
    export_yup=True,
)
print('WROTE', out)
