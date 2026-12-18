# REPORT_W7-G5 · 合规收口审计（只核不改）

- 日期：2026-12-19（Asia/Shanghai）
- 卡：W7-G5 合规收口 [P0]（原文：`docs/handoff/DISPATCH_W7_BRILLIANT.md` §3 G 轨）
- 依据：`DISPATCH_W7_BRILLIANT.md` @ `b348172`；`RULINGS_2026-12-18.md`（含 R-18-08）
- 基线：`lingxu/integration @ b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`（`b00c2f2`）
- 分支：`deliver/W7-G5`
- 边界：**只核不改**——未改任何既有源码、L-02 台账、`verify-rights-ledger.mjs`、`release-check.mjs`、发布树或线上；只新增本报告、`docs/review/w7/G5/` 证据与 `deliver/W7-G5/`。未 push `integration`/`main`，未 force。

## 0. 给用户的三行话

- **未收口**：`node scripts/verify-rights-ledger.mjs --strict` **exit 1**、`compliance_pass=false`；源包 651/651 一致率 100%（563 CLEAR / 88 BLOCKED），但 **G-04 / G-06 / G-08 仍 BLOCKED**，且 88 条 W7 AI 生图资产（B1 12 / B2 60 / B3 16，15,408,128 B）无平台模型/商用条款凭证。
- **发布树台账过时**：`L-02-publish-tree-ledger.json` 仍指向 0.4.0 树 `efbdd46`；线上 1.0-rc 树是 `2a80d3d`，旧台账对其对账仅 **95.57%**（缺 11 / 多 10 / hash 不符 7 / 字节不符 6）；`--publish-tree` 对两棵树都 exit 1。
- **线上 P0**：虽然 1.0-rc 发布树 `2a80d3d` 已删除 11 个禁用音频，但 `https://xiuxian1-a10.pages.dev` 的 Cloudflare 边缘缓存（`cf-cache-status: HIT`，age≈61k–64k s）仍把其中 10–11 个以 `200 audio/mpeg` 返回；带 `?nocache=` 才回退 SPA HTML。需 lead 立刻 purge 缓存并复验。

## 1. 口径与基线核对

- `git fetch origin main lingxu/integration`（rc=0）：`origin/main` 实际为 **`60b7e3a`**（不是任务写的 `b348172`；`b348172` 是其祖先，`git merge-base --is-ancestor b348172 origin/main` rc=0，`b348172..60b7e3a` 仅补 `LEAD_NOTES` 与 R-18-08 签字文本；`DISPATCH_W7_BRILLIANT.md` 两处同文）。本报告按 `b348172` 的 G5 原文执行，并参照 `60b7e3a` 的 R-18-08。
- `origin/lingxu/integration` = `b00c2f2`，与基线一致；`origin/deliver/W7-G2` = `9f52639`（并行卡，仅对照，未合入）。
- 本卡不重定已知未决项（字数 322,508 vs 346,716、事件 687/717/741、真人 0/5、G-04/G-06/G-08、版本 v0.4.0 vs 1.0.0-rc.1）：仅记录现状，不擅自定义。

## 2. 命令与退出码总表

| # | 命令 | 退出码 | 关键结果 |
|---:|---|---:|---|
| 1 | `git fetch origin main lingxu/integration` / `ls-remote` | 0 | main `60b7e3a`、integration `b00c2f2`、G2 `9f52639` |
| 2 | `node --check scripts/verify-rights-ledger.mjs` | 0 | 语法通过 |
| 3 | `node --check scripts/release-check.mjs` | 0 | 语法通过 |
| 4 | `node scripts/verify-rights-ledger.mjs` | **0** | `pass=true`、651/651、**100.00%**、`compliance_pass=false` |
| 5 | `node scripts/verify-rights-ledger.mjs --strict` | **1** | `pass=true`、`compliance_pass=false`；open blockers = G-04/G-06/G-08；P0 音频列表 11 条 |
| 6 | `node scripts/verify-rights-ledger.mjs --strict --publish-tree /tmp/pt-efb` | **1** | 0.4.0 树 `efbdd46`：`pass=false`，11 个禁用音频命中，`publish_tree.ok=false` |
| 7 | `node scripts/verify-rights-ledger.mjs --strict --publish-tree /tmp/pt-rc` | **1** | 1.0-rc 树 `2a80d3d`：`pass=false`，禁用音频 0 命中，但对旧台账仅 95.57%（11/10/7/6），`ok=false` |
| 8 | `node scripts/release-check.mjs` | **1** | 本环境无 `dist/`：`FAIL yujian.js`、`FAIL dist 首页缺失`；静态核对：基线 38 项、**0 项 rights 断言** |
| 9 | `grep ... scripts/release-check.mjs`（rights） | 1 | 0 命中；G2 分支仅 1 处 BGM 台账检查（L290），无 `verify-rights/compliance_pass` |
| 10 | 线上 `curl` 探测（见 §4.3） | 0 | 10/11 禁用音频仍 `200 audio/mpeg`（CDN HIT）；cache-bust 后为 SPA HTML |

