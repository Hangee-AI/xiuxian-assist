结论：PASS

# REPORT_W8-D3 · 第三方素材与许可 FULL 清单

- 卡号：W8-D3（1.0.0 发售收口 · 批 1）
- 分支：`deliver/W8-D3`（从 `origin/main @ 5908541` 拉出）
- 提交：`b6200e731afd0a46e1ea3f27336df923d539672b`（本报告随分支后续报告提交；分支尖端以 `git ls-remote` 为准）
- 基线：`main = 5908541`
- 证据文件：
  - `docs/review/w8/D3/verify-rights-ledger.json`（完整机器可读输出）
  - `docs/review/w8/D3/localize-check.json`（本地化/外链扫描全量输出）
  - `docs/packaging/W8-D3-asset-manifest.csv`（1643 条逐文件清单：名称/分组/版本/来源/许可类型/许可文件路径/是否随包/clearance/字节/sha256）
- 改动文件：`THIRD_PARTY_LICENSES.txt`、`docs/packaging/L-02-rights-ledger.json`、`docs/packaging/L-02-rights-ledger.md`、`docs/packaging/W8-D3-asset-manifest.csv`、`docs/review/w8/D3/*`、删除 11 个禁音频（见下）、`docs/handoff/REPORT_W8-D3.md`

## 1. 验收逐条对照

| 验收项 | 结论 | 证据 |
|---|---|---|
| `THIRD_PARTY_LICENSES.txt` 复核 | PASS | 保留 three.js / pixelfx / Noto Serif SC OFL / Vite / esbuild 原有全文；新增 §6 CC0（Xianxia Pixel Pack 2.1、贴图 4、chest_open、intro-amb）、§7 Fab/Megascans（301 文件）、§8 AI/OpenRAIL、§9 @manycore/aholo-*、§10 Electron/Chromium；sha256 已同步 L-02 台账 |
| 字体 / 库 / 音频 / 图片清单 | PASS | §2–§5；逐文件 1643 条见 `W8-D3-asset-manifest.csv` 与 `L-02-rights-ledger.json` |
| 全部本地化检查（无外链） | PASS | 扫描 256 个运行期 HTML/JS/CSS：`runtime_external_resource_refs = []`（0 个外链素材/脚本/字体/音频请求）；仅 24 条说明性/元数据 URL（见 §6） |
| `verify-rights-ledger` 通过 | PASS | `exit=0`、`pass=true`、**1643/1643 · 100.00%**、missing/extra/hash/size/duplicate/incomplete 全 0（§7） |
| 发现的缺失许可文件列出并给补法、不编造许可 | PASS | §8 逐类列出；未知/未归档项一律 `clearance=BLOCKED`，许可字段写「未确认」，未虚构任何许可 |

## 2. 字体清单

| 名称 | 版本 | 来源 | 许可类型 | 许可文件路径 | 是否随包分发 |
|---|---|---|---|---|---|
| Noto Serif SC 子集（`public/assets/fonts/NotoSerifSC-subset.woff2`） | 子集（上游 NotoSerifSC[wght].ttf，OFL 1.1） | Google Fonts `google/fonts/ofl/notoserifsc`（sha256 已锚定） | SIL Open Font License 1.1 | `public/assets/fonts/LICENSE-NotoSerifSC.txt`（sha256 `5e0da210…36b6d6`，随包） | 是 |

系统/本机回退字体（Songti SC、SimSun、Microsoft YaHei 等）不随包分发（见 `A-21-rights-ledger.md §1.2`）。

## 3. 库 / 第三方代码清单

