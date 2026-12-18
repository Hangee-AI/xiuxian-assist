# REPORT_P-30 · 《灵墟》商店页素材（DRAFT）

> 任务：P-30 灵墟商店页素材（对齐《怒潮孤帆》P18-D6）  
> 仓库：`Hangee-AI/xiuxian-assist`（本地 `/workspace/repo`）  
> 基线：`lingxu/integration @ 4be3f1157eda96382092f9823501378e466faa23`（来自 `/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/LX-INT4/deliver-LX-INT4.bundle`）  
> 交付分支：`deliver/P-30`  
> 日期：2026-12-17  
> 状态：**DRAFT** — 全部文案/截图/封面文案均为草案；未上架、未验收、未用最终构建重拍。  
> 边界：只新增发行文档、截图与截图/自检脚本；**未改任何游戏源码、数据、素材、打包脚本**；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署。

---

## 0. 一句话结论

补齐了《灵墟》一直缺的商店页素材包：**3 条有真实数据/画面支撑的卖点**（一年一格六种年度行动 / 丹道制符 16 方 4 档火候 / 御剑云游一图三程）、**10 张 1440×900 实机截图 + 2 张 390×844 移动端截图**（全部从集成分支 `4be3f11` 真实跑出，带功能、commit、sha256）、标题/3 版短描述（27 / 34 / 41 字）/长描述/18 个标签/两套封面文案、一页「一句话说清这游戏是什么」、合规与 K-20R AI 披露口径。全部标 **DRAFT**。卡牌斗法 3–5 回合与百册 263 项作为辅助真实系统写进长描述与截图。

---

## 1. 改了什么（仅发行文档/截图/截图脚本，未改游戏代码）

| 路径 | 内容 |
|---|---|
| `docs/packaging/P-30-store-assets.md` | 主包：3 条卖点 + 证据 + 禁止延伸、10+2 张截图清单、标题/短描述/长描述/标签/封面文案、一页纸索引、合规检查表、证据表与复跑、Pass-2、待 lead 定 |
| `docs/packaging/P-30-store-copy.md` | 可粘贴文案净稿：标题、3 版短描述、长描述（含 AI 披露与适龄提示）、18 标签、封面文案两套、发布前自检 |
| `docs/packaging/P-30-one-pager.md` | 一页「一句话说清这游戏是什么」：一句话 / 30 秒读懂 / 还能做什么 / 它不是 / 谁可能喜欢 / 一局速写 |
| `docs/packaging/P-30-assets/scripts/capture_p30_shots.py` | **新增**：从源码在 `/tmp` 打临时 esbuild 预览包（不跑 build-*/vite、不写仓库），Playwright + Chrome 实跑截图并产出 manifest |
| `docs/packaging/P-30-assets/scripts/validate_p30.py` | **新增**：交付自检（必交文件、DRAFT、短描述字数、禁用词、AI 披露逐条对齐、截图尺寸/sha256/manifest、凭据、边界） |
| `docs/packaging/P-30-assets/screenshots/` | **新增**：12 张 PNG（SC-01..SC-10 1440×900 + SC-01M/SC-06M 390×844）+ `capture-manifest.json` |
| `docs/packaging/P-30-assets/evidence/validation.json` | **新增**：自检结果 |
| `docs/handoff/REPORT_P-30.md` | 本报告 |

未触碰：`src/**`、`public/**`、`scenes.html`、`index.html`、`yujian.html`、`scripts/build-*`、`package.json` 等一切游戏与构建文件。

---

## 2. 三条卖点（均有真实画面或数据支撑）

| # | 卖点 | 真实数据 | 真实画面 | 不写什么 |
|---|---|---|---|---|
| S1 | **一年一格，六种年度行动**（静修/游历/访友/营生/探秘境/休养） | `src/data_actions.js:14,18`；`src/life.js:11300,11331,11348`；`test-actions` 75 PASS / 0 FAIL | SC-02（舆图 + 六行动底栏）、SC-03（游历三选一，耗 1 年/得/险） | 不写开放世界/自由探索、实时/动作 |
| S2 | **丹道制符：16 方 · 4 档火候** | `src/data_recipes.js:7,18,53,223`（16 方 = 丹道 9 + 制符 7；4 档 = 文火/武火/猛火/三煨；每世 16 炉）；`test-alchemy` 125 PASS / 0 FAIL | SC-06（1440 四档火候：95/94/79/95%）、SC-06M（390 四档一屏） | 不写无限炼丹、必成/零风险；不把旧阵图混进 16 方 |
| S3 | **御剑云游：一图三程** | `src/yujian/world.js:1-2,11-15,20-27`（320×200m、3 段地标、6 见闻）；`src/yujian/main.js:11,18`（独立存档 `lingxu.yujian.v1`、5 技能）；`REPORT_J-00E.md` | SC-08（山门·云阶）、SC-09（剑冢·万剑）、SC-10（后山·三界门） | 不写开放世界、无缝主线、多人；破坏只记本次拜访内存 |

