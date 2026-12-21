# 灵墟 · 发布日速查卡 v2（1.0.0 正式版 · A4 单页 · 打印版）· W8-A7

**基线**：源码 `origin/main`=`5908541`（`package.json` `1.0.0-rc.2`）｜ 线上当前 `v1.0.0-rc.2`：`index-DaFHhXu4.js` / `index-B-9Cjs8w.css`（`/scenes.js` sha1[10]=`2485502b59`，`/shijing.js` `3c25e8965b`，`/yujian.js` `d568df0c4a`）｜ 快照 `docs/packaging/release-snapshots/2026-12-19-1.0.0-rc2-live.json`
**1.0.0 状态**：实际构建/发布由 **lead** 执行；本卡只提供可照抄步骤与演练证据。发布时先回填 §0 的 `TODO` 字段。
**回滚目标**：`1.0-rc2` 发布仓库实测 `b0a83c9`（派单/裁决记 `2d5c76b`，差异见 §0.3 待 lead 定）→ `1.0-rc1` `2a80d3d` → `0.3.1` `fb93cd5`。
**演练记录**：`docs/handoff/rehearsal/W8-A7/`（dry-run 2 条 exit 0；本地 bare 仓库真 push 回滚 2 条 exit 0）。

## 0. 1.0.0 发布信息（发布时回填）与回滚目标

### 0.1 1.0.0 待回填表（lead 构建发布后立刻填写并 `snapshot`）

| 项 | 值 | 采集命令 / 证据 |
|---|---|---|
| 目标版本 | `v1.0.0`（`package.json` 1.0.0 由 W8-A1/lead 改） | `git rev-parse HEAD`、`grep version package.json` |
| 源码 commit | `TODO(lead 回填)`（基线 `5908541`） | `git rev-parse HEAD` |
| 发布树 commit | `TODO(lead 回填)` | `git ls-remote --heads https://github.com/Hangee-AI/xiuxian-little-game-.git refs/heads/main` |
| 线上 index JS / CSS | `TODO(lead 回填)` / `TODO(lead 回填)` | `node scripts/rollback-publish.mjs probe` |
| 线上 `scenes/shiijing/yujian` sha1[10] | `TODO` / `TODO` / `TODO` | 同上 |
| 构建产物 / 可玩包 sha256、字节、文件数 | `TODO(lead 回填)` | `sha256sum`、`stat -c%s`、`unzip -Z1 \| wc -l` |
| 发布快照 | 写 `docs/packaging/release-snapshots/2026-12-19-1.0.0-live.json` | `rollback-publish.mjs snapshot --out …` |

### 0.2 回滚快照表（已实测；完整版 `docs/packaging/release-snapshots/ROLLBACK-TARGETS-1.0.0.md` / `.json`）

| 目标版本 | 发布树 commit（`xiuxian-little-game-` main） | 线上首页 index | 备注 / 证据 |
|---|---|---|---|
| **1.0-rc2** | **`b0a83c94a816d6a41aee7f33d56d11e493ceecc6`**（派单/裁决记 `2d5c76b`） | `index-DaFHhXu4.js` / `index-B-9Cjs8w.css` | 线上 rc2 快照全项一致；`--to b0a83c9 --dry-run` no-op exit 0 |
| **1.0-rc1** | `2a80d3d4ccf5fa39e6a6a0bdb9bc6792ca1b80da` | `index-zR0I_6LY.js` / `index-C8bpnKBU.css` | `LEAD_NOTES.md` 1.0-rc 回执 |
| **0.3.1** | `fb93cd5b14ede29edd3092c0d501c61a6dde8429` | `index-BTZe5bSe.js` / `index-CPny9rXW.css` | `--to fb93cd5 --dry-run` exit 0（297 路径差异） |
| 0.4.0（备用） | `efbdd46a7f1e293e99862fe0fa92d02efb710552` | `index-CKLlvKrh.js` / `index-C8bpnKBU.css` | 旧快照 `2026-12-18-0.4.0-live.json` |

### 0.3 Hash 差异（待 lead 定，不掩盖）

派单/裁决写 1.0-rc2「发布树 `2d5c76b`」；实测 `2d5c76b` 是 assist 仓库 `lingxu/integration` 的**源码提交**（`REPORT_INT28.md`），发布仓库无此对象（`--to 2d5c76b --dry-run` exit 1，日志 `05-dryrun-doc-hash-2d5c76b.log`）。发布仓库 main 的 rc2 提交实测为 **`b0a83c9`**（`ls-remote` + `snapshot`，与 `LEAD_NOTES.md` 一致）。执行回滚用 `b0a83c9`；`2d5c76b` 口径待 lead 更正/确认。

