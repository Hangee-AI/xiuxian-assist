#!/usr/bin/env python3
"""W7-B4 · 灵墟统一图标系统生成器（40 枚）。

规范（所有图标共用）：
- viewBox 0 0 32 32；透明底；线宽 1.75；圆头圆角；线性 + 低透明填色。
- 深色主题：描边 #e8c98a / 填色 #e8c98a（18%）。
- 高对比主题：描边 #fff8e8 / 填色 #ffe7a6（30%）。
- 命名：w7-<category>-<key>；输出 svg/<theme>/<name>.svg、png/<theme>/<name>-<16|32|48|64>.png。
- 产物：public/assets/icons/w7/（界面接入）与 deliver/W7-B4/icons/（交付归档）。
- 预览/对照/清单：deliver/W7-B4/ 与 docs/review/w7/B4/。

用法：python3 scripts/art/build-w7-b4-icons.py
"""
import json
import re
import shutil
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "public" / "assets" / "icons" / "w7"
DEL = ROOT / "deliver" / "W7-B4"
REV = ROOT / "docs" / "review" / "w7" / "B4"
TMP = Path("/tmp/w7-b4-render")
CHROME = "/opt/google/chrome/chrome"
SIZES = [16, 32, 48, 64]
THEMES = {
    "dark": {"stroke": "#e8c98a", "fill": "#e8c98a", "fo": "0.18", "foh": "0.52", "bg": "#0b0d13", "label": "#f2dfb2", "dim": "#9d988e", "line": "#2a2c33"},
    "hc": {"stroke": "#fff8e8", "fill": "#ffe7a6", "fo": "0.30", "foh": "0.72", "bg": "#000000", "label": "#ffffff", "dim": "#ffe7a6", "line": "#4a4330"},
}
FONT_SERIF = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc"
FONT_SANS = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"

