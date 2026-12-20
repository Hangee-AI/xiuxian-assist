# 《灵墟》制作名单与 AI 声明（1.0 正式版）

> 与游戏内「制作名单」面板（`src/main.js` openCredits）及「说明 → 制作名单」保持同步。
> 对外数字只采用 `docs/handoff/RULINGS_2026-12-19.md` R-19-01；AI 口径遵守 R-19-03。

## 一、制作分工

| 分工 | 内容 |
|---|---|
| 内容 | 755 张事件卡 · 约 38.6 万字（385,679）· 开篇 68（覆盖 97.1%）· 回响链 72 · 人物 44 · 单世 129 卡（纯读 77–80 / 含决策 95–98）· 重复率 0.04% · 280 世 12/12 结局、合并最高 11.43% |
| 程序 | 命簿 / 因果账本 / 三途（丹 · 符 · 阵）/ 渡劫三问 / 后山秘境五景 / 云游 · 御剑 / 风回原 / 剑狱（附录）/ 存档槽位与迁移 / 无障碍与触控 |
| 美术 | AI 辅助美术（AI 生成 + 人工筛选修整）：标题主视觉、场景、舆图、事件 CG、人物立绘、结局 CG 等 |
| 音频 | 主题曲《入墟》、场景配乐与全部音效均为项目程序化合成 / 处理；无真人配音、无声音克隆 |
| 测试 | 脚本回归（结局 / 命簿 / 首小时 / 图鉴 / 存档 / 内容校验等）、多视口实机走查、真人试玩 |

制作：灵墟项目组（Hangee-AI）。

## 二、AI 辅助美术声明

- **本作美术为 AI 辅助美术：AI 生成 + 人工筛选修整。** 场景全景、舆图、事件 CG、人物立绘、结局 CG 与部分道具贴图由生成式 AI 工具产出初稿，再由人工逐张筛选、裁切、修整与统一画风。
- **文本**：事件卡、人物对话与叙述文本为原创文本；生成式 AI 仅作辅助起草，由开发者逐条改写、审校。
- **运行时不调用任何 AI 模型**：全部内容在发售前生成完毕，游戏运行过程中不进行 AI 推理或联网生成。
- **音频**：主题曲、场景配乐与音效为项目程序化合成 / 处理，不使用真人配音，也不做真人声音克隆。
- 不使用「全手绘」「零 AI」等与事实不符的表述；完整披露口径以 `docs/packaging/P-04-assets-ai-legal.md` 与 W8-D2《Steamworks AI 披露表》为准。

## 三、程序化音效与音乐

- 主题曲《入墟》与场景配乐由项目脚本合成 / 处理，随包以 WebAudio / 音频文件播放。
- 界面、结算、渡劫、剑狱等音效为 WebAudio 现场合成（`src/audio.js` 等），不依赖外部素材文件。
- 无真人配音、无真人声音克隆；开场旁白为语音合成（TTS）或字幕回退。

## 四、字体与第三方许可

| 组件 / 素材 | 许可 | 用途与说明 | 本地许可文件 |
|---|---|---|---|
| Noto Serif SC（子集） | SIL Open Font License 1.1 | 界面与正文衬线字体；随包保留 OFL 声明 | [LICENSE-NotoSerifSC.txt](../../public/assets/fonts/LICENSE-NotoSerifSC.txt) |
| three.js 0.170.0 | MIT | 后山秘境与部分 3D 场景渲染 | [THIRD_PARTY_LICENSES.txt](../../THIRD_PARTY_LICENSES.txt) |
| pixelfx | MIT | 剑狱附录（dungeon.html）像素特效 | [vendor/pixelfx/LICENSE](../../vendor/pixelfx/LICENSE) |
| Vite 5.4 / esbuild 0.28 | MIT | 仅构建期使用，不进入运行包 | [THIRD_PARTY_LICENSES.txt](../../THIRD_PARTY_LICENSES.txt) |
| DreamShaper-8 / LCM LoRA | CreativeML OpenRAIL-M / OpenRAIL++-M | 仅用于生成图；本项目只交付生成图，不分发模型权重 | [asset-receipts/openrail](./asset-receipts/openrail/SOURCES.md) |
| CC0 素材（贴图 / 开箱音效等） | CC0 1.0 | 不强制署名，来源列出 | [assets/CREDITS.md](../../assets/CREDITS.md) |

- 随包第三方许可全文：[THIRD_PARTY_LICENSES.txt](../../THIRD_PARTY_LICENSES.txt)。
- 上游来源（仅列可访问的官方仓库）：[three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE)、[pixelfx](https://github.com/patch-gg/pixelfx)、[esbuild](https://github.com/evanw/esbuild/blob/main/LICENSE.md)。
- 游戏内「制作名单」面板仅使用站内按钮（第三方授权 / 用户协议 / 隐私政策面板），不依赖外链；无 404 链接。

## 五、致谢

谢谢每一个入墟的人。你替这个山门活过很多世，也把许多没走完的路留在了命簿里。

把这一世讲给朋友听，就是最好的谢礼。
