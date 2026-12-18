# REPORT_L-02 · L 轨授权台账收口（包内素材逐项 + 一致率校验 + 上架前必补清单）

> 2026-12-18 · L 轨（L-01/L-02）· 基线 `lingxu/integration @ 8f0f71f` · 交付分支 `deliver/L-02`
> 任务书：`docs/handoff/DISPATCH_W5_VISIBLE.md` §0/§1/§2（L-01..L-04 授权与合规台账补全）+ 本轮用户口径（当前包真实状态）
> 性质：文档/台账/校验脚本；**未改 `src/`、未跑 build-* / vite / release-check / publish.sh、未部署**

---

## 0. 结论：PASS

- **台账 ↔ 包内文件一致率 100.00%**：`public/assets/**` 实测 **130 文件 / 36,239,399 B**；台账 `in_package` **130 条**；`missing=0`、`files_not_in_ledger=0`、`hash_mismatch=0`、`size_mismatch=0`、`duplicate=0`、`incomplete_entries=0`。自动化 JSON 校验 `pass: true`。
- **当前真实状态已写进新台账**（不照抄旧版）：
  - 4 首 Purple Planet BGM **已移除出包**，当前 `public/assets/voice/bgm/` **0 个音频文件**；`src/bgm.js` 保持 `startSynth()` 合成古琴回退。4 首仅作 `record_only`（sha256/来源/冲突条款留档）。
  - 包内保留且有据：Noto Serif SC 子集 + OFL 1.1 全文（2 文件）、4 张 CC0 贴图（Poly Haven / ambientCG）、1 条 CC0 开箱音效（Oiboo / OpenGameArt；用户口述 Oiga Boo，以来源页 Oiboo 为准）。
  - H-03 场景/主视觉 15 张（含 30 PNG/JPG、60 响应式、派生 `gate-lite.webp` 1）、H-04C 立绘/图标 8 套（24 文件）、H-04X 结局 CG 8 张：本地扩散 **DreamShaper-8（CreativeML OpenRAIL-M）+ LCM LoRA（openrail++）**，可商用但受 OpenRAIL 使用限制、须 Steam AI 披露；**SDXL-turbo 仅内部参考，包内 0 文件**。
  - 字体按实际代码核对：**`@font-face` 存在**（`src/fonts.js` 与 `shijing.html` 均已由 H-07 恢复，覆盖 K-19S 的移除）；OFL 全文随包并由 `scripts/publish.sh` 同步。
  - 更正：H-03 文档、H-04X manifest/脚本旧记 LCM LoRA=MIT → 统一按 HF 模型卡/K-20R/H-04R 改为 **openrail++**；H-04C 8 套中 **5 头像=扩散底图+SVG 道具，3 图标=纯手写 SVG 矢量（未用扩散）**，按 manifest/代码如实记录。
- **上架前必须补的授权/凭证**已按阻断等级成页（见台账 §7）：P0 有 **G-01 OpenRAIL 许可全文/模型卡快照与权重取证（BLOCKED）**、**G-02 第三方 MIT 声明随包（BLOCKED）**、**G-04 Steam AI 披露表单回执（BLOCKED）**、**G-05 SDXL 红线发布门禁**；P1 有 H-04C 底图凭证仅存远端分支、BGM 若恢复则需授权/替换等。
- **未发现需要编造授权或需要为当前包内素材标「不可商用」的项**（OpenRAIL-M/++ 允许商用；CC0/OFL 允许商用；Purple Planet 已移出）。

---

## 1. 改了什么（文件清单）

| 文件 | 性质 | 内容 |
|---|---|---|
| `docs/packaging/L-02-rights-ledger.md` | 新增 | 收口主台账：逐组逐项（路径/来源/许可名与版本/获取日期/可否商用/改动/署名/凭证/状态）、H-03 15 项、H-04C 8 套、H-04X 8 张、BGM 移除记录、SDXL 红线、有台账无文件/有文件无台账对账、一页上架前必补清单、待 lead 定 |
| `docs/packaging/L-02-rights-ledger.json` | 新增 | 机器可读台账：130 条包内文件逐条记录（path/bytes/sha256/group/source/license/license_version/acquired_date/commercial_use/modifications/attribution/evidence/usage）+ 4 条 record_only BGM + 1 条 prohibited SDXL + 模型许可缺口 G-01 + 旧台账差异清单 |
| `scripts/verify-rights-ledger.mjs` | 新增 | 自动校验脚本（Node 零依赖）：台账 ↔ `public/assets/**` 双向对账、sha256/字节/字段完整性、record-only 缺席、BGM=0、SDXL 禁用、字体 `@font-face`/OFL/`publish.sh`、音效接线、`src/bgm.js` 回退、H-03/H-04C/H-04X/H-07 来源 manifest sha 交叉核对；输出 JSON，失败退出码 1 |
| `docs/handoff/artifacts/L-02/ledger-verify.json` | 新增 | 本次校验原始 JSON 输出（`pass: true`，一致率 100.00%） |
| `docs/handoff/REPORT_L-02.md` | 新增 | 本报告 |