完整命令/输出见 `docs/review/w7/G5/commands.log` 与各 JSON。

## 3. 源包 L-02 台账审计（`public/assets/**`）

### 3.1 一致率与清权状态（`verify-rights-ledger.mjs`）

- 包内文件 **651** / **60,147,018 B**；台账 `in_package` **651** 条；`matched=651`、**一致率 100.00%**；`missing_in_package=0`、`files_not_in_ledger=0`、`hash_mismatches=0`、`size_mismatches=0`、`duplicates=0`、`incomplete_entries=0`。
- `clearance`：**CLEAR 563 / BLOCKED 88 / REMOVED 0**；`clearance.ok=true`；88 条 BLOCKED 合计 **15,408,128 B**，必填字段缺失 0、evidence 路径缺失 0。
- `record_only`：4 首 Purple Planet 全部 `present=false`（`all_absent=true`）；包内 BGM 5 首全 `clearance=CLEAR`（`bgm_files_all_ledger_cleared=true`）；`src_bgm_fallback_present=true`。
- 禁用/禁止：`prohibited.files_found=[]`（SDXL 0 命中）；源包 `public/assets/voice/bgm/` 仅 5 个 `.ogg`，无 11 个禁用 `.mp3`。
- 第三方/OpenRAIL/代码：`THIRD_PARTY_LICENSES.txt` 12,180 B sha256 `c3de4d5e…`，5 项许可全文 + `publish_sh_syncs` + `ledger_sha_matches` 全 true；OpenRAIL 6 项全 true；`code_checks` 7/7 true；源 manifest 交叉核对 h03 30 / h04x 8 / h04c 9（含 3 图标逐字节）/ h07 7，mismatch 全 0；`gate-lite` 镜像 sha 与 public 一致。

### 3.2 W7 新增素材登记（521 个，全部入账）

| 卡 | 分组 | 文件数 | 字节 | clearance | 备注 |
|---|---|---:|---:|---|---|
| W7-B1 | `w7_b1` | 12 | 3,263,982 | **BLOCKED 12** | 主视觉 3 张 × 16:9/9:16 × JPG/WebP；平台生图模型/条款未归档，raw 去「AI生成」标识 |
| W7-B2 | `w7_b2` | 60 | 9,466,258 | **BLOCKED 60** | 高光事件插画 30 张 × JPG/WebP；同 B1 |
| W7-B3 | `w7_b3` | 16 | 2,677,888 | **BLOCKED 16** | 12 人立绘 + 阿蘅 4 表情 PNG8；同 B1 |
| W7-C1 | `bgm` | 1 | 1,010,858 | CLEAR | 主题曲 `theme-title-01.ogg`，项目程序化合成 |
| W7-C2 | `bgm` | 4 | 6,662,510 | CLEAR | 4 首场景 BGM，项目程序化合成 |
| W7-C3 | `sfx` | 24 | 244,351 | CLEAR | 24 条音效，项目程序化合成 |
| W7-B4 | `w7_b4` | 404 | 581,772 | CLEAR | 40 图标 × 双主题/多档 + sprite，项目原创矢量 |
| **合计** | — | **521** | **23,907,619** | CLEAR 433 / BLOCKED 88 | 与 L-02 md §0 表一致 |

