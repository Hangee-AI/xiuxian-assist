# REPORT_P-06 · 视听清单：BGM / 音效 / 旁白 / 字幕（一致性与授权）

> 2026-12-15 · P 轨前半（P-06～P-09）第 1 张 · 报告人：包装助手
> 工作分支：`work/20261215`（本地留档，不 push）· 快照：公开镜像 `main` · 交付：`out/P-06/`

## 给用户的三行话

- 交了：`docs/packaging/P-06-audio-voice.md`（音频/旁白/字幕现状盘点 + 缺口 P0/P1/P2 + 授权台账 + 入库与验收规范），镜像在 `out/P-06/docs/packaging/`。
- 自检：`check.mjs` → PASS（路径缺失 0、表格列数一致、禁用词 0）；`node --check` 4 个音频相关文件 OK；`sim-events 40` 正常（见下方原始输出）。
- 想请 lead 定：曲库是补授权还是换曲、旁白文件命名（`-full` 还是分句）、`battle.mp3` 接 `setMode` 还是改文案、标题页要不要声音（共 7 条，见 §5）。

---

## 1. 这张卡做了什么

只读盘点，不改代码、不碰素材。结论按「上架阻断 / 本轮修 / 打磨」三档给出，每一条都能指到 `file:line`。

**四条最要紧的发现**：

1. **曲库 8 个文件，7 个能被听到**：`src/bgm.js:359` 的 `setMode('battle')` 在 `src/` 内零调用，`battle.mp3` 是死文件；而 `src/scenes.js:6811` 的设置说明写着「斗法换战斗曲」。文案与实现不符。
2. **旁白文件名对不上**：代码找 `intro-a-full.mp3` / `intro-b-full.mp3`（`src/pano.js:1879`、`1891`）；仓库里的 `scripts/make-narration.py` 只生成 `intro-a-1..3.mp3` / `intro-b-1..3.mp3`。除非完整工作区手工补过 `-full`，线上实际走系统语音。标题页开场 CG 更是 `muted` 且无 `playVoice`（`index.html:44`）。
3. **授权是 P0**：7 首曲库由 `scripts/make-bgm-library.py` 从本机「剪映」导出件转码，商用许可无凭证（`GAME_RELEASE_OPTIMIZATION.md` §3.9 也自述台账未做）；旁白用 edge-tts 云健音色。合成音效与环境声是自有代码，零风险。
4. **字幕质量本身没问题，问题在维护**：6 句文案在 `src/main.js:474` 与 `src/pano.js:1675` 各存一份，样式在 `src/style.css:115` 与 `panorama.html:189` 各存一份；`scenes.html:1813` 甚至留了「改一处要两边对照」的注释。另外全景页字幕缺 `aria-live`。

**产物结构**：摘要 → 架构 → 曲库 → 音效 → 旁白 → 字幕 → 入口矩阵 → 缺口（P0/P1/P2）→ 授权台账 → 可执行规范 → 10 项验收清单 → 待 lead 定 → 证据索引。

---

## 2. 自检原始输出（逐字粘贴，不许改）

