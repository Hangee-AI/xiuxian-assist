"""R-22 v2 · B3 角色自定义姿态与 clips 生成（主角沿用 ualanim 原 clips；NPC 在其基础上二次编排）。
原则：只做局部旋转轨道（与 ualanim 同构），不改 hero.js 的 ATTACKS / CAST_* / 手腕双骨 IK 方案。
"""
import math

import numpy as np

from pose_lib import (BN, RigFK, sample_pose_frame, quat_mul, quat_norm,
                      q_from_axis_angle, q_slerp)

FPS = 30


# --------------------------------------------------------------------------
# 小工具：局部轴叠加旋转
# --------------------------------------------------------------------------
def mul_local(pose, bone, axis, ang):
    key = bone if bone.startswith('mixamorig') else BN + bone
    if key not in pose:
        return
    pose[key] = quat_norm(quat_mul(pose[key], q_from_axis_angle(axis, ang)))


def copy_arm(dst, src, side):
    for part in ('Shoulder', 'Arm', 'ForeArm', 'Hand'):
        k = BN + side + part
        if k in src:
            dst[k] = np.array(src[k], dtype=float)


def copy_arm_from_clip(fk, pose, clip, side, frame=0):
    src = fk.pose_dict(clip, frame)
    copy_arm(pose, src, side)


def _hips_shift(pose, dx=0.0, dy=0.0, dz=0.0):
    h = np.array(pose.get('_hips', [0, 0, 0]), dtype=float)
    pose['_hips'] = h + np.array([dx, dy, dz])


def _arm_target_local(fk, pose, side, world_target):
    """把世界目标点换算到 Spine1 局部空间（供双手持灯等随躯干运动的道具用）。"""
    mats = fk.world_mats(pose)
    W = mats[BN + 'Spine1']
    p = np.array([world_target[0], world_target[1], world_target[2], 1.0])
    loc = np.linalg.inv(W) @ p
    return loc[:3]


def _arm_target_from_local(fk, pose, loc):
    mats = fk.world_mats(pose)
    W = mats[BN + 'Spine1']
    p = W @ np.array([loc[0], loc[1], loc[2], 1.0])
    return p[:3]


# --------------------------------------------------------------------------
# 各角色“持物基础姿态”（建模期摆道具 + 动画期逐帧复用）
# --------------------------------------------------------------------------
TOWER_GRIP = (-0.345, 0.325, 0.135)
TOWER_POLE = (-0.75, -0.45, -0.38)
EMBER_GRIP = (-0.335, 0.315, 0.125)
EMBER_POLE = (-0.76, -0.45, -0.38)
MAIDEN_L_TARGET = (0.148, 0.268, 0.205)
MAIDEN_R_TARGET = (-0.148, 0.268, 0.205)
MAIDEN_L_POLE = (0.75, -0.35, -0.35)
MAIDEN_R_POLE = (-0.75, -0.35, -0.35)


def tower_base_pose(fk, frame=0, nframes=76, grip=None, head_yaw=0.0, head_bow=0.0,
                    torso_twist=0.0, bob=0.0, base_clip='Idle_Loop'):
    pose = sample_pose_frame(fk, base_clip, frame, nframes)
    shield = sample_pose_frame(fk, 'Idle_Shield_Loop', frame, nframes)
    copy_arm(pose, shield, 'Left')
    if head_yaw:
        mul_local(pose, 'Neck', (0, 1, 0), head_yaw * 0.42)
        mul_local(pose, 'Head', (0, 1, 0), head_yaw * 0.58)
    if head_bow:
        mul_local(pose, 'Neck', (1, 0, 0), head_bow * 0.45)
        mul_local(pose, 'Head', (1, 0, 0), head_bow * 0.55)
    if torso_twist:
        mul_local(pose, 'Spine2', (0, 1, 0), torso_twist * 0.5)
        mul_local(pose, 'Spine1', (0, 1, 0), torso_twist * 0.5)
    if bob:
        _hips_shift(pose, 0, bob, 0)
    tg = np.array(grip if grip is not None else TOWER_GRIP, dtype=float)
    fk.solve_arm(pose, pose['_hips'], 'Right', tg, TOWER_POLE)
    return pose


