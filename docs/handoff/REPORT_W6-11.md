# REPORT W6-11 · 发布工程（回滚 / 热修 / 灰度 / 发布日清单）

- 分支：`deliver/W6-11`（从 `origin/main` 切出）
- 基线实测：`origin/main` = **`df151f0`**（`docs(handoff): 0.4.0 上线回执 + 拍板 + W6 派单`），其父 **`d73fd8c`** = 线上 0.4.0 源码基线（`package.json` 0.4.0）。任务书写“origin/main d73fd8c”，实际远端已多 1 个仅文档提交 `df151f0`（新增 `DISPATCH_W6_1_0RC.md`、`RULINGS_2026-12-18.md`、`LEAD_NOTES` 顶部、回执），因此分支基于 `origin/main` = `df151f0`，发布事实仍按 `d73fd8c` 核对。
- 当前真实产物（已实测核对）：
  - 源码 `main`/`assist`：`d73fd8c`（`main`/`assist` 远端 HEAD 同为 `df151f0`；`d73fd8c` 是 `df151f0^`）
  - 发布树 `Hangee-AI/xiuxian-little-game-` `main`：**`efbdd46`**；上一发布树 **`fb93cd5`**（partial clone `git log` 核对 8 条历史）
  - 线上 <https://xiuxian1-a10.pages.dev/>：HTTP 200、server=cloudflare、标题 v0.4.0；`index-CKLlvKrh.js` / `index-C8bpnKBU.css`；`/scenes.js` 2,649,209 B sha1[10]=`2a5b840b2e`；`/shijing.js` `712fa55886`；`/yujian.js` `ac55852aa9`；6 个子页均 200 且非 SPA 回退页
- 未改动：`main`/`assist`、`src/`、`index.html`、`scenes.html`、`vite.config.js`、`scripts/publish.sh`、`release-check`、真实发布树/线上、P-29 正文。
- 玩家可见变化：**无**（发布工程材料；出事时可按 5 分钟最小操作集回滚/热修，而不是手忙脚乱）。

## 1. 交付清单

| 类别 | 路径 | 说明 |
|---|---|---|
| 回滚脚本 | `scripts/rollback-publish.mjs` | `snapshot`（只读记录源码/发布树/线上 hash）· `probe`（只读探测+快照比对）· `rollback`（`--to` 或 `--snapshot`；默认目标=快照 previous；**新建 tree=目标树的提交快进 push，绝不 force**；`--dry-run` 不 push 且二次确认远端未变） |
| 发布日检查脚本 | `scripts/release-day-check.mjs` | P-29 可执行版：15 项自动检查 + 57 项手填清单（四阶段：pre-24h / pre-1h / during / post-1h），支持 `--phase` `--snapshot` `--manual` `--skip-tests` `--strict` `--json` `--md`；状态语义 PASS/FAIL/WARN/SKIP/MANUAL/N/A 与退出码写在脚本头与报告 |
| 灰度脚本 | `scripts/preview-publish.mjs` | 只推 `preview-*` / `gray-*` 分支（拒绝 main/assist/production），支持 `--from-dir ../.publish-tree`、`--dry-run`、`--wait`；不触碰发布 `main` |
| 回滚预案 | `docs/packaging/ROLLBACK-PLAYBOOK.md` | 判定线 R0–R4、5 分钟最小操作集、线上回滚 3 步、V1–V8 验证点、CF 控制台备用路径与限制、回滚记录模板、待拍板 |
| 热修 SOP | `docs/packaging/HOTFIX-SOP.md` | 从建分支到上线最短路径、最低门禁集合、谁批/谁执行、回滚 vs 热修判定、回滚触发条件、24h 内部/对外/回滚公告模板、回归清单 |
| 灰度/预览方案 | `docs/packaging/GRAY-RELEASE.md` | CF Pages 分支预览做法与限制、平台不支持百分比/分路径灰度（如实写明+替代方案）、可执行“灰度 1 步”A/B/C 三方案、预览验证与清理、待拍板 |
| 发布日清单 | `docs/packaging/RELEASE-DAY-CHECKLIST.md` | 发布前 24h / 前 1h / 发布中 / 发布后 1h 逐项检查（P-29 编号+负责人占位+验证命令/观察点+不通过动作）+ 自动项表 + 失败语义 + 发布记录模板 |
| 一页速查卡 | `docs/packaging/RELEASE-DAY-QUICK-CARD.md` | A4 单页可打印：判定线、5 分钟回滚、热修最短路径、四段清单、灰度限制与命令、红线 |
| 快照数据 | `docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json` | 实测生成：`source_main=d73fd8c`、`origin_main=df151f0`、`release_tree head=efbdd46/previous=fb93cd5`、线上资源与关键 JS sha1、子页状态 |
| 演练证据 | `docs/handoff/rehearsal/W6-11/` | 11 份原始日志 + `release-day-check.md`（脚本生成的 Markdown 报告） |
| 报告 | `docs/handoff/REPORT_W6-11.md` | 本文件 |

