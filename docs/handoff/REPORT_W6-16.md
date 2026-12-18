# REPORT_W6-16 · 试玩执行包 v2 + 分析模板

- 日期：2026-12-18
- 分支：`deliver/W6-16`
- 交付提交：`f71f2b7`（`docs(W6-16): 试玩执行包 v2…`）；已 `git push -u origin deliver/W6-16`，`git ls-remote` 核对远端 tip 为 `f71f2b7f51ccc91d1a20ead85595a0365feb0aaa`（本行回填提交紧随其后，不影响包内容）。
- 基线：`origin/main` = `d73fd8c`（文档提交 `df151f0`；`package.json` 版本 `0.4.0`）
- 任务卡：`docs/handoff/DISPATCH_W6_1_0RC.md` §4.2 W6-16；拍板 `docs/handoff/RULINGS_2026-12-18.md`；`LEAD_NOTES.md` 顶部。
- 性质：只写文档与可填写模板；**未改源码、未跑 build-*/vite/release-check/publish.sh、未部署、未 push main**。
- 数据状态：**真人记录 0 / 5，BLOCKED**；本包不含任何模拟数据、示例数字、预填结果或编造反馈。

---

## 0. 结论

- **材料交付：PASS（可直接执行）**。30/60 分钟主持脚本、可打印 + 可填电子记录表、安装运行说明、合规隐私、5 人回收/归因/结论模板齐备；P-21 与 P-21-w5 的关系已收口为“一份主文档 + 历史引用”。
- **真人试玩：BLOCKED（0/5）**。5 名真人、录屏设备、场地由用户组织/提供；AI 不冒充、不造数据。
- **残留缺口**：0.4.0 离线包需 lead 在完整工作区重打并提供（本包不含 zip；最近记录为 0.3.0 口径，不能冒充 0.4.0）；报酬/年龄/保存期/主持记录人/owner 指派等待拍板。

---

## 1. 改动文件（仅 docs）

| 文件 | 状态 | 行数 | 说明 |
|---|---|---:|---|
| `docs/packaging/P-21-playtest-kit.md` | 重写为 v2 主文档 | 181 | 包索引、已备/缺什么、一页纸流程、六份文件怎么用、执行前检查、归档约定、事实边界与待拍板 |
| `docs/packaging/P-21-v2/01-host-script.md` | 新增 | 165 | 邀请话术（113/104 字）、30/60 分钟主持脚本、开场逐字稿、观察点、何时不提示、访谈 5 问 |
| `docs/packaging/P-21-v2/02-record-sheet.md` | 新增 | 111 | 可打印记录表（首卡时间、卡点数、放弃点、结局、愿再来、界面/文本主观分、卡点记录、访谈原话） |
| `docs/packaging/P-21-v2/02-record-sheet.html` | 新增 | 497 | 可填电子版：本机 `localStorage`、保存/导出 JSON/CSV/导入/打印/清空；不联网 |
| `docs/packaging/P-21-v2/03-install-and-run.md` | 新增 | 88 | 线上地址、离线包说明、推荐浏览器/视口、FAQ；不要求玩家装 Node |
| `docs/packaging/P-21-v2/04-consent-and-privacy.md` | 新增 | 164 | 知情同意书、录屏/截图/录音另签授权、数据只留本机说明、主持人合规清单 |
| `docs/packaging/P-21-v2/05-recovery-and-analysis.md` | 新增 | 251 | 5 人汇总成一张表、中位数/指标口径、P0/P1/P2 归因、返修 owner 映射、一页结论表、数据空缺声明 |
| `docs/packaging/P-21-v2/05-summary-template.csv` | 新增 | 6 | 33 列 × 5 行空表（P01–P05，状态 BLOCKED） |
| `docs/packaging/P-21-w5-playtest-host-kit.md` | 加历史引用横幅 | +2 | 标明已被 v2 取代，仅历史参考 |
| `docs/handoff/review/W5-playtest/README.md` | 加历史引用横幅 | +2 | 标明回收模板已被 v2 取代 |
| `docs/handoff/REPORT_W6-16.md` | 新增 | 本文件 | 交付报告 |

> 源码/配置/构建脚本改动：**0**。`src/`、`README.md`、`package.json`、`scripts/` 一行未动。

---

## 2. 包内清单与每份怎么用

