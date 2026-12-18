# 回滚预案 · W6-11（0.4.0 → 上一发布树）

> 适用：当前 Web 发布链（`scripts/publish.sh` → 发布仓库 `Hangee-AI/xiuxian-little-game-` 的 `main` → Cloudflare Pages → <https://xiuxian1-a10.pages.dev/>）。
> 基线事实（2026-12-18 实测，快照 `docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json`）：
> - 源码 `main`/`assist`：**`d73fd8c`**（`origin/main` 当前 `df151f0`，仅追加 W6 派单/回执文档，未改发布内容）
> - 当前发布树：**`efbdd46`**（`chore(release): 0.4.0 — W5 收口…`）
> - 上一发布树（回滚目标）：**`fb93cd5`**（`chore(release): 0.3.1 — W5 首批…`）
> - 线上：标题 v0.4.0；`index-CKLlvKrh.js` / `index-C8bpnKBU.css`；`/scenes.js` sha1 前 10 位 `2a5b840b2e`、`/shijing.js` `712fa55886`、`/yujian.js` `ac55852aa9`
> - 上一版（0.3.1）线上记录：`index-BTZe5bSe.js` / `index-CPny9rXW.css`（`LEAD_NOTES.md` 0.3.1 上线回执；发布树 `fb93cd5` 的 `index.html` 即引用这两项）

## 0. 角色与红线

| 角色 | 谁 | 回滚职责 |
|---|---|---|
| **R-LEAD** | lead（备份待 lead 定） | 判定 R3/R4、宣布回滚、统一对外口径 |
| **R-PLAT** | 待 lead 定（默认 lead） | Cloudflare Pages 控制台/API、域名与部署状态确认 |
| **R-BUILD** | 待 lead 定（默认 lead） | 执行回滚脚本/推送发布仓库、确认远端 commit |
| **R-TECH** | 待 lead 定 | 线上验证（资源、子页、存档、控制台） |
| **R-CS / R-COMM** | 待 lead 定 | 客服口径、公告/更正 |

红线（P-09 §1/§7）：token/keystore/`.publish-token` 不进仓库/文档/聊天；**禁止 force push main**；不手工删除他人发布锁；不删除日志与证据；回滚验证完成前不叠加新提交。

## 1. 判定线（何时回滚）

沿用 `P-29 §5` 与 `P-09 §7.2`，满足任一条即触发（不讨论）：

| 级别 | 触发条件（例） | 动作 | 验证 | 负责人 |
|---|---|---|---|---|
| R0 观察 | 个别 P2 反馈 | 不改线上，记录清单 | 反馈趋势 | R-CS |
| R1 热修 | P1 局部问题、文案错误 | 小修 + 重发（见 `HOTFIX-SOP.md`） | 冒烟 + 目标项复测 | R-BUILD + R-TECH |
| R2 入口下线 | 单页/单玩法阻断（如云游/后山崩溃） | 关闭对应入口或回退该页产物，其余继续 | 入口不可达且主流程正常 | R-LEAD + R-TECH |
| **R3 全量回滚** | **P0：主流程不可用 / 首页或命簿白屏或 5xx 持续 >5 分钟 / 存档清空或旧档无法读取且 30 分钟内无法热修 / 重大合规或授权风险** | **发布树回滚到上一成功快照（`fb93cd5`）**；或 CF Pages 控制台回滚上一部署 | §2 步骤 3 验证点（V1–V8）全过 | **R-LEAD 拍板 + R-PLAT/R-BUILD 执行** |
| R4 紧急停服/撤下 | 严重授权/法律风险、持续 P0 | 下线相关页面/包体，公告；必要时关闭下载 | 页面/包体不可用或已替换，有公告 | R-LEAD + R-LEGAL |

**回滚 vs 热修**：P0/存档/合规 → 先回滚（R3/R4），再排查；P1 局部且 30 分钟内可修 → 热修（R1）；R2 单入口可单独下线。**决定人只有 R-LEAD**。

## 2. 线上回滚 3 步（含 5 分钟内最小操作集）

> 目标：从确认 P0 到恢复上一发布树 ≤ **5 分钟**。实测线上生效（Cloudflare）约 1 分钟；脚本回滚一次实跑见 §5 演练。

