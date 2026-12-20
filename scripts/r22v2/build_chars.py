#!/usr/bin/env python3
"""R-22 v2 · B2/B3 角色建模脚本（Blender 4.2 无头运行）。

用法：
  blender -b -P scripts/r22v2/build_chars.py -- all
  blender -b -P scripts/r22v2/build_chars.py -- protagonist tower-keeper

输出：public/assets/backhill/char/<id>.glb
骨架：沿用 assets/models/heromask-lite.glb 的 Mixamo 22 主干骨（同一 rest pose）。
"""
import json
import math
import os
import random
import struct
import sys

import bpy
import numpy as np
from mathutils import Vector, Quaternion, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import char_lib as CL
from char_lib import (CharBuilder, BN, make_loft, sweep, ellipsoid, box, band, disc,
                      ribbon, tile_uv, transform_pts, clamp, smooth, RigFK)
from pose_lib import sample_pose_frame
import char_poses

HEROMASK = os.path.join(ROOT, 'public/assets/models/heromask-lite.glb')
ANIM_JSON = os.path.join(ROOT, 'public/assets/anim/ualanim.json')
OUTDIR = os.path.join(ROOT, 'public/assets/backhill/char')
GROUND = -0.92


# --------------------------------------------------------------------------
# 场景/骨架
# --------------------------------------------------------------------------
def load_armature():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=HEROMASK)
    for o in list(bpy.data.objects):
        if o.type != 'ARMATURE':
            bpy.data.objects.remove(o, do_unlink=True)
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    arm.animation_data_clear()
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    main = set(CL.MAIN_BONES)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.data.edit_bones
    for b in list(eb):
        if b.name.replace('mixamorig:', '') not in main:
            eb.remove(b)
    bpy.ops.object.mode_set(mode='OBJECT')
    arm.name = 'Armature'
    return arm


# --------------------------------------------------------------------------
# 通用部件
# --------------------------------------------------------------------------
def add_loft(b, rings, mat, weights, sides=28, cap_bottom=True, cap_top=True, wave_fn=None):
    v, f, uv = make_loft(rings, sides=sides, cap_bottom=cap_bottom, cap_top=cap_top, wave_fn=wave_fn)
    b.add(v, f, uv, mat, weights)


def add_sweep(b, path, radii, mat, weights, sides=12, ref=(0, 0, 1), caps=True, flat=1.0):
    v, f, uv = sweep(path, radii, sides=sides, ref=ref, caps=caps, flat=flat)
    b.add(v, f, uv, mat, weights)


def add_ellipsoid(b, center, radii, mat, weights, nlon=20, nlat=14, cut_fn=None, rot=None):
    v, f, uv = ellipsoid(center, radii, nlon=nlon, nlat=nlat, cut_fn=cut_fn, rot=rot)
    b.add(v, f, uv, mat, weights)


def add_box(b, center, size, mat, weights, rot=None):
    v, f, uv = box(center, size, rot=rot)
    b.add(v, f, uv, mat, weights)


def add_band(b, center, Rx, Rz, tube, mat, weights, seg=32, sides=8, tilt=0.0):
    v, f, uv = band(center, Rx, Rz, tube, seg=seg, sides=sides, tilt=tilt)
    b.add(v, f, uv, mat, weights)


def add_disc(b, center, radius, thick, mat, weights, seg=24, normal=(0, 0, 1), rz=None):
    v, f, uv = disc(center, radius, thick, seg=seg, normal=normal, rz=rz)
    b.add(v, f, uv, mat, weights)


def add_ribbon(b, points, widths, mat, weights, side=(1, 0, 0)):
    v, f, uv = ribbon(points, widths, normal_side=side)
    b.add(v, f, uv, mat, weights)


def add_limb_arm(b, side, mat_sleeve, mat_cuff=None, mat_bracer=None, mat_hand=None,
                 wide=True, sleeve_scale=1.0, hand_skin=True):
    """按 Mixamo 手臂骨走向放宽袖/护臂/手。side=+1 左，-1 右。"""
    sn = 'Left' if side > 0 else 'Right'
    sh = b.bone_heads[sn + 'Shoulder']
    arm_h = b.bone_heads[sn + 'Arm']
    fore_h = b.bone_heads[sn + 'ForeArm']
    hand_h = b.bone_heads[sn + 'Hand']
    hand_t = b.bone_tails[sn + 'Hand']
    # 袖子：肩 → 肘 → 前臂中段 → 腕
    p0 = arm_h + (sh - arm_h) * 0.25
    p1 = (arm_h + fore_h) * 0.5
    p2 = fore_h
    p3 = fore_h + (hand_h - fore_h) * 0.52
    p4 = hand_h - (hand_h - fore_h) * 0.06
    if wide:
        rad = [0.086 * sleeve_scale, 0.080 * sleeve_scale, 0.075 * sleeve_scale,
               0.098 * sleeve_scale, 0.058 * sleeve_scale]
    else:
        rad = [0.080 * sleeve_scale, 0.074 * sleeve_scale, 0.068 * sleeve_scale,
               0.062 * sleeve_scale, 0.050 * sleeve_scale]
    add_sweep(b, [p0, p1, p2, p3, p4], rad, mat_sleeve, b.w_arm(sn), sides=14,
              ref=(0, 0, 1), flat=0.92)
    if mat_cuff:
        # 袖口滚边
        add_sweep(b, [fore_h + (hand_h - fore_h) * 0.40, fore_h + (hand_h - fore_h) * 0.52],
                  [0.102 * sleeve_scale, 0.100 * sleeve_scale], mat_cuff, b.w_arm(sn), sides=14,
                  ref=(0, 0, 1), caps=False, flat=0.92)
    if mat_bracer:
        b0 = fore_h + (hand_h - fore_h) * 0.56
        b1 = hand_h - (hand_h - fore_h) * 0.02
        add_sweep(b, [b0, (b0 + b1) * 0.5, b1], [0.054, 0.049, 0.041], mat_bracer,
                  b.w_arm(sn, top=2), sides=12, ref=(0, 0, 1), flat=0.9)
        # 护臂金属扣
        add_band(b, tuple((b0 + b1) * 0.5), 0.049, 0.045, 0.010, 'metal_bronze',
                 b.w_arm(sn, top=2), seg=16, sides=6)
    # 手
    hm = mat_hand or (mat_sleeve if hand_skin else 'leather_dark')
    _add_hand(b, side, hm, b.w_arm(sn, top=2))
    return


def _add_hand(b, side, mat, weights):
    sn = 'Left' if side > 0 else 'Right'
    H = b.bone_heads[sn + 'Hand']
    T = b.bone_tails[sn + 'Hand']
    d = T - H
    d = d / max(1e-9, np.linalg.norm(d))
    # 掌
    palm_c = H + d * 0.072
    # 用扫掠做扁掌
    add_sweep(b, [H + d * 0.008, H + d * 0.058, H + d * 0.100],
              [(0.036, 0.022), (0.044, 0.020), (0.040, 0.016)], mat, weights,
              sides=10, ref=(0, 0, 1), flat=1.0)
    # 四指（轻微分开、略弯）
    spread = np.cross(d, np.array([0, 0, 1.0]))
    if np.linalg.norm(spread) < 1e-3:
        spread = np.array([0, 1.0, 0])
    spread = spread / np.linalg.norm(spread)
    for k in range(4):
        off = (k - 1.5) * 0.019
        base = H + d * 0.104 + spread * off
        tip = base + d * (0.060 - abs(k - 1.5) * 0.004) + spread * off * 0.12
        mid = (base + tip) * 0.5 + np.array([0, -0.004, 0.004])
        add_sweep(b, [base, mid, tip], [0.0105, 0.0095, 0.0065], mat, weights, sides=6,
                  ref=(0, 0, 1), caps=True)
    # 拇指
    tb = H + d * 0.052 + np.array([0, 0, 0.024])
    tt = tb + d * 0.040 + np.array([0, -0.014, 0.028])
    add_sweep(b, [tb, (tb + tt) * 0.5, tt], [0.013, 0.011, 0.007], mat, weights, sides=6,
              ref=(0, 1, 0))


