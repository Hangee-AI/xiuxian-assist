#!/usr/bin/env python3
"""Fill H-03 doc placeholders from prompts.json / run-log.json / selection.json."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
prompts = json.loads((HERE / "prompts.json").read_text(encoding="utf-8"))
log = json.loads((HERE / "run-log.json").read_text(encoding="utf-8"))
sel = json.loads((HERE / "selection.json").read_text(encoding="utf-8"))
sel_by = {x["id"]: x for x in sel["items"]}
items = prompts["items"]

# prompt blocks
blocks = []
for it in items:
    e = log["items"].get(it["id"], {})
    s = sel_by.get(it["id"], {})
    status = s.get("status", "candidate")
    blocks.append(
        f"### `{it['id']}` · {it['title_zh']}\n\n"
        f"- **入库**：`{it['out']}`（卡面 `.jpg`：`{it['card_path']}`）；尺寸 `{it['width']}×{it['height']}`；回退：`{it['fallback']}`\n"
        f"- **中文主体（H-01）**：{it['subject_zh']}\n"
        f"- **英文实跑 prompt（{e.get('prompt_tokens', '?')} tok）**：\n\n"
        f"```text\n{it['prompt']}\n```\n\n"
        f"- **Negative**：见 §3 通用负面（16 条共用）；`steps={e.get('steps')}` `CFG={e.get('guidance_scale')}` `scheduler={e.get('scheduler')}` `seed={it['seed']}` `原生 768×432` · **生成 {e.get('elapsed_sec', '?')}s** / 后处理 {e.get('grade_sec', '?')}s\n"
        f"- **状态**：{status}（{s.get('note', '')}）\n"
    )
prompt_table = "\n".join(blocks)

# image table
rows = ["| id | 场景 | 入库 PNG / JPG | 尺寸 | seed | 工具/参数 | 生成耗时(s) | 回退旧图 |",
        "|---|---|---|---|---:|---|---:|---|"]
for it in items:
    e = log["items"].get(it["id"], {})
    rows.append(
        f"| `{it['id']}` | {it['title_zh']} | `{it['out']}` / `{it['card_path']}` | {it['width']}×{it['height']} | "
        f"{it['seed']} | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | {e.get('elapsed_sec', '?')} | `{it['fallback']}` |")
image_table = "\n".join(rows)

# checklist table
admitted = [it for it in items if sel_by.get(it["id"], {}).get("status") == "admitted"]
chrows = ["| id | 无文字 | 无水印 | 尺寸 | 色调/低照度 | 构图/HUD | 清晰度 | 状态 |",
          "|---|---|---|---|---|---|---|---|"]
for it in items:
    cl = sel_by.get(it["id"], {}).get("checklist", {})
    tick = lambda k: "✓" if cl.get(k) is True else "✗"
    chrows.append(f"| `{it['id']}` | {tick('no_text')} | {tick('no_watermark')} | {tick('dimensions_ok')} | "
                  f"{tick('palette_ok')} | {tick('hud_safe_ok')} | {tick('clarity_ok')} | "
                  f"{sel_by.get(it['id'], {}).get('status', 'candidate')} |")
checklist_table = "\n".join(chrows)

n = len(admitted)
counts = {
    "N_TEXT": f"{n}/16 通过（无任何可读字/伪字）",
    "N_WM": f"{n}/16 通过（0 水印/logo/签名/印章）",
    "N_DIM": f"{n}/16 通过（PNG/JPG 尺寸=卡面）",
    "N_PAL": f"{n}/16 通过（低照度 + token 青绿/暗金覆盖）",
    "N_SAFE": f"{n}/16 通过（keyart 左 40% 亮度 < 右 80%）",
    "N_CLEAR": f"{n}/16 通过（目视清晰，无糊团）",
}
total_size = sum((ROOT / it["out"]).stat().st_size + ((ROOT / it["card_path"]).stat().st_size
                  if (ROOT / it["card_path"]).exists() else 0) for it in items) / 1e6
replacements = {
    "{{PROMPT_TABLE}}": prompt_table,
    "{{IMAGE_TABLE}}": image_table,
    "{{CHECKLIST_TABLE}}": checklist_table,
    "{{TOTAL_SIZE}}": f"{total_size:.1f} MB",
    **{f"{{{{{k}}}}}": v for k, v in counts.items()},
}

for rel in ("docs/art/H-03-scenes-refresh.md", "docs/handoff/REPORT_H-03.md"):
    p = ROOT / rel
    txt = p.read_text(encoding="utf-8")
    for k, v in replacements.items():
        txt = txt.replace(k, v)
    st = HERE / "SELFTEST.txt"
    body = st.read_text(encoding="utf-8").strip() if st.exists() else "(待生成：运行 check-h03.py 后回填)"
    if "<!-- SELFTEST_START -->" in txt and "<!-- SELFTEST_END -->" in txt:
        pre = txt.split("<!-- SELFTEST_START -->", 1)[0]
        post = txt.split("<!-- SELFTEST_END -->", 1)[1]
        txt = pre + "<!-- SELFTEST_START -->\n```text\n" + body + "\n```\n<!-- SELFTEST_END -->" + post
    elif "{{SELFTEST}}" in txt:
        txt = txt.replace("{{SELFTEST}}", body)
    p.write_text(txt, encoding="utf-8")
    print("filled", rel)
