# 灵墟 · 发布日速查卡（A4 单页 · 打印版）· W6-11

**基线**：源码 `main/assist`=`d73fd8c` ｜ 发布树 `efbdd46` ｜ 上一发布树 `fb93cd5` ｜ 线上 <https://xiuxian1-a10.pages.dev/> v0.4.0（`index-CKLlvKrh.js` / `index-C8bpnKBU.css`；scenes `2a5b840b2e` / shijing `712fa55886` / yujian `ac55852aa9`）｜ 快照 `docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json`

## 1 判定线（满足任一即行动；仅 R-LEAD 拍板）

| P0（→先回滚 R3/R4） | P1（→热修 R1） | 其他 |
|---|---|---|
| 首页/命簿白屏或 5xx >5 分钟；主流程不可用；存档清空/旧档读不了且 30 分钟修不好；重大合规/授权风险 | 局部功能异常、文案错误、非阻断 P1 | P2 观察记录；单入口阻断→R2 下线该入口 |

## 2 回滚 5 分钟最小操作集（目标上一发布树 `fb93cd5`）

```bash
# 0:30 确认远端仍是当前发布树（不是 efbdd46 就重新 snapshot 或走 CF 控制台回滚）
git ls-remote --heads https://github.com/Hangee-AI/xiuxian-little-game-.git refs/heads/main
# 1:30 一键回滚发布树（不 force；新提交树=fb93cd5，父=当前 main；先可加 --dry-run 预演）
node scripts/rollback-publish.mjs rollback \
  --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json
# 3:00 等 CF 约 60s，轮询首页 hash 回到 0.3.1：
for i in $(seq 1 8); do curl -sSL https://xiuxian1-a10.pages.dev/ \
  | grep -oE 'assets/index-[A-Za-z0-9_-]+\.(js|css)' | sort -u; sleep 15; done
# 4:30 验证：首页应引用 index-BTZe5bSe.js + index-CPny9rXW.css；再跑只读探测
node scripts/rollback-publish.mjs probe --url https://xiuxian1-a10.pages.dev/
```

验证点：首页/资源 200；`/scenes.js` `/shijing.js` `/yujian.js` 真内容非 SPA 回退；`/scenes` `/shijing` `/yujian` `/petal2d` `/dungeon` `/panorama` 200；新开一世可点；旧档可读（读不了先导出/公告）；390×844 无横向滚动；console 0；无痕/刷新排除 SW 缓存。**备用**：Cloudflare Pages 控制台 → Deployments → 上一成功部署 → Rollback（需权限，发布前确认；本卡无 CF 凭证未实测）。**禁止**：force push main、手删 `.publish.lock`、删日志。

## 3 热修最短路径（P1；72h 窗口内；R-LEAD 批准）

```bash
node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/$(date +%F)-hotfix-pre.json
git fetch origin && git switch -c hotfix/$(date +%Y%m%d)-<slug> origin/main   # 生产源 d73fd8c；不改 main
# 最小改动（不改存档结构/不降 SAVE_VERSION/不加功能/不改依赖）
node --check src/*.js && node scripts/validate-content.mjs \
 && node scripts/test-save.mjs && node scripts/test-ledger.mjs \
 && node scripts/test-endings.mjs && node scripts/test-first-hour.mjs && node scripts/check-chain.mjs
# + 受影响子系统 test-*；文档改动加 python3 docs/review/P-20/tools/check-w5-packaging.py
# lead 完整工作区：npm run build:all && npm run clean:dist && npm run release:check
bash scripts/publish.sh "hotfix: <一句话说明>"
# 约 1 分钟生效后：probe + 目标项冒烟 + 新快照 + 记录/公告（24h 响应模板见 HOTFIX-SOP.md）
```

- **谁批**：普通 P1 = R-LEAD 批 + R-TECH 验证；涉存档/合规/授权/文案 + R-LEGAL/R-PKG 会签。**谁执行**：R-BUILD（发布）/R-PLAT（CF/快照）。
- **转回滚**：新热修引入 P0、5xx >5 分钟、存档坏、合规投诉、误发旧包 → 立即回滚到热修前快照。

