# REPORT R-23 C1 · 大世界 / 后山手感

- 分支：`deliver/R23-C1`（工作分支；未 force、未推 `main` / `lingxu/integration`、未部署）
- 基线：`deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83`（下文简称 `fb2852f`）
- 日期：2026-12-21
- 卡范围：只做 C1（御剑飞行 / 落地・推门・进秘境转场 / 五技能前摇-命中-冷却 / 后山三界门 hub 实测）；未触碰 A/B/D/E/F 卡内容与数据数值口径。

## 0. 热文件标注（报告顶部）

**是，本卡碰了热文件。** 改动段落如下：

| 文件 | 改动段 | 改了什么 |
|---|---|---|
| `src/backhill/main.js` | `goYunjian/goHome`（L11788–11885）、portal 开/关（L12237、L12245–12360）、`tick()` 顶部（L13237）、debug API（L13766–13790） | 统一盖层转场（可跳过）；推门先落盖层再挂 iframe（兜底 1.2s、点击/Enter 跳过、归秘境 300ms）；盖层期间停重渲染；补 portal/transition 计时 API |
| `backhill.html` | `#yj-transition`（L186–194）、`#portal .p-veil`（L340–360）、按钮/提示（L1154、L1211） | 盖层 160ms 淡入缓动；推门盖层 420ms 展开、可点击跳过；`pv-sub` 文案 |
| `yunjian.html` | `#transition`（L141–143）、技能条（L79–93、L230–234）、启动失败兜底（L300–306） | 落地盖层 160ms 淡入；冷却条/就绪脉冲样式；启动失败给「回后山 / 回舆图」 |
| `src/yunjian/main.js` | 飞行常量 `FLIGHT`（L27–77）、`updateFly`（L749–840）、落地转场（L493–526、L597–604）、技能回调（L285–305）、debug API（L1123–1138） | 线性加速度 + 阻尼转向/爬升/贴地；落地 420ms 可跳过；暴露调参与输入 API |
| `src/yunjian/skills.js` | `SKILLS`（L19–27）、构造/触发/前摇（L41–123、L214–288）、命中/按钮冷却（L406–420、L647–688）、状态（L710–732） | 五技能逐技能前摇、聚气环、冷却中按下反馈、冷却条/就绪脉冲 |
| `sw.js` | `CACHE_VERSION` 与核心清单（L8、L19–36、L198） | 缓存版本 `lingxu-shell-v8`，把 `yunjian.html/js` 纳入核心缓存（离线回路用） |

> `src/main.js` / `src/scenes.js` 由 C2 改动，已在 `REPORT_R23-C2.md` 顶部标注。

## 1. 合并点（R22v2 参考分支）

R22v2 四条参考分支不在 `W8-INT2` 基线内，本卡先 fetch 再合入，两次 merge 点：

| 顺序 | 合入 | 分支 commit | 本分支落点 | 冲突与裁决 |
|---:|---|---|---|---|
| 1 | `deliver/R22v2-B2` + `deliver/R22v2-B3`（B3 含 B2） | `f219ede` / `b230708` | `3935d88d75d58c3edd7bcc514a5b37bf2ef022e7` | 无冲突；带入五角色 GLB、绑定与 backhill/abyss 接线 |
| 2 | `deliver/R22v2-B4`（内部已合 B5） | `1cd4bce`（含 B5 `e2e7985`） | `0e1954e57bf3f914ecac006e31e3e02add8e40b1` | **1 处冲突**：`src/backhill/main.js` `npcTick` 调试口。裁决：保留 B3 的 `updateNpcs + updateGateShadow` 动作推进与 `action` 字段，同时采用 B4 的 `renderFrame(true)` 渲染 |

其余与基线的重叠文件（`package.json`、`yujian.html` 顶部注释顺序）自动合并干净；未取 B6 的入口/废弃清理整分支，只在 C2 做最小入口接线。

