# REPORT_R23-M0 · R22v2 M0 概念闸材料汇编（给用户过目）

> 2026-12-20 · 卡：R-23 第 1 批 M0 概念闸材料
> 分支：`deliver/R23-M0` · 基线：`origin/main` 最新 = `dcdb6285543deb2473fe8b7b074efd267ac21655`（已 `git fetch origin main`）
> 范围：只做文档/图片素材汇编 + 离线索引页；**不改任何源码**，不跑 `build-*` / vite / `release-check` / `publish.sh`，不部署。
> 结论：**M0 概念闸五组材料已收集到同一棵树并汇编为离线索引页**；三视图仍为概念稿（未定稿），
> 已知缺口（`tower.glb` 缺、无 GPU 仅软件渲染指标、B2 低模近似还原、五技能影像不全等）如实列在索引页与本文，未写成已完成。

---

## 0. 一句话

- 索引页：`docs/review/r23/M0/index.html`（离线可看，无外链 CDN / 无外部字体 / 无脚本依赖；图片与视频全部用仓库内相对路径）。
- 素材来源 5 条分支的原 commit，只取 `docs/` 下文档与图片/视频/证据文件，按原路径收集到交付分支树内（不取任何分支的 `src/**`、入口 HTML、构建脚本、版本号改动）。
- 每张图在图注中标注来源分支 + commit（短/全 SHA）+ 仓库路径 + 尺寸；每组下有一句「这一组证明什么」（事实性说明，不写宣传话）。
- 所有来源材料里的「概念稿 / 未定稿 / 待定 / 待 lead 定 / BLOCKED」标注原样保留，未删除、未改成已完成。

---

## 1. 来源与收集清单

| 分支 | commit | 收集路径（docs/ 下） | 文件数 | 来源报告 |
|---|---|---|---:|---|
| `deliver/R22v2-B1` | `d1a7d28`（`d1a7d280153a72dc41affb08388093c05b891046`） | `docs/art/character-sheets/` | 6（5 PNG + `NOTES.md`） | `docs/handoff/REPORT_R22v2-B1.md` |
| `deliver/R22v2-B2` | `f219ede`（`f219ede15669d9152f06eda6c0923dc57ea2967f`） | `docs/review/r22v2/B2/` | 20（19 PNG + `models/audit.json`） | `docs/handoff/REPORT_R22v2-B2.md` |
| `deliver/R22v2-B3` | `b230708`（`b23070895bb7b28408cfb7a62451703b22bf156c`） | `docs/review/r22v2/B3/` | 18（13 PNG + 2 MP4 + 2 JSON + 1 LOG） | `docs/handoff/REPORT_R22v2-B3.md` |
| `deliver/R22v2-B4` | `1cd4bce`（`1cd4bce87bfb82640fd3969ac6548527b42b0ad5`） | `docs/review/r22v2/B4/round2/` | 44（31 PNG + 2 MP4 + `metrics.json` + 10 gates LOG） | `docs/handoff/REPORT_R22v2-B4.md` |
| `deliver/R22v2-B5` | `e2e7985`（`e2e79859e1eb3947824c485ae54b36398a2e67f2`） | `docs/review/r22v2/B5/` | 26（11 PNG + 1 MP4 + 4 JSON + 9 gates LOG + `tools/capture_b5.py`） | `docs/handoff/REPORT_R22v2-B5.md` |

来源提交核对：上述 5 个短 SHA 均为对应 `origin/deliver/R22v2-B1..B5` 分支 tip（`git rev-parse` 已核对一致）。

收集方式（只取 docs，不动源码）：

```bash
git checkout d1a7d28 -- docs/art/character-sheets
git checkout f219ede -- docs/review/r22v2/B2
git checkout b230708 -- docs/review/r22v2/B3
git checkout 1cd4bce -- docs/review/r22v2/B4/round2
git checkout e2e7985 -- docs/review/r22v2/B5
git checkout d1a7d28 -- docs/handoff/REPORT_R22v2-B1.md
git checkout f219ede -- docs/handoff/REPORT_R22v2-B2.md
git checkout b230708 -- docs/handoff/REPORT_R22v2-B3.md
git checkout 1cd4bce -- docs/handoff/REPORT_R22v2-B4.md
git checkout e2e7985 -- docs/handoff/REPORT_R22v2-B5.md
```

> 附：B1 的 `docs/review/r22v2/B1/` 是同份副本，本轮按任务指定只取 `docs/art/character-sheets/`，未重复收集。

---

## 2. 索引页分组与各组「这一组证明什么」

索引页：`docs/review/r23/M0/index.html`（37 个图注 figure，137 个相对链接全部校验存在）。

