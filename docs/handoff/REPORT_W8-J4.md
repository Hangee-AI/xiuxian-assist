结论：部分 PASS（五技能、落地 CG、390 触控全流程、录屏与全部门禁通过；性能项因本机无硬件 GPU 标 BLOCKED，SwiftShader 下墙钟首帧 9.5–20.2s，页内 FCP / 场景 ready / 首帧计时与同机相对数据见 §4，不实报）

# REPORT W8-J4 · 风回原五技能 + 落地 CG

> 日期：2026-12-19 · 卡：R-21 W8-J4（风回原 3D 加法）
> 基线：`deliver/W8-J3` tip `ce5803f`（基于 `origin/deliver/W8-J2` `4d7d261`）
> 分支：`deliver/W8-J4`（叠在 J3 tip 上）；实现 commit 见分支 tip
> 未 force、未推 main / `lingxu/integration`、未改版本号。

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| `src/petal3d/skills.js`（新增） | 五技能，全部程序几何（不引外部资源）：**九剑**（Z，9 口飞剑扇形齐射，2.2s 冷却）、**斩空诀**（X，46m 直线斩击 + 0.16s 突进，3.0s 冷却）、**七十二剑**（V，72 口剑环绕 6s，每 0.24s 范围判定，10s 冷却）、**翻天印**（B，前方 22m 范围镇压/击飞，7s 冷却）、**万剑归一**（N，72 口剑雨从四方天幕收束 + 4 波范围命中 + 光柱/冲击环，24s 冷却）。统一走 `destruction.hitSphere/hitSegment`；每技能独立冷却、按钮冷却态与命中反馈 |
| `src/petal3d/main.js` | 接入 `Skills` 与命中反馈（HUD 胶囊提示、屏幕闪、镜头顿挫、粒子爆散、`playSkill/playThud/playChime`）；新增 `Z/X/V/B/N` 按键与 5 个触屏按钮；新增 3.6s 落地 CG（`playLandingCG/updateCG/finishLandingCG`）：落风结算点「归 · 山门」→ 3.6s 自机位过场飞向山门云阶 → 跳转 `panorama.html?pano=gate&nointro=1`（山门全景，再由「叩门入宗」接回主流程），可点「跳过」/Esc/Space/Enter 跳过；`?auto=1` 或 `?cg=auto` 落风后自动接 CG；暂停页补「落风结算」按钮方便 390 触控闭环；首帧计时 `__petalReadyAt/__petalFirstFrameAt`（仅调试指标） |
| `src/petal3d/audio.js` | 新增 `playSkill(kind)`：九剑连珠 / 斩空长啸 / 剑阵和鸣 / 翻天印沉钟 / 万剑归一升阶 |
| `petal3d.html` | 五技能按钮条（桌面底部居中；390 竖屏 5×48px 一排 + 见闻/炮/机位/停/借风/收风均 ≥44px，实测无重叠）；`#skill-feedback`、`#skill-flash`；`#cg` 过场层（上下遮幅、标题「风回原 · 归」、`跳过` 83×48）；暂停页「落风结算」；`归 · 山门`；触控遮罩 `#hud > .touch-pad { pointer-events:none }` 修复按钮可点；脚本改为先出启动页再延迟 30ms 动态 import 3D 包（FCP 不被首帧建场阻塞） |
| `docs/review/r21/J4/` | 1920×1080 与 390×844 各一套（五技能各 1 张 + 落地 CG 3 关键帧）、30.0s 录屏、触控/过场流程 JSON、性能 JSON、门禁日志 |
| `scripts/build-petal3d.mjs` | 未改：五技能/CG 自动进同一条构建链；无运行时下载、无新增外部资源 |

产物：`✓ dist/petal3d.html + dist/petal3d.js (1623 KB)`（J2 基线 1543–1544 KB，J3 1592 KB，**J4 +31 KB / 较 J2 +79–80 KB**）。

## 2. 五技能（实测命中与冷却）