| # | 文件 | 给谁 | 怎么用 |
|---:|---|---|---|
| 1 | `docs/packaging/P-21-playtest-kit.md` | 主持人/lead | 先看 §0 已备/缺什么；按 §1 一页纸跑 30 分钟版；按 §2 找对应文件 |
| 2 | `docs/packaging/P-21-v2/01-host-script.md` | 主持人（内部） | §1 复制邀请话术；§2 念开场；§3/§4 按 30/60 分钟时间轴执行；§5 访谈 5 问；§6 何时不提示/必须介入 |
| 3 | `docs/packaging/P-21-v2/02-record-sheet.md` | 主持人（打印） | A4 纵向打印 1 张/人；现场手写；必填 5 项核心 + 界面/文本分 |
| 4 | `docs/packaging/P-21-v2/02-record-sheet.html` | 主持人（电子） | Chrome/Edge 打开直接填；点“保存本机”“导出 JSON/CSV”；可“打印”；数据只在本机 |
| 5 | `docs/packaging/P-21-v2/03-install-and-run.md` | 主持人 + 玩家 | 线上地址 <https://xiuxian1-a10.pages.dev/>；离线包现状与用法；Chrome/Edge + 1440×900/1920×1080；FAQ；玩家不用装 Node |
| 6 | `docs/packaging/P-21-v2/04-consent-and-privacy.md` | 玩家 + 主持人 | 每位玩家签参加同意；录屏/录音另签；数据只留本机说明；合规检查清单 |
| 7 | `docs/packaging/P-21-v2/05-recovery-and-analysis.md` | 主持人/lead | 5 份收齐后誊抄到 §2 汇总表；按 §3 算指标；按 §4 做 P0/P1/P2 归因与 owner；按 §5 出一页结论 |
| 8 | `docs/packaging/P-21-v2/05-summary-template.csv` | 主持人/lead | Excel/WPS 打开，P01–P05 5 行空表；33 列与记录表/汇总表一致 |

**玩家可见 vs 主持人内部**：邀请话术、同意书、录屏授权、记录表自评项可给玩家；主持脚本、观察栏、汇总/归因模板是主持人内部页，不要整份转发。

---

## 3. 复跑 / 打印方式

### 3.1 打印

- 记录表（打印版）：打开 `docs/packaging/P-21-v2/02-record-sheet.md`，用任意 Markdown 打印（A4 纵向，2 页）；或直接用浏览器打开 `02-record-sheet.html` 点“打印”（已写 `@page A4 portrait`，第 2 页从“E. 结束访谈 5 问”起分页）。
- 知情同意/录屏授权：打开 `04-consent-and-privacy.md` 打印 §1/§3（每人各 1 张）；签字可用昵称/编号。
- 主持脚本：打印 `01-host-script.md` 主持人自用；玩家任务不需要打印（脚本里没有给玩家的机制说明）。
- 汇总模板：`05-recovery-and-analysis.md` 打印 §2/§4/§5；或填 `05-summary-template.csv`。

### 3.2 电子记录表操作

1. 用 Chrome/Edge 打开 `docs/packaging/P-21-v2/02-record-sheet.html`（本地文件即可，不需要服务器）。
2. 选编号 `P01`–`P05`，填写表头与 A–G 各节。
3. 点 **保存本机**（写入本机浏览器 `localStorage`，键 `lingxu.playtest.v2.records`）。
4. 全部结束后点 **导出 JSON** 备份；点 **导出 CSV** 可给 `05` 汇总。
5. 换电脑/清缓存会丢本页记录；请导出备份。本页不联网、不上传。

### 3.3 复跑自检（本次实际执行）

```bash
# 1) 文件与行数
wc -l docs/packaging/P-21-playtest-kit.md docs/packaging/P-21-v2/*

# 2) 邀请话术字数 / CSV 列数 / 主文档必备项
python3 - <<'PY'
import re, pathlib, csv
p=pathlib.Path('docs/packaging/P-21-v2/01-host-script.md').read_text()
for i,b in enumerate(re.findall(r'```text\n(.*?)\n```',p,re.S)[:2],1):
    s=b.strip(); print(f'invite{i}: chars={len(s)} han={len(re.findall(r"[\u4e00-\u9fff]",s))}')
rows=list(csv.reader(open('docs/packaging/P-21-v2/05-summary-template.csv',encoding='utf-8')))
print('csv rows/cols:',len(rows), set(len(r) for r in rows))
PY

# 3) HTML 内嵌 JS 语法检查
python3 - <<'PY'
import re, pathlib
h=pathlib.Path('docs/packaging/P-21-v2/02-record-sheet.html').read_text()
pathlib.Path('/tmp/record-sheet.js').write_text(re.search(r'<script>(.*)</script>',h,re.S).group(1))
PY
node --check /tmp/record-sheet.js

# 4) 无头 Chrome 加载电子记录表，确认 JS 初始化
/usr/bin/google-chrome-stable --headless=new --no-sandbox --disable-gpu \
  --virtual-time-budget=2000 --dump-dom \
  "file:///workspace/docs/packaging/P-21-v2/02-record-sheet.html" > /tmp/record-dom.html 2>/tmp/record-chrome.log
grep -o '当前 P01[^<]*' /tmp/record-dom.html
```

**本次原始输出**

```text
invite1: chars=113 han=81
invite2: chars=104 han=79
csv rows/cols: 6 {33}
JS_SYNTAX_OK
当前 P01：无已保存记录
```

