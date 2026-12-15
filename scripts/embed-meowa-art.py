# -*- coding: utf-8 -*-
"""把 Meowa 生成的素材压成 WebP 并写成 window.MEOWA_ART。"""
import base64, io, json, sys
from PIL import Image, ImageEnhance

def main():
    cfg_path, out_path = sys.argv[1], sys.argv[2]
    items = json.load(open(cfg_path, encoding="utf-8"))
    chunks = []
    for it in items:
        im = Image.open(it["src"]).convert("RGBA")
        max_h = it.get("maxH", 720)
        max_w = it.get("maxW", 1280)
        scale = min(1.0, max_h / im.height, max_w / im.width)
        if scale < 1.0:
            im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
        if it.get("darken"):
            im = ImageEnhance.Brightness(im).enhance(float(it["darken"]))
        buf = io.BytesIO()
        im.save(buf, format="WEBP", quality=it.get("quality", 86), method=6)
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        chunks.append((it["key"], b64))
        print(f'{it["key"]}: {im.width}x{im.height}  {len(buf.getvalue())/1024:.0f} KB')
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("/* Meowa 生成素材（WebP data URI），需与 HTML 同目录加载。 */\nwindow.MEOWA_ART = {\n")
        for key, b64 in chunks:
            f.write(f'  {json.dumps(key)}: "data:image/webp;base64,{b64}",\n')
        f.write("};\n")
    print("写入", out_path)

if __name__ == "__main__":
    main()
