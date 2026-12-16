# REPORT_H-04Y · H-04X 四族结局 CG 接入（结局 / 大限 / 图鉴 CG 页）

**碰热文件**：`src/scenes.js`、`scenes.html`（仅 H-04Y 结局 CG 接入与样式；未碰 `src/life.js`、`src/codex.js`、`src/main.js`、`index.html`、`src/pano.js`，未改任何结局判定逻辑与数据）。

- 日期：2026-12-17
- 分支：`deliver/H-04Y`（切自基线 `deliver/H-04X` @ `7864fd3`）
- 实现提交：`65ffb3b`（`feat(H-04Y): 接入 H-04X 四族结局 CG（横竖画幅 / 缺图回退 / 图鉴已见未见）`）
- 范围：把 H-04X 落在 `public/assets/endings/` 的 4 族 8 张图真正接进 大限页 / 离山页 / 渡劫台结局视图 / 图鉴 CG 页；未重画图、未改 `src/life.js` 判定、未动事件/人物/账本数据、未跑 `build-*` / `vite` / `release-check` / `publish.sh`。

---

## 给用户的三行话（请用户转给 lead）

- 交了：四族结局 CG 已接入 `showDeath`、`showDeparture`、渡劫台雷落定局页与「若此刻收场」预告，横屏走 1920×1080、≤640 竖屏走 `-portrait.jpg`（`picture` + `srcset` + `loading="lazy" decoding="async"`）；缺图回退到渐变 + 族名/判词占位，不空框不裂图；图鉴 CG 页新增「结局四族」四格并标「已见/未见」，终局结算时记 `cgSeen`。
- 自检：`node --check src/scenes.js` 通过；十二项门禁全绿（validate 0 ERROR/2 WARN · ledger 222 · duel 115 · alchemy 125 · shijing 125 · fates 87 · codex 80 · actions 75 · first-hour 88/0/1 · endings 41 · save 15 · check-chain 0）；1440/390 各 4 族共 8 张验收图；14 个结局/大限分支映射实测全 PASS，缺图拦截回退实测 PASS。
- 想请 lead 定：12 结局多于四族，`还/推/账/魔/井/灯/传` 等子族按最近族归并（映射表见 §2，未覆盖子族已单列）；「若此刻收场」预告页不记「已见」，只有终局结算/雷落定局才记；后续 `endings-3` 的 `heir_legacy`/`hidden_true` 尚未进代码，暂未映射。

---

## 1. 做了什么

1. **读代码确认真实结局分类（未猜）**：
   - `src/life.js` 的 `endingOf`（11 个 key：`out` / `thunder` / `well` / `lamp` / `demon` / `return` / `push` / `back` / `bound` / `stele` / `nameless`）、`heirEnding`（`heir`）、`deathEnding`（`ending` / `heir` / `unfinished` / `none`）、`recordEnding` / `settleDeath` 与图鉴 12 类；`src/data_road.js` 的 `dieBy` 写 `l.deathNote`（山道仇杀/赏金身死）。
   - 代码里没有 `endings-3.md` 的 `heir_legacy` / `hidden_true`（grep 为 0），按现有 12 结局 + 非结局大限处理。
2. **`src/scenes.js` 新增唯一接入开关 `ENDING_CGS` / `ENDING_FAMILY`**：
   - 四族文件映射：`ascend` → `ending-ascend-v1(.jpg|-portrait.jpg)`、`passing` → `ending-passing-v1`、`fall` → `ending-fall-v1`、`retire` → `ending-retire-v1`，目录 `./assets/endings/`；`ready=true`。
   - `endingBanner(family, compact)`：`<picture>` 做横竖画幅切换（`media="(max-width: 640px)"` 走竖屏 `-portrait.jpg`，否则走 1920×1080）；都带 `srcset`（1080w / 1920w）+ `sizes` + `loading="lazy" decoding="async"`，口径同 H-04W。图片失败时 `onerror` 摘掉 `<picture>`，露出底层 `.end-cg-fb` 渐变 + 族名 + 一句判词（不出现空框/裂图）；`ENDING_CGS.ready=false` 或文件缺失也直接走同一渐变占位。
