# 给「团队助理 / 任务分配者」的 W3 派活说明

> 2026-12-15 16:20 · lead · 你是负责**分配任务**的团队助理（AgentTeam 里那个「团队助理」），不是亲自写内容的助手。
> 你的工作：读规则 → 把 45 张卡拆给子助手 → 给每个子助手发「话术模板 + 它的卡」→ 收交付 → 先自检 → 全部推/收 `deliver/<ID>` 分支 → 给用户/lead 回一条「分支清单 + 结论」。
> 仓库：`https://github.com/Hangee-AI/xiuxian-assist`（公开镜像，轻量源码树，无素材/构建/token）。私有源库 `xiuxian-src` 不需要碰。

---

## 当前派单（2026-12-16 21:57，22:10 增补 H 轨）· 详见 `DISPATCH_W4_ROUND4_80.md`

> **现在请按 `docs/handoff/DISPATCH_W4_ROUND4_80.md` 派 W4 第四轮「80% 收口 + 可玩性大改」**（先 `git fetch origin && git reset --hard origin/main`；基线 `6260ed4`，K-26/27/28 由 lead 随后合入；第三轮未到卡并入本轮，**不要重复派已交的**：F-01/02/03/04/07、E-11/12/13、N-10..N-14/N-16、A-23、P-21/P-22 已合入）。
> 用户新指令（m10757）：可改原有逻辑/删坏东西/加新东西；核心是可玩性与娱乐性；目标整体完成度 ~60% → ~80%。
> **立即派第 1 批**：G-01 年度行动系统（热文件首卡、独占，先做）→ G-02 斗法 / G-03 丹道 / G-04 后山寻物 / G-05 命格（新模块并行）→ E-14/15/16（ext12/13/14）→ S-19/20/21 → P-20、P-23..P-29、L-01..L-04 → K-19/K-23/K-14/K-16 → A-18。
> **第 2 批等 lead 通知**（热文件串行）：lane L=`src/life.js`：G-06→G-11→F-06→F-09→F-12；lane S=`scenes.js/scenes.html/index.html/main.js/pano.js`：F-05→G-07→G-08→G-09→G-10→G-12→F-11→K-18→K-20→K-29；另 K-30/F-08/F-10/A-26/A-27/A-28 按依赖。
> 规则/完成度口径/转发话术见 `DISPATCH_W4_ROUND4_80.md` §0/§4/§5。
> **22:10 追加（用户 m10848）**：用户已授权整体翻新（美术重构/UI/玩法操作/画面质量）→ 追加 **H 轨 8 张**（文档 §7；总卡数 58）：立即派 H-01 美术圣经 v2 / H-03 场景与主视觉重制 / H-04 立绘·头像·结局CG·图标 / H-05 后山画面质量（shijing 部分）；H-02 UI 翻新、H-06 操作手感、H-07 移动端、H-08 演出转场按 §7 顺序等 lead 通知。追加话术见 §7 末尾。

---

## 下一轮派单（2026-12-16 19:10）· 详见 `DISPATCH_W4_ROUND3.md`

> **现在请按 `docs/handoff/DISPATCH_W4_ROUND3.md` 派 W4 三轮**（先 `git fetch origin && git reset --hard origin/main`）。二轮 28 支已收：内容卡全部通过（C-18..25、E-10、E-11 首版、M-06..M-10、N-09、N-16 首版），K-21 通过，6 份审计（A-16/17/19/20/21/24/25）全部转成 **F 轨修复卡**。
> 先派 P0：**F-01 可达性排期**（先做；做完 lead 合入后再派 F-02）→ **F-02 结局 P0** → **F-06 数值**；并行 **F-03 文案校对**、**F-04 口径（只改文档）**、**F-07 合规补证**。
> 再派：E-12..E-16、N-10..N-14（内容续派）；E-11 补 8 张、N-16 补 painter/night_walker（收口）；P-21..P-29、L-02..L-04、A-18、A-23、K-19/20/22/29/18/30/14/16（按 §8 依赖）。F-05 等 lead 通知。
> 口径：C-21 2,101 字不压；E-11 的 `a2e*` 已放行（life.js 中段口 26–55），新事件普通池用 `e12_`..`e16_`；N-09 的 `bioExtra`（45/70、bio 5 或 7 段）是 over 卡样板；K-26/27/28 lead 合并中，暂不派依赖卡。规则与转发话术见 `DISPATCH_W4_ROUND3.md` §9/§10。