### T+0 确认与止损（0:00–0:30）

1. R-LEAD 宣布触发 **R3 全量回滚**（记录时间、触发级别、现象、执行人）；群内通知 R-TECH/R-CS 暂停公告与推送；**不要删日志/提交**。
2. R-BUILD 确认当前发布树仍是快照记录的 `efbdd46`（防止与并发发布冲突）：
   ```bash
   git ls-remote --heads https://github.com/Hangee-AI/xiuxian-little-game-.git refs/heads/main
   # 期望: efbdd46a7f1e293e99862fe0fa92d02efb710552  refs/heads/main
   ```
   若已变化：不要盲目覆盖；重新 `snapshot`，或直接用 §4 的 Cloudflare 控制台回滚到上一成功部署，并告知 lead。

### 步骤 1（0:30–1:30）回滚发布树（不 force，保留历史）

```bash
# 需要能访问发布仓库的凭证：lead 环境已有 SSH / 临时 GIT_ASKPASS（token 不落盘、不进文档）
# 先 --dry-run 确认计划（可选，约 10–20 秒；不会改变远端）
node scripts/rollback-publish.mjs rollback \
  --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json --dry-run

# 正式执行：在 main 顶端新建「树 = fb93cd5」的提交并快进 push
node scripts/rollback-publish.mjs rollback \
  --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json
```

脚本行为（已实测，见 §5）：
- 用 `--snapshot` 时自动取目标 `release_tree.previous = fb93cd5`，并校验远端仍是 `efbdd46`；不一致会拒绝（除非明确 `--allow-head-move`）。
- 在临时 partial clone 里构造新提交（parent = 当前 main，tree = `fb93cd5^{tree}`），**快进 push** `main`，不使用 `--force`；不触碰源码 `main/assist`。
- 输出新发布树 commit（本次真实 dry-run 候选为 `a14d8861…`，实际执行会生成带当前时间的新提交 hash）与下一步验证命令。
- 若脚本/网络失败：立即改走 §4 Cloudflare Pages 控制台回滚，并记录失败原因。

### 步骤 2（1:30–3:00）等待 Cloudflare 生效并验证资源 hash

Cloudflare Pages 监听发布仓库 `main`，push 后约 **1 分钟**生效（历史记录；首页响应头 `cache-control: public, max-age=0, must-revalidate`）。每 15 秒轮询一次，最多 2 分钟：

```bash
for i in $(seq 1 8); do
  echo "== $(date +%H:%M:%S) =="
  curl -sSL --max-time 15 https://xiuxian1-a10.pages.dev/ \
    | grep -oE 'assets/index-[A-Za-z0-9_-]+\.(js|css)' | sort -u
  if curl -sSL --max-time 15 https://xiuxian1-a10.pages.dev/ | grep -q 'index-BTZe5bSe'; then
    echo "已回到 0.3.1 发布树（index-BTZe5bSe.js / index-CPny9rXW.css）"; break
  fi
  sleep 15
done
```

**通过标准**：首页引用 `index-BTZe5bSe.js` + `index-CPny9rXW.css`（对应 `fb93cd5` 的 `index.html`），而不是 0.4.0 的 `index-CKLlvKrh.js` / `index-C8bpnKBU.css`。
> 以下载到的实际 `index.html` 为准；如 Cloudflare 编译耗时更长，继续轮询并同步 R-CS 口径（「正在回退」）。

### 步骤 3（3:00–4:30）验证点（全部通过才算回滚完成）

```bash
# 线上只读探测（首页/资源/关键 JS sha1/子页 200）
node scripts/rollback-publish.mjs probe --url https://xiuxian1-a10.pages.dev/

# 发布仓库：确认远端 main 已更新且其树 = fb93cd5 的树
node scripts/rollback-publish.mjs rollback --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json --dry-run
# 现在应显示「目标与当前发布树相同，无需回滚（no-op）」或目标已等于当前（若已回滚成功）；
# 也可直接核对远端 main commit / 新提交父提交：
git ls-remote --heads https://github.com/Hangee-AI/xiuxian-little-game-.git refs/heads/main
```

验证点清单（R-TECH 填表）：