- 未改任何 `src/`、构建脚本、素材文件；未删除/改名任何文件。
- 包内文件总量与基线一致：`public/assets/**` 130 文件，无新增/缺失。

---

## 2. 玩家可见

**不适用**（本卡为授权/合规台账与校验脚本，属发行物料/合规证据；非玩家可见改动）。按用户口径「1440 无需截图」，本卡**无截图/录屏**。

---

## 3. 验收命令与原始输出摘要

```bash
node --check scripts/verify-rights-ledger.mjs
node scripts/verify-rights-ledger.mjs > docs/handoff/artifacts/L-02/ledger-verify.json
```

原始 JSON 关键字段（完整见 `docs/handoff/artifacts/L-02/ledger-verify.json`）：

```json
{
  "task": "L-02",
  "ledger": "docs/packaging/L-02-rights-ledger.json",
  "scope": "public/assets/**",
  "pass": true,
  "counts": {
    "package_files": 130,
    "ledger_in_package_entries": 130,
    "matched": 130,
    "missing_in_package": 0,
    "files_not_in_ledger": 0,
    "hash_mismatches": 0,
    "size_mismatches": 0,
    "duplicates": 0,
    "incomplete_entries": 0,
    "package_bytes": 36239399
  },
  "consistency_rate": 1,
  "consistency_percent": "100.00%",
  "record_only": {
    "all_absent": true,
    "bgm_audio_files_in_package": 0,
    "bgm_files": [],
    "src_bgm_fallback_present": true
  },
  "prohibited": { "files_found": [], "ok": true },
  "code_checks": {
    "src_fonts_face_present": true,
    "src_fonts_url_points_to_package_file": true,
    "shijing_font_face_present": true,
    "ofl_full_text_present": true,
    "publish_syncs_ofl_license": true,
    "audio_chest_file_sfx_wired": true,
    "package_font_license_exists": true
  },
  "source_manifest_checks": {
    "h03": { "checked": 30, "mismatch": [] },
    "h04x": { "checked": 8, "mismatch": [] },
    "h04c": { "checked": 9, "mismatch": [], "icon_byte_equal": [true, true, true] },
    "h07": { "checked": 7, "mismatch": [] }
  },
  "root_assets": {
    "gate_lite_mirror_exists": true,
    "gate_lite_mirror_sha_matches_public": true,
    "credits_md_exists": true
  }
}
```

**一致率口径**：`matched / (matched + missing + hash_mismatch + size_mismatch + extra + duplicates)` = 130 / 130 = **100.00%**；`matched` 要求 path 存在、字节相等、sha256 相等、台账必填字段齐全。

交叉核对结果：
- H-03 manifest 30 个 PNG/JPG sha256 全部一致；H-04X manifest 8 个 final sha256 全部一致；H-04C manifest 9 个 master 输出全部一致，3 个图标 public 与 master 逐字节一致；H-07 台账 7 个锚点（字体/许可/4 贴图/音效）全部一致。
- H-04C manifest 的 5 个 `base_sha256` 与 `origin/deliver/H-04R @ dd66ff6` 上的 5 张底图 sha256 逐一核对一致（人工/命令核对记录见台账 §5）。
- 字体：`src/fonts.js` / `shijing.html` 的 `@font-face` 实际存在且指向包内 woff2；OFL 文本含 `SIL OPEN FONT LICENSE Version 1.1` 与 `Copyright 2012 Google Inc`。
- 包内 `voice/bgm/` 0 音频；`src/bgm.js` 含 `startSynth()` 回退；`public/assets/**` 无 `sdxl` 命中。

---

## 4. 逐项核对摘要

