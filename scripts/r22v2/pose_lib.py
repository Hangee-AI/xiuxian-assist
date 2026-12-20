"""R-22 v2 · 骨架 FK / 两骨 IK / 四元数工具（纯 Python + numpy，Blender 内外通用）。"""
import json
import math
import struct

import numpy as np

BN = 'mixamorig:'
MAIN_BONES = [
    'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
    'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
    'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
    'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase',
    'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase',
]


def quat_mul(a, b):
    x1, y1, z1, w1 = a
    x2, y2, z2, w2 = b
    return np.array([
        w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
        w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
        w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2,
        w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2,
    ])


def quat_norm(q):
    q = np.asarray(q, dtype=float)
    n = np.linalg.norm(q)
    return q / n if n > 1e-12 else np.array([0.0, 0.0, 0.0, 1.0])


def quat_conj(q):
    x, y, z, w = q
    return np.array([-x, -y, -z, w])


def quat_to_mat(q):
    x, y, z, w = quat_norm(q)
    return np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ])


def mat_to_quat(m):
    m = np.asarray(m, dtype=float)
    t = m[0, 0] + m[1, 1] + m[2, 2]
    if t > 0:
        s = math.sqrt(t + 1.0) * 2
        w = 0.25 * s
        x = (m[2, 1] - m[1, 2]) / s
        y = (m[0, 2] - m[2, 0]) / s
        z = (m[1, 0] - m[0, 1]) / s
    elif m[0, 0] > m[1, 1] and m[0, 0] > m[2, 2]:
        s = math.sqrt(1.0 + m[0, 0] - m[1, 1] - m[2, 2]) * 2
        w = (m[2, 1] - m[1, 2]) / s
        x = 0.25 * s
        y = (m[0, 1] + m[1, 0]) / s
        z = (m[0, 2] + m[2, 0]) / s
    elif m[1, 1] > m[2, 2]:
        s = math.sqrt(1.0 + m[1, 1] - m[0, 0] - m[2, 2]) * 2
        w = (m[0, 2] - m[2, 0]) / s
        x = (m[0, 1] + m[1, 0]) / s
        y = 0.25 * s
        z = (m[1, 2] + m[2, 1]) / s
    else:
        s = math.sqrt(1.0 + m[2, 2] - m[0, 0] - m[1, 1]) * 2
        w = (m[1, 0] - m[0, 1]) / s
        x = (m[0, 2] + m[2, 0]) / s
        y = (m[1, 2] + m[2, 1]) / s
        z = 0.25 * s
    return quat_norm([x, y, z, w])


