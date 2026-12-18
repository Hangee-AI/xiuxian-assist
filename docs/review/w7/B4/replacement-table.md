# W7-B4 · 旧图标 → 新图标替换表与落位

- 新图标统一命名：`w7-<category>-<key>`（文件同名）
- 统一规范：`viewBox 0 0 32 32`、线宽 `1.75`、圆头圆角、透明底、线性 + 低透明填色；深色 / 高对比两套
- 运行时接入：`src/icons-w7.js`（内联 SVG，`currentColor` 随 `html[data-contrast="high"]` 切换）
- 资产归档：`public/assets/icons/w7/`（SVG / PNG / sprite）与 `deliver/W7-B4/icons/`（同源交付副本）

## 1. 命格 14（旧：单字字形 → 新：`w7-fate-*`）

落位：`src/scenes.js` 命格卡 `.fc-glyph` L9558、命格名录 `.fg-glyph` L9575、人物页命格行 L6445、图鉴命格条目 L9682、命格详情头 L9668；旧字形数据仍在 `src/data_fates.js`（L43 起 `glyph`），界面不再以字形作图标。

| # | 命格 | 旧字形 | 新图标 | 落位 |
|---:|---|---|---|---|
| 01 | 剑骨 | 剑 | `w7-fate-jiangu` | 命格卡 / 名录 / 图鉴 / 人物页 |
| 02 | 药人之体 | 药 | `w7-fate-yaoren` | 同上 |
| 03 | 天煞孤星 | 煞 | `w7-fate-tiansha` | 同上 |
| 04 | 福缘深厚 | 缘 | `w7-fate-fuyuan` | 同上 |
| 05 | 守财奴 | 财 | `w7-fate-shoucai` | 同上 |
| 06 | 残卷命格 | 卷 | `w7-fate-canjuan` | 同上 |
| 07 | 早慧 | 慧 | `w7-fate-zaohui` | 同上 |
| 08 | 晚成 | 晚 | `w7-fate-wancheng` | 同上 |
| 09 | 情种 | 情 | `w7-fate-qingzhong` | 同上 |
| 10 | 丹心 | 丹 | `w7-fate-danxin` | 同上 |
| 11 | 江湖客 | 客 | `w7-fate-jianghu` | 同上 |
| 12 | 苦修者 | 修 | `w7-fate-kuxiu` | 同上 |
| 13 | 无字命 | 无 | `w7-fate-wuzi` | 同上 |
| 14 | 承业 | 业 | `w7-fate-chengye` | 同上 |

## 2. 境界 4（旧：纯文字 / 无图标 → 新：`w7-realm-*`）

落位：底栏境界 `src/scenes.js` L1682（`updateDock`）、左上人物卡境界 L1341（`renderVitals`）、人物页境界行 L6517（`panelBio`）、成就分组 `src/achievements.js` L511。

| 旧入口 | 旧呈现 | 新图标 | 落位 |
|---|---|---|---|
| 练气（起始境） | 纯文字 | `w7-act-seclude`（静修吐纳） | 底栏 / 人物卡 / 人物页 |
| 筑基 | 纯文字 | `w7-realm-zhuji` | 同上 |
| 金丹 | 纯文字 | `w7-realm-jindan` | 同上 |
| 元婴 | 纯文字 | `w7-realm-yuanying` | 同上 |
| 化神 | 纯文字 | `w7-realm-huashen` | 同上 / 宗门入口 |

## 3. 行动 6（旧：单字字形 + 纯文字底栏 → 新：`w7-act-*`）

落位：底栏静态按钮 `scenes.html` L3972-3978（`data-w7-icon` 占位 + `src/scenes.js` L54 `hydrateW7Icons` 注入）；年度行动面板标题 `src/scenes.js` L1831；旧字形数据仍在 `src/data_actions.js`（`glyph: 静/游/访/营/探/养`），界面不再渲染。

| 行动 | 旧字形 | 新图标 | 落位 |
|---|---|---|---|
| 静修 | 静 | `w7-act-seclude` | 底栏按钮 / 年度行动面板 |
| 游历 | 游 | `w7-act-travel` | 同上 |
| 访友 | 访 | `w7-act-visit` | 同上 |
| 营生 | 营 | `w7-act-work` | 同上 |
| 探秘境 | 探 | `w7-act-explore` | 同上 |
| 休养 | 养 | `w7-act-rest` | 同上 |
| 破境（底栏追加按钮） | 无图标 | `w7-realm-zhuji` | `scenes.html` L3978 |

