# REPORT R-23 C2 · 后山回路

- 分支：`deliver/R23-C1`（同一工作分支同时承载 C1/C2；未 force、未推 `main` / `lingxu/integration`、未部署）
- 基线：`deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83`
- 日期：2026-12-21
- 卡范围：只做 C2（标题 → 舆图 → 后山 → 大世界 → 落地回后山 → 回舆图 回路、每跳耗时/兜底/存档、回得去、双档连续录屏、断网/刷新/返回键）；未新增/重命名页面文件，未改任何存档 key（`lingxu.save.v1` / `lingxu.yunjian.v1` / `lingxu.yujian.v1` 等原样）。

## 0. 热文件标注（报告顶部）

**是，本卡碰了热文件。** 改动段落如下：

| 文件 | 改动段 | 改了什么 |
|---|---|---|
| `src/main.js`（热） | 标题「后山秘境」点击（L1188–1189） | `shijing.html?from=index` → `backhill.html?from=lingxu2d`，与后山三界门 hub 入口对齐 |
| `src/scenes.js`（热） | 舆图热点（L191）、`btn-shijing`（L1420）、`openBackhill`（L6398–6411）、`realm-shijing`（L6704）、`probeHtmlHead`（L10540） | 舆图「后山秘境」act `realm` → `backhill`；统一走 `openBackhill` → `backhill.html?from=lingxu2d`；入口探测改为 `backhill.html`；保留 `shijing.html` 文件不删 |
| `src/backhill/main.js`（热） | `showCoverAndGo / jumpLeave / goYunjian / goHome`（L11788–11885） | 回大世界/回舆图统一盖层（380ms）与跳过键；`from=lingxu2d|yunjian` → `scenes.html?scene=map`；`from=realm` → `scene=realm`；无来源 → 原 `index.html?from=backhill#auto` 兜底 |
| `src/bgm.js`（热） | 全文件单飞/先停旧再起新（取自 `deliver/R23-FIX-BGM @ 05a9af7` 的 `src/bgm.js` 改动） | 修复同一次手势多次 `startDaily` 与交叉淡入导致的 BGM 叠播；本卡只合这一个文件的修复以满足 C2「舆图回标题不残留 BGM 叠音」，未带入该卡其他交付物 |
| `sw.js` | `CACHE_VERSION` / `CORE_PAGES` / `CORE_ASSETS` / 导航前缀（L8、L19–36、L198） | `lingxu-shell-v8`；把 `yunjian.html/js` 纳入核心缓存与离线导航前缀 |
| `scripts/test-title-page.mjs`、`scripts/test-entry-guides.mjs` | 入口断言 | 同步「标题→后山=backhill」「更多→openBackhill(true)」的新入口口径，保持门禁绿 |

> C1 对 `src/backhill/main.js` / `yunjian.html` / `src/yunjian/*` 的改动见 `REPORT_R23-C1.md` 顶部。

## 1. 回路逐跳（两档视口，实测）

方法：headless Chrome + SwiftShader；`navMs` 为「动作与 `performance.timeOrigin + performance.now()` 同一 JS 任务记录 → 下一文档 `performance.timeOrigin`」的差值（不受 Playwright 轮询影响）；`wallMs` 为点击到目标页 `ready` 的整段耗时（含本机 SwiftShader 渲染/编译，**不代表真机**）。

证据：
- 1920×1080：[after/loop_1920x1080.json](../review/r23/C2/after/loop_1920x1080.json)
- 390×844：[after/loop_390x844.json](../review/r23/C2/after/loop_390x844.json)