## 2. C1.1 御剑飞行手感（改前 → 改后）

### 2.1 参数对照

| 项 | 改前 `fb2852f` | 改后 `deliver/R23-C1` |
|---|---|---|
| 巡航 / W 推 / 借风 | 28 / 44 / 66 m/s | 28 / 46 / 68 m/s |
| 收风 / 下限 / 上限 | 9 / 6 / 88 m/s | 8 / 5 / 86 m/s |
| 速度曲线 | 仅指数 `rate`：0.72（普通）/1.9（收风）/1.35（借风），无加速度上限 | **线性加速度上限**：W 推 12、借风 26、松手回落 7.5、巡航 9、收风 24、冲刺 150 m/s² |
| 转向（按键角速度） | 1.65 rad/s，yaw 跟随 rate 7.5 | 1.45 rad/s，yaw 跟随 rate 6.0；roll 上限 0.56、阻尼 4.8 |
| 俯仰跟随 / 爬升 | pitch 6.0；爬升 15 m/s（阻尼 4.5） | pitch 5.2；爬升 10.5 m/s（阻尼 3.4），不「一按就弹」 |
| 贴地 | floor damp 12，仅强制 pitch 回 0 | 离地 <5.2m 轻柔回平（rate 3.6）、侧倾归零；软垫上推 10、floor damp 9；CLEAR 2.4m |
| 冲刺 | 84 m/s / 0.4s / CD 1.2s | 82 m/s / 0.34s / CD 1.05s |

### 2.2 实测曲线（headless Chrome / SwiftShader，`yunjian.html?debug=1&auto=1&q=low`）

证据：[before/flight_before.json](../review/r23/C1/before/flight_before.json) · [after/flight_after.json](../review/r23/C1/after/flight_after.json)

| 场景 | 改前实测 | 改后实测 |
|---|---|---|
| W 推加速 28→目标 | 0.5s 32.9 / 1s 36.3 / 2s 40.3 / 3s 42.2（趋近 44 不到顶） | 0.5s 34.0 / 1s 40.0 / **1.5s 46.0 饱和**（线性 12 m/s²） |
| 松手回落（46→28） | 无独立参数（按 rate 0.72 指数） | 2.4s 回到 28（7.5 m/s² 线性，不急停） |
| S 收风（42.6→8） | 0.5s 21.7 / 1s 13.9 / 2s 9.8（初始约 63 m/s²） | 0.5s 30.7 / 1s 18.7 / **1.44s 8.0 饱和**（24 m/s²） |
| 持续按 A 2s 实际 yaw 速率 | 1.55 rad/s（2.7→5.793） | 1.34 rad/s（2.7→5.37） |
| Space 爬升 1s / 2s 高度增量 | +11.4m / +25.9m | **+7.1m / +16.9m**（上限 10.5 m/s） |
| 贴地（alt 3m、pitch −0.35） | agl 稳在 1.9–2.2m，pitch 稳在 −0.15 | agl 稳在 2.1–2.3m，pitch 被托回 −0.10（不砸地） |

操作手感结论：起速/收风都有可读的加速段与减速度段，满足「不一按满速、不松手急停」；转向略沉、爬升柔和，贴地有软垫与自动回平。

## 3. C1.2 落地 / 推门 / 进秘境转场

