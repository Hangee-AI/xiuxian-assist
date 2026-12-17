# W5-simplify · I-07 减法与直觉走查（问题 → 改法 → 结果）

> 完整报告：`docs/handoff/REPORT_I-07.md`；before/after 截图：`docs/review/I-07/`（`deliver/I-07/shots/`）。

| # | 问题（玩家愣住/无用的地方） | 改法（删了什么） | 依据 | 结果 / 替代路径 |
|---|---|---|---|---|
| 1 | 旧底栏导航 `#nav` 永远 `display:none`，却还在后台建 12 个按钮 | 删 DOM/CSS/JS（`NAV`、12 按钮循环、`.on/.done` 刷新） | `display:none !important`；0 点击路径 | 画面无变化；改用舆图热点 + 底栏六行动 |
| 2 | 2D 主游戏没有 `#intro` 节点，旧入场视频初始化块还重复两遍 | 删 intro CSS + 重复 JS 块 + 3 处空守卫 + `?panel=intro` 残留 | `id="intro"` 在 scenes.html 为 0；`maybeOpenFatePrompt` 被排两次 | 无变化；序章视频留在标题/全景页 |
| 3 | 一个永远不存在的「静修」死监听 `#btn-seclude` | 删监听行 | 全仓 0 个 `id="btn-seclude"` | 无变化；底栏静修/洞府可用 |
| 4 | 岗位路人面板 `panelCast` 永远打不开（`data-cast` 无产出） | 删 `panelCast`、`data-cast` 绑定、`CAST_TAG_LINE` | 点击实际走 `data-person → panelPerson` | 无变化；人物栏点人仍开人物面板 |
| 5 | 更多抽屉「出门」与底栏「游历」重复表达出门 | 删 `#btn-travel` 按钮与监听 | 旧 `doTravel→sect.drawExpedition` vs 六行动 `travel`；G-01 已清旧按钮 | 更多 11→10；用底栏「游历」 |
| 6 | 左上角「实机掠影」浮动按钮被 `#spots` 盖住且与图鉴重复 | 删 `injectGalleryBtn` / `openGallery` / `#gal-btn` 样式 | `elementFromPoint` 命中 `#spots`；GALLERY 已在图鉴面板 94 格 | 无变化；图鉴→「CG 与实机掠影」 |
| 7 | 人物面板「图鉴」与 HUD「图鉴」同名却开两个页 | 删人物面板「图鉴」标签与 `.codex-tab` 样式 | HUD 开百册；百册内有 `data-cx-cg` | 人物标签 4→3；多一步到百册→掠影 |
| 8 | 设置页「打开存档页」重复命簿存档槽位 | 删设置存档块 + `panelSaves`/`SAVES_DESK` | 命簿页已有 3 槽位/备份/导出导入/清空 | 设置少一段；命簿页照常可用 |
| 9 | 死函数 `resolveRealmDemon` 与 `DEMONS` 无调用 | 删函数与常量 | 全仓仅定义 1 处，无调用/导出 | 无变化；心魔/斗法现存流程保留 |
| 10 | 旧版死样式大面积残留（斗法 v1 `.dl-*`、旧 `.lx-final-*`、旧 `#nav/#intro` 等） | 清 `scenes.html`、`style.css`、`scenes-mobile-fix.css` 0 引用选择器 | `scenes.html` 去样式后 + 全部 `src/**/*.js` 0 引用；v2 为 `.dc-*`/`lx-sheet` | 体积 −33,990 B（−3.68%）；界面无变化 |

**门禁**：validate ERROR 0 · ledger 222 · first-hour 88/0/1 · endings 99 · save 15 · goals 41 · yujian 39 · breaking 108 · heartdemon 75 · codex 80 · check-chain exit 0。