| 跳 | 1920×1080 navMs / wallMs | 390×844 navMs / wallMs | 落点/判定 | 失败兜底 | 存档 |
|---|---:|---:|---|---|---|
| 标题加载 | — / 755ms | — / 773ms | `index.html?nointro=1`，`#menu-continue` 可点 | 无存档时继续键 disabled，只可新开（既有）；坏档自动备份/槽位恢复（`test-save` 29/0） | 种子档在 |
| 标题 → 山门全景 | 803 / 1402ms | 783 / 1129ms | `panorama.html?nointro=1` | 进场视频失败自动结束时序（既有） | 只读 |
| 全景 → 舆图（叩门） | 1221 / 1404ms | 1124 / 1172ms | `scenes.html?scene=map`，13 个热点 | `?scene=map` 无面板深链、开场逻辑照常（既有） | 只读 |
| 舆图 → 后山 | 796 / 43158ms | 786 / 20184ms | `backhill.html?from=lingxu2d`，`__backhill.ready=true` | `backhill.html` 404 → toast「后山秘境在完整版里；这一版先走门后的石室。」并开 2D 秘境面板（实测） | 未丢（只读主档） |
| 后山 → 大世界 | 421 / 44073ms | 410 / 18458ms | `yunjian.html?spawn=backhill`，`__yunjian.ready=true` | 盖层 380ms 可跳过；boot 失败有「回后山/回舆图」链接 | 主档未写；`lingxu.yunjian.v1` 独立键 |
| 大世界 → 落地回后山 | 424 / 43210ms | 422 / 18681ms | `backhill.html?from=yunjian`，`fromYunjian=true` | 不在后山锚点按落风：toast「需飞近后山 · 三界门再落风（当前 676m / 150m）」，不跳转（实测） | 落地写 `landing` 到新键，不碰主档 |
| 后山 → 舆图 | 406 / 39170ms | 400 / 16023ms | `scenes.html?scene=map`，13 个热点 | 未知来源走 `index.html?from=backhill#auto`（实测）；盖层 380ms 可跳过 | **未丢**：主档 stable 字段前后一致，长度 8101→8101（1920）/ 8114→8114（390） |
| 舆图 → 标题 | — / 5481ms | — / 5399ms | `index.html` | — | 未丢 |

> 时间口径说明：`navMs` 是转场/导航耗时（0.4–1.2s）；`wallMs` 含本机 SwiftShader 下后山/大世界的首帧渲染与模块编译（20–44s），**只作如实记录，不外推真机**。页面内 `firstFrame`：后山 1920 firstFrameMs 9022 / readyMs 2784，390 firstFrameMs 6869 / readyMs 2208；大世界落地回后山 1920 firstFrameMs 6943 / readyMs 2862，390 firstFrameMs 5041 / readyMs 2016（均 SwiftShader）。

## 2. 「回得去」三项硬检查

| 检查 | 要求 | 配置/实测证据 | 结论 |
|---|---|---|---|
| 大世界回后山有盖层 | ≤1.2s | `TRANSITION_MS=420`；实测 1920 navMs **424ms**、390 **422ms**；跳过点 `Escape@100ms` → 102ms（`transitions_timing.json`） | PASS |
| 后山回舆图不黑屏 | 无黑屏等待 | 盖层 160ms 淡入、380ms 跳转；实测 navMs 1920 **406ms**、390 **400ms**；跳过 `Escape@80ms` → 97ms；落点截图 `loop_map_return_1920x1080.png` / `loop_map_return_390x844.png` | PASS |
| 舆图回标题不残留 BGM 叠音 | 上限 1 条 | 修复 `src/bgm.js`（先淡出停旧、单飞 `launchDaily`/`opSeq`、`pauseOthers`）；实测从舆图回标题后连续 5 次采样（每 0.9s）：1920 全程 1 条 `bgm-6.mp3`、390 全程 1 条 `bgm-5.mp3`；`titleMaxPlaying=1`、`sustainedMulti=false` | PASS |

## 3. 走查录屏（两档，中途不剪接）

| 档位 | 文件 | 规格 | 录制说明 |
|---|---|---|---|
| 1920×1080 | [after/loop_1920x1080.mp4](../review/r23/C2/after/loop_1920x1080.mp4) | 1920×1080，183.9s | 同一浏览器上下文单页连续导航：标题→全景→舆图→后山→大世界→落风回后山→回舆图→回标题；仅 webm→mp4 转码，未剪切/拼接（`videoParts` 长度 1） |
| 390×844（触屏口径） | [after/loop_390x844.mp4](../review/r23/C2/after/loop_390x844.mp4) | 390×844，86.2s | 同上；大世界落风走触控 `land` 按钮；单段连续，无剪接 |

