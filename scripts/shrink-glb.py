"""GLB 瘦身：把内嵌贴图缩到指定尺寸并重编码为 JPEG，几何不动。

用 python scripts/shrink-glb.py <in.glb> <out.glb> [maxSize=1024] [quality=86]
"""
import json
import struct
import sys
import io
from PIL import Image

def read_glb(path):
    with open(path, 'rb') as f:
        magic, version, length = struct.unpack('<III', f.read(12))
        assert magic == 0x46546C67, 'not a glb'
        chunks = []
        while f.tell() < length:
            clen, ctype = struct.unpack('<II', f.read(8))
            data = f.read(clen)
            chunks.append((ctype, data))
    js = json.loads(chunks[0][1].decode('utf-8'))
    bin_data = b''
    for ctype, data in chunks[1:]:
        if ctype == 0x004E4942:
            bin_data = data
    return js, bin_data

def write_glb(js, bin_data, path):
    jsb = json.dumps(js, separators=(',', ':')).encode('utf-8')
    jsb += b' ' * ((4 - len(jsb) % 4) % 4)
    bin_data += b'\0' * ((4 - len(bin_data) % 4) % 4)
    total = 12 + 8 + len(jsb) + 8 + len(bin_data)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(jsb), 0x4E4F534A))
        f.write(jsb)
        f.write(struct.pack('<II', len(bin_data), 0x004E4942))
        f.write(bin_data)

def shrink(inp, outp, max_size=1024, quality=86):
    js, bin_data = read_glb(inp)
    bvs = js.get('bufferViews', [])
    images = js.get('images', [])

    # 1. 抽出所有 bufferView 的原始字节
    chunks = []
    for bv in bvs:
        off = bv.get('byteOffset', 0)
        ln = bv.get('byteLength', 0)
        chunks.append(bytearray(bin_data[off:off + ln]))

    # 2. 图片缩到 max_size
    total_before = sum(len(c) for c in chunks)
    for img in images:
        idx = img.get('bufferView')
        if idx is None:
            continue
        raw = bytes(chunks[idx])
        try:
            im = Image.open(io.BytesIO(raw)).convert('RGB')
        except Exception:
            continue
        w, h = im.size
        if max(w, h) > max_size:
            scale = max_size / max(w, h)
            im = im.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)
        out = io.BytesIO()
        im.save(out, format='JPEG', quality=quality, optimize=True)
        chunks[idx] = bytearray(out.getvalue())
        img['mimeType'] = 'image/jpeg'
        if 'name' in img and img['name'].lower().endswith(('.png', '.jpg', '.jpeg')):
            img['name'] = img['name'].rsplit('.', 1)[0] + '.jpg'

    # 3. 重排 BIN，更新 bufferView 偏移
    new_bin = bytearray()
    for bv, c in zip(bvs, chunks):
        pad = (4 - len(new_bin) % 4) % 4
        if pad:
            new_bin += b'\0' * pad
        bv['byteOffset'] = len(new_bin)
        bv['byteLength'] = len(c)
        new_bin += c
        if 'byteStride' not in bv and bv.get('target') in (34962, 34963):
            pass
    js['buffers'] = [{'byteLength': len(new_bin)}]
    write_glb(js, bytes(new_bin), outp)
    return total_before, len(new_bin)

if __name__ == '__main__':
    inp, outp = sys.argv[1], sys.argv[2]
    ms = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
    q = int(sys.argv[4]) if len(sys.argv) > 4 else 86
    before, after = shrink(inp, outp, ms, q)
    print(f'{outp}: bin {before/1e6:.1f}MB -> {after/1e6:.1f}MB (max{ms},q{q})')