def ember_base_pose(fk, frame=0, nframes=76, grip=None, head_yaw=0.0, head_bow=0.0,
                    torso_twist=0.0, bob=0.0, base_clip='Idle_Loop'):
    pose = sample_pose_frame(fk, base_clip, frame, nframes)
    if head_yaw:
        mul_local(pose, 'Neck', (0, 1, 0), head_yaw * 0.4)
        mul_local(pose, 'Head', (0, 1, 0), head_yaw * 0.6)
    if head_bow:
        mul_local(pose, 'Neck', (1, 0, 0), head_bow * 0.45)
        mul_local(pose, 'Head', (1, 0, 0), head_bow * 0.55)
    if torso_twist:
        mul_local(pose, 'Spine2', (0, 1, 0), torso_twist * 0.5)
        mul_local(pose, 'Spine1', (0, 1, 0), torso_twist * 0.5)
    if bob:
        _hips_shift(pose, 0, bob, 0)
    tg = np.array(grip if grip is not None else EMBER_GRIP, dtype=float)
    fk.solve_arm(pose, pose['_hips'], 'Right', tg, EMBER_POLE)
    return pose


def maiden_base_pose(fk, frame=0, nframes=76, lift=0.0, head_yaw=0.0, head_bow=0.0,
                     torso_twist=0.0, base_clip='Idle_Loop'):
    pose = sample_pose_frame(fk, base_clip, frame, nframes)
    if head_yaw:
        mul_local(pose, 'Neck', (0, 1, 0), head_yaw * 0.45)
        mul_local(pose, 'Head', (0, 1, 0), head_yaw * 0.55)
    if head_bow:
        mul_local(pose, 'Neck', (1, 0, 0), head_bow * 0.45)
        mul_local(pose, 'Head', (1, 0, 0), head_bow * 0.55)
    if torso_twist:
        mul_local(pose, 'Spine2', (0, 1, 0), torso_twist * 0.5)
        mul_local(pose, 'Spine1', (0, 1, 0), torso_twist * 0.5)
    # 以当前躯干为准解双臂（灯挂在 Spine1，随呼吸/转身微动）
    base_world = sample_pose_frame(fk, 'Idle_Loop', 0, 76)
    l_loc = _arm_target_local(fk, base_world, 'L', MAIDEN_L_TARGET)
    r_loc = _arm_target_local(fk, base_world, 'R', MAIDEN_R_TARGET)
    lt = _arm_target_from_local(fk, pose, l_loc) + np.array([0, lift, 0])
    rt = _arm_target_from_local(fk, pose, r_loc) + np.array([0, lift, 0])
    fk.solve_arm(pose, pose['_hips'], 'Left', lt, MAIDEN_L_POLE)
    fk.solve_arm(pose, pose['_hips'], 'Right', rt, MAIDEN_R_POLE)
    return pose


def gatekeeper_base_pose(fk, frame=0, nframes=76, head_yaw=0.0, head_bow=0.0,
                         torso_twist=0.0, bob=0.0, base_clip='Idle_Loop'):
    pose = sample_pose_frame(fk, base_clip, frame, nframes)
    if head_yaw:
        mul_local(pose, 'Neck', (0, 1, 0), head_yaw * 0.42)
        mul_local(pose, 'Head', (0, 1, 0), head_yaw * 0.58)
    if head_bow:
        mul_local(pose, 'Neck', (1, 0, 0), head_bow * 0.45)
        mul_local(pose, 'Head', (1, 0, 0), head_bow * 0.55)
    if torso_twist:
        mul_local(pose, 'Spine2', (0, 1, 0), torso_twist * 0.5)
        mul_local(pose, 'Spine1', (0, 1, 0), torso_twist * 0.5)
    if bob:
        _hips_shift(pose, 0, bob, 0)
    return pose


# --------------------------------------------------------------------------
# 动画片段（统一输出 {dur, bones:{mixamorig:X: flat quats}, hips: flat}）
# --------------------------------------------------------------------------
def pack_frames(frames):
    """frames: list of pose dict（含 _hips）。"""
    n = len(frames)
    bones = {}
    keys = [k for k in frames[0] if k != '_hips']
    for k in keys:
        arr = []
        for p in frames:
            q = quat_norm(p[k])
            arr.extend([float(q[0]), float(q[1]), float(q[2]), float(q[3])])
        bones[k] = arr
    hips = []
    for p in frames:
        h = p.get('_hips', [0, 0, 0])
        hips.extend([float(h[0]), float(h[1]), float(h[2])])
    return {'dur': (n - 1) / FPS, 'bones': bones, 'hips': hips}