3. **接入所有结局/结算视图**：
   - `showDeath`（大限页）：按 `death.key` → 族；`heir` 走 `passing`；无 key 且 `l.deathNote` 走 `fall`；无 key 自然大限/未竟而终走 `passing`。终局结算时写入 `l.cgSeen['ending_<family>']` 后再 `save()`（同世重开可持久）。
   - `showDeparture`（门后·出 / 一世终）：接入 `ascend` 横幅；`showDeath` 的 `departed` 分支写 `ending_ascend` 已见。
   - `panelTribulation` 雷落定局（`!ok` 且不能重试）：接入 `fall` 横幅并记 `ending_fall` 已见；成功页「若此刻收场」预告接入对应族横幅（只预览，不记已见）。
   - `showDeath` 中原来的 `cgBanner('death', 180)` 已由 `endingBanner(deathCgFam)` 取代。
4. **图鉴 CG 页（`openCodex`）**：
   - 新增「CG · 结局四族（已见 X/4）」四格，每格有 `已见` / `未见` 标：未见只显示「未见 + 族名」不剧透画面；已见显示对应 CG（同样 `<picture>` 竖屏切换、`loading="lazy"`），图片失败落「族名 + 图像暂缺」+ `已见` 标。点已见格按当前视口打开横/竖原图灯箱（`openLightbox`）。
5. **样式（`scenes.html`）**：新增 `.end-cg` / `.end-cg-fb` / `.end-cg-grid` / `.cg-end-cell` / `.cg-end-badge`；桌面 16:9 全幅、≤640 用 4:5 裁幅（`object-position: 50% 68%` 保住人物/灯/剑/屋），矮屏 `max-height` 收高；未改既有选择器。

---

## 2. 映射表（12 结局 + 非结局大限）与未覆盖的结局族

### 2.1 映射表（读代码确认）

| 来源 | key / kind | 名称 | 映射族 | 文件 | 依据 |
|---|---|---|---|---|---|
| `endingOf` | `stele` | 碑 | `ascend` | `ending-ascend-v1` | 雷散站住、名字上碑 |
| `endingOf` | `back` | 回 | `ascend` | `ending-ascend-v1` | 上过台、雷散、碑上有名 |
| `endingOf` | `nameless` | 无名 | `ascend` | `ending-ascend-v1` | 雷散活下来、碑上有名 |
| `endingOf` | `out` | 出 | `ascend` | `ending-ascend-v1` | 门后走出去（离尘/通关） |
| `endingOf` | `bound` | 账 | `ascend` | `ending-ascend-v1` | 渡劫成功但账未清（近似归入） |
| `endingOf` | `demon` | 魔 | `ascend` | `ending-ascend-v1` | 邪门路线渡劫得道（近似归入） |
| `endingOf` | `return` | 还 | `retire` | `ending-retire-v1` | 把道行倒回井里，明说「没有飞升」（近似归入） |
| `endingOf` | `push` | 推 | `retire` | `ending-retire-v1` | 台上换别人，自己活着做内门文书（近似归入） |
| `endingOf` | `well` | 井 | `passing` | `ending-passing-v1` | 不再上台，守井到老（近似归入） |
| `endingOf` | `lamp` | 灯 | `passing` | `ending-passing-v1` | 接灯烧纸到老、寿尽而终（近似归入；画面有灯） |
| `endingOf` | `thunder` | 雷 | `fall` | `ending-fall-v1` | 渡劫失败，雷落身死道消 |
| `heirEnding` | `heir` | 传 | `passing` | `ending-passing-v1` | 未登台、寿终，留下徒弟/后继 |
| `deathEnding` | `none`（无 `deathNote`） | 大限 | `passing` | `ending-passing-v1` | 未渡劫自然寿尽 |
| `deathEnding` | `unfinished` | 大限（三问答完未引雷） | `passing` | `ending-passing-v1` | 寿尽于山上 |
| `deathEnding` | `none` + `l.deathNote` | 身死 | `fall` | `ending-fall-v1` | `data_road.js` 的 `dieBy` 仇杀/赏金身死 |

