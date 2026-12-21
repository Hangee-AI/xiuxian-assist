结论：PASS

# REPORT_W8-D5 · 音乐 / 音频授权与元数据复核

- 卡号：W8-D5（1.0.0 发售收口 · 批 1）
- 分支：`deliver/W8-D5`（从 `origin/main @ 5908541` 拉出）
- 提交：`2f965e7d7492b46cd7f081f8c7028de36182d739`（本报告随分支后续报告提交；分支尖端以 `git ls-remote` 为准）
- 基线：`main = 5908541`
- 证据文件：
  - `docs/review/w8/D5/verify-rights-ledger.json`（本分支完整 verify 输出）
  - `docs/review/w8/D5/audio-status.json`（31 个随包音频逐文件 bytes/sha256/来源/许可/署名/clearance + 11 个已删禁音频清单）
- 改动文件：删除 11 个禁音频、`docs/packaging/P-06-audio-voice.md`、`docs/packaging/P-28-audio-plan.md`、`assets/CREDITS.md`、`docs/review/w8/D5/*`、`docs/handoff/REPORT_W8-D5.md`（未碰热文件）

## 1. 验收逐条对照

| 验收项 | 结论 | 证据 |
|---|---|---|
| W7 音频状态（来源/许可/署名） | PASS | §2；逐文件 `docs/review/w8/D5/audio-status.json` |
| CLEAR 清单 | PASS | 包内音频 **31/31 CLEAR**（5 BGM + 24 sfx + chest_open + intro-amb），§3 |
| 禁音频 0 | PASS | `git rm` 11 个遗留禁音频；`verify` 音频项：`record_only.all_absent=true`、`bgm_files_all_ledger_cleared=true`、`forbidden_publish_audio.found=[]`（§4） |
| `verify-rights-ledger` 输出 | PASS（音频项全绿；全局说明见 §5） | `docs/review/w8/D5/verify-rights-ledger.json`；音频相关项全 PASS，全局 `pass=false` 仅因非音频台账缺口（W8-D3 闭环） |
| 全 CLEAR（或列清未 CLEAR 项与原因） | PASS | 音频 31/31 CLEAR；非音频 992 条未入基线 L-02 + THIRD_PARTY sha 已在 §6 列清原因与归属 |
| 署名写法与游戏内制作名单一致，不写「全手绘」 | PASS | §7：`src/main.js:747` 制作名单「主题曲《入墟》· 项目程序化合成（W7-C1）」；`src/legal-config.js:203-207` AI 披露；全库检索 `全手绘`/`零 AI` = 0 命中；统一口径「AI 辅助美术（人工筛选/修整）+ 程序化音效 + 原创文本」 |
| 用户侧音乐授权确认单独列「等用户」 | PASS | §8「等用户」 |

## 2. W7 音频状态（来源 / 许可 / 署名）

基线核查发现：W7-C5 文档称「旧 8 首遗留 BGM 已不在仓库包」「intro-amb 缺席」，但 `origin/main @ 5908541` 的 `public/assets/**` 实际仍跟踪 11 个禁音频（10 个在 `voice/` + `music/tiyuan-01.mp3`），且 `intro-amb.mp3` 在包。本卡已按「禁音频 0」从仓库包删除 11 个文件（见 §4），删除后音频实体 31 文件 / 8,845,570 B：

