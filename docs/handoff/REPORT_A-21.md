# REPORT_A-21 · 授权 / 合规 / 资产台账

> 任务：W4 A-21「授权 / 合规 / 资产台账」
> 分支：`deliver/A-21`
> 基线：`main` @ `432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`（2026-12-16 fetch/reset）
> 交付提交：本分支 HEAD（`git log -1 deliver/A-21`）
> 性质：只读审计，**未改任何源码 / 素材 / 构建产物**；只新增两份文档：
> - `docs/packaging/A-21-rights-ledger.md`
> - `docs/handoff/REPORT_A-21.md`

---

## 1. 结论

- **代码引用层可以 100% 建账**：字体 17 个 family、音频 19 个文件 + 4 项非文件发声、AI 2D 151 张 + 3D 45 个 GLB 路径 + 视频 2 段、代码 9 个直接依赖 + 92 个 lock 条目（含根） + 1 个 vendored 包。
- **文件层无法验证**：仓库快照没有 `public/`、`assets/`、`dist/`，没有任何 `.woff2` / `.mp3` / `.glb` / 立绘 / CG / 视频文件；`git ls-files` 的 106 个二进制全部是 `docs/` 截图与交接产物。`README.md:84` 也明确写了「仓库不含美术/音频素材」。
- **未确认 33 项**：音频 19、AI 图 / 资产 10、代码与素材 4、字体 0（字体许可类型已知，仅缺 OFL 文本 / 字体文件，记「部分确认」）。
- **高风险 Top 3**：
  1. **BGM / 心渊曲授权**：8 首主曲库 + 2 首心渊曲来源与商用授权未确认；`bgm-6` 连 `make-bgm-library.py` 的 `JOBS` 映射都没有。
  2. **AI 图 / 视频去水印 + 无生成记录**：pano 22 张用 OpenCV inpaint 擦「豆包AI生成」，开场视频 2 段裁切 / 逐帧遮水印；无账号、日期、原图、平台条款快照。
  3. **3D GLB 来源凭证**：45 个唯一 GLB 路径；20 个 `textured (n).glb` 仅记「从 Downloads 下的一批」，9 个心渊 GLB 无生成脚本 / 文档。

## 2. 四类数量

| 类别 | 数量 | 未确认 | 备注 |
|---|---:|---:|---|
| 字体 | 17 个 family | 0 | 1 个随包自托管（Noto Serif SC 子集，OFL）；15 个系统 / 本机回退；1 组 CSS 通用族 |
| 音频 | 19 个文件 + 4 项非文件发声 | 19 | 19 个文件全部「未试听」；18 个文件许可未确认 + 1 项视频内音轨未确认 |
| AI 生成图 / 资产 | 151 张 2D + 45 个 GLB 路径 + 2 段视频 | 10 组 | 45 个 GLB 路径有重叠，不重复相加；另有 66 项实机截图 / 106 个 docs 二进制作非 AI 对照 |
| 代码与素材 | 9 直接依赖 + 92 lock 条目（含根） + 1 vendored + Python 工具链 | 4 组 | 第三方声明 / 项目 LICENSE 缺失；图标无第三方库；未发现直接使用的非遗素材 |

## 3. 关键发现

1. **`bgm-6` 来源缺失**：`src/bgm.js:17` 引用 `bgm-1..6`，`scripts/make-bgm-library.py` 的 `JOBS` 只有 5 首日常 + battle + ending，没有第 6 首。
2. **旁白命名不一致**：`src/pano.js:1879,1891` 找 `intro-a-full.mp3` / `intro-b-full.mp3`；`scripts/make-narration.py` 产出 `intro-a-1..3.mp3` / `intro-b-1..3.mp3`。线上大概率走系统语音，不能对外称「有配音」。
3. **NPC 数量口径不一致**：P-04 记 33 张立绘；HEAD `src/npc_pool.js` 登记 85 个文件名 / 88 个岗位。85 是代码上限，不等于 85 个已存在文件。
4. **`@manycore` 许可口径可更新**：`package-lock.json` 对 5 个 `@manycore` 包均标 MIT；P-04 仍写「未确认」。但仓库无条款文本，随包仍需附 MIT 声明。
5. **`electron` / `electron-builder` 没进 lock**：`package.json:43-44` 声明了，`package-lock.json` 无对应包；桌面版依赖清单不完整。
6. **字体 OFL 凭证缺失**：`src/fonts.js` 与 README 指向 `assets/fonts/LICENSE-NotoSerifSC.txt`，但仓库无 `assets/`；发行包必须补字体 + OFL 全文。
7. **项目自身无 LICENSE / EULA**：根目录只有 `scripts/.vendor/blake3/LICENSE`；`THIRD_PARTY_LICENSES.txt` 也不存在。
8. **P-06 部分行号过期**：例如 `setMode` 在 HEAD 是 `src/bgm.js:544`，P-06 写 359；设置文案在 `src/scenes.js:7449-7450`。本文以 HEAD 为准。

