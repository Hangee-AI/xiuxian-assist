# REPORT_P-31 · 《灵墟》商店落地页（单文件静态页）

> 任务：P-31 商店落地页（承接 P-30 卖点、截图与文案，把散在 md 里的内容做成可打开的门面页）  
> 仓库：`Hangee-AI/xiuxian-assist`  
> 基线：`deliver/P-30 @ 7fcf2f61dcf49d03cddcb49729a9476d78be7859`（截图采集自 `4be3f1157eda96382092f9823501378e466faa23`）  
> 交付分支：`deliver/P-31`  
> 日期：2026-12-17  
> 状态：**发行前展示稿（DRAFT）** — 未部署、未上架；价格、发售日、运营主体、平台信息仍待定。  
> 边界：只新增 `docs/store/**` 与 `docs/handoff/REPORT_P-31.md`；**未改任何游戏源码、数据、素材、打包脚本**；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署。

---

## 0. 一句话结论

交付单文件静态落地页 `docs/store/landing.html`：内嵌 CSS、零外部请求、11 张图片全部为 `docs/store/img/` 本地副本；按 P-30 定稿口径排了首屏（keyart + 标题 + 一句话 + 两个按钮）、三条卖点（各自配 P-30 实机截图与图下功能小字）、「这一年你做什么」（六种年度行动 + 16 方丹符 + 一图三程）、更多实机画面、页脚（AI 披露逐条对齐 `src/legal-config.js`、素材授权按 `K-20R-rights-ledger.md`、版本号 v0.2.1 与构建 SHA）。1440 / 390 全页验收截图各一张，`scrollWidth` 分别为 1440 / 390，无横向溢出。

---

## 1. 改了什么

| 路径 | 内容 |
|---|---|
| `docs/store/landing.html` | **新增**：单文件静态落地页（inline CSS，无 JS、无外链资源、无 CDN 字体） |
| `docs/store/img/keyart.jpg` | **新增**：`public/assets/scenes/keyart-v3-a.jpg` 本地副本（H-03 keyart A，2560×1440） |
| `docs/store/img/SC-02..SC-10*.png` | **新增**：P-30 的 10 张实机截图本地副本（SC-02/03/04/05/06/06M/07/08/09/10） |
| `docs/store/evidence/landing-1440.png` | **新增**：1440×900 全页验收截图 |
| `docs/store/evidence/landing-390.png` | **新增**：390×844 全页验收截图 |
| `docs/store/evidence/validation.json` | **新增**：自检输出（溢出、外部请求、图片加载、AI 披露、禁用词） |
| `docs/handoff/REPORT_P-31.md` | 本报告 |

未触碰：`src/**`、`public/**`、`index.html`、`scenes.html`、`yujian.html`、`package.json`、`scripts/build-*` 等一切游戏与构建文件。

---

## 2. 页面结构与口径来源

### 2.1 首屏

- keyart：`img/keyart.jpg`（`public/assets/scenes/keyart-v3-a.jpg`，即 K-20R 台账 #13 `h03-keyart-a`）。
- 标题：**灵墟**，副标「一世的账本」（P-30 备选副标）。
- 一句话：P-30 一页纸定稿原句 ——「你十六岁上山修仙，一年只能做一件事；每件事都花寿元、都记进命簿，欠下的账会在雷落那天被问出来。」
- 两个按钮：
  - 「下载试玩包」：**标「待发布」**。仓库当前无 Demo 构建（`docs/packaging/P-18-demo-and-changelog.md` 明示「仓库里还没有 Demo 构建」），页面不虚构下载地址；按钮锚到说明，并给出已存在的线上网页试玩入口 `https://xiuxian1-a10.pages.dev/`（P-01 记录 2026-12-15 实测 HTTP 200；本次复核 2026-12-17 也返回 200）。
  - 「加入愿望单」：**占位按钮（disabled）**，按钮内标「未上线」，下方注明 Steam 愿望单入口未上线、本页仅作占位。

### 2.2 三条卖点（文案逐字用 P-30 定稿，截图来自 P-30）

