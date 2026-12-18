W7-A3 标题页 2.0
================
基线：lingxu/integration @ 2d1fa4f
分支：deliver/W7-A3
改动：index.html（标题页 2.0 样式/结构/首帧即时挂载）、src/main.js（三帧轮换/hover 音效/命簿内存档/旧链接兼容）、scripts/test-title-page.mjs（验收脚本）
证据：docs/review/w7/A3/（before/after 1920·1440·390、三帧与 hover、test-title-page.json、gates/*.log）
报告：docs/handoff/REPORT_W7-A3.md
未碰：scenes.html、src/style.css、src/scenes.js、路由与存档 key
复跑：npx vite build && node scripts/test-title-page.mjs