| 素材 | 数量 | 许可 | 可否商用 | 凭证位置 | 结论 |
|---|---:|---|---|---|---|
| Noto Serif SC 子集 + OFL 全文 | 2 | SIL OFL 1.1 | 可商用 | `public/assets/fonts/LICENSE-NotoSerifSC.txt`；`docs/art/LICENSE_LEDGER_H07.md §1`；`LICENSE_VERIFY.md §2` | 通过（OFL 全文随包、@font-face 实际存在） |
| 4 张 CC0 贴图 | 4 | CC0 1.0 | 可商用 | `LICENSE_LEDGER_H07.md §4`；`LICENSE_VERIFY.md §3`；`assets/CREDITS.md` | 通过（无署名要求；当前未接线备用） |
| 开箱音效 `chest_open.mp3` | 1 | CC0 1.0 | 可商用 | `LICENSE_LEDGER_H07.md §3`；`LICENSE_VERIFY.md §4`；`assets/CREDITS.md` | 通过（已接后山宝匣，缺文件回退合成） |
| H-03 场景/主视觉（含派生） | 15 套（91 文件：30 源/卡面 + 60 resp + 1 gate-lite） | DreamShaper-8 OpenRAIL-M + LCM openrail++ | 可商用（受用途限制 + AI 披露） | `deliver/H-03/{manifest,prompts,run-log}.json`、`gen-h03.py`、`REPORT_H-03.md`；gate-lite 见 `REPORT_K-19T.md` | 通过；模型许可全文/权重取证见 G-01 |
| H-04C 头像+图标 | 8 套（24 文件） | 5 头像：OpenRAIL-M/++ 底图 + 自有 SVG；3 图标：纯自有 SVG | 可商用（AI 部分受用途限制） | `docs/art/gen/h04c/manifest.json`、`build/verify-h04c`、`REPORT_H-04C/W`；底图凭证 `origin/deliver/H-04R@dd66ff6` | 通过；底图凭证未归档见 G-03 |
| H-04X 结局 CG | 8 | DreamShaper-8 OpenRAIL-M + LCM openrail++ | 可商用（受用途限制 + AI 披露） | `docs/art/gen/h04x/manifest.json`、`build/verify-h04x`、`REPORT_H-04X.md` | 通过；已更正 LCM=MIT 旧记录 |
| Purple Planet BGM | 4（已移除） | FMA 标 CC BY 4.0 vs 自站售卖需 $8 授权（冲突） | 不能确认 | `LICENSE_LEDGER_H07.md §2`；`LICENSE_VERIFY.md §1`；`REPORT_INT11.md` | 已移除/仅留记录（record_only）；包内 BGM=0 |
| SDXL-turbo H-04 参考 | 0 在包内 | Stability Non-Commercial Research (2023-11-28) | **不可商用** | `K-20R-rights-ledger.md §4`；`REPORT_H-04R.md §2` | 禁止交付；当前包内 0 命中；发布门禁见 G-05 |

### 4.1 有台账无文件 / 有文件无台账（摘要）

- **有台账无文件（有意/已说明）**：
  - `public/assets/voice/bgm/bgm-1..4.mp3`：LX-INT11 已移除，仅留台账；`bgm-5/6/battle/ending` 也无文件，走合成回退。
  - `docs/art/gen/h04r/portrait_*.png`：H-04C manifest 引用的底图不在基线工作树，但在 `origin/deliver/H-04R @ dd66ff6`，5 张 sha256 与 manifest 一致（凭证归档见 G-03）。
  - `docs/art/gen/h04c/prop_su_law_ruler.png`：H-04C 自身标 BLOCKED（苏持无底图），未进 `public/`，不随包。
  - `deliver/H-03/candidates/h03-sword-*`：候选未入库。
  - P-04/A-21 历史台账里的全量工作区素材（CG/pano/旧立绘/视频/TTS/GLB 等）不在当前轻量 clone（DISPATCH §1.2），不纳入本包 130 文件。
- **有文件无旧台账（本台账已补）**：
  - `public/assets/scenes/resp/*`（60）+ `public/assets/scenes/gate-lite.webp`（1，旧台账未列，已按 H-03 派生补入）。
  - `public/assets/npc/h04r/*`（24，5 头像+3 图标×3 档；K-20R 仍写 H-04R 未合入）。
  - `public/assets/endings/*`（8，H-04X；K-20R/P-04/A-21 未列）。
  - `public/assets/fonts/*`（2）/`textures/*`（4）/`voice/sfx/*`（1）：H-07 有台账，但 K-20R/P-04/A-21 汇总仍写「基线无字体」等，已在本台账统一。

完整清单与差异表见 `docs/packaging/L-02-rights-ledger.md` §8。

---

## 5. 上架前必须补的授权（按阻断等级，详见台账 §7）

