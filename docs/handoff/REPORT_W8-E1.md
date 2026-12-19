结论：部分 PASS（清单 46 项交付完成：GO 39 / NO-GO 1 / 等用户 6；唯一非用户 NO-GO 是线上 1.0-rc.2 仍经 Cloudflare 缓存返回 10/11 个禁用音频 `200 audio/mpeg`，需 lead/R-PLAT purge 并复验；其余非用户项 GO，其中 W8-A4 阈值/文档与 1.0.0 终包/发布后复核为条件 GO；用户 6 项全部「等用户」未伪造）

# REPORT W8-E1 · 发布清单 v2 & Go/No-Go 评审

- 卡：W8-E1（批 1）
- 分支：`deliver/W8-E1`（从 `origin/main@5908541` 切出）
- 交付提交（清单 + 复跑证据）：`94acfc9397a03878d734a8af1835c593b8f36918`
- 基线：`origin/main = 5908541`（`package.json` `1.0.0-rc.2`；线上 `v1.0.0-rc.2`）
- 未改：任何 `src/`、路由、存档 key、版本号、热文件、发布树、线上；未跑 `build-*` / `vite` / `release-check` / `publish.sh` / 未部署。

## 1. 改动文件

| 路径 | 类型 | 说明 |
|---|---|---|
| `docs/packaging/RELEASE-CHECKLIST-1.0.md` | 新增 | 46 项 Go/No-Go 清单：按 DISPATCH §4 8 条 Gate 组织 40 项非用户条件（GO 39 / NO-GO 1）+ 用户 6 项（等用户）；每项带责任人、回滚/失效预案、证据链接或命令 |
| `docs/handoff/rehearsal/W8-E1/validate-content.log` | 新增 | 本卡实跑：exit 0，ERROR 0 · WARN 2 |
| `docs/handoff/rehearsal/W8-E1/test-first-hour.log` | 新增 | 本卡实跑：exit 0，PASS 88 / FAIL 0 / WARN 1 |
| `docs/handoff/rehearsal/W8-E1/test-endings.log` | 新增 | 本卡实跑：exit 0，107 PASS / 0 FAIL |
| `docs/handoff/rehearsal/W8-E1/test-fates.log` | 新增 | 本卡实跑：exit 0，87 PASS / 0 FAIL |
| `docs/handoff/rehearsal/W8-E1/test-ledger.log` | 新增 | 本卡实跑：exit 0，222 PASS / 0 FAIL |
| `docs/handoff/rehearsal/W8-E1/test-save.log` | 新增 | 本卡实跑：exit 0，15 PASS / 0 FAIL |
| `docs/handoff/rehearsal/W8-E1/check-chain.log` | 新增 | 本卡实跑：exit 0，全部 OK |
| `docs/handoff/rehearsal/W8-E1/metrics-gate.log` | 新增 | 本卡实跑：exit 1，18/24；6 FAIL 全部因脚本阈值仍为旧 R-18-08/阈值 |
| `docs/handoff/rehearsal/W8-E1/online-probe-and-tree.log` | 新增 | 本卡实跑：rc2 线上 probe 全 200；发布树 `b0a83c9` 无禁用音频路径 |
| `docs/handoff/rehearsal/W8-E1/online-forbidden-audio-probe.log` | 新增 | 本卡实跑：11 个禁用路径 10 个返回 `200 audio/mpeg`（P0 残留） |
| `docs/handoff/rehearsal/W8-E1/online-forbidden-audio-cachebust.log` | 新增 | 本卡实跑：`?nocache` 全为 HTML、`cf-cache-status: HIT`、`age: 92480` |

## 2. 命令输出（原始摘要；完整见日志）

### 2.1 内容/功能门禁（全部 exit 0）

```text
$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node scripts/test-endings.mjs
===== 107 PASS / 0 FAIL =====

$ node scripts/test-fates.mjs
===== 87 PASS / 0 FAIL =====

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1
```

### 2.2 `metrics-content --gate`（exit 1；阈值未同步，实值=R-19-01）