def quat_between(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    a = a / max(1e-12, np.linalg.norm(a))
    b = b / max(1e-12, np.linalg.norm(b))
    d = float(np.dot(a, b))
    if d > 0.999999:
        return np.array([0.0, 0.0, 0.0, 1.0])
    if d < -0.999999:
        axis = np.cross(a, [1, 0, 0])
        if np.linalg.norm(axis) < 1e-6:
            axis = np.cross(a, [0, 1, 0])
        axis = axis / np.linalg.norm(axis)
        return np.array([axis[0], axis[1], axis[2], 0.0])
    axis = np.cross(a, b)
    w = 1.0 + d
    return quat_norm([axis[0], axis[1], axis[2], w])


def q_from_axis_angle(axis, ang):
    a = np.asarray(axis, dtype=float)
    a = a / max(1e-12, np.linalg.norm(a))
    s = math.sin(ang * 0.5)
    return np.array([a[0] * s, a[1] * s, a[2] * s, math.cos(ang * 0.5)])


def q_slerp(a, b, t):
    a = quat_norm(a)
    b = quat_norm(b)
    d = float(np.dot(a, b))
    if d < 0:
        b = -b
        d = -d
    if d > 0.9995:
        return quat_norm(a + (b - a) * t)
    th = math.acos(max(-1.0, min(1.0, d)))
    st = math.sin(th)
    return (math.sin((1 - t) * th) * a + math.sin(t * th) * b) / st


class RigFK:
    def __init__(self, glb_path, anim_path):
        b = open(glb_path, 'rb').read()
        off = 12
        chunks = []
        while off < len(b):
            clen, ctype = struct.unpack('<II', b[off:off + 8])
            off += 8
            chunks.append(b[off:off + clen])
            off += clen
        self.nodes = json.loads(chunks[0].decode('utf8'))['nodes']
        self.idx = {n.get('name'): i for i, n in enumerate(self.nodes)}
        self.parent = {}
        for i, n in enumerate(self.nodes):
            for c in n.get('children', []):
                self.parent[c] = i
        self.anim = json.load(open(anim_path))
        self._rest_world = {}
        self._chains = {}

    def chain(self, name):
        if name in self._chains:
            return self._chains[name]
        k = self.idx[name]
        out = []
        while k is not None:
            out.append(k)
            k = self.parent.get(k)
        out = list(reversed(out))
        self._chains[name] = out
        return out

    def rest_world(self, name):
        if name in self._rest_world:
            return self._rest_world[name]
        M = np.eye(4)
        for k in self.chain(name):
            n = self.nodes[k]
            t = n.get('translation', [0, 0, 0])
            r = n.get('rotation', [0, 0, 0, 1])
            L = np.eye(4)
            L[:3, :3] = quat_to_mat(r) @ np.diag(n.get('scale', [1, 1, 1]))
            L[:3, 3] = t
            M = M @ L
        self._rest_world[name] = M
        return M

    # ---- 轨道数据 ----
    def clip_frames(self, clip_name):
        clip = self.anim['clips'][clip_name]
        fps = self.anim.get('fps', 30)
        return max(2, round(clip['dur'] * fps) + 1), fps, clip

    def pose_dict(self, clip_name, frame):
        """返回 {bone_name: quat(np4)} + hips(np3)（绝对局部轨道，与 ualanim 一致）。"""
        frames, fps, clip = self.clip_frames(clip_name)
        f = max(0, min(frames - 1, int(round(frame))))
        pose = {}
        for bone, arr in clip['bones'].items():
            exp = frames * 4
            if len(arr) >= exp:
                pose[bone] = np.array(arr[f * 4:f * 4 + 4], dtype=float)
            else:
                # 帧数不同则按时间插值
                nf = len(arr) // 4
                t = f / max(1, frames - 1) * max(0, nf - 1)
                i0 = int(math.floor(t))
                i1 = min(nf - 1, i0 + 1)
                pose[bone] = q_slerp(arr[i0 * 4:i0 * 4 + 4], arr[i1 * 4:i1 * 4 + 4], t - i0)
        hips = clip.get('hips')
        if hips and len(hips) >= frames * 3:
            hp = np.array(hips[f * 3:f * 3 + 3], dtype=float)
        else:
            hp = np.array(self.nodes[self.idx[BN + 'Hips']].get('translation', [-0.009, 0.022, 0.016]), dtype=float)
        pose['_hips'] = hp
        return pose

    def world_mats(self, pose, hips=None, extra_root=None):
        """按 pose 计算 22 根骨的 world 矩阵（glTF 坐标）。"""
        if hips is None:
            hips = pose.get('_hips')
        mats = {}
        order = []
        # 只需要 22 主骨，但链上可能有非主骨（无）；直接按拓扑
        keys = [BN + bn for bn in MAIN_BONES]
        for k in keys:
            M = np.eye(4)
            for nk in self.chain(k):
                n = self.nodes[nk]
                nm = n.get('name')
                t = list(n.get('translation', [0, 0, 0]))
                r = n.get('rotation', [0, 0, 0, 1])
                if nm in pose:
                    r = pose[nm]
                if nm == BN + 'Hips' and hips is not None:
                    t = list(hips)
                L = np.eye(4)
                L[:3, :3] = quat_to_mat(r)
                L[:3, 3] = t
                M = M @ L
            mats[k] = M
        return mats

    def posed_world(self, name, clip_name, frame):
        pose = self.pose_dict(clip_name, frame)
        mats = self.world_mats(pose)
        return mats[name if name.startswith('mixamorig') else BN + name]

    def rest_space_from_pose(self, bone, clip_name, frame):
        bname = bone if bone.startswith('mixamorig') else BN + bone
        pose = self.pose_dict(clip_name, frame)
        return self.rest_space_from_mats(bname, self.world_mats(pose))

    def rest_space_from_mats(self, bone, mats):
        bname = bone if bone.startswith('mixamorig') else BN + bone
        S = mats[bname] @ np.linalg.inv(self.rest_world(bname))
        return np.linalg.inv(S)

    # ---- 两骨 IK ----
    def _node_rot(self, mats, bname):
        return mats[bname][:3, :3]

    def _parent_rot(self, mats, bname):
        pi = self.parent[self.idx[bname]]
        pn = self.nodes[pi].get('name')
        if pn in mats:
            return mats[pn][:3, :3]
        # 理论上不会走到
        return np.eye(3)

    def set_bone_dir(self, pose, hips, bone, child, dir_world, mats=None):
        """把 bone 的局部旋转换成让其子骨方向指向 dir_world（保持滚转尽量小）。"""
        bname = BN + bone
        cname = BN + child
        if mats is None:
            mats = self.world_mats(pose, hips)
        t_child = np.array(self.nodes[self.idx[cname]].get('translation', [0, 1, 0]), dtype=float)
        d_local = t_child / max(1e-9, np.linalg.norm(t_child))
        R_base_world = self._node_rot(mats, bname)
        cur_dir = R_base_world @ d_local
        q_adj = quat_between(cur_dir, dir_world)
        R_new_world = quat_to_mat(q_adj) @ R_base_world
        P_rot = self._parent_rot(mats, bname)
        R_local = P_rot.T @ R_new_world
        pose[bname] = mat_to_quat(R_local)
        return mat_to_quat(R_local)

    def solve_arm(self, pose, hips, side, target, pole, hand_rot=None):
        """两骨 IK：让 Hand 骨头部落在 target；pole 为肘部朝向提示（世界向量）。"""
        arm = BN + side + 'Arm'
        fore = BN + side + 'ForeArm'
        hand = BN + side + 'Hand'
        mats = self.world_mats(pose, hips)
        root = mats[arm][:3, 3].copy()
        target = np.asarray(target, dtype=float)
        L1 = float(np.linalg.norm(np.array(self.nodes[self.idx[fore]].get('translation', [0, 0.23, 0]))))
        L2 = float(np.linalg.norm(np.array(self.nodes[self.idx[hand]].get('translation', [0, 0.25, 0]))))
        # 若节点 translation 含 x/z 小量，长度按实际距离取
        L1 = float(np.linalg.norm(self.rest_world(fore)[:3, 3] - self.rest_world(arm)[:3, 3]))
        L2 = float(np.linalg.norm(self.rest_world(hand)[:3, 3] - self.rest_world(fore)[:3, 3]))
        d = target - root
        dist = float(np.linalg.norm(d))
        dist = max(abs(L1 - L2) + 1e-4, min(L1 + L2 - 1e-4, dist))
        dirv = d / max(1e-9, np.linalg.norm(d))
        a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist)
        h = math.sqrt(max(0.0, L1 * L1 - a * a))
        pv = np.asarray(pole, dtype=float)
        pv = pv - np.dot(pv, dirv) * dirv
        if np.linalg.norm(pv) < 1e-5:
            pv = np.array([0, -1.0, 0]) - np.dot([0, -1.0, 0], dirv) * dirv
        pv = pv / max(1e-9, np.linalg.norm(pv))
        elbow = root + dirv * a + pv * h
        # 上臂朝肘
        self.set_bone_dir(pose, hips, side + 'Arm', side + 'ForeArm', (elbow - root) / max(1e-9, np.linalg.norm(elbow - root)), mats)
        mats = self.world_mats(pose, hips)
        elbow2 = mats[fore][:3, 3].copy()
        self.set_bone_dir(pose, hips, side + 'ForeArm', side + 'Hand', (target - elbow2) / max(1e-9, np.linalg.norm(target - elbow2)), mats)
        if hand_rot is not None:
            mats = self.world_mats(pose, hips)
            P_rot = self._parent_rot(mats, hand)
            pose[hand] = mat_to_quat(P_rot.T @ hand_rot)
        return self.world_mats(pose, hips)


# --------------------------------------------------------------------------
# 生成自定义 clip（供 B3 烘焙进 GLB）
# --------------------------------------------------------------------------
def sample_pose_frame(fk, base_clip, frame, n_frames):
    """从 base clip 按目标帧数重采样出 pose。"""
    bf, _, _ = fk.clip_frames(base_clip)
    src_f = frame / max(1, n_frames - 1) * (bf - 1)
    i0 = int(math.floor(src_f))
    i1 = min(bf - 1, i0 + 1)
    t = src_f - i0
    p0 = fk.pose_dict(base_clip, i0)
    if i1 == i0:
        return p0
    p1 = fk.pose_dict(base_clip, i1)
    out = {}
    for k in p0:
        if k == '_hips':
            out[k] = p0[k] * (1 - t) + p1[k] * t
        else:
            out[k] = q_slerp(p0[k], p1[k], t)
    return out