- **P0（阻断）**
  1. **G-01 BLOCKED**：OpenRAIL 模型许可全文/模型卡离线快照 + 权重 sha256/下载日期取证（DreamShaper-8 / LCM LoRA）；目前只有可点 URL 与报告文字，H-03/H-04X 未各自记权重哈希（H-04R 报告有前 16 位）。
  2. **G-02 BLOCKED**：`THIRD_PARTY_LICENSES.txt`（three.js MIT + pixelfx MIT 全文/版权行）随 `dist/`/安装目录/商店包；当前无该文件；桌面版另需 Electron/Chromium 声明。
  3. **G-04 BLOCKED**：Steamworks AI 内容披露表单提交回执（游戏内 `legal-config.js`、P-02/P-04 口径已一致，但无提交证据）。
  4. **G-05**：SDXL-turbo 红线门禁：`compare-sdxl-vs-ds8.png` 与 H-04 10 张草稿不得进任何发布分支/包/商店素材；当前 public 0 命中。
- **P1**
  1. **G-03**：H-04C 底图与提示词凭证从 `origin/deliver/H-04R@dd66ff6` 归档进基线（否则分支清理后断链）。
  2. **G-06**：BGM 若要恢复 → 购买 Purple Planet Standard $8×4 或替换可商用曲目并留证；否则保持 0 首 + 合成古琴，不对外宣称有 BGM。
  3. **G-07**：CC0/字体原始来源页快照、上游字体与子集脚本归档（当前仅有文档记录与最终 sha）。
  4. **G-08**：lead/法务对 OpenRAIL 使用限制与 AI 披露文本签收。
- **P2**：根 `assets/scenes/gate-lite.webp` 双份保持同 sha；旧文档（K-20R/P-04/A-21/H-03 文档/H-04X manifest/README §10）旧口径回填；CREDITS 增 AI 披露指引；字体子集脚本归档。

---

## 6. 未做 / 限制 / 待 lead 定

- **未做**：未改 `src/`、未改构建/发布脚本、未跑 `build-*`/`vite`/`release-check`/`publish.sh`、未部署；未对 H-03/H-04C/H-04X 图像做人工目视复核（只核对文件/哈希/来源记录）；未联网重新抓取上游许可页（沿用 2026-12-17 `LICENSE_VERIFY.md` 的回源记录）。
- **限制**：
  - 当前 clone 为轻量基线，`public/assets/**` 130 文件之外的全量工作区素材（P-04/A-21 历史台账所列视频/TTS/旧 CG/pano/GLB 等）不在本包，无法在本卡核对；若正式包带入须另补台账。
  - `docs/art/gen/h04x/manifest.json` 与 `scripts/art/build-h04x.py` 仍把 LCM LoRA 写作 MIT；本台账已按 HF 模型卡/K-20R/H-04R 更正，但未改历史 manifest/脚本（避免改动 H-04X 自检锚点；如需同步改文另开卡）。
  - `README.md §10`、`P-04`、`K-20R-rights-ledger.md`、`A-21` 仍有旧口径（字体目录不在仓库 / BGM 8 首 / LCM=MIT 等）；已在台账 §8.3 列出，未直接改旧文档。
- **待 lead 定**：
  1. G-01 模型许可全文/权重取证由谁归档、是否可引用 H-04R 权重哈希覆盖 H-03/H-04X。
  2. G-02 `THIRD_PARTY_LICENSES.txt` 生成人与放置路径、桌面版 Electron/Chromium 声明范围。
  3. G-06 BGM 路线（0 首合成 vs 购买/替换）。
  4. G-07 是否新建 `docs/packaging/asset-receipts/` 归档原始凭证。
  5. 旧台账/README 口径同步由 lead 统一回填还是另开卡。

---

## 7. 提交、push 与 `ls-remote` 证据

- 本地分支：`deliver/L-02`
- 交付提交（台账 + 脚本 + 校验 JSON + 报告初版）：`1bcaae3476df335bbd6287d84218aa4e9e552731`
- push 结果：**成功**（首次尝试即成功，未遇 403）
  ```text
  To https://github.com/Hangee-AI/xiuxian-assist.git
   * [new branch]      HEAD -> deliver/L-02
  ```
- 首次 push 后 `git ls-remote origin refs/heads/deliver/L-02` 与本地 `git rev-parse HEAD` 原始输出（一致）：
  ```text
  1bcaae3476df335bbd6287d84218aa4e9e552731	refs/heads/deliver/L-02
  1bcaae3476df335bbd6287d84218aa4e9e552731
  ```
- 本报告回填 push 证据后追加了一次同分支文档提交（仅改本报告 §7）；最终远端 HEAD 以 `git ls-remote origin refs/heads/deliver/L-02` 为准。

> token 仅通过进程环境变量传给临时 `GIT_ASKPASS` 脚本（`/tmp/askpass_l.sh`），未写入任何文件/报告/`.git/config`/remote URL/日志，用后即删；403 即停不重试，改走 bundle + `ls-remote`。