```text
内容量：事件 755 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 68 · 回响链 72 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 385679
节奏 40 世：中位 129 卡 · 纯读 77 分 · 含决策 95 分（实读 80/98）· 重复 0.04% · 空档年 0
可达性 300 世：事件 243/755（32.2%，目标 100% 未达/披露）· 开篇 66/68（97.1%）· 心事叫住 222/265（未叫住 43，披露）
出现率 R-18-01：常规层 28/704（4%，披露）· 稀有层 40 世覆盖 100% / 300 世覆盖 100% / 300 世均值 42.1%
结局 R-18-02：默认 40 世 10/12（披露）· 280 世 12/12（单 seed 最高单类 22.5%）
硬门槛：FAIL（18/24）
  FAIL content.events：755（目标 ==687）
  FAIL content.ledger_openers：68（目标 ==42）
  FAIL content.echo_chains：72（目标 ==46）
  FAIL content.data_cjk_chars：385679（目标 ==322508）
  FAIL pace.visible_incl_decision_minutes：98（目标 range70–95）
  FAIL reach.openers_coverage_pct：97.1（目标 ==100）
```

- 说明：6 个 FAIL 均为 `scripts/metrics-content.mjs` 阈值仍为旧值；实测值逐项等于 R-19-01 最终口径（755 / 385,679 / 68 / 72 / 98∈[70,105] / 66/68=97.1）。阈值更新归 W8-A4，合入后复跑应 24/24；本清单该项标 `GO（条件：W8-A4 合入后复跑）`。
- 本卡运行 `metrics-content` 会覆盖 `docs/handoff/metrics-1.0.0-rc.2.{json,md}`，已 `git checkout --` 还原，未纳入提交（避免改基线产物）。

### 2.3 线上探测与发布树核对（exit 0）

```text
$ node scripts/rollback-publish.mjs probe --url https://xiuxian1-a10.pages.dev/
HTTP            : 200 · server=cloudflare
index           : index-DaFHhXu4.js (200) / index-B-9Cjs8w.css (200)
version_match   : true (期望 1.0.0-rc.2)
scenes.js       : 200 · 3092144 B · sha1[10]=2485502b59 · html=false
shijing.js      : 200 · 2584195 B · sha1[10]=3c25e8965b · html=false
yujian.js       : 200 · 705618 B · sha1[10]=d568df0c4a · html=false
scenes.html     : 200 · 338600 B · html=true
shijing.html    : 200 · 53235 B · html=true
yujian.html     : 200 · 50196 B · html=true
petal2d.html    : 200 · 27370 B · html=true
dungeon.html    : 200 · 1472953 B · html=true
panorama.html   : 200 · 50272 B · html=true
== rc2 release tree forbidden audio path check ==
b0a83c94a816d6a41aee7f33d56d11e493ceecc6
no forbidden audio paths in release tree
```

### 2.4 唯一 NO-GO：线上禁用音频 CDN 残留

```text
$ # 11 个禁用路径直连
assets/voice/bgm/bgm-1.mp3 -> 200 audio/mpeg 1453004
assets/voice/bgm/bgm-2.mp3 -> 200 audio/mpeg 2212172
assets/voice/bgm/bgm-3.mp3 -> 200 audio/mpeg 1738988
assets/voice/bgm/bgm-4.mp3 -> 200 audio/mpeg 1474604
assets/voice/bgm/bgm-5.mp3 -> 200 audio/mpeg 743948
assets/voice/bgm/bgm-6.mp3 -> 200 audio/mpeg 2620021
assets/voice/bgm/battle.mp3 -> 200 audio/mpeg 985292
assets/voice/bgm/ending.mp3 -> 200 audio/mpeg 435788
assets/voice/bgm/tiyuan-01.mp3 -> 200 text/html; charset=utf-8 33385
assets/voice/intro-a-full.mp3 -> 200 audio/mpeg 69371
assets/voice/intro-b-full.mp3 -> 200 audio/mpeg 96251

$ # cache-bust 与响应头
assets/voice/bgm/bgm-1.mp3?nocache -> 200 text/html; charset=utf-8 33385
assets/voice/bgm/battle.mp3?nocache -> 200 text/html; charset=utf-8 33385
assets/voice/bgm/ending.mp3?nocache -> 200 text/html; charset=utf-8 33385
assets/voice/intro-a-full.mp3?nocache -> 200 text/html; charset=utf-8 33385
assets/voice/intro-b-full.mp3?nocache -> 200 text/html; charset=utf-8 33385
content-type: audio/mpeg
cf-cache-status: HIT
age: 92480
cache-control: public, max-age=0, must-revalidate, public, max-age=604800
```