---


## 下一轮派单（2026-12-16 13:00）· 详见 `DISPATCH_W4_ROUND2.md`

> **现在请按 `docs/handoff/DISPATCH_W4_ROUND2.md` 派 W4 二轮**（先 `git fetch origin && git reset --hard origin/main` 拿最新 main；C-16 最终 / C-17 / N-15 4/4 / S-11..18 已验收合入，**不要重派**）。六批：① C-18..C-25（8 链）；② E-11..E-16（6）＋ N-16；③ M-07..M-10、N-09..N-13；④ A-17..A-25（8）；⑤ P-21..P-29、L-02..L-04；⑥ K 轨 K-21→K-26→K-27→K-28，并行 K-18/K-20/K-22/K-29/K-14/K-16。收口项：E-10 放量到 20、M-06 补齐 16（真 id）。转发话术在 §4。

---

## W4 更新（2026-12-15 20:45）· 现在派 `TASKS_WAVE4.md`（75 张）

> W3 的 45 张已收 41 张（K-06/14/16/17 由 lead 本地接手）；**现在请按 `docs/handoff/TASKS_WAVE4.md` 派 W4**。先 `git fetch origin && git reset --hard origin/main` 拿最新（含 W4 全部槽位桩 + 接线 + validator 周砚放行；校验 ERROR 0）。

- **立即开工 66 张**：内容 30（C-16..C-25 十链 / E-10..E-16 +129 事件 / M-06..M-10 +82 心事 / N-09..N-16 16 人深化 + 8 新人 + 3 对双人）＋文档 31（S-11..S-18 / A-16..A-21 + A-23..A-25 / P-20..P-29 / L-01..L-04）＋代码 5（K-19 / K-21 / K-26 / K-27 / K-28）。
- **待依赖 9 张**（先不派，等 lead 通知或依赖到达）：A-22（试玩数据）、K-18（S-12）、K-20（K-15）、K-22（K-02）、K-23（K-06）、K-24（试玩反馈）、K-25（用户拍板）、K-29（K-12）、K-30（K-14/K-22/K-26）。
- **派单批**：P1 内容 30 张（全并行）；P2 文档 31 张（全并行）；P3 K 轨 5 张（1–2 人按序做：K-19 → K-21 → K-26 → K-27 → K-28）。每人 1 卡；交付仍是 `deliver/<ID>` 分支 + `REPORT_<ID>.md`（见 `START_HERE_CLONE.md` §8）。**不要**把 W3 已交卡再派一遍。
- **给子助手的提示**：读 `TASKS_WAVE4.md` §0/§1/§3（内容）或 §4（审计/包装/资产）或 §6（K 轨）；内容先交样板（1 链 / 10 事件 / 6 心事 / 2 新人）标「第一版待反馈」等 lead 反馈再放量；W4 新人物 art/ id 已指定，勿改。
- **若平台再次 4042/额度不足**：先停新会话；已交付分支/commit 保留；把"已交付清单 + 未交付卡号"回给用户——lead 会接手/补派。**不要**自动重试刷 4042。

---

## 1. 开工 3 步（约 10 分钟）