| # | 验证点 | 命令/观察 | 期望 |
|---|---|---|---|
| V1 | 首页 200 且 hash 回到 0.3.1 | 步骤 2 循环 | `index-BTZe5bSe.js` / `index-CPny9rXW.css` |
| V2 | 首页 JS/CSS 资源 200 | `probe` | 无 404；`index_js_status=200`、`index_css_status=200` |
| V3 | 关键 JS 真内容（非 SPA 回退 HTML） | `probe` | `/scenes.js`、`/shijing.js`、`/yujian.js` 200 且 `looks_html=false` |
| V4 | 子页可开：`/scenes` `/shijing` `/yujian` `/petal2d` `/dungeon` `/panorama` | `probe` + 浏览器 | 200、HTML 非首页回退、控制台 error=0 |
| V5 | 主流程冒烟（P-09 §5.2 抽 1/3/9） | 浏览器 1440×900 | 标题→新开一世→首张卡可点；无白屏 |
| V6 | 存档兼容 | 浏览器旧档/新档/刷新 | 旧档可读；不能读时先导出/备份再回滚并公告（P-09 §9） |
| V7 | 移动端 390×844 | DevTools | 无横向滚动、按钮可点 |
| V8 | 缓存/Service Worker | 刷新一次 + 无痕窗口各看一次 | 不卡在 0.4.0 资源；如遇 SW 缓存，提示强制刷新 |

### 步骤 4（4:30–5:00）通告与留档

- R-COMM 发回滚公告：版本已回退到 0.3.1、影响范围、恢复时间、反馈渠道；**不写「优化体验」等空话**。
- R-BUILD 填回滚记录表（§7），保留本次命令输出/日志（`docs/handoff/rehearsal/W6-11/` 可放演练，现场日志放 `out/W6-11/` 或 lead 指定）。
- 冻结新发布，直到根因确认、修复验证通过，再按 `HOTFIX-SOP.md` 走热修或下一版。

## 3. 回滚脚本用法与安全语义

```bash
node scripts/rollback-publish.mjs snapshot \
  --source-commit d73fd8c \
  --out docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json
# 只读记录：源码 hash、发布树 head/previous、线上首页/资源/关键 JS sha1/子页状态

node scripts/rollback-publish.mjs probe \
  [--url https://xiuxian1-a10.pages.dev/] [--snapshot <json>] [--json]
# 只读探测；带 --snapshot 时逐项比对，不一致退出 1

node scripts/rollback-publish.mjs rollback --to <发布树commit> [--dry-run]
node scripts/rollback-publish.mjs rollback --snapshot <json> [--dry-run]
# 默认目标 = 快照 release_tree.previous；校验远端仍 = release_tree.head
# 在远端 main 顶端新建 tree=目标快照 的提交并快进 push（不 force）
# --dry-run 只在临时目录构造候选提交，不 push；结束前再次 ls-remote 确认远端未变
```

- 认证：脚本不读取、不打印、不落盘 token；执行环境通过已有 SSH 配置或临时 `GIT_ASKPASS` 提供（**不要**把 token 写进脚本/文档/提交）。
- 退出码：`0` 成功/no-op；`1` 失败或远端变化；`2` 参数错误。
- 为什么不用 `git reset --hard` + force push：P-09 §7 明确禁止 force push main；且 Cloudflare Pages 按提交构建，新提交树=旧快照即可让线上回到旧内容，同时保留全部历史与审计线索。
- 回滚时旧构建能否读取新存档：`SAVE_VERSION` 只增不减（P-09 §9）；若 0.4.0 提升过存档结构而 0.3.1 不能读新档，**先让玩家导出备份/公告提示**，再决定是否回滚。

## 4. Cloudflare Pages 平台回滚（备用路径 / 限制）

- Cloudflare Pages 控制台：**项目 → Deployments → 选择上一成功部署 → Rollback**（平台会用该部署的产物生成新的生产部署；不删除历史部署）。API 侧有 deployments rollback 端点（`POST /accounts/{account_id}/pages/projects/{project_name}/deployments/{deployment_id}/rollback`），**本卡环境没有 CF 账号/API token，未实测**，须在发布前由 R-PLAT 确认项目名、部署 ID 与权限。
- 平台回滚是备用：当发布仓库不可用、脚本 push 失败，或希望不经过 Git 构建直接切回上一部署时使用；仍要按 §2 步骤 3 验证点 V1–V8 验证。
- **平台限制（如实记录）**：Cloudflare Pages 没有原生「按百分比/按路径」的流量灰度；`?v=` 只是查询参数/缓存破坏，不是灰度（静态站点无服务端分流）。详见 `GRAY-RELEASE.md`。
- 当前项目名/账号 ID/部署列表权限：**待 lead 定**（文档只写操作路径，不编造账号信息、不写 token）。