> token 仅以临时 `GIT_ASKPASS` 脚本形式提供给单次 git 命令（用后立即删除），未写入任何文件/提交/日志/文档。`preview-publish` 与 `rollback` 的真实推送均未执行（只做 dry-run 与本地临时 bare 仓库演练），线上/发布树未变。

## 2. 每条命令实测结果（可复跑）

> 环境：Node v22.23.4；本卡为轻量 clone（无 `dist/`、`public/`、`node_modules`）；已有环境代理（脚本在检测到代理时用系统 curl，未改变线上）。证据日志均在 `docs/handoff/rehearsal/W6-11/`。

| # | 命令 | 期望 | 实测结果 | 证据 |
|---|---|---|---|---|
| 1 | `node --check scripts/rollback-publish.mjs scripts/release-day-check.mjs scripts/preview-publish.mjs` | 语法通过 | 3 个脚本均 exit 0 | 终端（随后提交） |
| 2 | `node scripts/rollback-publish.mjs snapshot --source-commit d73fd8c --out docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json` | 生成真实快照 | exit 0；快照字段：`d73fd8c` / `efbdd46` / previous `fb93cd5` / `index-CKLlvKrh.js` / `2a5b840b2e` | 快照 JSON；`02-snapshot.log`（复跑输出到 /tmp） |
| 3 | `node scripts/rollback-publish.mjs probe --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json` | 全项一致、exit 0 | exit 0：HTTP 200；index JS/CSS 200；version_match=true；scenes/shiijing/yujian sha1 一致；6 个子页 200 html=true；“快照比对：全部一致” | `01-probe-snapshot.log` |
| 4 | `node scripts/rollback-publish.mjs rollback --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json --dry-run`（真实发布仓库，只读） | 不 push、远端不变 | exit 0；远端 main `efbdd46`；目标 `fb93cd5`；13 个路径差异（含删 `index-CKLlvKrh.js`/`index-C8bpnKBU.css`，改 `index.html`/`scenes.js`/`shijing.js`/`yujian.*` 等）；候选提交 `c38d9283…`；“DRY-RUN：未执行 push；远端 main 仍为 efbdd46…（未变）” | `03-rollback-dryrun-real.log` |
| 5 | `git ls-remote --heads https://github.com/Hangee-AI/xiuxian-little-game-.git refs/heads/main`（dry-run 后） | 仍 `efbdd46` | `efbdd46a7f1e293e99862fe0fa92d02efb710552` 未变 | `04-rollback-dryrun-verify.log` |
| 6 | 本地临时 bare 仓库演练（A=0.3.1、B=0.4.0；先 `--dry-run` 后真实 push；不碰真实仓库） | 快进、树=目标、历史保留 | dry-run 远端仍为 B；真实执行后 main=`fbae53cf…`，parent=B、tree=A 的 tree（`c4490d60…`），`version=0.3.1`、`scenes-v0.3.1`、0.4.0 新增文件 `extra.txt` 已移除；6 条断言全 PASS | `07-rollback-rehearsal.log` |
| 7 | `node scripts/preview-publish.mjs --commit efbdd46 --branch preview-w6-11 --dry-run`（真实发布仓库） | 不 push、main 不变 | exit 0；识别候选 `efbdd46`（0.4.0）；分支旧值不存在；预览地址 `https://preview-w6-11.xiuxian1-a10.pages.dev/`；“DRY-RUN…main 仍为 efbdd46（未变）” | `05-preview-dryrun.log` |
| 8 | `node scripts/preview-publish.mjs --branch main --dry-run`；`--branch production-1` | 拒绝 | 两次均 exit 2：`拒绝：--branch 必须匹配 /^(preview\|gray)-…/` | `06-preview-guard.log` |
| 9 | `node scripts/preview-publish.mjs --from-dir <本地发布树> --commit <sha> --branch preview-w6-11 --dry-run` | 支持本地候选提交 | exit 0（在临时 bare 仓库/seed 上验证 `--from-dir` 取 HEAD、只推 preview 分支，main 不变） | 终端（另见 `05` 同逻辑） |
| 10 | `node scripts/release-day-check.mjs --phase all --snapshot docs/.../2026-12-18-0.4.0-live.json --md /tmp/.../release-day-check.md`（干净提交 `c3f2852` 上运行） | 自动项无阻断 FAIL；手填待勾 | exit 0；自动 **PASS 13 / FAIL(阻断) 0 / WARN 0 / SKIP 2（DIST-01、ONLINE-02：轻量 clone 无 dist/public）**；手填 **MANUAL 57 / 57**；含实际跑完 `validate-content`（ERROR 0 WARN 2）、18 项回归测试全过、143 个 `src/*.js` node --check、包装审计 `issues: 0`、线上探测与快照一致 | `08-release-day-check-all.log`、`release-day-check.md` |
| 11 | 失败语义演练：坏快照（篡改 scenes sha1）`--phase pre-1h --skip-tests --snapshot /tmp/bad-snapshot.json` | 阻断 FAIL、exit 1 | exit 1；`ONLINE-01 FAIL(阻断)` 与快照不一致；判定 No-Go | `09-release-day-check-negative.log` |
| 12 | `--phase pre-1h --skip-tests --strict` | strict 不通过（SKIP+未勾选手填） | exit 1；`strict 未满足 14 项（SKIP/非阻断/未勾选手填）`（2 SKIP + 12 MANUAL） | `10-release-day-check-strict.log` |
| 13 | `--phase pre-24h --skip-tests --manual /tmp/manual-sample.json`（24-01=true、24-08=N/A、24-02=PASS 占位） | 验证手填 JSON 解析 | exit 0；手填 PASS 2 / N/A 1 / MANUAL 21 / 24 | `11-release-day-check-manual.log` |
| 14 | `python3 docs/review/P-20/tools/check-w5-packaging.py` | 0 issues | `files checked: 16 issues: 0`（也作为自动项 PACKAGING-01 在演练 10 中通过） | 终端 / `08` |

