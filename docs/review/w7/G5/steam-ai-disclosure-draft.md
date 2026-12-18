# Steam AI 内容披露回执草稿（W7-G5，未提交，非回执）

> 状态：**草稿 / 未提交**。仓库内仍无 Steamworks 回执号、提交日期、截图或账号记录；G-04 仍为 BLOCKED，需用户/lead 用 Steamworks 合作方账号提交后回填 `docs/packaging/asset-receipts/steamworks-ai-receipt.*`。

## 1. 提交口径（与 P-02 §4-Q7 / P-04 §2 / `src/legal-config.js` `thirdParty.aiDisclosure` 同口径）

本作在开发中使用生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。文本为 AI 辅助起草后由开发者逐条改写、审校；场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像并经人工挑选与后期处理；背景音乐与部分环境音为 AI/程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆；开场动画为 AI 生成视频并经剪辑与画幅处理；后山秘境五景由代码程序化生成，后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。

## 2. W7 新增内容补充（需并入提交说明 / 核对）

- **预生成 AI 图像**：
  - W7-B1 主视觉 3 张 × 16:9/9:16 × JPG/WebP = 12 文件（`public/assets/art/w7/**`，3,263,982 B）；
  - W7-B2 高光事件插画 30 张 × JPG/WebP = 60 文件（`public/assets/cg/w7-e*.{jpg,webp}`，9,466,258 B）；
  - W7-B3 立绘 12 人 + 阿蘅 4 表情 = 16 文件（`public/assets/npc/w7/**`，2,677,888 B）。
  - 来源：平台 `GenerateImage` 文生图（2026-12-18/19）；**工具未返回模型名称/权重/版本/seed/商用条款**；原始输出右下角带「AI生成」标识，已按 B1/B2/B3 卡面无水印要求裁除。是否允许裁除标识、输出能否商用待 lead/法务按平台条款确认（G-08）。
- **非 AI / 程序化**：
  - W7-C1 主题曲 1 首、W7-C2 场景 BGM 4 首、W7-C3 关键音效 24 条：项目自研程序化合成（Python/numpy/FFmpeg 离线生成，固定种子；无外部采样/曲库/AI 音乐模型），`clearance=CLEAR`；
  - W7-B4 图标 404 文件：项目原创程序化矢量（SVG/PNG），`clearance=CLEAR`。
- **运行期**：仍不调用任何 AI 模型；无真人配音、无声音克隆。

## 3. 提交前必须确认（未完成）

- [ ] Steamworks 内容调查表单提交，保存回执号/日期/截图到 `docs/packaging/asset-receipts/steamworks-ai-receipt.*`；
- [ ] 勾选「预生成 AI 内容（Pre-generated）」，不勾「运行期实时生成」；
- [ ] 明确 W7-B1/B2/B3 的 88 个 BLOCKED 资产是否保留、替换或补平台条款；
- [ ] G-08：lead/法务签收 OpenRAIL 使用限制与 AI 披露文本（含去「AI生成」标识风险）；
- [ ] 回填 `docs/packaging/asset-receipts/steam-ai-disclosure-status.md` 状态为 PASS，并同步 `L-02-rights-ledger.json` 的 `w6_15.steam_ai_disclosure` / `blockers_w6_15`。