### 2.2 未覆盖的结局族（先归最近一族，待 lead 定）

四张图只覆盖「飞升/破境成功、寿尽坐化、陨落/身死、归隐/寻常一世」四族；现有 12 结局里以下子族**没有独立画面**，本轮先归到最近族并在此列出：

- **账 `bound`**：渡劫成功但账未清 → 暂归 `ascend`（若后续独立 CG，建议「碑前空处 + 旧账页」）。
- **魔 `demon`**：邪道得道 → 暂归 `ascend`（若独立 CG，建议「雷云下人影 + 青火」）。
- **还 `return`**：封井还道、没有飞升 → 暂归 `retire`。
- **推 `push`**：替人登台、自己在台下活着 → 暂归 `retire`。
- **井 `well` / 灯 `lamp`**：渡劫后留守到老，介于归隐与寿尽之间 → 暂归 `passing`。
- **传 `heir`**：寿尽 + 传承 → 暂归 `passing`。
- **无 key 自然大限 / 未竟而终**：暂归 `passing`。
- **山道 `deathNote` 身死**：与「雷」同归 `fall`（画面是冷山石阶 + 断剑，不画血/尸体，契合）。
- **未来 `endings-3.md` 的 `heir_legacy`（承）/ `hidden_true`（真）**：当前 `src/` 无代码，未映射；若后续进代码，建议 `heir_legacy → passing`、`hidden_true → ascend`，待 lead 定。

---

## 3. 自检原始输出（逐字粘贴）

### 3.1 `node --check` 与十二项门禁

