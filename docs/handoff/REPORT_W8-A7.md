结论：PASS（1.0.0 实际构建/发布按要求留给 lead；本卡只交付可照抄 runbook v2 + 回滚目标快照 + 演练证据，全部演练 exit 0；1.0-rc2「发布树 2d5c76b」与实测 `b0a83c9` 的 hash 差异已如实列出并标「待 lead 定」）

# REPORT W8-A7 · 发布日 runbook v2 + 回滚演练

- 卡：W8-A7（批 1）
- 分支：`deliver/W8-A7`（从 `origin/main@5908541` 切出）
- 交付提交（文档/快照/演练）：`a1a5dda61af62df10a8ad8a69e8476795594f0a9`
- 基线：`origin/main = 5908541`（`package.json` `1.0.0-rc.2`）；线上 `v1.0.0-rc.2`（`index-DaFHhXu4.js` / `index-B-9Cjs8w.css`）
- 未改：`package.json` / `app-version.json` / 任何 `src/` / 路由 / 存档 key / 热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）/ 发布树 / 线上；未自己发布、未改版本号。

## 1. 改动文件

| 路径 | 类型 | 说明 |
|---|---|---|
| `docs/packaging/RELEASE-DAY-QUICK-CARD.md` | 修改（v2） | 1.0.0 版本/哈希回填表；回滚到 1.0-rc2（`b0a83c9`）与 0.3.1（`fb93cd5`）最小操作集；1.0-rc1 `2a80d3d`；故障话术 6 条；热修流程；四段清单；演练记录索引；hash 差异如实标注 |
| `docs/packaging/release-snapshots/2026-12-19-1.0.0-rc2-live.json` | 新增 | `rollback-publish.mjs snapshot` 实测快照：`release_tree.head=b0a83c9`、`previous=2a80d3d`、线上 rc2 全量 hash 与 6 子页状态 |
| `docs/packaging/release-snapshots/ROLLBACK-TARGETS-1.0.0.md` | 新增 | 回滚快照表：0.3.1 `fb93cd5`、1.0-rc1 `2a80d3d`、1.0-rc2（口径 `2d5c76b` / 实测 `b0a83c9`）、1.0.0 待 lead 回填 |
| `docs/packaging/release-snapshots/ROLLBACK-TARGETS-1.0.0.json` | 新增 | 同上机器可读版本（含差异说明与 1.0.0 待回填字段） |
| `docs/handoff/rehearsal/W8-A7/01-probe-rc2.log` | 新增 | `probe --snapshot` 实测输出（exit 0） |
| `docs/handoff/rehearsal/W8-A7/02-snapshot-rc2.log` | 新增 | `snapshot` 实测输出（exit 0） |
| `docs/handoff/rehearsal/W8-A7/03-dryrun-to-0.3.1.log` | 新增 | 真实远端 `--to fb93cd5 --dry-run`（exit 0，297 路径差异） |
| `docs/handoff/rehearsal/W8-A7/04-dryrun-to-1.0-rc2.log` | 新增 | 真实远端 `--to b0a83c9 --dry-run`（exit 0，no-op） |
| `docs/handoff/rehearsal/W8-A7/05-dryrun-doc-hash-2d5c76b.log` | 新增 | `--to 2d5c76b --dry-run` 实测 exit 1（发布仓库无此对象），差异证据 |
| `docs/handoff/rehearsal/W8-A7/06-local-bare-rehearsal.log` | 新增 | 本地 bare 仓库真 push 回滚演练：1.0.0→rc2、→0.3.1，两次 exit 0，树匹配/快进/非 force 均验证 |
| `docs/handoff/rehearsal/W8-A7/07-ls-remote-after.log` | 新增 | 演练后远端未变：发布仓库仍 `b0a83c9`、assist main 仍 `5908541` |

## 2. 关键命令与原始输出（摘要；完整见日志）

### 2.1 快照与探测（exit 0）

```text
$ node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/2026-12-19-1.0.0-rc2-live.json
snapshot: docs/packaging/release-snapshots/2026-12-19-1.0.0-rc2-live.json
  version        : 1.0.0-rc.2
  source_main    : 59085412ee594f1f2d7f6980fa23aa772ee6d027 (origin/main 59085412ee594f1f2d7f6980fa23aa772ee6d027)
  release_tree   : b0a83c94a816d6a41aee7f33d56d11e493ceecc6 (previous 2a80d3d4ccf5fa39e6a6a0bdb9bc6792ca1b80da)
  online         : index-DaFHhXu4.js / index-B-9Cjs8w.css · /scenes.js 2485502b59 · /shijing.js 3c25e8965b · /yujian.js d568df0c4a
exit=0
```