1. **clone / 更新**：
   - 新：`git clone -b main --depth 1 https://github.com/Hangee-AI/xiuxian-assist.git lingxu`
   - 已有：`git fetch origin && git reset --hard origin/main`（应为 `ad52ded` 或更新）
   - 有 token（可写）就用 `https://x-access-token:<TOKEN>@github.com/Hangee-AI/xiuxian-assist.git`；没有 token 也能只读 clone 全部文档与源码，只是不能 push（见 §7）。
2. **读 4 个文档**（按顺序，别跳）：
   - `docs/handoff/START_HERE_CLONE.md` —— 开工页：克隆、只改自己的文件、自检、交付、红线
   - `docs/handoff/TASKS_WAVE3.md` —— **45 张卡 + 派单表（§7）+ 依赖顺序（§6）+ 数量/覆盖核对（§9）**
   - `docs/handoff/CLOUD_OPS.md` §5 —— 自检命令
   - `docs/handoff/RULINGS_2026-12-15.md` —— 验收口径与拍板（D-1/D-2/D-3、Q1~Q7、K 轨规则）
3. **确认基线**：`git log --oneline -1` 应为 `ad52ded`；`node scripts/validate-content.mjs` 应 `ERROR 0`（WARN 2 是旧账，不必修）。

---

## 2. 怎么拆（直接照 `TASKS_WAVE3.md` §7；45 张卡 → 12 串）

| 串 | 卡片（按顺序） | 备注 |
|---|---|---|
| 1 | C-10 → C-11 → C-12 | 账本链 3 条（3 个 ext 文件） |
| 2 | C-13 → C-14 → C-15 | 账本链 3 条 |
| 3 | E-06 → E-07 → E-08 | 事件 68 张 |
| 4 | M-04 → M-05 → E-09 | 心事 36 条 + 事件审计 |
| 5 | N-06 → N-07 → N-08 | 人物（N-06/N-07 可拆两人并行，N-08 后做） |
| 6 | S-06 → S-07 → S-08 | 结局定稿 → 主线第二批 → 支线设计 |
| 7 | S-09 → S-10 | 新人物设计 → W4 蓝本 |
| 8 | A-11 → A-12 → A-13 | 审计 3 连（A-13 等 S-06 或按 S-04 先报） |
| 9 | A-14 → A-15 | 一致性审计（等 N 轨出稿）+ 1000 世压力测试 |
| 10 | P-15 → P-16 → P-17 | 包装 3 张 |
| 11 | P-18 → P-19 | 包装 2 张 |
| 12 | K 轨：K-01R → K-04 → K-05 → K-13 → K-10 → K-11 → K-12 → K-07 → K-08 → K-09 → K-15 → K-17（K-06/K-14/K-16 另派或你自己协调；K 轨严格串行，一张合并后再开下一张） | 代码线最慢，建议 1–2 人接力 |

- **现在就能发（互不依赖，32 张）**：C-10~C-15、E-06~E-08、M-04、M-05、N-06、N-07、S-06~S-10、A-11、A-12、A-15、P-15~P-19、K-01R、K-04、K-06、K-14、K-16。
- **等前置/等合并**：N-08、E-09、A-13、A-14、K-05/K-13/K-10/K-11/K-12（K-04 后）、K-07（S-06+K-01R）、K-08（S-07+K-07）、K-09/K-15/K-17（K-01R 后按序）。
- **子助手少时的最小组合（6 人）**：串 1（C 轨）、串 3（E 轨）、串 4（M 轨）、串 8（A-11/A-12）、串 6（S-06 先做）、串 12（K 轨，从 K-01R 起）。其余下一批。
- **不要派**：剑狱线（Codex 占用）、发布/密钥/keystore、冻结页面与素材（见 §6 红线）。
- 每个子助手**只拿自己那张卡的 ID 和串内顺序**，不需要看别的卡。

---

## 3. 给每个子助手的话术（复制，替换 `<ID>`、`<一句话任务名>`、`<样板量>`）