| 技能 | 键 / 触控 | 冷却 | 实测（1920 & 390 同数据） |
|---|---|---|---|
| 九剑 | `Z` / 「九剑」48×48 | 2.2s | 1 次齐射 `hits 3`、`destroyed 3`，扇形 9 剑可见，反馈「九剑 · 命中 1」 |
| 斩空诀 | `X` / 「斩空」48×48 | 3.0s | 直线斩击 + 突进，`hits 2`、`destroyed 2`，反馈「斩空诀 · 命中 2」 |
| 七十二剑 | `V` / 「七十二」48×48 | 10s | 剑阵环绕持续 6s，`hits 1`（0.24s tick），反馈「七十二剑 · 命中 1」 |
| 翻天印 | `B` / 「翻印」48×48 | 7.0s | 范围镇压/击飞，`hits 3`、`destroyed 3`，反馈「翻天印 · 命中 3」，碎片上抛 |
| 万剑归一 | `N` / 「归一」48×48 | 24s | 全屏剑雨收束 4 波，1.12s 时 `hits 2`、`destroyed 3`，反馈「万剑归一 · 命中 2」；后续波继续结算 |

- 命中反馈：HUD 胶囊文字（命中数）、屏幕闪、镜头顿挫、粒子爆散、破坏物碎裂/浅坑、技能音；按钮冷却数字与 `.cooling` 态实时更新。
- 技能只作用于破坏物与表现，不改存档/花瓣/见闻；未新增任何记账字段（见 §5 单记账复验）。

## 3. 落地 CG 与触控

- **落地 CG**：风回原落风结算页点「归 · 山门」→ 3.6s 过场（从落点升空掠过花甸/云海 → 落到山门云阶/山门剪影 → 金色淡出）→ `panorama.html?pano=gate&nointro=1`（山门全景，H3 链路），再由「叩门入宗」进主流程；`跳过` 按钮 83×48、Esc/Space/Enter 均可跳过；iframe 嵌入时改为 `postMessage('lingxu:petal-return')`。
- 实测流程（`flows/cg-flow.json`）：`end_visible=true → cg_active=true → cg_visible=true → skip_rect=[83,48] → url=.../panorama.html?pano=gate&nointro=1`；自然播放到 3.4s 时 `mode=cg,t=3.4`，补完 0.3s 同样跳转，0 报错。
- **390×844 触控全流程**（`flows/touch-flow.json`，真实 `touchscreen.tap`）：开始/闲飞按钮 157×44 / 150×44；五技能按钮各 48×48，依次触发 `casts 1→5` 且各自进入冷却；炮 48×48 `cannonCd 0.5`；机位 `chase→low`；见闻开/关；暂停可见 → 落风结算 → 结算页 → 归·山门 → CG → 跳过 → 山门全景；`errors: []`。
- 布局实测（`shots/skills-cg.json` 的 `layout`）：390×844 下技能条/见闻/炮/机位/借风/收风/停/小地图/罗盘/借风条 **overlaps: []**，所有热区 ≥48px（开始按钮 44px 高）。

## 4. 性能实测（本机，无硬件 GPU）

环境：Chrome 157 headless，WebGL 渲染器实测为 `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)` —— **无硬件 GPU，性能项标 BLOCKED**；同机相对数据见下。原始数据：`perf/timing-final.json`（各 3 次）。

| 口径 | 1920×1080 | 390×844 | 目标 | 判定 |
|---|---|---|---|---|
| FCP（`--disable-gpu` headless，WebGL 仍 SwiftShader，paint 条目可用） | 中位 **156 ms**（144/156/156） | 中位 **116 ms**（108/116/120） | ≤2.5s | PASS |
| 场景 ready `__petalReadyAt`（3D 包初始化完、boot 隐藏） | 中位 **613 ms**（612/616/613） | 中位 **628 ms**（604/628/636） | ≤2.5s | PASS |
| 页内首帧 `__petalFirstFrameAt` | 中位 **1587 ms**（1578/1590/1587） | 中位 **1689 ms**（1661/1689/1711） | ≤2.5s | PASS（页内计时） |
| 墙钟到首帧（Python wall，含 SwiftShader 首帧光栅化） | 中位 **20187 ms**（18864/20187/20515） | 中位 **9493 ms**（9319/9493/11034） | ≤2.5s | **BLOCKED（无 GPU）** |
| `--use-angle=swiftshader` 模式（截图/录屏所用） | ready 中位 1068ms；页内首帧中位 2462ms；墙钟首帧 14065ms | ready 中位 1708ms；页内首帧中位 2321ms；墙钟首帧 9772ms | ≤2.5s | 同上，墙钟 BLOCKED |