```text
# SELFTEST P-06 · 2026-12-15 13:43:21 CST

$ node out/P-06/check.mjs docs/packaging/P-06-audio-voice.md
=== INFO ===
文档 docs/packaging/P-06-audio-voice.md：12404 chars / 295 lines / 29 headings / 100 table rows
素材/产物不在快照，跳过: assets/music/battle.mp3
素材/产物不在快照，跳过: assets/music/tiyuan-01.mp3
素材/产物不在快照，跳过: assets/voice/intro-a-full.mp3
素材/产物不在快照，跳过: assets/voice/intro-amb.mp3
构建产物入口（快照无此文件，由构建生成）: jindeng.html
构建产物入口（快照无此文件，由构建生成）: petal3d.html
文件名（非路径，跳过 31 个）: GAME_RELEASE_OPTIMIZATION.md, NotoSerifSC-subset.woff2, abyss.html, audio.js, backhill.html, battle.mp3, bgm-1.mp3, bgm-2.mp3, bgm-3.mp3, bgm-4.mp3, bgm-5.mp3, bgm-6.mp3, bgm-battle.mp3, bgm-ending.mp3, bgm.js, dungeon.html, ending.mp3, index.html, intro-a-1..3.mp3, intro-b-1..3.mp3, intro-b-full.mp3, make-bgm-library.py, make-narration.py, pano.js, panorama.html, scenes.html, scenes.js, secret-realm.html, walk.html, 战斗.mp3, 结束语.mp3
路径引用：检查 19 个，缺失 0 个
表格：列数一致
禁用词：0 处（应只出现在「禁忌/不写」语境）
口径词「多语言」L144: | 译文 | 无 | 不做多语言，不在本轮 |
口径词「全语音」L128: - 事件卡、人物台词、渡劫三问、结局：**全部没有配音**，也没有字幕（文本本身就是内容）。这不是缺陷，不要承诺「全语音」。
口径词：2 处（人工确认均在负面/禁令语境）
life.js: MINDS=57 LEDGER_OPENERS=8 EVENTS=282
data_people.js: PEOPLE=28
data_fate.js: ENDINGS=5 (同行/欠着/各走各的/反目/死别)
bgm.js: TRACKS=6 BATTLE=true ENDING=true
audio.js: SOUND=28 (open,click,good,bad,fog,thunder,page,archive,thread,seal,coin,wound,ascend,omen,bell,warn,swing,hit,slash,charge,charm,down,hurt,heart,dodge,perfect,break,block)
audio.js: combatSfx=9 (thud,roar,slash,crit,heal,talisman,defeat,victory,flee)
bgm.setMode 调用点（src/ 内，排除 bgm.js）：0 
make-narration.py 输出名含 "-1"：true；含 "-full"：false
pano.js 期望 "-full"：true
=== RESULT === PASS | warn 0
exit=0

$ node --check src/bgm.js src/audio.js src/pano.js src/main.js
node --check: 4 files OK (cards changed docs only; JS untouched)

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 62，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

说明：
- 数字（57/8/282/28/5/28/9）由 `src/life.js`、`src/data_people.js`、`src/data_fate.js`、`src/bgm.js`、`src/audio.js` 实际导入/解析得到，不是抄文档。
- `bgm.setMode` 检查只匹配 `setMode('battle'|'peace')`，避免误算打包产物里 three.js 的同名方法。
- 按卡禁止，未跑 `vite`/`build-*`/`release-check`/`publish.sh`；素材不在快照，文件存在性与真实响度标「待核」。

---

## 3. 改动文件清单

| 文件 | 类型 | 说明 |
|---|---|---|
| `docs/packaging/P-06-audio-voice.md` | 新增 | 本卡交付正文（295 行） |
| `out/P-06/docs/packaging/P-06-audio-voice.md` | 新增 | 镜像（与仓库内文件一致） |
| `out/P-06/REPORT_P-06.md` | 新增 | 本报告 |
| `out/P-06/SELFTEST.txt` | 新增 | 自检原始输出 |
| `out/P-06/check.mjs` | 新增 | 文档自检脚本（只读，可复跑） |

未改：`src/**`、`index.html`、`scenes.html`、`panorama.html`、`scripts/**`、`package.json`；未碰 token/keystore/素材。

---

## 4. 与既有内容的对照

- 读了 `GAME_RELEASE_OPTIMIZATION.md` §3.9（音频总线已做、TTS 商用权与 BGM 台账未做）、`docs/release-grade-deep-dive.md` §7.3（授权台账要求）、`docs/34-asset-inventory.md`（无音频条目）。
- 与 `README.md` 已知限制一致：无账号、无服务器；本文没有把「在线试玩」写成「已发售」。
- 与 P-04（资产/授权）分工：本文只做音频与字幕，授权结论并入 P-04 总台账，不重复美术/3D 部分。
- 没有改 `docs/handoff/` 下任何文件；没有动冻结线（剑狱/烬灯只标「未审」）。

---

## 5. 待 lead 定

1. 6 首日常曲 + 斗法 + 结束语：补授权凭证，还是换正版曲库？（影响 P-09 上线门槛）
2. 旁白命名：整段 `-full`，还是保留分句、代码改成分句播放？音色继续用云健吗？
3. `battle.mp3`：K-12 接 `setMode`，还是先改设置文案？
4. 标题页静默开场是有意还是遗漏？
5. 旁白是否要独立音量档（K-12），还是并入音效档并写清？
6. 心渊 `assets/music` 是否并入主曲库（会动冻结线，需 lead 拍板）。
7. 字幕字距 0.3em 是否保留（美术/可读性取舍）。

## 6. 未做的事 / 风险

- 未听测：素材不在快照，所有「听感风险」（尾淡出与交叉淡入叠加）只是代码推演，需实机耳机确认。
- 未审剑狱/烬灯音频：两者是打包产物且在冻结线。
- `intro-a-full.mp3` 是否真实存在于完整工作区**未验证**；若存在，P0-3 降为「命名不统一」，若不存在则按「线上无文件配音」处理。
- 授权结论基于仓库脚本与文档自述，不代表最终法务意见；凭证需 lead/P-04 收齐。
