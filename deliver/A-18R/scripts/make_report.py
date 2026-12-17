#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 results/*.json 生成 REPORT_A-18R.md 与 results/summary.json。"""
import json, collections
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / 'results'
def load(name): return json.loads((RES / name).read_text(encoding='utf-8'))

ta = load('touch-390-after.json'); tb = load('touch-390-before.json')
ma = load('matrix-after.json'); mb = load('matrix-before.json')
ha = load('hotspots-after.json'); hb = load('hotspots-before.json')
ra = load('readability-after.json'); rb = load('readability-before.json')
oa = load('panel-overlay-after.json'); ob = load('panel-overlay-before.json')

def st_map(d): return {x['state']: x for x in d['summary']['stateTotals']}
sta, stb = st_map(ta), st_map(tb)

# ---------- summary.json ----------
def matrix_compact(m):
    out = []
    for r in m['rows']:
        if r.get('error'): out.append({'page':r['page'],'width':r['width'],'error':r['error']}); continue
        ov = r['overlaps']
        content_ov = len(ov['spotSpot'])+len(ov['spotBlock'])+len(ov['blockBlock'])
        out.append({
            'page':r['page'],'width':r['width'],'height':r['height'],
            'overflowDoc':r['overflowDoc'],'overflowBody':r['overflowBody'],
            'clipped':[{'tag':c['tag'],'id':c['id'],'cls':c['cls'],'overflowRight':c['overflowRight'],'overflowLeft':c['overflowLeft'],'text':c['text']} for c in r['clipped']],
            'overlaps':{k:ov[k] for k in ('spotSpot','spotBlock','blockBlock','spotHudWrapper','spotPeople')},
            'contentOverlapCount':content_ov,
            'dujie': next(({'rect':s,'centerHit':s['centerHit']} for s in r['spots'] if '渡劫台' in (s.get('label') or '')), None)
        })
    return out

def codex_stats(touch):
    out = {}
    for sn in ['panel-codex','panel-codex-all-open']:
        r = next(x for x in touch['states'] if x['state']==sn)
        cx = [i for i in r['items'] if 'cx-item' in i['selector']]
        vis = [i for i in cx if not i.get('occluded')]
        out[sn] = {
            'cxItemDom': len(cx),
            'collapsed': r.get('collapsedCount',0),
            'occluded': r.get('occludedCount',0),
            'visible': len(vis),
            'pass44': sum(1 for i in vis if i['hit44']),
            'fail44': sum(1 for i in vis if not i['hit44']),
            'failItems': [{'text':i['text'],'rectW':i['rect']['w'],'rectH':i['rect']['h'],'hitW':i['hitW'],'hitH':i['hitH'],'blockedBy':i.get('blockedBy')} for i in cx if not i['hit44'] and not i.get('occluded')],
            'occludedItems': [{'text':i['text'],'blockedBy':i.get('blockedBy'),'rect':i['rect']} for i in cx if i.get('occluded')],
        }
    return out

