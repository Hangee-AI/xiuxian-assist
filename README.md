# 灵墟 · 仙途

> 你只有一辈子。每一年、每一个决定都写进命簿；欠下的、答应的，会在雷落下来那天，被一句一句问出来。

一个中文修仙叙事游戏：以「一世的账本」为核心，从十六岁上山，到寿元尽或渡劫为止，一年一年往下走，最后站到渡劫台上，被自己写下的账问三句话。

- 线上试玩（网页版）：<https://xiuxian1-a10.pages.dev/>
- 当前状态：可完整玩通一世的试玩版本；Steam 版在做（见「现状与路线」）
- 平台：浏览器（桌面/移动）；Steam 版计划 Windows 桌面端
- 语言：简体中文
- 无账号、无联机、无内购；存档只在本地浏览器里

---

## 一、这是什么

你是一个刚上山的人。山门不问出身，只问来人。

进门时定下三件事：**你是谁**（出身）、**你的灵根**（五行五维，随机揭晓）、**你走哪条路**（剑/丹/符/体）。之后每过一年，你在地图上选一个去处，遇一张事件卡，做一个选择；选择会耗年、耗灵石、改人心，也会在**命簿**上落一笔账——欠、恩、仇、约。

这些账不会消失。几年后它们到期，会自己找回来：欠的来讨，恩的来还，仇的来报，约的来问。你可以了结、以物抵、缓几年、推掉；普通账还能转（转成别类，或转给别人）、抵偿（托人代还、以命抵、背业清账）——每一种都有代价。

最后一年，你上台渡劫。**三问从句子里长出来**，问的不是系统数值，是你这一世真写下过的那些人、那些话：

> 你怕死吗？ / 你悔过吗？ / 你还修吗？

雷落，或者不落。这一世结束，账清或不清，都留在命簿上；下一世你可以换一种活法。

## 二、怎么玩

1. **一年一格**：点「静修一年」「出门走走」，或在舆图上选去处。时间是真的会被花掉的——寿元是沙漏，也是成本。
2. **选择落账**：事件卡上的每个选项都有代价（寿元、灵石、好感、功德、业力、机会）。选项三到四个，没有"全都拿"的选项。
3. **到期回响**：账上有日子。到期那年，人/物/话会回来找你，通常不是来道谢的。
4. **命簿随时可翻**：这一世的年表、因果账、心事（带期限和保管物）、图鉴、人物，都在命簿里，随时回看。
5. **渡劫三问**：渡劫台前的三句问话按你账本里的 `bond / evil / omen / deed` 生成；答题会改渡劫率，答案也进大限判词。
6. **大限与再开一世**：没渡过去，就停在大限页——它会告诉你这一世停在哪一章、账上还剩几笔没清。然后开下一世。

## 三、核心特色

1. **账本是真机制，不是成就列表**
   欠/恩/仇/约各有对象、金额、到期年。到期会变成一张回响卡；你可以了结（催还/收下/赔礼/践约）、以物抵、缓几年、推掉，普通账还能转、托人代还、以命抵、背业清账；推掉扣「问心」（直接影响渡劫率），清账给加成。

2. **渡劫三问从你的账本里生成**
   不问"你选哪条路"，问"你怕死吗""你悔过吗""你还修吗"，并且引用你某一年的原话——包括已经死了、走了的人说过的那句。同一套题，每个人被问的内容不一样。

3. **寿元当沙漏，一年一选择**
   开局十六岁，寿元有限。行动、闭关、陪人、赶路都要花年；"变强"和"陪人"直接抢同一份时间。

4. **三途与四条路，都是手上活**
   三途＝炼丹（火候三档）、制符（符料/符方）、阵法（阵料/阵图）；四条路＝剑修/丹修/符修/体修，合计 25 张路线卡，各有自己的破境节奏。做出来的东西会进背包，也会进账。

5. **人物有账，不只有好感度**
   42 位人物，各有亲疏、赠礼、邀约与命里人四幕（相识/共难/岔口/末了）。关系会以五种方式收尾：同行、欠着、各走各的、反目、死别。

6. **后山是纯代码 3D，不加载外部模型**
   后山秘境五景（后山·山坳、心渊·守塔人、雾林·听雾、烬灯·长明、后山深处·石阵）用 three.js 现场生成几何、贴图、天空、水面、粒子与音效；五景共 20 处观景点，看过的都记进同一本命簿。