def add_limb_leg(b, side, mat_pant, mat_wrap=None, mat_boot='leather_dark',
                 pant_scale=1.0, wrap_top=-0.42, boot_top=-0.68, wrap_rings=5):
    sn = 'Left' if side > 0 else 'Right'
    up = b.bone_heads[sn + 'UpLeg']
    knee = b.bone_heads[sn + 'Leg']
    ankle = b.bone_heads[sn + 'Foot']
    toe = b.bone_heads[sn + 'ToeBase']
    # 裤腿
    add_sweep(b, [up + np.array([0, 0.02, 0]), (up + knee) * 0.5, knee,
                  knee + (ankle - knee) * 0.35],
              [0.108 * pant_scale, 0.100 * pant_scale, 0.092 * pant_scale, 0.085 * pant_scale],
              mat_pant, b.w_leg(sn), sides=14, ref=(0, 0, 1), flat=0.95)
    # 绑腿：连续缠绕布 + 几道叠压细边
    if mat_wrap:
        w0 = np.array([knee[0] * 0.95 + up[0] * 0.05, wrap_top, knee[2]])
        w1 = np.array([ankle[0], boot_top, ankle[2]])
        r0 = 0.090 * pant_scale + 0.010
        r1 = 0.074 * pant_scale + 0.008
        add_sweep(b, [w0, (w0 + w1) * 0.5, w1], [r0, (r0 + r1) * 0.5, r1], mat_wrap,
                  b.w_leg(sn), sides=12, ref=(0, 0, 1), flat=0.94)
        for i in range(wrap_rings):
            t0 = (i + 0.45) / wrap_rings
            p = w0 + (w1 - w0) * t0
            r = r0 + (r1 - r0) * t0
            add_band(b, (p[0], p[1], p[2]), r + 0.002, r * 0.94 + 0.002, 0.0075, mat_wrap,
                     b.w_leg(sn), seg=14, sides=5)
    # 靴筒
    add_sweep(b, [np.array([ankle[0], wrap_top - 0.04, ankle[2] - 0.01]),
                  np.array([ankle[0], boot_top, ankle[2]]),
                  ankle + np.array([0, -0.03, 0])],
              [0.074 * pant_scale + 0.008, 0.070 * pant_scale + 0.008, 0.060 * pant_scale + 0.010],
              mat_boot, b.w_leg(sn), sides=14, ref=(0, 0, 1), flat=0.94)
    # 靴面/脚掌（沿 Foot→Toe）
    f0 = ankle + np.array([0, -0.045, 0.02])
    f1 = toe + np.array([0, -0.03, -0.02])
    add_sweep(b, [f0, (f0 + f1) * 0.5 + np.array([0, -0.005, 0.02]), f1],
              [(0.075, 0.062), (0.082, 0.050), (0.070, 0.032)], mat_boot, b.w_leg(sn),
              sides=14, ref=(0, 1, 0), flat=1.0)
    # 鞋底
    add_box(b, (toe[0], GROUND + 0.014, (ankle[2] + toe[2]) * 0.5 + 0.035),
            (0.13, 0.028, 0.255), mat_boot, b.w_leg(sn))


def add_head_base(b, skin='skin_pale', hair='hair_ink', hair_style='bun', scale=1.0,
                  face=True, eye_col='eye_dark'):
    hc = np.array([0.0, 0.735, 0.012])
    # 脖子
    add_sweep(b, [(0.0, 0.555, -0.005), (0.0, 0.66, 0.005)], [0.052, 0.050], skin,
              b.w_head(), sides=12, ref=(0, 0, 1))
    # 头
    add_ellipsoid(b, tuple(hc), (0.100 * scale, 0.128 * scale, 0.108 * scale), skin,
                  b.w_head(), nlon=24, nlat=16)
    if face:
        # 下巴收窄
        add_ellipsoid(b, (0.0, 0.665, 0.035), (0.066 * scale, 0.06 * scale, 0.075 * scale), skin,
                      b.w_head(), nlon=16, nlat=10)
        # 耳
        for sx in (-1, 1):
            add_ellipsoid(b, (sx * 0.096 * scale, 0.728, 0.0), (0.012, 0.030, 0.020), skin,
                          b.w_head(), nlon=10, nlat=8)
        # 眼睛（细长、微闭）
        for sx in (-1, 1):
            add_ellipsoid(b, (sx * 0.040 * scale, 0.748, 0.105 * scale), (0.015, 0.0045, 0.0045),
                          eye_col, b.w_head(), nlon=10, nlat=6)
            # 眉
            add_box(b, (sx * 0.042 * scale, 0.771, 0.102 * scale), (0.040, 0.0045, 0.010),
                    hair, b.w_head(), rot=(0, 0, sx * -0.12))
        # 鼻
        add_ellipsoid(b, (0.0, 0.724, 0.112 * scale), (0.010, 0.024, 0.016), skin,
                      b.w_head(), nlon=10, nlat=8)
        # 嘴
        add_box(b, (0.0, 0.688, 0.103 * scale), (0.028, 0.004, 0.006),
                'leather_dark', b.w_head())
    if hair_style == 'bun':
        # 发帽：盖住头顶/后脑，露出脸
        def cut(dx, dy, dz):
            return dz > 0.18 and dy < 0.36 and abs(dx) < 0.72
        add_ellipsoid(b, (0.0, 0.752, 0.002), (0.108 * scale, 0.132 * scale, 0.115 * scale),
                      hair, b.w_head(), nlon=24, nlat=16, cut_fn=cut)
        # 顶髻
        add_ellipsoid(b, (0.0, 0.888 * scale, -0.012), (0.042 * scale, 0.040 * scale, 0.042 * scale),
                      hair, b.w_head(), nlon=14, nlat=10)
        add_band(b, (0.0, 0.856 * scale, -0.012), 0.030 * scale, 0.030 * scale, 0.008,
                 'cloth_teal', b.w_head(), seg=16, sides=6)
        # 鬓发/散落发丝
        for sx in (-1, 1):
            add_sweep(b, [(sx * 0.093 * scale, 0.775, 0.03),
                          (sx * 0.098 * scale, 0.66, 0.050),
                          (sx * 0.086 * scale, 0.56, 0.054)],
                      [0.014, 0.011, 0.005], hair, b.w_head(), sides=6, ref=(1, 0, 0))
            add_sweep(b, [(sx * 0.085 * scale, 0.795, -0.06),
                          (sx * 0.090 * scale, 0.66, -0.085),
                          (sx * 0.070 * scale, 0.53, -0.08)],
                      [0.020, 0.016, 0.008], hair, b.w_head(), sides=6, ref=(1, 0, 0))
        # 后脑与后发（盖住后脑勺）
        add_ellipsoid(b, (0.0, 0.705, -0.040), (0.100 * scale, 0.115 * scale, 0.100 * scale),
                      hair, b.w_head(), nlon=20, nlat=14, cut_fn=lambda dx, dy, dz: dz > 0.12)
        add_sweep(b, [(0.0, 0.78, -0.090), (0.0, 0.64, -0.118), (0.0, 0.50, -0.108)],
                  [(0.092, 0.034), (0.078, 0.032), (0.040, 0.020)], hair, b.w_head(),
                  sides=12, ref=(0, 0, 1))
    elif hair_style == 'long':
        def cut(dx, dy, dz):
            return dz > 0.25 and dy < 0.30 and abs(dx) < 0.66
        add_ellipsoid(b, (0.0, 0.755, 0.0), (0.112 * scale, 0.135 * scale, 0.118 * scale),
                      hair, b.w_head(), nlon=24, nlat=16, cut_fn=cut)
        add_sweep(b, [(0.0, 0.82, -0.07), (0.0, 0.62, -0.13), (0.0, 0.38, -0.145),
                      (0.0, 0.20, -0.13)],
                  [(0.10, 0.035), (0.10, 0.035), (0.08, 0.028), (0.045, 0.018)],
                  hair, b.w_head(), sides=14, ref=(0, 0, 1))
        for sx in (-1, 1):
            add_sweep(b, [(sx * 0.095, 0.74, 0.04), (sx * 0.105, 0.58, 0.055),
                          (sx * 0.085, 0.46, 0.05)],
                      [0.022, 0.018, 0.008], hair, b.w_head(), sides=6, ref=(1, 0, 0))


def add_hood(b, mat='cloth_blue', scale=1.0, center=(0.0, 0.755, -0.005), open_face=True,
             rim_mat=None, deep=0.0, tilt=0.0):
    """兜帽：椭球剪出正面开口（小椭圆脸洞，不切成大碗），再补帽尖后摆与脸洞帽沿。"""
    cx, cy, cz = center

    def cut(dx, dy, dz):
        if not open_face:
            return False
        return dz > (0.82 + deep) and abs(dx) < 0.50 and -0.82 < dy < 0.36

    add_ellipsoid(b, (cx, cy + 0.012 * scale, cz), (0.155 * scale, 0.202 * scale, 0.168 * scale), mat,
                  b.w_head(), nlon=28, nlat=20, cut_fn=cut)
    # 帽尖 / 后摆（向背后垂落）
    add_sweep(b, [(cx, cy + 0.12 * scale, cz - 0.10 * scale),
                  (cx, cy + 0.02 * scale, cz - 0.20 * scale),
                  (cx, cy - 0.16 * scale, cz - 0.17 * scale),
                  (cx, cy - 0.28 * scale, cz - 0.10 * scale)],
              [(0.075 * scale, 0.050 * scale), (0.090 * scale, 0.062 * scale),
               (0.078 * scale, 0.055 * scale), (0.045 * scale, 0.035 * scale)], mat,
              b.w_head(), sides=14, ref=(0, 0, 1))
    # 风帽披肩（胸前/背后堆叠的领巾）
    add_band(b, (cx, cy - 0.20 * scale, cz - 0.01 * scale), 0.115 * scale, 0.120 * scale,
             (0.045 * scale, 0.038 * scale), mat, b.w_torso, seg=24, sides=8)
    if rim_mat:
        rx, ry = 0.080 * scale, 0.100 * scale
        rr = 0.010 * scale
        zf = cz + 0.126 * scale
        cy0 = cy - 0.030 * scale
        verts, uvs = [], []
        seg, sides = 30, 7
        for i in range(seg + 1):
            a = i / seg * math.tau
            px = cx + math.cos(a) * rx
            py = cy0 + math.sin(a) * ry
            nx, ny = math.cos(a) / rx, math.sin(a) / ry
            nl = math.hypot(nx, ny)
            nx, ny = nx / nl, ny / nl
            for sidx in range(sides + 1):
                bb = sidx / sides * math.tau
                off = rr * math.cos(bb)
                zz = rr * 0.85 * math.sin(bb)
                verts.append((px + nx * off, py + ny * off, zf + zz))
                uvs.append((i / seg, sidx / sides))
        faces = []
        for i in range(seg):
            for sidx in range(sides):
                a0 = i * (sides + 1) + sidx
                faces.append((a0, a0 + 1, a0 + sides + 2, a0 + sides + 1))
        b.add(verts, faces, uvs, rim_mat, b.w_head())