```text
$ node --check src/scenes.js
node --check OK

=== validate-content ===
   chatan     新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
exit=0

=== test-ledger ===
PASS L14b 老档未露面 新动作置灰 · got=false want=false
PASS L14c 老档原四动作不变 · got=false/false/true/true want=false/false/true/true
PASS L15 情转手后 who=青梧 · got=qingwu want=qingwu
PASS L15b 转手不算清账 · got=0 want=0

===== 222 PASS / 0 FAIL =====
exit=0

=== test-duel ===
PASS Ⅵ-1 五个种子都 ≥2 场 · 最少 7 场
PASS Ⅵ-2 单场回合数在 1–5 · 均 4.7 回合（38 场）
PASS Ⅵ-3 首世斗法有胜有负或能收场 · 胜28 负10
PASS Ⅵ-4 首世见过的对手种类 ≥2 · sect_mate、robber、bounty_hunter、beast_ape、mirror_self、inner_demon

===== 115 PASS / 0 FAIL =====
exit=0

=== test-alchemy ===
PASS Ⅶ-1 五个种子全都 ≥2 次 · 3/3/3/3/3
PASS Ⅶ-2 首世有炼成（不是全炸） · 3/2/3/3/3
PASS Ⅶ-3 首世炉次区间 · 最少 3 · 最多 3
PASS Ⅶ-4 第 16 炉后第 17 炉被拦 · got=[16,0]

===== 125 PASS / 0 FAIL =====
exit=0

=== test-shijing ===
PASS Ⅷ-3 结算数值健康（无 NaN/负数）
PASS Ⅷ-4 入山次数统计正确
PASS Ⅷ-5 同种子结果可复现 · got=[3,null,12,4]
PASS Ⅷ-6 今日风顺不是写死一条路 · abyss/deep/burn

===== 125 PASS / 0 FAIL =====
exit=0

=== test-fates ===
== Ⅻ. 14 命格整世模拟 ==
PASS Ⅻ-1 14 个命格各开一世（60 岁）均无异常、数值有限、有事件 · jiangu(38卡/60岁) yaoren(33卡/60岁) tiansha(40卡/60岁) fuyuan(32卡/60岁) shoucai(44卡/60岁) canjuan(41卡/60岁) zaohui(44卡/60岁) wancheng(40卡/60岁) qingzhong(40卡/60岁) danxin(33卡/60岁) jianghu(44卡/60岁) kuxiu(40卡/60岁) wuzi(44卡/60岁) chengye(44卡/60岁)
PASS Ⅻ-2 同种子下不同命格撞见的事件序列不同 · 前 6 张：剑骨=o_pick>o_pick>o_pick>o_pick>o_pick>o_pick / 药人=o_pick>o_pick>o_pick>o_pick>o_pick>o_pick

===== 87 PASS / 0 FAIL =====
命格验收通过。
exit=0

=== test-codex ===
PASS Ⅶ-7 成就页有翻百册入口
PASS Ⅶ-8 已达成数与 summary 一致 · got=true
PASS Ⅶ-9 成就 observe 二次不重复提示 · got=0
PASS Ⅶ-10 K-26 既有成就未回归（root / first_year / age20） · root,first_year,age20

===== 80 PASS / 0 FAIL =====
exit=0

=== test-actions ===
PASS Ⅵ-1 同 seed 两次结果一致 · got={"did":"你在后山采了两株药。","got":["药 +2"],"paid":["寿元 -1 年"],"year":17,"lingshi":30}
PASS Ⅵ-2 换 seed 结果会变（随机确实生效） · 3 种结果

================ 汇总 ================
===== 75 PASS / 0 FAIL =====
年度行动验收通过。
exit=0

=== test-first-hour ===
PASS Ⅳ-3 跑完 Math.random 已还原 · function random() { [native code] }

================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。
exit=0

=== test-endings ===
PASS O2 旧档渡过劫、无井灯 → 仍按 resolve 兜底 · got=ending want=ending
PASS O2 兜底为无名 · got=nameless want=nameless
PASS O3 旧档双旗标（灯更晚）→ 灯 · got=lamp want=lamp
PASS O4 遗泽不把「答完三问未引雷」写成传 · got=null want=null

===== 41 PASS / 0 FAIL =====
exit=0

=== test-save ===
PASS A12 外部写入同步：flushSaveFromDisk 只补版本号，不吞外部数据
PASS A13 槽位清洗：最多 9 个，坏项变空，合法项保留
PASS A14 单份存档超过备份上限时只留 1 份，不无限长
PASS A15 损坏留底可清掉；备份可单删

===== 15 PASS / 0 FAIL =====
exit=0

=== check-chain ===
锈剑·第三环 → 28 碑背面还有字
未了的事 → 剑冢的猫带你去看过一块断碑（等 9 年） | 你借出去的那株药，还没回来（等 7 年） | 照壁下埋着一条狗（等 4 年）
OK 了了就消失
回山双消费 → {"first":true,"second":false,"runs":1,"added":2,"swordLines":1,"echoes":1}
回山新行 → bond|你自己托你一件事：抄满五卷。 / deed|你从剑狱回来，门在身后合上。这一趟走到了第 2 层，有些东西留在了身上。带回来的是剑意 +1、下一关闭关 +2%、一层的回声。
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
exit=0
```

### 3.2 实机 Playwright 验证（本地静态服务，未改仓库）