| 名称 | 版本 | 来源 | 许可类型 | 许可文件路径 | 是否随包分发 |
|---|---|---|---|---|---|
| three.js | 0.170.0 | github.com/mrdoob/three.js (r170) | MIT | `THIRD_PARTY_LICENSES.txt` §1（全文 sha256 `4c40a1ef…4454`） | 是（打包进 scenes/pano/shijing/yujian 等） |
| pixelfx | vendored | github.com/patch-gg/pixelfx | MIT | `vendor/pixelfx/LICENSE` + `THIRD_PARTY_LICENSES.txt` §2 | 是（pfx-lite.js / dungeon.html） |
| Vite | 5.4.21（package.json ^5.4.11） | github.com/vitejs/vite v5.4.21 | MIT | `THIRD_PARTY_LICENSES.txt` §4 | 否（仅构建期） |
| esbuild | 0.28.2 | github.com/evanw/esbuild v0.28.2 | MIT | `THIRD_PARTY_LICENSES.txt` §5 | 否（仅构建期） |
| @manycore/aholo-sdk-asset | 声明 ^1.3.0 / lock 1.4.0 | npmjs.com/org/manycore | MIT（package-lock 元数据） | **缺失**：上游 LICENSE 全文未归档（`THIRD_PARTY_LICENSES.txt` §9） | 否（仅生成脚本/演示页） |
| @manycore/aholo-sdk-lux3d | 声明 ^1.9.0 / lock 1.10.0 | 同上 | MIT（package-lock 元数据） | **缺失**（同上） | 否 |
| @manycore/aholo-sdk-world | 声明 ^1.4.0 / lock 1.5.0 | 同上 | MIT（package-lock 元数据） | **缺失**（同上） | 否 |
| @manycore/aholo-viewer | 声明 ^1.12.0 / lock 1.16.0 | 同上 | MIT（package-lock 元数据） | **缺失**（同上） | 否（walk/viewer 不在发布树） |
| electron | 33.0.0（dev） | npm electron | MIT | **缺失**：发布树不含桌面壳（`THIRD_PARTY_LICENSES.txt` §10） | 否 |
| electron-builder | 25.1.8（dev） | npm electron-builder | MIT | **缺失**（同上） | 否 |

## 4. 音频清单（随包 31 文件，全部 CLEAR）

| 名称/路径 | 版本/规格 | 来源 | 许可类型 | 许可文件路径 | 是否随包 |
|---|---|---|---|---|---|
| `public/assets/voice/bgm/theme-title-01.ogg` | 72.0 s / Ogg Vorbis q5 | 项目原创程序化合成（`scripts/make-theme-w7c1.py`） | 项目原创（自有著作权，无第三方采样/曲库/AI 音乐） | 不适用（生成脚本 + `docs/review/w7/C1/LICENSE.md`） | 是 |
| `public/assets/voice/bgm/bgm-gate-01.ogg` | 96 s（循环 2.195–98.195）/ q6 | 项目原创程序化合成（`scripts/make-bgm-w7c2.py`） | 同上 | 不适用（`docs/review/w7/C2/LICENSE.md`） | 是 |
| `bgm-main-01.ogg` / `bgm-backhill-01.ogg` / `bgm-tribulation-01.ogg` | 104 / 100 / 112 s / q6 | 项目原创程序化合成（W7-C2） | 同上 | 不适用（`docs/review/w7/C2/LICENSE.md`） | 是 |
| `public/assets/voice/sfx/sfx-*.ogg` × 24 | 0.50–2.45 s / Ogg Vorbis q4 | 项目原创程序化合成（`scripts/make-sfx-w7c3.py`） | 项目原创（自有著作权，无第三方采样/曲库） | 不适用（`docs/review/w7/C3/LICENSE.md`） | 是 |
| `public/assets/voice/sfx/chest_open.mp3` | 2.56 s / MP3 96 kbps | OpenGameArt "open chest SFX" by Oiboo | CC0 1.0 Universal | 未随包单独保存全文（CC0 不要求；核验见 `docs/art/LICENSE_VERIFY.md §4`） | 是 |
| `public/assets/voice/intro-amb.mp3` | 64 s 循环 | 项目脚本合成（`scripts/make-ambient.py`） | 项目自有代码生成 | 不适用（生成脚本即凭证） | 是 |

禁音频（剪映遗留 8 首 + tiyuan-01 + 2 段 TTS 旁白 = 11 文件）：已从 `public/assets/**` 删除，不随包；`verify-rights-ledger.record_only.all_absent=true`、`bgm_files_all_ledger_cleared=true`（仅余 5 首 CLEAR 的 ogg）。

## 5. 图片 / 美术资产清单（分组汇总，逐文件见 CSV）

共 1430 个图片类文件（另有 3D/glb/gltf/bin/fbx/视频/元数据等，合计 1643 文件 / 677,698,342 B）。`clearance` 为 CLEAR 的组：字体外素材已在台账逐项登记；下表列图片相关组：