| 转场 | 时长与缓动 | 可跳过点 | 实测（SwiftShader） |
|---|---|---|---|
| 大世界落风 → 后山 | 盖层 `opacity .16s cubic-bezier(.2,.7,.3,1)`，420ms 后跳转 | 任意键（Enter/Space/R/Esc）或点击盖层 | 正常 430ms；`Escape@100ms` → 102ms；见 `transitions_timing.json` |
| 后山 → 大世界 | 盖层 160ms 淡入，380ms 后跳转 | 任意键/点击盖层 | 正常 575ms；`Enter@80ms` → 102ms |
| 后山 → 舆图 | 同上，归 · 灵墟 | 任意键/点击盖层 | 正常 407ms；`Escape@80ms` → 97ms |
| 推门（后山 hub → 秘境 iframe） | 盖层 `clip-path .42s cubic-bezier(.22,.61,.36,1)`；先落盖层 60ms 后再挂 iframe；iframe load 后 60ms 揭开；兜底 1.2s | 点击盖层 / Enter / Space / E 跳过；Esc 取消 | 打开同步返回 `open`（`openClsMs=0`）；跳过揭示 36–61ms；盖层挂起兜底 1.2s |
| 归秘境（关闭 iframe） | 立刻卸 iframe，300ms 后收 portal | 无等待黑屏（盖层保持题字） | 未开子页/跳过路径 321ms；正常加载守卫下 SwiftShader 下会受子页启动阻塞（`closeMs` 6.5s，见下注） |

**无 GPU 口径说明**：本机为 SwiftShader；`iframe` 子页（secret-realm）在同一渲染进程启动会阻塞主线程，因此「正常等 iframe 加载」路径实测 reveal ~4.0s、close 最长 6.5s；但视觉上从按门开始就是题字盖层（不是黑屏），且点击盖层/按键可 36–61ms 跳过。真机 GPU 时长未外推。证据：[after/transitions_timing.json](../review/r23/C1/after/transitions_timing.json)、[after/transition_after.json](../review/r23/C1/after/transition_after.json)。

## 4. C1.3 五技能：前摇 / 命中 / 冷却

证据：[after/skills_after.json](../review/r23/C1/after/skills_after.json) · [after/video_meta.json](../review/r23/C1/after/video_meta.json)

| 技能 | 前摇 windup | 生效/命中口径 | 命中实测（隐藏靶） | 冷却 | 冷却中再按反馈 |
|---|---:|---|---|---:|---|
| 九剑 | 100ms | 九剑扇形 74m/s，单剑命中半径 1.9 | firstActive 0.14s / firstHit 0.22s / 最多 2 处 | 2.2s | `九剑 · 冷却 1.8s` |
| 斩空诀 | 120ms | 46m 直线段，半径 4.5，突进 0.16s | firstActive 0.16s / firstHit 0.16s / 1 处 | 3.0s | `斩空诀 · 冷却 2.6s` |
| 七十二剑 | 180ms | 环绕 6s，每 0.24s 范围 11m | firstActive 0.22s / firstHit 0.50s / 1 处 | 10.0s | `七十二剑 · 冷却 9.6s` |
| 翻天印 | 140ms | 下坠 0.36s 后落印，范围 15.5m | firstActive 0.18s / firstHit 0.60s / 1 处 | 7.0s | `翻天印 · 冷却 6.6s` |
| 万剑归一 | 300ms | 首波 0.95s 后 4 波（16/24/32/40m） | firstActive 0.36s / firstHit 1.48s / 3 处 | 24.0s | `万剑归一 · 冷却 24s` |

- 前摇：起手聚气环在身前展开（`skills.js` `updateCharge`），指示灯 `.skill.casting` 高亮；到点才 `launch`。改前五技能都是 0 前摇瞬间出招。
- 命中反馈：命中文字 `技能 · 命中 N`、粒子爆点、镜头 `bump`、非重技能也补一次闪屏；五技能实测均打出命中。
- 冷却反馈：按钮数字 + 底部冷却条 `.cd-fill`（宽度随剩余比例）+ 就绪脉冲 `.skill.ready`；冷却中按下不再静默，走 `onBlocked` 提示。
- 录像：`docs/review/r23/C1/after/yunjian_r23c1_highlight_1920x1080.mp4`（30.07s，1920×1080，15fps，单段连续；0–4s 加速、4–8s 转向爬升、8–11s 贴地、11–30s 五技能依次出手命中；各技能命中静帧见 `after/shots/skill-*-hit-1920x1080.png`，390 截图见 `after/shots/flight-390x844.png`、`skill-seal-hit-390x844.png`）。

