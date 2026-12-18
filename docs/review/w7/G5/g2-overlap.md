# 与并行卡重叠说明

- **W7-G2 门禁审计**（`origin/deliver/W7-G2 @ 9f52639`，未合入基线 b00c2f2）：
  - 重叠文件：`scripts/release-check.mjs`。
  - G2 已扩到 52 项（新增 14 项），其中第 4 项为「BGM 授权登记（5 首 CLEAR）」；未包含 `verify-rights-ledger --strict` / `compliance_pass` / 发布树台账断言。
  - 本卡只读核对，不改 `scripts/release-check.mjs`，避免与 G2 冲突；G5 卡面的「release-check 含 rights 断言」记为未闭环，建议 G2/lead 补。
  - G2 报告已如实记录 `verify-rights-ledger --strict` exit 1、`compliance_pass=false`，与本次一致。
- **W7-C1/C2/C3**：新增 5 首 BGM + 24 条 SFX 均已在 L-02 登记为 CLEAR；本卡只核，不改音频/台账条目。
- **W7-B1/B2/B3**：新增 88 个 AI 生图资产均已登记但 `clearance=BLOCKED`；本卡只核，不代签/不改状态。
- **W7-B4**：404 个图标已在 LX-INT23 补登 CLEAR；本卡核对 404/404 一致。
- **W7-E2/E6、G3、G4**：与合规收口无文件重叠；本卡未触碰其代码/报告。
- **发布树/部署**：`L-02-publish-tree-ledger.json` 仍指 0.4.0 发布树 `efbdd46`；线上 1.0-rc 发布树为 `2a80d3d`；本卡未改台账/未部署，只记录差异与线上 CDN 缓存风险。