| 分组 | 数量 | 来源摘要 | 许可类型 | 许可文件路径 | 随包 | clearance |
|---|---:|---|---|---|---|---|
| `h03_scene` / `h03_resp` / `h03_derived` | 30 / 60 / 1 | H-03 本地扩散（DreamShaper-8 + LCM LoRA） | CreativeML OpenRAIL-M + OpenRAIL++-M；权重不随包 | `docs/packaging/asset-receipts/openrail/`（取证，不随游戏包） | 是 | CLEAR |
| `h04c` / `h04x` | 24 / 8 | H-04C/H-04R 头像图标、H-04X 结局 CG（同 OpenRAIL 模型） | 同上 | 同上 | 是 | CLEAR |
| `w7_b4`（图标） | 404 | 项目原创程序化矢量（`scripts/art/build-w7-b4-icons.py`） | 项目原创 | 不适用（生成脚本） | 是 | CLEAR |
| `dungeon_xianxia_cc0` | 298（含图 296） | Xianxia Pixel Pack 2.1 | CC0 1.0 | `public/assets/dungeon/xianxia/LICENSE.txt`（随包） | 是 | CLEAR |
| `dungeon_hero3_graded` | 72 | Xianxia CC0 经 `scripts/grade-hero-sheets.py` 派生 | CC0 1.0 派生 | `public/assets/dungeon/xianxia/LICENSE.txt`（源素材） | 是 | CLEAR |
| `texture` | 4 | Poly Haven / ambientCG | CC0 1.0 | 未随包（CC0 不要求；`assets/CREDITS.md`） | 是 | CLEAR |
| `w7_b1` / `w7_b2` / `w7_b3` | 12 / 60 / 16 | 平台生图（主视觉/高光 CG/人物立绘） | 未确认（平台条款/生成记录未归档；88 条 BLOCKED） | 缺失（见 §8） | 是 | BLOCKED |
| `legacy_cg_ai` / `legacy_npc_ai` / `legacy_pano_ai` / `legacy_beasts_ai` / `legacy_scene_ai` / `legacy_hero` / `legacy_video_ai` | 56 / 85 / 22 / 25 / 8 / 6 / 4（图 2） | 豆包/即梦等旧素材 | 未确认（生成记录/去水印合规未归档） | 缺失（见 §8） | 是 | BLOCKED |
| `dungeon_meowa*` / `dungeon_hero_sheets` / `dungeon_top_unknown` | 20+10+11 / 14 / 2 | Meowa / 来源未记录 | 未确认（Meowa 档位未知） | 缺失（见 §8） | 是 | BLOCKED |
| `fab_megascans` | 301（图 164） | Fab / Megascans 35+12 包（`mega/`+`realm/`） | Fab Standard EULA（订单/档位未归档） | 缺失（见 §8） | 是 | BLOCKED |
| `views_aholo` / `world_aholo` / `models_aholo` / `anim_legacy_unknown` / `abyss_glb_unknown` / `slice_baked` | 14 / 9 / 2 / 11 / 9 / 7 | Aholo/未知/Quaternius 混合 | 未确认（A-21 I-07/I-08/I-09/G-2） | 缺失（见 §8） | 是 | BLOCKED |

注：`anim/ualanim.json`（Quaternius UAL CC0）为 CLEAR；`public/assets/README.md`、`public/assets/rider.json`、`slice/manifest.json`、`slice/test-slice.html` 为项目自有 CLEAR。

## 6. 本地化检查（无外链）

命令：`node scripts/audit-localize.mjs > docs/review/w8/D3/localize-check.json`（结果存 `docs/review/w8/D3/localize-check.json`）

```json
{
  "scanned_files": 256,
  "runtime_external_resource_refs": 0,
  "informational_or_metadata_urls": 24
}
```

- **运行期外链资源请求 = 0**：无外部 `script src`、`link href`（样式/字体）、CSS `url(http…)`、`fetch('http…')`、`new Audio('http…')` 或图片外链。
- 24 条非运行期 URL：SVG `xmlns`（`http://www.w3.org/2000/svg` 等，非网络请求）、`src/legal-config.js` 的许可说明链接（用户点击才打开）、`src/api/aholo.js` / `src/jindeng/main.js` 注释中的参考链接、`index.html:14` 的 `og:image` 元数据（指向自有线上 `https://xiuxian1-a10.pages.dev/assets/...`，非运行期拉取；`index.html` 属热文件，本卡未改）。
- 字体：`src/fonts.js` 指向 `./assets/fonts/NotoSerifSC-subset.woff2`，`shijing.html` 内 `@font-face` 同指本地；OFL 全文随包。

## 7. `verify-rights-ledger` 输出

命令：`node scripts/verify-rights-ledger.mjs`（exit 0）

```json
{
  "pass": true,
  "consistency_percent": "100.00%",
  "counts": {
    "package_files": 1643,
    "ledger_in_package_entries": 1643,
    "matched": 1643,
    "missing_in_package": 0,
    "files_not_in_ledger": 0,
    "hash_mismatches": 0,
    "size_mismatches": 0,
    "duplicates": 0,
    "incomplete_entries": 0,
    "package_bytes": 677698342
  },
  "clearance": { "baseline_assets_clear": 939, "record_only_removed": 11, "invalid": [], "ok": true },
  "record_only": { "all_absent": true, "bgm_audio_files_in_package": 5, "bgm_files_all_ledger_cleared": true, "bgm_files_uncleared": [], "src_bgm_fallback_present": true },
  "prohibited": { "ok": true },
  "third_party_licenses": { "ok": true, "sha256": "0fa4767888dfd55fd6c30af66232799d92d3f8b358fd51158232926c06d4d096", "ledger_sha_matches": true },
  "forbidden_publish_audio": { "ok": true, "found": [] },
  "openrail_receipts": { "ok": true },
  "w6_15": { "open_blockers": ["G-04", "G-06", "G-08"], "compliance_pass": false }
}
```