- 说明：`--use-angle=swiftshader` 无头模式下，headless 合成器常等到首个 WebGL 帧才出第一帧，paint 条目呈双峰（1.36s 或 14s），不能代表真实浏览器 FCP；`--disable-gpu` 下 paint 计时稳定（156/116ms），且 WebGL 仍走 SwiftShader。J2 同机基线记录为 FCP 1260ms / load_wall 31.41s（`docs/review/r21/J2/timing-1920.json`）。
- 同机相对：J4 包体 1623 KB（J2 1544 KB，+79 KB）；场景 ready 0.61–1.71s；页内首帧 1.59–2.46s；但无 GPU 时墙钟首帧 9.5–20.2s（1920 慢于 390），**不把页内计时冒充实机 GPU 表现**。
- 已做减负：延迟 30ms 动态 import 让启动页先出帧；`?q=low` 仍可用（破坏容量 80/120/24、技能视觉同逻辑）；技能/破坏全部实例化与固定池。

## 5. 证据路径（`docs/review/r21/J4/`）

| 证据 | 路径 |
|---|---|
| 1920×1080 五技能各 1 张 | `shots/1920/skill-{nine,slash,orbit,seal,rain}-1920.png` |
| 1920×1080 落地 CG 关键帧 ×3 | `shots/1920/cg-keyframe-{1,2,3}-1920.png` |
| 390×844 五技能各 1 张 | `shots/390/skill-{nine,slash,orbit,seal,rain}-390.png` |
| 390×844 落地 CG 关键帧 ×3 | `shots/390/cg-keyframe-{1,2,3}-390.png` |
| 技能状态/命中/390 布局热区 | `shots/skills-cg.json` |
| 30.0s 录屏（巨构/破坏/五技能/落地 CG） | `walkthrough-j4.mp4`（30.00s，2.3 MB，960×540，36 关键帧按 1.2fps 采样后 30fps 封装） |
| 过场流程（跳过/自然完成） | `flows/cg-flow.json` |
| 390 触控全流程 | `flows/touch-flow.json` |
| 性能原始数据 | `perf/timing-final.json` |
| 门禁日志 | `gates/node-check.log`、`validate-content.log`、`release-check.log`、`test-yujian.log`、`test-yujian-duel.log`、`build-petal3d.log`、`reward-test.txt` |

## 6. 命令结果

```text
$ node --check src/petal3d/main.js && node --check src/petal3d/anchors.js && node --check src/petal3d/destruction.js && node --check src/petal3d/skills.js && node --check src/petal3d/audio.js
NODE_CHECK_OK

$ node scripts/build-petal3d.mjs
✓ dist/petal3d.html + dist/petal3d.js (1623 KB)

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2（基线旧账）

$ node scripts/release-check.mjs
63 PASS / 0 FAIL · 全部通过
# 与 J3 相同：干净 clone 需本地先构建 dist 生成物（未提交）后再跑 release-check。

$ node scripts/test-yujian.mjs
J-01 云游接入：PASS 39 · FAIL 0

$ node scripts/test-yujian-duel.mjs
W7-D2 云游斗法：PASS 63 · FAIL 0

$ node /tmp/reward_test_r21.mjs（单记账复验）
{"pass":8,"fail":0}
```

## 7. 已知残留 / 未做项

1. **性能 BLOCKED**：本机无硬件 GPU（SwiftShader），墙钟首帧 1920 约 19–21s、390 约 9–10s；页内 FCP 0.12–0.16s、场景 ready 0.61–1.71s、页内首帧 1.59–2.46s 均 ≤2.5s，但墙钟 3D ready 不达标，需真机 GPU 复测。
2. **录屏形态**：无头 SwiftShader 下 Playwright 视频录制 / MediaRecorder 会卡死（已弃用），`walkthrough-j4.mp4` 为 36 个真实渲染关键帧按 1.2fps 采样、30fps 封装成 30.0s 的走查片；内容覆盖三巨构、破坏、五技能与落地 CG，但帧率不是连续 30fps 实机录屏。
3. **落地 CG 为引擎内 3.6s 过场**（非复用 H3 `intro-a/b` 视频）；落到 `panorama.html?pano=gate&nointro=1` 山门全景，再由「叩门入宗」接回主流程；嵌入 iframe 时改为回传 `lingxu:petal-return`。
4. **技能命中对象**：风回原没有敌人，五技能命中/击飞/碎裂作用于 J3 的四类可破坏物（树/石/木桩/残剑）；不做伤害数值与掉落，不写存档。
5. **自动 CG 触发**：默认由落风结算页「归 · 山门」触发（避免盖住结算数值）；`?auto=1` / `?cg=auto` 时落风后自动播放，可跳过。
6. J3 残留（三界门雾为屏幕雾覆盖 + 雾气精灵、非体积雾等）仍在，见 `REPORT_W8-J3.md`。
