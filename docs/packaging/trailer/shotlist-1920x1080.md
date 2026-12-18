# W7-F1 逐镜时间码表 · H（1920x1080）

成片 60.0s / 30fps；时间码为成片绝对时间（mm:ss.ff）。`实机 v0.4.0` 指线上 https://xiuxian1-a10.pages.dev/（2026-12-19 核验版本横幅 v0.4.0）。

| 镜头 | 入点 | 出点 | 时长(s) | 画面来源 | 来源版本/分支 | 素材/片段 | 摆拍/状态注入 | 上采样说明 | 片内角标 | 字幕·中 | 字幕·英 | 音频 |
|---|---|---|---:|---|---|---|---|---|---|---|---|---|
| S01 | 00:00.00 | 00:03.20 | 3.2 | B1 主视觉 keyart-title-16x9 | deliver/W7-B1 | keyart-title-16x9.jpg | 无（静态主视觉 Ken Burns + 标题版式烧录） | —（原生 1920×1080） | W7-B1 主视觉 | 你只有一辈子。 | You only get one life. | C1 theme-title-01（0–3.2s，淡入） |
| S02 | 00:03.20 | 00:07.80 | 4.6 | 实机 v0.4.0 斗法（渡劫试炼·劫云） | live v0.4.0 | H_duel.webm 片段 6.8–11.4s（1920×1080 原生） | 存档注入：lingxu.save.v1（18岁/剑修/跳过引导）；脚本调用 window.__scene.cardDuel(...) 并自动点攻击×2（摆拍） | 无（1920×1080 原生录制） | 实机 v0.4.0 · 存档布景 | 出手，就要认账。 | Strike — and own what follows. | C1 theme-title-01 + C3 sfx-sword-ring @3.20s |
| S03 | 00:07.80 | 00:12.00 | 4.2 | 实机 v0.4.0 事件卡「炉边那碗药」 | live v0.4.0 | H_event.webm 片段 8.8–13.0s（1920×1080 原生） | 存档注入：lingxu.save.v1（18岁/剑修）；脚本调用 window.__scene.card({id:"lg_med_open"}) 并自动点选项 0（摆拍） | 无（1920×1080 原生录制） | 实机 v0.4.0 · 存档布景 | 每个选择，都标着价。 | Every choice has a price. | C1 theme-title-01 + C3 sfx-card-flip @7.80s |
| S04 | 00:12.00 | 00:15.80 | 3.8 | 实机 v0.4.0 因果账（命簿） | live v0.4.0 | H_ledger.webm 片段 7.8–11.6s（1920×1080 原生） | 存档注入：template_ledger（lingxu.save.v1）+ window.__scene.open("ledger")（面板展开） | 无（1920×1080 原生录制） | 实机 v0.4.0 · 存档布景 | 欠下的，都会记进命簿。 | Every debt is written in the ledger. | C1 theme-title-01 + C3 sfx-paper-page @12.02s / sfx-seal-stamp @13.55s |
| S05 | 00:15.80 | 00:19.80 | 4.0 | 实机 v0.4.0 破境（练气→筑基） | live v0.4.0 | H_break.webm 片段 5.0–9.0s（1920×1080 原生） | 存档注入：18岁/剑修/merit=100 + window.__scene.open("breakthrough",{_raw:1})；脚本设 Math.random=0 并点「稳破」（摆拍） | 无（1920×1080 原生录制） | 实机 v0.4.0 · 存档布景 | 道行到了，就该破境。 | When your path is full, you break through. | C1 theme 尾声 + C2 bgm-main-01 淡入（27.5s 起） + C3 sfx-yj-break @17.22s |
| S06 | 00:19.80 | 00:23.40 | 3.6 | 实机 v0.4.0 渡劫台三问 | live v0.4.0 | H_trib.webm 片段 5.0–8.6s（1920×1080 原生） | 存档注入：tribulation 模板；window.__scene.open("tribulation",{_raw:1}) + 脚本点选项 0 三次（摆拍） | 无（1920×1080 原生录制） | 实机 v0.4.0 · 存档布景 | 上台那天，雷问你三句。 | On the platform, thunder asks three questions. | C2 bgm-main-01 + C3 sfx-thunder @20.05s / @21.75s |
| S07 | 00:23.40 | 00:26.60 | 3.2 | 实机 v0.4.0 云游·御剑 3D | live v0.4.0 | H_yujian.webm 片段 20.0–23.2s（源 960×540） | 存档注入：18岁/剑修基础存档进入 yujian.html；按 1 键操作（摆拍） | 无 GPU 低分辨率上采样：960×540 → 1920×1080（Lanczos 2.0×） | 实机 v0.4.0 · 3D 960×540→1920×1080 上采样 | 山门外，还有云海。 | Beyond the gate lies a sea of clouds. | C2 bgm-main-01 + C3 sfx-yj-slash @24.10s |
| S08 | 00:26.60 | 00:30.00 | 3.4 | 实机 v0.4.0 后山·山坳 3D | live v0.4.0 | H_shijing.webm 片段 20.0–23.4s（源 960×540） | 存档注入：18岁/剑修基础存档进入 shijing.html（场景加载后静止镜头） | 无 GPU 低分辨率上采样：960×540 → 1920×1080（Lanczos 2.0×） | 实机 v0.4.0 · 3D 960×540→1920×1080 上采样 | 后山五景，灯火未熄。 | Five scenes behind the mountain; the lamps still burn. | C2 bgm-main-01 + C3 sfx-yj-pickup @27.10s |
| S09 | 00:30.00 | 00:34.60 | 4.6 | B2 插画 w7-e18 忘川放灯 + B3 立绘 aheng-xiao | deliver/W7-B2 + deliver/W7-B3 | w7-e18.jpg（1280×720）+ aheng-xiao.png（768×1024） | 无（后期合成：插画铺底 + 立绘叠加 + 渐变） | 插画 1280×720 → 1920×1080 放大（Lanczos 1.5×）；立绘缩小至 930px 高 | W7-B2 插画 · W7-B3 立绘 | 有人记得你说过什么。 | Someone remembers what you said. | C2 bgm-main-01 + C3 sfx-echo @30.15s |
| S10 | 00:34.60 | 00:39.20 | 4.6 | B2 插画 w7-e22 同门护法 + B3 立绘 shen | deliver/W7-B2 + deliver/W7-B3 | w7-e22.jpg（1280×720）+ shen.png（768×1024） | 无（后期合成） | 插画 1280×720 → 1920×1080 放大（Lanczos 1.5×）；立绘缩小至 930px 高 | W7-B2 插画 · W7-B3 立绘 | 也有人，只欠你一句交代。 | And someone still owes you an answer. | C2 bgm-main-01 + C3 sfx-sword-ring @34.90s |
| S11 | 00:39.20 | 00:43.80 | 4.6 | B2 插画 w7-e21 心魔镜 + B3 立绘 jiangyi | deliver/W7-B2 + deliver/W7-B3 | w7-e21.jpg（1280×720）+ jiangyi.png（768×1024） | 无（后期合成） | 插画 1280×720 → 1920×1080 放大（Lanczos 1.5×）；立绘缩小至 880px 高 | W7-B2 插画 · W7-B3 立绘 | 最难过的关，是你自己。 | The hardest trial is yourself. | C2 bgm-main-01 + C3 sfx-thunder @39.40s |
| S12 | 00:43.80 | 00:50.00 | 6.2 | B2 高光插画蒙太奇：w7-e19 / w7-e20 / w7-e12 / w7-e30（各 1.55s） | deliver/W7-B2 | e19/e20/e12/e30.jpg（1280×720） | 无（后期蒙太奇，每张 1.55s 硬切） | 插画 1280×720 → 1920×1080 放大（Lanczos 1.5×） | W7-B2 高光插画 | 一世一世，活成自己的样子。 | Life after life, you become who you are. | C2 bgm-tribulation-01（43.5s 起） + C3 sfx-sword-ring @43.85s / sfx-thunder @45.15s / sfx-yj-slash @46.85s / sfx-yj-break @48.55s |
| S13 | 00:50.00 | 00:54.40 | 4.4 | 实机 v0.4.0 结局页「大限·雷」 | live v0.4.0 | H_death.webm 片段 7.0–11.4s（1920×1080 原生；源片段 4.167s，末帧补 0.233s） | 存档注入：death_save（寿元耗尽模板）+ window.__scene.death() 触发结局（摆拍）；只展示一个结局页，不列 12 结局 | 无（1920×1080 原生录制） | 实机 v0.4.0 · 结局 · 存档布景 | 这一世，停在这里。 | This life ends here. | C2 bgm-tribulation-01 尾声 + C1 theme 尾段（52s 起淡入） + C3 sfx-thunder @50.10s / sfx-ending-bell @54.35s |
| S14 | 00:54.40 | 00:57.60 | 3.2 | B2 插画 w7-e27 山巅望云 + 标语版式 | deliver/W7-B2 | w7-e27.jpg（1280×720） | 无（后期压暗 + 双语标语烧录） | 插画 1280×720 → 1920×1080 放大（Lanczos 1.5×） | W7-B2 插画 | 你只有一辈子。/ 每一笔，都算数。 | One life. Every choice counts. | C1 theme 尾段（52–60s） + C3 sfx-ending-bell @57.55s |
| S15 | 00:57.60 | 01:00.00 | 2.4 | B1 主视觉 keyart-title-16x9 压暗 + 片尾标题卡 | deliver/W7-B1 | keyart-title-16x9.jpg（1920×1080） | 无（静态主视觉压暗 + 标题/信息烧录） | —（原生 1920×1080） | W7-B1 主视觉 | 灵墟 LINGXU / 一世的账本·修仙人生叙事 RPG / 简体中文·单人·离线·12+ / 网页试玩现已开放·v0.4.0 | Lingxu / 12+ / Web demo v0.4.0 | C1 theme 尾段收尾，58.5–60.0s 淡出 |

## 说明

- 对白/旁白字幕（S02–S13）为 MP4 内嵌两条 `mov_text` 软字幕轨（默认 `zho`，可选 `eng`）+ 外置 SRT；开场钩子（S01）与结尾标语（S14）为双语烧录版式；片尾信息（S15）为中文烧录并含 LINGXU 标题。
- 所有实机镜头均使用 localStorage 存档模板与 `window.__scene` 脚本调用获得状态，属于状态注入/摆拍，已在表中逐镜注明；录制时无控制台报错（见 review/w7/F1/recording_log.json）。
- 线上核验日期 2026-12-19，页面显示 `v0.4.0`；未使用 1.0-rc 画面。
- 竖版实机均以 630×1120 移动版式录制后 1.714× 上采样至 1080×1920；横版 3D 场景为 960×540 上采样至 1920×1080（无 GPU 环境），已在片中左上角标与表中注明。
- 成片只展示一个结局页（大限·雷），未列出或剧透其余 11 个结局。