## 4. 账本 4 类（旧：纯文字标题 → 新：`w7-ledger-*`）

落位：因果面板分栏标题 + 每条账行 `src/scenes.js` L11129 / L11097；命簿总览「因果账」L9319。

| 账类 | 旧呈现 | 新图标 | 落位 |
|---|---|---|---|
| 借出去的钱（debt） | 纯文字 | `w7-ledger-debt` | 因果面板分栏 / 每条账 / 命簿总览 |
| 人情（favor） | 纯文字 | `w7-ledger-favor` | 同上 |
| 仇（grudge） | 纯文字 | `w7-ledger-grudge` | 同上 |
| 约（pact） | 纯文字 | `w7-ledger-pact` | 同上 / 顶栏「因果」按钮 |

## 5. 技能（旧：H-04R 位图 + 阵法纯文字 → 新：`w7-skill-*`）

落位：`src/scenes.js` `iconHtml()` L336（原 `H04R_ICONS` 位图引用改为 `w7SkillIcon`，保留 `lx-ico` 布局类）；`src/codex.js` `cxIcon()` L547；本事面板技能行 `src/scenes.js` L6266 / L6273 / L6285；神功条目 L6322（`w7-res-scroll`）。

| 旧图标 / 旧呈现 | 新图标 | 落位 |
|---|---|---|
| `h04r-icon-pill.png`（丹药位图） | `w7-skill-dan` | 炼丹房 / 储物袋 / 图鉴 / 丹药资源 |
| `h04r-icon-talisman.png`（符箓位图） | `w7-skill-fu` | 炼丹房制符 / 图鉴 / 护身符资源 |
| `h04r-icon-sword.png`（剑意位图） | `w7-skill-sword` | 斗法 / 人物页 / 图鉴 / 剑意文本 |
| 阵法（旧纯文字） | `w7-skill-zhen` | 本事面板 / 阵法入口 |

旧 PNG 保留于 `public/assets/npc/h04r/`（L-02 台账与 slim manifest 仍引用），主界面已不再请求。

## 6. 图鉴 10 类 + 新玩法 6 类（旧：无图标 → 新：`w7-codex-*` / 复用）

落位：`src/codex.js` `secHtml()` L596（分类摘要图标）、详情头 L611 / L619；`src/scenes.js` 命格单列 L9682；`src/icons-w7.js` `W7_CODEX` 映射。

| 图鉴类 | 新图标 | 备注 |
|---|---|---|
| 众生 | `w7-codex-people` | 新增双人剪影 |
| 知己 | `w7-fate-qingzhong` | 复用同心结 |
| 生死之交 | `w7-ledger-pact` | 复用符节 |
| 百妖 | `w7-codex-beast` | 兽面 |
| 方术 | `w7-skill-dan` | 复用丹道 |
| 残页 | `w7-res-scroll` | 复用横卷 |
| 道途 | `w7-act-travel` | 复用竹杖行囊 |
| 坐骑 | `w7-codex-mount` | 鹿首 |
| 结局 | `w7-fate-wuzi` | 复用无字碑 |
| 心事 | `w7-fate-danxin` | 复用丹心 |
| 斗法对手（新玩法） | `w7-skill-sword` | — |
| 丹符方（新玩法） | `w7-skill-fu` | — |
| 丹符产物（新玩法） | `w7-skill-dan` | — |
| 后山观景（新玩法） | `w7-act-explore` | — |
| 后山信物（新玩法） | `w7-res-tally` | — |
| 后山宝匣（新玩法） | `w7-res-material` | — |

## 7. 资源 7（旧：纯文字标签 → 新：图标）

落位：顶栏资源条 `src/scenes.js` L1390（`syncHud`）、人物页资源条 L6546（`panelBio`）；`src/icons-w7.js` `W7_RESOURCE` 映射。