## 1 判定线（满足任一即行动；仅 R-LEAD 拍板）

| P0（→先回滚 R3/R4） | P1（→热修 R1） | 其他 |
|---|---|---|
| 首页/命簿白屏或 5xx >5 分钟；主流程不可用；存档清空/旧档读不了且 30 分钟修不好；重大合规/授权风险；误发含禁音频/未授权素材包 | 局部功能异常、文案错误、非阻断 P1 | P2 观察记录；单入口阻断→R2 下线该入口 |

## 2 回滚最小操作集（P0 → 先回 `1.0-rc2`；约 5 分钟）

```bash
# 0:30 确认远端仍是 1.0.0 发布树（与 §0.1 回填值一致；不一致先重新 snapshot，禁止盲目覆盖）
git ls-remote --heads https://github.com/Hangee-AI/xiuxian-little-game-.git refs/heads/main
# 期望: <1.0.0 发布树 commit>  refs/heads/main

# 1:00 留回滚前快照（只读）
node scripts/rollback-publish.mjs snapshot \
  --out docs/packaging/release-snapshots/$(date +%F)-pre-rollback.json

# 1:30 回滚到 1.0-rc2：先 dry-run 预演，再去掉 --dry-run（快进 push，不 force；需 lead 凭证）
node scripts/rollback-publish.mjs rollback \
  --to b0a83c94a816d6a41aee7f33d56d11e493ceecc6 --dry-run
node scripts/rollback-publish.mjs rollback \
  --to b0a83c94a816d6a41aee7f33d56d11e493ceecc6
# 若远端 main 已被并发改动：脚本会拒绝；重新 snapshot 或用 CF 控制台回滚；不要 --force

# 2:30 等 CF 生效（约 60s），每 15s 轮询首页 hash 回到 1.0-rc2
for i in $(seq 1 8); do
  echo "== $(date +%H:%M:%S) =="
  curl -sSL --max-time 15 https://xiuxian1-a10.pages.dev/ \
    | grep -oE 'assets/index-[A-Za-z0-9_-]+\.(js|css)' | sort -u
  if curl -sSL --max-time 15 https://xiuxian1-a10.pages.dev/ | grep -q 'index-DaFHhXu4'; then
    echo "已回到 1.0-rc.2（index-DaFHhXu4.js / index-B-9Cjs8w.css）"; break
  fi
  sleep 15
done

# 4:00 验证（与 rc2 快照逐项比对；全部一致才退出 0）
node scripts/rollback-publish.mjs probe \
  --url https://xiuxian1-a10.pages.dev/ \
  --snapshot docs/packaging/release-snapshots/2026-12-19-1.0.0-rc2-live.json
```

**深回滚（同时怀疑 1.0-rc2 也异常时）→ `0.3.1`（`fb93cd5`）**：

```bash
git ls-remote --heads https://github.com/Hangee-AI/xiuxian-little-game-.git refs/heads/main
node scripts/rollback-publish.mjs rollback \
  --to fb93cd5b14ede29edd3092c0d501c61a6dde8429 --dry-run
node scripts/rollback-publish.mjs rollback \
  --to fb93cd5b14ede29edd3092c0d501c61a6dde8429
for i in $(seq 1 8); do
  curl -sSL --max-time 15 https://xiuxian1-a10.pages.dev/ | grep -q 'index-BTZe5bSe' && { echo '已回到 0.3.1'; break; }
  sleep 15
done
# 期望 index-BTZe5bSe.js / index-CPny9rXW.css；再跑 probe 全页 200、关键 JS 非 HTML
node scripts/rollback-publish.mjs probe --url https://xiuxian1-a10.pages.dev/
```

> 0.3.1 存档兼容提示：`SAVE_VERSION` 只增不减；若 1.0.0/rc2 玩家新档在 0.3.1 读不了，**先公告让玩家导出命簿/保留 localStorage，再决定深回滚**；不要反复清缓存。
> 验证点（全过才算回滚完成）：首页/资源 200；`/scenes.js` `/shijing.js` `/yujian.js` 真内容非 SPA HTML；`/scenes` `/shijing` `/yujian` `/petal2d` `/dungeon` `/panorama` 200；新开一世可点；旧档可读；390×844 无横向滚动；console 0；无痕/刷新排除 SW 缓存。
> **备用**：Cloudflare Pages 控制台 → Deployments → 上一成功部署 → Rollback（需权限，发布前确认；本卡无 CF 凭证未实测）。**禁止**：force push main、手删 `.publish.lock`、删日志/证据。

## 3 热修最短路径（P1；72h 窗口内；R-LEAD 批准）