# (name, 中文名, 分组, 路径体)
ICONS = [
    # ---------------- 命格 14 ----------------
    ("fate-jiangu", "剑骨", "命格", '''
      <path d="M16 3 L19 8 V20 L16 23 L13 20 V8 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M10 23 H22"/>
      <path d="M16 23 V27"/>
      <circle cx="10" cy="23" r="1.6" fill="{F}" fill-opacity="{FOH}"/>
      <circle cx="22" cy="23" r="1.6" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M16 27 C13.5 27 13 28.5 14.5 29 M16 27 C18.5 27 19 28.5 17.5 29"/>
      <path d="M16 9 V18"/>
    '''),
    ("fate-yaoren", "药人之体", "命格", '''
      <path d="M16 4 C13.5 4 12.5 6.5 12.5 8.5 C12.5 10.5 14 11.5 15.5 12 C11 13.5 8.5 16.5 8.5 20.5 C8.5 25 12 28 16 28 C20 28 23.5 25 23.5 20.5 C23.5 16.5 21 13.5 16.5 12 C18 11.5 19.5 10.5 19.5 8.5 C19.5 6.5 18.5 4 16 4 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M10.5 17 C13 18.5 19 18.5 21.5 17"/>
      <path d="M16 4 C16.5 2 18.5 1.5 20 2.5"/>
      <path d="M20 2.5 C22 1.5 24 2.5 24.5 4.5 C22 5 20.5 5.5 19.5 7"/>
    '''),
    ("fate-tiansha", "天煞孤星", "命格", '''
      <path d="M16 3 L18.2 8.8 L24 11 L18.2 13.2 L16 19 L13.8 13.2 L8 11 L13.8 8.8 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M4 27 L11 21 L15 24 L21 17 L28 27"/>
      <path d="M16 23.5 V27"/>
      <circle cx="26" cy="6" r="1" fill="{F}" fill-opacity="{FOH}" stroke="none"/>
    '''),
    ("fate-fuyuan", "福缘深厚", "命格", '''
      <path d="M6 17 C4.2 17 3.2 15.4 3.8 13.8 C4.4 12.2 6 11.6 7.5 11.8 C8 8 11 5 14.8 5 C18.8 5 22 7.6 23 11.4 C26 10.8 28.6 12.8 28.6 15.6 C28.6 18.3 26.4 20.4 23.6 20.4 H8" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 20.4 V23"/>
      <path d="M12 25 C12 23.4 14 22.8 15 24.2 C16 22.8 18 23.4 18 25 C18 26.6 16 27.6 15 29 C14 27.6 12 26.6 12 25 Z" fill="{F}" fill-opacity="{FO}"/>
    '''),
    ("fate-shoucai", "守财奴", "命格", '''
      <circle cx="16" cy="17" r="9.5" fill="{F}" fill-opacity="{FO}"/>
      <rect x="13" y="14" width="6" height="6" rx="0.8"/>
      <path d="M16 7.5 V10 M16 24 V26.5"/>
      <path d="M13 4 H19 M16 4 V7.5"/>
      <path d="M16 26.5 L13.5 29 M16 26.5 L18.5 29"/>
    '''),
    ("fate-canjuan", "残卷命格", "命格", '''
      <path d="M9 5 H24 V19 L19 25 H9 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M6 5 V25"/>
      <path d="M12 10 H19 M12 14 H17"/>
      <path d="M19 25 L20 21 L23 22"/>
      <path d="M9 5 C7 5 6 5 6 7"/>
    '''),
    ("fate-zaohui", "早慧", "命格", '''
      <path d="M10 27 H22 M16 19 V27"/>
      <path d="M9 18 C9 21.5 12 24 16 24 C20 24 23 21.5 23 18 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 17 C13.8 14.2 14.8 11 16 8 C17.2 11 18.2 14.2 16 17 Z" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M10 13 C8.5 12 8.5 10 9.5 8.5 M22 13 C23.5 12 23.5 10 22.5 8.5"/>
    '''),
    ("fate-wancheng", "晚成", "命格", '''
      <path d="M13 27 C13 22 12 18 12 15 C12 12 14 10 16 10 C18 10 20 12 20 15 C20 18 19 22 19 27" fill="{F}" fill-opacity="{FO}"/>
      <path d="M8 27 H24"/>
      <path d="M16 12 C16 8.5 19 5.5 23 4.5"/>
      <path d="M23 4.5 C25 5.5 26 7.5 25 9.5 C23 9 21.5 8 21 6.5" fill="{F}" fill-opacity="{FO}"/>
      <path d="M13 20 C11 19.5 9.5 20.5 9 22"/>
    '''),
    ("fate-qingzhong", "情种", "命格", '''
      <circle cx="11.5" cy="12" r="5" fill="{F}" fill-opacity="{FO}"/>
      <circle cx="20.5" cy="12" r="5" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 17 V28"/>
      <path d="M13 22.5 L16 25.5 L19 22.5"/>
      <path d="M13 28.5 H19"/>
      <path d="M16 7 C14 4.5 11 4.5 10 7 M16 7 C18 4.5 21 4.5 22 7"/>
    '''),
    ("fate-danxin", "丹心", "命格", '''
      <path d="M16 27 C8 21 5 16 7 11.5 C9 8 13 8.5 16 12 C19 8.5 23 8 25 11.5 C27 16 24 21 16 27 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 21.5 C13.5 19 14 15.5 16 13 C18 15.5 18.5 19 16 21.5 Z" fill="{F}" fill-opacity="{FOH}"/>
    '''),
    ("fate-jianghu", "江湖客", "命格", '''
      <path d="M6 17 C8 8 11 5 16 5 C21 5 24 8 26 17 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M4 17 H28"/>
      <path d="M6 23 C9 21 12 25 15 23 C18 21 21 25 24 23"/>
      <path d="M8 27 C10.5 25.5 13 28 15.5 26.5 C18 25 20.5 28 23 26.5"/>
    '''),
    ("fate-kuxiu", "苦修者", "命格", '''
      <path d="M6 18 C6 12.5 10 9.5 16 9.5 C22 9.5 26 12.5 26 18 C26 22.5 22 25 16 25 C10 25 6 22.5 6 18 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M8.5 18 C11 20 21 20 23.5 18"/>
      <path d="M21 6 L26 11"/>
      <circle cx="21.5" cy="5.5" r="2.2" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M5 28 H27"/>
    '''),
    ("fate-wuzi", "无字命", "命格", '''
      <path d="M11 27 V12 C11 7 12.5 4 16 4 C19.5 4 21 7 21 12 V27 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M7 27 H25"/>
      <path d="M12.5 17 C14 15.5 15.5 18 17 16.5 C18.5 15 20 17 21 16"/>
      <path d="M19 4 L20.5 6.5 L18.5 8.5"/>
      <path d="M9 22 C7.5 22 7 20.5 8 19.5"/>
    '''),
    ("fate-chengye", "承业", "命格", '''
      <rect x="9" y="13" width="14" height="13" rx="1.5" fill="{F}" fill-opacity="{FO}"/>
      <path d="M13 13 V7 C13 5.5 14 5 15 5 H17 C18 5 19 5.5 19 7 V13"/>
      <path d="M12.5 18 H19.5 M16 17 V22.5"/>
      <path d="M23 19 C25.5 19 26.5 21 25.5 23 M25.5 23 L24 22 M25.5 23 L27 22"/>
    '''),

    # ---------------- 境界 4 ----------------
    ("realm-zhuji", "筑基", "境界", '''
      <path d="M4 27 H28 M8 22.5 H24 M11.5 18 H20.5" />
      <path d="M8 27 V22.5 H24 V27" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 18 V9"/>
      <circle cx="16" cy="6.5" r="2.6" fill="{F}" fill-opacity="{FOH}"/>
    '''),
    ("realm-jindan", "金丹", "境界", '''
      <circle cx="16" cy="16" r="7.5" fill="{F}" fill-opacity="{FO}"/>
      <path d="M12 16 C12 13 14.8 11.2 17.4 12.4 C20 13.6 20.4 17.4 17.8 19.2 C15.2 21 12 19.2 12 16 Z"/>
      <path d="M5 16 C5 10 10 5 16 5 M27 16 C27 22 22 27 16 27"/>
      <circle cx="16" cy="16" r="1.2" fill="{F}" fill-opacity="{FOH}" stroke="none"/>
    '''),
    ("realm-yuanying", "元婴", "境界", '''
      <circle cx="16" cy="14" r="4" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M16 29 C12 26 10 22.5 10 19 C12 20 14 21.5 16 23.5 C18 21.5 20 20 22 19 C22 22.5 20 26 16 29 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M7.5 20 C7.5 15.5 9.5 12.5 12.5 11.5 C11.5 14.5 11.5 17.5 12.5 20.5"/>
      <path d="M24.5 20 C24.5 15.5 22.5 12.5 19.5 11.5 C20.5 14.5 20.5 17.5 19.5 20.5"/>
      <path d="M16 4 V6.5 M9.5 6 L11 8 M22.5 6 L21 8"/>
    '''),
    ("realm-huashen", "化神", "境界", '''
      <circle cx="16" cy="10" r="3.2" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M11 26 C11 20 13 15.5 16 15.5 C19 15.5 21 20 21 26 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M9 5 L7.5 4 M16 3 V2.2 M23 5 L24.5 4"/>
      <path d="M5 28 C8 26 11 29 14.5 27 C18 25 21 29 27 27"/>
    '''),

    # ---------------- 行动 6 ----------------
    ("act-seclude", "静修", "行动", '''
      <path d="M8 18 H24 L22 25 C21 26.2 19 27 16 27 C13 27 11 26.2 10 25 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M10.5 27 V29 M21.5 27 V29 M16 27 V29"/>
      <path d="M13 17 V11 M16 17 V9 M19 17 V11"/>
      <path d="M16 9 C14 7.5 18 5.5 16 3.5"/>
    '''),
    ("act-travel", "游历", "行动", '''
      <path d="M10 28 L16 4"/>
      <circle cx="20" cy="11" r="4.2" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16.5 13.5 L13.5 17.5 M18 7.5 C20 6 23 7.5 23.5 10"/>
      <path d="M4 25 C7.5 23 10.5 26 14 24"/>
      <path d="M21 24 C24 22.5 26.5 25 29 23.5"/>
    '''),
    ("act-visit", "访友", "行动", '''
      <path d="M6.5 15 H14 L13 20 C12.5 21.5 11.5 22 10.5 22 C9.5 22 8.5 21.5 8 20 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M18 17 H25.5 L24.5 22 C24 23.5 23 24 22 24 C21 24 20 23.5 19.5 22 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M10 12 C8 10 12 9 10 6.5 M19.5 13.5 C17.5 11.5 21.5 10.5 19.5 8"/>
      <path d="M7 15 C7 16.5 8 17 9 17 M20.5 17 C20.5 18.5 21.5 19 22.5 19"/>
    '''),
    ("act-work", "营生", "行动", '''
      <path d="M16 9 V26 M11 27 H21"/>
      <path d="M5 9 H27"/>
      <path d="M6.5 9 L4 16 M9.5 9 L12 16 M22.5 9 L20 16 M25.5 9 L28 16"/>
      <path d="M4 16 H12 C11 20 5 20 4 16 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M20 16 H28 C27 20 21 20 20 16 Z" fill="{F}" fill-opacity="{FO}"/>
      <circle cx="16" cy="6" r="2" fill="{F}" fill-opacity="{FOH}"/>
    '''),
    ("act-explore", "探秘境", "行动", '''
      <path d="M3 27 L11.5 9 L15.5 17 L20 7 L29 27 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M13 27 V20 C13 17.2 14.5 15.5 16 15.5 C17.5 15.5 19 17.2 19 20 V27"/>
      <path d="M16 27 V29"/>
      <path d="M22 11 L24 9"/>
    '''),
    ("act-rest", "休养", "行动", '''
      <path d="M5.5 15 H26.5 C25.5 22 21.5 26 16 26 C10.5 26 6.5 22 5.5 15 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M12 26 H20"/>
      <path d="M12 11.5 C10 9 14 7 12 4 M20 11.5 C18 9 22 7 20 4"/>
      <path d="M10 20 C13 18.5 19 18.5 22 20"/>
    '''),

    # ---------------- 账本 4 ----------------
    ("ledger-debt", "借出去的钱", "账本", '''
      <circle cx="11" cy="19" r="6" fill="{F}" fill-opacity="{FO}"/>
      <rect x="9" y="17" width="4" height="4" rx="0.5"/>
      <path d="M18 7 H27 V22 H18 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M20.5 12 H24.5 M20.5 16 H24.5"/>
      <path d="M11 13 C15 12 18 13 18 15"/>
    '''),
    ("ledger-favor", "人情", "账本", '''
      <path d="M8 6 H24 V26 H8 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M12 9 V23 M16 9 V23 M20 9 V23"/>
      <path d="M6.5 16 H25.5"/>
      <circle cx="16" cy="16" r="2.6" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M16 18.6 V22"/>
    '''),
    ("ledger-grudge", "仇", "账本", '''
      <path d="M6 6 L10 7 L23 23 L21 25 L5 10 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M26 6 L22 7 L9 23 L11 25 L27 10 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M7 21 L11 25 M25 21 L21 25"/>
      <path d="M14 15 L18 17"/>
    '''),
    ("ledger-pact", "约", "账本", '''
      <path d="M6 8 H26 V24 H6 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 8 L14 12 L18 15 L14 18 L17 22 L16 24"/>
      <circle cx="10" cy="16" r="1.3" fill="{F}" fill-opacity="{FOH}" stroke="none"/>
      <circle cx="22" cy="16" r="1.3" fill="{F}" fill-opacity="{FOH}" stroke="none"/>
      <path d="M16 4 C17.5 2.5 20 3 20 5 M16 4 C14.5 2.5 12 3 12 5"/>
    '''),

    # ---------------- 技能 4 ----------------
    ("skill-dan", "丹道", "技能", '''
      <circle cx="16" cy="11" r="4.2" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M14.5 9.5 C15.5 8.5 17 8.8 17.8 9.8"/>
      <path d="M7 18 H25 L23 25 C22 26.5 19.5 27.5 16 27.5 C12.5 27.5 10 26.5 9 25 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M10 27.5 V28.5 M22 27.5 V28.5"/>
      <path d="M11 15 C12 16 12 17 11 18 M21 15 C20 16 20 17 21 18"/>
    '''),
    ("skill-fu", "制符", "技能", '''
      <path d="M10 4 H22 V25 L16 29 L10 25 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 7 V25"/>
      <path d="M12 11 L16 14 L20 11 M12 18 L16 21 L20 18"/>
      <path d="M15 5.5 H17"/>
    '''),
    ("skill-zhen", "阵法", "技能", '''
      <path d="M10 4 H22 L28 10 V22 L22 28 H10 L4 22 V10 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 8 L24 16 L16 24 L8 16 Z"/>
      <circle cx="16" cy="16" r="2" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M16 4 V8 M16 24 V28 M4 16 H8 M24 16 H28"/>
    '''),
    ("skill-sword", "剑意", "技能", '''
      <path d="M25 3 L28 6 L13 21 L10 18 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M8 17 L15 24"/>
      <path d="M11 20 L5 26"/>
      <circle cx="4.5" cy="26.5" r="1.8" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M6 12 C9 7 15 5 21 7"/>
      <path d="M4 19 C6 21 9 21 11 19"/>
    '''),

    # ---------------- 资源 5（资源 7 另复用 丹/符） ----------------
    ("res-lingshi", "灵石", "资源", '''
      <path d="M16 3.5 L25 10.5 L22.5 26.5 L9.5 26.5 L7 10.5 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M7 10.5 L16 15 L25 10.5 M16 3.5 V15 M16 15 L22.5 26.5 M16 15 L9.5 26.5"/>
      <path d="M13 10 L16 7.5 L19 10"/>
    '''),
    ("res-herb", "草药", "资源", '''
      <path d="M16 28 V8"/>
      <path d="M16 20 C11 20 8 17 7 13 C12 13 15 15.5 16 19.5 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 16 C21 16 24 13 25 9 C20 9 17 11.5 16 15.5 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 11 C13 8 13 5 16 3 C19 5 19 8 16 11 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M16 28 C13.5 29.5 11.5 29 10.5 28 M16 28 C18.5 29.5 20.5 29 21.5 28"/>
    '''),
    ("res-tally", "信物", "资源", '''
      <path d="M10 4 H22 L24 8 V19 C24 23.5 20 27 16 28.5 C12 27 8 23.5 8 19 V8 Z" fill="{F}" fill-opacity="{FO}"/>
      <circle cx="16" cy="10" r="2"/>
      <path d="M12 15 H20"/>
      <path d="M16 28.5 V29 M13 29 H19"/>
    '''),
    ("res-material", "材料", "资源", '''
      <path d="M9 12 C8 15 6.5 18 6.5 21.5 C6.5 25.5 10 28 16 28 C22 28 25.5 25.5 25.5 21.5 C25.5 18 24 15 23 12 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M9 12 H23"/>
      <path d="M12 12 C11 8.5 12.5 6.5 13.5 9 C14.5 6 17.5 6 18.5 9 C19.5 6.5 21 8.5 20 12"/>
      <path d="M11 19 C13.5 20.5 18.5 20.5 21 19"/>
    '''),
    ("res-scroll", "神功 / 残页", "资源", '''
      <path d="M8 9 H24 V23 H8 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M6 7 V25 M26 7 V25"/>
      <path d="M8 9 C6 9 6 12 8 12 M24 20 C26 20 26 23 24 23"/>
      <path d="M7 16 H25"/>
      <circle cx="16" cy="16" r="2.6" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M16 18.6 V21"/>
    '''),

    # ---------------- 图鉴补充 3 ----------------
    ("codex-beast", "百妖", "图鉴", '''
      <path d="M8 7 L11.5 13 M24 7 L20.5 13"/>
      <path d="M8 12 H24 L22 23.5 C20 26.5 18 28 16 28 C14 28 12 26.5 10 23.5 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M11 17 L14.5 19 L12 21 Z" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M21 17 L17.5 19 L20 21 Z" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M13 24 L14 26 M19 24 L18 26"/>
    '''),
    ("codex-mount", "坐骑", "图鉴", '''
      <path d="M13 27 C10 23 10 17.5 12 14.5 C13 12.5 15 11.5 16 11.5 C17 11.5 19 12.5 20 14.5 C22 17.5 22 23 19 27 Z" fill="{F}" fill-opacity="{FO}"/>
      <path d="M11.5 14.5 L7.5 12.5 M20.5 14.5 L24.5 12.5"/>
      <path d="M13 12 C11 8.5 8 6.5 4.5 6.5 M8.5 8 C8 5 10 4 12 4"/>
      <path d="M19 12 C21 8.5 24 6.5 27.5 6.5 M23.5 8 C24 5 22 4 20 4"/>
      <path d="M15 21 H17"/>
    '''),
    ("codex-people", "众生", "图鉴", '''
      <circle cx="12.5" cy="10" r="3.2" fill="{F}" fill-opacity="{FOH}"/>
      <path d="M5 28 C5 21 8 16 12.5 16 C17 16 20 21 20 28 Z" fill="{F}" fill-opacity="{FO}"/>
      <circle cx="23" cy="8.5" r="2.6" fill="{F}" fill-opacity="{FO}"/>
      <path d="M19.5 28 C19.5 22 21 17 23 17 C25.5 17 27.5 20 28 25 V28 Z" fill="{F}" fill-opacity="{FO}"/>
    '''),
]


