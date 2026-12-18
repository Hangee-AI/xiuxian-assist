W7-B8F 标题页三帧接 B1 主视觉 + B8 一致性 P0 收口
================================================
基线：lingxu/integration @ b00c2f2
分支：deliver/W7-B8F
范围：只换标题页三帧图片引用（B1 资产只读不改图）；三帧切换 / 7.2s 交叉淡入 / 9.2s 慢推时序未改；未改路由与存档 key。
改动：
- index.html：首帧「山门」改引 public/assets/art/w7/keyart-title-{16x9,9x16}.{webp,jpg}；顶部加 W7-B8F 标注段。
- src/main.js：云游 / 后山两帧改引 keyart-yujian / keyart-backhill（横 16x9 + 竖 9x16，WebP/JPG）；顶部加 W7-B8F 标注段。
- scripts/release-check.mjs：主视觉 keyart 校验口径纳入 assets/art/w7（B1 12 文件 + 旧 keyart-v3-a 5 文件保留校验）。
- scripts/publish.sh：dist-share / 发布树纳入 assets/art，显式覆盖同步 12 个 B1 文件。
- P0 核实：B8 审计 P0 9 条（均「标题页还旧素材」，owner W7-A3/lead）；基线 9/9 文件仍在、标题页直接引用 8 个，已全部换引用，修复后标题页旧引用 0；第 9 条 forest-v3.jpg 非标题页引用（旧场景 P1，归 B5/B6）保留未删。
交付物：
- deliver/W7-B8F/README.txt（本文件）
- deliver/W7-B8F/result.json（机器可读结果）
- deliver/W7-B8F/p0-verification.json / .md（P0 逐条核实）
- deliver/W7-B8F/verify_w7_b8f.mjs（自检脚本：node deliver/W7-B8F/verify_w7_b8f.mjs）
- deliver/W7-B8F/capture-title.mjs（1920 / 390 标题页截图脚本）
证据（docs/review/w7/B8F/）：
- before-1920x1080.png / after-1920x1080.png（1920 before/after）
- after-1920x1080-frame-yun.png / after-1920x1080-frame-back.png（三帧 1920 实拍）
- after-390x844.png（竖版 9x16 生效实拍）
- test-title-page.json（31 PASS / 0 FAIL）
- p0-verification.md / .json
- gates/（node-check / validate-content / test-title-page / test-first-hour / check-chain / build-all / release-check / verify-w7-b8f 日志）
报告：docs/handoff/REPORT_W7-B8F.md
门禁：node --check 776/0 · validate-content ERROR 0 WARN 2 · test-title-page 31/0 · test-first-hour 88/0/1 · check-chain OK · build:all exit 0 · release:check 全部通过 · verify_w7_b8f 12/0
未推送 integration / main，未 force；token 仅经临时 GIT_ASKPASS（Username→x-access-token，Password→token；先清 credential.helper）。