| 资源 | 旧呈现 | 新图标 |
|---|---|---|
| 灵石 | 纯文字 | `w7-res-lingshi` |
| 丹药 | 纯文字 | `w7-skill-dan` |
| 护身符 | 纯文字 | `w7-skill-fu` |
| 草药 | 纯文字 | `w7-res-herb` |
| 信物 | 纯文字 | `w7-res-tally` |
| 材料 | 纯文字 | `w7-res-material` |
| 神功 | 纯文字 | `w7-res-scroll` |

## 8. 成就（旧：单字印 `ach-seal` + 分组无图标 → 新：分组图标 + 字形映射）

落位：`src/achievements.js` L505（已达成印面由旧单字改为 `w7AchIcon(a.icon, a.group, 20)`）、L511（分组头 `w7AchGroupIcon(g.id, 16)`）；`src/icons-w7.js` `W7_ACH_CHAR`（60 个旧字形映射）与 `W7_ACH_GROUP`。

| 成就分组（基线 7 组，覆盖卡面「5 类」口径） | 新图标 |
|---|---|
| 初入山门（start） | `w7-fate-jianghu` |
| 境界（rank） | `w7-realm-jindan` |
| 年月（years） | `w7-act-rest` |
| 收场（endings） | `w7-fate-wuzi` |
| 人间（bonds） | `w7-fate-qingzhong` |
| 跨世（meta） | `w7-fate-chengye` |
| 历练（play，G-10 新增） | `w7-act-explore` |

单条成就旧字形（`印/签/岁/剑/丹/心/账/路/基/金/婴/神/冠/立/惑/命/稀/碑/还/推/回/名/雷/出/井/灯/魔/传/缘/徒/长/骑/狱/深/死/载/世/六/斗/敌/炉/符/方/成/山/物/景/览/信/破/匣/册/新`）→ `W7_ACH_CHAR` 映射；未命中的字形按分组图标兜底。

## 9. 舆图符号（旧：`✦ ? 匣 门 殿 药` 字符 → 新图标）

落位：`src/realm_map.js` L727（`SYMBOL` 由字符改为图标名）、L809（格子渲染）、L931-932（图例）。

| 地图格 | 旧符号 | 新图标 |
|---|---|---|
| 信物 R | `✦` | `w7-res-tally` |
| 奇遇 Q | `?` | `w7-fate-fuyuan` |
| 遗物/宝匣 C | `匣` | `w7-res-material` |
| 出口 E | `门` | `w7-act-travel` |
| 内殿 B | `殿` | `w7-realm-huashen` |
| 灵草 H | `药` | `w7-res-herb` |

## 10. HUD / 底栏 / 更多抽屉静态入口

落位：`scenes.html` L3972-3978（底栏六行动+破境）、L4000-4005（顶栏人物/心事/因果/袋子/破境/入门）、L4011-4020（更多抽屉），由 `src/scenes.js` L54 `hydrateW7Icons()` 载入时注入 SVG。

| 旧入口（纯文字） | 新图标 |
|---|---|
| 人物 / 世人 | `w7-codex-people` |
| 心事 | `w7-fate-danxin` |
| 因果 / 命簿 | `w7-ledger-pact` |
| 袋子 / 材料 | `w7-res-material` |
| 破境 | `w7-realm-zhuji` |
| 入门 / 图鉴 | `w7-res-scroll` |
| 天时 | `w7-act-rest` |
| 宗门 | `w7-realm-huashen` |
| 坐骑 | `w7-codex-mount` |
| 后山秘境 · 寻物 | `w7-act-explore` |
| 御剑云游 | `w7-act-travel` |
| 成就 | `w7-res-tally` |

## 11. 未替换（残留待拍板）

- `src/scenes.js` L4347 炼丹火候四字（`文/武/猛/煨`）仍作文字印面，未列入 B4 八类；如需统一，可在 1.0.1 补 4 枚火候图标。
- `src/data_duel.js` 六式 `glyph`（`剑/守/势/符/丹/退`）当前界面未渲染；`src/icons-w7.js` 已预留 `W7_SKILL` 映射，接斗法面板时可直接用。
- `shijing.html` 关闭 `✕`、`walk.js` `✦`、`dungeon.html` 箭头/勾叉属子页与 3D 页，本卡未动（避免碰其他卡与路由）。
- `public/assets/npc/h04r/h04r-icon-*.png` 旧位图保留（L-02 台账 / slim manifest 仍引用），主界面已不加载；是否清理待 lead 拍板。
