W7-B7 移动端 390 全套适配
=========================
基线：lingxu/integration @ d769fbb
依据：main @ b348172 的 DISPATCH_W7_BRILLIANT.md（W7-B7 卡面）+ RULINGS_2026-12-18（含 R-18-08）
分支：deliver/W7-B7
改动：
  src/scenes-mobile-fix.css（B7 触控 ≥44px / 移动端字号 ≥12px / HUD 与人物卡布局）
  src/style.css（标题页 + 设置面板 390 触控与字号）
  yujian.html（390 竖屏横屏提示；竖屏可关闭继续，不写存档/不改路由）
  未改：B1/B2/B3/B4 素材；B5 加载页；路由与存档 key；main / integration
证据：
  docs/review/w7/B7/before/（基线 1440+390 截图与 audit.json）
  docs/review/w7/B7/after/（改后 1440+390 截图与 audit.json）
  docs/review/w7/B7/shots-390/（最终 20 张 390×844）
  docs/review/w7/B7/gates/（门禁与回归日志）
  docs/review/w7/B7/verify-before.log / verify-after.log
报告：docs/handoff/REPORT_W7-B7.md
复跑：
  python3 deliver/W7-B7/verify_b7.py --out docs/review/w7/B7/after --label after
  python3 deliver/W7-B7/capture_shots.py