> 本机 SwiftShader 帧率低（后山大世界实测 0.1–0.5 fps），录屏呈现为低帧率连续画面；未做任何加速、裁切或后期拼接。

## 4. 断网 / 刷新 / 返回键（各测一次）

| 场景 | 操作 | 结果 | 证据 |
|---|---|---|---|
| 刷新 | 后山页 `reload()`（`?from=lingxu2d&q=low`） | `__backhill.ready=true`；主档 stable 字段一致、存档在；`pageErrors=[]`；reload wall 20022ms（SwiftShader） | [after/edges.json](../review/r23/C2/after/edges.json) `refresh_backhill` |
| 返回键 | 舆图点「后山秘境」进后山 → 浏览器 `go_back()` | 回 `scenes.html?scene=map`，13 个热点；主档 stable 字段一致、存档在；无报错 | `edges.json` `back_key` |
| 断网 | 在线预热 SW（`lingxu-shell-v8`，含 `yunjian.html/js`）后服务端真断网 | **完整回路离线通过**：标题→舆图→后山（`ready=true`）→大世界（`ready=true`）→落风回后山（navMs 422，`from=yunjian`）→回舆图；`pageErrors=[]` | [after/offline.json](../review/r23/C2/after/offline.json) |

失败兜底专项（同 `edges.json`）：
- `backhill.html` 被 404：舆图点后山 → toast「后山秘境在完整版里；这一版先走门后的石室。」+ 打开 2D 秘境面板，URL 留舆图。
- 大世界远离后山按落风：返回 `false`，toast 提示当前 676m / 150m，`leaving=false` 不离开。
- 后山无 `from` 参数点「归 · 灵墟」：回 `index.html?from=backhill#auto`（标题页）。
- `yunjian.html` 启动失败：启动层给「回后山 / 回舆图」链接；`backhill` 启动失败：加载层给「回舆图 / 回标题」链接。

## 5. 命令与门禁输出

完整日志：
- [C2/gates/node-check-validate.log](../review/r23/C2/gates/node-check-validate.log)
- [C2/gates/release-check.log](../review/r23/C2/gates/release-check.log)
- [C2/gates/test-all.log](../review/r23/C2/gates/test-all.log)

| 命令 | 结果 |
|---|---|
| `node --check`（7 个改动 JS） | 全部 OK |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**（退出码 0） |
| `node scripts/release-check.mjs` | **66 PASS / 0 FAIL** |
| `node scripts/test-*.mjs`（32 个） | **32/32 退出 0；PASS 2088 / FAIL 0** |
| 本地构建 | `npm run build` + `node scripts/build-split.mjs` + `node scripts/build-yunjian.mjs` exit 0 |

## 6. 未做 / 边界

- 未新增/重命名页面路由，未改任何存档 key；入口从 `shijing.html` 切到已存在的 `backhill.html?from=lingxu2d` 契约（B5/B6 口径），`shijing.html` 保留未删。
- 未推 `main` / `lingxu/integration`、未 force、未部署；`pack/publish` 链未在本卡改动（入口卡属 B6/E；本分支自测构建命令已写入报告）。
- 未外推真机首帧/帧率；本报告所有性能数字均注明 SwiftShader 口径。

## 7. 证据索引

- 报告：`docs/handoff/REPORT_R23-C2.md`
- 主回路：`docs/review/r23/C2/after/loop_1920x1080.{json,mp4}`、`loop_390x844.{json,mp4}`、`loop_map_return_*.png`
- 边界：`docs/review/r23/C2/after/edges.json`、`offline.json`
- 门禁：`docs/review/r23/C2/gates/`
- 复跑脚本：`docs/review/r23/C2/tools/`（`capture_loop.py`、`test_edges.py`、`test_offline.py`）