def raw_clip(fk, name):
    """直接取 ualanim 原始片段并转成同构字典。"""
    clip = fk.anim['clips'][name]
    out = {'dur': float(clip['dur']), 'bones': {}, 'hips': [float(v) for v in clip.get('hips', [])]}
    for k, arr in clip['bones'].items():
        out['bones'][k] = [float(v) for v in arr]
    return out


def build_protagonist_clips(fk):
    c = {}
    # 核心动作（验收点名）
    c['idle'] = raw_clip(fk, 'Idle_Loop')
    c['walk'] = raw_clip(fk, 'Walk_Loop')
    c['run'] = raw_clip(fk, 'Jog_Fwd_Loop')
    c['sprint'] = raw_clip(fk, 'Sprint_Loop')
    c['Sword_Regular_A'] = raw_clip(fk, 'Sword_Regular_A')
    c['Sword_Regular_B'] = raw_clip(fk, 'Sword_Regular_B')
    c['Sword_Regular_C'] = raw_clip(fk, 'Sword_Regular_C')
    c['Sword_Heavy_Combo'] = raw_clip(fk, 'Sword_Heavy_Combo')
    c['Sword_Regular_Combo'] = raw_clip(fk, 'Sword_Regular_Combo')
    c['Sword_Idle'] = raw_clip(fk, 'Sword_Idle')
    c['Sword_Block'] = raw_clip(fk, 'Sword_Block')
    c['Sword_Dash'] = raw_clip(fk, 'Sword_Dash')
    # 施法（与 hero.js 的 clip 映射一致：Q=Spell_Simple_Shoot / E=Sword_Regular_C / R=Sword_Heavy_Combo）
    c['CAST_Q'] = raw_clip(fk, 'Spell_Simple_Shoot')
    c['CAST_E'] = raw_clip(fk, 'Sword_Regular_C')
    c['CAST_R'] = raw_clip(fk, 'Sword_Heavy_Combo')
    c['dodge'] = raw_clip(fk, 'Roll')
    # 受击 / 死亡
    c['Hit_Chest'] = raw_clip(fk, 'Hit_Chest')
    c['Hit_Head'] = raw_clip(fk, 'Hit_Head')
    c['Hit_Knockback'] = raw_clip(fk, 'Hit_Knockback')
    c['Death01'] = raw_clip(fk, 'Death01')
    return c


def _make_clip(nframes, fn):
    frames = [fn(i, nframes) for i in range(nframes)]
    clip = pack_frames(frames)
    return clip


def build_tower_clips(fk):
    n = 76
    out = {}
    out['idle'] = _make_clip(n, lambda i, N: tower_base_pose(
        fk, i, N, head_yaw=0.06 * math.sin(i / (N - 1) * math.tau)))
    out['look'] = _make_clip(76, lambda i, N: tower_base_pose(
        fk, i, N, head_yaw=0.55 * math.sin(i / (N - 1) * math.tau),
        torso_twist=0.22 * math.sin(i / (N - 1) * math.tau)))
    def salute(i, N):
        u = i / (N - 1)
        s = math.sin(math.pi * u) ** 2
        grip = np.array(TOWER_GRIP) + np.array([0.02 * s, 0.14 * s, 0.07 * s])
        return tower_base_pose(fk, i, N, grip=grip, head_yaw=-0.10 * s, head_bow=0.16 * s,
                               torso_twist=-0.10 * s)
    out['salute'] = _make_clip(72, salute)
    def guide(i, N):
        u = i / (N - 1)
        grip = np.array(TOWER_GRIP) + np.array([0.0, 0.02 * math.sin(u * math.tau * 2), 0.05 * math.sin(u * math.tau)])
        return tower_base_pose(fk, i, N, grip=grip, base_clip='Walk_Formal_Loop',
                               head_yaw=0.10 * math.sin(u * math.tau))
    out['guide'] = _make_clip(41, guide)
    out['Sword_Regular_A'] = raw_clip(fk, 'Sword_Regular_A')
    out['Sword_Regular_B'] = raw_clip(fk, 'Sword_Regular_B')
    out['Sword_Regular_C'] = raw_clip(fk, 'Sword_Regular_C')
    return out