# --------------------------------------------------------------------------
# 01 无名剑修（主角）
# --------------------------------------------------------------------------
def build_protagonist(b):
    # 躯干旧袍（窄肩、收腰）
    torso = [
        dict(y=0.588, rx=0.070, rz=0.056),
        dict(y=0.566, rx=0.128, rz=0.086),
        dict(y=0.520, rx=0.198, rz=0.117),
        dict(y=0.45, rx=0.212, rz=0.126),
        dict(y=0.36, rx=0.196, rz=0.120),
        dict(y=0.26, rx=0.176, rz=0.112),
        dict(y=0.17, rx=0.158, rz=0.102),
        dict(y=0.10, rx=0.166, rz=0.108),
    ]
    add_loft(b, torso, 'cloth_ink', b.w_torso, sides=28, cap_bottom=True, cap_top=True)

    def zt(y):
        ys = [r['y'] for r in torso]
        zs = [r['rz'] for r in torso]
        return float(np.interp(y, ys[::-1], zs[::-1]))

    def w_sk(v):
        return b.w_skirt(v, top=0.10, bottom=-0.70, max_leg=0.72)

    # 下摆（更宽，减少迈步穿模；布褶沿下摆加深）
    def cloth_fold(a, t, ri):
        return 0.042 * t * math.sin(7 * a + 0.4) + 0.020 * t * math.sin(13 * a + ri * 0.3)

    skirt = [
        dict(y=0.11, rx=0.168, rz=0.110),
        dict(y=-0.02, rx=0.222, rz=0.178, yjit=0.004),
        dict(y=-0.16, rx=0.278, rz=0.250, yjit=0.008),
        dict(y=-0.32, rx=0.330, rz=0.308, yjit=0.012),
        dict(y=-0.48, rx=0.368, rz=0.348, yjit=0.016),
        dict(y=-0.60, rx=0.390, rz=0.368, yjit=0.022),
        dict(y=-0.672, rx=0.400, rz=0.378, yjit=0.034),
    ]
    add_loft(b, skirt, 'cloth_ink', w_sk, sides=32, cap_bottom=False, cap_top=False, wave_fn=cloth_fold)
    # 下摆青边
    hem = [
        dict(y=-0.656, rx=0.402, rz=0.380, yjit=0.030),
        dict(y=-0.690, rx=0.396, rz=0.374, yjit=0.036),
    ]
    add_loft(b, hem, 'cloth_teal', w_sk, sides=32, cap_bottom=False, cap_top=False, wave_fn=cloth_fold)

    # ---- 交领 / 衣襟（贴合胸廓表面） ----
    add_band(b, (0.0, 0.570, 0.004), 0.074, 0.060, (0.015, 0.013), 'cloth_teal',
             b.w_torso, seg=26, sides=8, tilt=-0.008)
    add_band(b, (0.0, 0.580, 0.010), 0.061, 0.050, (0.008, 0.007), 'bandage',
             b.w_torso, seg=24, sides=6, tilt=-0.004)
    # 左右襟：从肩颈沿胸面向对侧腰收（两片，含青边）
    def lapel_path(sx, end_x, depth=0.006):
        pts = []
        for t in np.linspace(0, 1, 6):
            y = 0.535 + (0.145 - 0.535) * t
            x = sx * (0.082 + (abs(end_x) - 0.082) * t) * (1 if sx > 0 else 1)
            x = (sx * 0.082) * (1 - t) + end_x * t
            pts.append((x, float(y), zt(float(y)) + depth))
        return pts
    add_ribbon(b, lapel_path(1, -0.050, 0.004), [0.017, 0.020, 0.021, 0.021, 0.020, 0.017],
               'cloth_teal', lambda v: b.w_torso(v), side=(1, 0, 0.12))
    add_ribbon(b, lapel_path(-1, 0.040, 0.008), [0.016, 0.019, 0.020, 0.020, 0.019, 0.016],
               'cloth_ink', lambda v: b.w_torso(v), side=(1, 0, 0.12))
    add_ribbon(b, [(0.004, 0.30, zt(0.30) + 0.012), (0.010, 0.20, zt(0.20) + 0.008),
                   (0.008, 0.11, zt(0.11) + 0.006)], [0.016, 0.018, 0.016], 'cloth_teal',
               lambda v: b.w_torso(v), side=(1, 0, 0.1))

    # ---- 腰封（暗红窄带 + 皮绳 + 垂带） ----
    add_band(b, (0.0, 0.138, 0.004), 0.174, 0.116, (0.028, 0.021), 'sash_red',
             b.w_torso, seg=36, sides=8, tilt=0.010)
    add_band(b, (0.0, 0.110, 0.004), 0.174, 0.116, (0.012, 0.010), 'leather_dark',
             b.w_torso, seg=36, sides=6)
    add_band(b, (0.0, 0.160, 0.004), 0.170, 0.113, (0.010, 0.008), 'leather_dark',
             b.w_torso, seg=36, sides=6)
    add_ellipsoid(b, (-0.062, 0.132, 0.124), (0.032, 0.030, 0.024), 'sash_red', b.w_torso,
                  nlon=12, nlat=8)
    add_ribbon(b, [(-0.065, 0.12, 0.125), (-0.085, -0.02, 0.145), (-0.10, -0.20, 0.155),
                   (-0.112, -0.34, 0.145)], [0.024, 0.026, 0.022, 0.012], 'sash_red',
               w_sk, side=(1, 0, 0.25))
    add_ribbon(b, [(-0.045, 0.12, 0.126), (-0.04, -0.03, 0.148), (-0.05, -0.20, 0.152)],
               [0.020, 0.020, 0.010], 'sash_red', w_sk, side=(1, 0, 0.25))

    # ---- 袖子 / 护臂 / 手 ----
    for sx in (1, -1):
        add_limb_arm(b, sx, 'cloth_ink', mat_cuff='cloth_teal', mat_bracer='leather_dark',
                     hand_skin=True, sleeve_scale=0.97, wide=True)

    # ---- 裤 / 绑腿 / 靴 ----
    for sx in (1, -1):
        add_limb_leg(b, sx, 'cloth_ink', mat_wrap='bandage', mat_boot='leather_dark',
                     pant_scale=0.82, wrap_top=-0.42, boot_top=-0.70, wrap_rings=6)

    # ---- 头 / 发 ----
    add_head_base(b, skin='skin_pale', hair='hair_ink', hair_style='bun', scale=0.97)

    # ---- 背后素铁剑（含鞘，斜背） ----
    spine_w = b.w_rigid('Spine2')
    top = np.array([-0.165, 0.715, -0.245])
    tip = np.array([0.265, -0.10, -0.365])
    d = tip - top
    L = float(np.linalg.norm(d))
    dn = d / L
    sc_path = [top + dn * L * 0.16, top + dn * L * 0.5, top + dn * L * 0.86, tip]
    add_sweep(b, sc_path, [(0.032, 0.018), (0.030, 0.017), (0.026, 0.015), (0.014, 0.009)],
              'iron_dark', spine_w, sides=8, ref=(0, 0, 1))
    add_sweep(b, [top + dn * L * 0.16, top + dn * L * 0.21], [(0.034, 0.020), (0.034, 0.020)],
              'metal_bronze', spine_w, sides=8, ref=(0, 0, 1))
    add_sweep(b, [top + dn * L * 0.82, tip], [(0.026, 0.016), (0.015, 0.010)],
              'metal_bronze', spine_w, sides=8, ref=(0, 0, 1))
    # 护手与剑柄（斜出右肩）
    gh = top + dn * L * 0.115
    add_box(b, tuple(gh), (0.105, 0.022, 0.030), 'iron_dark', spine_w, rot=(0, 0, -0.62))
    grip0 = gh + dn * 0.02
    grip1 = grip0 - dn * 0.23
    add_sweep(b, [grip0, grip1], [(0.021, 0.016), (0.019, 0.015)], 'leather_dark', spine_w,
              sides=8, ref=(0, 0, 1))
    for k in range(4):
        pp = grip1 + (grip0 - grip1) * (0.2 + k * 0.2)
        add_sweep(b, [pp - dn * 0.008, pp + dn * 0.008], [(0.022, 0.017), (0.022, 0.017)],
                  'bandage', spine_w, sides=8, ref=(0, 0, 1), caps=False)
    add_ellipsoid(b, tuple(grip1 - dn * 0.022), (0.027, 0.027, 0.027), 'metal_bronze', spine_w,
                  nlon=10, nlat=8)
    add_ribbon(b, [tuple(grip1 - dn * 0.05), tuple(grip1 - dn * 0.05 + np.array([0.03, -0.10, 0.02])),
                   tuple(grip1 - dn * 0.05 + np.array([0.02, -0.22, 0.02]))],
               [0.010, 0.014, 0.005], 'sash_red', spine_w, side=(0, 0, 1))
    # 背带（斜跨胸面）
    strap = []
    for t in np.linspace(0, 1, 6):
        y = 0.515 + (0.155 - 0.515) * t
        x = -0.115 + (0.150 + 0.115) * t
        strap.append((x, float(y), zt(float(y)) + 0.010))
    add_ribbon(b, strap, [0.015] * 6, 'leather_dark', lambda v: b.w_torso(v), side=(1, 0, 0.12))


