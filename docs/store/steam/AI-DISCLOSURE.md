# 《灵墟》AI 生成内容披露（Steam 商店页口径）

> 口径源：`src/legal-config.js` → `LEGAL_CONFIG.thirdParty.aiDisclosure`（7 行，逐行一致，未改写）。
> 同时与 `docs/packaging/P-02-steam-page.md` Q7 / `P-04-assets-ai-legal.md` §2 语义一致。
> 披露只说明 AI 使用方式，**不等于素材授权已清**；Steamworks「预生成 AI」表单回执仍待用户提交（G-04 / R-19-03）。

## 中文（商店页填写口径）

本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。
文本：事件卡、人物对话与叙述文本由生成式 AI 辅助起草，再由开发者逐条改写、审校。
图像：场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像，经人工挑选与后期处理。
音频：背景音乐与部分环境音为 AI / 程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆。
视频：开场动画为 AI 生成视频，经剪辑与画幅处理。
3D：后山秘境五景的场景、贴图与音效由代码程序化生成（非 AI 模型输出）；后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。
以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。

## 与 `src/legal-config.js` 一致性核验

- 核验脚本：`deliver/R23-A3/validate_r23_a3_a4.py`
- 核验方式：用 Node 读取 `LEGAL_CONFIG.thirdParty.aiDisclosure` 7 行，与本文「中文（商店页填写口径）」段落逐行比对，必须 7/7 完全一致。
- 结果记录：`docs/review/r23/A4/validation.json` → `ai_disclosure.exact_match = true`。

## 备注

- 本作**运行时**不调用任何 AI 模型；无账号、无遥测、无内购、无广告、无联机。
- 旧 8 首 BGM 的商用授权仍待用户确认（`docs/packaging/A-21-rights-ledger.md` R-21 H4 标红章节）；在确认前不宣称「BGM 已清权 / 全部素材已获商用授权」。
- 标题背景 `keyart-title` 系列与 W7 新增 AI 美术仍在 `L-02` 标 `BLOCKED`，待用户提交 Steamworks AI 披露回执与平台条款确认。