## 4. 与 P-01 / P-02 / P-04 / P-06 的关系

- P-04 仍是 AI 披露与总台账的上游口径；本文不另写一套 AI 披露文案，只指出需要修正的事实（见台账 §8）。
- P-02 的 AI 披露措辞与 P-04 §2 一致；本次审计未发现「运行期调用 AI」的证据，因此「运行时不调用任何 AI 模型」可以保留。
- P-06 的音频授权台账与本文 §2 同口径；本文新增了 `bgm-6` 缺失、`-full` 命名不一致、心渊两首来源未注明三项。
- P-01 的「单世时长」「事件卡 282」等数字不在本卡范围，未复核。

## 5. 上线前必须补齐（摘要，详见台账 §6）

| 顺序 | 优先级 | 事项 |
|---:|---|---|
| 1 | P0 | 8 首主曲库 + 2 首心渊曲逐首补授权 / 替换；`bgm-6` 单独查明 |
| 2 | P0 | AI 图 / 视频去水印合规；补生成记录；保留原始带水印母版 |
| 3 | P0 | 45 个 GLB 逐件补凭证；20 个 `textured (n).glb` + 9 个心渊 GLB 优先 |
| 4 | P0 | 旁白 TTS 服务 / 音色条款；统一 `-full` 或分句；逐句试听 |
| 5 | P0 | 建 `asset-receipts/` + `ASSET_MANIFEST`（路径 / 大小 / sha256 / 来源 / 许可 / 试听） |
| 6 | P0 | `THIRD_PARTY_LICENSES.txt`：three MIT、@manycore MIT、Electron MIT / Chromium BSD、Noto OFL |
| 7 | P0 | Steam 内容调查填「预生成 AI」；商店页 AI 披露与 P-02 / P-04 对齐 |
| 8 | P1 | 字体 + OFL 全文随包；仓库补许可文本 |
| 9 | P1 | 项目 LICENSE / EULA / 隐私政策 |
| 10 | P1 | 19 个音频文件逐个试听并记录 |
| 11 | P2 | 非遗 / 扫描件 / 图标来源记录（当前未发现直接使用非遗素材） |

## 6. 不能对外宣称「已授权」的项

- 全部素材已获商用授权
- BGM 已清理版权 / 可商用
- AI 图片 / 视频版权已清
- 3D 资产均为原创 / 已授权
- 旁白由真人配音
- 字体已合规随包
- `@manycore` SDK 可自由再分发
- 已通过 Steam AI 审核 / 已完成披露
- 游戏代码开源 / 可自由使用
- 已使用非遗素材并获授权

## 7. 未做 / 限制

- 未运行 `build-*`、`vite`、`release-check`、`publish.sh`，未部署、未 push 到 `main`。
- 未试听任何音频（文件不在仓库）；未打开游戏实机；未做法务结论。
- 未修改 `src/`、`scenes.html`、`index.html`、`package.json`、`package-lock.json`、`README.md`、`docs/packaging/P-0*.md`。
- 市场 / 定价数字不在本卡范围；本文没有引用市场数字。
- 外部资料只用了 Steamworks 官方内容调查页（AI 披露要求）；未使用不可点来源。

## 8. 待 lead 定

1. BGM 补授权还是替换（预算 / 时间）。
2. 去水印的法律判断（本文只列风险）。
3. `walk.html` / `viewer.html` / `model.html` 是否进发行包（建议不进）。
4. TTS 继续 edge-tts 云健，还是换 Azure 正式订阅 / 真人；`-full` 还是分句。
5. 项目自身 LICENSE / EULA 选择（闭源专有 / 源码可见禁再分发 / 开源）。
6. AI 披露尺度（「AI 辅助」还是「部分内容由 AI 生成」）。
7. 客服邮箱 / 生效日期。
8. 是否在外宣使用「非遗」；若使用，先补来源 / 授权 / 传承人署名。

## 9. 复现 / 交付

```bash
git clone https://github.com/Hangee-AI/xiuxian-assist.git
cd xiuxian-assist
git fetch origin && git reset --hard origin/main   # 432bc85
# 阅读：
#   docs/packaging/A-21-rights-ledger.md
#   docs/handoff/REPORT_A-21.md
```

- 交付分支：`deliver/A-21`
- 基线 SHA：`432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`
- 交付 commit：本分支 HEAD（见最终回执）
- 若远端不可推：bundle 放在 `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/A-21/`，ref 为 `refs/heads/deliver/A-21`；绝对路径 / 大小 / sha256 见最终回执。

---

*A-21 完 · 2026-12-16 · 只读审计，未改源码。*