- 无头 Chrome 日志中仅 DBus 环境错误（容器无 system bus），无 `Uncaught` / `TypeError` / `SyntaxError`。
- `git diff --stat df151f0 -- docs`：仅 `P-21-playtest-kit.md`、`P-21-w5-playtest-host-kit.md`、`W5-playtest/README.md` 与新增 `P-21-v2/`、`REPORT_W6-16.md`；`src/` 0 改动。
- 主文档必备项检查全部 `True`：首卡时间、卡点数、放弃点、结局、愿不愿意再来一局、界面主观分、文本主观分、数据只留本机、知情同意、录屏、P0、P1、P2、返修 owner、5 名真人、录屏设备、场地、BLOCKED、0 / 5。

---

## 4. 已备什么 / 缺什么

### 4.1 已备

- 30 分钟版 + 60 分钟版主持脚本（邀请、开场、观察点、时间节点、不提示规则、访谈 5 问）。
- 可打印记录表 + 可填电子记录表（本机保存/导出 JSON/CSV/打印）。
- 安装运行说明（线上地址、离线包现状与用法、浏览器/视口、FAQ、不要求玩家装 Node）。
- 合规与隐私（知情同意、录屏另签授权、数据只留本机）。
- 回收与整理模板（5 人 → 一张表、指标口径、P0/P1/P2 归因、返修 owner 映射、一页结论、数据空缺声明）。
- P-21 主文档 + W5 历史引用关系收口。

### 4.2 缺什么（需用户/lead 补）

| 缺口 | 现状 | 谁来做 |
|---|---|---|
| **5 名真人** | **0 / 5，BLOCKED** | 用户组织；AI 不冒充、不造数据 |
| **录屏设备/软件** | 未备；没有也可只做文字记录 | 用户/主持人；仅对另签同意者录屏 |
| **场地与设备** | 未备；需安静环境 + 桌面电脑 + Chrome/Edge + 1440×900/1920×1080 | 用户/主持人 |
| 0.4.0 离线包 | 本包不含 `lingxu-playable.zip`；仓库不含 `dist/`/素材；最近记录是 0.3.0 口径（INT18），不可冒充 0.4.0 | lead 在完整工作区重打并提供 |
| 报酬/答谢 | 未定（本包不写金额） | 用户/lead |
| 主持/记录人员 | 未定（可一人兼任或两人） | 用户/lead |
| 同意书联系人、年龄门槛、保存期 | 留空/待定 | 用户/lead |

---

## 5. 残留待拍板

1. **线上版本与开测时间**：按 `R-W5B2` 线上为 `v0.4.0`（本包核对 2026-12-18 首页 HTTP 200、入口 JS `index-CKLlvKrh.js` 一致）；测前若版本变化是否停测？
2. **0.4.0 离线包**：谁重打、如何分发、是否含双击入口；本包不编造路径。
3. **年龄门槛**：维持 18+ 还是放宽（放宽需监护人同意条款）。
4. **报酬/答谢**：是否提供、金额/形式。
5. **录屏/录音保存期**：90 天是否可接受；谁保管；是否需加密盘。
6. **主持与记录**：一人兼任还是两人分工。
7. **有效样本口径**：建议“完成参加同意 + 实际自由玩 ≥10 分钟 + 记录表至少一份可用”；是否认可。
8. **30 分钟版 vs 60 分钟版**：首轮用哪版（建议先 30 分钟版；60 分钟场单列，不混算中位数）。
9. **返修 owner 指派**：`05` 的 owner 为角色/卡号建议（lead / W6-06/01 / W6-04 / W6-07 / W6-10 / W6-11 / W6-15 / W6-16），最终由 lead 指派到人。
10. **原话进报告**：去标识原话是否允许进后续分析/报告。

---

## 6. 玩家可见变化

- **无直接游戏内变化**（本卡只交文档/模板，未改源码）。
- 间接：用户拿到即可直接组织 5 人首轮试玩；记录表电子版可本机填写并导出 JSON/CSV；汇总模板把 5 人记录收成一张结论表并按 P0/P1/P2 指向返修 owner。

---

## 7. 局限与未做

- 未组织真人试玩、未收集任何真人记录（0/5）；无任何真人时间点、评分、原话或结论。
- 未生成 0.4.0 离线包（仓库不含 `dist/` 与素材；未跑 build/pack）；离线包用法按“拿到 lead 提供的包后”写。
- 未跑 `build-*` / vite / `release-check` / `publish.sh`；未部署；未 push `main`。
- 未改 `src/`、`README.md`、`package.json`、`scripts/`。
- 记录表电子版只用无头 Chrome 验证了加载与 JS 初始化；未做真实打印/导出文件的跨设备测试（导出逻辑为浏览器本地 Blob 下载，需主持人现场点一次确认）。
- 5 人样本只做方向判断；不推断总体、销量、愿望单或定档结论。
