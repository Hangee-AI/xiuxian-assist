# REPORT_P-28 · 音频方案（BGM 10 段 / 授权来源 / 接入映射 / 音量与循环 / 回退）

- 卡：W4 第四轮 **P-28** ｜ 轨：P（包装 / 资产） ｜ 分支：`deliver/P-28`
- 基线：`origin/main` @ `e2a579f855abb25b8d25cf6ee419ed5e54525e8c`（2026-12-16 `git fetch origin && git reset --hard origin/main`；较派单所写 `6260ed4` 更新，以最新 `origin/main` 为准）
- 交付（**仅此 2 个，均为文档**）：
  - [docs/packaging/P-28-audio-plan.md](../packaging/P-28-audio-plan.md)（主交付：10 段 BGM 规格 + 授权来源 + 接入映射 + 音量/循环规范 + 回退）
  - [docs/handoff/REPORT_P-28.md](REPORT_P-28.md)（本文件）
- 性质：**只写文档**。未改 `src/`、`*.html`、`README.md`、`scripts/`、P-06/P-02/P-04/P-24 或其他文档；不跑 `build-*` / `vite` / `release-check` / `publish.sh`；不部署、不 push `main`。
- 上游口径：沿用 [A-21-rights-ledger.md](../packaging/A-21-rights-ledger.md) v2 与 P-24 授权台账 `docs/packaging/P-24-rights-ledger.md`（本轮已交、待 lead 合入），不另起编号、不把未确认写成已确认。

---

## 1. 完成内容（逐条对卡面 / 用户要求）

| 要求 | 交付位置 | 状态 |
|---|---|---|
| BGM 8–10 段规格（时长/情绪/循环点/命名） | P-28 §1 总表（10 段：P0 8 + P1 2），每行含 ID/文件名/优先级/目标时长/BPM/调式/情绪/配器/循环点/授权状态；§2 给出可直接搜索/生成/采购的检索词与英文生成提示词 | **已交** |
| 授权来源 | P-28 §0.1 四级状态图例、§2.3 可点渠道、§3 单曲四问验收 + `asset-receipts/audio/` 落盘 + P-24 裁决 A/B/C 用法 + AI 披露同步规则 | **已交** |
| 接入映射（场景/章节） | P-28 §4：4 章代码 + G-11「台上」目标、现有页面/场景 id、每曲触发行、现状 vs 期望、待接代码钩子；另列 secret-realm/abyss/dungeon/petal/walk 边界 | **已交** |
| 音量与循环规范 | P-28 §5：代码事实（设置键/总线/0.85 留白/淡入淡出/跨页续播/看门狗/秘境 0.28·0.06/入场 0.55）、混音目标表、生命周期规则、母带与接缝规范、10 项验收清单 | **已交** |
| 回退方案（现有曲目复用表） | P-28 §6：A-01～A-23 全量复用定位表 + 10 曲 L1/L2/L3 回退矩阵 + 回退层级与发布门禁 + 下架/替换顺序 | **已交** |
| 标清「来源待确认」vs「可直接复用已入库曲目」 | 10 段新曲全部标「新曲 · 来源待确认」；A-01～A-10 全部标「已入库 · 授权未确认（不能称可商用）」；只有 A-11/A-21/A-22 标「自有 · 可直接复用」；全文无未授权音频被写成可商用 | **已交** |
| `bgm-6` 疑似 `tiyuan-01` 重复 | §0、§6.1（同为 2,620,021 B）、§6.4（完整工作区 sha256 比对与去重）、§7 待 lead 定四处写明；不编入正式槽位或首选回退 | **已交** |
| 交付 `deliver/P-28` + 报告 + bundle 到共享盘 | 本分支 + 本报告 + `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-28/`（bundle / BUNDLE.txt / 文件副本）；SHA 见 `BUNDLE.txt` | **已交**（见 §6） |

---

## 2. 关键结论（先看五条）