| 组 | 索引页内容 | 数量/规格 | 「这一组证明什么」（索引页原句） |
|---|---|---|---|
| ① 人物三视图（+B2 建模对照） | B1 三视图 5 张（01 主角 / 02 守塔人 / 03 旧影为 M0 必需，04 灯婢 / 05 守灯人为同批附上）；B2 五角色模型预览 1920 + 后山实机 1920（另折叠 390 链接） | 5 张 1280×1280 + 10 张 1920×1080 | M0 必需的 3 张三视图（主角 / 守塔人 / 旧影）与同批另 2 张（灯婢 / 守灯人）齐备，且 B2 五角色已按同一套 Mixamo 22 主干骨建模并在后山实机加载；三视图仍是概念稿·未定稿、不得直接进包，B2 低模是三视图的近似还原，不是最终美术。 |
| ② 后山 before/after | B4 round2 同机位对照图 1920 共 5 组：hub / jindeng / lantern-path / mist-grove / tower-water（满足「1920 至少 2 组」）；另折叠 390 对照、单图、流程帧、metrics、gates | 5 张对照（1312×1596，上下拼 1920×1080） | B4 第二轮「阴冷幽森」版相对第一轮「夜市感」版，在 1920×1080 同机位下可见地撤掉暖光灯串/烛火/排灯、改为冷青低照度与更厚雾；这是同机位氛围对照，不是真机 GPU 画质验收。 |
| ③ 大世界三锚点 | B5 `shots/1920/anchor-gate-1920x1080.png`（山门云阶）、`anchor-swordtomb-1920x1080.png`（剑冢）、`anchor-backhill-1920x1080.png`（后山）；另折叠渡劫台/落地盖层/390/联动图 | 3 张必需 1920×1080 + 附加图 | 灵墟山大世界的山门云阶、剑冢、后山三个锚点均能在 1920×1080 实机渲染并截到对应地标；截图由 SwiftShader 软件渲染拍摄，美术完成度与真机性能仍需复测。 |
| ④ 30 秒录屏（后山 + 大世界） | B4 round2 后山流程片（1920：36.0s / 1920×1080 / h264 30fps；390 版链接）；B5 大世界 30s 录屏（30.00s / 960×540 / 180 帧按 6fps 采样封装 30fps，含 3 次技能施放、5 处破坏、落地后山阶段） | 2 条 MP4 内嵌 + 1 条 390 链接 | 后山流程（B4，36s）与大世界御剑/技能/落地后山（B5，30s）都有可播放的实机画面记录；两段均非真机连续 30/60fps 录屏（B4 为实机帧合成，B5 为 6fps 采样封装 30fps），且后山段实际时长为 36s。 |
| ⑤ 五技能与破坏片段 | B5 翻天印（seal）破坏实机 1920 + 390；B5 `acceptance.json` 五技能数据表（castDelta/hits/冷却）；B5 30s 录屏 `skill-destruction` 阶段（frame 46–62，约 7.7s–10.3s）；B3 动作绑定 10 张 1920 截图与 2 条录屏链接（明确标注为 B3 心渊 Q/E/R 与后山试剑坪，**不是** B5 五技能） | B5：2 张 PNG + 1 表 + 1 视频（复用 ④）；B3：10 张 1920 PNG + 2 MP4 链接 | B5 大世界五技能与破坏逻辑已在实机中跑通（`acceptance.json` 记录五技能各成功施放并命中、技能造成破坏计数与碎片/浅坑状态；1920 截图与 30s 录屏直接可见翻天印破坏场景）；现有影像只直接覆盖九剑 / 斩空诀 / 翻天印，未逐一给出五技能独立片段。 |

---

## 3. 已知缺口（必须保留）

### 3.1 `tower.glb` 缺（后山跑的是程序化九层塔兜底，需 lead 从本机放）

- B4 报告核查记录：当前克隆与全部历史（1020 commits / 324 branches）均未找到 `tower.glb`；`docs/30-tower-and-realm-prompts.md` 提到塔素材存于 lead 本机 `C:\古风\assets3d\tower-main.glb`（未提交）；`round2/metrics.json` 记 `towerSearch.towerGlbFound=false`。
- 运行时处理：`loadTower()` 仍优先加载 `public/assets/tower.glb`；缺失时走 `buildTowerFallback()` 程序化九层八角塔兜底（第二轮压成冷灰剪影）。
- 影响：索引页 B4/B5 中后山相关的截图/录屏里的塔是**程序化兜底塔**，不是真塔模型。
- 需 lead 操作：从本机把真模型放到 `public/assets/tower.glb`（或 `public/assets/mega/glb/` 后调整 `loadTower()` 路径），放好后零改代码自动优先加载；放完需重拍后山对照/录屏。

### 3.2 无 GPU 环境，只能给软件渲染指标