```bash
node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/$(date +%F)-hotfix-pre.json
git fetch origin && git switch -c hotfix/$(date +%Y%m%d)-<slug> origin/main
# 最小改动（不改路由/存档 key/存档结构/不降 SAVE_VERSION/不加功能/不改依赖）
node --check src/*.js && node scripts/validate-content.mjs \
 && node scripts/test-save.mjs && node scripts/test-ledger.mjs \
 && node scripts/test-endings.mjs && node scripts/test-first-hour.mjs && node scripts/check-chain.mjs
# lead 完整工作区：npm run build:all && npm run clean:dist && npm run release:check
bash scripts/publish.sh "hotfix: <一句话说明>"
# 约 1 分钟生效后：probe + 目标项冒烟 + 新快照 + 记录/公告（24h 响应模板见 HOTFIX-SOP.md）
```

- **谁批**：普通 P1 = R-LEAD 批 + R-TECH 验证；涉存档/合规/授权/文案 + R-LEGAL/R-PKG 会签。**谁执行**：R-BUILD（发布）/R-PLAT（CF/快照）。
- **转回滚**：新热修引入 P0、5xx >5 分钟、存档坏、合规投诉、误发旧包/禁音频 → 立即回滚到热修前快照（`--to <hotfix-pre snapshot head>`）。

## 4 故障话术（直接粘贴；按实际时间/版本替换 `{…}`，不写「优化体验」）

| 场景 | 对外话术（玩家群/公告） |
|---|---|
| **正在回滚（P0）** | 「【发布事故】我们于 {HH:MM} 发现 1.0.0 线上出现 {一句话现象}，正在回退到上一稳定版本 1.0-rc2。回退期间可能短暂打不开或显示旧版本，请稍后刷新；已有本地存档不会上传，请勿清除浏览器数据。恢复后第一时间公告。」 |
| **回滚到 1.0-rc2 完成** | 「【已恢复】线上已回退到 1.0-rc2（{HH:MM}），当前版本可正常游玩。1.0.0 的 {问题} 已定位，修复验证后重新发布。若页面仍是旧缓存，请刷新/无痕窗口重试；存档问题请用「命簿 → 带走命簿」先导出 JSON 反馈给我们。」 |
| **深回滚到 0.3.1** | 「【版本回退】因 {问题}，线上临时回退到 0.3.1（{HH:MM}）。如果你在 1.0.0/rc2 创建过存档，请先不要清除浏览器数据，并导出命簿 JSON 备份；我们会在修复后恢复新版本。给你带来不便，抱歉。」 |
| **热修中** | 「【热修预告】我们正在发布 1.0.1 修复 {问题}，预计 {HH:MM} 生效；期间不影响已打开页面。更新后刷新即可，存档不受影响。」 |
| **热修完成** | 「【已修复】1.0.1 已上线，修复 {问题}（验证：{关键项}）。刷新页面后页脚应为 v1.0.1。仍遇到问题请附设备/浏览器与复现步骤反馈到 {联系邮箱}。」 |
| **误发禁音频/合规风险** | 「【紧急下架】因许可/合规核查，我们临时撤下 {内容} 并回退版本；已下载内容请勿传播。核查与替换完成后公告恢复。」 |

## 5 发布日四段清单（完整版 `RELEASE-DAY-CHECKLIST.md`；脚本 `release-day-check.mjs`）

| 阶段 | 必做（★阻断） | 命令/观察点 | 负责人占位 |
|---|---|---|---|
| **前 24h** | 代码冻结；1.0.0 终版 build+release-check；全流程预览；存档回归；值守排班；已知问题；密钥/授权/AI 披露/素材；回滚点+只读 dry-run；Go/No-Go 签核 | `node scripts/release-day-check.mjs --phase pre-24h`；`npm run build:all && npm run clean:dist && npm run release:check`；`rollback --to <rc2> --dry-run` | R-LEAD / R-BUILD / R-CONTENT / R-TECH / R-PKG / R-LEGAL |
| **前 1h** | Go 确认；工作区干净+commit 记录；最新快照+dry-run；线上基线=快照；发布锁空闲；值守在线；发布命令就绪；红线复查 | `node scripts/release-day-check.mjs --phase pre-1h --skip-tests`；`probe --snapshot docs/packaging/release-snapshots/2026-12-19-1.0.0-rc2-live.json`；`ls ../.publish.lock` | R-LEAD / R-BUILD / R-PLAT / R-TECH / R-COMM / R-CS |
| **发布中** | 执行 `publish.sh`；记录发布树+线上 hash；冒烟 `/` `/scenes` `/shijing` `/yujian` + 标题版本 `v1.0.0` + console 0；存档/移动；公告（仅过审）；值守开始 | `bash scripts/publish.sh "release: 1.0.0 …"`；`snapshot --out docs/packaging/release-snapshots/2026-12-19-1.0.0-live.json`；`release-day-check --phase during --snapshot <post>` | R-LEAD / R-BUILD / R-PLAT / R-TECH / R-COMM / R-CS / R-PKG |
| **发布后 1h** | 重复 probe 无 5xx/404/回退；监控反馈/工单/评论归类；P0/P1 分诊回滚 vs 热修；公告同步；**回填发布记录表**；48h 交接 | `node scripts/release-day-check.mjs --phase post-1h --snapshot <post> --skip-tests`；`probe --snapshot <post>`；值守日志 | R-TECH / R-CS / R-LEAD / R-COMM / R-BUILD |