# --------------------------------------------------------------------------
# 02 守塔人（心渊塔）
# --------------------------------------------------------------------------
def build_tower_keeper(b):
    fk = b.rig

    def w_sk(v):
        return b.w_skirt(v, top=0.09, bottom=-0.74, max_leg=0.80)

    # ---- 内袍（宽肩厚体量） ----
    torso = [
        dict(y=0.590, rx=0.095, rz=0.075),
        dict(y=0.562, rx=0.175, rz=0.118),
        dict(y=0.510, rx=0.262, rz=0.165),
        dict(y=0.430, rx=0.278, rz=0.176),
        dict(y=0.310, rx=0.264, rz=0.168),
        dict(y=0.180, rx=0.242, rz=0.156),
        dict(y=0.080, rx=0.244, rz=0.158),
    ]
    add_loft(b, torso, 'cloth_blue', b.w_torso, sides=30, cap_bottom=True, cap_top=True)

    def fold(a, t, ri):
        return 0.040 * t * math.sin(7 * a + 0.2) + 0.018 * t * math.sin(11 * a + ri * 0.25)

    skirt = [
        dict(y=0.09, rx=0.246, rz=0.160),
        dict(y=-0.05, rx=0.285, rz=0.192, yjit=0.006),
        dict(y=-0.22, rx=0.320, rz=0.222, yjit=0.010),
        dict(y=-0.40, rx=0.344, rz=0.246, yjit=0.014),
        dict(y=-0.56, rx=0.358, rz=0.258, yjit=0.020),
        dict(y=-0.740, rx=0.374, rz=0.282, yjit=0.045),
    ]
    add_loft(b, skirt, 'cloth_blue', w_sk, sides=34, cap_bottom=False, cap_top=False, wave_fn=fold)
    rng = random.Random(202)
    for i in range(12):
        a = i / 12 * math.tau + 0.15
        x, z = math.cos(a) * 0.358, math.sin(a) * 0.256
        ln = 0.08 + rng.random() * 0.13
        add_ribbon(b, [(x, -0.66, z), (x * 1.02, -0.66 - ln * 0.6, z * 1.02), (x * 1.03, -0.66 - ln, z * 1.03)],
                   [0.032, 0.024, 0.010], 'cloth_blue', w_sk,
                   side=(math.cos(a + 1.57), 0, math.sin(a + 1.57)))

    # ---- 胸甲（主甲 + 札甲横排） ----
    cuirass = [
        dict(y=0.490, rx=0.280, rz=0.172),
        dict(y=0.435, rx=0.294, rz=0.184),
        dict(y=0.330, rx=0.286, rz=0.180),
        dict(y=0.225, rx=0.270, rz=0.170),
    ]
    add_loft(b, cuirass, 'metal_patina', b.w_torso, sides=30, cap_bottom=False, cap_top=False)
    for row, y in enumerate((0.405, 0.352, 0.299, 0.246)):
        rx = 0.298 - row * 0.004
        rz = 0.188 - row * 0.002
        add_loft(b, [dict(y=y + 0.016, rx=rx, rz=rz), dict(y=y - 0.020, rx=rx + 0.008, rz=rz + 0.007)],
                 'iron_dark' if row % 2 else 'metal_patina', b.w_torso, sides=30,
                 cap_bottom=False, cap_top=False)
    add_sweep(b, [(0.0, 0.485, 0.178), (0.0, 0.36, 0.196), (0.0, 0.235, 0.180)],
              [(0.020, 0.014), (0.024, 0.016), (0.018, 0.012)], 'iron_dark', b.w_torso,
              sides=8, ref=(1, 0, 0))
    add_band(b, (0.0, 0.482, 0.0), 0.284, 0.176, 0.013, 'metal_bronze', b.w_torso, seg=34, sides=6)
    add_band(b, (0.0, 0.228, 0.0), 0.272, 0.172, 0.014, 'metal_bronze', b.w_torso, seg=34, sides=6)
    # 胸口玉徽
    add_ellipsoid(b, (0.0, 0.365, 0.202), (0.036, 0.045, 0.018), 'metal_bronze', b.w_torso, nlon=12, nlat=8)
    add_ellipsoid(b, (0.0, 0.365, 0.212), (0.020, 0.028, 0.012), 'jade_glow', b.w_torso, nlon=10, nlat=6)

    # ---- 裙甲垂片（8 片，宽片，底端铜包） ----
    for k in range(8):
        a = k / 8 * math.tau + math.pi / 8
        nx, nz = math.cos(a), math.sin(a)
        y0 = 0.145
        y1 = -0.29 if k % 2 == 0 else -0.23
        cx, cz = nx * 0.290, nz * 0.198
        pts = [(cx, y0, cz), (cx + nx * 0.020, (y0 + y1) * 0.5, cz + nz * 0.020),
               (cx + nx * 0.040, y1, cz + nz * 0.040)]
        add_sweep(b, pts, [(0.064, 0.015), (0.062, 0.014), (0.048, 0.012)], 'metal_patina',
                  w_sk, sides=6, ref=(0, 0, 1))
        # 底端铜包
        p2 = np.array(pts[2])
        p1 = np.array(pts[1])
        q = p2 + (p2 - p1) * 0.22
        add_sweep(b, [p2, q], [(0.050, 0.014), (0.044, 0.012)], 'metal_bronze', w_sk,
                  sides=6, ref=(0, 0, 1))
    # 腰带
    add_band(b, (0.0, 0.140, 0.0), 0.302, 0.202, (0.036, 0.028), 'leather_dark', b.w_torso,
             seg=34, sides=8)
    add_box(b, (0.0, 0.140, 0.208), (0.115, 0.100, 0.036), 'metal_bronze', b.w_torso)
    add_ellipsoid(b, (0.0, 0.140, 0.232), (0.034, 0.036, 0.018), 'jade_glow', b.w_torso, nlon=10, nlat=6)

    # ---- 层叠肩甲（3 层弧板） ----
    for sx in (1, -1):
        sn = 'Left' if sx > 0 else 'Right'
        wsh = b.w_arm(sn, top=2)
        for layer in range(3):
            r = 0.150 - layer * 0.012
            ox = sx * (0.225 + layer * 0.010)
            oy = 0.525 - layer * 0.055

            def cut(dx, dy, dz, sx=sx):
                return dy < -0.22 or dx * sx < 0.06

            add_ellipsoid(b, (ox, oy, -0.012), (r, 0.088, r * 0.86),
                          'iron_dark' if layer == 1 else 'metal_patina', wsh,
                          nlon=20, nlat=14, cut_fn=cut)
        add_ellipsoid(b, (sx * 0.238, 0.558, -0.012), (0.030, 0.030, 0.030), 'metal_bronze',
                      wsh, nlon=10, nlat=6)
        # 臂甲
        add_sweep(b, [b.bone_heads[sn + 'Arm'] + np.array([0, 0.01, 0]),
                      (b.bone_heads[sn + 'Arm'] + b.bone_heads[sn + 'ForeArm']) * 0.5],
                  [0.108, 0.100], 'metal_patina', b.w_arm(sn), sides=12, ref=(0, 0, 1))

    # ---- 手臂 / 腿 ----
    for sx in (1, -1):
        add_limb_arm(b, sx, 'cloth_blue', mat_cuff='metal_bronze', mat_bracer='metal_patina',
                     hand_skin=False, sleeve_scale=1.12, wide=True)
        add_limb_leg(b, sx, 'cloth_blue', mat_wrap=None, mat_boot='leather_dark',
                     pant_scale=1.12, wrap_top=-0.44, boot_top=-0.66)
        sn = 'Left' if sx > 0 else 'Right'
        k0 = b.bone_heads[sn + 'Leg']
        a0 = b.bone_heads[sn + 'Foot']
        add_sweep(b, [k0 + np.array([0, -0.02, 0.01]), k0 + (a0 - k0) * 0.55,
                      a0 + np.array([0, 0.06, 0.01])],
                  [(0.106, 0.100), (0.096, 0.092), (0.086, 0.084)], 'iron_dark',
                  b.w_leg(sn), sides=12, ref=(0, 0, 1))

    # ---- 兜帽 + 铁面罩 ----
    add_hood(b, mat='cloth_blue', scale=1.14, center=(0.0, 0.765, -0.015), open_face=True,
             rim_mat='iron_dark')
    add_ellipsoid(b, (0.0, 0.732, 0.076), (0.074, 0.102, 0.056), 'iron_dark', b.w_head(),
                  nlon=18, nlat=12)
    for k in range(-2, 3):
        add_box(b, (k * 0.024, 0.738, 0.126), (0.0075, 0.082, 0.012), 'metal_patina', b.w_head())
    add_box(b, (0.0, 0.752, 0.128), (0.104, 0.012, 0.014), 'metal_bronze', b.w_head())
    add_box(b, (0.0, 0.688, 0.126), (0.100, 0.012, 0.014), 'metal_bronze', b.w_head())
    add_band(b, (0.0, 0.565, 0.005), 0.155, 0.130, (0.042, 0.034), 'cloth_blue', b.w_torso,
             seg=26, sides=8)
    # 背后披风
    cape_pts = [(0.0, 0.50, -0.180), (0.0, 0.24, -0.265), (0.0, -0.12, -0.315), (0.0, -0.50, -0.335)]
    add_ribbon(b, cape_pts, [0.20, 0.23, 0.24, 0.21], 'cloth_blue', w_sk, side=(1, 0, 0))
    add_ribbon(b, [(0.0, 0.48, -0.195), (0.0, 0.18, -0.285), (0.0, -0.20, -0.330)],
               [0.15, 0.17, 0.15], 'iron_dark', w_sk, side=(1, 0, 0))

    # ---- 左臂圆盾 / 右手灯杖（按持物基础姿态对齐 rest 空间） ----
    pose = char_poses.tower_base_pose(fk, 0, 76)
    mats = fk.world_mats(pose)
    Msh = fk.rest_space_from_mats('LeftForeArm', mats)
    lfp = mats[BN + 'LeftForeArm'][:3, 3]
    lhp = mats[BN + 'LeftHand'][:3, 3]
    sc = (lfp + lhp) * 0.5 + np.array([0.085, -0.10, 0.125])

    def shield_xf(pts):
        out = []
        for x, y, z in pts:
            xr = x * math.cos(0.25) - z * math.sin(0.25)
            zr = x * math.sin(0.25) + z * math.cos(0.25)
            out.append((xr + sc[0], y + sc[1], zr + sc[2]))
        return transform_pts(out, Msh)

    v, f, uv = disc((0, 0, 0.0), 0.232, 0.034, seg=32, normal=(0, 0, 1))
    b.add(shield_xf(v), f, uv, 'leather_dark', b.w_rigid('LeftForeArm'))
    v, f, uv = disc((0, 0, -0.026), 0.256, 0.020, seg=32, normal=(0, 0, 1))
    b.add(shield_xf(v), f, uv, 'metal_bronze', b.w_rigid('LeftForeArm'))
    v, f, uv = disc((0, 0, 0.026), 0.064, 0.055, seg=24, normal=(0, 0, 1))
    b.add(shield_xf(v), f, uv, 'metal_bronze', b.w_rigid('LeftForeArm'))
    for k in range(6):
        a = k / 6 * math.tau
        p = (math.cos(a) * 0.158, math.sin(a) * 0.158, 0.021)
        vv, ff, uu = ellipsoid(p, (0.016, 0.016, 0.010), nlon=8, nlat=6)
        b.add(shield_xf(vv), ff, uu, 'metal_bronze', b.w_rigid('LeftForeArm'))

    Mst = fk.rest_space_from_mats('RightHand', mats)
    rh = mats[BN + 'RightHand'][:3, 3]
    px, pz = rh[0], rh[2] + 0.015
    v, f, uv = sweep([(px, -0.90, pz), (px + 0.012, -0.25, pz + 0.01), (px + 0.008, 0.55, pz),
                      (px, 1.38, pz), (px - 0.008, 1.50, pz)],
                     [0.023, 0.025, 0.023, 0.021, 0.022], sides=10, ref=(0, 0, 1))
    b.add(transform_pts(v, Mst), f, uv, 'wood_char', b.w_rigid('RightHand'))
    # 杖首铜饰
    v, f, uv = ellipsoid((px - 0.008, 1.52, pz), (0.030, 0.045, 0.030), nlon=10, nlat=8)
    b.add(transform_pts(v, Mst), f, uv, 'metal_bronze', b.w_rigid('RightHand'))
    # 横挑杆
    v, f, uv = sweep([(px - 0.05, 1.455, pz), (px + 0.04, 1.49, pz), (px + 0.20, 1.465, pz)],
                     [0.013, 0.016, 0.012], sides=8, ref=(0, 1, 0))
    b.add(transform_pts(v, Mst), f, uv, 'wood_char', b.w_rigid('RightHand'))
    # 悬灯（开敞灯笼：上下圈 + 6 根竖栏 + 灯焰）
    lx, lz = px + 0.185, pz
    ly = 1.285
    for yy, rad, mat in [(ly + 0.085, 0.060, 'metal_bronze'), (ly - 0.085, 0.056, 'metal_bronze')]:
        v, f, uv = band((0, 0, 0), rad, rad, 0.010, seg=16, sides=6)
        v = transform_pts(v, np.array([[1, 0, 0, lx], [0, 0, 1, yy], [0, 1, 0, lz], [0, 0, 0, 1]]))
        b.add(transform_pts(v, Mst), f, uv, mat, b.w_rigid('RightHand'))
    for k in range(6):
        a = k / 6 * math.tau
        bx, bz = lx + math.cos(a) * 0.057, lz + math.sin(a) * 0.057
        v, f, uv = sweep([(bx, ly - 0.085, bz), (bx, ly + 0.085, bz)], [0.0055, 0.0055], sides=5)
        b.add(transform_pts(v, Mst), f, uv, 'metal_bronze', b.w_rigid('RightHand'))
    # 灯顶帽 + 吊链
    v, f, uv = sweep([(lx, 1.465, lz), (lx, ly + 0.095, lz)], [0.007, 0.007], sides=6)
    b.add(transform_pts(v, Mst), f, uv, 'metal_bronze', b.w_rigid('RightHand'))
    v, f, uv = make_loft([dict(y=ly + 0.085, rx=0.072, rz=0.072), dict(y=ly + 0.135, rx=0.020, rz=0.020),
                          dict(y=ly + 0.165, rx=0.030, rz=0.030)], sides=8, cap_bottom=True, cap_top=True)
    v = [(p[0] + lx, p[1], p[2] + lz) for p in v]
    b.add(transform_pts(v, Mst), f, uv, 'metal_patina', b.w_rigid('RightHand'))
    v, f, uv = ellipsoid((lx, ly, lz), (0.034, 0.070, 0.034), nlon=12, nlat=10)
    b.add(transform_pts(v, Mst), f, uv, 'flame', b.w_rigid('RightHand'))
    v, f, uv = ellipsoid((lx, ly - 0.01, lz), (0.020, 0.044, 0.020), nlon=10, nlat=8)
    b.add(transform_pts(v, Mst), f, uv, 'flame_core', b.w_rigid('RightHand'))