## 四、现在能玩到什么（口径写清楚）

以下数字都是仓库代码里数出来的，不是目标值：

| 项 | 现在 | 口径 |
|---|---|---|
| 事件卡 | 588 张 | `src/life.js` 的 `EVENTS` 长度（含第二幕 64 张） |
| 心事 | 265 条 | `src/life.js` 合并的 `MINDS`（base 57 + `data_mind_ext*.js`） |
| 人物 | 42 位 | `src/data_people.js` 的 `PEOPLE`（含 ext/ext2/ext3/ext4；人物栏与图鉴 CAST 为 `PEOPLE_ORDER` 25 位） |
| 因果账 | 42 张开篇卡 + 46 条回响链 | `LEDGER_OPENERS` / `LEDGER_RETURNS` |
| 主线 | 4 章 | 山门 / 内门 / 山底 / 井口（`src/data_chapters.js`） |
| 神功 | 11 门 | `ARTS` 8 + 师门传功 `SECT_ARTS` 3 |
| 图鉴 | 10 类（去重 188 条） | `src/codex.js` 的 `CATS`；另有剧情 CG 与实机掠影 66 张（`src/gallery-data.js` 的 `GALLERY`，是截图清单，不是图鉴条目） |
| 境界 | 5 阶 | 练气 / 筑基 / 金丹 / 元婴 / 化神 |
| 剧情文本 | 约 24 万字 | `src/data_*.js` 中文字符 240,121（不含界面文案与 `life.js`/`scenes.js` 内嵌文本） |

诚实说明：**单世一轮现在大约 20–30 分钟（开发中口径，未做本机计时实测）**，主线 4 章、54 个节点；距离"能卖 5 小时以上"还有明显差距。具体差距与排期见 `docs/release-grade-deep-dive.md`。

## 五、如何开始

### 只想玩

打开线上试玩：<https://xiuxian1-a10.pages.dev/>（网页版，随时可能更新或下线，仅作试玩）

### 本地开发（仅开发者）

需要 Node ≥ 18。仓库是纯前端源码树，**不含美术/音频素材与构建产物**——完整素材在项目主工作区，单独 clone 出来只能跑逻辑与页面骨架。

```bash
npm install
npm run dev        # vite，默认 http://localhost:5173/
```

开发入口：

- 标题页：`/index.html`
- 山门全景：`/panorama.html`
- 主游戏（命簿/舆图/事件卡）：`/scenes.html`
- 后山秘境五景：`/shijing.html`
- 风回原（实验页，线上）：`/petal2d.html`
- 后山 hub 与秘境四图：`/backhill.html` → `/secret-realm.html?map=wuling|yaogu|jianzhong|leize`（仓库保留，未上线；`publish.sh` 不发布）
- 心渊：`/abyss.html`（仓库保留，未上线）；剑狱：`/dungeon.html`（线上）

构建与本地预览（需要完整素材目录）：

```bash
npm run build:all   # 全量产物到 dist/
npm run serve       # 本地静态服务，固定开 http://127.0.0.1:5291/灵墟.html
npm run regress     # 基准图回归
npm run verify:chain # 主链路 9 步验收
```

这些命令由项目维护者在完整工作区执行；在只有源码的快照里（无 `dist/`、无 `node_modules`、无素材）跑构建会失败，属预期。

## 六、操作

- **通用**：鼠标可完成全部操作。
- **事件卡**：数字键 `1–N` 直选，`↑↓` 移动，`Enter` 确认，`Esc` 离开。
- **全景**：按住拖动环视，点光点触发；`?reset=1` 重看山门入场。
- **后山秘境**：`WASD` / 方向键移动，`Shift` 加速，鼠标拖动转视角；触屏有虚拟摇杆。
- **调试参数**（开发者用）：`?q=low|medium|high` 画质档、`?audio=1` 低画质强制开声、`?map=wuling|yaogu|jianzhong|leize` 秘境起始图、`?test=1`/`?debug=1` 暴露自动化探针。

## 七、技术结构