## 4 发布日四段清单（完整版 `RELEASE-DAY-CHECKLIST.md`；脚本 `release-day-check.mjs`）

| 阶段 | 必做（★阻断） | 命令/观察点 | 负责人占位 |
|---|---|---|---|
| **前 24h** | 代码冻结；终版 build+release-check；全流程预览；存档回归；值守排班；已知问题；密钥/授权/AI 披露/素材；回滚点+只读 dry-run；Go/No-Go 签核 | `node scripts/release-day-check.mjs --phase pre-24h`；`npm run build:all && npm run clean:dist && npm run release:check`；`rollback --snapshot <file> --dry-run` | R-LEAD / R-BUILD / R-CONTENT / R-TECH / R-PKG / R-LEGAL |
| **前 1h** | Go 确认；工作区干净+commit 记录；最新快照+dry-run；线上基线=快照；发布锁空闲；值守在线；发布命令就绪；红线复查 | `node scripts/release-day-check.mjs --phase pre-1h --skip-tests`；`probe --snapshot <file>`；`ls ../.publish.lock` | R-LEAD / R-BUILD / R-PLAT / R-TECH / R-COMM / R-CS |
| **发布中** | 执行 `publish.sh`；记录发布树+线上 hash；冒烟 `/` `/scenes` `/shijing` `/yujian` + 标题版本 + console 0；存档/移动；公告（仅过审）；值守开始 | `bash scripts/publish.sh "release: …"`；`snapshot --out …-post.json`；`release-day-check --phase during --snapshot <post>` | R-LEAD / R-BUILD / R-PLAT / R-TECH / R-COMM / R-CS / R-PKG |
| **发布后 1h** | 重复 probe 无 5xx/404/回退；监控反馈/工单/评论归类；P0/P1 分诊回滚 vs 热修；公告同步；**回填发布记录表**；48h 交接 | `node scripts/release-day-check.mjs --phase post-1h --snapshot <post> --skip-tests`；`probe --snapshot <post>`；值守日志 | R-TECH / R-CS / R-LEAD / R-COMM / R-BUILD |

```bash
# 脚本状态语义：PASS / FAIL(★阻断，不得发布/公告；已上线回滚) / WARN(记录，lead 定) /
# SKIP(环境缺 dist/public，不算通过，须在 lead 完整工作区复跑) / MANUAL(手填待勾) / N/A
# 退出码 0=可继续；1=阻断 FAIL 或 --strict 未通过；2=参数错误。--strict：SKIP/未勾选/非阻断失败均算不通过。
```

## 5 灰度 / 预览（平台限制）

- **CF Pages 原生不支持百分比/分路径灰度**；`?v=` 不是灰度；替代 = **preview 分支整站预发 → 验证通过后 main 全量切换（约 1 分钟）→ 发布后 1h 值守+回滚预案**。
- **灰度 1 步**：`node scripts/preview-publish.mjs --commit <发布树commit> --branch preview-w6-11 --dry-run`（确认）→ 去掉 `--dry-run`（必要时 `--wait`）；只推 `preview-*`，**永不碰 main**。候选树只在本地 `.publish-tree` 时加 `--from-dir ../.publish-tree --commit HEAD`。预览 URL 默认 `https://preview-w6-11.xiuxian1-a10.pages.dev/`（以 CF 控制台为准）；验证完 `git push <发布仓库> --delete refs/heads/preview-w6-11` 清理。详见 `GRAY-RELEASE.md`。

## 6 记录与证据

- 发布记录模板：`P-09 §11`（版本/源码 commit/发布树/线上 hash/构建/回归/冒烟/回滚点/已知问题/公告/执行人）。
- 回滚记录：`ROLLBACK-PLAYBOOK.md §7`；演练日志：`docs/handoff/rehearsal/W6-11/`；本卡来源：`docs/handoff/REPORT_W6-11.md`。
- 红线：token/keystore 不进仓库/文档/聊天；不 force push main；不手删发布锁；未验证不回滚完成、不发公告、不叠加新提交。