说明：`w6_15.compliance_pass=false` 为历史 BLOCKED 项（G-04 Steamworks AI 回执=用户、G-06 发布树遗留 BGM=lead 重建发布树后清零、G-08 法务签收），默认 `verify` 以 `pass=true` 退出 0；`--strict` 仍会因历史外部项非 0（本卡未改其状态，不代签）。

## 8. 缺失许可文件清单与补法（不编造许可）

| 缺失项 | 影响文件 | 现状 | 补法 |
|---|---|---|---|
| Fab EULA 快照 + 逐包订单/许可档位 | `fab_megascans` 301 文件（mega 35 包+glb、realm 12 包） | 台账 `BLOCKED`；EULA 只有官方链接 | 从 Fab 账号导出每包订单/档位（Personal/Professional），存 `docs/packaging/asset-receipts/fab/`；保存 EULA 快照；确认无禁用限制；发行包仅保留必要/烘焙运行文件，移除可提取 raw gltf/bin |
| 平台生图/生视频条款与生成记录 | 88 条 W7 AI（B1 12 / B2 60 / B3 16）+ 旧 CG 56 + NPC 85 + 全景 22 + 妖兽 25 + 旧场景 8 + 主角 6 + 视频 4 + Meowa 51 + 剑狱顶层/图集 16 | `BLOCKED`；无账号/套餐/日期/原图 | 按 W8-D1/D2 逐平台归档账号、套餐条款快照、taskId/日期/提示词/母版；补不到的替换或移出发布树 |
| Aholo 生成条款/任务记录 | `views_aholo` 14、`world_aholo` 9、`models_aholo` 2、`anim_legacy_unknown` 11、`abyss_glb_unknown` 9、`slice_baked` 7 | `BLOCKED`；A-21 I-07/I-08/I-09/G-2 | 归档 taskId/账号/条款（docs/24 有 4876237/4876364/4876622 与 worldId）；确认可分发；补不到则替换/不进发布树 |
| @manycore/aholo-* LICENSE 全文 | 开发依赖（不随运行包） | package-lock 标 MIT，全文未归档 | 归档锁定版本 npm 包内 LICENSE/版权行；若未来随包/桌面版再纳入 `THIRD_PARTY_LICENSES.txt` |
| Electron / Chromium 声明 | 桌面壳（当前发布树不含） | 缺失 | 若发行桌面版，随安装包补 Electron/electron-builder LICENSE 与 Chromium LICENSES.chromium.html |
| CC0 素材许可全文（贴图 4、chest_open） | 5 文件 | 未随包单独保存（CC0 不要求；来源已记账） | 可选：在 `public/assets/` 补 `CC0-1.0.txt` 或来源快照；不阻塞发布 |
| Quaternius UAL 许可原文 | `anim/ualanim.json` | 源码注释记 CC0；原文未归档 | 可选归档 UAL 来源页/许可快照作为凭证（不阻塞，已 CLEAR） |

未 CLEAR 项合计 **704 条 BLOCKED**（W7-B1/B2/B3 88 + 旧 AI/平台/3D/Fab 616），逐条见 `docs/packaging/W8-D3-asset-manifest.csv` 的 `clearing=BLOCKED` 行；本卡未将任何未确认项改标 CLEAR。

## 9. 复现命令

```bash
cd /workspace
node scripts/verify-rights-ledger.mjs            # exit 0, pass=true, 100.00%
node scripts/audit-localize.mjs > docs/review/w8/D3/localize-check.json  # exit 0, 0 外链资源
# 逐文件清单：docs/packaging/W8-D3-asset-manifest.csv（1643 行 + 表头）
```

## 10. 阻碍 / 遗留

- 历史 `w6_15` 三项 BLOCKED（G-04 用户提交 Steamworks AI 回执、G-06 lead 重建发布树/线上清理旧 BGM、G-08 法务签收）不属本卡可闭环范围，保持原状态并如实列出。
- 704 条 `BLOCKED` 素材为合并后仓库内旧/平台/Fab 资产，本卡只补齐台账、不伪造授权；闭环依赖 W8-D1/D2 与用户侧材料（Fab 订单、平台条款、Steam 回执）。
