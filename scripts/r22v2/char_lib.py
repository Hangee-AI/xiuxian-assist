"""R-22 v2 · B2 角色程序化建模公共库（在 Blender 4.2 内运行）。
坐标系（建模空间）沿用 glTF：+X 角色左，+Y 向上，+Z 向前。
导出到 Blender 时转换为 (x, -z, y)，Blender glTF 导出器再转回 glTF。
"""
import json
import math
import os
import random
import struct
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Vector, Matrix, Euler

from pose_lib import RigFK, BN, quat_mul, quat_conj, quat_norm, quat_to_mat, mat_to_quat, q_slerp, q_from_axis_angle

HERE = os.path.dirname(os.path.abspath(__file__))
TEXDIR = os.path.join(HERE, 'textures')
TILE_NAMES = [
    'cloth_ink', 'cloth_teal', 'cloth_gray', 'leather_dark',
    'skin_pale', 'stone_moss', 'metal_patina', 'metal_bronze',
    'wood_char', 'hair_ink', 'bandage', 'ash_dark',
    'cloth_blue', 'stone_lantern', 'smoke', 'skin_ash',
    'sash_red', 'ember_cloth', 'shadow_ink', 'shadow_wrap',
]
GRID_COLS = 5
GRID_ROWS = 4
TILE = {n: i for i, n in enumerate(TILE_NAMES)}

MAIN_BONES = [
    'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
    'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
    'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
    'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase',
    'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase',
]
BN = 'mixamorig:'


def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def smooth(x):
    t = clamp(x)
    return t * t * (3 - 2 * t)


# --------------------------------------------------------------------------
# 材质：TILE 贴图集 + 少量自发光
# --------------------------------------------------------------------------
MAT_DEFS = {
    # key: (tile, alpha, roughness_factor, metallic_factor, emissive (r,g,b), emissive_strength)
    'cloth_ink': ('cloth_ink', 1.0, 1.0, 0.0, None, 0),
    'cloth_teal': ('cloth_teal', 1.0, 1.0, 0.0, None, 0),
    'cloth_gray': ('cloth_gray', 1.0, 1.0, 0.0, None, 0),
    'cloth_blue': ('cloth_blue', 1.0, 1.0, 0.0, None, 0),
    'sash_red': ('sash_red', 1.0, 1.0, 0.0, None, 0),
    'ember_cloth': ('ember_cloth', 1.0, 1.0, 0.0, None, 0),
    'leather_dark': ('leather_dark', 1.0, 1.0, 0.0, None, 0),
    'skin_pale': ('skin_pale', 1.0, 1.0, 0.0, None, 0),
    'skin_ash': ('skin_ash', 1.0, 1.0, 0.0, None, 0),
    'stone_moss': ('stone_moss', 1.0, 1.0, 0.0, None, 0),
    'stone_lantern': ('stone_lantern', 1.0, 1.0, 0.0, None, 0),
    'metal_patina': ('metal_patina', 1.0, 1.0, 1.0, None, 0),
    'metal_bronze': ('metal_bronze', 1.0, 1.0, 1.0, None, 0),
    'wood_char': ('wood_char', 1.0, 1.0, 0.0, None, 0),
    'hair_ink': ('hair_ink', 1.0, 1.0, 0.0, None, 0),
    'bandage': ('bandage', 1.0, 1.0, 0.0, None, 0),
    'ash_dark': ('ash_dark', 1.0, 1.0, 0.0, None, 0),
    'smoke': ('smoke', 0.13, 1.0, 0.0, (0.08, 0.14, 0.15), 0.06),
    # 旧影：半透明墨烟
    'shadow_cloth': ('shadow_ink', 0.80, 1.0, 0.0, (0.03, 0.07, 0.08), 0.06),
    'shadow_skin': ('skin_ash', 0.90, 1.0, 0.0, (0.03, 0.07, 0.08), 0.05),
    'shadow_armor': ('metal_patina', 0.92, 1.0, 1.0, (0.02, 0.04, 0.05), 0.04),
    'shadow_wrap': ('shadow_wrap', 0.86, 1.0, 0.0, (0.03, 0.06, 0.07), 0.05),
    # 自发光
    'flame': ('cloth_teal', 1.0, 1.0, 0.0, (1.0, 0.50, 0.14), 1.9),
    'flame_core': ('cloth_teal', 1.0, 1.0, 0.0, (1.0, 0.78, 0.42), 3.2),
    'door_glow': ('cloth_teal', 1.0, 1.0, 0.0, (1.0, 0.86, 0.58), 2.6),
    'ember': ('wood_char', 1.0, 1.0, 0.0, (1.0, 0.30, 0.06), 2.4),
    'jade_glow': ('cloth_teal', 1.0, 1.0, 0.0, (0.35, 0.75, 0.85), 1.3),
    'eye_dark': ('hair_ink', 1.0, 1.0, 0.0, None, 0),
    'iron_dark': ('metal_patina', 1.0, 1.0, 1.0, None, 0),
}