## 5. C1.4 后山三界门 hub 实测（SwiftShader 口径）

证据：[after/backhill_perf.json](../review/r23/C1/after/backhill_perf.json) · 截图：`after/backhill_hub_1920x1080_default.png`、`after/backhill_hub_1920x1080_q_low.png`、`after/backhill_hub_390x844_default.png`

| 视口/档位 | readyMs | firstFrameMs（页面自记） | 4s 行走 rAF 帧率 | 最差帧 | 渲染器 |
|---|---:|---:|---:|---:|---|
| 1920×1080 默认（高） | 1986 | 6625 | **0.12 fps**（2 帧/17.0s） | 17016ms | SwiftShader |
| 1920×1080 `?q=low`（低） | 19165* | 22010* | **0.48 fps**（2 帧/4.18s） | 4200ms | SwiftShader |
| 390×844 默认（中） | 5664 | 8452 | **0.47 fps**（3 帧/6.40s） | 3267ms | SwiftShader |

\* 无 GPU 环境 SwiftShader 着色器编译波动大（同一配置前一轮 readyMs 3.9s / firstFrame 6.6s），故同轮数据仅作本机如实记录；**不代表真机 GPU 帧率/首帧，不外推**。后山 hub 行走、推门、归秘境均在本轮跑通，页面无 `pageerror`。

## 6. 命令与门禁输出

完整日志：
- [C1/gates/node-check-validate.log](../review/r23/C1/gates/node-check-validate.log)
- [C1/gates/release-check.log](../review/r23/C1/gates/release-check.log)
- [C1/gates/test-all.log](../review/r23/C1/gates/test-all.log)

| 命令 | 结果 |
|---|---|
| `node --check`（`src/yunjian/main.js`、`src/yunjian/skills.js`、`src/backhill/main.js`、`src/main.js`、`src/scenes.js`、`src/bgm.js`、`sw.js`） | 全部 OK |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**（退出码 0，内容校验通过） |
| `node scripts/release-check.mjs` | **66 PASS / 0 FAIL**（全部通过） |
| `node scripts/test-*.mjs`（全部 32 个脚本） | **32/32 退出 0；PASS 2088 / FAIL 0**（含 `test-yunjian` 40/0、`test-save` 29/0、`test-sw-nav` 10/0、`test-title-page` 31/0、`test-entry-guides` 30/0） |
| 构建（本地验证，不发布） | `npm run build` / `node scripts/build-split.mjs` / `node scripts/build-yunjian.mjs` exit 0 |

## 7. 未做 / 边界

- 未加新教程型系统；未改既有内容数值口径；未删旧文件；未改存档 key。
- 未做真机 GPU 帧率/首帧复测（属 B5/E4；本卡只给 SwiftShader 实测并标注）。
- 推门 iframe 正常加载等待在 SwiftShader 下受同进程子页启动阻塞；已给即时盖层 + 跳过点，真机时长不外推。

## 8. 证据索引

- 报告：`docs/handoff/REPORT_R23-C1.md`
- 改前基线：`docs/review/r23/C1/before/`（`flight_before.json`、`skills_before.json`、`transition_before.json`）
- 改后数据：`docs/review/r23/C1/after/`（`flight_after.json`、`skills_after.json`、`transitions_timing.json`、`transition_after.json`、`backhill_perf.json`、`video_meta.json`）
- 录像/截图：`docs/review/r23/C1/after/yunjian_r23c1_highlight_1920x1080.mp4`、`after/shots/`、`after/backhill_hub_*.png`
- 复跑脚本：`docs/review/r23/C1/tools/`（`probe_yunjian.py`、`probe_after.py`、`probe_transitions.py`、`probe_backhill.py`、`capture_video.py`、`probe_390_shots.py`）