def build_gatekeeper(b):
    fk = b.rig

    def w_sk(v):
        return b.w_skirt(v, top=0.08, bottom=-0.80, max_leg=0.86)

    # ---- 半透明墨烟长袍 ----
    torso = [
        dict(y=0.575, rx=0.108, rz=0.082),
        dict(y=0.545, rx=0.178, rz=0.112),
        dict(y=0.485, rx=0.222, rz=0.132),
        dict(y=0.40, rx=0.218, rz=0.128),
        dict(y=0.27, rx=0.196, rz=0.116),
        dict(y=0.14, rx=0.176, rz=0.104),
        dict(y=0.06, rx=0.180, rz=0.108),
    ]
    add_loft(b, torso, 'shadow_cloth', b.w_torso, sides=28, cap_bottom=True, cap_top=True)

    def fold(a, t, ri):
        return 0.05 * t * math.sin(6 * a + 0.3) + 0.03 * t * math.sin(11 * a + ri * 0.35)

    skirt = [
        dict(y=0.07, rx=0.182, rz=0.110),
        dict(y=-0.06, rx=0.228, rz=0.160, yjit=0.008),
        dict(y=-0.22, rx=0.268, rz=0.200, yjit=0.016),
        dict(y=-0.40, rx=0.304, rz=0.242, yjit=0.028),
        dict(y=-0.58, rx=0.326, rz=0.264, yjit=0.05),
        dict(y=-0.80, rx=0.338, rz=0.278, yjit=0.11),
    ]
    add_loft(b, skirt, 'shadow_cloth', w_sk, sides=32, cap_bottom=False, cap_top=False, wave_fn=fold)
    rng = random.Random(303)
    for i in range(18):
        a = i / 18 * math.tau + 0.2
        x, z = math.cos(a) * 0.322, math.sin(a) * 0.262
        ln = 0.10 + rng.random() * 0.26
        sway = (rng.random() - 0.5) * 0.06
        add_ribbon(b, [(x, -0.60, z), (x * 1.04 + sway * 0.4, -0.60 - ln * 0.5, z * 1.04),
                       (x * 1.08 + sway, -0.60 - ln, z * 1.08)],
                   [0.036, 0.026, 0.008], 'shadow_cloth', w_sk,
                   side=(math.cos(a + 1.57), 0, math.sin(a + 1.57)))
    for k in range(5):
        a = rng.random() * math.tau
        r = 0.27 + rng.random() * 0.04
        add_ellipsoid(b, (math.cos(a) * r, -0.76 - rng.random() * 0.08, math.sin(a) * r * 0.75),
                      (0.055 + rng.random() * 0.03, 0.038 + rng.random() * 0.04, 0.055),
                      'smoke', w_sk, nlon=10, nlat=8)

    # ---- 前襟 / 腰封 ----
    add_ribbon(b, [(0.080, 0.535, 0.098), (0.03, 0.40, 0.126), (-0.04, 0.26, 0.122),
                   (-0.078, 0.13, 0.111)], [0.018, 0.022, 0.021, 0.017], 'shadow_cloth',
               lambda v: b.w_torso(v), side=(0.9, 0, 0.25))
    add_band(b, (0.0, 0.130, 0.0), 0.188, 0.122, (0.026, 0.019), 'shadow_wrap', b.w_torso,
             seg=32, sides=8, tilt=0.01)
    add_ellipsoid(b, (-0.03, 0.13, 0.118), (0.030, 0.026, 0.018), 'shadow_wrap', b.w_torso, nlon=10, nlat=6)
    add_ribbon(b, [(0.03, 0.11, 0.118), (0.048, -0.05, 0.142), (0.038, -0.25, 0.148),
                   (0.02, -0.40, 0.138)], [0.024, 0.026, 0.020, 0.009], 'shadow_wrap',
               w_sk, side=(1, 0, 0.2))

    # ---- 胸口门形暖光 ----
    add_box(b, (0.0, 0.378, 0.132), (0.128, 0.300, 0.030), 'iron_dark', b.w_torso)
    for yy in (0.255, 0.50):
        add_box(b, (0.0, yy, 0.150), (0.140, 0.020, 0.014), 'metal_bronze', b.w_torso)
    dv, df, duv = [], [], []
    w0, h0 = 0.040, 0.108
    pts2 = [(-w0, -h0), (w0, -h0), (w0, h0 - 0.032), (w0 - 0.026, h0), (-w0 + 0.026, h0), (-w0, h0 - 0.032)]
    for z in (0.148, 0.160):
        for (px2, py2) in pts2:
            dv.append((px2, 0.382 + py2, z))
            duv.append(((px2 + w0) / (2 * w0), (py2 + h0) / (2 * h0)))
    nP = len(pts2)
    df.append(tuple(range(nP)))
    df.append(tuple(range(nP, 2 * nP))[::-1])
    for i in range(nP):
        bb = (i + 1) % nP
        df.append((i, bb, nP + bb, nP + i))
    b.add(dv, df, duv, 'door_glow', lambda v: b.w_torso(v))

    # ---- 残破肩甲（2 层 + 小刺，不再大角） ----
    for sx in (1, -1):
        sn = 'Left' if sx > 0 else 'Right'
        wsh = b.w_arm(sn, top=2)
        for layer in range(2):
            r = 0.150 - layer * 0.018

            def cut(dx, dy, dz, sx=sx, layer=layer):
                return dy < -0.18 or dx * sx < 0.07 or (layer == 1 and dy > 0.5)

            add_ellipsoid(b, (sx * (0.205 + layer * 0.012), 0.525 - layer * 0.05, -0.012),
                          (r, 0.075, r * 0.86), 'shadow_armor', wsh, nlon=20, nlat=14, cut_fn=cut)
        add_sweep(b, [(sx * 0.255, 0.565, -0.02), (sx * 0.305, 0.63, -0.04)],
                  [0.026, 0.004], 'shadow_armor', wsh, sides=6)
        add_sweep(b, [(sx * 0.24, 0.58, -0.075), (sx * 0.275, 0.645, -0.10)],
                  [0.020, 0.004], 'shadow_armor', wsh, sides=6)

    for sx in (1, -1):
        add_limb_arm(b, sx, 'shadow_cloth', mat_cuff='shadow_wrap', mat_bracer='shadow_wrap',
                     hand_skin=True, sleeve_scale=1.04, wide=True)
        add_limb_leg(b, sx, 'shadow_cloth', mat_wrap=None, mat_boot='shadow_cloth',
                     pant_scale=0.92, wrap_top=-0.44, boot_top=-0.70)

    # ---- 头：眼覆旧布、披发 ----
    add_head_base(b, skin='shadow_skin', hair='shadow_wrap', hair_style='long', scale=1.0, face=False)
    add_band(b, (0.0, 0.762, 0.010), 0.103, 0.112, (0.009, 0.030), 'shadow_wrap', b.w_head(),
             seg=26, sides=8, tilt=0.006)
    add_band(b, (0.0, 0.735, 0.012), 0.101, 0.110, (0.007, 0.016), 'shadow_wrap', b.w_head(),
             seg=26, sides=8, tilt=-0.008)
    add_box(b, (0.0, 0.694, 0.104), (0.032, 0.004, 0.006), 'leather_dark', b.w_head())
    add_ellipsoid(b, (0.0, 0.726, 0.113), (0.009, 0.022, 0.014), 'shadow_skin', b.w_head(), nlon=8, nlat=6)

    # ---- 左手提灯 ----
    mats = fk.world_mats(fk.pose_dict('Idle_Loop', 0))
    Mlh = fk.rest_space_from_mats('LeftHand', mats)
    lh = mats[BN + 'LeftHand'][:3, 3]
    lx, lz = lh[0], lh[2] + 0.02
    ly = lh[1] - 0.31
    v, f, uv = sweep([(lx, lh[1] - 0.01, lz), (lx, ly + 0.10, lz)], [0.006, 0.006], sides=6)
    b.add(transform_pts(v, Mlh), f, uv, 'metal_bronze', b.w_rigid('LeftHand'))
    for yy in (ly + 0.085, ly - 0.085):
        v, f, uv = band((0, 0, 0), 0.052, 0.052, 0.009, seg=14, sides=5)
        v = transform_pts(v, np.array([[1, 0, 0, lx], [0, 0, 1, yy], [0, 1, 0, lz], [0, 0, 0, 1]]))
        b.add(transform_pts(v, Mlh), f, uv, 'metal_bronze', b.w_rigid('LeftHand'))
    for k in range(6):
        a = k / 6 * math.tau
        bx, bz = lx + math.cos(a) * 0.050, lz + math.sin(a) * 0.050
        v, f, uv = sweep([(bx, ly - 0.085, bz), (bx, ly + 0.085, bz)], [0.005, 0.005], sides=5)
        b.add(transform_pts(v, Mlh), f, uv, 'metal_bronze', b.w_rigid('LeftHand'))
    v, f, uv = make_loft([dict(y=ly + 0.082, rx=0.060, rz=0.060), dict(y=ly + 0.115, rx=0.024, rz=0.024)],
                         sides=8, cap_bottom=True, cap_top=True)
    v = [(p[0] + lx, p[1], p[2] + lz) for p in v]
    b.add(transform_pts(v, Mlh), f, uv, 'metal_patina', b.w_rigid('LeftHand'))
    v, f, uv = ellipsoid((lx, ly, lz), (0.030, 0.060, 0.030), nlon=10, nlat=8)
    b.add(transform_pts(v, Mlh), f, uv, 'flame', b.w_rigid('LeftHand'))
    v, f, uv = ellipsoid((lx, ly - 0.01, lz), (0.018, 0.038, 0.018), nlon=8, nlat=6)
    b.add(transform_pts(v, Mlh), f, uv, 'flame_core', b.w_rigid('LeftHand'))

    # ---- 墨烟（肩头与下摆的短烟缕，细窄半透明） ----
    smoke_paths = [
        [(-0.17, 0.60, -0.12), (-0.23, 0.71, -0.15), (-0.19, 0.81, -0.13), (-0.25, 0.91, -0.155)],
        [(0.18, 0.60, -0.13), (0.24, 0.72, -0.16), (0.20, 0.82, -0.14), (0.27, 0.93, -0.16)],
        [(-0.30, 0.10, -0.16), (-0.37, 0.24, -0.19), (-0.32, 0.38, -0.17)],
        [(0.32, 0.02, -0.18), (0.39, 0.16, -0.21), (0.34, 0.30, -0.18)],
    ]
    for sp in smoke_paths:
        wds = [0.010, 0.023, 0.017, 0.006][:len(sp)]
        add_ribbon(b, sp, wds, 'smoke', b.w_rigid('Spine2'), side=(1, 0, 0.3))
        add_ribbon(b, sp, wds, 'smoke', b.w_rigid('Spine2'), side=(0, 0, 1))
    for k in range(10):
        x = (rng.random() - 0.5) * 0.8
        y = -0.6 + rng.random() * 0.8
        z = -0.16 + (rng.random() - 0.5) * 0.28
        add_ellipsoid(b, (x, y, z), (0.007, 0.010, 0.007), 'ember', w_sk, nlon=6, nlat=4)


