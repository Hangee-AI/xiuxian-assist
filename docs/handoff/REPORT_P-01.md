# REPORT_P-01 · 发售版 README + 产品叙事（唯一 truth）

> 状态：**第一版待反馈** · 分支 `deliver/w1-P0105`（P-01~P-05 同批）· 依据 `origin/main` @ `0c74825`
>
> **交付通道**：本批五张卡（P-01~P-05）按要求改走 push 分支，不再交 zip。分支 `deliver/w1-P0105`，内容基于 `origin/main`，推送后的 HEAD 即验收对象（本文件不手写 commit hash，避免 amend 造成 hash 漂移；hash 见推送回报与 lead 的 `git log deliver/w1-P0105`）。

## 给用户的三行话（请用户转给 lead）

- 交了：重写的 `README.md` + 事实底稿 `docs/packaging/P-01-product-truth.md`（每条宣称对一份仓库依据）。
- 自检：真实跑了一条 Node 事实脚本（导入 `life.js`/`data_*.js` 计数）+ README 链接与用词扫描，原始输出见 §3；未跑 build/vite/release-check（按卡与规则）。
- 想请 lead 定：对外文本口径用"约 9 万字"还是"十万字级"；账本 2.0 的对外表述时点（WIP 未实机）；线上试玩地址是否长期保留。

## 1. 交付内容

| 文件 | 说明 |
|---|---|
| `README.md` | 发售版重写：钩子 → 三分钟讲清（是什么/怎么玩）→ 6 条核心特色 → 实际体量表 → 如何开始/操作 → 技术结构 → 目录 → 现状与路线（含"没做什么"）→ 授权 → 联系 → 英文 Abstract |
| `docs/packaging/P-01-product-truth.md` | 新建。产品定义、数字/功能宣称→依据表（可直接复跑的 import 命令）、对旧 README 的逐条删改、待定项 |

README 的产品叙述线只定了一条：**"一世的账本"**（时间 × 代价 × 关系），不写联机/开放世界/多语言/动作战斗，也不把 3D 后山与剑狱抬成第二主线。

## 2. 宣称 → 依据（摘要，完整表在 P-01-product-truth.md）

| 宣称 | 实测 | 依据 |
|---|---|---|
| 事件卡 282 张 | 282 | `life.js` `EVENTS.length` |
| 心事 57 / 人物 28 / 第二幕 10 | 57 / 28 / 10 | `data_mind.js` `MINDS`、`data_people.js` `PEOPLE`、`data_act2.js` `ACT2` |
| 账本 8 开篇 + 12 回响链 | 8 / 12 | `data_ledger.js` `LEDGER_OPENERS` / `LEDGER_RETURNS` |
| 主线 4 章 / 18 节点 | 4 / 18 | `data_chapters.js` `CHAPTERS`、`life.js` `STORY` |
| 神功 11 / 图鉴 66 / 境界 5 | 8+3 / 66 / 5 | `data_arts.js`、`gallery-data.js`、`life.js` `REALMS` |
| 后山秘境 5 景 20 观景点 | 5 / 20 | `src/shijing/data.js` `SCENES` / `ALL_POINTS` |
| 三问：你怕死吗/你悔过吗/你还修吗 | 三题 | `life.js` `questions()` |
| 7 类终局 + 命里人 5 种收束 | 7 / 5 | `life.js` `endingOfBase` keys、`data_fate.js` `ENDINGS` |
| 约 9 万字 | 90,540 中文字符 | `src/data_*.js` 逐文件 `[\u4e00-\u9fff]` 求和 |
| 存档 `lingxu.save.v1` | 一致 | `src/save-keys.js` |

## 3. 自检原始输出（逐字粘贴）

### 3.1 事实脚本（导入源码模块计数）

```text
$ node /tmp/facts.mjs
EVENTS 282
MINDS 57
PEOPLE 28
LEDGER_OPENERS 8 RETURNS chains 12
ACT2 10
CHAPTERS 4 山门/内门/山底/井口
ARTS 8 SECT_ARTS 3
GALLERY 66
WAY_ORDER sword/dan/fu/body WAY_CARDS 25
CRAFT PATH_KEYS dan/fu/zhen
SAVE_KEY lingxu.save.v1
ENDINGS(data_fate) together/debt/apart/estranged/died
FATE_ACTS ["相识","共难","分岔","收束"]
QUESTIONS 你怕死吗？ | 你悔过吗？ | 你还修吗？
REALMS 练气/筑基/金丹/元婴/化神
CJK in data_*.js 90540
```

