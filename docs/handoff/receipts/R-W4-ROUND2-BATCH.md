# R-W4-ROUND2-BATCH · W4 二轮 28 支交付批次回执（2026-12-16 19:00）

> lead · 已合入 main（本批 commit）；后续未到卡见 `DISPATCH_W4_ROUND3.md`。单卡回执默认以本文件为准，不再逐张另写。

## 结论总表

| 卡 | 结论 | 说明 / 口径 |
|---|---|---|
| C-18..C-25（8 链） | **通过** | 8 条新链全部真 id（`steward`/`lib_clerk`/`measure_elder`/`dan_granny`/`lib_scribe`/`laozu` 二链/`zhouyan`/`w_03`）；`node --check`、合入后 `validate-content` ERROR 0 · WARN 2、`test-ledger` 222 PASS、`check-chain` OK、`sim-events` OK。链名：`roomkey`(C-18)/`inkcopy`(C-19)/`lingce`(C-20)/`yaopu`(C-21)/`libscribe`(C-22)/`taimu`(C-23)/`tongmen`(C-24)/`chatan`(C-25)。**C-21 待定两项均接受**：全链 2,101 字不压（1,500 是下限不是上限）；「旧炉」不写死年数 OK（读 `e.opened` 的方案不必做）。C-24 `who:'zhouyan'` 通过（未进 PEOPLE）。 |
| E-10 | **通过（20/20 收口）** | 20 张；R-E-10 三项反馈已落实；early 山脚类、16–26 窗口、chain 1 张均合规。 |
| E-11 | **通过（首版 10/18）→ 放量到 18** | `a2e9_*` 前缀保留。lead 已改 `src/life.js` 中段口：`midPool`/`seenA2`/`SYSTEM_RE` 放行 `a2e*`，中段窗口 26→55 岁（E-11 年龄 30–55）。报告里「600 世 0 次」的根因已修。补 8 张到 18 即可收口（题材不重复：page_37/two_bowls/needle_eye/bronze_tag/three_furnaces/half_name/stump/road_post/catalog/lineage 已占）。 |
| M-06 | **通过（16/16 收口）** | 占位已换真 id；`bioExtra` 45/70 通过。 |
| M-07 / M-08 / M-09 / M-10 | **通过** | 18/16/16/16 一次交齐；题材与现有 ext 不撞；`validate` WARN 仅旧账；均「第一版待反馈」→ 本回执即通过，收口。 |
| N-09 | **通过（3 人收口）** | `xiao`/`shen`/`jiangyi` 的 `bioExtra`(45/70)+`lines` 2/3/4+邀请/战斗深化可用。**validator 已按 N-09 口径放宽**：`bio` 5 段或 7 段（at 可含 45/70、严格递增）；合入后 WARN 回落 2。后续 over 卡同一口径（每人 `bioExtra` 2 段 at 45/70）。 |
| N-16 | **通过（2/4 样板）→ 补 painter / night_walker** | `noble_lady` 洛清（c_06）、`red_blade` 宋绫（c_07）通过；PEOPLE 42 / ORDER 25。**painter 顾青（c_08）、night_walker 阿九（c_09）** 按同格式补到 4/4。 |
| K-21 | **通过（PASS 86 / FAIL 0 / WARN 3）** | `scripts/test-first-hour.mjs` 已合入。3 个 WARN（首次回响非每世露面、陈执事/裴七记忆点在自然排期不可靠）→ 进 **F-08** 与 F-01 一起处理。`--draws` 默认 2 次/年保留。 |
| A-16 | **已收（转 F-05、F-08）** | P0/P1 8 项进 F-05（首小时修复）；口径（「首十分钟 · 3/7」改名、回响/埋点）进 F-05/F-08。 |
| A-17 | **已收（转 F-01）** | 可达性 367/550 事件、22/34 链开头、82/183 心事；单世 p50 31；med 练气流开链 32.4%；`check-chain` 7/10 夹具缺 origin/way/run → 全部进 F-01。探针与 raw 已合入 `docs/handoff/A-17/`。 |
| A-19 | **已收（转 F-02）** | D1/D2/D3 三个 P0（井/灯可达顺序、井吃灯、传误判）进 F-02；其余 P0 一并。 |
| A-20 | **已收（转 F-04）** | 45 条口径不一致（P0 22/P1 15/P2 8）→ F-04 改文档/README/包装口径（不动 src）。 |
| A-21 | **已收（转 F-07；需用户/lead 提供凭证）** | 音频授权、AI 图/视频水印与生成记录、GLB 凭证、TTS 条款；报告 `docs/packaging/A-21-rights-ledger.md` 已入库。 |
| A-24 | **已收（转 F-06）** | 8 条数值异常（P0×3/P1×3/P2×2）+ 口径 1 条；whatif 原始数据在 `docs/handoff/A-24/`。 |
| A-25 | **已收（转 F-03）** | P0 12 / P1 13：女性主角「师兄」~25 处、小满「他」15 处代码+5 文档、道侣「TA」33 行等；F-03 负责修（src 文本 + docs/lore）。 |
| K-26 / K-27 / K-28 | **已收，lead 合并中（暂不入 main）** | 三张都改 `src/scenes.js`/`scenes.html`/`index.html`/`src/main.js`，互相冲突，需 lead 手工顺序合入；合入后再回执/放后续依赖（F-05 依赖）。K-27 待定：`pano.js` 9 格旧槽位本批不动，保留现状；命簿原单份导出保留。K-26 成就接入按报告方案，Steam 映射留 K-30。 |
| A-16/A-17/A-19/A-24 附件 | — | A-16/A-20/A-25 仅报告入库（证据在其本机 `out/`，未随分支提交）；A-17/A-24 原始 raw 已随分支入库。 |

## 本批合入后基线

- `EVENTS 588`（+38：C-18..25 链进事件 + E-10 收口 + E-11 10 张 + 其他）、`MINDS 265`、`LEDGER_OPENERS 42`、`回响链 46`、`PEOPLE 42`（ORDER 25）。
- `validate-content`：**ERROR 0 · WARN 2**（旧账：`丹房起火` 重名、`med` 第一幕仅 1 个第二笔）；`test-ledger` **222 PASS / 0 FAIL**；`check-chain` OK；`sim-events` OK；`build-viewer-test` + vite + `clean-dist-hashes` + `release-check` 全过。
- lead 在 `src/life.js` 的两处改动（本批）：`midPool`/`seenA2`/`SYSTEM_RE` 放行 `a2e*`；中段窗口 26–55。`scripts/validate-content.mjs`：`bio` 5/7 段、at 允许 45/70。

## 下一步

- 未到卡续派 + 新增 F 轨修复卡 → `docs/handoff/DISPATCH_W4_ROUND3.md`。
- K-26/27/28 合入、0.3.0 由 lead 做。