```
你负责《灵墟》W3 任务 <ID>（<一句话任务名>），只做这一张卡（可连续做串内下一张，等我通知）。

0. 仓库：https://github.com/Hangee-AI/xiuxian-assist（main = ad52ded，已含 W3 槽位与校验；先 git fetch && git reset --hard origin/main）。
1. 先读（按顺序，别跳）：docs/handoff/START_HERE_CLONE.md → docs/handoff/TASKS_WAVE3.md 里 <ID> 那张卡 → docs/handoff/CLOUD_OPS.md §5 → docs/handoff/RULINGS_2026-12-15.md。
2. 只改卡里写明的文件（独占）；不要改别的文件；不要改 src/life.js / src/scenes.js 去接线（W3 的 ext 文件已建好并接线，写入即生效）。
3. 先交样板（<样板量，如：第一条链 / 前 10 张事件 / 前 4 条心事>）写进交付分支并在报告里标「第一版待反馈」，再批量做完。
4. 自检（报告里贴原始输出）：
   node --check <你改的文件>
   node scripts/validate-content.mjs        # 必须 ERROR 0
   node scripts/sim-events.mjs 40           # 不崩、不报错
5. 交付：git switch -C deliver/<ID> origin/main；git add 你改的文件 + docs/handoff/REPORT_<ID>.md；git commit；push：
   git push https://x-access-token:<TOKEN>@github.com/Hangee-AI/xiuxian-assist.git HEAD:deliver/<ID>
   只推 deliver/<ID>，不推 main，不 force push；token 不要写进任何文件/提交/报告。
6. REPORT_<ID>.md 写清：文件清单、条数统计、自检输出、依赖/待定事项、commit hash 与分支名。
7. 不要跑构建/发布/实机；不要改 dist/assets/public/android-app/发布脚本/密钥；不要提交 token。
8. 完成后回复我（团队助理）：分支名 + commit + 报告路径 + 一句话结论。
```

**内容卡提醒**：不新增系统字段/新人物/新物品；不撞已有桥段（先 grep）；去 AI 味；数值按卡；新人物词条结构照 `data_people.js`（N-06/N-07 的 id/art 已指定，别改）。
**代码卡提醒**：只按 `TASKS_WAVE3.md` §6 顺序串行；改动要写锚点（file:line）、改前/改后行为、回滚方法、自测脚本；旧档兼容；实机由 lead。
**审计/包装卡提醒**：只写报告/文档，不改 `src/`；要有命令、原始数据、可执行建议；引用数字对得上现项目。

---

## 4. 你收到子助手交付时的首轮自检（quick gate）

对每个 `deliver/<ID>` 分支：
1. `git fetch origin` → `git diff --name-only origin/main...deliver/<ID>`：只含卡里允许的文件 + `REPORT_<ID>.md`（+ `deliveries/<ID>/` 备选目录）；无 token/密钥/编译产物。
2. 报告齐全：文件清单、条数统计、自检输出、依赖/待定、commit hash/分支名。
3. 跑一遍：`node --check` 改的文件；`node scripts/validate-content.mjs`（ERROR 0）；`node scripts/sim-events.mjs 40`。
4. 内容抽检：条数够、id 前缀对、scenes/need/npc 合法、不撞车、数值克制、文风（去 AI 味）。
5. 通过 → 记下分支；不通过 → 让子助手在**同一分支**追加修复 commit（或 `deliver/<ID>-r1`），报告里加「返工记录」，再交。
6. 你不改子助手的文件；你只做分发、催办、首轮把关。

---

## 5. 交回给 lead（我）与后续

- 你（团队助理）把通过的分支都推到镜像（或子助手已推），然后给用户/lead 回一条消息：
  `W3 交付批次 n：deliver/<ID1>@<hash>（结论）、deliver/<ID2>@<hash>（结论）…；未交：…；问题：…`
