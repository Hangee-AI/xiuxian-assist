# REPORT_A-10 · 可读性 / 触控 / 无障碍 / 键位

> 2026-12-15 · 质量审计（A 轨）· 只报不改 · 快照 commit `2c02245` · 分支 `work/20261215`
> 方法：静态读 `scenes.html` / `src/scenes.js` 的 CSS 与事件绑定，按 deep-dive §7.4（`:337-344`）逐项对照；对比度用 WCAG 2.1 公式计算（底色取 `#0b0e14` 近似值，见 §2 注）。
> 原始输出：`out/A-10/audit.out.txt`、`out/A-10/SELFTEST.txt`。
> **限制**：沙箱无浏览器，390×844 真机、键盘走查、读屏实测均未做（A-03 同理跳过）。

---

## 给 lead 的三行话

- 交了：可读性/触控/键位/无障碍四张检查表 + 对比度计算表 + 触控目标尺寸实测（HUD 按钮 ≈24px 高）。
- 自检：`out/A-10/audit.out.txt` 全部静态证据；正文 14.5px（≤720px 时 13.5px）、HUD **15 个入口**（目标 ≤8）、`.ev-note` 对比度 **4.15:1**、`.ev-keyhint` **2.36:1**（AA 需 4.5:1）。
- 想请 lead 定：① 正文是否上调到 18px（会挤压卡片高度，需重排）；② HUD 是否收到 8 个以内；③ 字体栈 `Songti SC/STSong/SimSun` 在 Windows/Linux/Steam Deck 的回落是否要自带 subset 字体（现有 `NotoSerifSC-subset.woff2` 1.1MB）。

---

## 1. 检查表（对照 deep-dive §7.4）

| 项 | deep-dive 要求 | 现状 | 证据 | 结论 |
|---|---|---|---|---|
| 正文字号（1080p） | ≥18px | **14.5px**（`scenes.html:708`）；另有 `:1487` 再写一次 14.5px | `.ev-body { font-size: calc(14.5px * var(--fs-k,1)); line-height: 2.04 }` | ❌ 差 3.5px |
| 窄屏正文 | ≥16px 可读 | **13.5px**（`scenes.html:767`，≤720px） | `.ev-body { font-size: calc(13.5px * ...) }` | ❌ |
| 面板正文 | ≥18px | 14.5px → 15.5px（`scenes.html:229`、`:1469` 后写覆盖） | `.panel-text { font-size: calc(15.5px * var(--fs-k,1)) }` | ❌ |
| 行距 | ≥1.7 | **2.04**（事件卡）/ 1.95（面板） | `scenes.html:708`、`:229` | ✅ 达标 |
| 字号档 | 三档可调 | 三档，但幅度 **0.92 / 1.00 / 1.09** | `scenes.html:10-13` `html[data-fs]` | ⚠️ 幅度偏小（最大仅 +9%） |
| 对比度（正文） | ≥4.5:1 | **9.90:1**（事件正文） | 见 §2 计算表 | ✅ |
| 对比度（小字） | ≥4.5:1 | `.ev-note` **4.15:1**、`.ev-tail` **3.64:1**、`.ev-keyhint` **2.36:1** | `.ev-note` `scenes.html:711` opacity .5；`.ev-tail` `:839` .46；`.ev-keyhint` `:754` .32 | ❌ 三项不达 AA |
| HUD 入口数 | ≤8 | **15**（6 常驻 + 9 在"更多"） | `scenes.html:2459-2464`（人物/心事/因果/袋子/破境/更多）+ `:2469-2477`（入门/出门/天时/世人/宗门/坐骑/后山秘境/图鉴/命簿） | ❌ |
| 触控目标 | ≥40px | HUD 按钮 **≈24px 高**（`padding:4px 12px` + `font-size:11.5px`，`:542-546`）；`.btn` **≈38px**（`padding:10px 24px` + 13px，`:230-232`）；窄屏 `.ev-panel .btn` **≈35px**（`padding:9px 18px`，`:771`） | 同左 | ❌ 三项 <40 |
| 移动断点 | 390×844 实测 | 有 560/640/680/700/720/760/900 断点（`scenes.html:166/399/470/757/1010/1086/1106/1122`），**无 390 专档**；未实测 | 同上 | ⚠️ 待实测 |
| 减少动效 | 支持 | `prefers-reduced-motion` **11 处** | `scenes.html:64/400/691/733/745/893/899/1175/1198/…` | ✅ |
| 键盘全流程 | Tab/方向/Enter/Esc | Esc 全局（`scenes.js:366`、`:1646`、`:1720`）；卡片选项数字键/Enter（`scenes.js:5600`、`:5081`）；跳过开场任意键（`:6354`）；**`tabindex` 显式使用 0 处**（全靠原生 button） | 同左 | ⚠️ 能用，但无手柄/无"回看账簿" |
| 焦点可见 | 1px 以上可见 | `button:focus-visible` 与 `.btn:focus-visible` 各 1 条（`scenes.html:1437`、`:755`），`outline: 1px` | 同左 | ✅（1px 偏细） |
| 读屏语义 | 对话框/状态播报 | **`role="dialog"` 0 处**、**`aria-live` 0 处**、`aria-label` 仅 1 行（`scenes.html:2435` 的两个属性） | grep 计数 | ❌ 事件卡/面板对读屏是"一团 div" |
| 字体 | 可读、跨平台 | `Songti SC / STSong / SimSun`（`scenes.html:105/118/149/182`），系统字体栈 | 同左 | ⚠️ Windows SimSun 小字号差；Linux/Steam Deck 可能回落成黑体或方框 |