def build_gatekeeper_clips(fk):
    out = {}
    n = 76
    out['idle'] = _make_clip(n, lambda i, N: gatekeeper_base_pose(
        fk, i, N, head_yaw=0.05 * math.sin(i / (N - 1) * math.tau),
        bob=0.018 * math.sin(i / (N - 1) * math.tau)))
    out['look'] = _make_clip(76, lambda i, N: gatekeeper_base_pose(
        fk, i, N, head_yaw=0.60 * math.sin(i / (N - 1) * math.tau),
        torso_twist=0.24 * math.sin(i / (N - 1) * math.tau),
        bob=0.016 * math.sin(i / (N - 1) * math.tau)))
    # 行礼：抬手提灯（Interact 片段本身是抬手，挂左手的灯会随之上提）
    out['salute'] = raw_clip(fk, 'Interact')
    # 引路：缓慢漂浮前引（Walk_Formal 做上半身，叠一点前倾与浮动）
    def guide(i, N):
        p = sample_pose_frame(fk, 'Walk_Formal_Loop', i, N)
        mul_local(p, 'Spine1', (1, 0, 0), 0.10)
        mul_local(p, 'Spine2', (1, 0, 0), 0.06)
        _hips_shift(p, 0, 0.025 + 0.015 * math.sin(i / (N - 1) * math.tau), 0)
        return p
    out['guide'] = _make_clip(41, guide)
    out['Sword_Regular_B'] = raw_clip(fk, 'Sword_Regular_B')
    out['Sword_Regular_A'] = raw_clip(fk, 'Sword_Regular_A')
    return out


def build_maiden_clips(fk):
    out = {}
    n = 76
    out['idle'] = _make_clip(n, lambda i, N: maiden_base_pose(
        fk, i, N, head_yaw=0.07 * math.sin(i / (N - 1) * math.tau),
        head_bow=0.04 + 0.03 * math.sin(i / (N - 1) * math.tau)))
    out['look'] = _make_clip(76, lambda i, N: maiden_base_pose(
        fk, i, N, head_yaw=0.58 * math.sin(i / (N - 1) * math.tau),
        torso_twist=0.22 * math.sin(i / (N - 1) * math.tau),
        head_bow=0.03))
    def salute(i, N):
        u = i / (N - 1)
        s = math.sin(math.pi * u) ** 2
        return maiden_base_pose(fk, i, N, lift=0.07 * s, head_bow=0.22 * s,
                                torso_twist=-0.06 * s)
    out['salute'] = _make_clip(72, salute)
    def guide(i, N):
        u = i / (N - 1)
        return maiden_base_pose(fk, i, N, lift=0.015 * math.sin(u * math.tau * 2),
                                base_clip='Walk_Formal_Loop', head_bow=0.05,
                                head_yaw=0.10 * math.sin(u * math.tau))
    out['guide'] = _make_clip(41, guide)
    return out


def build_ember_clips(fk):
    out = {}
    n = 76
    out['idle'] = _make_clip(n, lambda i, N: ember_base_pose(
        fk, i, N, head_yaw=0.05 * math.sin(i / (N - 1) * math.tau),
        bob=0.008 * math.sin(i / (N - 1) * math.tau)))
    out['look'] = _make_clip(76, lambda i, N: ember_base_pose(
        fk, i, N, head_yaw=0.55 * math.sin(i / (N - 1) * math.tau),
        torso_twist=0.22 * math.sin(i / (N - 1) * math.tau)))
    def salute(i, N):
        u = i / (N - 1)
        s = math.sin(math.pi * u) ** 2
        grip = np.array(EMBER_GRIP) + np.array([0.02 * s, 0.12 * s, 0.06 * s])
        return ember_base_pose(fk, i, N, grip=grip, head_bow=0.18 * s,
                               torso_twist=-0.08 * s)
    out['salute'] = _make_clip(72, salute)
    def guide(i, N):
        u = i / (N - 1)
        grip = np.array(EMBER_GRIP) + np.array([0.0, 0.02 * math.sin(u * math.tau * 2),
                                                0.05 * math.sin(u * math.tau)])
        return ember_base_pose(fk, i, N, grip=grip, base_clip='Walk_Formal_Loop',
                               head_bow=0.06, head_yaw=0.10 * math.sin(u * math.tau))
    out['guide'] = _make_clip(41, guide)
    out['Sword_Regular_A'] = raw_clip(fk, 'Sword_Regular_A')
    return out


BUILDERS = {
    'protagonist': build_protagonist_clips,
    'tower-keeper': build_tower_clips,
    'gatekeeper': build_gatekeeper_clips,
    'lantern-maiden': build_maiden_clips,
    'ember-keeper': build_ember_clips,
}


def build_clips(fk, cid):
    return BUILDERS[cid](fk)