| 区块 | 标题 | 文案来源 | 配图（`docs/store/img/`） | 图下功能小字 |
|---|---|---|---|---|
| 01 | 一年一格，六种年度行动 | `P-30-store-assets.md` S1 对外一句话 | SC-02、SC-03 | 舆图 + 年岁寿元 HUD + 六行动底栏；游历三选一（耗 1 年 / 得 / 险） |
| 02 | 丹道制符：16 张方子，4 档火候 | `P-30-store-assets.md` S2 对外一句话 | SC-06、SC-06M | 炼丹房四档火候（文火/武火/猛火/三煨）同屏显示成功率、品质、耗时、失败代价；390 移动端一屏读完 |
| 03 | 御剑云游：一图三程 | `P-30-store-assets.md` S3 对外一句话 | SC-08、SC-09、SC-10 | 山门·云阶 / 剑冢·万剑 / 后山·三界门三段地标 |

### 2.3 「这一年你做什么」

- 六种年度行动：静修 / 游历 / 访友 / 营生 / 探秘境 / 休养，内联 SVG 图标 + 短句；对应 `src/data_actions.js` 顺序与 P-30 S1。
- 16 方丹符：按 `src/data_recipes.js` `RECIPES` 实测命名 —— 丹道 9 方（疗伤丹、回气丹、聚灵丹、洗髓丹、燃血丹、剑意丹、破障丹、渡劫丹、续命丹）+ 制符 7 方（护身符、驱寒符、剑意符、换灵石符、镇魂符、隐遁符、替身符）；注明四档火候与每世开炉上限 16 炉。
- 一图三程：山门·云阶 / 剑冢·万剑 / 后山·三界门三条短句；注明 5 招、6 处见闻、独立存档。

### 2.4 内容体量与更多实机画面

- 内容体量条：637 事件卡 / 265 心事 / 44 人物 / 54 主线节点（4 章）/ 263 百册去重收录 / 12 类终局；标注基线 `4be3f11`、日期 2026-12-17、首发仅简体中文（与 P-30 长描述 §3.4 一致）。
- 更多实机画面：SC-04 事件卡、SC-05 卡牌斗法、SC-07 百册，图下小字对应 `capture-manifest.json` 的 feature/note。

### 2.5 页脚

- **AI 披露**：逐字照录 `src/legal-config.js` `thirdParty.aiDisclosure` 全部 7 条（与 P-02 Q7 / P-04 §2 / K-20R 同口径）；自检脚本逐条比对 7/7 命中。
- **素材与授权**：按 `docs/packaging/K-20R-rights-ledger.md` 写清 —— 场景与主视觉为 DreamShaper-8（CreativeML OpenRAIL-M）+ LCM LoRA（openrail++）本地生成、不分发模型权重；游戏内组件 Noto Serif SC 子集（SIL OFL 1.1）、three.js 0.170.0（MIT）、pixelfx（MIT）；音频 / 视频 / TTS / 部分 3D 资产等仍按 K-20R / A-21 台账逐项待补，不声明素材授权已全部完成；本页不加载第三方字体、图床或统计脚本。
- **适龄提示**：12+，照录 `legal-config.js` `age.summary`。
- **版本号与构建 SHA**：版本 `v0.2.1`（`package.json` / `src/legal-config.js` / `index.html` 一致）；游戏构建 SHA `7fcf2f61dcf49d03cddcb49729a9476d78be7859`（P-30 基线，较 `4be3f11` 仅文档提交）；截图采集自 `4be3f1157eda96382092f9823501378e466faa23`（2026-12-17）。
- **底部声明**：本页为发行前展示稿；价格、发售日、运营主体与平台信息待定，未公布发行商或平台合作关系。

---

## 3. 硬约束自检