```text
=== 12 结局 + 非结局大限 映射实测（showDeath / showDeparture）===
PASS out => 一世终 ascend img=True {"ending_ascend": 1}
PASS thunder => 大限 · 雷 fall img=True {"ending_fall": 1}
PASS well => 大限 · 井 passing img=True {"ending_passing": 1}
PASS lamp => 大限 · 灯 passing img=True {"ending_passing": 1}
PASS demon => 大限 · 魔 ascend img=True {"ending_ascend": 1}
PASS return => 大限 · 还 retire img=True {"ending_retire": 1}
PASS push => 大限 · 推 retire img=True {"ending_retire": 1}
PASS back => 大限 · 回 ascend img=True {"ending_ascend": 1}
PASS bound => 大限 · 账 ascend img=True {"ending_ascend": 1}
PASS stele => 大限 · 碑 ascend img=True {"ending_ascend": 1}
PASS nameless => 大限 · 无名 ascend img=True {"ending_ascend": 1}
PASS heir => 大限 · 传 passing img=True {"ending_passing": 1}
PASS none => 大限 passing img=True {"ending_passing": 1}
PASS deathNote => 身死 fall img=True {"ending_fall": 1}
ALL_MAPPING: PASS

=== 图鉴 CG 页：未见 / 已见 ===
unseen-state {"count": 4, "unseen": 4, "seen": 0, "labels": ["未见飞升 · 破境成功", "未见寿尽 · 坐化", "未见陨落 · 身死", "未见归隐 · 寻常一世"], "header": "CG · 结局四族（已见 0/4）"}
seen-state {"count": 4, "unseen": 0, "seen": 4, "badges": ["已见", "已见", "已见", "已见"], "imgs": 4, "loaded": [["ending-ascend-v1.jpg?v=14", true, true], ["ending-passing-v1.jpg?v=14", true, true], ["ending-fall-v1.jpg?v=14", true, true], ["ending-retire-v1.jpg?v=14", true, true]], "header": "CG · 结局四族（已见 4/4）"}

=== 缺图回退（拦截 assets/endings 全部 404）===
fallback {"hasFig": true, "family": "ascend", "pictures": 0, "imgs": 0, "fbText": "飞升 · 破境成功雷散了。你站在台上，没有倒。", "height": 348}
```

### 3.3 1440 / 390 截图实测（8 张，见共享盘 `H-04Y/screenshots/`）

| 族 | 代表结局 | 1440 实际图 | 390 实际图 |
|---|---|---|---|
| `ascend` | 碑 | `ending-ascend-v1.jpg` | `ending-ascend-v1-portrait.jpg` |
| `passing` | 传 | `ending-passing-v1.jpg` | `ending-passing-v1-portrait.jpg` |
| `fall` | 雷 | `ending-fall-v1.jpg` | `ending-fall-v1-portrait.jpg` |
| `retire` | 还 | `ending-retire-v1.jpg` | `ending-retire-v1-portrait.jpg` |

实测 DOM 输出（1440 全部选中横图；390 全部选中竖图，`complete=true`，`naturalWidth>0`）：

```text
1440 ascend {"title": "大限 · 碑", "family": "ascend", "src": ".../ending-ascend-v1.jpg?v=14", "complete": true, "seen": {"ending_ascend": 1}}
1440 passing {"title": "大限 · 传", "family": "passing", "src": ".../ending-passing-v1.jpg?v=14", "complete": true, "seen": {"ending_ascend":1,"ending_passing":1}}
1440 fall {"title": "大限 · 雷", "family": "fall", "src": ".../ending-fall-v1.jpg?v=14", "complete": true, "seen": {"ending_ascend":1,"ending_passing":1,"ending_fall":1}}
1440 retire {"title": "大限 · 还", "family": "retire", "src": ".../ending-retire-v1.jpg?v=14", "complete": true, "seen": {"ending_ascend":1,"ending_passing":1,"ending_fall":1,"ending_retire":1}}
390 ascend {"title": "大限 · 碑", "family": "ascend", "src": ".../ending-ascend-v1-portrait.jpg?v=14", "complete": true}
390 passing {"title": "大限 · 传", "family": "passing", "src": ".../ending-passing-v1-portrait.jpg?v=14", "complete": true}
390 fall {"title": "大限 · 雷", "family": "fall", "src": ".../ending-fall-v1-portrait.jpg?v=14", "complete": true}
390 retire {"title": "大限 · 还", "family": "retire", "src": ".../ending-retire-v1-portrait.jpg?v=14", "complete": true}
```

---

## 4. 文件与边界