summary = {
    'task': 'A-18R touch & viewport recheck after I-01',
    'baseline': {'integration':'8f0f71f','i01':'ec46ae8'},
    'measurement': {'browser':'Chromium /opt/google/chrome/chrome headless','viewportTouch':'390x844','matrixWidths':[375,390,414,768,820,1100,1440],'heights':'w<750:844, w>=750:900'},
    'touch': {
        'after': {'states':ta['summary']['stateCount'],'statesExclCodexAllOpen':46,'totalInstances':ta['summary']['totalVisibleInteractiveInstances'],'smallInstances':ta['summary']['totalSmallInstances'],'totalExclCodexAllOpen':sum(x['total'] for x in ta['summary']['stateTotals'] if x['state']!='panel-codex-all-open'),'smallExclCodexAllOpen':sum(x['smallCount'] for x in ta['summary']['stateTotals'] if x['state']!='panel-codex-all-open')},
        'before': {'states':tb['summary']['stateCount'],'statesExclCodexAllOpen':46,'totalInstances':tb['summary']['totalVisibleInteractiveInstances'],'smallInstances':tb['summary']['totalSmallInstances'],'totalExclCodexAllOpen':sum(x['total'] for x in tb['summary']['stateTotals'] if x['state']!='panel-codex-all-open'),'smallExclCodexAllOpen':sum(x['smallCount'] for x in tb['summary']['stateTotals'] if x['state']!='panel-codex-all-open')},
        'stateTotalsAfter': ta['summary']['stateTotals'],
        'stateTotalsBefore': tb['summary']['stateTotals'],
        'codexAfter': codex_stats(ta),
        'codexBefore': codex_stats(tb),
    },
    'matrix': {'after': matrix_compact(ma), 'before': matrix_compact(mb)},
    'readability': {'after': ra, 'before': rb},
    'hotspots': {'after': ha, 'before': hb},
    'panelOverlay': {'after': oa, 'before': ob},
}
(RES/'summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=1), encoding='utf-8')

# ---------- report helpers ----------
def esc(s): return str(s).replace('|','\\|').replace('\n',' ')
def fmt(v): return f"{v:.1f}" if isinstance(v,(int,float)) else str(v)

L = []
def w(s=''): L.append(s)

w('# REPORT_A-18R · 触控与视口复查（I-01 之后）')
w()
w('**范围**：只报不改；未修改任何源码。基线 `lingxu/integration` @ `8f0f71f`，叠加 `deliver/I-01` @ `ec46ae8`（本地 merge 后测量，不推源分支）。')
w()
w('- **结论**：**部分通过**。横向文档溢出 0、事件卡正文可读性达标、渡劫台与 HUD 内容碰撞 0；但存在 **2 项 P1**（面板打开时不可见「去」按钮夺走命中、768/820 符山木牌被人物卡遮挡且中心不可点）与若干 **P2**（`#hud-line` 右溢 10px 为 I-01 新增；事件卡元信息对比度回退；存量 <44px 触控清单；768/820/1100 木牌互撞）。无 P0。')
w()
w('**关键发现（只记录，不修）**')
w()
w('| 级别 | 发现 | 证据（after / before） |')
w('|---|---|---|')
w('| **P1** | 面板打开时不可见的底栏「去」按钮 `#dock-next-go` 仍在 `#map-dock`(z=10) 上接收 `pointer-events:auto`，高于 `#panel-root`(z=9)，在面板上挖出 44×44 的隐形抢点区 | 390：rect `324.2,617.1,44×44`；18 个面板状态 `goSteals=true`；相交面板控件 after 5 个面板 / before 4 个面板；codex 全展开 10/331 条受影响（5 条中心被夺、5 条有效高度 24.7–41.7） |')
w('| **P1** | 768/820 舆图：木牌「符山·朱砂崖」被人物卡 `#vitalcard` 遮挡 28px，中心 `elementFromPoint` 命中 `#vitalcard` | 768：符山 rect `x64.3–166.1 y211–257` × vitalcard `x18–260 y134–239`，重叠 `101.8×28`（2850.4px²）；before 重叠 `145×12` 且 centerHit=self；after centerHit=`#vitalcard` |')
w('| **P2** | `#hud-line` 在 375/390/414/768/820 五档右溢出 10px，胶囊右边框/背景被裁；文档本身无横向滚动 | after：`l=12 r=400(vw=390)` 等五档 `overflowRight=10`；before 五档均 0；文字子项右边界 303.4 未截断，属容器裁切 |')
w('| **P2** | 事件卡元信息可读性回退：`ev-age` 对比度 4.93→4.02（跌破 4.5），`ev-keyhint` 4.47→4.02，`ev-tail` 4.22→4.04；选项序号 1.59→2.54 仍远低于 4.5；卡内仍有多处 <13px | 正文 `ev-body` 本身达标：390 17px/1.9 对比度 12.31；1440 18px/1.85 对比度 12.31（before 18px/1.7 9.46–9.52） |')
w('| **P2** | 全站存量 <44px 触控：标题页页脚合规键 40、健康忠告 36–40；舆图「更多」抽屉 10 键 40；各面板 `.btn` 40/42、`去定命格` 26、`dock-dots` 40、人物栏事件行 21/35；`petal2d` 缩放后 13–15 | 47 状态逐项见 §2；46 个初始状态（不含图鉴全展开）after 430 个实例中 190 个 <44（before 424 / 216） |')
w('| **P2** | 木牌互撞：768/820「宗门广场·测灵根」×「宗门百宝阁」重叠，1100 仍余 2.4×10 | 768 `14.9×10`、820 `8.6×10`、1100 `2.4×10`；before 分别 `57.5×10`、`51.2×10`、`17×10`（已改善但未归零） |')
w()
w('**I-01 的改善（实测 before → after）**')
w()
w('- 375/390/414：木牌×底栏 4 处重叠（符山/阵眼各 44px 高被盖，中心被 `.dock-act` 夺走）→ **0**；舆图中央 12 块木牌全部可点。')
w('- 390 舆图自身 <44 触控：12 → 1（HUD 6 键 40→44、底栏「去」40→44、「入门」40→44、木牌有效高 30.5→45+）；仅新增 `dock-dots` 40px 交互区。')
w('- 渡劫台 `y:13%→18%`：HUD 内容块碰撞 before/after 均 0；HUD 容器外框几何相交 1440 由 42.5px→10.3px（`#hud` `pointer-events:none`，内容底边 101，不挡点击）；768/820 由 26px→0；全档中心命中 self。')
w('- 事件卡正文行高 1.7→1.85/1.9、对比度 9.46–9.52→12.31、选项最小高 47.2→50/52、卡宽 366.6→370、行宽封顶 36em。')
w()

# §1 method
w('---')
w()
w('## 1. 测量口径与复跑')
w()
w('- **构建**：仓库无 `node_modules`，用 esbuild 将 `src/main.js`（标题）、`src/scenes.js`（主游戏）及附属页打包为本地静态站点；before/after 来自同一 `git archive` 流程，未改仓库源码。')
w('- **浏览器**：Chromium headless（`/opt/google/chrome/chrome`，Playwright Python 1.61.0），移动视口 `is_mobile/has_touch`、DPR=1。')
w('- **44px 触控口径**：枚举每个界面状态下所有语义/ARIA/`tabindex`/`onclick` 及 `cursor:pointer` 的最外层可交互元素；对每个元素滚入可视区后，以 `document.elementFromPoint` 从中心向上下左右二分探测真实命中边界（含伪元素扩展、相邻遮挡、滚动容器裁剪），有效宽高 **均 ≥44px** 才通过；折叠 `<details>` 内条目单列，不混入“可见”。')
w('- **视口矩阵**：宽度 `375/390/414/768/820/1100/1440`，高度 `w<750→844`、`w≥750→900`；每档量标题/舆图/事件卡。')
w('- **可读性**：真实事件 `lg_med_open`；隐藏文字后截图采样元素区域背景像素中位数，按 WCAG sRGB 相对亮度计算合成前景/背景对比度（计入颜色 alpha 与 `opacity`）。')
w('- **一键复跑**：`bash deliver/A-18R/scripts/run_all.sh /workspace/repo /tmp/a18r /tmp/a18r-deps/node_modules`（依赖 esbuild@0.28.2、three@0.170.0，装在临时目录）。')
w()

# §2 touch
w('---')
w()
w('## 2. 44px 触控（390×844）')
w()
w('### 2.1 总览')
w()
w('| 口径 | after | before | 变化 |')
w('|---|---|---|---|')
w(f"| 界面状态数 | {ta['summary']['stateCount']} | {tb['summary']['stateCount']} | — |")
w(f"| 全部状态可见交互元素实例（含图鉴全展开重复计） | {ta['summary']['totalVisibleInteractiveInstances']} | {tb['summary']['totalVisibleInteractiveInstances']} | {ta['summary']['totalVisibleInteractiveInstances']-tb['summary']['totalVisibleInteractiveInstances']:+d} |")
w(f"| 全部状态 <44px 实例 | {ta['summary']['totalSmallInstances']} | {tb['summary']['totalSmallInstances']} | {ta['summary']['totalSmallInstances']-tb['summary']['totalSmallInstances']:+d} |")
ta_ex = sum(x['total'] for x in ta['summary']['stateTotals'] if x['state']!='panel-codex-all-open')
tb_ex = sum(x['total'] for x in tb['summary']['stateTotals'] if x['state']!='panel-codex-all-open')
sa_ex = sum(x['smallCount'] for x in ta['summary']['stateTotals'] if x['state']!='panel-codex-all-open')
sb_ex = sum(x['smallCount'] for x in tb['summary']['stateTotals'] if x['state']!='panel-codex-all-open')
w(f"| **46 个初始状态（不含图鉴全展开）** | **{ta_ex} 实例 / {sa_ex} <44** | **{tb_ex} 实例 / {sb_ex} <44** | **+{ta_ex-tb_ex} / {sa_ex-sb_ex:+d}** |")
w()
w('> 说明：46 个初始状态 = 标题 8（默认/各面板/合规/确认框）+ 主游戏 34（舆图/更多/人物栏/事件 3 种/28 个面板）+ 附属页 4（panorama / shijing / yujian / petal2d）。同一按钮在不同面板重复出现按状态计次；`panel-codex-all-open` 为 331 条图鉴条目专题，单列于 §2.3，不混入总览。')
w()
w('### 2.2 逐状态清点（after vs before）')
w()
w('| 状态 | 说明 | after 可见 | after <44 | before <44 | Δ<44 |')
w('|---|---|---:|---:|---:|---:|')
for s in ta['summary']['stateTotals']:
    n = s['state']; a = sta[n]; b = stb.get(n, {'smallCount':0,'total':0})
    note = s.get('note','')
    w(f"| `{n}` | {esc(note)} | {a['total']} | {a['smallCount']} | {b['smallCount']} | {a['smallCount']-b['smallCount']:+d} |")
w()

# 2.3 codex
w('### 2.3 图鉴 331 条近似值 → `elementFromPoint` 实测')
w()
ca = codex_stats(ta); cb = codex_stats(tb); caall = ca['panel-codex-all-open']; cadef = ca['panel-codex']
w('| 口径 | 元素数 | 有效命中 ≥44 | 有效命中 <44（含被遮挡） | 其中折叠未命中 | 说明 |')
w('|---|---:|---:|---:|---:|---|')
w('| 只看 rect（默认打开图鉴） | 331 | 0 | **331** | 0 | 全部 `.cx-item` 高 34px（锁定项 37.6×34；已解锁命格 46–70×34），近似口径会把 331 条全算失败 |')
w(f"| `elementFromPoint` 默认打开（未展开分类） | 331 | {cadef['pass44']} | {cadef['fail44']} | 317 | 317 条在折叠 `<details>` 内不可命中（rect 非零但 center hit 非自身）；可见 14 条中 13 条靠 `.cx-item::after {{ inset:-6px -5px }}` 热区扩到 54–79×44.3–45.3 通过；`承业` 宽 37.6 失败 |")
w(f"| `elementFromPoint` 全部分类展开 | 331 | {caall['pass44']} | {caall['fail44'] + caall['occluded']} | 0 | 320 条通过；1 条 `承业` 宽 37.6 失败；10 条右列（x=312.2）被不可见 `#dock-next-go`(324.2,617.1,44×44) 遮挡：5 条中心命中被夺、5 条有效高度 24.7–41.7 |")
w()
w('- **结论**：codex 331 条不是“331 个真实 <44 失败”；`::after` 外扩后大多数有效命中 ≥44。真实问题收敛为：① `承业` 被相邻条目伪元素挤占，有效宽 37.7；② 面板上隐形「去」按钮遮挡右列 10 条的命中区。')
w()

# 2.4 small list
w('### 2.4 after <44px 清单（按状态/控件/尺寸归并；逐条见 JSON `smallAll`）')
w()
w('| 状态 | 控件 | 示例文本 | rect（宽×高） | elementFromPoint 有效（宽×高） | 数量 |')
w('|---|---|---|---|---|---:|')
groups = collections.OrderedDict()
for i in ta['smallAll']:
    k = (i['state'], i['selector'], round(i['rect']['w'],1), round(i['rect']['h'],1), round(i['hitW'],1), round(i['hitH'],1), i.get('blockedBy'))
    g = groups.setdefault(k, {'state':i['state'],'selector':i['selector'],'w':k[2],'h':k[3],'hw':k[4],'hh':k[5],'blocked':k[6],'n':0,'s':[]})
    g['n'] += 1
    if len(g['s']) < 3: g['s'].append(i['text'][:16])
for g in groups.values():
    w(f"| `{g['state']}` | `{esc(g['selector'][:46])}` | {esc(' / '.join(g['s']))} | {fmt(g['w'])}×{fmt(g['h'])} | {fmt(g['hw'])}×{fmt(g['hh'])} | {g['n']} |")
w()
w(f"> 上表为 after 全 47 状态（含图鉴全展开）共 {len(ta['smallAll'])} 条 <44 实例、归并 {len(groups)} 组；若只算 46 个初始状态为 190 条。标题 `title` 7、`map` 1、`map-hud-more` 11、`map-people-open` 4、事件卡 3 状态 0，其余为面板与附属页（详表见上）。")
w()

# 2.5 overlay
w('### 2.5 面板打开时不可见「去」按钮遮挡（P1）')
w()
w('| 面板 | after 中心命中 | after 相交控件 | before 中心命中 | before 相交控件 |')
w('|---|---|---:|---|---:|---|')
obm = {x.get('state'):x for x in ob['panels']}
for x in oa['panels']:
    n = x['state']; b = obm.get(n,{})
    w(f"| `{n}` | `{x.get('topAtGoCenter')}` | {len(x.get('intersectingPanelControls',[]))} | `{b.get('topAtGoCenter')}` | {len(b.get('intersectingPanelControls',[]))} |")
w()
w('- after：`#map-dock` 计算样式 `opacity:0; pointer-events:none; z-index:10`，但子按钮 `#dock-next-go` 规则显式 `pointer-events:auto`（且 44×44 @ `l=324.2,t=617.1`），压过 `#panel-root`(z=9)，在 18/18 面板状态中心命中都是它。before 同源问题为 40×40 @ `l=328.2,t=589`，相交 4 个面板；after 因按钮 44×44 且底栏上移/加高，相交增至 5 个面板（guide / alchemy / fu / library / shop），并使 `缺料` 等按钮有效宽由 56.9 降至 39.3。')
w()

# 2.6 aux
w('### 2.6 附属页（初始状态，390×844）')
w()
w('| 页面 | 可见交互 | <44 | 备注 |')
w('|---|---:|---:|---|')
for n in ['aux-panorama','aux-shijing','aux-yujian','aux-petal2d']:
    a = sta[n]; b = stb[n]; r = next(x for x in ta['states'] if x['state']==n)
    note = ''
    if n == 'aux-panorama':
        note = f"开场遮罩挡住其余 {r.get('occludedCount',0)} 个可点元素，可见 1 键 44px"
    elif n == 'aux-petal2d':
        note = '1280×720 逻辑舞台缩放至 390，按钮 50×14 / 48×14 / 21×13（冻结实验页）'
    w(f"| `{n}` | {a['total']} | {a['smallCount']} | {esc(note)} |")
w()

# §3 matrix
w('---')
w()
w('## 3. 溢出与重叠（七档：375/390/414/768/820/1100/1440）')
w()
w('### 3.1 逐档总表（舆图默认状态；标题/事件卡同表备注）')
w()
w('| 宽度×高 | 文档横向溢出 (after/before) | 标题 | 舆图内容裁切 after | 木牌×木牌 | 木牌×块 | 块×块 | 木牌×HUD外框 | 内容重叠合计 after (before) |')
w('|---|---|---|---:|---:|---:|---:|---:|---:|')
def get_row(m, page, w):
    return next(r for r in m['rows'] if r.get('page')==page and r.get('width')==w)
for wv in [375,390,414,768,820,1100,1440]:
    a = get_row(ma,'map',wv); b = get_row(mb,'map',wv)
    ta_title = get_row(ma,'title',wv); tb_title = get_row(mb,'title',wv)
    ov = a['overlaps']; ovb = b['overlaps']
    content = len(ov['spotSpot'])+len(ov['spotBlock'])+len(ov['blockBlock'])
    content_b = len(ovb['spotSpot'])+len(ovb['spotBlock'])+len(ovb['blockBlock'])
    clipped = ','.join(f"{c['id'] or c['cls'] or c['tag']}+{c['overflowRight']:.0f}px" for c in a['clipped']) or '0'
    title_ov = len(ta_title['clipped']) + len(tb_title['clipped'])
    w(f"| {wv}×{a['height']} | {a['overflowDoc']}/{b['overflowDoc']} | 溢出 {title_ov} | {clipped} | {len(ov['spotSpot'])} | {len(ov['spotBlock'])} | {len(ov['blockBlock'])} | {len(ov['spotHudWrapper'])} | **{content}** ({content_b}) |")
w()
w(f"- **文档横向滚动**：7 档 × 标题/舆图/事件 × before/after = 42 次量测，`scrollWidth - innerWidth` 全部 **0**。")
w('- **内容裁切（新增）**：after 在 375/390/414/768/820 的舆图（及事件卡底下同源地图）各 1 处 `#hud-line` 右溢 10px；标题与 1100/1440 为 0；before 全 0。事件卡状态因事件面板盖在舆图上，背景 `#hud-line` 读值相同（每档 1 处），不计入事件卡自身溢出。')
w('- **块×块**：HUD 内容块（`#hud-line/#hud-btns/#hud-more`）× 人物卡 × 底栏 全档 0；HUD 内部子块互撞 0。')
w('- 目标“重叠数 0”**未达成**：768/820 各 2 处（符山×人物卡、宗门广场×百宝阁），1100 1 处（宗门广场×百宝阁 2.4×10）；1440 内容重叠 0（仅 HUD 外框与渡劫台几何相交 10.3px，`#hud` pointer-events:none 且内容底边 101 < 渡劫台顶 139）。')
w()
w('### 3.2 重叠明细（before → after）')
w()
w('| 宽度 | before 重叠项 | after 重叠项 |')
w('|---|---|---|')
def ov_str(r):
    ov = r['overlaps']; out=[]
    for x in ov['spotSpot']: out.append(f"木牌×木牌 {x['a']}×{x['b']} {x['hit']['w']}×{x['hit']['h']}")
    for x in ov['spotBlock']: out.append(f"木牌×{x['block']} {x['spot']} {x['hit']['w']}×{x['hit']['h']} (center→{next((s['centerHit'] for s in r['spots'] if s['label']==x['spot']), '?')})")
    for x in ov['blockBlock']: out.append(f"{x['a']}×{x['b']}")
    for x in ov['spotHudWrapper']: out.append(f"外框 {x['spot']}×hud {x['hit']['w']}×{x['hit']['h']} (pe=none)")
    return '；'.join(out) or '无'
for wv in [375,390,414,768,820,1100,1440]:
    a = get_row(ma,'map',wv); b = get_row(mb,'map',wv)
    w(f"| {wv} | {esc(ov_str(b))} | {esc(ov_str(a))} |")
w()

# §4 readability
w('---')
w()
w('## 4. 事件卡可读性回退（`lg_med_open`，390×844 / 1440×900）')
w()
w('### 4.1 正文（`.ev-body` / `.lx-card-body`）与卡片几何')
w()
w('| 视口 | 版本 | 正文字号 | 行高 px / 倍率 | 正文色 | 实测对比度 | 卡宽 | 正文行宽 | 选项最小高 |')
w('|---|---|---:|---|---|---:|---:|---:|---:|')
for vn in ['390x844','1440x900']:
    for lbl, d in [('after',ra),('before',rb)]:
        v = d['viewports'][vn]; b = v['body']; o = min(x['h'] for x in v['opts'])
        w(f"| {vn} | {lbl} | {b['fs']}px | {b['lh']}px / {b['lhRatio']} | `{b['color']}` | **{max(v['bodyContrast']):.2f}:1** | {v['card']['w']} | {b['textWidth']} | {o}px |")
w()
w('- **结论（正文）**：正文最小字号 **17px**（390）/ **18px**（1440），均 ≥13px；行高 1.9 / 1.85（before 1.7）；对比度 **12.31:1**（before 9.46–9.52），≥4.5:1。**正文无回退，三项均达标。** 390 正文字号 18→17 是唯一缩小但仍在阈值上。')
w()
w('### 4.2 卡内全部文字（含元信息/选项/提示）')
w()
w('| 视口 | 版本 | 最小字号 | <13px 文字数 | <13 字号档 | 对比度 <4.5:1 项数 |')
w('|---|---|---:|---:|---|---:|')
for vn in ['390x844','1440x900']:
    for lbl, d in [('after',ra),('before',rb)]:
        v = d['viewports'][vn]
        w(f"| {vn} | {lbl} | {v['minFontSize']}px | {v['itemsBelow13Count']} | {', '.join(str(x) for x in v['fontsBelow13'])}px | {v['contrastBelow45Count']} |")
w()
w('**逐角色对比（after vs before）**')
w()
w('| 角色 | 示例 | 390 after 字号/对比 | 390 before | 1440 after 字号/对比 | 1440 before | 判定 |')
w('|---|---|---|---|---|---|---|')
def role_row(role):
    vals={}
    for vn in ['390x844','1440x900']:
        for lbl,d in [('after',ra),('before',rb)]:
            its=[i for i in d['viewports'][vn]['items'] if i['role']==role and i['text']!='路上']
            if not its: vals[(vn,lbl)]=None; continue
            # choose worst contrast / min fs
            it=min(its,key=lambda x:(x['contrast'],x['fs']))
            vals[(vn,lbl)]=it
    sample = next((i['text'][:14] for k,i in vals.items() if i), '')
    def f(it):
        if not it: return '—'
        return f"{it['fs']}px / {it['contrast']:.2f}"
    a390,b390 = vals[('390x844','after')],vals[('390x844','before')]
    a1440,b1440 = vals[('1440x900','after')],vals[('1440x900','before')]
    worst = min([x['contrast'] for x in [a390,a1440] if x] or [99])
    judge = 'PASS' if worst>=4.5 else '**<4.5**'
    if worst>=4.5 and any(x and x['fs']<13 for x in [a390,a1440]): judge='对比 PASS / 字号 <13'
    return sample, f(a390), f(b390), f(a1440), f(b1440), judge
for role in ['body','title','opt_text','tail','chip','age','keyhint','opt_num','other']:
    sample,a1,b1,a2,b2,judge = role_row(role)
    if sample=='': continue
    w(f"| {role} | {esc(sample)} | {a1} | {b1} | {a2} | {b2} | {judge} |")
w()
w('- **对照度回退项**：`age` 4.93→4.02（由合格跌到 <4.5）；`keyhint` 4.47→4.02；`tail` 4.22→4.04（两版均不合格）；`opt_num` 1.59→2.54（仍远低于 4.5，因 `color alpha 0.45 × opacity 0.82`）。`chip` 5.89→4.66（仍在 4.5 上），`body` 9.46→12.31（改善）。')
w('- **字号 <13px**：卡内仍存在场景标签 10px、`lx-kicker` 11px、选项序号 11px、desktop `ev-chip` 11.5px、`ev-keyhint` 12px（390 下 keyhint 隐藏、chip 13px）。')
w()

# §5 hotspots
w('---')
w()
w('## 5. 舆图热点专项（含被挪动的渡劫台）')
w()
w('### 5.1 渡劫台：`y:13% → 18%` 前后')
w()
w('| 宽度 | before rect(y) | before 中心命中 | before HUD 内容重叠 | before HUD 外框相交 | after rect(y) | after 中心命中 | after HUD 内容重叠 | after HUD 外框相交 |')
w('|---|---|---|---:|---:|---|---|---:|---:|')
for wv in ['375','390','414','768','820','1100','1440']:
    a = ha['widths'][wv]['dujie']; b = hb['widths'][wv]['dujie']
    sa_, sb_ = a['spot'], b['spot']
    def rng(s): return f"{s['l']},{s['t']}–{s['r']},{s['b']} ({s['w']}×{s['h']})"
    def wraplist(x): return '; '.join(f"{o['hit']['w']}×{o['hit']['h']}" for o in x) or '0'
    w(f"| {wv} | {rng(sb_)} | {sb_['centerHit']} | {len(b['overlapWithHudContent'])} | {wraplist(b['overlapWithHudWrapper'])} | {rng(sa_)} | {sa_['centerHit']} | {len(a['overlapWithHudContent'])} | {wraplist(a['overlapWithHudWrapper'])} |")
w()
w('- 结论：渡劫台移动后 **与 HUD 内容块（`#hud-line/#hud-btns/#hud-more`）碰撞全档 0**，点击中心全档命中自身；HUD 外框（`#hud`，pointer-events:none，仅透明容器）几何相交从 1440 的 42.5px 降到 10.3px，768/820 从 26px 降到 0。该 10.3px 不遮挡内容也不接收点击。')
w()
w('### 5.2 其他木牌碰撞（after / before）')
w()
w('| 宽度 | 符山×人物卡 after | 符山中心命中 after | 符山×人物卡 before | 符山中心命中 before | 其他木牌重叠 after |')
w('|---|---|---|---|---|---|')
for wv in ['375','390','414','768','820','1100','1440']:
    a = ha['widths'][wv]; b = hb['widths'][wv]
    af = a['fushan']['overlapWithVitalcard']; bf = b['fushan']['overlapWithVitalcard']
    fa = next((f"{x['hit']['w']}×{x['hit']['h']} ({x['hit']['area']}px²)" for x in af), '0')
    fb = next((f"{x['hit']['w']}×{x['hit']['h']} ({x['hit']['area']}px²)" for x in bf), '0')
    other = '；'.join(f"{x['a']}×{x['b']} {x['hit']['w']}×{x['hit']['h']}" for x in a['allSpotSpotOverlaps']) or '0'
    w(f"| {wv} | {fa} | {a['fushan']['spot']['centerHit']} | {fb} | {b['fushan']['spot']['centerHit']} | {esc(other)} |")
w()
w('- **主要未过项**：768/820 符山木牌与人物卡重叠 28px，中心被 `#vitalcard` 拦截；I-01 前虽已有 12px 重叠但中心仍可点，I-01 木牌统一 44px 高后加重为中心不可点（P1）。1100/1440 符山不再与人物卡相交。')
w()

# §6 shots
w('---')
w()
w('## 6. 截图')
w()
w('全部截图来自本地构建站点 Chromium 实拍（未修图）。`shots/after-*` 为 390×844 与 1440×900 各 8 张，另含 768/820 舆图证据与 before 关键 3 组对比。')
w()
w('| 画面 | 390×844 | 1440×900 |')
w('|---|---|---|')
shots390 = ['title','map','map-hud-more','event-long','event-result','panel-bio','panel-codex','title-settings']
for s in shots390:
    w(f"| {s} | `shots/after-{s}-390x844.png` | `shots/after-{s}-1440x900.png` |")
w()
w('补充证据：`shots/after-map-768x900.png`、`shots/after-map-820x900.png`（符山遮挡）；before 对比：`shots/before-title-390x844.png` / `before-title-1440x900.png`、`before-map-*`、`before-event-long-*`。')
w()
w('**390×844 关键截图**')
w()
for s in ['title','map','map-hud-more','event-long','event-result','panel-bio','panel-codex','title-settings']:
    w(f'![after-{s}-390](shots/after-{s}-390x844.png)')
w()
w('**1440×900 关键截图**')
w()
for s in ['title','map','map-hud-more','event-long','event-result','panel-bio','panel-codex','title-settings']:
    w(f'![after-{s}-1440](shots/after-{s}-1440x900.png)')
w()
w('**重叠证据**')
w()
w('![after-map-768](shots/after-map-768x900.png)')
w('![after-map-820](shots/after-map-820x900.png)')
w()

# §7 repro
w('---')
w()
w('## 7. 交付物、复跑与证据')
w()
w('- 报告：`deliver/A-18R/REPORT_A-18R.md`')
w('- 脚本：`scripts/build_sites.mjs`、`scripts/audit_a18r.py`、`scripts/check_panel_overlay.py`、`scripts/make_report.py`、`scripts/run_all.sh`')
w('- JSON：`results/touch-390-after.json`、`touch-390-before.json`、`matrix-after.json`、`matrix-before.json`、`readability-after.json`、`readability-before.json`、`hotspots-after.json`、`hotspots-before.json`、`panel-overlay-after.json`、`panel-overlay-before.json`、`summary.json`')
w('- 截图：`shots/` 共 24 张（after 18 张 = 390/1440 各 8 + 768/820 各 1；before 6 张 = 390/1440 各 3）')
w('- 复跑：`bash deliver/A-18R/scripts/run_all.sh /workspace/repo /tmp/a18r /tmp/a18r-deps/node_modules`；端口仅用 `8812/8813`，拒绝 `4042/3003`。')
w('- 测量分支：`measure/A-18R`（`origin/lingxu/integration` @ `8f0f71f` merge `origin/deliver/I-01` @ `ec46ae8`）；交付分支：`deliver/A-18R`；**未修改任何源码文件**，仅新增 `deliver/A-18R/` 交付物。')
w('- Token 仅经临时 `GIT_ASKPASS` + 环境变量传入，未写入 remote URL / 报告 / JSON / 日志，脚本用后删除。')
w()

# §8 limits
w('---')
w()
w('## 8. 未做 / 限制')
w()
w('- 无真机（Android/iOS）与 Win10/11 Firefox/Edge 实测；本轮为 headless Chromium 390×844 及七档宽度。')
w('- 附属 3D 页（panorama / shijing / yujian / petal2d）只做初始可见态触控清点，未遍历其内部面板/画册/全部按钮；`petal2d` 为冻结实验页（缩放舞台），其 13–15px 按钮按实测记录但不作为主线阻塞项。')
w('- 面板状态以首次打开为准（部分面板内容随随机命格/初始存档变化，个别按钮数量 before/after 可有 ±1 差异）；I-01 未改面板样式，面板类 <44 多为存量。')
w('- 对比度按截图背景像素中位数 + WCAG 合成计算；半透明多层/文字抗锯齿未逐像素计，数值精确到 0.01。')
w('- 发现的 P0/P1/P2 均只记录，未修改源码。')

(ROOT/'REPORT_A-18R.md').write_text('\n'.join(L)+'\n', encoding='utf-8')
print('wrote', ROOT/'REPORT_A-18R.md', 'and summary.json', 'lines', len(L))