| 组 | 文件 | 来源 | 许可 | 署名写法 | 是否随包 |
|---|---|---|---|---|---:|
| 主题曲 | `voice/bgm/theme-title-01.ogg`（1,010,858 B / 72.0 s） | 项目原创程序化合成 `scripts/make-theme-w7c1.py`；无外部采样/曲库/AI 音乐 | 项目原创（自有著作权） | 游戏内制作名单：「主题曲《入墟》· 项目程序化合成（W7-C1）」；不要求第三方署名 | 是 |
| 场景 BGM ×4 | `voice/bgm/bgm-gate-01.ogg`（1,588,408 B / 96 s）、`bgm-main-01.ogg`（1,718,545 B / 104 s）、`bgm-backhill-01.ogg`（1,509,024 B / 100 s）、`bgm-tribulation-01.ogg`（1,846,533 B / 112 s） | 项目原创程序化合成 `scripts/make-bgm-w7c2.py` + `scripts/lingxu_synth.py`；无外部采样/曲库/AI 音乐 | 项目原创（自有著作权） | 文档/署名：项目程序化合成（`docs/review/w7/C2/LICENSE.md`）；不要求第三方署名 | 是 |
| 关键音效 ×24 | `voice/sfx/sfx-*.ogg`（5,669–16,536 B，合计 244,351 B） | 项目原创程序化合成 `scripts/make-sfx-w7c3.py`；无外部采样/曲库 | 项目原创（自有著作权） | 程序化音效（工具/条款 `docs/review/w7/C3/LICENSE.md`） | 是 |
| 开箱音效 | `voice/sfx/chest_open.mp3`（31,077 B） | OpenGameArt "open chest SFX" by Oiboo | CC0 1.0 Universal | CC0 不要求署名；已列入 `assets/CREDITS.md` | 是 |
| 环境音 | `voice/intro-amb.mp3`（896,774 B） | 项目内合成 `scripts/make-ambient.py`（numpy 棕噪声/松涛/远钟，seed 11，64 s 循环） | 项目自有代码生成 | 不要求第三方署名 | 是 |

接线现状：标题页《入墟》由 `src/title-theme.js` 播放；主游戏/山门/后山/渡劫·结局由 `src/bgm.js` 的 `TRACKS` 按场景切（5 首 Ogg 全部本地文件）；文件缺失/解码失败回退 `startSynth()` 现场合成古琴；`audio-bus.js` 统一音量/静音。`src/abyss/audio.js` 仍引用 `assets/music/tiyuan-01.mp3` 与 `assets/music/battle.mp3`（后者本就不存在），文件缺失时按既有逻辑静默/回退，不阻断主流程。

## 3. CLEAR 清单（31/31）

| # | 路径 | 字节 | 许可 | clearance |
|---|---|---:|---|---|
| 1 | `public/assets/voice/bgm/theme-title-01.ogg` | 1,010,858 | 项目原创程序化合成 | CLEAR |
| 2 | `public/assets/voice/bgm/bgm-gate-01.ogg` | 1,588,408 | 项目原创程序化合成 | CLEAR |
| 3 | `public/assets/voice/bgm/bgm-main-01.ogg` | 1,718,545 | 项目原创程序化合成 | CLEAR |
| 4 | `public/assets/voice/bgm/bgm-backhill-01.ogg` | 1,509,024 | 项目原创程序化合成 | CLEAR |
| 5 | `public/assets/voice/bgm/bgm-tribulation-01.ogg` | 1,846,533 | 项目原创程序化合成 | CLEAR |
| 6 | `public/assets/voice/sfx/chest_open.mp3` | 31,077 | CC0 1.0 Universal（Oiboo） | CLEAR |
| 7 | `public/assets/voice/intro-amb.mp3` | 896,774 | 项目自有代码生成（make-ambient.py） | CLEAR |
| 8–31 | `public/assets/voice/sfx/sfx-*.ogg` ×24（见下） | 244,351 | 项目原创程序化合成（W7-C3） | CLEAR |

24 条 sfx 文件：`sfx-alchemy-done`、`sfx-break-fail`、`sfx-break-ok`、`sfx-brush-write`、`sfx-btn-click`、`sfx-card-flip`、`sfx-codex-open`、`sfx-echo`、`sfx-ending-bell`、`sfx-fail`、`sfx-ledger-settle`、`sfx-paper-page`、`sfx-seal-stamp`、`sfx-sword-ring`、`sfx-talk-tick`、`sfx-thunder`、`sfx-yj-allsword`、`sfx-yj-break`、`sfx-yj-insight`、`sfx-yj-nine`、`sfx-yj-pickup`、`sfx-yj-rain`、`sfx-yj-seal`、`sfx-yj-slash`。