- 改动文件：
  - `src/scenes.js`（`ENDING_CGS` / `ENDING_FAMILY` / `endingBanner` / `markEndingCg`；`openCodex` 结局四族图鉴；`panelTribulation` 雷落定局与成功预告；`showDeath`、`showDeparture`）
  - `scenes.html`（仅 H-04Y `.end-cg` / `.end-cg-fb` / `.end-cg-grid` / `.cg-end-cell` / `.cg-end-badge` 与响应式规则）
  - `docs/handoff/REPORT_H-04Y.md`（本文件）
- 未改：`src/life.js`（仅阅读 `endingOf` / `heirEnding` / `deathEnding` / `recordEnding` / `settleDeath` 确认分类，判定逻辑一字未动）、`src/codex.js`、`src/data_*`、`public/assets/endings/*`（直接使用 H-04X 成图，未重画/未改名）、构建产物、部署配置；未跑 `build-*` / `vite` / `release-check` / `publish.sh`。
- 既有 404 说明：本地静态服务缺 `assets/hero/hero_face.png`、`assets/npc/*.png`、`assets/voice/bgm/ending.mp3` 等快照未带素材，属既有占位回退链，与 H-04Y 四张结局图无关；4 个结局族图在实测中均 200 且完成解码。

---

## 5. 交付物

共享目录：`/trae/shared/agv2_e15135d0fa62c74c826e680ef039b5451927c42d/H-04Y/`

- `H-04Y.bundle`（含 `deliver/H-04Y` 提交历史）
- `REPORT_H-04Y.md`（本文件副本）
- `MAPPING_H-04Y.md`（映射表：结局 key / 非结局大限 → 四族 + 未覆盖子族）
- `screenshots/`：`ascend-1440.png`、`ascend-390.png`、`passing-1440.png`、`passing-390.png`、`fall-1440.png`、`fall-390.png`、`retire-1440.png`、`retire-390.png`（8 张验收图）
- `SHA256SUMS.txt`

---

## 6. push 记录

- 分支：`deliver/H-04Y`（实现提交 `65ffb3b`；报告提交见分支头）。
- 按约定尝试一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git deliver/H-04Y:refs/heads/deliver/H-04Y`，token 仅通过进程环境变量传给临时 `GIT_ASKPASS` 脚本，未写入任何文件 / 报告 / `.git/config` / 日志；脚本用后即删。
- **push 结果**：尝试一次失败并停手，未重试：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` / `致命错误：无法访问 'https://github.com/Hangee-AI/xiuxian-assist.git/'：The requested URL returned error: 403`（exit 128）。本地分支 `deliver/H-04Y` 与共享盘 bundle 已就绪，待 lead 核对写权限后从 `H-04Y/H-04Y.bundle` 推送即可。

---

## 7. 待 lead 定 / 风险

1. **12 结局 > 四族的归并**：见 §2；`bound`/`demon`/`return`/`push`/`well`/`lamp` 属近似归入，若后续补独立 CG，只需在 `ENDING_FAMILY` 与 `ENDING_CGS.families` 加 key，不动现有四张图。
2. **「若此刻收场」预告是否记「已见」**：当前只在真正终局结算（`showDeath` / `showDeparture`）与雷落定局页写 `cgSeen`，成功页预告只展示不记已见，避免「井/灯在 69–75 岁改写结局」造成图鉴提前解锁错族；若要预告也记，`panelTribulation` 成功分支加一行 `markEndingCg(l, previewFam); save();` 即可。
3. **`endings-3.md` 的 `heir_legacy` / `hidden_true`**：当前源码无此两 key，未做映射；进代码后按 §2.2 建议映射或补图，待 lead 定。
4. **`design-tokens-v2.json` / DreamShaper-8 许可与 Steam AI 披露**：沿用 H-04X 的待定项，本卡未扩大范围处理。
5. **未碰 `src/life.js`**：若 lead 希望把 `family` 作为结局判定返回值的一部分（如 `endingOf().family`），可后续把 `ENDING_FAMILY` 下移到 `life.js`；本轮为保持判定零改动放在呈现层 `scenes.js`。