- 接线核对：B2 的 30 个 `cg: 'w7-eN'` 已接入 `src/data_events_ext15.js`（L30 起）；B3 的 16 张立绘已接入 `src/scenes.js`（L305–L332）；C1/C2 5 首 BGM 在 `src/title-theme.js` / `src/bgm.js`；C3 24 条 SFX 在 `src/audio.js`（L765 起）；B4 图标 404 文件在包内；B1 12 文件在包内但运行期接线按 B1 报告归 A3/B5/B6/B8/F1/F2（`src/main.js:918` 仍为占位注释）。
- **P0**：88 条 BLOCKED 资产仍在包内（且 B2/B3 已接入玩家可见路径），L-02 标为「待确认/不宣称已获商用授权」；不能宣称合规收口。

## 4. 发布树审计

### 4.1 0.4.0 树 `efbdd46`（台账当前指向）

- 克隆 `Hangee-AI/xiuxian-little-game-` @ `efbdd46` 到 `/tmp/pt-efb`，`node scripts/verify-rights-ledger.mjs --strict --publish-tree /tmp/pt-efb`：**exit 1**，`pass=false`，`compliance_pass=false`。
- 台账/树对账：751 文件、matched 751、一致率 100.00%、CLEAR 504 / BLOCKED 247；但 **`forbidden_publish_audio.found` = 11**（`bgm-1..6`、`battle`、`ending`、`tiyuan-01`、`intro-a-full`、`intro-b-full`），`publish_tree.ok=false`；`third_party_present=false`、`endings_present=false`、`p0_count=11`。
- 结论：旧树本身是 W6-15 已记录的 P0 状态；发布树台账未随 1.0-rc 重建更新。

### 4.2 1.0-rc 树 `2a80d3d`（线上当前）

- 克隆同一发布仓库 HEAD `2a80d3d` 到 `/tmp/pt-rc`（1.0.0-rc.1；commit 存在且 `THIRD_PARTY_LICENSES.txt`、`assets/endings/` 8 张均在）：`--strict --publish-tree /tmp/pt-rc` **exit 1**、`pass=false`、`compliance_pass=false`。
- 树内安全项：`forbidden_publish_audio.found=[]`（`ok=true`）；`third_party_present=true`；`endings_present=true`；`sdxl_hits=[]`；树内音频仅 `assets/voice/intro-amb.mp3`（项目合成）与 `assets/voice/sfx/chest_open.mp3`（CC0）。
- 对旧台账（仍指 `efbdd46`）：`publish_tree` total **750**、matched **733**、一致率 **95.57%**、`ok=false`：
  - `missing_in_tree=11`：正是已从发布树删除的 11 个 P0 禁用音频（旧台账仍列）；
  - `not_in_ledger=10`：`THIRD_PARTY_LICENSES.txt`、`assets/endings/*` 8 张、`assets/index-zR0I_6LY.js`；
  - `hash_mismatches=7`：`index.html`、`pano.js`、`scenes.html`、`scenes.js`、`shijing.js`、`sw.js`、`yujian.js`；
  - `size_mismatches=6`：`pano.js`、`scenes.html`、`scenes.js`、`shijing.js`、`sw.js`、`yujian.js`；
  - 旧台账在树内仍剩 **236 条 BLOCKED**（旧 AI 美术/素材：`legacy_npc_ai 85`、`legacy_cg_ai 28`、`legacy_beasts_ai 25`、`legacy_pano_ai 22`、`dungeon_meowa_cg_bg 20`、`dungeon_meowa 19`、`dungeon_hero_sheets 14`、`legacy_scene_ai 8`、`legacy_hero 6`、`legacy_video_ai 5`、`dungeon_top_unknown 2`、`legacy_gate_ai 2`）。
- **P0**：发布树台账必须按最终 1.0 发布树重生成并复跑；当前 `--publish-tree` 无法通过，`L-02-publish-tree-ledger.json` 的 `release_tree.commit` 仍是 `efbdd46`（`generated_at=2026-12-18T02:27:45.616Z`），与 1.0-rc 上线回执「按发布树重生成」不一致（仓库内未见更新提交）。
- 另：1.0-rc 树由 W6 构建，不含 W7 新增 521 个素材；1.0 正式发布重建时必须把 W7 资产带入并同步台账（否则 W7 功能无素材）。

### 4.3 线上实测（`https://xiuxian1-a10.pages.dev`，2026-12-18T19:20Z 左右）