- B4 round2（`docs/review/r22v2/B4/round2/metrics.json`）：headless Chrome + SwiftShader（无 `/dev/dri`）；1920×1080 `?q=high`：`readyMs=1825`、`firstFrameMs=23160`、`wallToWarmSeconds=58.4`；390×844 `?q=mid`：`readyMs=3589`、`firstFrameMs=21744`。报告明确 `firstFrameMs` 主要是 SwiftShader 首次编译着色器耗时，**不能代表真实 GPU 首帧**；SwiftShader 下 rAF 约 0.1–1 fps。
- B5（`docs/review/r22v2/B5/perf/first-frame-fps.json`）：渲染器 `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)`、`software=true`；1920×1080 墙钟首帧 3.3–3.9s、无头 rAF 0.45 fps（2 帧/4.46s）、`gl.finish` 单帧 2.4ms、drawCalls 315 / triangles 141,442；真机 30/60fps **未测，标 BLOCKED（需真机 GPU 复测）**。
- 结论：索引页所有帧率/首帧数字均为软件渲染口径，**不得当作真机性能验收**。

### 3.3 B2 低模是三视图的近似还原，需不需要美术细化（待 lead 定）

- B2 用 Blender 4.2.3 无头程序化放样 + 程序化 PBR 图集（基色/法线/ORM，1280×1024×3）建模，无美术外包/无手绘贴图；做的是可辨识轮廓/配色/关键道具/甲片衣纹走向，**不是 1:1 还原三视图线稿**（手部闭环与风格统一已人工挑图复核）。
- B2 报告原文：「风格是程序化低模写实化近似……**待 lead 定：如要更贴概念稿，需要美术在 Blender 里对现骨架 GLB 做二次细化（骨架/clips/接线可直接复用）**」。
- 另：角色 GLB 未加法线/手指骨；22 骨与现有 `ualanim` / `hero-anim` 够用，指纹级手指姿势需另加 30 根指骨（不影响现有绑定）。
- 来源：`docs/handoff/REPORT_R22v2-B2.md`「已知残留 / 未做 / 待 lead 定」；`docs/review/r22v2/B2/models/audit.json`。

### 3.4 其他如实列出的缺口

1. **五技能影像不齐**：B5 `flows/acceptance.json` 五技能均 castDelta=1 且命中（hits 2/2/2/3/4），但截图只有翻天印；30s 录屏只覆盖九剑 / 斩空诀 / 翻天印 3 次施放；**七十二剑 / 万剑归一暂无独立截图或片段**（待 lead 定是否补录）。
2. **录屏形态**：B4 36s 后山流程片为实机帧合成（无 GPU 无法实时 30fps 录屏）；B5 30s 录屏为 180 个真实渲染帧按 6fps 采样、30fps 封装；两者都**不是**连续真机 30/60fps 录制。
3. **后山录屏时长**：现有后山段为 36s（B4 round2），不是任务字面「30 秒录屏」的 30s；是否满足闸门口径**待 lead 定**。
4. **B3 画面可见性**：`abyss-cast-q-1920.png`、`abyss-cast-r-1920.png` 整体偏暗，只作动作/参数核对证据，不足以证明技能视觉表现；B3 录屏为 1280×720 软件渲染 + 调试 tick 推进。
5. **B2 390 缺一项**：B2 交付中守灯人实机只有 `backhill-ember-keeper-1920.png`，无 `backhill-ember-keeper-390.png`。
6. **B4 依赖项**：克隆中 `jindeng.html` 源页缺失（构建脚本既有跳过）；B4 报告记无 GPU 下 `secret-realm` 加载很慢、流程片中表现为加载过场；B5 报告记 `backhill.html` 基线控制台有 5 条 404（缺 gitignored 根 GLB 的降级加载，非本次改动）。
7. **B5/B6 入口**：B6 入口卡未做（`index.html` 标题/舆图入口、`scenes.js`、`sw.js` 缓存、`publish.sh` / `release-check` 纳入 `yunjian.html` 与 `dist/yunjian.*`）。
8. **本卡未重跑门禁**：按要求不跑 `build-*` / vite / `release-check` / `publish.sh`；索引页引用的门禁数字均来自来源分支报告/日志，不是本次重跑结果。

---

## 4. 保留的「待定 / 未定稿」标注

以下标注在来源材料与索引页中均保留，未删除、未改写为已完成：