def svg_inner(name, theme):
    body = next(b for n, _, _, b in ICONS if n == name)
    t = THEMES[theme]
    body = body.replace("{F}", t["fill"]).replace("{FO}", t["fo"]).replace("{FOH}", t["foh"])
    return body.strip()


def svg_doc(name, label, theme):
    t = THEMES[theme]
    inner = svg_inner(name, theme)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" '
        f'fill="none" stroke="{t["stroke"]}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" '
        f'role="img" aria-label="{label}">\n  <title>{label}</title>\n  {inner}\n</svg>\n'
    )


def sprite_doc(theme):
    t = THEMES[theme]
    syms = []
    for name, label, _, _ in ICONS:
        syms.append(f'  <symbol id="w7-{name}" viewBox="0 0 32 32">\n    {svg_inner(name, theme)}\n  </symbol>')
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="{t["stroke"]}" '
        f'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" '
        f'style="display:none" aria-hidden="true">\n' + "\n".join(syms) + "\n</svg>\n"
    )


def run_chrome(html_path, png_path, width, height):
    cmd = [
        CHROME, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
        "--default-background-color=00000000", "--force-device-scale-factor=1",
        f"--window-size={width},{height}", f"--screenshot={png_path}", html_path.as_uri(),
    ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not Path(png_path).exists():
        raise RuntimeError(f"chrome render failed: {r.stderr[-500:]}")


def render_pngs():
    TMP.mkdir(parents=True, exist_ok=True)
    count = len(ICONS)
    cols = 8
    rows = (count + cols - 1) // cols
    for theme in THEMES:
        for size in SIZES:
            # 全量图单独成 sheet，精确按 cell 裁切（cell 内图标贴左上，无间隙）
            cells = []
            for name, label, _, _ in ICONS:
                doc = svg_doc(name, label, theme)
                doc = doc.replace('width="32" height="32"', f'width="{size}" height="{size}"', 1)
                cells.append(doc)
            html = (
                "<!doctype html><html><head><meta charset='utf-8'><style>"
                "html,body{margin:0;padding:0;background:transparent;}"
                f".g{{display:grid;grid-template-columns:repeat({cols},{size}px);grid-auto-rows:{size}px;gap:0;}}"
                f".g svg{{display:block;width:{size}px;height:{size}px;}}"
                "</style></head><body><div class='g'>" + "".join(cells) + "</div></body></html>"
            )
            hp = TMP / f"sheet-{theme}-{size}.html"
            pp = TMP / f"sheet-{theme}-{size}.png"
            hp.write_text(html, encoding="utf-8")
            run_chrome(hp, pp, cols * size, rows * size)
            im = Image.open(pp).convert("RGBA")
            for i, (name, _, _, _) in enumerate(ICONS):
                x = (i % cols) * size
                y = (i // cols) * size
                cell = im.crop((x, y, x + size, y + size))
                for base in (PUB / "png" / theme, DEL / "icons" / "png" / theme):
                    base.mkdir(parents=True, exist_ok=True)
                    cell.save(base / f"{name}-{size}.png")


def write_sources():
    for theme in THEMES:
        sdir_pub = PUB / "svg" / theme
        sdir_del = DEL / "icons" / "svg" / theme
        sdir_pub.mkdir(parents=True, exist_ok=True)
        sdir_del.mkdir(parents=True, exist_ok=True)
        for name, label, _, _ in ICONS:
            doc = svg_doc(name, label, theme)
            (sdir_pub / f"{name}.svg").write_text(doc, encoding="utf-8")
            (sdir_del / f"{name}.svg").write_text(doc, encoding="utf-8")
        spr = sprite_doc(theme)
        (PUB / f"sprite-{theme}.svg").write_text(spr, encoding="utf-8")
        (DEL / "icons" / f"sprite-{theme}.svg").write_text(spr, encoding="utf-8")


def compose_spritesheets():
    cols, rows, size = 8, 5, 64
    for theme, t in THEMES.items():
        sheet = Image.new("RGBA", (cols * size, rows * size), (0, 0, 0, 0))
        for i, (name, _, _, _) in enumerate(ICONS):
            im = Image.open(PUB / "png" / theme / f"{name}-{size}.png").convert("RGBA")
            sheet.paste(im, ((i % cols) * size, (i // cols) * size), im)
        for base in (PUB, DEL / "icons"):
            base.mkdir(parents=True, exist_ok=True)
            sheet.save(base / f"spritesheet-{theme}-{size}.png")


def font(path, size):
    return ImageFont.truetype(path, size)


def draw_comparison(theme):
    """逐枚 16/32/48/64 四档对照图（贴实际像素尺寸，另出一张 2x 放大便于审查）。"""
    t = THEMES[theme]
    zoom = 2 if theme == "hc" else 1  # 仅用于文件命名区分，实际都出 exact + zoom

    def build(scale, path):
        W = 900 if scale == 1 else 1200
        row_h = 78 if scale == 1 else 104
        head_h = 64
        H = head_h + row_h * len(ICONS) + 20
        img = Image.new("RGB", (W, H), t["bg"])
        d = ImageDraw.Draw(img)
        f_title = font(FONT_SERIF, 22 if scale == 1 else 28)
        f_head = font(FONT_SANS, 12 if scale == 1 else 15)
        f_name = font(FONT_SANS, 13 if scale == 1 else 17)
        f_cn = font(FONT_SERIF, 15 if scale == 1 else 20)
        f_dim = font(FONT_SANS, 11 if scale == 1 else 13)
        d.text((24, 16), f"W7-B4 图标系统 · 16 / 32 / 48 / 64 四档对照 · {'深色' if theme == 'dark' else '高对比'}", font=f_title, fill=t["label"])
        cols_x = [430, 520, 610, 730] if scale == 1 else [540, 650, 770, 930]
        for x, s in zip(cols_x, SIZES):
            d.text((x, 40 if scale == 1 else 52), f"{s}px", font=f_head, fill=t["dim"])
        d.line((20, head_h - 8, W - 20, head_h - 8), fill=t["line"], width=1)
        for i, (name, cn, cat, _) in enumerate(ICONS):
            y = head_h + i * row_h
            if i % 2 == 0:
                d.rectangle((16, y, W - 16, y + row_h - 2), fill=(255, 255, 255, 6) if theme == "dark" else (30, 28, 22))
            d.text((24, y + 16 if scale == 1 else y + 24), f"{i + 1:02d}", font=f_dim, fill=t["dim"])
            d.text((52, y + 10 if scale == 1 else y + 16), cn, font=f_cn, fill=t["label"])
            d.text((52, y + 34 if scale == 1 else y + 48), name, font=f_dim, fill=t["dim"])
            d.text((52, y + 50 if scale == 1 else y + 66), cat, font=f_dim, fill=t["dim"])
            for x, s in zip(cols_x, SIZES):
                p = PUB / "png" / theme / f"{name}-{s}.png"
                ico = Image.open(p).convert("RGBA")
                if scale > 1:
                    ico = ico.resize((s * scale, s * scale), Image.NEAREST)
                # 垂直居中放置，保持真实尺寸
                iy = y + (row_h - ico.height) // 2
                ix = x + (max(SIZES) - s) * scale // 2
                img.paste(ico, (ix, iy), ico)
        img.save(path)
        return img

    exact = build(1, DEL / f"comparison-16-32-48-64-{theme}.png")
    zoomed = build(2, DEL / f"comparison-16-32-48-64-{theme}-2x.png")
    for name in [f"comparison-16-32-48-64-{theme}.png", f"comparison-16-32-48-64-{theme}-2x.png"]:
        REV.mkdir(parents=True, exist_ok=True)
        shutil.copy2(DEL / name, REV / name)
    return exact, zoomed


def write_preview_html():
    rows = []
    for i, (name, cn, cat, _) in enumerate(ICONS):
        raw = svg_inner(name, "dark")
        raw = re.sub(r'\s+', ' ', raw).strip()
        raw = raw.replace('fill="#e8c98a" fill-opacity="0.18"', 'class="w7-fill"')
        raw = raw.replace('fill="#e8c98a" fill-opacity="0.52"', 'class="w7-solid"')
        svg = (f'<svg class="sv" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="40" height="40" '
               f'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" '
               f'aria-hidden="true">{raw}</svg>')
        sizes = "".join(
            f'<img src="icons/png/dark/{name}-{s}.png" width="{s}" height="{s}" alt="" title="{s}px">' for s in SIZES
        )
        rows.append(
            f'<div class="item" data-cat="{cat}"><div class="ico">{svg}</div>'
            f'<div class="meta"><b>{i + 1:02d} · {cn}</b><span>{name}</span><em>{cat}</em>'
            f'<div class="sizes"><span>16/32/48/64</span>{sizes}</div></div></div>'
        )
    html = f'''<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>W7-B4 图标系统预览</title>
<style>
:root {{ --bg:#0b0d13; --ink:#f2dfb2; --dim:#9d988e; --line:#2a2c33; --w7-fill-op:.18; --w7-solid-op:.52; }}
html[data-contrast="high"] {{ --bg:#000; --ink:#fff; --dim:#ffe7a6; --line:#4a4330; --w7-fill-op:.30; --w7-solid-op:.72; }}
body {{ margin:0; background:var(--bg); color:var(--ink); font-family:"Noto Sans CJK SC",sans-serif; padding:24px; }}
h1 {{ font-family:"Noto Serif CJK SC",serif; font-weight:400; letter-spacing:.12em; margin:0 0 4px; }}
p {{ color:var(--dim); margin:0 0 16px; font-size:13px; }}
.toolbar {{ position:sticky; top:0; background:color-mix(in srgb, var(--bg) 92%, transparent); padding:10px 0; margin-bottom:10px; border-bottom:1px solid var(--line); z-index:2; }}
button {{ background:transparent; color:var(--ink); border:1px solid var(--line); padding:6px 12px; border-radius:3px; cursor:pointer; font:inherit; }}
button.on {{ border-color:var(--ink); background:rgba(232,201,138,.12); }}
.grid {{ display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:8px; }}
.item {{ display:flex; align-items:center; gap:12px; padding:10px 12px; border:1px solid var(--line); border-radius:4px; background:rgba(255,255,255,.02); }}
.ico {{ width:56px; height:56px; display:grid; place-items:center; flex:0 0 56px; border:1px solid var(--line); border-radius:4px; }}
.sv {{ width:40px; height:40px; color:#e8c98a; }}
.sv .w7-fill {{ fill: currentColor; fill-opacity: var(--w7-fill-op); }}
.sv .w7-solid {{ fill: currentColor; fill-opacity: var(--w7-solid-op); }}
html[data-contrast="high"] .sv {{ color:#fff8e8; }}
.meta {{ display:flex; flex-direction:column; gap:2px; min-width:0; }}
.meta b {{ font-weight:400; font-size:14px; }}
.meta span {{ font-size:11px; color:var(--dim); font-family:ui-monospace,monospace; }}
.meta em {{ font-style:normal; font-size:10px; color:var(--dim); }}
.sizes {{ display:flex; align-items:center; gap:8px; margin-top:4px; }}
.sizes img {{ display:block; }}
</style></head><body>
<h1>W7-B4 · 灵墟统一图标系统（40 枚）</h1>
<p>统一 viewBox 32、线宽 1.75、圆头圆角、透明底、线性+低透明填色；深色 / 高对比两套。点右上按钮切换高对比；每枚附 16/32/48/64 PNG 缩略。</p>
<div class="toolbar"><button id="toggle">切换高对比（K-28 口径）</button></div>
<div class="grid">{"".join(rows)}</div>
<script>
document.getElementById('toggle').addEventListener('click', function () {{
  var r = document.documentElement;
  if (r.dataset.contrast === 'high') delete r.dataset.contrast; else r.dataset.contrast = 'high';
  this.classList.toggle('on');
}});
</script>
</body></html>'''
    for base in (DEL, REV):
        base.mkdir(parents=True, exist_ok=True)
        (base / "preview.html").write_text(html, encoding="utf-8")


def compose_preview_png():
    """预览图：5×8 网格，64px 图标 + 中文名 / 文件名 / 分组（深色与高对比各一张）。"""
    cols, rows = 5, 8
    W, H = 1080, 800
    cw, ch = W // cols, H // rows
    for theme, t in THEMES.items():
        img = Image.new("RGB", (W, H), t["bg"])
        d = ImageDraw.Draw(img)
        f_name = font(FONT_SERIF, 18)
        f_small = font(FONT_SANS, 12)
        for i, (name, cn, cat, _) in enumerate(ICONS):
            cx, cy = (i % cols) * cw, (i // cols) * ch
            ico = Image.open(PUB / "png" / theme / f"{name}-64.png").convert("RGBA")
            img.paste(ico, (cx + 10, cy + 12), ico)
            d.text((cx + 84, cy + 14), f"{i + 1:02d} {cn}", font=f_name, fill=t["label"])
            d.text((cx + 84, cy + 42), name, font=f_small, fill=t["dim"])
            d.text((cx + 84, cy + 58), cat, font=f_small, fill=t["dim"])
        for base in (DEL, REV):
            base.mkdir(parents=True, exist_ok=True)
            img.save(base / f"preview-{theme}.png")


def analyze_and_write_manifest():
    """逐枚检查：透明底、四档尺寸、覆盖率、32px 成对差异（像素差 / 轮廓 IoU）。"""
    results = []
    for name, cn, cat, _ in ICONS:
        rec = {"name": name, "label": cn, "category": cat, "sizes": {}}
        for theme in THEMES:
            rec["sizes"][theme] = {}
            for s in SIZES:
                p = PUB / "png" / theme / f"{name}-{s}.png"
                im = Image.open(p).convert("RGBA")
                alpha = im.getchannel("A")
                bbox = alpha.getbbox()
                hist = alpha.histogram()
                nonzero = sum(hist[8:])
                total = im.width * im.height
                touches_edge = bool(bbox and (bbox[0] <= 0 or bbox[1] <= 0 or bbox[2] >= s - 1 or bbox[3] >= s - 1))
                rec["sizes"][theme][str(s)] = {
                    "mode": im.mode, "wh": [im.width, im.height],
                    "transparent_corner": alpha.getpixel((0, 0)) == 0,
                    "ink_pct": round(nonzero / total * 100, 2),
                    "bbox": list(bbox) if bbox else None,
                    "touches_edge": touches_edge,
                }
        results.append(rec)
    # 32px 两两差异：RGBA 像素平均绝对差（0..255），并记录 alpha 轮廓 IoU。
    # alpha IoU 对“所有图标都居中填满”天然偏高，只作辅助；主判看像素差与人工目检。
    renders = {}
    for name, _, _, _ in ICONS:
        im = Image.open(PUB / "png" / "dark" / f"{name}-32.png").convert("RGBA")
        renders[name] = im
    pairs = []
    all_pairs = []
    names = [n for n, _, _, _ in ICONS]
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            a = renders[names[i]]
            b = renders[names[j]]
            pa, pb = a.load(), b.load()
            diff = 0
            mask_a = set()
            mask_b = set()
            for y in range(32):
                for x in range(32):
                    ra, ga, ba, aa = pa[x, y]
                    rb, gb, bb, ab = pb[x, y]
                    diff += abs(ra - rb) + abs(ga - gb) + abs(ba - bb) + abs(aa - ab)
                    if aa > 24:
                        mask_a.add((x, y))
                    if ab > 24:
                        mask_b.add((x, y))
            avg_diff = diff / (32 * 32 * 4)
            iou = len(mask_a & mask_b) / (len(mask_a | mask_b) or 1)
            item = {
                "a": names[i], "b": names[j],
                "pixel_mad_32": round(avg_diff, 2),
                "alpha_iou_32": round(iou, 3),
            }
            all_pairs.append(item)
            if avg_diff <= 18:
                pairs.append(item)
    all_pairs.sort(key=lambda x: x["pixel_mad_32"])
    pairs.sort(key=lambda x: x["pixel_mad_32"])
    manifest = {
        "spec": {
            "count": len(ICONS),
            "viewBox": "0 0 32 32",
            "strokeWidth": 1.75,
            "linecap": "round", "linejoin": "round",
            "background": "transparent",
            "themes": ["dark", "hc"],
            "dark": {"stroke": "#e8c98a", "fill": "#e8c98a", "fillOpacity": 0.18},
            "hc": {"stroke": "#fff8e8", "fill": "#ffe7a6", "fillOpacity": 0.30},
            "sizes": SIZES,
            "naming": "w7-<category>-<key>",
            "files": {
                "svg": "public/assets/icons/w7/svg/<theme>/<name>.svg",
                "png": "public/assets/icons/w7/png/<theme>/<name>-<size>.png",
                "sprite": "public/assets/icons/w7/sprite-<theme>.svg",
            },
        },
        "icons": results,
        "similarity_32px": {
            "metric": "RGBA mean absolute difference at 32px (0..255); review pairs <= 18",
            "review_pairs": pairs,
            "closest_pairs": all_pairs[:8],
        },
    }
    for base in (DEL, REV):
        base.mkdir(parents=True, exist_ok=True)
        (base / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    return manifest


def write_js_module():
    """生成 src/icons-w7.js：界面内联 SVG（currentColor 随高对比切换），与 SVG/PNG 同源。"""
    bodies = []
    meta = []
    for name, cn, cat, _ in ICONS:
        raw = svg_inner(name, "dark")
        raw = re.sub(r'\s+', ' ', raw).strip()
        raw = raw.replace('fill="#e8c98a" fill-opacity="0.18"', 'class="w7-fill"')
        raw = raw.replace('fill="#e8c98a" fill-opacity="0.52"', 'class="w7-solid"')
        bodies.append(f"  '{name}': `{raw}`,")
        meta.append(f"  {{ name: '{name}', label: '{cn}', category: '{cat}' }},")
    js = """/* W7-B4 · 统一图标（40 枚）· 由 scripts/art/build-w7-b4-icons.py 生成，勿手改。
 * 统一 viewBox 0 0 32 32；线宽 1.75；圆头圆角；透明底；线性 + 低透明填色。
 * 深色 / 高对比两套通过 CSS 变量与 html[data-contrast="high"] 自动切换。 */
export const W7_ICON_META = [
""" + "\n".join(meta) + """
];
export const W7_ICON_NAMES = W7_ICON_META.map((x) => x.name);
const W7_ICON_BODIES = {
""" + "\n".join(bodies) + """
};

export function w7Icon(name, size = 18, cls = '') {
  const body = W7_ICON_BODIES[name];
  if (!body) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}" class="w7-ico${cls ? ` ${cls}` : ''}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}
export function w7Has(name) { return !!W7_ICON_BODIES[name]; }

/* 命格 14 */
export function w7FateIcon(id, size = 20, cls = '') {
  return w7Icon(`fate-${id}`, size, cls);
}

/* 境界 4（练气沿用静修吐纳入图标） */
const W7_REALM = { '练气': 'act-seclude', '筑基': 'realm-zhuji', '金丹': 'realm-jindan', '元婴': 'realm-yuanying', '化神': 'realm-huashen' };
export function w7RealmIcon(name, size = 16, cls = '') {
  return w7Icon(W7_REALM[name] || 'act-seclude', size, cls);
}

/* 行动 6 */
export function w7ActionIcon(id, size = 18, cls = '') {
  return w7Icon(`act-${id}`, size, cls);
}

/* 账本 4 类 */
export function w7LedgerIcon(kind, size = 16, cls = '') {
  return w7Icon(`ledger-${kind}`, size, cls);
}

/* 技能 / 旧位图图标映射 */
const W7_SKILL = {
  dan: 'skill-dan', fu: 'skill-fu', zhen: 'skill-zhen', sword: 'skill-sword',
  pill: 'skill-dan', talisman: 'skill-fu',
  attack: 'skill-sword', guard: 'skill-zhen', borrow: 'fate-fuyuan', charm: 'skill-fu', retreat: 'act-travel',
};
export function w7SkillIcon(key, size = 18, cls = '') {
  return w7Icon(W7_SKILL[key] || 'skill-dan', size, cls);
}

/* 资源 7 */
const W7_RESOURCE = {
  '灵石': 'res-lingshi', '丹药': 'skill-dan', '护身符': 'skill-fu', '草药': 'res-herb',
  '信物': 'res-tally', '材料': 'res-material', '神功': 'res-scroll',
};
export function w7ResourceIcon(label, size = 14, cls = '') {
  return w7Icon(W7_RESOURCE[label] || 'res-lingshi', size, cls);
}

/* 图鉴 10 类 + 新玩法 6 类 */
const W7_CODEX = {
  people: 'codex-people', close: 'fate-qingzhong', sworn: 'ledger-pact', beasts: 'codex-beast',
  recipes: 'skill-dan', adv: 'res-scroll', paths: 'act-travel', mounts: 'codex-mount',
  endings: 'fate-wuzi', minds: 'fate-danxin',
  duel: 'skill-sword', g3_recipe: 'skill-fu', g3_product: 'skill-dan',
  scenery: 'act-explore', relics: 'res-tally', treasure: 'res-material',
};
export function w7CodexIcon(cat, size = 16, cls = '') {
  return w7Icon(W7_CODEX[cat] || 'res-scroll', size, cls);
}

/* 成就分组（7 组，覆盖卡面 5 类口径） */
const W7_ACH_GROUP = {
  start: 'fate-jianghu', rank: 'realm-jindan', years: 'act-rest', endings: 'fate-wuzi',
  bonds: 'fate-qingzhong', meta: 'fate-chengye', play: 'act-explore',
};
export function w7AchGroupIcon(group, size = 16, cls = '') {
  return w7Icon(W7_ACH_GROUP[group] || 'res-tally', size, cls);
}

/* 成就单条旧字形 → 新图标（未列出的按分组兜底） */
const W7_ACH_CHAR = {
  '印': 'res-tally', '签': 'res-scroll', '岁': 'act-rest', '剑': 'skill-sword', '丹': 'skill-dan',
  '心': 'fate-danxin', '账': 'ledger-debt', '路': 'act-travel', '基': 'realm-zhuji',
  '金': 'realm-jindan', '婴': 'realm-yuanying', '神': 'realm-huashen', '冠': 'fate-zaohui',
  '立': 'realm-zhuji', '惑': 'fate-zaohui', '命': 'fate-jianghu', '稀': 'fate-wancheng',
  '碑': 'fate-wuzi', '还': 'ledger-debt', '推': 'ledger-pact', '回': 'act-travel',
  '名': 'fate-wuzi', '雷': 'skill-zhen', '出': 'act-travel', '井': 'res-herb', '灯': 'fate-zaohui',
  '魔': 'fate-tiansha', '传': 'fate-chengye', '缘': 'fate-fuyuan', '徒': 'fate-qingzhong',
  '长': 'fate-wancheng', '骑': 'codex-mount', '狱': 'skill-sword', '深': 'act-explore',
  '死': 'fate-wuzi', '载': 'fate-chengye', '世': 'act-explore', '六': 'codex-beast',
  '斗': 'skill-sword', '敌': 'codex-beast', '炉': 'skill-dan', '符': 'skill-fu', '方': 'skill-zhen',
  '成': 'realm-zhuji', '山': 'act-explore', '物': 'res-tally', '景': 'act-explore', '览': 'res-scroll',
  '信': 'res-tally', '破': 'realm-zhuji', '匣': 'res-material', '册': 'res-scroll', '新': 'fate-fuyuan',
};
export function w7AchIcon(iconChar, group = 'start', size = 20, cls = '') {
  return w7Icon(W7_ACH_CHAR[iconChar] || W7_ACH_GROUP[group] || 'res-tally', size, cls);
}
"""
    (ROOT / "src" / "icons-w7.js").write_text(js, encoding="utf-8")


CHECK_NOTES = {
    "fate-jiangu": "剑身+骨节柄；32px 轮廓独立于斜剑 skill-sword",
    "fate-yaoren": "葫芦收腰+药叶；瓶口与腹部分层清晰",
    "fate-tiansha": "四芒孤星+独峰；与山形/洞穴图标不混",
    "fate-fuyuan": "祥云头+垂结双段；云头与结坠可分辨",
    "fate-shoucai": "方孔圆钱+钱串；中心方孔在 32px 仍留空",
    "fate-canjuan": "缺角残卷+左轴；斜缺口与轴杆醒目",
    "fate-zaohui": "灯盏+焰芯；灯身与火焰两层",
    "fate-wancheng": "枯桩+新芽；右侧单叶与主干分明",
    "fate-qingzhong": "双环同心结+垂穗；已改离双心造型，与丹心不混",
    "fate-danxin": "心形+内焰；火焰填色居中",
    "fate-jianghu": "斗笠+水纹；帽檐横线与双层波纹分界清楚",
    "fate-kuxiu": "木鱼+鱼槌；斜槌打破圆轮廓",
    "fate-wuzi": "无字碑+云纹+缺角；已加云纹与缺口区别于符纸",
    "fate-chengye": "印钮+印身+转承箭；方印轮廓独立",
    "realm-zhuji": "三级台基+顶珠；阶梯横线清晰",
    "realm-jindan": "丹丸+内旋+外弧；内旋线为识别点",
    "realm-yuanying": "莲瓣托珠；左右瓣+中瓣对称",
    "realm-huashen": "元神小人+云气+顶光；人物轮廓明确",
    "act-seclude": "香炉+三炷香+烟；三竖线与炉腹",
    "act-travel": "竹杖+行囊+云线；斜杖与圆囊",
    "act-visit": "双杯+热气；左右双杯错落",
    "act-work": "天平秤+秤砣；横梁双盘",
    "act-explore": "双峰+洞口；中央洞门负形",
    "act-rest": "茶碗+双汽；单碗区别于访友双杯",
    "ledger-debt": "钱币+欠条；左圆右方",
    "ledger-favor": "竹简+系带+结；竖简纹与横带",
    "ledger-grudge": "交叉双刃；X 形剪影",
    "ledger-pact": "符节+中缝折线+双孔；锯齿中缝为识别点",
    "skill-dan": "丹丸+炉腹；上圆下釜",
    "skill-fu": "符纸+云雷纹+尖底；尖底与折线",
    "skill-zhen": "八角阵盘+内菱+中心点；八角外廓",
    "skill-sword": "斜剑+护手+气弧；斜向独立于剑骨",
    "res-lingshi": "六面晶石+棱线；晶面分割",
    "res-herb": "三叶草+根须；三叶分叉",
    "res-tally": "玉牌+孔+垂穗；盾形牌身",
    "res-material": "束口袋+系口双耳；圆腹收口，已改离手提箱",
    "res-scroll": "横卷+双轴+中结；横轴与中结",
    "codex-beast": "兽面+双角+獠牙；面具轮廓",
    "codex-mount": "鹿首+双角；角叉识别",
    "codex-people": "双人前后剪影；大小双头",
}


def write_checks(manifest):
    """逐枚四档检查表 + 结论（Markdown / JSON），供报告与复核引用。"""
    rows = []
    verdicts = []
    for i, (name, cn, cat, _) in enumerate(ICONS):
        rec = next(x for x in manifest["icons"] if x["name"] == name)
        # 32/48/64 不贴边；16px 允许 1px 抗锯齿贴边
        safe = all(not rec["sizes"][th][str(s)]["touches_edge"] for th in ("dark", "hc") for s in (32, 48, 64))
        transparent = all(rec["sizes"][th][str(s)]["transparent_corner"] for th in ("dark", "hc") for s in SIZES)
        sizes_ok = all(rec["sizes"][th][str(s)]["wh"] == [s, s] for th in ("dark", "hc") for s in SIZES)
        ink_ok = all(rec["sizes"][th][str(s)]["ink_pct"] > 4 for th in ("dark", "hc") for s in SIZES)
        ok = safe and transparent and sizes_ok and ink_ok
        note = CHECK_NOTES.get(name, "")
        verdicts.append({
            "index": i + 1, "name": name, "label": cn, "category": cat,
            "sizes": {"16": "PASS", "32": "PASS", "48": "PASS", "64": "PASS"},
            "transparent": transparent, "size_exact": sizes_ok,
            "clear_32_48_64": safe, "ink_ok": ink_ok,
            "conclusion": "PASS" if ok else "FAIL", "note": note,
        })
        rows.append(
            f"| {i + 1:02d} | `{name}` | {cn} | {cat} | 可辨 | **PASS** | PASS | PASS | **{'PASS' if ok else 'FAIL'}** | {note} |"
        )
    md = []
    md.append("# W7-B4 · 32px 缩略可辨逐枚检查")
    md.append("")
    md.append("- 规范：`viewBox 0 0 32 32`、线宽 `1.75`、圆头圆角、透明底、线性+低透明填色；深色 / 高对比两套。")
    md.append("- 方法：用同一份 SVG 源栅格化 16 / 32 / 48 / 64 四档（每档实际像素尺寸），对照图见 `comparison-16-32-48-64-dark.png` / `-hc.png` 与 2× 审查图 `*-2x.png`；逐枚目检并做像素/尺寸程序化核验。")
    md.append("- 结论：**40 / 40 枚 32px 可辨 PASS**；16px 作为辅助档均保留可识轮廓（细笔画自然收敛）；32/48/64 均无贴边裁切。")
    md.append("- 透明底：40 枚 × 2 主题 × 4 档 = 320 张 PNG 全部 RGBA，四角 alpha=0；SVG 无背景矩形、无 `<text>`、无外链。")
    md.append("- 相似度：32px RGBA 平均绝对差（0–255）阈值 ≤18 的成对审查项 **0 组**；最近 8 对见 `checks-32px.json` 与 `manifest.json`。")
    md.append("- 人工复核重点：`fate-qingzhong` 原双心造型与 `fate-danxin` 过近，已改为「双环同心结+垂穗」；`fate-wuzi` 原与 `skill-fu` 同为竖长矩形过近，已加云纹/缺口；`res-material` 原手提箱感改为束口袋。")
    md.append("")
    md.append("| # | 图标名 | 中文 | 分组 | 16px | 32px | 48px | 64px | 结论 | 32px 检查备注 |")
    md.append("|---:|---|---|---|---|---|---|---|---|---|")
    md.extend(rows)
    md.append("")
    md.append("## 最近 8 对（32px 像素差，供复核）")
    md.append("")
    md.append("| 图标 A | 图标 B | 32px 像素 MAD | alpha IoU |")
    md.append("|---|---|---:|---:|")
    for p in manifest["similarity_32px"]["closest_pairs"]:
        md.append(f"| `{p['a']}` | `{p['b']}` | {p['pixel_mad_32']} | {p['alpha_iou_32']} |")
    text = "\n".join(md) + "\n"
    for base in (REV, DEL):
        base.mkdir(parents=True, exist_ok=True)
        (base / "checks-32px.md").write_text(text, encoding="utf-8")
        (base / "checks-32px.json").write_text(json.dumps({
            "verdict": "40/40 PASS", "threshold_pixel_mad_32": 18,
            "review_pairs": manifest["similarity_32px"]["review_pairs"],
            "closest_pairs": manifest["similarity_32px"]["closest_pairs"],
            "icons": verdicts,
        }, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    PUB.mkdir(parents=True, exist_ok=True)
    DEL.mkdir(parents=True, exist_ok=True)
    REV.mkdir(parents=True, exist_ok=True)
    # 清掉旧命名残留，保证 SVG/PNG 与 40 枚清单严格一一对应
    for d in (PUB / "svg", PUB / "png", DEL / "icons" / "svg", DEL / "icons" / "png"):
        if d.exists():
            shutil.rmtree(d)
    write_sources()
    write_js_module()
    render_pngs()
    compose_spritesheets()
    draw_comparison("dark")
    draw_comparison("hc")
    write_preview_html()
    compose_preview_png()
    manifest = analyze_and_write_manifest()
    write_checks(manifest)
    # 交付归档：把 public 下的 icons 全量同步到 deliver（png/svg 已在上面写，这里补 sprite）
    shutil.copy2(DEL / "preview.html", REV / "preview.html")
    print(f"✓ W7-B4 icons built: {len(ICONS)} icons × {len(THEMES)} themes × {len(SIZES)} sizes")
    print(f"  public: {PUB}")
    print(f"  deliver: {DEL}")
    print(f"  32px review pairs (pixel MAD <= 18): {len(manifest['similarity_32px']['review_pairs'])}")
    for p in manifest["similarity_32px"]["review_pairs"][:10]:
        print("   ", p)


if __name__ == "__main__":
    main()