- 线上确为 1.0-rc：`index-zR0I_6LY.js`、`/scenes.js` 2,653,157 B sha1 `d3b60f4370`（与回执一致）、`/assets/endings/ending-ascend-v1.jpg` 200 `image/jpeg`、`/THIRD_PARTY_LICENSES.txt` 200 `text/plain` 12,180 B。
- **P0 缓存残留**：直接请求 11 个禁用音频路径，**10/11 返回 `200 audio/mpeg`**（`bgm-1..6`、`battle`、`ending`、`tiyuan-01`、`intro-a-full`，响应头 `cf-cache-status: HIT`、`age` 约 61k–64k s、`cache-control: max-age=604800`）；`intro-b-full` 间歇（3 次中 1 次 `200 audio/mpeg`，随后 2 次 `text/html`）。同一路径加 `?nocache=20261219g5` 后返回 `200 text/html`（SPA 回退），说明源部署已删除文件，但 Cloudflare 边缘缓存仍在对外提供旧音频。需 lead 立刻 purge CDN 缓存/重新部署并逐条复验为非音频。
- W7 新资产（`theme-title-01.ogg`、`bgm-gate-01.ogg`、`sfx-btn-click.ogg`）在线上返回 SPA HTML（23726 B），符合「1.0-rc 树尚未含 W7」现状；1.0 正式发布后需复验可播。

## 5. Steam AI 披露与 G-04 / G-06 / G-08

- **G-04（Steamworks AI 内容披露回执）**：**BLOCKED**。仓库只有口径文本（`docs/packaging/P-02-steam-page.md` §4-Q7、`docs/packaging/P-04-assets-ai-legal.md` §2、`src/legal-config.js` `thirdParty.aiDisclosure`、`docs/packaging/asset-receipts/steam-ai-disclosure-status.md`），**无回执号/日期/截图/账号记录**；`steam-ai-disclosure-status.md` 第 3 行标 BLOCKED。本卡在 `docs/review/w7/G5/steam-ai-disclosure-draft.md` 提供**未提交草稿**（含 W7-B1/B2/B3 88 文件与去「AI生成」标识补充、C1/C2/C3/B4 非 AI 程序化说明），不是回执。归属：**用户/lead**（需 Steamworks 合作方账号）。
- **G-06（BGM 授权/替换，含发布树遗留）**：台账 `w6_15.blockers_w6_15` 仍标 **BLOCKED**，`audio_publish_tree` 仍列 11 个 P0 路径；实际核对：源包 5 首 BGM 全 CLEAR、4 首 Purple Planet `record_only` 全 absent、1.0-rc 树 `2a80d3d` 11 个禁用音频 0 命中、旧 0.4.0 树 `efbdd46` 仍含 11 个；线上缓存仍可能返回（见 §4.3）。**不能由本卡改判 PASS**；需 lead 重建/重生成发布树台账、更新 `w6_15`（去掉 11 个 P0 列表/按实际树重算）并确认线上缓存清理后，才可闭环。归属：**lead**（用户确认移除或补授权）。
- **G-08（OpenRAIL 与 AI 披露口径签收）**：**BLOCKED**；仓库无签收记录（`openrail/SOURCES.md` 也写明最终法律确认待签收）。需 lead/法务书面签收，并覆盖 W7-B1/B2/B3 平台生图条款与去标识风险。归属：**lead/法务**。
- **G-01/G-02/G-03/G-05/G-07**：`w6_15.blockers_w6_15` 为 PASS；源校验 `third_party_licenses.ok=true`、`openrail_receipts.ok=true`、`prohibited.ok=true`、源 manifest mismatch 0。注意 JSON 顶层 `model_license_gaps` 仍留 1 条 G-01 BLOCKED（历史字段，与 `w6_15` PASS 不一致，见 §6 P2）。

## 6. `release-check` rights 断言与并行卡重叠

- 基线 `scripts/release-check.mjs` 共 38 项断言（本环境无 `dist/`，直接跑 exit 1：`FAIL yujian.js 存在`、`FAIL dist 首页缺失`）；与授权相关仅 L173–L187 的「`publish.sh` / `pack.mjs` 11 个禁用音频清单一致」，**无 `verify-rights-ledger` / `compliance_pass` / 发布树台账断言**（`grep` 0 命中）。
- 并行卡 **W7-G2**（`origin/deliver/W7-G2 @ 9f52639`，未合入）：新增 14 项（38→52），其中仅 1 项「BGM 授权登记（5 首全 CLEAR）」（L290 读 `L-02-rights-ledger.json`），仍无 `verify-rights-ledger --strict` / `compliance_pass` / 发布树断言；G2 报告也如实记录 `compliance_pass=false`。
- 按「不撞车」原则本卡未改 `release-check.mjs`；DISPATCH G5 的「`release-check` 含 rights 断言」记为**未满足**，建议归属 **W7-G2 / lead** 补（至少 `--strict` + 最终发布树 `--publish-tree` exit 0 / `compliance_pass===true`）。
- 其他并行卡：C1/C2/C3（5 BGM + 24 SFX，均 CLEAR 已核）、B1/B2/B3（88 BLOCKED 已核）、B4（404 图标 CLEAR 已核）、E2/E6/G3/G4（无文件重叠，未触碰）。详见 `docs/review/w7/G5/g2-overlap.md`。