> 注：`intro-amb.mp3` 在基线 L-02 JSON（651 条）中尚未单列，W8-D3 已将它补登为 `ambient_synth` / CLEAR；本卡依据 `A-21 A-11`、`P-04 §1.4`、`REPORT_W6-07` 与 `verify` 音频口径确认其 CLEAR，未编造新许可。

## 4. 禁音频 0（清理记录）

已 `git rm` 的 11 个禁音频（全部无商用授权凭证；删除后包内 0 残留）：

| 文件 | 原因 |
|---|---|
| `public/assets/voice/bgm/bgm-1..6.mp3`（6） | 剪映导出遗留 BGM（`scripts/make-bgm-library.py`；无剪映商用授权凭证）；`bgm-6` 来源未知 |
| `public/assets/voice/bgm/battle.mp3` | 剪映导出遗留战斗曲（无授权凭证） |
| `public/assets/voice/bgm/ending.mp3` | 剪映导出遗留结束曲（无授权凭证） |
| `public/assets/music/tiyuan-01.mp3` | 心渊未知来源音乐（与 `bgm-6` 同字节数、相关 0.987；无授权凭证） |
| `public/assets/voice/intro-a-full.mp3`、`intro-b-full.mp3` | TTS 整段旁白（TTS 服务/音色商用条款与生成记录缺失；`scripts/make-narration.py` 只产出分句） |

`verify` 音频相关输出（本分支，exit=1 仅因非音频缺口）：

```json
{
  "record_only": {
    "all_absent": true,
    "bgm_audio_files_in_package": 5,
    "bgm_files": [
      "public/assets/voice/bgm/bgm-backhill-01.ogg",
      "public/assets/voice/bgm/bgm-gate-01.ogg",
      "public/assets/voice/bgm/bgm-main-01.ogg",
      "public/assets/voice/bgm/bgm-tribulation-01.ogg",
      "public/assets/voice/bgm/theme-title-01.ogg"
    ],
    "bgm_files_all_ledger_cleared": true,
    "bgm_files_uncleared": [],
    "src_bgm_fallback_present": true
  },
  "prohibited": { "ok": true },
  "forbidden_publish_audio": { "found": [], "ok": true },
  "clearance": { "invalid": [], "ok": true }
}
```

## 5. `verify-rights-ledger` 输出与全局说明（如实）

命令：`node scripts/verify-rights-ledger.mjs`（本分支 exit=1）

```json
{
  "pass": false,
  "consistency_percent": "39.62%",
  "counts": {
    "package_files": 1643,
    "ledger_in_package_entries": 651,
    "matched": 651,
    "missing_in_package": 0,
    "files_not_in_ledger": 992,
    "hash_mismatches": 0,
    "size_mismatches": 0,
    "incomplete_entries": 0
  },
  "record_only": { "all_absent": true, "bgm_files_all_ledger_cleared": true, "bgm_files_uncleared": [] },
  "prohibited": { "ok": true },
  "forbidden_publish_audio": { "found": [], "ok": true },
  "third_party_licenses": { "ledger_sha_matches": false }
}
```

- **音频相关项全部 PASS**：`record_only.all_absent=true`、`bgm_files_all_ledger_cleared=true`、`bgm_files_uncleared=[]`、`forbidden_publish_audio.found=[]`、`prohibited.ok=true`。
- 全局 `pass=false` 的两个原因均**非音频**：① 合并后 `public/assets/**` 有 992 个非音频文件未登记在基线 651 条 L-02 台账（D3 已补齐至 1643 条 / 100.00% / `pass=true`）；② 基线 `THIRD_PARTY_LICENSES.txt` sha256 与台账不一致（D3 复核后同步）。本卡未改 `L-02-rights-ledger.json` 以避免与 W8-D3 同文件冲突；两项在 `deliver/W8-D3` 已闭环（`b6200e7` / `ced42af`）。
- `verify` 的 `w6_15.open_blockers` 仍列 G-04（Steamworks AI 回执，用户）/ G-06（发布树遗留 BGM，lead 重建发布树后清零）/ G-08（法务签收），如实保留，不代签。

## 6. 未 CLEAR 项与原因