辅助真实系统（写进长描述与截图，不占主卖点位）：**卡牌斗法 3–5 回合**（`data_duel.js:3,9`，6 招式/16 对手，`test-duel` 115 PASS，SC-05 第 3/5 回合）；**百册 263 项收录**（`codex.js:94,203`，旧册 244/去重 190 + 新玩法 73 = 317/去重 263，`test-codex` 80 PASS，SC-07 显示 3/317 · 3/263）。

---

## 3. 截图清单与采集

- 来源 commit：`4be3f1157eda96382092f9823501378e466faa23`（`lingxu/integration`）。
- 采集：`capture_p30_shots.py`；esbuild 在 `/tmp` 打临时预览包，Playwright + `/opt/google/chrome/chrome` headless（SwiftShader WebGL）真实渲染与操作；**不改源码、不写 dist**。
- 文件：`docs/packaging/P-30-assets/screenshots/`（12 张 + `capture-manifest.json`，含每张 sha256/尺寸/页面/功能/状态）。

| 编号 | 文件 | 尺寸 | 功能 |
|---|---|---|---|
| SC-01 | `SC-01-title-1440x900.png` | 1440×900 | 标题首屏（水墨山门 keyart、12+、合规入口） |
| SC-02 | `SC-02-map-actions-1440x900.png` | 1440×900 | 舆图 + 年岁寿元 HUD + 六种年度行动底栏 |
| SC-03 | `SC-03-annual-action-1440x900.png` | 1440×900 | 年度行动「游历」三选一（耗 1 年 / 得 / 险） |
| SC-04 | `SC-04-event-card-1440x900.png` | 1440×900 | 事件卡「你从哪儿来」：5 个选项写明寿元代价 |
| SC-05 | `SC-05-card-duel-1440x900.png` | 1440×900 | 卡牌斗法第 3 / 5 回合（气血/势/胜率/六招式） |
| SC-06 | `SC-06-alchemy-heat-1440x900.png` | 1440×900 | 丹道「疗伤丹」四档火候（文火/武火/猛火/三煨） |
| SC-07 | `SC-07-codex-263-1440x900.png` | 1440×900 | 百册：旧册 244/190 + 新玩法 73 = 317 / 去重 263 |
| SC-08 | `SC-08-yujian-gate-1440x900.png` | 1440×900 | 云游 · 山门 · 云阶 |
| SC-09 | `SC-09-yujian-sword-1440x900.png` | 1440×900 | 云游 · 剑冢 · 万剑 |
| SC-10 | `SC-10-yujian-backhill-1440x900.png` | 1440×900 | 云游 · 后山 · 三界门 |
| SC-01M | `SC-01M-title-390x844.png` | 390×844 | 移动端标题首屏（`scrollWidth=390`） |
| SC-06M | `SC-06M-alchemy-heat-390x844.png` | 390×844 | 移动端丹道四档火候（`scrollWidth=390`，无横向溢出） |

---

## 4. 文案要点

- 标题：**灵墟**（备选副标「一世的账本」）。
- 短描述 3 版：27 字（≤35）/ 34 字（≤40）/ 41 字（≤50），详见 `P-30-store-copy.md` §2。
- 长描述：钩子 → 这游戏是什么 → 你会做什么（六行动 / 命簿因果 / 渡劫三问 / 斗法 / 丹道制符 / 百册 / 云游）→ 内容体量 → 画面说明 → AI 披露 → 适龄提示。
- 标签 18 个：`叙事` `剧情丰富` `选择导向` `多结局` `修仙` `角色扮演` `文字冒险` `时间管理` `资源管理` `卡牌战斗` `独立` `单人` `水墨` `风格化` `氛围` `重玩价值` `角色培养` `国产`。
- 封面文案两套：A 品牌向（一世的账本 / 你只有一辈子。）；B 玩法钩子向（一年一格，六种行动 / 丹道制符 · 御剑云游）。
- 一页纸：`P-30-one-pager.md`，核心句「你十六岁上山修仙，一年只能做一件事；每件事都花寿元、都记进命簿，欠下的账会在雷落那天被问出来。」

---

## 5. Pass-2（陌生用户复核）

未做真人测试；按任务要求用**全新上下文评审代理**模拟完全没听过游戏的普通玩家，只看 3 条卖点，并隔轮复审：