## 7. 问题清单（P0 / P1 / P2）

### P0

| # | 问题 | 证据/数字 | 归属卡/人 |
|---:|---|---|---|
| P0-1 | `verify-rights-ledger --strict` 未通过、`compliance_pass=false`；G-04/G-06/G-08 仍 BLOCKED | exit 1；`open_blockers=G-04,G-06,G-08`；`p0_audio_files_in_publish_tree=11` | G5 收口；G-04 用户/lead；G-06 lead；G-08 lead/法务 |
| P0-2 | 88 个 W7 AI 生图资产在包内但 `clearance=BLOCKED`（平台生图模型/权重/商用条款未归档；去「AI生成」标识待条款确认） | B1 12 / B2 60 / B3 16；15,408,128 B；B2/B3 已接线玩家可见 | W7-B1/B2/B3 + lead/法务（G-04/G-08） |
| P0-3 | 线上 1.0-rc 仍经 Cloudflare 边缘缓存返回 10–11 个禁用音频 `200 audio/mpeg` | `cf-cache-status: HIT`、age≈61k–64k s；cache-bust 后 SPA HTML；直接路径见 `live-probe.txt` | lead（部署/CDN purge） |
| P0-4 | Steamworks AI 披露回执缺失（G-04） | `steam-ai-disclosure-status.md` L3 BLOCKED；无 `steamworks-ai-receipt.*` | 用户/lead |
| P0-5 | 发布树台账未按 1.0-rc `2a80d3d` 重生成，`--publish-tree` 失败 | 旧台账 `efbdd46`；对 `2a80d3d` 95.57%（缺 11/多 10/hash 7/size 6）；树内仍 236 条旧 BLOCKED | lead（重建发布后重生成） |
| P0-6 | G-08 法务/lead 对 OpenRAIL 与 AI 披露口径签收缺失 | 仓库无签收记录；`openrail/SOURCES.md` 明示待签收 | lead/法务 |

### P1

| # | 问题 | 证据/数字 | 归属卡/人 |
|---:|---|---|---|
| P1-1 | `release-check` 无 rights 断言（基线 38 项、G2 52 项均无 `verify-rights-ledger/compliance_pass` 检查） | `release-check.mjs` L173–187 仅禁用音频清单；G2 仅 BGM 台账 L290 | W7-G2 / lead |
| P1-2 | `w6_15` 段过时：G-06 仍 BLOCKED 且仍列 11 条 P0 音频，尽管 1.0-rc 树已 0 命中 | `l02-inventory.json`；`verify-strict-publish-tree-2a80d3d.json` | lead（台账重生成时同步） |
| P1-3 | 1.0-rc 发布树不含 W7 新增 521 素材；1.0 正式发布重建需带入并复验 | 线上 W7 BGM/SFX 为 SPA HTML；树内无 `art/w7`、`cg/w7-e*`、`npc/w7` 等 | lead（1.0 发布重建） |
| P1-4 | Steam AI 披露草稿未覆盖 W7-B1/B2/B3 平台生图/去标识风险与 W7 新音频说明 | 现有 P-02/P-04/legal-config 为通用口径；草稿见证据 | lead/法务（G-04/G-08） |

### P2