1. **10 段规格齐全，可直接找人做**：`bgm-title` / `bgm-gate` / `bgm-inner` / `bgm-foot` / `bgm-well` / `bgm-trial` / `bgm-battle` / `bgm-secret` / `bgm-abyss` / `bgm-ending`；每段 1:45–3:00、BPM/调式/配器/循环点/检索词/英文提示词/文件名齐全；10 段总长约 25 分 40 秒、约 21.6 MB（≤25 MB 目标）。
2. **授权状态不糊弄**：10 段新曲全部「来源待确认」；现有 8 首主曲库 + 2 首心渊曲（A-01～A-10）全部「已入库 · 授权未确认」，不能声明可商用；可直接复用的只有 A-11 `intro-amb`、A-21 合成音效、A-22 合成古琴。回退分 L0–L3，发布兜底走 L2/L3，不把旧曲当清权曲发。
3. **`bgm-6` 风险单列**：A-21 v2 / P-24 已认定 `bgm-6` 无 `JOBS` 映射且与 `tiyuan-01` 同为 2,620,021 B；本文不把它编入任何正式曲目或首选回退，要求完整工作区 sha256 比对后再去重。
4. **接入映射照实写现状**：`src/bgm.js` 目前 6 首随机日常曲，标题页无 BGM（`index.html` 视频 `muted`、`src/main.js` 无 bgm import），`setMode('battle')` 在 `src/` 0 调用（`battle.mp3` 实际不播，P-06 P0-2），`shijing` 只有程序化环境声不加载文件 BGM，心渊/秘境四图/后山 hub 是保留页；均标「待接」与对应代码钩子，不宣称已实现。
5. **和第四轮联动点明确**：斗法曲接线归 G-02/G-09；场景曲切换/淡入淡出归 G-09；标题曲/心渊曲是否进 1.0 与预算、采购方式、`bgm-6` 去重、AI 披露句同步等 11 项列「待 lead 定」。

---

## 3. 改前 → 改后（口径与交付）

| 指标 | 改前（HEAD `e2a579f`） | 改后（P-28） | 说明 |
|---|---:|---:|---|
| 新 BGM 规格文档 | 无（仅有 P-06 现状盘点，无 8–10 段新曲规格） | **10 段完整规格**（8 P0 + 2 P1） | 卡面要求 8–10 段 |
| 每段可执行 brief（检索词 + 生成提示词 + 配器 + 循环点） | 0 | **10/10** | 可直接搜索/生成/采购 |
| 每段授权状态标注 | 未逐段标 | **10/10 标「新曲 · 来源待确认」** | 不写可商用 |
| 现有曲目复用表 | 散在 P-06 / A-21 | **A-01～A-23 一表对位**（19 文件 + 4 非文件） | 含体积旁证与 A-21 编号 |
| 回退方案 | 仅「放不了回退合成古琴」的代码事实 | **四层回退（L0–L3）+ 10 曲矩阵 + 发布门禁** | L2 自有资产可发布兜底 |
| 接入映射 | 无 | **10 曲 → 页面/章节/场景/代码钩子**，含 secret-realm/abyss/dungeon/petal 边界 | 现状与期望分开 |
| 音量与循环规范 | 散在代码与 P-06 | **总线公式 + 相对增益表 + 母带/接缝规范 + 10 项验收** | 含 P-06 P2-1 淡出叠空档修正 |
| `bgm-6` 疑似重复 | A-21 v2 / P-24 已记 | 本方案**排除出正式槽位与首选回退**并列入待拍板 | 不重复计为独立第 6 首 |

---

## 4. 授权合规自检（重点）