- **第 1 轮（v1）**：看得懂 是；想点开 是（S1）；不吹牛 是。问题：S2「成算/三煨」费解；S3「纯代码 three.js」技术自嗨、320×200m 与「三界门」偏空泛。
- **v1→v2**：S2 对外改「成功率」、四档改「文火求稳/武火走中/猛火赌品质/三煨多花一年换品质」，补猛火失败例子；S3 删技术词与尺寸（留内部证据），改可感知动作（放五招/砸坑/收见闻/落地进秘境）。
- **第 2 轮（v2）**：看得懂 是；想点开 是（S2，理由「取舍摆在明面上，不玄乎」）；不吹牛 是（「有具体数字和失败后果，说话实在」）。仍指出 S3 设定名偏密。
- **v2→v3 定稿**：S3 对外句只留三段地标名，把「心渊/剑狱/烬灯」移回内部证据；结论 **看得懂 是 / 想点开 是 / 不吹牛 是**。
- 残留：上线前建议真人/隔日复看再校一次首屏钩子。

---

## 6. 合规与验证

- 禁用词扫描：`P-30-store-copy.md`、`P-30-one-pager.md` 全文 0 次出现「开放世界 / 3A / 次世代 / 最 / 第一 / 唯一 / 100% / 顶级 / 极致 / 完美 / 绝对 / 联机 / 多人 / 多语言 / 全程配音 / 已获全部授权」等。
- AI 披露：长描述 §3.6 与主文档 §5.2 逐条照录 `src/legal-config.js` `thirdParty.aiDisclosure`（K-20R / P-04 §2 / P-02 Q7 同口径），自检脚本逐条比对通过。
- 不虚构发行商关系、不写已获全部授权、不写未实现功能；市场/价格数字未写，所有内容数字标来源基线 `4be3f11` + 日期 2026-12-17。
- 门禁复跑（`4be3f11`）：`test-actions` 75/0、`test-duel` 115/0、`test-alchemy` 125/0、`test-codex` 80/0。
- 自检脚本：`python3 docs/packaging/P-30-assets/scripts/validate_p30.py` —— 结果见 §7 回填。

---

## 7. 验证结果

| 检查 | 结果 | 证据 |
|---|---|---|
| `python3 docs/packaging/P-30-assets/scripts/validate_p30.py` | **PASS**（`ok:true` / `fails:[]`） | `docs/packaging/P-30-assets/evidence/validation.json` |
| 短描述字数 | 27 / 34 / 41（上限 35 / 40 / 50） | 自检输出 |
| 禁用词 | 0（`P-30-store-copy.md`、`P-30-one-pager.md`） | 自检输出 |
| AI 披露 | 7 条逐条命中 `src/legal-config.js` `thirdParty.aiDisclosure` | 自检输出 |
| 截图 | 12 张全在：1440×900 = 10，390×844 = 2；每张 PNG 尺寸、sha256 与 manifest 一致 | `capture-manifest.json` |
| 书面边界 | 工作树仅 `docs/packaging/P-30*` 与 `docs/handoff/REPORT_P-30.md`；未改游戏代码/素材/构建脚本 | `git status --porcelain` |
| 门禁 | `test-actions` 75/0、`test-duel` 115/0、`test-alchemy` 125/0、`test-codex` 80/0 | 2026-12-17 复跑 |
| 未跑项 | `build-*` / `vite` / `release-check` / `publish.sh` / 部署（按边界不跑）；真人测试未做 | — |

---

## 8. push 状态

- 已按约定尝试一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git deliver/P-30:refs/heads/deliver/P-30`；失败并停手，**未重试**。
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`（exit 128）。
- token 仅作为进程环境变量传给临时 `GIT_ASKPASS` 脚本，未写入任何文件、报告、`.git/config` 或磁盘日志；脚本用后即删。
- 本地 `deliver/P-30` 已含最终提交与交付 bundle；待 lead 确认仓库写权限后，在仓库内执行 `git push origin deliver/P-30` 即可。

---

## 9. 待 lead 定

1. 标题副标是否用「一世的账本」；封面 A/B 套最终选哪套。
2. 主卖点排序是否保留「六行动 / 丹道制符 / 御剑云游」；卡牌斗法与百册已备好在长描述与截图，可换位。
3. 封面/胶囊成图待美术按两套文案重排；若用 AI 底图，按 K-20R AI 披露同步标注。
4. EA / 1.0 直发未定（影响「抢先体验」标签与版本说明）；价格、发售日、主体信息按 P-22 留待定。
5. 授权待补项（BGM、视频、TTS、GLB 等）仍按 `A-21` / `K-20R` 清单处理，不得写已清。
6. 若验收后合入新提交，需用最终构建重拍（脚本可复跑）并回填完整 SHA。
7. 「26 万字」为集成前口径，本卡不写具体字数；若要对外写字数，请 lead 重拍口径。