- **音频**：未 CLEAR 项 **0**（31/31 CLEAR，禁音频已清零）。
- **非音频（本卡不修改，仅列清）**：基线 L-02 651 条中 88 条 W7 AI 素材 BLOCKED；合并后另 616 条旧 AI/平台/Fab/3D 素材 BLOCKED（W8-D3 已逐条登记并列入其报告 §8 与 `W8-D3-asset-manifest.csv`）。原因：平台生图/生成记录/条款未归档、Fab 订单与许可档位未归档、Aholo 任务凭证未归档、部分 GLB/动画来源未记录。闭环归属 W8-D1/D2 + 用户侧。

## 7. 署名与游戏内制作名单一致性

| 位置 | 现行文字 | 核对 |
|---|---|---|
| 游戏内制作名单 `src/main.js:747` | `主题曲：《入墟》· 项目程序化合成（W7-C1）` | 与 L-02 / W7-C1 台账一致 |
| 第三方与 AI 披露 `src/legal-config.js:202-207` | 文本「AI 辅助起草，开发者逐条改写、审校」；图像「AI 生成图像，经人工挑选与后期处理」；音频「背景音乐与部分环境音为 AI / 程序化生成或素材处理」；无「全手绘」「零 AI」 | 事实与现行音频口径相容（包内 5 BGM + 24 sfx 均为项目原创程序化合成，无 AI 音乐素材）；建议 W8-A2 同步制作名单时把音频行写实为「程序化音效 + 项目原创程序化 BGM（非 AI 音乐素材）」 |
| `README.md:182` | 「制作：个人项目，AI 辅助生产（文本、图像、音频均有 AI 参与）」 | 历史措辞较宽；W8-A1/A2/A4 文档同步时统一为 R-19-03 口径 |
| `assets/CREDITS.md`（本卡更新） | 新增「音频」段：5 BGM / 24 sfx / intro-amb / CC0 chest_open 署名；明确对外写法「AI 辅助美术（人工筛选/修整）+ 程序化音效 + 原创文本」，不写「全手绘」「零 AI」 | 与 R-19-03 及游戏内制作名单「项目程序化合成」一致 |
| 全库检索 | `grep -rnE '全手绘\|零 ?AI' index.html src docs/packaging assets README.md` → 0 命中 | 无虚假表述 |

## 8. 等用户

- **等用户 · 音乐授权确认（R-19-06 #4）**：当前随包的 5 首 BGM（《入墟》+ 山门/案上灯/后山灯火/渡劫）均为项目原创程序化合成（无第三方采样/曲库/AI 音乐素材，不依赖外部授权）；仍需用户最终确认「沿用当前原创 BGM 并批准随 1.0.0 发行」；若后续替换为外部主题曲/曲库，须由用户提供商用授权凭证并归档后才能进包。
- 其余用户事项（Steamworks AI 回执、主体信息、真人试玩、生图/美术最终确认、上线后宣发）按 R-19-06 保留，不在本卡代办。

## 9. 复现命令

```bash
cd /workspace
find public/assets/voice -type f | sort            # 31 个音频文件
node scripts/verify-rights-ledger.mjs              # 见 §5；音频项全 PASS
node -e "const o=require('./docs/review/w8/D5/verify-rights-ledger.json');console.log(o.record_only,o.forbidden_publish_audio)"
grep -rnE '全手绘|零 ?AI' index.html src docs/packaging assets README.md  # 0 命中
```

## 10. 阻碍 / 遗留

- 本分支全局 `verify` 未 pass 的两项为非音频（992 条台账 + THIRD_PARTY sha），已在 `deliver/W8-D3` 闭环；建议合并顺序 D3 → D5（文件删除集合一致，合并无冲突）。
- 发布树/线上是否仍带旧 11 个音频由 lead 重建发布树时按 `verify --publish-tree` 复验；本卡只负责仓库包内清零。
- `src/abyss/audio.js`、`src/secret-realm/core.js` 等旧代码仍引用已删除的 `tiyuan-01.mp3` / `battle.mp3` / `bgm-1..4` 路径，缺文件走既有静默/回退；若 lead 要求清理死引用，可在后续非热文件卡处理。