| # | 问题 | 证据/数字 | 归属卡/人 |
|---:|---|---|---|
| P2-1 | `L-02-rights-ledger.md` L22 仍写「仓库 `public/assets/voice/bgm/` BGM 文件 = 0」，与实际 5 首 CLEAR BGM 矛盾 | `L-02-rights-ledger.md:22`；`verify-strict-source.json` `bgm_audio_files_in_package=5` | L-02 / lead 文档同步 |
| P2-2 | JSON 缺 `w7_b2`/`w7_b3` 摘要段（md L4–L5 声称有），且 md 出现重复 `## 16.`（L406/L414/L508） | `l02-inventory.json` `missing_w7_sections`；`L-02-rights-ledger.md` | L-02 / B2/B3 文档同步 |
| P2-3 | JSON 顶层 `model_license_gaps` 仍留 G-01 `BLOCKED`，与 `w6_15.blockers_w6_15` G-01 `PASS` 不一致 | `l02-inventory.json` | L-02 / lead |
| P2-4 | 任务给的 `main @ b348172` 已前进到 `60b7e3a`（仅 docs）；`DISPATCH` 同文、`RULINGS` 增补签字 | `git log b348172..origin/main` 5 个 docs commit | 信息项（不影响本次结论） |
| P2-5 | 基线 `package.json` 仍 `0.4.0`，`origin/main` 为 `1.0.0-rc.1`（已知未决，不擅自定义） | `package.json:3`；`git show 60b7e3a:package.json` | lead（已知未决） |

## 8. 结论与建议动作

1. **结论**：G5 卡面验收 **未达成**——`compliance_pass=false`；不能对外宣称「全部素材已清权 / 合规收口完成」。本卡已完成只读审计并给出可复核证据。
2. **1.0 放行前必须完成（建议顺序）**：
   - lead：purge `xiuxian1-a10.pages.dev` Cloudflare 缓存/重新部署，逐条复验 11 个禁用音频不再返回 `audio/mpeg`（P0-3）；
   - 用户/lead：提交 Steamworks AI 披露并回填回执（G-04）；lead/法务签收 OpenRAIL 与 AI 披露文本（G-08）；补 W7-B1/B2/B3 平台模型/商用条款或替换为已清权素材（88 BLOCKED）；
   - lead：1.0 正式发布树重建后，重生成 `L-02-publish-tree-ledger.json`、同步 `w6_15`（G-06），复跑 `verify-rights-ledger --strict --publish-tree <最终树>` 直至 exit 0 / `compliance_pass=true`；
   - W7-G2/lead：在 `release-check` 补 rights 断言（`verify-rights-ledger --strict` + `compliance_pass` + 发布树台账）；
   - L-02/lead：清理 P2 文档不一致（BGM=0 旧句、缺失 `w7_b2/w7_b3` 段、重复 §16、`model_license_gaps` 旧 G-01）。
3. 本卡未改任何既有文件；所有修改限于新增报告/证据/交付目录。

## 9. 交付与证据

- 报告：`docs/handoff/REPORT_W7-G5.md`（本文件）
- 证据：`docs/review/w7/G5/`
  - `README.md`、`commands.log`、`l02-inventory.json`
  - `verify-nonstrict-source.json`、`verify-strict-source.json`
  - `verify-strict-publish-tree-efbdd46.json`、`verify-strict-publish-tree-2a80d3d.json`、`publish-tree-diff-2a80d3d.json`
  - `live-probe.txt`
  - `release-check-rights-audit.md`、`g2-overlap.md`、`steam-ai-disclosure-draft.md`
- 交付目录：`deliver/W7-G5/`（报告副本、关键 JSON、`live-probe.txt`、草稿、`manifest.txt`、`SHA256SUMS.txt`）

## 10. Git 与推送记录

- 分支：`deliver/W7-G5`（基于 `lingxu/integration @ b00c2f2`）；未 push `integration`/`main`，未 force。
- token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→env `LX_TOKEN`）使用；未写入仓库/脚本/报告/git config；完成后已删除临时脚本。
- 首次提交：`c2ebff9bfdb33d484bce28049261044d7c2d0cf0`（`c2ebff9`）。
- 推送：`git -c credential.helper= push origin refs/heads/deliver/W7-G5:refs/heads/deliver/W7-G5` → **exit 0**（非 403，未走 bundle）。
- `git ls-remote` 实测：

```text
c2ebff9bfdb33d484bce28049261044d7c2d0cf0	refs/heads/deliver/W7-G5
b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845	refs/heads/lingxu/integration
60b7e3abd7e160971e56ede01dc412d49b8c5a16	refs/heads/main
```

- 本报告 §10 回填后有一次仅改报告/交付副本的快进提交；`integration` / `main` 保持 `b00c2f2` / `60b7e3a` 不变。
