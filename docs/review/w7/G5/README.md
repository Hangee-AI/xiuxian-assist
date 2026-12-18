# W7-G5 证据包 · 合规收口审计（只核不改）

- 基线：`lingxu/integration @ b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`
- 日期：2026-12-19（Asia/Shanghai）
- 结论：`verify-rights-ledger --strict` exit 1、`compliance_pass=false`；源包一致率 100%（651/651）但 88 条 BLOCKED；发布树台账仍指 0.4.0 `efbdd46`；线上 1.0-rc 仍有禁用音频经 CDN 缓存返回 200 audio/mpeg。

## 文件

| 文件 | 内容 |
|---|---|
| `commands.log` | 全部命令、退出码、关键数字 |
| `verify-nonstrict-source.json` | `node scripts/verify-rights-ledger.mjs`（exit 0，pass=true，compliance=false） |
| `verify-strict-source.json` | `node scripts/verify-rights-ledger.mjs --strict`（exit 1） |
| `verify-strict-publish-tree-efbdd46.json` | `--strict --publish-tree /tmp/pt-efb`（0.4.0 树 `efbdd46`，exit 1，11 禁用音频命中） |
| `verify-strict-publish-tree-2a80d3d.json` | `--strict --publish-tree /tmp/pt-rc`（1.0-rc 树 `2a80d3d`，exit 1，95.57%，相对旧台账 11/10/7/6） |
| `publish-tree-diff-2a80d3d.json` | 1.0-rc 树与旧发布树台账的逐项差异 + 剩余 236 条旧 BLOCKED 分类 |
| `l02-inventory.json` | L-02 台账清点（651 / 563 CLEAR / 88 BLOCKED / 分组 / blockers / 缺失 w7_b2/w7_b3 段） |
| `live-probe.txt` | 线上 `https://xiuxian1-a10.pages.dev` 音频/结局/THIRD_PARTY 探测与 CDN 缓存证据 |
| `release-check-rights-audit.md` | 基线 release-check 无 rights 断言；G2 分支仅 BGM 登记断言 |
| `g2-overlap.md` | 与并行卡（G2/C1-C3/B1-B4/E2/E6/G3/G4）重叠说明 |
| `steam-ai-disclosure-draft.md` | Steam AI 披露回执草稿（未提交，非回执）+ W7 新增内容补充 |

## 复跑

```bash
cd /workspace/lingxu
node scripts/verify-rights-ledger.mjs --strict
node scripts/verify-rights-ledger.mjs --strict --publish-tree /tmp/pt-rc
node scripts/release-check.mjs
```
