W7-G4F · G4 触控 <44px 清单归零（23 修 + 2 开发页按设计保留）
================================================================

基线：lingxu/integration @ b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845
基于：deliver/W7-G4 @ 41d9da4d224b55621dc6848208a95cbd69998164
分支：deliver/W7-G4F
依据：docs/handoff/REPORT_W7-G4.md §3.5 / §4（G4-P1-2/3/4、G4-P2-3）

交付内容
--------
- verify_g4f.py    390×844 清单 25 项实测（getBoundingClientRect + 9 点 elementFromPoint + 相邻重叠）+ 1440/390 截图
- results.json     机器可读结果（25 项逐条 rect/probe/overlap、改前/改后汇总、门禁）
- manifest.json    基线、改动文件、证据索引
- SHA256SUMS.txt   交付/报告/证据校验和

改前 → 改后（唯一去重口径，390×844）
------------------------------------
G4 audit 改前：title 7 + title-settings 新增 5 + title-legal 新增 5
              + scenes-initial 2 + scenes-identity 1 + petal2d 3 + walk 2 = 25
G4 audit 改后：pagesWithSmallTargets={'walk':2}；mainPagesWithSmallTargets={}；panelSmallTargets={}
即：主流程 23/23 归零；2 处 walk 开发页（G4-P2-3）按设计不扩，理由见报告 §6。
verify_g4f.py：targets=25 pass44=23 fail44=2；23 处 9/9 elementFromPoint 命中；相邻重叠 0（walk 既有 6×13 例外）。

改动文件（热点文件顶部均已加 W7-G4F 标注段；未改路由/存档 key）
----------------------------------------------------------------
- src/style.css      L2322–2422 标题/设置/合规面板 390 命中区外扩（透明 padding/负 margin/::before 保留原视觉）
- scenes.html        L245–254、L4350–4374、L4577 首局身份输入/hg-x/hg-ok
- petal2d.html       L200–245、L414 缩放舞台 3 入口命中区（伪元素/.q-vis 保留视觉；桌面 display:contents 不变）
- src/petal/main.js  L103–113 applyCanvasSize 注入 --lx-hit-min 与 lx-compact-hit

门禁（最终 dist）
-----------------
build:all exit 0；node --check checked=774 fail=0；validate-content ERROR 0 · WARN 2；
test-title-page 31/0；test-first-hour 88/0/1；check-chain exit 0；release:check exit 0；
G4 audit after：13 PASS / 3 FAIL（Edge/Safari 环境缺口 + walk 2 处 P2 保留）。

证据
----
docs/review/w7/G4F/{before,after}/g4f-measure.json
docs/review/w7/G4F/{before,after}/screenshots/{390,1440}-{title,title-settings,title-legal,scenes-initial,scenes-identity,petal2d,walk}.png
docs/review/w7/G4F/gates/*
报告：docs/handoff/REPORT_W7-G4F.md

复跑
----
  npm run build:all
  python3 deliver/W7-G4F/verify_g4f.py --dist dist --out docs/review/w7/G4F/after --label after
  python3 deliver/W7-G4/audit_g4.py --dist dist --out docs/review/w7/G4F/g4-audit-after

注：未 push integration/main、未 force；token 仅经临时 GIT_ASKPASS，未写入文件/日志。