```bash
# 脚本状态语义：PASS / FAIL(★阻断，不得发布/公告；已上线回滚) / WARN(记录，lead 定) /
# SKIP(环境缺 dist/public，不算通过，须在 lead 完整工作区复跑) / MANUAL(手填待勾) / N/A
# 退出码 0=可继续；1=阻断 FAIL 或 --strict 未通过；2=参数错误。--strict：SKIP/未勾选/非阻断失败均算不通过。
```

## 6 灰度 / 预览（平台限制）

- **CF Pages 原生不支持百分比/分路径灰度**；`?v=` 不是灰度；替代 = **preview 分支整站预发 → 验证通过后 main 全量切换（约 1 分钟）→ 发布后 1h 值守+回滚预案**。
- **灰度 1 步**：`node scripts/preview-publish.mjs --commit <发布树commit> --branch preview-w8-1.0.0 --dry-run`（确认）→ 去掉 `--dry-run`（必要时 `--wait`）；只推 `preview-*`，**永不碰 main**。详见 `GRAY-RELEASE.md`。

## 7 演练记录（W8-A7 · 全部 exit 0 证据）

| # | 演练 | 命令 | 结果 / 日志 |
|---|---|---|---|
| 1 | 线上只读探测 + 快照比对 | `node scripts/rollback-publish.mjs probe --snapshot docs/packaging/release-snapshots/2026-12-19-1.0.0-rc2-live.json` | HTTP 200；index/3 关键 JS/6 子页全 200；快照比对全部一致；exit 0；`rehearsal/W8-A7/01-probe-rc2.log` |
| 2 | 生成 rc2 快照 | `node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/2026-12-19-1.0.0-rc2-live.json` | exit 0；release_tree head `b0a83c9` / previous `2a80d3d`；`02-snapshot-rc2.log` |
| 3 | 真实远端 dry-run → 0.3.1 | `node scripts/rollback-publish.mjs rollback --to fb93cd5b14ede29edd3092c0d501c61a6dde8429 --dry-run` | exit 0；297 路径差异；候选 `048d7efc…`；远端 main 仍 `b0a83c9`（未变）；`03-dryrun-to-0.3.1.log` |
| 4 | 真实远端 dry-run → 1.0-rc2 | `node scripts/rollback-publish.mjs rollback --to b0a83c94a816d6a41aee7f33d56d11e493ceecc6 --dry-run` | exit 0；目标=当前树 no-op；`04-dryrun-to-1.0-rc2.log` |
| 5 | 口径 hash `2d5c76b` 核验 | `node scripts/rollback-publish.mjs rollback --to 2d5c76b --dry-run` | exit 1：发布仓库无此对象（该 hash 是 assist 源码提交）；`05-dryrun-doc-hash-2d5c76b.log` |
| 6 | 本地 bare 仓库真 push 回滚 | `rollback --release-url /tmp/... --to <rc2>` 再 `--to <0.3.1>` | 两次 exit 0；main 树=目标树 YES；parent=旧 head YES（快进非 force）；1.0.0 新增文件被移除；`06-local-bare-rehearsal.log` |

## 8 记录与证据

- 发布记录模板：`P-09 §11`（版本/源码 commit/发布树/线上 hash/构建/回归/冒烟/回滚点/已知问题/公告/执行人）。
- 回滚记录：`ROLLBACK-PLAYBOOK.md §7`；演练日志：`docs/handoff/rehearsal/W8-A7/`；本卡来源：`docs/handoff/REPORT_W8-A7.md`。
- 红线：token/keystore 不进仓库/文档/聊天；不 force push main；不手删发布锁；未验证不回滚完成、不发公告、不叠加新提交；对外数字只用 R-19-01；不写「全手绘/零 AI」。