- **2D 主体**：舆图 + 全景 + 事件卡 + 命簿，全部由 `src/scenes.js` / `src/pano.js` 驱动；数据在 `src/data_*.js`，逻辑在 `src/life.js`（无框架，原生 DOM）。
- **3D 场景**：three.js（MIT）。后山秘境五景是**纯代码程序化生成**，不加载任何外部模型/贴图/音频（`src/shijing/`）；后山 hub 与秘境四图另有 GLB 资产版本（`src/backhill/`、`src/secret-realm/`）。
- **构建**：Vite + esbuild；子页各有独立构建脚本（`scripts/build-*.mjs`）。
- **存档**：`localStorage`，主键 `lingxu.save.v1`（含 schema 版本与迁移函数 `migrateSave`）。换浏览器、清缓存即丢失。
- **无后端**：没有账号、支付、联机、遥测，也不向服务器上传任何存档。

## 八、目录

```text
index.html            标题页 / 新开一世
panorama.html         山门全景（可拖动环视 + 光点）
scenes.html           主游戏：舆图、事件卡、命簿
shijing.html          后山秘境五景（纯代码 three.js，线上）
backhill.html         后山 hub（GLB 资产版；仓库保留，未上线）
secret-realm.html     秘境四图：雾林 / 药谷 / 剑冢 / 雷泽（仓库保留，未上线）
abyss.html            心渊试炼塔（仓库保留，未上线）
dungeon.html          剑狱（2D 独立小游戏，线上）
petal.html / petal2d.html   风回原（实验页，不在主线；petal2d 线上）
walk.html / model.html / viewer.html   3DGS 与模型检视（技术演示，非玩法）
src/
  life.js             核心规则：年表、账本、事件抽取、渡劫、结局判定
  scenes.js           主游戏界面与交互
  pano.js             全景与山门入场
  shijing/            后山秘境五景（程序化）
  data_*.js           全部内容数据（事件、人物、心事、账本、章节、结局、三途…）
scripts/              构建、回归、模拟与审计脚本
docs/                 设计、评审、包装文档
```

## 九、现状与路线

**已经有的**：可完整走完一世的主循环（出身 → 灵根 → 舆图 → 事件 → 落账 → 回响 → 渡劫三问 → 大限 → 再开一世）、账本可操作（了结/以物抵/缓几年/推掉，以及转/托人代还/以命抵/背业清账）、四章主线、三途与四条路、后山秘境五景、心渊、剑狱、图鉴与跨世残念。

**还没做的（不写成"已有"）**：

- Steam 上架还缺：Steamworks 接入（成就/云存档/Steam 云）、商店页、预告片、Demo、EULA/隐私政策、AI 披露表单（桌面壳已有 Electron 版，见 `desktop/`，未验收、未出包）
- 内容体量：文本约 24 万字（下一阶段目标 25–35 万字）；事件池 588、回响链 46 条，已超过原定 450–550 / 9–12 条的目标，不再列为待办
- 英文与繁中本地化：目前只有简体中文，**不做多语言承诺**
- 音频授权台账：现有 BGM/旁白/音效的来源与商用许可仍在核（见 `docs/packaging/P-04-assets-ai-legal.md`）

**形态边界**（写清楚，避免误读）：这是一款**单机、离线、线性叙事 + 时间/资源取舍**的游戏。不是开放世界，没有联机，没有多语言，也不含内购。

## 十、授权与致谢

- 字体：Noto Serif SC 子集，SIL Open Font License 1.1（许可见 `assets/fonts/LICENSE-NotoSerifSC.txt`，该目录在完整工作区）。
- 引擎与依赖：three.js（MIT）、Vite（MIT）、esbuild（MIT）。
- 其余美术、音频、视频素材的来源与授权状态**尚在整理**，未确认的部分不在此声明为可商用；完整台账见 `docs/packaging/P-04-assets-ai-legal.md`。
- 制作：个人项目，AI 辅助生产（文本、图像、音频均有 AI 参与），具体口径同上文档。

## 十一、联系

- 问题与反馈：（待填）
- 更新日志：（待填）

---

## Abstract (EN)

*Lingxu* is a Chinese xianxia narrative game about one lifetime. You enter the mountain at sixteen, choose a root, choose a path, and then spend a limited lifespan year by year. Every choice writes an entry into your ledger — a debt, a favor, a grudge, a promise — and years later those entries come back to collect. On the tribulation platform, three questions are generated from your own ledger, quoting things you and the people around you actually said. Simplified Chinese only; single-player, offline, no microtransactions.

---

优化与验收记录见 [GAME_RELEASE_OPTIMIZATION.md](GAME_RELEASE_OPTIMIZATION.md)；发售级差距与路线见 [docs/release-grade-deep-dive.md](docs/release-grade-deep-dive.md)；发行材料见 `docs/packaging/`。