```text
$ node scripts/rollback-publish.mjs probe --url https://xiuxian1-a10.pages.dev/ --snapshot docs/packaging/release-snapshots/2026-12-19-1.0.0-rc2-live.json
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
快照比对：全部一致
exit=0
```

### 2.2 真实远端 dry-run（不 push；exit 0）

```text
$ node scripts/rollback-publish.mjs rollback --to fb93cd5b14ede29edd3092c0d501c61a6dde8429 --dry-run
rollback 计划（DRY-RUN · 不 push）
  远端 main: b0a83c94a816d6a41aee7f33d56d11e493ceecc6
  当前提交 : b0a83c94a816d6a41aee7f33d56d11e493ceecc6
  目标快照 : fb93cd5b14ede29edd3092c0d501c61a6dde8429
  恢复后树 : 38bf1ec587f608a2231e03efced8a31fff986985（与当前树 不同）
  文件差异 : 297 个路径（不拉取大文件，仅树级统计）
  候选提交 : 048d7efc2041da569a8c1c7345aa02867b55886e
  推送引用 : 048d7efc2041da569a8c1c7345aa02867b55886e:refs/heads/main（快进，无 force）
  DRY-RUN：未执行 push；远端 main 仍为 b0a83c94a816d6a41aee7f33d56d11e493ceecc6（未变）
exit=0

$ node scripts/rollback-publish.mjs rollback --to b0a83c94a816d6a41aee7f33d56d11e493ceecc6 --dry-run
rollback 计划（DRY-RUN · 不 push）
  远端 main: b0a83c94a816d6a41aee7f33d56d11e493ceecc6
  目标快照 : b0a83c94a816d6a41aee7f33d56d11e493ceecc6
  目标与当前发布树相同，无需回滚（no-op）。
exit=0
```

### 2.3 本地 bare 仓库真 push 回滚演练（exit 0；不碰真实发布仓库）

用 4 个模拟发布树（`26d84c8` 0.3.1 → `2917b4a` 1.0-rc1 → `e8ad55d` 1.0-rc2 → `4332684` 1.0.0）建本地 bare 仓库，按 runbook 命令执行：

```text
-- STEP 1: rollback 1.0.0 -> 1.0-rc2 (real push to local bare) --
  远端 main: 43326848ed4fb241332f567707862826cdc54c63
  目标快照 : e8ad55d626def4b2851c6e5f60e6e046d5632fef
  文件差异 : 6 个路径
  推送引用 : cd5000f379e3b8229bada2290e0850d59f7b3981:refs/heads/main（快进，无 force）
  ✅ 已回滚：发布仓库 main = cd5000f379e3b8229bada2290e0850d59f7b3981
step1_exit=0
tree_match_rc2=YES
parent_is_old_100=YES
index=<!doctype html><title>Lingxu 1.0.0-rc.2</title>...index-DaFHhXu4.js...index-B-9Cjs8w.css
w7_only_file_present=NO

-- STEP 2: rollback 1.0.0 (tip) -> 0.3.1 (real push to local bare) --
  目标快照 : 26d84c80327e32b1fb6f984ab2ab1d6f07593fa5
  推送引用 : 460f595ab430d727e1154d75c700673a9df693af:refs/heads/main（快进，无 force）
  ✅ 已回滚：发布仓库 main = 460f595ab430d727e1154d75c700673a9df693af
step2_exit=0
tree_match_031=YES
parent_is_new1=YES
index=<!doctype html><title>Lingxu 0.3.1</title>...index-BTZe5bSe.js...index-CPny9rXW.css
-- final remote log --
460f595 (HEAD -> main) rollback(release): restore tree 26d84c80 (was cd5000f3)
cd5000f rollback(release): restore tree e8ad55d6 (was 43326848)
4332684 chore(release): 1.0.0
e8ad55d chore(release): 1.0.0-rc.2
2917b4a chore(release): 1.0.0-rc.1
26d84c8 chore(release): 0.3.1
```

### 2.4 演练后远端未变

