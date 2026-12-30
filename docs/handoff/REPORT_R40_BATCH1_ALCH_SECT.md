# R-40 批 1 · 炼丹房 / 制符台 / 宗门改整屏原生页面

日期：2026-12-30 · 云端 VM · 分支 `relay/r35-a`（版本仍 `1.0.0-rc.16`，未上线）

## 改了什么

用户确认「按照你说的一个一个来」后，批 1 只处理上一轮点名的半弹窗页：炼丹房（含制符台）与宗门。

- **取消浮层纸页**：`src/scenes.js` `openPanel()` 给 `alchemy` / `fu` / `sect` 输出 `.scene-stage-page` + `.panel.scene-page`，不再是右下 `scene-sheet`（改前 1440 下是 `700×720` 纸页，390 下是 `370×608` 纸页；改后都铺满 `100dvw×100dvh`，场景图作底）。
- **炼丹房 / 制符台**：
  - 顶栏：印章「丹/符」+ 页名 + 副题，右上「返回舆图 Esc」；去掉每屏底部重复「收起」按钮。
  - 选方列表：不再套在整块半透明大卡里，改成整屏两栏——左栏丹方/符方双列清单，右栏「手上的料 / 丹匣·符囊 / 取材 / 提示」；页签改成金线文字页签，新手指引收成左侧竖线提示条。
  - 选火候 / 投料 / 蓄火 / 一笔画 / 开炉 / 结果：保留原交互与数值；操作台放到页面底部（通栏控制台，场景留在上方），去掉外壳大卡；选火候 4 档铺满可用宽度；手机端一列一档可读。
- **宗门**：
  - 改整屏山门页：顶部印章「宗」+ 当前身份/宗门 + 返回；桌面三栏构图——左栏位子/长老与徒弟、中央留给山门石阶并压竖排「灵墟山门」、右栏山门年景/出门历练/执事房差事，两栏用渐变侧幕与山景融合；手机端上下两段通栏滚动。
  - 覆盖未结丹（山门位子+原因）、可接位子（三个候选卡）、有长老无徒弟（徒弟候选）、有徒弟（徒弟信息/派遣）四类状态；所有 `data-elder/data-disc/data-mis/data-chore/data-travel` 交互不变。
  - 修了两处显示：位子说明 `duty` 末尾原有句号会拼出「。。」；徒弟候选年龄原样输出数组 `18,24`，改为「18–24 岁」。可执行按钮统一金底深字，避免浏览器默认灰按钮。
- **样式**：`scenes.html` 末尾新增 `<style id="r40-scene-pages">`，只作用于 `.scene-stage-page` / `.alch-page` / `.sect-page`，不改其它场景页（realm / tribulation / library / forest / zhen / cave / craft / seclude / mount / breakthrough 仍是旧 `scene-sheet`，下批继续）。
- 未改：数值、配方、存档 key、R-19 常量、内容/排期、旧图/旧 BGM/旧素材、斗法相关代码。

## 验证

- `npm run build:all`：exit 0。
- `npm run release:check`：全部通过（含 `test-alchemy` / `test-alchemy-feel` 等）。日志 `docs/review/r40-alch-sect/release-check.log`。
- `node scripts/validate-content.mjs`：ERROR 0 · WARN 2（既有）。日志 `validate-content.log`。
- `node scripts/test-first-hour.mjs`：87 PASS / 0 FAIL / WARN 2（既有）。日志 `test-first-hour.log`。
- `node scripts/qa-walk.mjs --vp 1440,390 --yearms 900 --maxiter 600`：**198 PASS / 0 FAIL**，连续游玩 `unknown=[]`。产物 `docs/review/r40-alch-sect/qa-walk/`。
- `R-40` 专用探针 `/tmp/r40-shots.mjs` + `/tmp/r40-probe.mjs`（1440×900 / 390×844）：
  - 改前：`.scene-sheet` 存在，纸页 `700×720` / `370×608`；改后 `sheet=false`，`.scene-page` 铺满 `1440×900` / `390×844`。
  - 炼丹房：页签切到制符台（标题「丹房 · 制符台」、`data-line=fu`）、选方→选火候→投料→蓄火流程可进、右上返回可关闭、0 pageerror。
  - 宗门：未结丹、有长老（丹峰执事+三名徒弟候选）、有徒弟（顾青）三种状态实拍，0 pageerror。
- 几何探针 `/tmp/r40-geometry.mjs`（1440/1366/1280/1024/900/820/390 × 炼丹房/制符台/宗门）：21 组全部 `bad=[]`（页面铺满视口、无横向溢出、顶栏品牌与返回不重叠、按钮不越界、0 pageerror）。结果 `docs/review/r40-alch-sect/geometry.json`。

## 证据

- 改前：`docs/review/r40-alch-sect/before/{1440,390}-{alchemy-list,alchemy-heat,fu-list,sect}.png`
- 改后：`docs/review/r40-alch-sect/after/{1440,390}-{alchemy-list,alchemy-heat,fu-list,sect}.png`
- 流程/状态探针：`docs/review/r40-alch-sect/probe/`（`1440/390` × 投料、蓄火、宗门长老/徒弟；`820-sect.png`、`1024-alchemy.png`）
- 几何：`docs/review/r40-alch-sect/geometry.json`
- 日志与 QA：`docs/review/r40-alch-sect/{release-check,validate-content,test-first-hour,qa-walk}.log`、`qa-walk/qa-walk-result.json`

## 如实说 / 未做

- 本轮只做了批 1（炼丹房/制符台、宗门）；其余仍是 `scene-sheet` 的地点交互页（灵田/剑冢/秘境/渡劫/藏书阁/迷雾森林/阵盘/洞府/炼器/闭关/坐骑/破境等）未动，等用户逐项确认后再继续。
- 宗门长老/徒弟状态用种子存档注入验证了三种展示态，未跑完整「结丹接位→收徒→派遣」长链真实点击（相关断言与状态机未改）。
- 版本仍 `1.0.0-rc.16`，线上仍 `rc.15`，未推送、未跑 `verify-live`。
- 下一步队列仍按上一轮商定的顺序：年度行动 → 事件卡 → 底栏。
