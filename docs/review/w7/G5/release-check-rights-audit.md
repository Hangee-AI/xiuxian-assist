# release-check rights 断言审计（只读）

基线：`lingxu/integration @ b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`

## 1. 基线 `scripts/release-check.mjs`

- 执行断言数：38 项（与 W6/LX-INT22 记录一致；本环境无 `dist/`，直接跑 `node scripts/release-check.mjs` exit 1，首条失败为缺 `dist/index.html`，不构成脚本语法/断言问题）。
- 与 rights 相关的已有断言仅：
  - `publish.sh` / `pack.mjs` 的 11 条禁用音频路径一致（L183–L187）
  - `publish.sh` 的 `FORBIDDEN_AUDIO` 清单与 `pack.mjs` 一致
  - endings 8 张、gate-lite、keyart 等素材存在性/同步
- **没有任何**对 `scripts/verify-rights-ledger.mjs`、`L-02-rights-ledger.json` 的 `clearance/compliance_pass`、`verify-rights-ledger --strict` 退出码的断言。

复现：
```bash
grep -n -E 'verify-rights|compliance_pass|L-02-rights-ledger|rights|授权台账' scripts/release-check.mjs
# exit 1（0 行）
```

## 2. 并行卡 W7-G2 分支（未合入，仅对照）

- 分支：`origin/deliver/W7-G2 @ 9f526397083969759bb4a0d0b18a8fc06a6a67c4`
- G2 报告称新增 14 项断言（38→52）；当前为 47 PASS / 5 FAIL。
- 新增断言中与授权相关的只有 **BGM 授权登记（主题曲 1 + 场景 BGM 4 全 CLEAR）**：
  ```bash
  git show origin/deliver/W7-G2:scripts/release-check.mjs | grep -n -E 'verify-rights|compliance_pass|L-02-rights-ledger|rights|授权台账'
  # 290:const ledger = jread('docs/packaging/L-02-rights-ledger.json');
  ```
- 该断言只检查 5 首 BGM 条目为 CLEAR，**不调用 `verify-rights-ledger.mjs`、不检查 88 条 BLOCKED、不检查 `compliance_pass`、不检查发布树台账**。

## 3. 结论

- DISPATCH G5 的「`release-check` 含 rights 断言」在基线**未满足**，在并行 G2 分支也**未覆盖**（只覆盖 BGM 登记单点）。
- 按「不撞车」原则，本卡（W7-G5）未改 `scripts/release-check.mjs`；建议归属 **W7-G2 / lead** 补一条断言：
  - `verify-rights-ledger.mjs --strict`（带最终发布树 `--publish-tree`）exit 0 且 `w6_15.compliance_pass === true`；
  - 或至少检查 `L-02-rights-ledger.json` 的 88 条 `BLOCKED` 清零/登记状态与发布树台账一致。
