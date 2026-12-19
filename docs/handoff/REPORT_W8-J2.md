结论：部分 PASS（入口回退/可玩/见闻与奖励单记账/390 触控/门禁均通过并留证；无 GPU 的 SwiftShader 下 3D 场景 ready 无法证明 ≤2.5s——FCP 1.16–1.26s，1920 默认 3D ready 31.4s；另原库缺 `petal3d.html`，已按 `src/petal3d/main.js` 的 DOM 契约重建，见 §2/§6）

# REPORT W8-J2 · 云游主入口回退到风回原 3D（petal3d）

> 日期：2026-12-19 · 卡：R-21 J2（1.0-rc.3 云游主入口回旧 + 可玩回来）
> 基线：`origin/deliver/R21-H1` tip `9425738baa43417068cc4cb67c5ebbebb0d70ed0` 与 `origin/deliver/R21-H3` tip `cf6db22` 合入同一工作树
> 分支：`deliver/W8-J2`；合入 commit `752cc0b80a4b610b17296458d789b92df804193b`
> 实现/证据 commit：`5f4f3fa9421b00fca70e6c23f34aa2d4413b0615`（随后仅追加本报告的回填 commit）
> 未 force、未推 main / lingxu/integration、未改版本号。

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| `petal3d.html`（新增） | **原库缺失根 `petal3d.html`**（`git log --all -- petal3d.html` 0 命中，`build-petal3d.mjs` 报 ENOENT）。按 `src/petal3d/main.js` 实际 DOM 契约重建完整页面：`game/hud/scr-start/pause/end/journal/help/minimap/compass/route-goal/trial-intro/combo/egg/whisper/boot`、全部 `hud-*`、`end-*`、`j-*`、`btn-*`、`swift-lock`、触控 `[data-touch]`；复用 petal2d 的暗青/暖金视觉体系，390 响应式 |
| `src/petal3d/main.js` | `goHome()` 按 `?from=scenes|realm|more` 回 `scenes.html?scene=map`，`from=index` 回标题；`canvas.setPointerCapture` 加 try/catch（合成指针/部分浏览器无活动捕获不报错） |
| `src/scenes.js`（**碰热文件·入口段**） | L6295 文案「御剑云游 · 风回原」；L6307–6312 附录文案/「风回原 3D · 御风」；L6418–6419 `openYujian` href → `./petal3d.html?from=${from}`（旧 `yujian.html` 仅留注释）；L6627 秘境附录 iframe → `./petal3d.html?from=lingxu2d&embed=1`；L9952–9956 主游戏启动时 `claimPetalReward(state)` 领取一次并保存；L10546 探测 `./petal3d.html` |
| `src/main.js`（**碰热文件·入口段**） | L722–727 说明附录文案/链接 `#about-yujian` → `./petal3d.html?from=index`；L914 `openYujianFromTitle()` → `./petal3d.html?from=index` |
| `index.html`（**碰热文件·入口段**） | L574 标题页云游首次提示文案「风回原 · 御剑…」 |
| `yujian.html`（**入口段**） | `<head>` 顶部入口段加入跳转：非 `?raw=1` 一律 `location.replace('./petal3d.html?...')`（保留 `from`，无则 `legacy`）；文件本体保留，J3/J4 可 `?raw=1` 查看旧 J-00 工程 |
| `docs/review/r21/J2/` | 三段对照、1920/390 截图、50.9s 录屏、入口/单记账/触控/计时/门禁证据 |

未动：`src/bgm.js`、`src/audio.js`、`scripts/publish.sh`、`src/prologue.js`、`src/yujian/*`、`src/petal/*`、`scripts/build-petal3d.mjs`（脚本本身已可用，未改）；未新增路由/存档 key；未把 `yujian.html` 删除。

## 2. 主入口回旧与可玩

- 标题页 `#menu-yujian` / `#title-yujian-open` / 说明 `#about-yujian` → `petal3d.html?from=index`
- 舆图/更多 `#btn-yujian` → `petal3d.html?from=more`；舆图 hotspot `act:yujian` → `petal3d.html?from=scenes`
- 秘境面板 `#realm-yujian` → `petal3d.html?from=realm`；附录 `#realm-petal` → 同页 iframe `petal3d.html?from=lingxu2d&embed=1`
- 旧 `yujian.html?from=…` → 自动跳 `petal3d.html?from=…`；`yujian.html?raw=1` 才留旧 J-00 页
- `scripts/build-petal3d.mjs` 实测 exit 0：`dist/petal3d.html + dist/petal3d.js (1544 KB)`；`petal3d.html` 引用 `./petal3d.js`，根/ dist 双产物生成正常
- 入口实测（`docs/review/r21/J2/entry-routes.json`）：
  - `title_menu` → `petal3d.html?from=index` ✅
  - `about_link` → `./petal3d.html?from=index` ✅
  - `yujian_redirect` → `petal3d.html?from=index` ✅
  - `scenes_more` → `petal3d.html?from=more` ✅
  - `realm_entry` → `petal3d.html?from=realm` ✅
  - `embed_src` → `./petal3d.html?from=lingxu2d&embed=1` ✅
- 可玩：标题→云游→开始→借风/俯仰飞行→落风结算页（录屏 `walkthrough-petal3d.mp4`，50.9s；原始 149.76s 按 0.34× 压缩标注）；无 pageError/console error/4xx。

## 3. 见闻/奖励统一走 petal 周上限、不双记账