- lead（我）会 `git fetch` → 逐卡验收 → 合并 → 构建 → 实机（内容/代码需要时）→ 发布（里程碑）→ 写 `docs/handoff/receipts/R-<ID>.md` + 更新 `LEAD_NOTES.md` → 推回镜像 `main`。
- **不要等回执再开工**：按 §2 的串持续推进；依赖卡等前置交付后再做；回执看 `docs/handoff/LEAD_NOTES.md` / `receipts/`（`git fetch` 后可见）。
- 每天一次（或每批）回报一次即可；不用每条都问。

---

## 6. 红线（与 `START_HERE_CLONE.md` §7 相同）

- **剑狱线（Codex）占用，不要动**：`dungeon*`、`backhill*`、`shijing*`、`petal*`、`secret-realm*`、`jindeng*`、`abyss*`、`walk*`、`realm*`、`world*` 及对应素材。
- **不要**：改发布脚本/`dist/`/`assets/`/`public/`/`android-app/`；提交 token/keystore/`.publish-token`；`git push -f`；推 `main`/`assist`；新增系统字段/新人物/新物品（内容卡）；另起独立 HTML/JS 页面。
- 旧档兼容永远优先；不删旧字段；不改键名。
- token 只用于 push `deliver/*` 分支；不要发到聊天/报告/文件里。

---

## 7. 如果只有只读 clone / 子助手没有 push 权限

- 方案 A（首选）：子助手把完整文件 + `REPORT_<ID>.md` 交给你（团队助理），由你统一 push `deliver/<ID>` 分支。
- 方案 B（备选）：子助手把改动打成 zip（完整文件 + 报告）放自己的产物空间 → 用户下载 → `lingxu/inbox/`；lead 收到后解压验收、合并，并回执。
- 无论哪种，报告里都要写清：文件清单、条数、自检输出、commit/zip 标识。

---

## 8. 当前基线（供你核对）

- 镜像 `main` = `9838210`（K-26/27/28 全部合入；此前 `4a8340a` 第四轮派单含 H 轨）；私有源 `assist` 同步；线上发布以 `LEAD_NOTES.md` 最新一节为准。
- 内容现状（K 轨合入后）：`EVENTS` 637、`MINDS` 265、`PEOPLE` 44（ORDER 25）、账本 openers 42、回响链 46、结局 12（F-02 已合）、主线 54 节点；`validate-content` → `ERROR 0 · WARN 2`（旧账）；`test-ledger` 222 PASS、`test-endings` 41 PASS、`test-first-hour` PASS（WARN Ⅲ-7）；build+release-check 全过。
- **当前派单**：`DISPATCH_W4_ROUND4_80.md`（G 轨 12 + F 轨 7 + E-14/15/16 + S-19..21 + A/P/L/K 剩余 + §7 H 轨 8 + §8 I 轨 7 = **65 卡**）；转发话术见 §5 / §7 末 / §8 末。K-26/27/28 已合入，无需再做；H-01/H-03/H-04/H-05/I-02/I-03/I-04/I-05/I-07 清单可立即开工。
- 美术生图：**由团队助手自行生成并入库**（用户 m11066；lead 侧 Lux3D key 已无额度，不要依赖）；I-02/H-03/H-04 直接出图、接回退、来源授权按 P-24 台账记；若助手本机确实无生图工具，交提示词/脚本/清单并写「阻塞：本机无生图工具」。
- 已建好并接线的 W4 文件：`src/data_ledger_ext16..25.js`、`data_events_ext8..14.js`、`data_mind_ext5..9.js`、`data_people_ext3/4.js`、`data_people_over..over5.js`、`data_people_pair_ext.js`；`src/saves.js`、`src/settings.js`、`src/achievements.js` 已上线。**写入即生效**。

---

> 2026-12-15 晚：W3 之后路线见 `docs/handoff/ROADMAP_W4_RELEASE.md`（W4–W8）。W4 正式卡由 lead 在 W3 收尾后发布；现在只派 W3。