## 2. 对比度计算（WCAG 2.1，底色取 `#0b0e14`）

> 注：页面底 `#05070c`（`scenes.html:14/21`），卡片略亮；这里取中间值 `rgb(11,14,20)` 作保守估计，真实对比度会**略高于**下表。

| 元素 | 前景 | 不透明度 | 合成后 RGB | 对比度 | AA(4.5) |
|---|---|---|---|---|---|
| 事件标题 `.ev-title` | rgb(245,231,198) | 1.0 | 245,231,198 | **15.76:1** | ✅ |
| 事件正文 `.ev-body` | rgb(230,222,206) | 0.82 | 191,185,173 | **9.90:1** | ✅ |
| 面板正文 `.panel-text` | rgb(226,217,200) | 0.72 | 166,160,150 | **7.44:1** | ✅ |
| 卡片小字 `.ev-note` | rgb(226,217,200) | 0.50 | 119,116,110 | **4.15:1** | ❌ |
| 卡尾 `.ev-tail` | rgb(226,217,200) | 0.46 | 110,107,103 | **3.64:1** | ❌（11.5–12.5px 属小字） |
| 键位提示 `.ev-keyhint` | rgb(226,217,200) | 0.32 | 80,79,78 | **2.36:1** | ❌ |

计算命令（可复跑）：

```
node -e "const lin=c=>{c/=255;return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4)};const L=(r,g,b)=>0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);..."
```

## 3. HUD 入口实测（15 个，目标 ≤8）

常驻（`scenes.html:2459-2464`）：人物 / 心事 / 因果 / 袋子 / 破境 / 更多。
"更多"抽屉（`:2469-2477`）：入门 / 出门 / 天时 / 世人 / 宗门 / 坐骑 / 后山秘境 / 图鉴 / 命簿。
另有常驻独立按钮：静修一年（`:2437`）、入剑狱（`:2438`，条件显示）、出门走走（`:2439`，条件显示）、命簿低权重入口（`:2435` dock-next）。
→ 首屏可见交互入口 **≥7**，展开"更多"后 **15**。deep-dive `:339` 要求"常驻只留年/寿元/道行/境界 + 8 个以内"。

## 4. 键位与输入

| 场景 | 绑定 | 位置 |
|---|---|---|
| 关面板 / 关"更多" | `Escape` | `scenes.js:366`、`:1646`、`:1720`、`:5066` |
| 事件卡选项 | 数字键 + `Enter` | `scenes.js:5600`（`onPickKey`）、`:5081` |
| 跳过开场 | 任意键 | `scenes.js:6354` |
| 大限页/结局 | 仅按钮点击，无快捷键 | — |
| 方向键 | 仅有局部（`:792` 监听） | — |
| 手柄 | **无** | 全仓无 gamepad 代码 |

→ 键盘可达主流程（按钮原生可 Tab），但**无手柄支持**，与 deep-dive `:343`（补 Tab/空格/手柄）差距在手柄。

## 5. 无障碍语义

- `role="dialog"` / `aria-modal`：**0 处**。所有面板是 `div#panel` 动态 innerHTML（`scenes.js:8092` `panelRoot`），打开/关闭不移动焦点。
- `aria-live` / `role="status"`：**0 处**。`toast()` 的提示对读屏不可感知。
- `aria-label`：`scenes.html:2435` 一处（"下一步指引"/"直接前往"）；其余按钮靠可见文字。
- 焦点陷阱：`openPanel` 后未把焦点移入面板（`scenes.js:8092-8107` 只绑 click），Esc 关闭后焦点去向不明。
→ 结论：**视觉可用、读屏不可用**。若 1.0 要标"部分无障碍支持"，至少要补 `role="dialog"` + 焦点管理 + toast `aria-live`。

## 6. 自检原始输出

`out/A-10/audit.out.txt` 关键段（静态 grep，完整见文件）：