| 检查 | 结果 | 证据 |
|---|---|---|
| 纯静态、单文件 HTML、内嵌 CSS | PASS：1 个 HTML、0 个 `<script>`、CSS 全在 `<style>` 内 | `docs/store/landing.html` |
| 零外部请求 | PASS：Playwright 实测 1440 / 390 均 12 个请求（1 HTML + 11 本地图片），`nonLocalRequests: []`；无 CDN 字体 / 图床 / 统计脚本 | `docs/store/evidence/validation.json` |
| 图片全部本地副本 | PASS：11 张全部在 `docs/store/img/`，`<img>` 均为相对路径；全部加载成功（`incompleteImages: []`） | `validation.json` |
| 1440 验收图 | PASS：全页截图 `docs/store/evidence/landing-1440.png`；`scrollWidth=1440`、`innerWidth=1440`，无溢出元素 | `validation.json` |
| 390 验收图 | PASS：全页截图 `docs/store/evidence/landing-390.png`；`scrollWidth=390`、`innerWidth=390`，无溢出元素 | `validation.json` |
| 禁用词（对外可见文字） | PASS：0 命中（`开放世界 / 3A / 次世代 / 最 / 第一 / 唯一 / 100% / 顶级 / 极致 / 完美 / 绝对 / 联机 / 多人 / 多语言 / 全程配音 / 已获全部授权 / 已获商用授权`） | `validation.json` |
| AI 披露对齐 | PASS：`src/legal-config.js` `aiDisclosure` 7 条逐条命中 | `validation.json` |
| 无凭据写入 | PASS：token 未写入任何文件 / 报告 / `.git/config` / 磁盘日志 | 本报告与工作树 |
| 边界 | PASS：工作树仅 `docs/store/**` 与 `docs/handoff/REPORT_P-31.md` | `git status --porcelain` |
| 未跑项 | `build-*` / `vite` / `release-check` / `publish.sh` / 部署（按边界不跑） | — |

---

## 4. 验收截图与数据

| 视口 | 全页尺寸 | `scrollWidth` | `innerWidth` | 请求数 | 非本地请求 | JS 错误 | 图片 |
|---|---|---:|---:|---:|---:|---:|---:|
| 1440×900 | 1440×6857 | 1440 | 1440 | 12 | 0 | 0 | 11/11 |
| 390×844 | 390×9603 | 390 | 390 | 12 | 0 | 0 | 11/11 |

验收图：`docs/store/evidence/landing-1440.png`、`docs/store/evidence/landing-390.png`；原始数据：`docs/store/evidence/validation.json`。

---

## 5. push 状态

- 已按约定只尝试一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git deliver/P-31:refs/heads/deliver/P-31`；返回 **403** 后即停手，**未重试**。
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`（exit 128）。
- token 仅作为进程环境变量传给临时 `GIT_ASKPASS` 脚本，用后即删；未写入任何文件、报告、`.git/config` 或磁盘日志。
- 本地 `deliver/P-31` 已含最终提交与交付 bundle；待 lead 确认仓库写权限后，在仓库内执行 `git push origin deliver/P-31` 即可。

---

## 6. 待 lead 定

1. **试玩包下载地址**：仓库当前没有 Demo 构建（P-18 明示），「下载试玩包」暂标「待发布」并给线上网页试玩入口；lead 给出正式试玩包 URL 后，把按钮 `href` 换成该地址并去掉「待发布」标记。
2. **愿望单链接**：Steam 商店页未上线，当前为 disabled 占位；上线后换为真实商店链接。
3. **落地页部署位置与域名**：本卡只交静态文件，未部署；是否随站部署、放哪个路径待 lead 定。
4. **封面 / 胶囊成图**：首屏使用 H-03 keyart A 原图；若美术另出商店胶囊，需按 K-20R AI 披露同步口径并在页脚变更说明。
5. **最终构建 SHA**：页面当前标 `v0.2.1` 与构建 SHA `7fcf2f6`（截图采集自 `4be3f11`）；验收合入新提交后需按最终构建重拍并回填。
6. **价格 / 发售日 / 运营主体 / 平台信息**：按 P-22 红线全部留待定，页脚只写「待定」，未编造发行商或平台合作。
7. **页脚授权待补项**：音频、视频、TTS、部分 3D 资产等按 K-20R / A-21 清单继续补凭证，未写成已清。

---

## 7. 交付物清单

仓库内（分支 `deliver/P-31`，基于 `deliver/P-30 @ 7fcf2f6`）：

- `docs/store/landing.html`
- `docs/store/img/`（11 张：keyart + 10 张 P-30 实机截图）
- `docs/store/evidence/landing-1440.png`、`landing-390.png`、`validation.json`
- `docs/handoff/REPORT_P-31.md`

共享交付目录 `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-31/`：

- `P-31.bundle`
- `REPORT_P-31.md`
- `landing.html` + `img/`（与仓库一致）
- `landing-1440.png`、`landing-390.png`
- `SHA256SUMS.txt`、`BUNDLE.txt`、`validation.json`
