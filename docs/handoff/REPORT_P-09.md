# REPORT_P-09 · 上线 Runbook / 发布检查清单 / 回滚预案

> 2026-12-15 · P 轨前半第 4 张 · 报告人：包装助手
> 交付：`docs/packaging/P-09-launch-runbook.md` + `out/P-09/`

## 给用户的三行话

- 交了：T-7 / T-1 / T / T+1 / T+7 五段检查清单、线上冒烟 10 项、三级回滚（内容/构建/平台）、热修流程、存档与 Steam 段（标「待 K-02」）、发布记录模板。
- 自检：`check.mjs` → PASS（路径缺失 0、表格列数一致、禁用词 0；1 条 WARN 是 P-02 尚未交付，预期内）；`node --check` 4 文件 OK；`sim-events 40` 正常。
- 想请 lead 定：发布窗口与频率、回滚判定线是否照 §7.2、热修窗口 72 小时是否合适、是否要灰度/预览环境、公告由谁写。

---

## 1. 这张卡做了什么

- **命令表**：把「哪些命令能在这里跑、哪些只能 lead 在工作区跑」写清楚。本卡只跑了 `node --check` 与 `sim-events 40`；`build:all` / `release:check` / `regress` / `verify:chain` / `publish.sh` 全部标「未执行」（按卡禁止，且快照缺素材/dist）。
- **发布链描述**取自 `scripts/publish.sh` 头注释与实际步骤：校验 → 打包（`build-viewer-test` + 可选 shijing/petal2d）→ 同步 `dist-share` → 提交发布仓库 → push；Cloudflare Pages 监听 `main`，约 1 分钟生效。
- **检查清单**分两段：内容/代码（构建、release-check、regress 5 图、verify:chain 9 步、坏档、调试残留、390×844）与授权/商店/运营（P-04 台账、P-06 音频授权、P-02 文案、P-03 素材、P-07 排期、P-08 媒体包）。
- **冒烟 10 项**：标题页、全景、命簿、记账、三途、渡劫/大限、子页入口、移动端、console、存档；任一项失败不公告。
- **回滚**：L1 内容 revert → 重新发布；L2 发布仓库 revert 到上一成功 commit；L3 Cloudflare Pages 控制台 Rollback。每条给验证与通告要求；禁止 `push -f`、禁止手工删发布锁。
- **回滚判定线**（满足即回滚）：首页/命簿 5xx 或白屏 >5 分钟；存档清空/旧档读不了且 30 分钟内修不好；付费链路异常（Steam 阶段）；版权投诉且资产未替换。
- **Steam 段**：逐项标「待 K-02 / K-14 / P-02 / P-03 / P-04 / P-05 / P-11」，并写明在 K-02 交付前不对外承诺 Windows/Steam 日期。

---

## 2. 自检原始输出（逐字粘贴）

```text
# SELFTEST P-09 · 2026-12-15 13:41:27 CST

$ node out/P-09/check.mjs docs/packaging/P-09-launch-runbook.md
=== INFO ===
文档 docs/packaging/P-09-launch-runbook.md：7493 chars / 273 lines / 26 headings / 68 table rows
素材/产物不在快照，跳过: assets/fonts/LICENSE-NotoSerifSC.txt
素材/产物不在快照，跳过: dist/panorama.html
素材/产物不在快照，跳过: dist/scenes.html
素材/产物不在快照，跳过: dist/灵墟.html
文件名（非路径，跳过 6 个）: GAME_RELEASE_OPTIMIZATION.md, P-04-assets-ai-legal.md, P-05-market-pricing.md, app-version.json, package.json, publish.sh
路径引用：检查 6 个，缺失 0 个
表格：列数一致
禁用词：0 处（应只出现在「禁忌/不写」语境）
口径词「联机」L90: - [ ] 标签 15–20 个，不含「开放世界/联机/多语言」。
口径词「多语言」L90: - [ ] 标签 15–20 个，不含「开放世界/联机/多语言」。
口径词「开放世界」L90: - [ ] 标签 15–20 个，不含「开放世界/联机/多语言」。
口径词：3 处（人工确认均在负面/禁令语境）
life.js: MINDS=57 LEDGER_OPENERS=8 EVENTS=282
data_people.js: PEOPLE=28
data_fate.js: ENDINGS=5 (同行/欠着/各走各的/反目/死别)
bgm.js: TRACKS=6 BATTLE=true ENDING=true
audio.js: SOUND=28 (open,click,good,bad,fog,thunder,page,archive,thread,seal,coin,wound,ascend,omen,bell,warn,swing,hit,slash,charge,charm,down,hurt,heart,dodge,perfect,break,block)
audio.js: combatSfx=9 (thud,roar,slash,crit,heal,talisman,defeat,victory,flee)
bgm.setMode 调用点（src/ 内，排除 bgm.js）：0 
make-narration.py 输出名含 "-1"：true；含 "-full"：false
pano.js 期望 "-full"：true
=== WARN ===
外部待交付（预期未到）: docs/packaging/P-02-steam-page.md
=== RESULT === PASS | warn 1
exit=0

$ node --check src/bgm.js src/audio.js src/pano.js src/main.js
node --check: 4 files OK (cards changed docs only; JS untouched)

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 62，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

> WARN 只有一条：`docs/packaging/P-02-steam-page.md` 属 P-02 交付物，本仓库还没有，属预期；不是本文错误。

---

## 3. 改动文件清单

| 文件 | 类型 |
|---|---|
| `docs/packaging/P-09-launch-runbook.md` | 新增（273 行） |
| `out/P-09/docs/packaging/P-09-launch-runbook.md` | 镜像 |
| `out/P-09/REPORT_P-09.md` | 本报告 |
| `out/P-09/SELFTEST.txt` | 自检原始输出 |
| `out/P-09/check.mjs` | 自检脚本 |

未改 `src/**`、页面、`scripts/**`、`package.json`、`publish.sh`；未执行任何发布/构建命令。

---

## 4. 与既有内容对照

- 检查项对齐 `GAME_RELEASE_OPTIMIZATION.md` §5.3 的发布门禁清单（已做/未做逐条能在本文找到对应钩子）。
- 基线 commit 引 `docs/handoff/LEAD_NOTES.md`（发布 `4edc868`、源码 `f3570a6`），并提醒发布前重新记录，避免拿旧基线回滚。
- 与 P-06 联动：音频授权是 T-7 的阻断项；与 P-02/P-03/P-04/P-05 联动：商店素材与文案未就绪则不进 T。
- 未把「Web 发布」写成「Steam 发布」；桌面/Steam 全部标「待 K-02」。

---

## 5. 待 lead 定

1. 发布窗口与频率（每卡合并即发，还是攒版本）。
2. 回滚判定线是否照 §7.2 执行（尤其「存档问题 30 分钟」）。
3. 热修窗口 72 小时是否合适。
4. 是否引入灰度/预览环境（当前只有一条线上链）。
5. 公告由谁写、首发在哪个平台（P-07 账号未定）。
6. Steam 阶段的 Demo 边界与 Next Fest 目标（等 P-05）。
7. 发布记录表放哪（本文模板是否够用）。

## 6. 未做的事 / 风险

- 未实际跑发布链（按卡禁止），清单里的命令耗时/失败模式来自脚本与文档，不是本次实测。
- Cloudflare Pages 的回滚入口与账号权限未验证，需 lead 在控制台确认一次。
- 存档兼容只在文档层写「不降 `SAVE_VERSION`」，未做跨版本坏档演练（属 A-09/K-05）。
- Steam 段全部为待办，当前**不可执行**；K-02 交付后需回填实际构建与上传步骤。
