# 1.0.0 回滚快照与目标表（W8-A7）

> 记录时间：2026-12-19 11:31 CST ｜ 基线源码：`origin/main@5908541`（`package.json` `1.0.0-rc.2`）
> 实测快照：`docs/packaging/release-snapshots/2026-12-19-1.0.0-rc2-live.json`（由 `rollback-publish.mjs snapshot` 生成）
> 机器可读：`docs/packaging/release-snapshots/ROLLBACK-TARGETS-1.0.0.json`

## 1. 回滚目标（发布仓库 `Hangee-AI/xiuxian-little-game-` `main`）

| 版本 | 发布树 commit | 线上首页 index | 说明 / 证据 |
|---|---|---|---|
| **1.0.0（待发布）** | `TODO(lead 发布时回填)` | `TODO(lead 发布时回填)` | 构建/发布由 lead 执行；发布后立刻 `snapshot` 写入 `release-snapshots/2026-12-19-1.0.0-live.json` |
| **1.0-rc2** | 口径记录：`2d5c76b`；**发布仓库实际**：`b0a83c94a816d6a41aee7f33d56d11e493ceecc6` | `index-DaFHhXu4.js` / `index-B-9Cjs8w.css` | 见 §2 差异说明；线上 `/scenes.js` sha1[10]=`2485502b59`、`/shijing.js` `3c25e8965b`、`/yujian.js` `d568df0c4a` |
| **1.0-rc1** | `2a80d3d4ccf5fa39e6a6a0bdb9bc6792ca1b80da` | `index-zR0I_6LY.js` / `index-C8bpnKBU.css` | `LEAD_NOTES.md` 1.0-rc 回执；`snapshot.release_tree.recent[1]` |
| **0.3.1** | `fb93cd5b14ede29edd3092c0d501c61a6dde8429` | `index-BTZe5bSe.js` / `index-CPny9rXW.css` | `ROLLBACK-PLAYBOOK.md`；`snapshot.release_tree.recent[3]`；dry-run 实测目标可达（exit 0） |
| 0.4.0（中间版，备用） | `efbdd46a7f1e293e99862fe0fa92d02efb710552` | `index-CKLlvKrh.js` / `index-C8bpnKBU.css` | 旧快照 `2026-12-18-0.4.0-live.json` |

## 2. 必须写清的 hash 差异（待 lead 定）

- 派单 `DISPATCH_W8_1_0_RELEASE.md` 与裁决 `RULINGS_2026-12-19.md`（R-19-02）写：1.0-rc2「发布树 `2d5c76b`」。
- 本次实测：
  1. `git ls-remote` 发布仓库 `Hangee-AI/xiuxian-little-game-`：`main = b0a83c94a816d6a41aee7f33d56d11e493ceecc6`（1.0-rc2 提交，2026-12-19 11:18）。
  2. `git cat-file -t 2d5c76b` 在 assist 仓库为 commit；`REPORT_INT28.md` 写明 `2d5c76b` 是 `lingxu/integration` 源码提交，不是发布树提交。
  3. 用 `rollback-publish.mjs rollback --to 2d5c76b --dry-run` 实测：发布仓库不存在该对象 → exit 1（日志 `docs/handoff/rehearsal/W8-A7/05-dryrun-doc-hash-2d5c76b.log`）。
- **执行口径**：回滚脚本目标使用发布仓库实测 hash `b0a83c9`（验证 exit 0）；`2d5c76b` 保留在文档中作为派单记录，差异标 **待 lead 定**，不伪造发布树对象。

## 3. 快照文件

- `2026-12-19-1.0.0-rc2-live.json`：v1 schema，`release_tree.head=b0a83c9`、`previous=2a80d3d`、线上 rc2 hash 与 6 个子页 200 全量记录；`probe --snapshot` 比对全部一致。
- 发布 1.0.0 后由 lead 执行：
  ```bash
  node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/2026-12-19-1.0.0-live.json
  ```
- 回滚快照链：1.0.0 → 1.0-rc2（`b0a83c9`）→ 1.0-rc1（`2a80d3d`）→ 0.3.1（`fb93cd5`）。
