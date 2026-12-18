W7-G4 · 兼容 & 离线 & 触屏（只读验收卡）
==========================================

基线：lingxu/integration @ b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845
分支：deliver/W7-G4
依据：main@b348172 docs/handoff/DISPATCH_W7_BRILLIANT.md G4 + docs/handoff/RULINGS_2026-12-18.md（含 R-18-08）

交付内容
--------
- audit_g4.py      可复跑验收脚本（Python3 + Playwright；Chrome/Firefox 冒烟、390 横向滚动/触控、键盘全可达）
- results.json     机器可读结果（20 项检查：17 PASS / 3 FAIL；P0 0 / P1 4 / P2 3）
- manifest.json    基线、命令、证据索引
- SHA256SUMS.txt   交付与证据文件校验和

快速结论
--------
PASS：
- Chrome 157 / Firefox 151 冒烟：标题 → 新开一世 → 身份 → 首卡 → 选项（pageErrors=0）
- 390×844 无横向滚动：15 个页面 + 3 个标题面板，0 溢出
- 键盘全可达：标题页 19/19、身份层 3/3、首卡 4/4；焦点样式可见；Enter 打开/选择、Esc 关闭设置
- 离线 SW 首屏：标题页主视觉 1440×810 + 主菜单可用；冷启动新页离线可用；SW 导航回归 10/0

FAIL / 缺口：
- Edge / Safari 真机冒烟未测（Linux 环境无 Edge/Safari；WebKit 缺系统库无法启动）
- 触控 ≥44px 未全达标（P1）：标题页及面板 17 个、首局引导/身份层 3 个、petal2d 3 个（另 walk 开发页 2 个 P2）
- 离线非关键资源未预缓存造成 console error（P2）：title 5、scenes 8

证据目录：docs/review/w7/G4/
报告：docs/handoff/REPORT_W7-G4.md

复跑（需先在本地得到 dist；dist/node_modules 不入库）
----------------------------------------------------
  ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
  npm run build:all
  python3 deliver/W7-G4/audit_g4.py --dist dist --out docs/review/w7/G4
  node scripts/offline-check-k14.mjs --dist dist --browser /opt/google/chrome/chrome --json
  node scripts/test-sw-nav.mjs --dist dist --browser /opt/google/chrome/chrome --json /tmp/sw-nav.json

注：本卡只核不改；未改 src/、index.html、scenes.html、vite.config.js、sw.js、package.json；未 push integration/main，未 force。
