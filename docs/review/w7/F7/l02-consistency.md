# W7-F7 · L-02 授权台账一致性核对

> 日期：2026-12-19 · 基线 `lingxu/integration@d769fbb3aaf542aa1b3ac48c3cc04084aa4cb382`
> 原始输出：`verify-rights-ledger.json` / `verify-rights-ledger-strict.json` / `verify-rights-ledger-publish-tree.json` / `l02-audit-summary.json`

## 1. 源包台账（权威）

- `docs/packaging/L-02-rights-ledger.json`：**651** 条 `in_package` 资产。
- `node scripts/verify-rights-ledger.mjs` → **exit 0**，`pass:true`，**651/651 = 100.00%**；missing / extra / hash / size / duplicate / incomplete 均为 0。
- clearance：**CLEAR 563 / BLOCKED 88 / REMOVED 0**。
- **88 条 BLOCKED** 明细：`w7_b1` 12 + `w7_b2` 60 + `w7_b3` 16。
- `record_only` 4 条已移除（均 absent）；`prohibited` SDXL-turbo 未进包；5 首 BGM Ogg 全 CLEAR。
- `node scripts/verify-rights-ledger.mjs --strict` → **exit 1**，`pass:true` 但 `compliance_pass=false`：
  - **G-04** Steamworks AI 内容披露表单回执：BLOCKED
  - **G-06** BGM 授权/替换（含发布树遗留）：BLOCKED（`w6_15` 段未随 W7-C1/C2 更新）
  - **G-08** 法务/lead 对 OpenRAIL 与 AI 披露口径签收：BLOCKED
  - `steam_ai_disclosure_status = BLOCKED`
  - `w6_15.p0_audio_files_in_publish_tree` 仍列 11 条旧禁用音频（旧台账快照，非本次演练树实测）
- 结论：不得宣称「全部素材已清权 / BGM 已清权」；**88 条 BLOCKED** 必须保持对外披露，解除责任人与时点待 lead/G5。

## 2. 发布树快照台账 vs 本次演练树

- 正式 `docs/packaging/L-02-publish-tree-ledger.json` 是旧发布树 **`efbdd46a7f1e293e99862fe0fa92d02efb710552`** 的快照：**751 文件**，CLEAR 504 / BLOCKED 247 / REMOVED 0，包含 11 个 P0 禁用音频。
- 本次演练树 `ba9a590d14d4503f0db5f84abb44656e9e119514`：**236 文件 / 42,514,867 B**；11 个禁用音频全部 ABSENT；8 张 endings 齐全；`intro-amb.mp3`/`chest_open.mp3` 保留；`THIRD_PARTY_LICENSES.txt` + `LICENSE-NotoSerifSC.txt` 在树内。
- `node scripts/verify-rights-ledger.mjs --publish-tree /tmp/w7f7-rehearsal/published-tree` → **exit 1**，按旧 751 文件台账核对一致性 12.80%（missing_in_tree 630 / not_in_ledger 115 / hash 9 / size 9），但 `forbidden_publish_audio.found=[] / ok=true`。
- 临时重算（`build-publish-tree-ledger.mjs --tree ... --out /tmp/...`，**未覆盖正式台账**）：
  - 236 文件，CLEAR 228 / BLOCKED 8 / REMOVED 0。
  - 8 条 BLOCKED 全为 `assets/endings/*`：`baseline_hash_or_size_mismatch`——`scripts/slim-release.py` 对 h04x JPG 重编码后 hash 与基线不同，而台账脚本只对 h04c 写了重编码豁免，未覆盖 h04x。
  - 另：该脚本对「基线命中且 hash/size 一致」统一返回 `CLEAR`，未继承源台账的 `clearance`，因此临时重算把 W7-B2/B3 的 76 条 BLOCKED 显示为 CLEAR，与源台账 88 条 BLOCKED 不一致。
- **待 lead/G5 定**：正式发布前按最终合流树重建发布树台账并重签；决定 h04x 重编码归类（补豁免或发布树保留原图）以及 `clearance` 继承规则（避免把 BLOCKED 洗成 CLEAR）。本卡未改 `build-publish-tree-ledger.mjs` 或正式台账。