def build_materials():
    mats = {}
    base = bpy.data.images.load(os.path.join(TEXDIR, 'atlas_base.png'))
    base.colorspace_settings.name = 'sRGB'
    nrm = bpy.data.images.load(os.path.join(TEXDIR, 'atlas_normal.png'))
    nrm.colorspace_settings.name = 'Non-Color'
    orm = bpy.data.images.load(os.path.join(TEXDIR, 'atlas_orm.png'))
    orm.colorspace_settings.name = 'Non-Color'
    for key, (tile, alpha, rf, mf, emis, estr) in MAT_DEFS.items():
        m = bpy.data.materials.new('M_' + key)
        m.use_nodes = True
        m.use_backface_culling = False
        nt = m.node_tree
        nt.nodes.clear()
        out = nt.nodes.new('ShaderNodeOutputMaterial')
        bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
        nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = base
        nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
        ntex = nt.nodes.new('ShaderNodeTexImage')
        ntex.image = nrm
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nm.inputs['Strength'].default_value = 0.9
        nt.links.new(ntex.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
        otex = nt.nodes.new('ShaderNodeTexImage')
        otex.image = orm
        sep = nt.nodes.new('ShaderNodeSeparateColor')
        nt.links.new(otex.outputs['Color'], sep.inputs['Color'])
        mul = nt.nodes.new('ShaderNodeMath')
        mul.operation = 'MULTIPLY'
        mul.inputs[1].default_value = rf
        nt.links.new(sep.outputs[1], mul.inputs[0])
        nt.links.new(mul.outputs[0], bsdf.inputs['Roughness'])
        mmul = nt.nodes.new('ShaderNodeMath')
        mmul.operation = 'MULTIPLY'
        mmul.inputs[1].default_value = mf
        nt.links.new(sep.outputs[2], mmul.inputs[0])
        nt.links.new(mmul.outputs[0], bsdf.inputs['Metallic'])
        bsdf.inputs['Alpha'].default_value = alpha
        if alpha < 0.999:
            m.blend_method = 'BLEND'
            try:
                m.show_transparent_back = False
            except Exception:
                pass
        if emis:
            bsdf.inputs['Emission Color'].default_value = (emis[0], emis[1], emis[2], 1.0)
            bsdf.inputs['Emission Strength'].default_value = estr
            bsdf.inputs['Base Color'].default_value = (emis[0] * 0.5, emis[1] * 0.5, emis[2] * 0.5, 1.0)
            # 自发光材质保留纹理色彩连接会盖住底色，这里改走纹理乘色
        mats[key] = m
    return mats


def tile_uv(tile_name, u, v, margin=0.012):
    """把 0..1 的局部 uv 映射到 4×4 图集的分区（Blender v 轴自下而上）。"""
    t = TILE[tile_name] if isinstance(tile_name, str) else tile_name
    cx = t % GRID_COLS
    cy = t // GRID_COLS
    uu = (cx + margin + clamp(u) * (1 - 2 * margin)) / GRID_COLS
    vv = (cy + margin + clamp(v) * (1 - 2 * margin)) / GRID_ROWS
    return uu, vv


# 骨架 FK 见 pose_lib.RigFK


# --------------------------------------------------------------------------
# 几何构造器
# --------------------------------------------------------------------------
class CharBuilder:
    def __init__(self, rig_fk=None):
        self.verts = []
        self.faces = []
        self.vuv = []
        self.fmat = []
        self.mat_keys = []
        self.mat_index = {}
        self.vweights = []  # list per vertex
        self.rig = rig_fk
        self.segs = {}
        self.bone_heads = {}
        self.bone_tails = {}

    # ---- 骨架段信息 ----
    def load_armature(self, arm):
        for b in arm.data.bones:
            nm = b.name.replace('mixamorig:', '')
            if nm in MAIN_BONES:
                h = b.head_local
                t = b.tail_local
                # Blender (x, y, z) -> glTF (x, z, -y)
                A = np.array([h.x, h.z, -h.y])
                B = np.array([t.x, t.z, -t.y])
                self.segs[nm] = (A, B)
                self.bone_heads[nm] = A
                self.bone_tails[nm] = B

    def _mat_idx(self, key):
        if key not in self.mat_index:
            self.mat_index[key] = len(self.mat_keys)
            self.mat_keys.append(key)
        return self.mat_index[key]

    # ---- 添加几何 ----
    def add(self, verts, faces, uvs, mat_key, weights, uv_tile=None):
        """verts: [(x,y,z)] gltf; uvs: per-vertex (u,v) already in atlas or local 0..1;
        weights: dict | callable(v)->dict."""
        base = len(self.verts)
        mi = self._mat_idx(mat_key)
        tile_name = MAT_DEFS[mat_key][0]
        for i, v in enumerate(verts):
            self.verts.append((float(v[0]), float(v[1]), float(v[2])))
            if uvs is not None:
                u, vv = uvs[i]
                if uv_tile is False:
                    self.vuv.append((u, vv))
                else:
                    self.vuv.append(tile_uv(tile_name, u, vv))
            else:
                self.vuv.append((0.5, 0.5))
            if callable(weights):
                self.vweights.append(_norm_w(weights(v)))
            elif isinstance(weights, dict):
                self.vweights.append(_norm_w(weights))
            else:
                raise ValueError('weights must be dict or callable')
        for f in faces:
            self.faces.append(tuple(base + i for i in f))
            self.fmat.append(mi)

    # ---- 权重函数 ----
    def w_rigid(self, bone):
        return {BN + bone: 1.0} if not bone.startswith('mixamorig') else {bone: 1.0}

    def w_torso(self, v):
        y = v[1]
        stops = [(0.00, 'Hips'), (0.10, 'Spine'), (0.20, 'Spine1'), (0.32, 'Spine2'), (0.50, 'Spine2'), (0.575, 'Neck'), (0.65, 'Head')]
        if y <= stops[0][0]:
            return {BN + stops[0][1]: 1.0}
        for i in range(len(stops) - 1):
            y0, b0 = stops[i]
            y1, b1 = stops[i + 1]
            if y <= y1:
                t = smooth((y - y0) / max(1e-6, y1 - y0))
                if b0 == b1:
                    return {BN + b0: 1.0}
                return {BN + b0: 1 - t, BN + b1: t}
        return {BN + 'Head': 1.0}

    def w_skirt(self, v, top=0.10, bottom=-0.72, max_leg=0.66):
        x, y, z = v
        t = clamp((top - y) / max(1e-6, top - bottom))
        side_f = clamp(0.5 + x / 0.08)
        hips = 1 - max_leg * t
        leg_total = max_leg * t
        # 下摆再分一部分给小腿，跟随迈步
        lf = clamp((-0.30 - y) / 0.55) * 0.42
        w = {BN + 'Hips': hips}
        for side, f in (('Left', side_f), ('Right', 1 - side_f)):
            if f <= 0.001:
                continue
            w[BN + side + 'UpLeg'] = leg_total * f * (1 - lf)
            w[BN + side + 'Leg'] = leg_total * f * lf
        return w

    def _seg_dist(self, p, bone):
        A, B = self.segs[bone]
        ab = B - A
        t = clamp(np.dot(p - A, ab) / max(1e-9, np.dot(ab, ab)))
        proj = A + ab * t
        return float(np.linalg.norm(p - proj)), t

    def w_auto(self, bones, power=3.0, top=2):
        def fn(v):
            p = np.array(v)
            ds = []
            for b in bones:
                if b not in self.segs:
                    continue
                d, t = self._seg_dist(p, b)
                ds.append((d, b))
            ds.sort()
            ds = ds[:top]
            ws = {}
            for d, b in ds:
                ws[BN + b] = 1.0 / ((d + 0.02) ** power)
            return ws
        return fn

    def w_arm(self, side, top=2):
        bones = ['Spine2', side + 'Shoulder', side + 'Arm', side + 'ForeArm', side + 'Hand']
        return self.w_auto(bones, power=3.2, top=top)

    def w_leg(self, side):
        bones = ['Hips', side + 'UpLeg', side + 'Leg', side + 'Foot', side + 'ToeBase']
        return self.w_auto(bones, power=3.2, top=2)

    def w_head(self):
        return self.w_auto(['Neck', 'Head'], power=2.2, top=2)

    # ---- 最终写入 Blender ----
    def finish(self, name, arm, jitter=0.0):
        mats = build_materials()
        me = bpy.data.meshes.new(name + '_mesh')
        bverts = [(v[0], -v[2], v[1]) for v in self.verts]
        me.from_pydata(bverts, [], self.faces)
        me.validate()
        me.update()
        # material slots
        for key in self.mat_keys:
            me.materials.append(mats[key])
        for i, p in enumerate(me.polygons):
            p.material_index = self.fmat[i]
            p.use_smooth = True
        # uv
        uvl = me.uv_layers.new(name='UVMap')
        for li, loop in enumerate(me.loops):
            uvl.data[li].uv = self.vuv[loop.vertex_index]
        # 法线重算（朝外）
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        me.update()
        ob = bpy.data.objects.new(name, me)
        bpy.context.collection.objects.link(ob)
        # vertex groups
        groups = {}
        for vi, w in enumerate(self.vweights):
            for b, val in w.items():
                if val <= 1e-5:
                    continue
                g = groups.get(b)
                if g is None:
                    g = ob.vertex_groups.new(name=b)
                    groups[b] = g
                g.add([vi], float(val), 'REPLACE')
        ob.parent = arm
        mod = ob.modifiers.new('Armature', 'ARMATURE')
        mod.object = arm
        mod.use_vertex_groups = True
        return ob


def _norm_w(w):
    if not w:
        return {}
    items = sorted(w.items(), key=lambda kv: -kv[1])[:4]
    s = sum(v for _, v in items)
    if s <= 0:
        return {}
    return {k: v / s for k, v in items if v / s > 1e-4}


# --------------------------------------------------------------------------
# 基础几何（返回 verts, faces, uvs）
# --------------------------------------------------------------------------
def loft(rings, sides=24, v_scale=None, phase=0.0, wave_fn=None):
    """rings: list of dict(y, rx, rz, cx=0, cz=0, wave=0, freq=6, phase=0)
    沿 +Y 方向放样；返回 UV 0..1。"""
    verts = []
    uvs = []
    nr = len(rings)
    for ri, r in enumerate(rings):
        t = ri / max(1, nr - 1)
        cy = r['y']
        cx = r.get('cx', 0.0)
        cz = r.get('cz', 0.0)
        rx = r.get('rx', 0.1)
        rz = r.get('rz', 0.1)
        wave = r.get('wave', 0.0)
        freq = r.get('freq', 6)
        ph = r.get('phase', 0.0)
        yjit = r.get('yjit', 0.0)
        for s in range(sides + 1):
            a = (s / sides) * math.tau + phase
            rr = 1.0
            if wave:
                rr += wave * math.sin(freq * a + ph)
            if wave_fn:
                rr += wave_fn(a, t, ri)
            x = cx + rx * rr * math.cos(a)
            z = cz + rz * rr * math.sin(a)
            y = cy
            if yjit:
                y += yjit * math.sin(5 * a + ri * 1.7 + ph)
            verts.append((x, y, z))
            uvs.append((s / sides, t))
    faces = []
    for ri in range(nr - 1):
        for s in range(sides):
            a = ri * (sides + 1) + s
            b = a + 1
            c = a + sides + 1
            d = c + 1
            faces.append((a, b, d, c))
    return verts, faces, uvs


def cap_loft(verts, faces, uvs, sides, ring_start, ring_end_indices, center, top=True):
    """给放样两端加扇形封口。ring_indices 是某一圈顶点索引列表（含重复 seam 点）。"""
    base = len(verts)
    verts.append(center)
    uvs.append((0.5, 0.5))
    idxs = ring_start
    for s in range(sides):
        a = idxs[s]
        b = idxs[(s + 1) % len(idxs)]
        faces.append((base, a, b))


def make_loft(rings, sides=24, cap_bottom=True, cap_top=True, phase=0.0, wave_fn=None):
    verts, faces, uvs = loft(rings, sides=sides, phase=phase, wave_fn=wave_fn)
    if cap_bottom:
        r0 = rings[0]
        c = (r0.get('cx', 0), r0['y'], r0.get('cz', 0))
        base = len(verts)
        verts.append(c)
        uvs.append((0.5, 0.0))
        for s in range(sides):
            faces.append((base, s + 1, s))
    if cap_top:
        rN = rings[-1]
        c = (rN.get('cx', 0), rN['y'], rN.get('cz', 0))
        base = len(verts)
        verts.append(c)
        uvs.append((0.5, 1.0))
        off = (len(rings) - 1) * (sides + 1)
        for s in range(sides):
            faces.append((base, off + s, off + s + 1))
    return verts, faces, uvs


def sweep(path, radii, sides=12, ref=(0, 0, 1), caps=True, flat=1.0):
    """沿折线扫掠圆管（肢体/杆/手指）。radii 为标量或 (ru,rv) 列表。"""
    pts = [np.array(p, dtype=float) for p in path]
    n = len(pts)
    if not isinstance(radii, (list, tuple)):
        radii = [radii] * n
    rr = []
    for r in radii:
        if isinstance(r, (list, tuple)):
            rr.append((r[0], r[1]))
        else:
            rr.append((r, r * flat))
    verts = []
    uvs = []
    tangents = []
    for i in range(n):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        ln = np.linalg.norm(t)
        t = t / (ln if ln > 1e-9 else 1.0)
        tangents.append(t)
    # 保证参考向量不平行
    refv = np.array(ref, dtype=float)
    u0 = np.cross(tangents[0], refv)
    if np.linalg.norm(u0) < 1e-3:
        refv = np.array([0, 1, 0], dtype=float)
        u0 = np.cross(tangents[0], refv)
    u0 = u0 / np.linalg.norm(u0)
    v0 = np.cross(tangents[0], u0)
    u_prev = u0
    for i in range(n):
        t = tangents[i]
        u = u_prev - np.dot(u_prev, t) * t
        if np.linalg.norm(u) < 1e-4:
            u = np.cross(t, refv)
        u = u / np.linalg.norm(u)
        v = np.cross(t, u)
        u_prev = u
        ru, rv = rr[i]
        for s in range(sides + 1):
            a = s / sides * math.tau
            p = pts[i] + u * (math.cos(a) * ru) + v * (math.sin(a) * rv)
            verts.append((p[0], p[1], p[2]))
            uvs.append((s / sides, i / max(1, n - 1)))
    faces = []
    for i in range(n - 1):
        for s in range(sides):
            a = i * (sides + 1) + s
            b = a + 1
            c = a + sides + 1
            d = c + 1
            faces.append((a, b, d, c))
    if caps:
        # bottom
        base = len(verts)
        verts.append(tuple(pts[0]))
        uvs.append((0.5, 0))
        for s in range(sides):
            faces.append((base, s + 1, s))
        base = len(verts)
        verts.append(tuple(pts[-1]))
        uvs.append((0.5, 1))
        off = (n - 1) * (sides + 1)
        for s in range(sides):
            faces.append((base, off + s, off + s + 1))
    return verts, faces, uvs


def ellipsoid(center, radii, nlon=20, nlat=14, cut_fn=None, rot=None):
    """UV 椭球。cut_fn(dx,dy,dz) 返回 True 的格子被裁掉（例如兜帽开脸）。"""
    cx, cy, cz = center
    rx, ry, rz = radii
    R = None
    if rot:
        R = np.array(Euler(rot, 'XYZ').to_matrix())
    verts = []
    uvs = []
    for j in range(nlat + 1):
        lat = -math.pi / 2 + j / nlat * math.pi
        cl = math.cos(lat)
        sl = math.sin(lat)
        for i in range(nlon + 1):
            lon = i / nlon * math.tau
            d = np.array([cl * math.cos(lon), sl, cl * math.sin(lon)])
            p = np.array([rx * d[0], ry * d[1], rz * d[2]])
            if R is not None:
                p = R @ p
            verts.append((cx + p[0], cy + p[1], cz + p[2]))
            uvs.append((i / nlon, j / nlat))
    def dir_at(j, i):
        lat = -math.pi / 2 + j / nlat * math.pi
        lon = i / nlon * math.tau
        cl = math.cos(lat)
        return np.array([cl * math.cos(lon), math.sin(lat), cl * math.sin(lon)])
    faces = []
    for j in range(nlat):
        for i in range(nlon):
            if cut_fn:
                mc = (dir_at(j, i) + dir_at(j + 1, i) + dir_at(j, i + 1) + dir_at(j + 1, i + 1)) * 0.25
                if cut_fn(mc[0], mc[1], mc[2]):
                    continue
            a = j * (nlon + 1) + i
            b = a + 1
            c = a + nlon + 1
            d = c + 1
            faces.append((a, b, d, c))
    # 用到的顶点重新编号，避免孤立顶点
    used = sorted({v for f in faces for v in f})
    remap = {old: new for new, old in enumerate(used)}
    verts2 = [verts[i] for i in used]
    uvs2 = [uvs[i] for i in used]
    faces2 = [tuple(remap[v] for v in f) for f in faces]
    return verts2, faces2, uvs2


def box(center, size, rot=None):
    cx, cy, cz = center
    sx, sy, sz = size[0] / 2, size[1] / 2, size[2] / 2
    vs = []
    for dx in (-1, 1):
        for dy in (-1, 1):
            for dz in (-1, 1):
                p = np.array([dx * sx, dy * sy, dz * sz])
                if rot:
                    p = np.array(Euler(rot, 'XYZ').to_matrix()) @ p
                vs.append((cx + p[0], cy + p[1], cz + p[2]))
    # index: (dx,dy,dz) -> 4*(dx+)+2*(dy+)+(dz+)
    def ix(a, b, c):
        return 4 * a + 2 * b + c
    quads = [
        (ix(0, 0, 0), ix(0, 1, 0), ix(1, 1, 0), ix(1, 0, 0)),  # -z
        (ix(0, 0, 1), ix(1, 0, 1), ix(1, 1, 1), ix(0, 1, 1)),  # +z
        (ix(0, 0, 0), ix(1, 0, 0), ix(1, 0, 1), ix(0, 0, 1)),  # -y
        (ix(0, 1, 0), ix(0, 1, 1), ix(1, 1, 1), ix(1, 1, 0)),  # +y
        (ix(0, 0, 0), ix(0, 0, 1), ix(0, 1, 1), ix(0, 1, 0)),  # -x
        (ix(1, 0, 0), ix(1, 1, 0), ix(1, 1, 1), ix(1, 0, 1)),  # +x
    ]
    verts = []
    uvs = []
    faces = []
    for q in quads:
        base = len(verts)
        for k, vi in enumerate(q):
            verts.append(vs[vi])
            uvs.append(([0, 1, 1, 0][k], [0, 0, 1, 1][k]))
        faces.append((base, base + 1, base + 2, base + 3))
    return verts, faces, uvs


def band(center, Rx, Rz, tube_r, seg=32, sides=8, tilt=0.0):
    """绕 Y 轴的椭圆环带（腰带/镶边/绳圈）。"""
    cx, cy, cz = center
    tv = tube_r if isinstance(tube_r, (tuple, list)) else (tube_r, tube_r)
    verts = []
    uvs = []
    for i in range(seg + 1):
        a = i / seg * math.tau
        px = cx + Rx * math.cos(a)
        pz = cz + Rz * math.sin(a)
        py = cy + tilt * math.cos(a)
        nx, nz = math.cos(a), math.sin(a)
        for s in range(sides + 1):
            b = s / sides * math.tau
            r_node = tv[0] * math.cos(b)
            r_bin = tv[1] * math.sin(b)
            verts.append((px + nx * r_node, py + r_bin, pz + nz * r_node))
            uvs.append((i / seg, s / sides))
    faces = []
    for i in range(seg):
        for s in range(sides):
            a = i * (sides + 1) + s
            b = a + 1
            c = a + sides + 1
            d = c + 1
            faces.append((a, b, d, c))
    return verts, faces, uvs


def disc(center, radius, thickness, seg=24, normal=(0, 0, 1), rz=None):
    """圆盘/圆柱（盾牌、灯盖）。"""
    n = np.array(normal, dtype=float)
    n = n / np.linalg.norm(n)
    c = np.array(center, dtype=float)
    # 找两个正交基
    tmp = np.array([0, 1, 0]) if abs(n[1]) < 0.9 else np.array([1, 0, 0])
    u = np.cross(n, tmp)
    u /= np.linalg.norm(u)
    v = np.cross(n, u)
    rv = rz if rz is not None else radius
    verts = []
    uvs = []
    for side, sg in ((0, -0.5), (1, 0.5)):
        for i in range(seg + 1):
            a = i / seg * math.tau
            p = c + n * (thickness * sg) + u * (radius * math.cos(a)) + v * (rv * math.sin(a))
            verts.append(tuple(p))
            uvs.append((i / seg, side))
    faces = []
    off = seg + 1
    for i in range(seg):
        faces.append((i, i + 1, off + i + 1, off + i))
    # caps
    for base_ring, flip in ((0, True), (off, False)):
        ci = len(verts)
        verts.append(tuple(c + n * (-0.5 * thickness if base_ring == 0 else 0.5 * thickness)))
        uvs.append((0.5, 0.5))
        for i in range(seg):
            a = base_ring + i
            b = base_ring + i + 1
            faces.append((ci, b, a) if flip else (ci, a, b))
    return verts, faces, uvs


def ribbon(points, widths, normal_side=(1, 0, 0), u_reps=1.0, v_reps=1.0):
    """面片带（烟雾/破布条/剑穗）。points: 中轴折线；widths: 每点半宽。"""
    pts = [np.array(p, dtype=float) for p in points]
    n = len(pts)
    if not isinstance(widths, (list, tuple)):
        widths = [widths] * n
    side = np.array(normal_side, dtype=float)
    side = side / max(1e-9, np.linalg.norm(side))
    verts = []
    uvs = []
    for i in range(n):
        w = widths[i]
        # 让面片朝向摄像机侧，同时沿切线不必完美
        p = pts[i]
        verts.append(tuple(p - side * w))
        verts.append(tuple(p + side * w))
        uvs.append((0.0, i / max(1, n - 1) * v_reps))
        uvs.append((u_reps, i / max(1, n - 1) * v_reps))
    faces = []
    for i in range(n - 1):
        a = i * 2
        faces.append((a, a + 1, a + 3, a + 2))
    return verts, faces, uvs


def rot_z_to(points, center, angle, axis=(0, 1, 0)):
    from mathutils import Quaternion
    q = Quaternion(axis, angle)
    c = Vector(center)
    out = []
    for p in points:
        v = q @ (Vector(p) - c) + c
        out.append((v.x, v.y, v.z))
    return out


def transform_pts(points, M):
    """用 4x4 numpy 矩阵变换点。"""
    out = []
    for p in points:
        q = M @ np.array([p[0], p[1], p[2], 1.0])
        out.append((float(q[0]), float(q[1]), float(q[2])))
    return out


def mirror_x(verts):
    return [(-v[0], v[1], v[2]) for v in verts]


def side_pts(side):
    """side=+1 表示角色左侧(+X)，-1 为右侧。"""
    return 1 if side > 0 else -1