## 5. 本地演练记录（已实测；证据可复跑）

证据目录：`docs/handoff/rehearsal/W6-11/`（原始日志由本卡实跑生成）。

1. **真实远端只读演练（不产生线上改动）**：
   - `node scripts/rollback-publish.mjs rollback --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json --dry-run`
   - 结果：远端 main = `efbdd46`；目标 = `fb93cd5`；树不同（13 个路径：D `assets/index-C8bpnKBU.css`、`assets/index-CKLlvKrh.js`，M `index.html`、`pano.js`、`petal2d.*`、`scenes.html`、`scenes.js`、`shijing.js`、`sw.js`、`yujian.*`、`scenes-mobile-fix.css` 等）；候选提交 `a14d8861…`；**dry-run 结束后再次 `git ls-remote` 确认远端仍为 `efbdd46`**。
   - 对应日志：`docs/handoff/rehearsal/W6-11/rollback-dryrun-real.log`、`rollback-dryrun-verify.log`。
2. **本地临时 clone 演练（验证真实 push 路径，不碰真实发布仓库）**：
   - 在 `/tmp` 建临时 bare 仓库，模拟 0.3.1（`a0509d8`）与 0.4.0（`0849992`）两棵发布树；执行不带 `--dry-run` 的回滚。
   - 结果：远端 main 变为新提交 `1abbfba5…`；其 parent 仍为 `0849992`（保留历史、非 force）；其 tree 与目标 `a0509d8` 完全一致（`c4490d60…`），内容回到 `version=0.3.1`、`scenes-v0.3.1`，0.4.0 新增文件被移除；push 为快进。
   - 对应日志：`docs/handoff/rehearsal/W6-11/rollback-rehearsal.log`。
3. **快照与探测实测**：快照写入 `docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json`；`probe --snapshot` 全项一致（HTTP 200、`index-CKLlvKrh.js`/`index-C8bpnKBU.css`、scenes/shiijing/yujian sha1 与 6 个子页 200）。

## 6. 回滚后常见问题

- **首页仍显示旧版**：Cloudflare 生效约 1 分钟；先等 60s 再硬刷新/无痕窗口；检查发布仓库 main 是否已更新；确认不是 Service Worker 缓存（`/sw.js`）。
- **旧档读不了**：不要反复清缓存；让玩家导出/保留 localStorage，记录复现；若涉及 `SAVE_VERSION`，升级修复优先于继续回滚。
- **发布仓库被并发改过**：脚本会因 `release_tree.head` 不一致拒绝；重新 `snapshot` 或走 CF 控制台回滚，不手改发布树。
- **不要**：`git push -f` 到 main；手工删 `.publish.lock`；清空证据；在回滚未验证前发下一版。

## 7. 回滚记录模板（P-09 §7.3）

| 时间 | 级别 | 触发原因 | 现象/复现 | 回退到 | 执行人 | 验证结果（V1–V8） | 公告/更正链接 | 后续动作 |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

## 8. 残留 / 待 lead 定

1. Cloudflare 账号 ID、项目名、Deployments/API 权限与回滚操作人（默认 R-PLAT=lead）——发布前必须现场确认并可执行一次只读查询。
2. 发布仓库访问方式（SSH vs 临时 GIT_ASKPASS）在发布日由谁提供、由谁保管。
3. R3 回滚拍板是否仅 R-LEAD 一人（如 lead 不在线，谁备份拍板）。
4. 存档版本跨版本兼容策略（若 0.3.1 读不了 0.4.0 新档，是否先公告导出再回滚）。
5. CF 控制台回滚与 Git 发布树回滚的优先级（本文默认优先脚本回滚发布树，保证 Git 与线上一致；若 push 不可用再走控制台）。
