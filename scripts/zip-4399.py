#!/usr/bin/env python3
"""把目录打成 zip，条目统一用正斜杠。

Windows 上的 .NET ZipFile 会把目录分隔符写成反斜杠，4399 的 Linux 解包器
可能把 `assets\\pano\\realm.jpg` 当成一个长文件名，结果整包丢图。
这里用 Python 的 zipfile，arcname 明确写成 posix 路径。

用法：python scripts/zip-4399.py <源目录> <目标.zip>
"""
import sys
import zipfile
from pathlib import Path

if len(sys.argv) != 3:
    raise SystemExit("用法：python scripts/zip-4399.py <源目录> <目标.zip>")

src = Path(sys.argv[1]).resolve()
dst = Path(sys.argv[2]).resolve()
if not src.is_dir():
    raise SystemExit(f"目录不存在：{src}")

if dst.exists():
    dst.unlink()

with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for p in sorted(src.rglob("*")):
        if p.is_file():
            z.write(p, p.relative_to(src).as_posix())

print(f"OK {dst.name}: {dst.stat().st_size / 1048576:.1f} MB")