- `petal3d` 落风只写 `lingxu.petal.save.v1`（6 风物 + 12 洞天）与 `lingxu.petal.reward.v1`（周上限 `lingshi 24 / wu 4 / herb 6 / charm 2`，单趟上限，pending 挂账）；不写 `lingxu.yujian.v1`。
- 主游戏领取：`scenes.js` 启动 `claimPetalReward(state)` + 关闭嵌入 iframe 时 `closePetalFrame()` 领取；`claimReward()` 领完清零 pending，重复调用返回 `null`。
- Node 验证（`docs/review/r21/J2/reward-test.txt`）：**8 PASS / 0 FAIL**
  - `settleRun` 写 pending（灵石 6/悟 1/药材 1/符 1）→ `claimPetalReward` 只加一次 → 第二次 `null` 且数值不变；
  - 连续 8 趟落风周上限封顶 `24/4/6/2`；
  - 旧 `yujian` 归来记录仅领一次（兼容旧档），与 petal 键互不触碰；petal 落盘不产生 `yujian` 键。
- 浏览器验证（`claim-check.json`）：注入 pending `5/1/2/1` → 启动 scenes 后 `lingshi 0→5 / wu 0→1 / herb 3→5 / charm 0→1`，pending 清零；刷新后数值不变（不再领）；`lingxu.yujian.v1` 为空。
- 两套入口并存：旧 `yujian.html` 非 `?raw=1` 直接跳 `petal3d.html`，不再产生新的 `lingxu.yujian.v1` 落地记录；因此同一趟只走 petal 周上限、只记一次。

## 4. 390 触控 / 1920 截图 / 计时

- 390×844（`mobile-check.json`、`mobile-default.json`）：无横向/纵向溢出（390/390、844/844）；起始页触控按钮隐藏、飞行中 5 个按钮全部可见（借风 76×76、收风 62×62、机位/见闻/停 56×56）；拖动 yaw -0.70→-0.757；合成 pointer 借风 `active=true` 且保持 `mode=fly`；可落风到结算页；0 error。
- 1920×1080 默认档截图：`shots/1920/petal3d-{start,fly,end}-1920.png`；390 截图：`shots/390/petal3d-{start,fly,end}-390.png`；1280 录屏分镜 `j2-{title,start,fly,end}-1280.png`。
- 计时：1920 默认 FCP **1260ms**；390 默认 FCP **1160ms**（均 ≤2.5s）；3D 场景 ready 墙钟 1920 默认 31.4s、390 默认 24.3s、960 `?q=low` 7.14s（无 GPU 的 SwiftShader 软渲染；真机 GPU 未在此环境验证，未虚报 ≤2.5s）。

## 5. 证据路径（`docs/review/r21/J2/`）

| 证据 | 路径 |
|---|---|
| 旧/现/改三段对照 | `compare/compare-old-rc2-after.jpg`（上=0.4.0 `old-petal3d.png` / 中=rc.2 `yujian/01-gate.png` / 下=改后 `petal3d-start-1920.png`） |
| 1920 / 390 截图 | `shots/1920/`、`shots/390/`、`j2-{title,start,fly,end}-1280.png` |
| 30–60s 录屏 | `walkthrough-petal3d.mp4`（50.9s，1280×720；标题→云游→风回原→飞行→落风） |
| 录屏日志 | `record-log.json`（时间点/里程/花瓣/结算/0 error） |
| 入口实测 | `entry-routes.json` |
| 单记账 | `reward-test.txt`、`claim-check.json` |
| 390 触控 | `mobile-check.json`、`mobile-default.json` |
| 计时 | `timing-1920.json`、`mobile-default.json` |
| 门禁 | `gates/node-check.log`、`validate-content.log`、`release-check.log`、`test-yujian.log`、`test-yujian-duel.log`、`test-w7-j00.log`、`test-shijing.log`、`build-petal3d.log` |

## 6. 命令结果

```text
$ node --check src/scenes.js && node --check src/main.js && node --check src/petal3d/main.js
NODE_CHECK_OK

$ node scripts/build-petal3d.mjs
✓ dist/petal3d.html + dist/petal3d.js (1544 KB)

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2（基线旧账）

$ node scripts/release-check.mjs
63 PASS / 0 FAIL · 全部通过

$ node scripts/test-yujian.mjs
J-01 云游接入：PASS 39 · FAIL 0

$ node scripts/test-yujian-duel.mjs
W7-D2 云游斗法：PASS 63 · FAIL 0

$ node scripts/test-shijing.mjs
===== 125 PASS / 0 FAIL =====

$ node scripts/test-w7-j00.mjs
W7-J00 三机位：PASS 63 · FAIL 1（FAIL：yujian.html 顶部 W7-J00 标注）
# 该失败为基线既有：H1 基线同样 63/1（原文件第 2 行是 W7-B5 注释，断言却要求第 2 行是 W7-J00）；本卡未改该注释顺序。
```

## 7. 已知残留 / 未做项

1. **原库缺 `petal3d.html`**：已重建壳并跑通构建/入口/飞行/落风/390；若后续拿到 0.4.0 原版 `petal3d.html`，可逐项比对 CSS/文案（玩法与 `src/petal3d/*` 未改）。
2. **3D 加载 ≤2.5s**：本环境无 GPU（SwiftShader），FCP 1.16–1.26s 达标，但 3D 场景 ready 墙钟 24–31s；未在真机 GPU 复测。
3. **旧 yujian 兼容**：`?raw=1` 仍可看旧 J-00 页；旧存档里已有的 `lingxu.yujian.v1` 落地记录仍走原一次性领取（不产生新记录、不双记账）。
4. **J3/J4 未做**：三锚点巨构、3D 破坏、五技能、落地 CG→山门全景属 J3/J4，本卡未铺开；`petal3d` 的 6 风物/12 洞天沿用旧数据。
5. **`test-w7-j00` 基线 1 FAIL** 如 §6 所述，非本卡引入。
