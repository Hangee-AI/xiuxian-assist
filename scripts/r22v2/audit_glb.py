#!/usr/bin/env python3
"""R-22 v2 · B2/B3 交付核对：解析 GLB 输出面数 / 骨骼 / clips / 贴图尺寸 / 预算判定。"""
import hashlib
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CHARDIR = os.path.join(ROOT, 'public/assets/backhill/char')
HEROMASK = os.path.join(ROOT, 'public/assets/models/heromask-lite.glb')
IDS = ['protagonist', 'tower-keeper', 'gatekeeper', 'lantern-maiden', 'ember-keeper']
BUDGET = {'protagonist': 40000}
NPC_BUDGET = 20000


def read_glb(path):
    b = open(path, 'rb').read()
    off = 12
    chunks = []
    while off < len(b):
        clen, ctype = struct.unpack('<II', b[off:off + 8])
        off += 8
        chunks.append((ctype, b[off:off + clen]))
        off += clen
    return json.loads(chunks[0][1].decode('utf8')), chunks[1][1]


def png_size(data):
    if data[:8] == b'\x89PNG\r\n\x1a\n':
        w, h = struct.unpack('>II', data[16:24])
        return w, h
    if data[:2] == b'\xff\xd8':
        i = 2
        while i < len(data) - 9:
            if data[i] != 0xFF:
                i += 1
                continue
            m = data[i + 1]
            ln = struct.unpack('>H', data[i + 2:i + 4])[0]
            if m in (0xC0, 0xC1, 0xC2):
                h, w = struct.unpack('>HH', data[i + 5:i + 9])
                return w, h
            i += 2 + ln
    return None


def sha256(path):
    h = hashlib.sha256()
    h.update(open(path, 'rb').read())
    return h.hexdigest()


def bone_rest(js, bin_):
    nodes = js['nodes']
    idx = {n.get('name'): i for i, n in enumerate(nodes)}
    parent = {}
    for i, n in enumerate(nodes):
        for c in n.get('children', []):
            parent[c] = i

    def q2m(q):
        x, y, z, w = q
        return np.array([
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
        ])

    out = {}
    for name, i in idx.items():
        if not name or not name.startswith('mixamorig:'):
            continue
        chain = []
        k = i
        while k is not None:
            chain.append(k)
            k = parent.get(k)
        M = np.eye(4)
        for k in reversed(chain):
            n = nodes[k]
            L = np.eye(4)
            L[:3, :3] = q2m(n.get('rotation', [0, 0, 0, 1])) @ np.diag(n.get('scale', [1, 1, 1]))
            L[:3, 3] = n.get('translation', [0, 0, 0])
            M = M @ L
        out[name.replace('mixamorig:', '')] = M
    return out


def audit(cid):
    path = os.path.join(CHARDIR, cid + '.glb')
    js, bn = read_glb(path)
    tris = 0
    verts = 0
    mats = len(js.get('materials', []))
    for m in js.get('meshes', []):
        for p in m['primitives']:
            pos = js['accessors'][p['attributes']['POSITION']]
            verts += pos['count']
            if 'indices' in p:
                tris += js['accessors'][p['indices']]['count'] // 3
            else:
                tris += pos['count'] // 3
    imgs = []
    for im in js.get('images', []):
        bv = js['bufferViews'][im['bufferView']]
        off = bv.get('byteOffset', 0)
        data = bn[off:off + bv['byteLength']]
        sz = png_size(data)
        imgs.append({'name': im.get('name'), 'mime': im.get('mimeType'), 'size': sz})
    skin = js['skins'][0]
    joints = [js['nodes'][j].get('name') for j in skin['joints']]
    clips = [{'name': a.get('name'), 'channels': len(a['channels']),
              'dur': round(max((js['accessors'][s['input']]['max'][0] for s in a['samplers']), default=0), 2)}
             for a in js.get('animations', [])]
    budget = BUDGET.get(cid, NPC_BUDGET)
    rest = bone_rest(js, bn)
    return {
        'id': cid,
        'file': f'public/assets/backhill/char/{cid}.glb',
        'bytes': os.path.getsize(path),
        'sha256': sha256(path),
        'tris': tris,
        'verts': verts,
        'budget_tris': budget,
        'within_budget': tris <= budget,
        'materials': mats,
        'images': imgs,
        'texture_max_side': max((max(i['size']) for i in imgs if i['size']), default=0),
        'joints': len(joints),
        'joint_names': joints,
        'clips': clips,
        'rest_bones': rest,
    }


def main():
    base = audit('protagonist')
    base_rest = base.pop('rest_bones')
    hm_js, hm_bn = read_glb(HEROMASK)
    hm_rest = bone_rest(hm_js, hm_bn)
    out = []
    max_rest_diff = 0.0
    for cid in IDS:
        a = audit(cid)
        rest = a.pop('rest_bones')
        diff = 0.0
        for k in rest:
            if k in hm_rest:
                # 同一 rest pose：比较世界坐标与旋转
                dp = float(np.linalg.norm(rest[k][:3, 3] - hm_rest[k][:3, 3]))
                dq = float(np.abs(rest[k][:3, :3] - hm_rest[k][:3, :3]).max())
                diff = max(diff, dp, dq)
        a['rest_diff_vs_heromask'] = round(diff, 6)
        max_rest_diff = max(max_rest_diff, diff)
        out.append(a)
    res = {
        'skeleton_reference': 'public/assets/models/heromask-lite.glb',
        'main_bones_expected': 22,
        'max_rest_diff_vs_reference': round(max_rest_diff, 6),
        'models': out,
    }
    dest = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs/review/r22v2/B2/models/audit.json')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    json.dump(res, open(dest, 'w'), ensure_ascii=False, indent=2)
    for a in out:
        print(f"{a['id']:16s} tris={a['tris']:5d}/{a['budget_tris']} bytes={a['bytes']} tex={a['texture_max_side']} "
              f"joints={a['joints']} clips={len(a['clips'])} restDiff={a['rest_diff_vs_heromask']}")
    print('max rest diff vs heromask:', round(max_rest_diff, 6))
    print('wrote', dest)


if __name__ == '__main__':
    main()