- 结论：源/发布树已删（发布树 `b0a83c9` 无这些路径；`?nocache` 为 SPA HTML），但 Cloudflare 边缘缓存仍在返回旧音频（`cf-cache-status: HIT`、`age≈25.7h`）；与 `REPORT_W7-G5.md §4.3` 的 1.0-rc 线上 P0 是同一问题，rc2 未清。**在 lead/R-PLAT purge 缓存并逐条复验前，1.0.0 不宜叠加发布**。

## 3. 验收逐条对照

| 验收项 | 结果 | 证据 |
|---|---|---|
| 交付 `docs/packaging/RELEASE-CHECKLIST-1.0.md`；20+ 项 Go 条件逐项 GO/NO-GO + 责任人 + 回滚 | PASS | 文件共 **46 项**（非用户 40 项 + 用户 6 项）；每行含判定/责任人/回滚/证据 |
| 每项有证据链接/命令 | PASS | 每项均引用仓库文件/命令；本卡实跑日志在 `docs/handoff/rehearsal/W8-E1/`；另有 §10 复跑命令 |
| 除用户项外全部 GO | **部分未达**：39 GO / **1 NO-GO**（线上禁用音频 CDN 残留，P0，lead 可清）；未把 NO-GO 写成 GO；其余条件 GO 均已标注「待 W8-A4 合入 / 1.0.0 终包 / 发布后复核」 | `RELEASE-CHECKLIST-1.0.md §0.1`、§5 第 5.5 行 |
| 用户项（真人试玩 5 人、Steamworks AI 回执+条款、主体/定价/语言/发售日、音乐授权、美术确认、上线后宣发）标「等用户」不伪造 | PASS | 清单 §9 U1–U6：全部 `等用户`，证据指向 BLOCKED/占位/无记录；未编造数据/回执/主体 |
| 可对照 DISPATCH §4 的 8 条 Gate 组织条目 | PASS | 清单 §1–§8 对应 Gate 1–8（Gate 1 口径/2 测试/3 模拟/4 体验/5 构建包/6 可玩包/7 线上/8 物料），§9 用户项，§0.1 阻断 |
| 1.0.0 实际构建/发布不由本卡做 | PASS | 未改版本号/源码/发布树/线上；未跑 build/vite/release-check/publish |

## 4. 遗留 / 待 lead 定

1. **P0 线上禁用音频缓存**：请 lead/R-PLAT purge Cloudflare 缓存（或重部署触发清理），再跑清单 §10 的 11 路径探测；全部非 `audio/mpeg` 后本项可改 GO。
2. **W8-A4 依赖**：`metrics-content --gate` 当前 18/24 是旧阈值；W8-A4 合入后复跑 24/24，并清理 24 个文档里的旧数字（当前基线 grep 命中 24 个文件）。
3. **1.0.0 终包/终版构建**：W8-A3/A6/A1 合入后由 lead 重建、复跑 `release:check`/`build:all`/干净目录 `publish.sh`、回填 sha256/体积/文件数；W8-E3 做线上复核。
4. **用户 6 项**按 §9 等用户，不由团队代填；其中主体 7 字段在 `src/legal-config.js`（W8-D4 另有字段说明/示例清单）。
5. **1.0-rc2 发布树 hash 口径**：派单/裁决记 `2d5c76b`，发布仓库实测 `b0a83c9`（详见 `REPORT_W8-A7.md §3`），本清单按实测 `b0a83c9` 引用，待 lead 定。

## 5. 推送回执

- 分支：`deliver/W8-E1`（从 `origin/main@5908541` 切出，非 force）。
- 提交：`94acfc9`（清单 + 证据）→ `b33b1fb`（本报告）。
- 推送结果：`git push origin deliver/W8-E1` **exit 0**（未 403；token 仅经临时 `GIT_ASKPASS`，未落盘到仓库/报告/日志，脚本已删）。
- `git ls-remote` 实测：`b33b1fbdd961f976f25b16e0f782eb4fbb338eee	refs/heads/deliver/W8-E1`。
- 未推 `main` / `integration`，未 force，未改 tag，未部署。