def build_lantern_maiden(b):
    fk = b.rig

    def w_sk(v):
        return b.w_skirt(v, top=0.06, bottom=-0.44, max_leg=0.12)

    torso = [
        dict(y=0.560, rx=0.070, rz=0.056),
        dict(y=0.532, rx=0.118, rz=0.086),
        dict(y=0.48, rx=0.150, rz=0.098),
        dict(y=0.38, rx=0.146, rz=0.096),
        dict(y=0.26, rx=0.136, rz=0.090),
        dict(y=0.14, rx=0.140, rz=0.094),
        dict(y=0.06, rx=0.146, rz=0.100),
    ]
    add_loft(b, torso, 'cloth_gray', b.w_torso, sides=26, cap_bottom=True, cap_top=True)

    def fold(a, t, ri):
        return 0.045 * t * math.sin(8 * a + 0.5) + 0.02 * t * math.sin(13 * a + ri * 0.3)

    skirt = [
        dict(y=0.06, rx=0.148, rz=0.110),
        dict(y=-0.05, rx=0.196, rz=0.166, yjit=0.006),
        dict(y=-0.18, rx=0.236, rz=0.212, yjit=0.010),
        dict(y=-0.30, rx=0.262, rz=0.244, yjit=0.016),
        dict(y=-0.395, rx=0.276, rz=0.264, yjit=0.024),
        dict(y=-0.44, rx=0.282, rz=0.274, yjit=0.030),
    ]
    add_loft(b, skirt, 'cloth_gray', w_sk, sides=30, cap_bottom=False, cap_top=False, wave_fn=fold)
    hem = [dict(y=-0.425, rx=0.285, rz=0.277, yjit=0.026),
           dict(y=-0.455, rx=0.278, rz=0.270, yjit=0.032)]
    add_loft(b, hem, 'stone_moss', w_sk, sides=30, cap_bottom=False, cap_top=False, wave_fn=fold)
    # 衣襟 / 腰带
    add_band(b, (0.0, 0.548, 0.004), 0.072, 0.060, (0.014, 0.012), 'bandage', b.w_torso,
             seg=24, sides=6, tilt=-0.006)
    add_ribbon(b, [(0.060, 0.52, 0.080), (0.024, 0.40, 0.100), (-0.028, 0.26, 0.092),
                   (-0.056, 0.15, 0.088)], [0.018, 0.020, 0.018, 0.016], 'cloth_gray',
               lambda v: b.w_torso(v), side=(0.9, 0, 0.25))
    add_band(b, (0.0, 0.115, 0.0), 0.150, 0.104, (0.026, 0.020), 'bandage', b.w_torso,
             seg=28, sides=6, tilt=0.008)
    add_ellipsoid(b, (0.0, 0.112, 0.112), (0.028, 0.028, 0.020), 'stone_moss', b.w_torso,
                  nlon=10, nlat=6)

    for sx in (1, -1):
        sn = 'Left' if sx > 0 else 'Right'
        sh = b.bone_heads[sn + 'Shoulder']
        arm_h = b.bone_heads[sn + 'Arm']
        fore_h = b.bone_heads[sn + 'ForeArm']
        hand_h = b.bone_heads[sn + 'Hand']
        # 宽短袖到肘
        p0 = arm_h + (sh - arm_h) * 0.25
        add_sweep(b, [p0, (arm_h + fore_h) * 0.5, fore_h], [0.082, 0.086, 0.092], 'cloth_gray',
                  b.w_arm(sn), sides=14, ref=(0, 0, 1), flat=0.92)
        add_sweep(b, [fore_h - (fore_h - arm_h) * 0.12, fore_h + (hand_h - fore_h) * 0.06],
                  [0.094, 0.094], 'bandage', b.w_arm(sn), sides=14, ref=(0, 0, 1), caps=False, flat=0.92)
        # 前臂缠布
        add_sweep(b, [fore_h + (hand_h - fore_h) * 0.08, (fore_h + hand_h) * 0.5, hand_h],
                  [0.058, 0.052, 0.044], 'bandage', b.w_arm(sn, top=2), sides=12,
                  ref=(0, 0, 1), flat=0.9)
        _add_hand(b, sx, 'skin_pale', b.w_arm(sn, top=2))
        add_limb_leg(b, sx, 'skin_pale', mat_wrap='bandage', mat_boot='bandage',
                     pant_scale=0.76, wrap_top=-0.42, boot_top=-0.74, wrap_rings=4)

    # ---- 头 / 双低髻 / 蕨叶 ----
    add_head_base(b, skin='skin_pale', hair='hair_ink', hair_style='none', scale=1.05, face=True)
    add_ellipsoid(b, (0.0, 0.765, -0.005), (0.116, 0.138, 0.122), 'hair_ink', b.w_head(),
                  nlon=26, nlat=16, cut_fn=lambda dx, dy, dz: dz > 0.30 and dy < 0.20 and abs(dx) < 0.62)
    for sx in (-1, 1):
        add_ellipsoid(b, (sx * 0.118, 0.730, -0.028), (0.056, 0.060, 0.052), 'hair_ink',
                      b.w_head(), nlon=16, nlat=12)
        add_sweep(b, [(sx * 0.106, 0.775, 0.03), (sx * 0.112, 0.64, 0.052),
                      (sx * 0.094, 0.52, 0.048)], [0.016, 0.013, 0.006], 'hair_ink',
                  b.w_head(), sides=6, ref=(1, 0, 0))
        for k in range(3):
            base = np.array([sx * (0.118 + k * 0.010), 0.782 + k * 0.006, -0.042 + k * 0.016])
            tip = base + np.array([sx * (0.028 + k * 0.018), 0.105 - k * 0.008, 0.018 * (k - 1)])
            mid = (base + tip) * 0.5 + np.array([sx * 0.018, 0.014, 0])
            add_sweep(b, [base, mid, tip], [(0.009, 0.004), (0.014, 0.004), (0.003, 0.002)],
                      'stone_moss', b.w_head(), sides=4, ref=(0, 0, 1))
    add_ellipsoid(b, (0.0, 0.802, 0.100), (0.020, 0.014, 0.008), 'stone_moss', b.w_head(), nlon=8, nlat=6)
    for sx in (-1, 1):
        add_box(b, (sx * 0.042, 0.748, 0.104), (0.030, 0.005, 0.006), 'hair_ink', b.w_head(),
                rot=(0, 0, sx * 0.04))

    # ---- 大石灯（按双手捧持姿态，挂 Spine1） ----
    pose = char_poses.maiden_base_pose(fk, 0, 76)
    mats = fk.world_mats(pose)
    Msp = fk.rest_space_from_mats('Spine1', mats)
    lc = np.array([0.0, 0.250, 0.208])
    ls = 0.95

    def lxf(verts):
        out = [(p[0] * ls + lc[0], p[1] * ls + lc[1], p[2] * ls + lc[2]) for p in verts]
        return transform_pts(out, Msp)

    v, f, uv = make_loft([dict(y=-0.20, rx=0.115, rz=0.105), dict(y=-0.155, rx=0.135, rz=0.120),
                          dict(y=-0.10, rx=0.118, rz=0.104)], sides=8, cap_bottom=True, cap_top=True)
    b.add(lxf(v), f, uv, 'stone_lantern', b.w_rigid('Spine1'))
    v, f, uv = make_loft([dict(y=-0.10, rx=0.090, rz=0.086), dict(y=-0.06, rx=0.096, rz=0.091),
                          dict(y=-0.02, rx=0.098, rz=0.092), dict(y=0.025, rx=0.095, rz=0.090),
                          dict(y=0.065, rx=0.090, rz=0.086)], sides=8, cap_bottom=True, cap_top=True)
    b.add(lxf(v), f, uv, 'stone_lantern', b.w_rigid('Spine1'))
    # 灯窗（四面开窗暖光）
    for sz, dz in ((1, 0.092), (-1, -0.092)):
        v, f, uv = box((0, -0.018, sz * 0.090), (0.070, 0.100, 0.018))
        b.add(lxf(v), f, uv, 'flame', b.w_rigid('Spine1'))
        v, f, uv = box((0, -0.018, sz * 0.102), (0.036, 0.062, 0.010))
        b.add(lxf(v), f, uv, 'flame_core', b.w_rigid('Spine1'))
    v, f, uv = make_loft([dict(y=0.062, rx=0.130, rz=0.120), dict(y=0.105, rx=0.104, rz=0.098),
                          dict(y=0.138, rx=0.048, rz=0.044)], sides=8, cap_bottom=True, cap_top=True)
    b.add(lxf(v), f, uv, 'stone_lantern', b.w_rigid('Spine1'))
    v, f, uv = ellipsoid((0, 0.166, 0), (0.032, 0.036, 0.032), nlon=10, nlat=8)
    b.add(lxf(v), f, uv, 'stone_moss', b.w_rigid('Spine1'))
    for sx in (-1, 1):
        for sz in (-1, 1):
            p0 = np.array([sx * 0.084, 0.094, sz * 0.078])
            p1 = p0 + np.array([sx * 0.050, 0.026, sz * 0.042])
            v, f, uv = sweep([p0, (p0 + p1) * 0.5, p1], [0.022, 0.016, 0.005], sides=6)
            b.add(lxf(v), f, uv, 'stone_lantern', b.w_rigid('Spine1'))
    for k in range(6):
        rng2 = random.Random(500 + k)
        a = rng2.random() * math.tau
        v, f, uv = ellipsoid((math.cos(a) * 0.090, 0.03 + rng2.random() * 0.06, math.sin(a) * 0.086),
                             (0.036, 0.016, 0.032), nlon=8, nlat=6)
        b.add(lxf(v), f, uv, 'stone_moss', b.w_rigid('Spine1'))