| 检查项 | 结果 | 依据 |
|---|---|---|
| 是否把未授权音频写成可商用 | **否** | 10 新曲=来源待确认；A-01～A-10=授权未确认；仅 A-11/A-21/A-22 标自有可直接复用 |
| 是否沿用 A-21 v2 / P-24 的 19 项未确认口径 | **是** | 音频 19 项 A-01～A-10、A-12～A-20 在 P-28 §6.1 逐项列出；未改编号 |
| `bgm-6` 是否处理 | **是** | 标「疑与 `tiyuan-01` 同一文件（2,620,021 B）」，不编入正式槽位/首选回退，待 sha256 |
| 是否虚构发行商/授权关系 | **否** | 无任何发行商、平台授权背书；§2.3 注明平台仅检索起点、不作整体商用背书 |
| 是否声称已配音/有真人配音 | **否** | 旁白仍按 P-24 R4：A-12～A-19 未确认，不对外称有配音；BGM 方案未涉及宣称 |
| 是否改 AI 披露口径 | **否（未改正文）** | §3.3 说明若新曲为授权非 AI 曲需由 lead 同步 P-02/P-04；当前未改任何旧文档 |
| 是否改源码 / 跑构建 / 部署 / push | **否** | 仅新增 2 个文档；未跑 build-* / vite / release-check / publish.sh；未 push |

---

## 5. 自检输出（脚本可复跑）

自检项：① 相对链接全部存在；② §1 曲目行数 = 10；③ 每段有 9 列且授权状态非空；④ 全文状态统计中无「可商用」误标；⑤ 关键旧文件/编号全覆盖（A-01～A-23）；⑥ `bgm-6` 与 `tiyuan-01` 重复提示存在。

```bash
python3 - <<'PY'
import re, os
files=['docs/packaging/P-28-audio-plan.md','docs/handoff/REPORT_P-28.md']
all_rel=0; all_missing=[]
for p in files:
    s=open(p,encoding='utf-8').read()
    body=re.sub(r'```[\s\S]*?```','',s)
    links=re.findall(r'\[[^\]]*\]\(([^)]+)\)',body)
    checked=0; missing=[]
    for l in links:
        if l.startswith(('http://','https://','mailto:','#')): continue
        path=l.split('#')[0]
        if not path: continue
        checked+=1
        full=os.path.normpath(os.path.join(os.path.dirname(p),path))
        if not os.path.exists(full): missing.append((l,full))
    all_rel+=checked; all_missing+=missing
    print(f'{p}: relative_links={checked} missing={len(missing)}')
print('TOTAL relative_links=%d missing=%d'%(all_rel,len(all_missing)))
s=open(files[0],encoding='utf-8').read()
sec=s.split('## 1. BGM 10 段规格总表')[1].split('### 1.1')[0]
rows=[ln for ln in sec.splitlines() if re.match(r'^\| \d+ \| `bgm-',ln)]
bad=[]
for ln in rows:
    cols=[c.strip() for c in ln.strip().strip('|').split('|')]
    if len(cols)!=10 or not cols[-1]: bad.append((cols[1] if len(cols)>1 else '?',len(cols),cols[-1] if cols else ''))
print('cue_rows=%d bad_rows=%d'%(len(rows),len(bad)))
print('new_pending=%d old_unconfirmed=%d own_reuse=%d'%(
    s.count('新曲 · 来源待确认'), s.count('已入库 · 授权未确认'), s.count('自有 · 可直接复用')))
for k in ['bgm-6','tiyuan-01','2,620,021','A-01','A-23']:
    print('contains',k, k in s)
for p in files:
    lines=open(p,encoding='utf-8').read().splitlines()
    badt=[]; i=0
    while i < len(lines)-1:
        if lines[i].startswith('|') and re.match(r'^\|[\s\-:|]+\|$', lines[i+1].strip()):
            n=len(lines[i].strip().strip('|').split('|')); j=i+2
            while j < len(lines) and lines[j].startswith('|'):
                c=len(lines[j].strip().strip('|').split('|'))
                if c!=n: badt.append((j+1,n,c))
                j+=1
            i=j
        else: i+=1
    print(p,'bad_table_rows=',len(badt))