**未跑（按卡面/任务约束）**：`vite`、`build-*`、`release-check`、`regress`、`verify:chain`、`publish.sh`、真实 `preview-publish` push、真实 `rollback` push；未改动线上/发布树/`main`。`DIST-01`/`ONLINE-02` 在有 `dist/`、`public/`、`node_modules` 的 lead 完整工作区需复跑（脚本会从 SKIP 变为 PASS/FAIL）。

## 3. 平台限制（如实记录）

1. **Cloudflare Pages 无原生百分比/分路径灰度**：平台是生产分支 `main` 全量部署；`?v=` 不是灰度；4 个子页入口也不是流量比例开关。替代方案 = **preview 分支整站预发 → 验证通过后更新 `main` 全量切换（约 1 分钟）→ 发布后 1h 高频探测 + 5 分钟回滚预案**（详见 `GRAY-RELEASE.md`）。
2. **preview 分支依赖 Git 集成与分支预览开关**：推 `preview-*` 分支是否生成预览部署需 Cloudflare 控制台确认（本卡无 CF 凭证，仅 dry-run 实测脚本行为，未真实推预览分支/未验证预览 URL）。若项目实际是 Direct Upload，则需 wrangler `--branch`（仓库未内置 wrangler；CF token 缺）。
3. **CF 控制台/API 回滚未实测**：Dashboard Deployments→Rollback 与 API 端点（`POST /accounts/{account_id}/pages/projects/{project_name}/deployments/{deployment_id}/rollback`）属平台能力，本卡无 CF 账号/token，未现场验证；已写明备用路径与“发布前由 R-PLAT 确认权限”。主路径用发布树快进回滚（不依赖 CF API，只依赖发布仓库权限 + CF 自动构建）。
4. **`scripts/publish.sh` 没有 `--no-push`/候选提交参数**（本卡不改 hot 文件）：真实上线前的候选树预发需 lead 手工在 `.publish-tree` 生成提交后用 `preview-publish.mjs --from-dir`；预览通过后仍需正常发布 `main`。
5. **轻量 clone 缺 `dist/`、`public/`、`node_modules`**：发布日检查的 `DIST-01`、`ONLINE-02` 在 clone 为 SKIP（不算通过）；lead 完整工作区必须复跑（`npm run build:all && npm run clean:dist && npm run release:check` 后同命令）。
6. **Cloudflare 生效/缓存**：历史记录约 1 分钟；首页响应 `cache-control: public, max-age=0, must-revalidate`，hash 资源可能被浏览器/SW 缓存；回滚验证需刷新/无痕排除 SW 缓存。
7. **P-29 正文仍是 W5 口径**（v0.3.0、旧数字 637/261,185/113…）：本卡清单/脚本沿用 P-29 编号与要求，版本/数字按 R-18-06（687/265/44/42/46/244·190/324,488/118/65/81）与 v0.4.0；未改 P-29 正文（回填归 W6-14），已在清单顶部注明。