def build_ember_keeper(b):
    fk = b.rig

    def w_sk(v):
        return b.w_skirt(v, top=0.09, bottom=-0.84, max_leg=0.88)

    torso = [
        dict(y=0.588, cx=0.0, cz=0.070, rx=0.075, rz=0.058),
        dict(y=0.560, cx=0.0, cz=0.062, rx=0.135, rz=0.092),
        dict(y=0.510, cx=0.0, cz=0.050, rx=0.212, rz=0.130),
        dict(y=0.42, cx=0.0, cz=0.038, rx=0.222, rz=0.134),
        dict(y=0.30, cx=0.0, cz=0.025, rx=0.205, rz=0.125),
        dict(y=0.17, cx=0.0, cz=0.012, rx=0.185, rz=0.116),
        dict(y=0.08, cx=0.0, cz=0.006, rx=0.190, rz=0.120),
    ]
    add_loft(b, torso, 'ember_cloth', b.w_torso, sides=30, cap_bottom=True, cap_top=True)

    def fold(a, t, ri):
        return 0.055 * t * math.sin(7 * a + 0.4) + 0.03 * t * math.sin(12 * a + ri * 0.4)

    skirt = [
        dict(y=0.09, rx=0.192, rz=0.122, cz=0.006),
        dict(y=-0.06, rx=0.250, rz=0.185, yjit=0.010),
        dict(y=-0.24, rx=0.292, rz=0.230, yjit=0.020),
        dict(y=-0.44, rx=0.328, rz=0.268, yjit=0.035),
        dict(y=-0.64, rx=0.358, rz=0.294, yjit=0.06),
        dict(y=-0.85, rx=0.392, rz=0.330, yjit=0.13),
    ]
    add_loft(b, skirt, 'ember_cloth', w_sk, sides=34, cap_bottom=False, cap_top=False, wave_fn=fold)
    # 肩披（短披肩，到胸下，破边）
    mantle = [
        dict(y=0.565, rx=0.150, rz=0.108, cz=0.060),
        dict(y=0.505, rx=0.235, rz=0.156, cz=0.045, wave=0.02, freq=5),
        dict(y=0.42, rx=0.285, rz=0.190, cz=0.030, wave=0.04, freq=6),
        dict(y=0.32, rx=0.312, rz=0.210, cz=0.020, wave=0.06, freq=7, yjit=0.045),
    ]
    add_loft(b, mantle, 'ember_cloth', b.w_torso, sides=32, cap_bottom=False, cap_top=False)
    rng = random.Random(505)
    for i in range(12):
        a = i / 12 * math.tau + 0.4
        x, z = math.cos(a) * 0.305, math.sin(a) * 0.205
        ln = 0.10 + rng.random() * 0.16
        add_ribbon(b, [(x, 0.33, z), (x * 1.03, 0.33 - ln * 0.5, z * 1.03), (x * 1.04, 0.33 - ln, z * 1.04)],
                   [0.036, 0.026, 0.009], 'ember_cloth', b.w_torso,
                   side=(math.cos(a + 1.57), 0, math.sin(a + 1.57)))
    for i in range(22):
        a = i / 22 * math.tau + 0.17
        rr = 0.335 + (rng.random() - 0.5) * 0.05
        x, z = math.cos(a) * rr, math.sin(a) * rr * 0.72
        ln = 0.10 + rng.random() * 0.26
        y0 = -0.74 + rng.random() * 0.08
        sway = (rng.random() - 0.5) * 0.07
        add_ribbon(b, [(x, y0, z), (x * 1.04 + sway * 0.4, y0 - ln * 0.5, z * 1.04),
                       (x * 1.08 + sway, y0 - ln, z * 1.08)],
                   [0.038, 0.028, 0.008], 'ember_cloth', w_sk,
                   side=(math.cos(a + 1.57), 0, math.sin(a + 1.57)))
    # 余烬火星（衣摆/披肩的发光碎片）
    for k in range(14):
        a = rng.random() * math.tau
        r = 0.24 + rng.random() * 0.10
        y = -0.55 + rng.random() * 0.78
        x, z = math.cos(a) * r, math.sin(a) * r * 0.72
        add_ellipsoid(b, (x, y, z), (0.009 + rng.random() * 0.007, 0.014 + rng.random() * 0.010, 0.008),
                      'ember', w_sk, nlon=6, nlat=4)
    add_band(b, (0.0, 0.11, 0.0), 0.196, 0.128, (0.034, 0.026), 'leather_dark', b.w_torso,
             seg=34, sides=8, tilt=0.012)
    add_ellipsoid(b, (0.0, 0.11, 0.134), (0.040, 0.036, 0.024), 'metal_bronze', b.w_torso,
                  nlon=10, nlat=8)
    add_ribbon(b, [(0.02, 0.10, 0.130), (0.03, -0.04, 0.150), (0.02, -0.16, 0.155)],
               [0.018, 0.020, 0.010], 'sash_red', b.w_torso, side=(1, 0, 0.2))

    for sx in (1, -1):
        add_limb_arm(b, sx, 'ember_cloth', mat_cuff='ember_cloth', mat_bracer='bandage',
                     hand_skin=True, sleeve_scale=1.0, wide=True)
        add_limb_leg(b, sx, 'ember_cloth', mat_wrap=None, mat_boot='leather_dark',
                     pant_scale=0.92, wrap_top=-0.44, boot_top=-0.70)

    # ---- 头：老人脸 + 灰白须 + 低扣兜帽 ----
    add_head_base(b, skin='skin_pale', hair='bandage', hair_style='none', scale=0.98, face=True)
    for sx in (-1, 1):
        add_box(b, (sx * 0.042, 0.762, 0.105), (0.036, 0.010, 0.011), 'hair_ink', b.w_head())
    add_sweep(b, [(0.0, 0.686, 0.086), (0.0, 0.62, 0.102), (0.0, 0.56, 0.096)],
              [(0.048, 0.028), (0.038, 0.024), (0.014, 0.010)], 'bandage', b.w_head(),
              sides=10, ref=(0, 0, 1))
    add_hood(b, mat='ember_cloth', scale=1.14, center=(0.0, 0.778, 0.028), open_face=True,
             rim_mat='ember_cloth', deep=0.03)
    # 背后薄烟
    for sp in [
        [(0.10, 0.66, -0.12), (0.17, 0.84, -0.16), (0.10, 1.02, -0.15), (0.18, 1.20, -0.18)],
        [(-0.12, 0.64, -0.13), (-0.19, 0.84, -0.15), (-0.12, 1.04, -0.14), (-0.21, 1.20, -0.17)],
    ]:
        wds = [0.010, 0.024, 0.018, 0.006]
        add_ribbon(b, sp, wds, 'smoke', b.w_rigid('Spine2'), side=(1, 0, 0.3))
        add_ribbon(b, sp, wds, 'smoke', b.w_rigid('Spine2'), side=(0, 0, 1))
    for k in range(16):
        x = (rng.random() - 0.5) * 0.85
        y = 0.15 + rng.random() * 1.1
        z = -0.24 + (rng.random() - 0.5) * 0.32
        add_ellipsoid(b, (x, y, z), (0.008, 0.012, 0.008), 'ember', b.w_rigid('Spine2'), nlon=6, nlat=4)

    # ---- 长铁灯杆（按持杖基础姿态对齐） ----
    pose = char_poses.ember_base_pose(fk, 0, 76)
    mats = fk.world_mats(pose)
    Mrh = fk.rest_space_from_mats('RightHand', mats)
    rh = mats[BN + 'RightHand'][:3, 3]
    px, pz = rh[0] - 0.015, rh[2] + 0.025
    v, f, uv = sweep([(px, -0.90, pz), (px + 0.012, -0.25, pz + 0.008), (px + 0.008, 0.55, pz),
                      (px, 1.28, pz), (px - 0.004, 1.40, pz)],
                     [0.020, 0.022, 0.020, 0.018, 0.018], sides=8, ref=(0, 0, 1))
    b.add(transform_pts(v, Mrh), f, uv, 'metal_patina', b.w_rigid('RightHand'))
    # 顶部分叉与火盆
    v, f, uv = sweep([(px - 0.055, 1.38, pz), (px, 1.45, pz), (px + 0.055, 1.38, pz)],
                     [0.011, 0.014, 0.011], sides=6, ref=(0, 0, 1))
    b.add(transform_pts(v, Mrh), f, uv, 'metal_patina', b.w_rigid('RightHand'))
    v, f, uv = make_loft([dict(y=1.44, rx=0.040, rz=0.040), dict(y=1.485, rx=0.078, rz=0.078),
                          dict(y=1.525, rx=0.068, rz=0.068)], sides=8, cap_bottom=True, cap_top=True)
    v = [(p[0] + px, p[1], p[2] + pz) for p in v]
    b.add(transform_pts(v, Mrh), f, uv, 'metal_bronze', b.w_rigid('RightHand'))
    # 火焰
    v, f, uv = make_loft([dict(y=1.50, rx=0.055, rz=0.055), dict(y=1.61, rx=0.044, rz=0.044),
                          dict(y=1.73, rx=0.022, rz=0.022), dict(y=1.80, rx=0.003, rz=0.003)],
                         sides=8, cap_bottom=False, cap_top=True)
    v = [(p[0] + px, p[1], p[2] + pz) for p in v]
    b.add(transform_pts(v, Mrh), f, uv, 'flame', b.w_rigid('RightHand'))
    v, f, uv = make_loft([dict(y=1.51, rx=0.028, rz=0.028), dict(y=1.62, rx=0.022, rz=0.022),
                          dict(y=1.71, rx=0.005, rz=0.005)], sides=8, cap_bottom=False, cap_top=True)
    v = [(p[0] + px, p[1], p[2] + pz) for p in v]
    b.add(transform_pts(v, Mrh), f, uv, 'flame_core', b.w_rigid('RightHand'))
    for k in range(8):
        x = px + (rng.random() - 0.5) * 0.30
        y = 1.55 + rng.random() * 0.40
        z = pz + (rng.random() - 0.5) * 0.24
        v, f, uv = ellipsoid((x, y, z), (0.007, 0.011, 0.007), nlon=6, nlat=4)
        b.add(transform_pts(v, Mrh), f, uv, 'ember', b.w_rigid('RightHand'))


