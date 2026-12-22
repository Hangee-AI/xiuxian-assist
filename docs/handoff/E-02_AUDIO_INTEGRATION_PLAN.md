# E-02 音频接入预案（未选前不动音频与代码）

> 日期：2026-12-22 · 状态：**等用户在 `/audio-audition/` 勾选并回填编号**。当前 72 条候选全部未接入；线上仍只有旧 8 首 BGM（剪映素材库，商用授权待确认）+ WebAudio 程序化合成音效。
> 台账：`THIRD_PARTY_LICENSES.txt` §11；候选清单：`docs/review/audio-audition/MANIFEST.md`（24 类 × 3 条 = 72 条）；试听页：`docs/review/audio-audition/index.html`。

## 1. 用户操作路径
1. 打开试听页，逐类试听并点选（或直接在下拉里选编号）。
2. 点「复制编号文本」或从 `<textarea id="codes">` 导出（形如 `14B 15A 16C`，已存入 `localStorage['lingxu.audio-audition.choices.v1']`）。
3. 把导出文本发给 lead；未勾选的类保持程序化音效，不强行补默认。

## 2. 接入预案（授权确认后执行）
- 白名单：仅把用户明确选中的编号从 `docs/review/audio-audition/audio/` 复制到 `public/audio/` 并新增映射 `src/audio-selected.js`；**R21_FORBIDDEN_AUDIO 清单文件一律不进发布树**。
- 映射页：`AUDIO_SELECTION = { classId: '14B', ... }`；`src/audio.js` 优先查选中映射，缺失回退 WebAudio 程序化合成；不删旧 8 首 BGM。
- 格式：保持试听源格式，不二次压缩；每个选中文件写 `docs/handoff/QA_R27_audio_*.md` 记录文件名、字节数、sha256、来源编号。
- 校验：`scripts/release-check.mjs` 增一条「selected ids ⊆ MANIFEST 且文件存在、无 forbidden 名」；`validate-content` 不受影响。
- 回滚：删 `src/audio-selected.js` 引用与 `public/audio/` 新增文件；旧 BGM 与程序化音效仍在。

## 3. 授权口径
- 旧 8 首 BGM 来源剪映素材库：商用授权待用户确认；确认前 `THIRD_PARTY_LICENSES.txt` 保持「授权待确认」，credits/README 同口径。
- 72 条候选：未选中不接入；选中后按其生成/来源授权写入台账；未授权不进入发布树。

## 4. 工作量与阻塞
- 选中后接入：0.5–1 人日（含 release-check 与试听 smoke）。
- **当前阻塞：等用户挑选编号 + 剪映 BGM 授权口径。**