| 来源 | 保留内容 |
|---|---|
| B1 NOTES / REPORT | 5 张三视图为「概念稿 · 非最终素材（不得直接进包）」，**未写「已定稿」**；不得作为最终立绘/贴图/商店素材进包；对外使用须按 P-04 同口径补 AI 披露与生成记录（**待 lead 定**）。 |
| B1 REPORT §6 | **待 lead 定**：① 是否接受当前 AI 底图精度直接进 B2 建模；② 04 灯婢仍略偏插画是否够用 / 05 是否补更佝偻体态；③ 生图平台条款与生成标识裁剪风险口径；④ M0 闸 3 张（01/02/03）是否过闸。 |
| B2 REPORT | **待 lead 定**：程序化低模是否可接受，或需美术在 Blender 对现骨架 GLB 二次细化（骨架/clips/接线可复用）。 |
| B3 REPORT | **待 lead 定**：NPC 动作二次编排是否够用；守塔人/旧影是否进入实际战斗 AI；旧影半透明墨烟材质是否接受（或改不透明+烟粒子）。 |
| B4 REPORT | 真机 30fps/首帧 ≤2.5s 需 lead 实机确认；`tower.glb` 需 lead 从本机放；`jindeng.html` 源页缺失；流程片为实机帧合成而非实时录屏。 |
| B5 REPORT | 真机 GPU FPS/首帧 **BLOCKED（需真机 GPU 复测）**；录屏为 6fps 采样封装 30fps；B6 入口卡未做。 |

索引页中 B1 图片的图内页脚/左上角「概念稿 CONCEPT · 非最终素材（不得直接进包）」也随原图保留（未裁剪、未改画）。

---

## 5. 交付物与取法

| 交付物 | 路径 | 说明 |
|---|---|---|
| 离线索引页 | `docs/review/r23/M0/index.html` | 单文件 HTML，内联 CSS，无外链；37 个图注、137 个相对链接；按 ①–⑤ + 已知缺口 + 待定标注 + 来源表组织 |
| 汇总素材/视频 | `docs/art/character-sheets/`、`docs/review/r22v2/B2/`、`docs/review/r22v2/B3/`、`docs/review/r22v2/B4/round2/`、`docs/review/r22v2/B5/` | 按来源原路径收集到同一棵树，**未重复复制、未做软链**；索引页直接相对路径引用 |
| 来源报告 | `docs/handoff/REPORT_R22v2-B1..B5.md` | 供 lead 复核原标注与残留项 |
| 本报告 | `docs/handoff/REPORT_R23-M0.md` | 本文件 |

**汇总图取法**：
- 整棵树：克隆后切到 `deliver/R23-M0`，直接看 `docs/review/r23/M0/index.html`；
  或 `git checkout deliver/R23-M0 -- docs/review/r23/M0 docs/art/character-sheets docs/review/r22v2/B2 docs/review/r22v2/B3 docs/review/r22v2/B4/round2 docs/review/r22v2/B5 docs/handoff/REPORT_R22v2-B1.md docs/handoff/REPORT_R22v2-B2.md docs/handoff/REPORT_R22v2-B3.md docs/handoff/REPORT_R22v2-B4.md docs/handoff/REPORT_R22v2-B5.md`。
- 单文件：`git show <commit>:<path> > <file>`（各文件对应 commit 见 §1 与索引页每图图注）。
- 视频为 H.264 MP4，浏览器可直接播放；图片为 PNG。

> 索引页离线自检：137 个相对链接（含图片/视频/JSON/MD）全部指向本分支树内存在的文件，0 缺失；37 个 `<figure>` 均含来源分支 + commit 标注。

---

## 6. 改动边界与自检

- 只新增 `docs/review/r23/M0/index.html`、`docs/handoff/REPORT_R23-M0.md`，并从 B1–B5 源 commit 收集 `docs/` 下素材/报告；**未改** `src/**`、入口 HTML、构建脚本、版本号、既有数值口径；**未删**任何旧文件。
- 已按约定执行 `git fetch origin main`（基线 `dcdb6285543deb2473fe8b7b074efd267ac21655`）；分支 `deliver/R23-M0` 从该基线拉出。
- 未跑 `build-*`、vite、`release-check`、`publish.sh`，未部署，未执行任何推送 `main` / `lingxu/integration` 的操作。
- 凭据纪律：token 只在进程环境变量 + 临时 `GIT_ASKPASS` 中使用；先 unset credential.helper；未落盘进仓库/commit message/remote URL/报告/日志；用后删除临时脚本。
- 推送：仅普通 push 交付分支 `deliver/R23-M0`（不 force，不推 `main` / `lingxu/integration`）。

---

## 7. 待 lead / 用户过目

1. M0 概念闸 3 张必需三视图（主角 / 守塔人 / 旧影）是否过闸；另 2 张（灯婢 / 守灯人）是否够用。
2. B2 程序化低模是否接受，还是需要美术在 Blender 二次细化（待 lead 定）。
3. `tower.glb` 需 lead 从本机放到 `public/assets/tower.glb`，放后需重拍后山对照/录屏。
4. 真机 GPU 性能复测（B4 后山首帧/30fps；B5 大世界 FPS/首帧，当前 BLOCKED）。
5. 是否补：后山 30s 录屏（现 36s）、五技能逐一演示截图/片段（现缺七十二剑/万剑归一）、B1 概念稿平台条款/水印裁剪口径。