BUILDERS = {
    'protagonist': build_protagonist,
    'tower-keeper': build_tower_keeper,
    'gatekeeper': build_gatekeeper,
    'lantern-maiden': build_lantern_maiden,
    'ember-keeper': build_ember_keeper,
}


def build_one(cid):
    arm = load_armature()
    fk = RigFK(HEROMASK, ANIM_JSON)
    b = CharBuilder(rig_fk=fk)
    b.load_armature(arm)
    BUILDERS[cid](b)
    name = 'char_' + cid.replace('-', '_')
    ob = b.finish(name, arm)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    arm.select_set(True)
    os.makedirs(OUTDIR, exist_ok=True)
    out = os.path.join(OUTDIR, cid + '.glb')
    bpy.ops.export_scene.gltf(
        filepath=out,
        export_format='GLB',
        use_selection=True,
        export_apply=False,
        export_animations=False,
        export_skins=True,
        export_yup=True,
        export_materials='EXPORT',
        export_image_format='AUTO',
        export_cameras=False,
        export_lights=False,
        export_extras=False,
    )
    # 统计三角面
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    verts = len(ob.data.vertices)
    print('BUILT', cid, 'verts', verts, 'tris', tris, 'bytes', os.path.getsize(out))


def main():
    argv = sys.argv
    args = argv[argv.index('--') + 1:] if '--' in argv else ['all']
    ids = list(BUILDERS.keys()) if args == ['all'] or not args else args
    for cid in ids:
        build_one(cid)


if __name__ == '__main__':
    main()