补充（另一次单点核对）：

```text
$ node -e "import('./src/life.js').then(l=>{console.log('STORY',l.STORY.length);...})"
STORY 18
has ledgerOffers function ledgerAct function ledgerMood function

$ node -e "import('./src/shijing/data.js').then(d=>{...})"
SCENES 5 后山/心渊/雾林/烬灯/深处
ALL_POINTS 20
```

### 3.2 README 结构与用词扫描

```text
$ node /tmp/check-readme.mjs
local links: 2
OK   GAME_RELEASE_OPTIMIZATION.md
OK   docs/release-grade-deep-dive.md
--- banned/pitfall word scan ---
开放世界 1
联机 3
多语言 2
jindeng 0
petal3d 0
dist/灵墟 0
仿佛 0
命运 0
齿轮 0
code fences 6 balanced
headings 15
chars 6055
```

说明：`开放世界/联机/多语言` 的命中全部在"形态边界：不是开放世界，没有联机，没有多语言"这句否定表述里，不是宣称。

### 3.3 线上试玩可达性（README 引用了该地址）

```text
$ curl -sS -o /dev/null -w "%{http_code} %{url_effective}\n" -m 20 https://xiuxian1-a10.pages.dev/
200 https://xiuxian1-a10.pages.dev/
$ curl -sS -o /dev/null -w "scenes:%{http_code}\n" -m 20 "https://xiuxian1-a10.pages.dev/scenes.html"
scenes:308
```

（`scenes.html` 308 为重定向到无扩展名路由，非错误。）

### 3.4 未跑的检查（如实说明）

- **未跑** `node scripts/release-check.mjs`：按任务规则不该跑此快照（顶层读 `dist/index.html`，必崩）。
- **未跑** 任何 `build-*` / `vite` / `publish.sh`。
- **未做** 实机计时（"20–30 分钟/世"引自 `docs/release-grade-deep-dive.md`，非本机实测）。

## 4. 从旧 README 删掉的错误/夸大句

1. 入口表里的 `dist/灵墟.html`（构建产物，非源码入口）与"约 63 KB"。
2. `jindeng.html`（快照内不存在，只有 `src/jindeng/` 与构建脚本）。
3. `petal3d.html`（快照内不存在；实际 `petal.html`/`petal2d.html`，风回原已冻结）以及"构建时把 bundle 同步回根目录"整段。
4. "8 个入口均可独立进入"的产品叙事 → 改为"主游戏三页 + 内容分支 + 实验页"。
5. "外部 3D 生成 API 仍为本地 mock"、"`dist-share/` 单发布源留到平台阶段" → 移出 README（内部工程事项，不面向玩家）。
6. 快速开始未说明"仓库不含素材与构建产物" → 补上，避免 clone 后误以为能跑全量。

## 5. 与既有文档的关系

- `GAME_RELEASE_OPTIMIZATION.md` §3.1 要求"README 作为发售版唯一 truth"——本版按该条重写，并把它列为"旧叙事并存"问题的一次清理（旧 README 的 3DGS/风回原叙事已删）。
- `docs/release-grade-deep-dive.md` §7.1/§8 的"卖相三件套"（标题 / 山门全景 / 事件卡+大限页）已在 README 的特色与目录中对应，未新增宣称。
- P-02 将直接复用本文件的数字表与钩子；P-04 的授权段落与本 README"授权与致谢"一致（其余素材明确写"尚在整理"）。

## 6. 待 lead 定 / 风险

1. **文本口径**：对外写"约 9 万字"（`data_*.js` 层）还是"十万字级"（含 `life.js`/`scenes.js` 与界面文案）？本版用前者。
2. **账本 2.0 表述时点**：README 写了"可以还、抵、赖、拖"，依据是 `life.js` 的 `ledgerOffers/ledgerAct/ledgerMood`，但该批改动在快照里是未实机验收的 WIP。若商店页要早于 K-01 验收发布，这句需降级。
3. **线上试玩地址**：README/P-02 引用 `xiuxian1-a10.pages.dev`，请确认它是否长期保留（下线会变成死链）。
4. **单世时长**：20–30 分钟是文档口径，未实测；若 lead 有实测值，请回填。
5. **联系人/更新日志**：README 留了"待填"。建议不要用个人邮箱，等 lead 给正式客服邮箱。

## 7. 改动文件清单

- `README.md`（重写）
- `docs/packaging/P-01-product-truth.md`（新建）
- `docs/handoff/REPORT_P-01.md`（本文件）