```text
$ git ls-remote --heads https://github.com/Hangee-AI/xiuxian-little-game-.git refs/heads/main
b0a83c94a816d6a41aee7f33d56d11e493ceecc6	refs/heads/main
$ git ls-remote --heads origin refs/heads/main
59085412ee594f1f2d7f6980fa23aa772ee6d027	refs/heads/main
```

## 3. Hash 差异（如实记录，待 lead 定）

- 牌面/裁决（R-19-02、R-19-07）与派单写：1.0-rc2 发布树 `2d5c76b`。
- 实测：
  - 发布仓库 `Hangee-AI/xiuxian-little-game-` `main` = `b0a83c94a816d6a41aee7f33d56d11e493ceecc6`（1.0-rc2 提交，与 `LEAD_NOTES.md` 一致）。
  - `2d5c76bcdaa89ed0751fae258d0be52f5dca1f25` 是 assist 仓库 `lingxu/integration` 的源码提交（`docs/handoff/REPORT_INT28.md §0/§8`），发布仓库无此对象。
  - `rollback-publish.mjs rollback --to 2d5c76b --dry-run` → exit 1（`05-dryrun-doc-hash-2d5c76b.log`）。
- 处理：可执行 runbook 用 `b0a83c9`；`2d5c76b` 保留记录并标 **待 lead 定**（是否需要把口径更正为发布树 `b0a83c9` / 还是 `2d5c76b` 另有所指）。

## 4. 验收逐条对照

| 验收项 | 结果 | 证据 |
|---|---|---|
| `RELEASE-DAY-QUICK-CARD` v2（1.0.0 版本/哈希、回滚 1.0-rc2 与 0.3.1、故障话术、热修流程） | PASS | `docs/packaging/RELEASE-DAY-QUICK-CARD.md`：§0 回填表 + 回滚目标表；§2 回滚最小操作集（rc2/0.3.1）；§3 热修；§4 故障话术 6 条 |
| `rollback-publish.mjs` 演练记录 | PASS | `docs/handoff/rehearsal/W8-A7/`：probe/snapshot/dry-run/本地真 push 全 exit 0；`06-local-bare-rehearsal.log` 树匹配、parent、非 force 均 YES |
| 演练 exit 0 | PASS | `01/02/03/04/06` exit 0；`05` 为故意记录 hash 差异的 exit 1（非回滚演练） |
| 步骤可照抄执行 | PASS | 命令为实际执行过的原文；回滚目标 hash 均为 `ls-remote` 实测存在（`b0a83c9`、`2a80d3d`、`fb93cd5`） |
| 回滚快照写清 0.3.1（`fb93cd5`）、1.0-rc1（`2a80d3d`）、1.0-rc2（发布树 `2d5c76b`） | PASS（含差异说明） | `ROLLBACK-TARGETS-1.0.0.md/.json` 同时写 `2d5c76b` 与实测 `b0a83c9`，标注差异待 lead 定；快速卡 §0.2/§0.3 同 |
| 不改版本号、不自行发布/部署/推 main | PASS | 无 `package.json`/`app-version.json` 改动；仅写 `deliver/W8-A7`；发布仓库远端仍 `b0a83c9` |

## 5. 遗留 / 待 lead 定

1. **1.0-rc2 发布树 hash 口径**：`2d5c76b`（派单/裁决）vs 实测发布仓库 `b0a83c9`；runbook 暂按 `b0a83c9` 可执行。
2. **1.0.0 发布信息回填**：`TODO(lead 回填)`（源码 commit、发布树 commit、index JS/CSS、三关键 JS sha1、构建/包 sha256、1.0.0 快照文件），发布后运行一次 `snapshot --out release-snapshots/2026-12-19-1.0.0-live.json`。
3. **Cloudflare 控制台回滚权限/项目名**：沿用 W6-11 待 lead 定；本卡无 CF 凭证，未实测备用路径。

## 6. 推送回执

- 分支：`deliver/W8-A7`（从 `origin/main@5908541` 切出，非 force）。
- 提交：`a1a5dda`（交付：速查卡 v2 / 快照 / 目标表 / 演练日志）→ `418b7c3`（本报告）。
- 推送结果：`git push origin deliver/W8-A7` **exit 0**（未 403；token 仅经临时 `GIT_ASKPASS`，未写入 remote URL / 报告 / 日志，脚本已删）。
- `git ls-remote` 实测：`418b7c3d70c72be98f161824aad53e72c5dbee4d	refs/heads/deliver/W8-A7`。
- 未推 `main` / `integration`，未 force，未改 tag，未部署。