PY
```

实际输出（2026-12-16，本分支工作区复跑）：
```text
docs/packaging/P-28-audio-plan.md: relative_links=66 missing=0
docs/handoff/REPORT_P-28.md: relative_links=3 missing=0
TOTAL relative_links=69 missing=0
cue_rows=10 bad_rows=0
new_pending=14 old_unconfirmed=4 own_reuse=5
contains bgm-6 True
contains tiyuan-01 True
contains 2,620,021 True
contains A-01 True
contains A-23 True
docs/packaging/P-28-audio-plan.md bad_table_rows= 0
docs/handoff/REPORT_P-28.md bad_table_rows= 0
```

> 说明：`new_pending` 等为正文短语出现次数（含 §0/§3.4/§6.2 等处的重复表述），不是曲目行数；曲目行数看 `cue_rows=10`。未运行 `build-*` / `vite` / `release-check` / `publish.sh` / 浏览器实机（文档卡；clone 无 `public/` / `assets/` / `dist/` / `node_modules`）。

---

## 6. 交付与 bundle

- 分支：`deliver/P-28`（基于 `origin/main` @ `e2a579f`）
- 实际 HEAD 与提交 SHA：以同目录 `BUNDLE.txt` 和 `git log -1 deliver/P-28` 为准
- bundle 路径：`/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-28/P-28.bundle`
- bundle ref：`refs/heads/deliver/P-28`
- bundle 类型：thin（接收方本地需已有 base `e2a579f`）
- bundle `sha256` / `size_bytes`：见 `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-28/BUNDLE.txt`
- 推送：本环境无 GitHub 凭据 / 不推公开镜像；交付走共享盘 bundle。
- 应用命令（在已含 base `e2a579f` 的仓库）：
  ```bash
  git fetch /trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-28/P-28.bundle refs/heads/deliver/P-28:deliver/P-28
  git checkout deliver/P-28
  ```

---

## 7. 残留 / 待 lead 定

1. **10 段 vs 8 段**：`bgm-title` / `bgm-abyss` 是否本轮做；砍到 8 段是否接受标题静默、心渊 L2 合成回退。
2. **采购方式**：委托买断原创 / 免版税订阅 / CC0-CC-BY / AI 生成；预算与署名口径；若改为非 AI 授权曲，需同步改 P-02 §4-Q7 / P-04 §2 的 BGM 披露句。
3. **旧 BGM 处置**：8 首主曲库 + 2 首心渊曲补凭证还是直接替换；是否接受先发 L2 合成古琴版本。
4. **`bgm-6` / `tiyuan-01` 去重**：完整工作区给两文件 sha256/时长；同一则从 `TRACKS`/心渊引用去重（代码卡）。
5. **标题页是否要有声音**：现状视频 `muted`、标题无 BGM；若启用 `bgm-title` 是否同时接 `intro-amb`（与 P-06 §11 同题）。
6. **心渊 / 后山 hub / 秘境四图是否进 1.0 包**：README 标保留未上线；不进包则 `bgm-abyss` 可只在仓库。
7. **「台上」五幕与代码 4 章的对应**：与 G-11 文案统一。
8. **斗法曲接线归属**：`setMode('battle')` 随 G-02 还是 G-09；不接则先改设置文案（P-06 P0-2）。
9. **CC-BY 署名位置**与是否需要独立 Credits 面板。
10. **`bgm-ending` 一次性 vs 循环**：现 `playEnding` 不循环；大限页停留久是否改低音量循环需拍板。
11. **旧曲从发行包移除时点与打包复跑**：逐段替换还是全量到齐后移除；`slim-manifest` / 打包脚本由谁复跑。

**文件层不可核**：仓库快照无音频实体，10 段新曲尚未制作/采购，现有曲目时长/响度/循环接缝/是否与旁白叠音仍须完整工作区实测；本报告与方案只按代码与 `slim-manifest` 字节旁证记录。