```
=== HUD 按钮 ===
2459:          <button id="btn-bio">人物</button>
2460:          <button id="btn-mind">心事</button>
2461:          <button id="btn-ledger">因果</button>
2462:          <button id="btn-bag">袋子</button>
2463:          <button id="btn-break">破境</button>
2464:          <button id="btn-more" class="more" ...>更多</button>
2469:          <button id="btn-guide">入门</button>
2470:          <button id="btn-travel">出门</button>
2471:          <button id="btn-world">天时</button>
2472:          <button id="btn-folk">世人</button>
2473:          <button id="btn-sect">宗门</button>
2474:          <button id="btn-mount">坐骑</button>
2475:          <button id="btn-shijing">后山秘境</button>
2476:          <button id="btn-codex">图鉴</button>
2477:          <button id="btn-archive">命簿</button>

=== 字号/行高 ===
      .ev-title { font-size: calc(22px * var(--fs-k, 1)); ... }
      .ev-body { font-size: calc(14.5px * var(--fs-k, 1)); line-height: 2.04; color: rgba(230, 222, 206, 0.82); ... }
      .ev-note { font-size: 11.5px; ... color: rgba(226,217,200,0.5); }
        .ev-body { font-size: calc(13.5px * var(--fs-k, 1)); line-height: 1.85; }
      .ev-keyhint { margin-top: 2px; font-size: 10.5px; letter-spacing: .12em; opacity: .32; }

=== media ===
scenes.html:64/166/399/400/470/691/733/745/757/761/893/899/1010/1086/1106/1122/1175/1198/1200/1201

=== 键盘 ===
366:document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setHudMore(false); });
792:document.addEventListener('keydown', (e) => {
1472:document.addEventListener('keydown', (e) => {
5081:  document.addEventListener('keydown', onKey);
5600:  document.addEventListener('keydown', onPickKey);
6354:  document.addEventListener('keydown', endOpening, { once: true });
```

```
=== focus-visible === 6
=== aria === 1
=== tabindex === 0
```

```
#hud-btns button {
  ... font-size: 11.5px; letter-spacing: 0.18em; padding: 4px 12px; border-radius: 999px; ...
}
.btn { ... padding: 10px 24px; margin-top: 16px; font-size: 13px; ... }
.ev-panel .btn { padding: 9px 18px; font-size: 13px; }
html[data-fs="small"] { --fs-k: 0.92; }
html[data-fs="large"] { --fs-k: 1.09; }
```

## 7. 改动文件清单

**源码 0 改动。** 新增：`out/A-10/audit.out.txt`、`out/A-10/SELFTEST.txt`、`out/A-10/REPORT_A-10.md`（证据由静态 grep + node 计算生成，命令见 SELFTEST）。

## 8. P0 / P1 清单

| 级别 | 项 | 现状 | 建议 |
|---|---|---|---|
| P0 | 正文 14.5px | 1080p 下偏小，与"阅读量 25 万字"目标冲突 | 上调至 17–18px，同时压正文行距到 1.85 以避免卡片溢出 |
| P0 | 触控目标 <40px | HUD 24px、卡片按钮 35–38px | 至少给 `min-height:44px` 的透明热区（视觉不变） |
| P0 | 小字对比度不达 AA | `.ev-note` 4.15、`.ev-tail` 3.64、`.ev-keyhint` 2.36 | 把不透明度提到 .62/.58/.5，或改纯色 |
| P1 | HUD 15 入口 | 与"认知负荷"直接相关 | 收到 8 个：人物/命簿/因果/袋子/图鉴 + 更多（其余 9 项收进"更多"二级） |
| P1 | 读屏语义缺失 | 0 role="dialog"、0 aria-live | 补 3 处最小改动（面板 role、toast aria-live、焦点移入/归还） |
| P1 | 字体栈 | Songti SC/SimSun，Linux/Steam Deck 回落不可控 | 用已带的 `NotoSerifSC-subset.woff2` 做 `@font-face` 兜底 |
| P2 | 字号档幅度小 | 0.92–1.09 | 改为 0.9 / 1.0 / 1.18 三档 |
| P2 | 无手柄 | — | 1.0 可选（deep-dive §4.3 P2） |

## 9. 待 lead 定 / 风险

1. **字号上调会改布局**：`.ev-body` 14.5→18 会挤掉卡片可视高度，需与 K-04（正文可读性）一起做，不能只改 CSS。
2. **对比度底色**：我用 `#0b0e14` 近似；lead 若要精确，需在实机取色（沙箱无浏览器）。
3. **390×844 未实测**：只有静态断点，无法确认是否横向滚动 / 卡片溢出。
4. **字体授权**：`NotoSerifSC-subset.woff2` 是 OFL（deep-dive 已确认），可安全兜底。
