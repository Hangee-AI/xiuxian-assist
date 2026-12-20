#!/usr/bin/env python3
"""R-22 v2 · B3 动画烘焙：把 ualanim（主角）与 NPC 二次编排 clips 注入 GLB 的动画轨道。
用法：python3 scripts/r22v2/bake_anims.py [id ...]
- 主角按 hero.js 的 ATTACKS/CAST_* 映射保留原片段，不改动段内节奏。
- NPC 每人 2–4 个动作（idle / look / salute / guide，守塔人与门卫另挂 Sword_*）。
"""
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)

from pose_lib import RigFK  # noqa: E402
import char_poses  # noqa: E402

HEROMASK = os.path.join(ROOT, 'public/assets/models/heromask-lite.glb')
ANIM_JSON = os.path.join(ROOT, 'public/assets/anim/ualanim.json')
CHARDIR = os.path.join(ROOT, 'public/assets/backhill/char')
FPS = 30

CLIP_ORDER = {
    'protagonist': ['idle', 'walk', 'run', 'sprint', 'Sword_Regular_A', 'Sword_Regular_B',
                    'Sword_Regular_C', 'Sword_Heavy_Combo', 'Sword_Regular_Combo', 'Sword_Idle',
                    'Sword_Block', 'Sword_Dash', 'CAST_Q', 'CAST_E', 'CAST_R', 'dodge',
                    'Hit_Chest', 'Hit_Head', 'Hit_Knockback', 'Death01'],
}
DEFAULT_ORDER = ['idle', 'look', 'salute', 'guide',
                 'Sword_Regular_A', 'Sword_Regular_B', 'Sword_Regular_C']


def read_glb(path):
    b = open(path, 'rb').read()
    magic, ver, length = struct.unpack('<III', b[:12])
    assert magic == 0x46546C67
    off = 12
    chunks = []
    while off < length:
        clen, ctype = struct.unpack('<II', b[off:off + 8])
        off += 8
        chunks.append((ctype, b[off:off + clen]))
        off += clen
    js = json.loads(chunks[0][1].decode('utf8'))
    binc = bytearray(chunks[1][1] if len(chunks) > 1 else b'')
    return js, binc


def write_glb(path, js, binc):
    while len(binc) % 4:
        binc.append(0)
    js['buffers'] = [{'byteLength': len(binc)}]
    raw = json.dumps(js, separators=(',', ':'), ensure_ascii=False).encode('utf8')
    while len(raw) % 4:
        raw += b' '
    total = 12 + 8 + len(raw) + 8 + len(binc)
    out = bytearray()
    out += struct.pack('<III', 0x46546C67, 2, total)
    out += struct.pack('<II', len(raw), 0x4E4F534A)
    out += raw
    out += struct.pack('<II', len(binc), 0x004E4942)
    out += binc
    open(path, 'wb').write(out)


def add_accessor(js, binc, arr, ctype, atype, minmax=False, target=None):
    arr = np.ascontiguousarray(arr)
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[ctype]
    nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[atype]
    data = arr.astype(dt).tobytes()
    while len(binc) % 4:
        binc.append(0)
    off = len(binc)
    binc += data
    bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
    if target is not None:
        bv['target'] = target
    js['bufferViews'].append(bv)
    acc = {'bufferView': len(js['bufferViews']) - 1, 'componentType': ctype,
           'count': int(arr.size // nc), 'type': atype}
    if minmax:
        acc['min'] = [float(arr.min())]
        acc['max'] = [float(arr.max())]
    js['accessors'].append(acc)
    return len(js['accessors']) - 1


def bake(cid, fk):
    path = os.path.join(CHARDIR, cid + '.glb')
    js, binc = read_glb(path)
    node_by_name = {n.get('name'): i for i, n in enumerate(js['nodes'])}
    clips = char_poses.build_clips(fk, cid)
    order = CLIP_ORDER.get(cid, DEFAULT_ORDER)
    ordered = [n for n in order if n in clips] + [n for n in clips if n not in order]
    js['animations'] = []
    report = []
    for name in ordered:
        c = clips[name]
        frames = max(2, round(c['dur'] * FPS) + 1)
        times = np.array([i / FPS for i in range(frames)], dtype=np.float32)
        t_acc = add_accessor(js, binc, times, 5126, 'SCALAR', minmax=True)
        samplers = []
        channels = []
        # 旋转轨道
        for bone, arr in c['bones'].items():
            n = frames * 4
            vals = np.array(arr[:n], dtype=np.float32).reshape(frames, 4)
            # 归一化
            ln = np.linalg.norm(vals, axis=1, keepdims=True)
            ln[ln < 1e-9] = 1.0
            vals = vals / ln
            o_acc = add_accessor(js, binc, vals.reshape(-1), 5126, 'VEC4')
            samplers.append({'input': t_acc, 'output': o_acc, 'interpolation': 'LINEAR'})
            ni = node_by_name.get(bone)
            if ni is None:
                print('  ! missing node', bone)
                continue
            channels.append({'sampler': len(samplers) - 1, 'target': {'node': ni, 'path': 'rotation'}})
        # Hips 位移
        if c.get('hips'):
            n = frames * 3
            hv = np.array(c['hips'][:n], dtype=np.float32).reshape(frames, 3)
            o_acc = add_accessor(js, binc, hv.reshape(-1), 5126, 'VEC3')
            samplers.append({'input': t_acc, 'output': o_acc, 'interpolation': 'LINEAR'})
            hnode = node_by_name.get('mixamorig:Hips')
            if hnode is not None:
                channels.append({'sampler': len(samplers) - 1, 'target': {'node': hnode, 'path': 'translation'}})
        js['animations'].append({
            'name': name,
            'samplers': samplers,
            'channels': channels,
        })
        report.append((name, round(c['dur'], 2), frames, len(c['bones'])))
    write_glb(path, js, binc)
    print('BAKED', cid, 'clips', len(ordered), 'bytes', os.path.getsize(path))
    for r in report:
        print('   ', r)


def main():
    ids = sys.argv[1:] or ['protagonist', 'tower-keeper', 'gatekeeper', 'lantern-maiden', 'ember-keeper']
    fk = RigFK(HEROMASK, ANIM_JSON)
    for cid in ids:
        bake(cid, fk)


if __name__ == '__main__':
    main()
