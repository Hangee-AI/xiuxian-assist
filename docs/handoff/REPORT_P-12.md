# REPORT_P-12 · 预告片字幕 / 旁白稿 / 镜头时间表

## 给用户的三行话（请转给 lead）
- 交了：`docs/packaging/P-12-trailer-script.md`——75 秒主版 16 镜逐镜表（画面/类型/字幕/旁白/音效/时长）、92 字旁白稿、30 秒与 15 秒竖版抽镜、字幕规范、素材清单与缺口、录制参数、合规红线。
- 自检：只出文档未改源码；`node --check` 4 个主源全 OK、`sim-events 40` 正常；旁白/字幕全部取自仓库原文（intro 旁白 `main.js` L474–493、三问 `life.js` L1017/1039/1061、结局判词 L6482–6573）。
- 想请 lead 定：**待与 P-03 对齐**（片长版本/镜头编号/主钩子/BGM/竖版优先级）；旁白真人还是授权 TTS；雷劫用实机还是静态 CG。

## 1. 已交内容
| 章节 | 内容 |
|---|---|
| §0 | 三版本（75s/30s/15s）+ 技术规格 |
| §1 | 7 段结构与情绪 |
| §2 | 16 镜逐镜表（含"实机/过场/立绘/字卡"标注与音效名） |
| §3 | 旁白全文（92 字，带断句与停顿）+ 配音要求 + TTS 风险 |
| §4 | 30 秒抽镜表；15 秒竖版表（含裁切注意） |
| §5 | 字幕 5 条规范（含 .srt 交付） |
| §6 | 素材清单：已有/缺口（8 项，标出待核曲目授权） |
| §7 | 录制参数（照 `25-demo-script.md`） |
| §8 | 合规红线 5 条（不拿 3DGS/UE5 当实机等） |
| §9 | 与 P-03 对齐清单 5 条 |
| §10 | 待 lead 定 5 条 |

## 2. 自检原始输出
```
$ node --check src/life.js
OK
$ node --check src/scenes.js
OK
$ node --check src/main.js
OK
$ node --check src/pano.js
OK
```
```
$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 64，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```
旁白与字幕出处核对（原文可查）：
```
$ grep -n "终于站在这条石阶底下" src/main.js        → 481
$ grep -n "你怕死吗" src/life.js                    → 1017
$ grep -n "台上，你终究没有上去" src/scenes.js      → 6080
$ grep -n "碑比去年高了一寸" src/life.js            → 6559
$ grep -n "山门只收三个人" src/life.js              → 6199
```

## 3. 待定问题（待 lead 定）
1. **待与 P-03 对齐**：P-03 定的是 60/75/90 秒哪一版；镜头编号体系；主钩子文案；BGM 曲目；竖版是否优先。
2. 旁白：真人录音 vs 授权 TTS（TTS 商用条款未确认，deep-dive §8.5）。
3. 雷劫镜头：实机演出可录，还是用 `public/assets/cg/end_thunder.jpg` 静态 CG。
4. 30 秒版是否单独录旁白（抽镜会产生断句跳跃）。
5. 片尾是否放平台 logo/日期（定档后再加）。

## 4. 改动文件清单
- `docs/packaging/P-12-trailer-script.md`（新增）
- `out/P-12/docs/packaging/P-12-trailer-script.md`（镜像）
- `out/P-12/REPORT_P-12.md`（本报告）
- 未改源码/页面。

## 5. 未做的事
- 未剪辑视频、未录屏（clone 无素材、无 dist）。
- 未生成 .srt 文件（只给字幕规范与稿件）。
- 未选曲（BGM 曲目授权待核，`src/bgm.js` TRACKS 6 首 vs deep-dive 记 8 首）。
- 未做英文旁白（1.0 不做英文）。