## 4. 残留待拍板

1. **Cloudflare 项目名/子域、Git 集成与分支预览是否开启**：`scripts/preview-publish.mjs` 默认按 `--project xiuxian1-a10` 推导 `https://preview-w6-11.xiuxian1-a10.pages.dev/`；实际以控制台为准，R-PLAT 发布前确认。
2. **CF 账号/项目/API 权限**：控制台/API 回滚与 Direct Upload 预览需要权限；谁是 R-PLAT、凭证如何提供（不入库）、是否允许发布前做一次只读 API 检查。
3. **R3 回滚拍板备份**：P0 时是否只有 R-LEAD 可拍板；lead 不在线谁备份（P-29 原为“待确认备份”）。
4. **回滚优先级**：脚本回滚发布树（保证 Git/线上一致，需发布仓库权限与约 1 分钟构建）vs CF 控制台回滚上一部署（不依赖 Git push，但需 CF 权限）；默认前者，是否改为优先控制台。
5. **热修窗口/流程**：72h 窗口是否放宽；热修分支是直接推 `deliver/hotfix-*` 由 lead 合还是 lead 本地切；是否要求第二复核人。
6. **`publish.sh` 增强**：是否加 `--no-push` / `--preview-branch` 以让“候选树预发”一条命令完成（本卡未改 hot 文件）。
7. **灰度长期方案**：是否为 1.0 引入自定义域名 + Cloudflare Worker/Rules 做路径/比例灰度，或安装 wrangler 作 Direct Upload 预览备用（当前未配置/未验证）。
8. **存档跨版本**：0.3.1 能否读取 0.4.0 新档（`SAVE_VERSION` 只增不减）；若不能，回滚前是否先公告导出备份。
9. **P-29 旧口径回填与负责人占位**：由 W6-14 统一回填 P-29 正文；R-BUILD/R-TECH/R-CS/R-COMM/R-PLAT/R-LEGAL 除默认 lead 外仍为占位；客服邮箱/公告渠道未定（不编造）。
10. **是否把 `release-day-check.mjs` 纳入 CI 或发布必跑**，以及 `SKIP` 项在 Go/No-Go 上的硬性要求。

## 5. 复跑指南

```bash
# 快照 + 只读比对
node scripts/rollback-publish.mjs probe \
  --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json

# 回滚只读预演（需要发布仓库只读权限；真实执行去掉 --dry-run，由 R-BUILD/R-LEAD 操作）
node scripts/rollback-publish.mjs rollback \
  --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json --dry-run

# 发布日检查（全量/分段/严格/手填）
node scripts/release-day-check.mjs --phase all \
  --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json
node scripts/release-day-check.mjs --phase pre-1h --skip-tests
node scripts/release-day-check.mjs --phase all --strict --manual <手填.json>

# 灰度 1 步（只读先预演；真实推 preview 分支需 R-PLAT 确认 Git 集成）
node scripts/preview-publish.mjs --commit efbdd46 --branch preview-w6-11 --dry-run
```

## 6. 未做 / 局限

- 未执行任何真实线上发布/回滚/预览分支推送；未改 `main`/`assist`/发布仓库 `main`/线上；仅推本卡交付分支（见下）。
- 未运行 `vite` / `build-*` / `release-check` / `publish.sh`（按任务约束；构建与打包门禁在 lead 完整工作区执行）。
- 未修改 P-29 正文、未改 `src/`/入口 HTML/`publish.sh`/`release-check`。
- CF 控制台/API 回滚与预览 URL 仅按平台机制文档化，未实测（无凭证）；`.trae-html-share-packages/` 为空目录（未入库）。
- 本报告与日志提交在 `deliver/W6-11`；推送结果以 `git ls-remote` / 本条最终回复为准（如 403 则停手改交 bundle）。
