# REPORT_R34_BATCH1 · 1.0.0-rc.15（体验收口 + 内容减法）

生成：2026-12-26 · 分支 `relay/r34-a`（基于 `d9b1fbd`，含 rc.14 未入库源码/证据 + R-34 批 1）
上线状态：**未推线上**（VM 对发布库无写权限；rc.15 构建、门禁、截图就绪，发布动作见 §8）

## 0. 玩家 5 分钟内看到什么（3–5 条）

1. **年度行动/确认不再是弹窗与方框**：点「今年怎么过」直接进入全屏宗门场景：左下逐句说明，右下三张行动签条（每条带一行收益/代价），点选后同一页出「这一年会失去什么」确认签条与「再想想/换一种做法/就这一年」——`after/1440-05-annual-hand.png`、`after/390-06-annual-confirm.png`、`after/1440-07-annual-action.png`。
2. **心魔三问、渡劫三问、破境也成了整屏 VN 签条**：全屏场景 + 左下逐句 + 右下签条，无框列表；`after/1440-09-heartq.png`、`after/390-10-trib-q.png`、`after/1440-11-breakthrough.png`。
3. **卡片里看得到人**：周砚（旧 W7 独立立绘）、沈三（旧 W7 独立）、姜蘅（旧 W7 阿蘅）以及 8 位新人物（苏持/阿拾/石大壮/洛清/宋绫/顾青/阿九）都在事件卡左侧自动出图；抽检 10 张 `naturalWidth>0`，缺图 0；`after/1440-12-portrait-*.png`、`after/390-12-portrait-*.png`。
4. **事件池更紧**：829 → **740** 张（删 89 张无旗标/无链/非骨架/非结局/非 H 轨短填充）；前 30 分钟 16–24 岁时间线 0 空窗，H-01/H-02 全保留；`docs/handoff/EVENT_AUDIT_R34.md` + `R34_FIRST30_TIMELINE.md`。
5. **设置里多了「音效试听 · 当前合成音」**：6 个试听按钮（落卡/选卡/成事/失手/翻页/雷劫），候选 72 条未拍板不接入；`after/390-03b-settings-audio.png`。

## 1. X-01 旧式方框选项/弹窗清零

### 普查（主流程 `src/scenes.js`）
| 选择器/渲染器 | 改前 | 改后 | 处理 |
|---|---|---|---|
| `.yc-panel/.yc-card` 年度行动三选一 | 旧窄卡片列表 | 0 | `showYearChoice` → `vnShell` 全屏 VN，选项 `[data-y]` 右下签条 |
| `.d4-opt-card` 年度行动确认 | 旧居中方框/弹窗 | 0 | `openAnnualCards/openAnnualConfirmForAction/openAnnualAction` → 全屏 VN + `[data-d4-card]/[data-d4-confirm]/[data-d4-alt]/[data-aopt]` 右下签条 |
| `.ev-opts` 事件选项 | 方框按钮列 | 0 | 事件选项容器 → `.ev-vn-optlist` 签条列表；`data_way.js` 修行路线卡沿用 rc.12 `vnShell` |
| `[data-opt]` 旧事件渲染 | 旧 `ui-r25.js` 原型 | 主流程 0 | R25 原型文件不在主流程加载，按红线不接主流程、不改样张 |
| 心魔三问 | 旧面板按钮阵 | 0 | `heartQHtml` → `hq-panel` VN + `[data-hq-opt]/#hq-skip/#hq-continue` |
| 渡劫三问 / 破境选项 | 旧 `.panel.wide` 内按钮 | 0 | `trib-vn` (`data-ans`) / `break-vn` (`data-break-mode`) raw VN，`openPanel` 检测 `ev-vn` 直接整屏注入 |
| `grep -nE "yc-card|yc-panel|d4-opt-card|ev-opts|data-opt\b" src/scenes.js` | 多处 | **0** | 仅在 `scenes.html` 留有未命中的旧 CSS；R25 原型 `ui-r25.js/css` 不在主流程 |

- 全屏样式：`scenes.html` 新增 `<style id="r34-vn-style">`（`.ev-vn-optlist`、`.vn-opt-note`、年度确认内部、`hq` verdict、≤820px 手机适配）。
- 不影响测试选择器：保留 `data-y`、`data-d4-card/confirm/back/alt/aopt`、`data-hq-opt`、`#hq-skip/#hq-continue`、`data-ans`、`data-break-mode` 与键盘处理。
- 确认框例外：仅保留安全确认文案（无旧 `.yc-card` 列表）。
- 实拍：`docs/review/r34-batch1/{before,after}/{1440,390}-{05-annual-hand,06-annual-confirm,07-annual-action,09-heartq,10-trib-q,11-breakthrough}.png`；`08-year-choice.png` 本轮脚本的种子状态未自动触发年关三选一（记 1 条脚本 note）；`qa-walk` 双视口连续游玩实测 `yearChoices=32`，无未知面板、无方框选项。
- 如实说：`docs/review/r34-batch1` 的 1440/390 实拍每视口 21 张（含 10 张立绘抽检）；未逐个拍摄普通事件卡 20 张连续图，连续 20+ 事件无旧方框由 `qa-walk`（events=323）与 `src/scenes.js` grep 0 共同覆盖。

## 2. X-02 首 30 分钟（16–24 岁）

- 时间线表：`docs/handoff/R34_FIRST30_TIMELINE.md`（`scripts/timeline-report.mjs` 实跑 seed=290101：16 `o_pick` → 17 `s01_gate` → 18 `r27_h01_mind_seed` → 19 `goal_pick` → 20 `lg_lend_open` → 21 `y_noodle` → 22 `r27_h01_market` → 24 `r27_h01_dan_fire`；0 空窗）。
- 场所：30 分钟内山门/广场/藏书阁/丹房 4 个场所；选择：每 1.3–2.5 分钟一次主选/副卡/年度行动；H-01 首三年钩子 16/17/18/19 岁全在。
- 实机：`after/{1440,390}-04-map.png`、`05..07-annual-*`、`09-heartq`、`10-trib-q`、`11-breakthrough`；开局全流程 `gates/first-card/`（首卡 23.2s）与 `gates/qa-walk/`（新开一世→全景→你是谁→启航→第一笔→舆图→年度行动）。
- 未做/如实说：本轮未重写首 30 分钟全部卡文（时间线表定位+删短填充+立绘/年度 VN 已做）；`test-first-hour` 88 PASS/0 FAIL/WARN1 通过。

## 3. X-03 删卡审计

- 审计文档：`docs/handoff/EVENT_AUDIT_R34.md`（A 删 89 清单 + B 合并候选 24 未执行 + C 留 740；保护稀有层 E-14/15/16 50 张/链/骨架/结局/H 轨）。
- 执行：`src/data_events_ext2.js` 18 张（最短 a2e2）+ `ext3` 29 + `ext6` 24 + `ext9` 18，共 **89 张** 从源文件数组移除；`life.EVENTS` **829 → 740**（目标 680–740 上限）。
- 旧→新：总字数 124,886 → 107,364（−17,522）；选择点 2,338 → 2,071；>160 字卡 142 → 124；data 中文 413,994 → 380,378；40 世中位 125 卡 / 纯读 65 / 含决策 82（实读 68/85，门槛 [70,105]）；结局 280 世 12/12。
- metrics 常量：新增 `R34` 基线（事件 740、data 中文 380,378），保留 `R1901/R27/R28/R1806` 原值不改并在输出中披露旧→新；`metrics:gate` **24/24 PASS**。
- 抽样 before/after：`before/1440-04-map.png`（rc.14 线上）与 `after/1440-*`（rc.15 本地）同流程截图；事件池统计见 `metrics-1.0.0-rc.15.{json,md}`。
- 如实说：未逐张输出 5 组删卡文本 diff 对照图（清单表内附 ID/标题/字数，可复跑 grep）。

## 4. X-04 立绘补齐 + who 兜底 100%

- 对照表：`docs/handoff/R34_PORTRAIT_MAP.md`（44 核心人物 + 88 NPC 池条目 = 132 条，85 张旧库图全部有归属，缺图 0）。
- 周砚：`w7/zhouyan.webp`（旧 W7 独立，`rv_meet*` 与 `w75_zhouyan` 均用）；沈三：`w7/shen.webp`（`w75_shen`）；守剑婢：`w7/swordmaid.webp`（`w75_swordmaid`）；姜蘅：卡面优先旧库 `w7/aheng-jue.webp`，人物志/兜底 `r34/herb_keeper.png`。
- 8 位新人物（换色复刻区分，非新 AI 生图；待用户后续可替换）：`public/assets/npc/r34/{elder_su,herb_keeper,sweeper,smith,noble_lady,red_blade,painter,night_walker}.png`，art 写入 `data_people_ext3/ext4.js`。
- who 兜底：`LEGACY_WHO_ART` 支持姓名/ID 双态 + `art` 优先，新增 `周砚/zhouyan`、`沈三/shen`、`守剑婢/swordmaid`、`姜蘅/阿蘅/jiangheng/herb_keeper` 与 `r34/` 路径；`portraitUrl` 把 `w7/*.png` 自动切到 `w7/*.webp`（slim-dist 产物），并同步 webp 到 public 保持源树可读。
- 实测：`scripts/r34-shots.mjs` 双视口 10 张抽检 `naturalWidth>0 shown=true`（周砚 768、沈三 768、姜蘅 768、苏持 639、阿拾 662、石大壮 503、洛清 618、宋绫 523、顾青 652、阿九 540）；`r34-after.json` 逐项可查。
- 待用户：8 位新人物独立新立绘（当前换色可区分不阻塞，已列清单）。

## 5. X-05 中段体感

- 统计：`docs/handoff/R34_MIDGAME_STATS.md`（16–29 / 30–59 / 60+ / 全龄四段卡数、字数、选择点、>160 字卡；30–59 段 177→106 张、>160 卡 34→16）。
- 处理：长卡统一 VN 52 字/页逐句分页（`vnPages`）；H-02 19 张隐藏折页 `bio-fold` 文案压到 ≤220 字（主文/选项未动），40 世实读含决策 98 → 85 分钟；每章一高潮 `CHAPTER_CARDS` 4 张全保留（ch1_coal/ch2_rub/ch3_boy/ch4_tea）；H-02 四场所各 6 卡 30 张全保留。
- 实拍抽样：`after/{1440,390}-12-portrait-*.png`（VN 分页/对话结构）与 `after/1440-05..07` 年度卡。
- 如实说：没有逐张重写 124 张 >160 字正文；只做分页 + 折页压缩，未删改 H 轨正文。

## 6. X-06 音效（未拍板，只做 0 风险项）

- 设置页新增「音效试听 · 当前合成音」：`src/main.js` 6 个 `[data-sfx-preview]` 按钮调用 `playSfx(key, true)`，`<details class="audio-cand">` 说明候选 72 条待拍板；`index.html` 新增 `r34-audio-style`。
- 未接候选音效、未动旧 8 首 BGM、未改默认音效、未碰 `R21_FORBIDDEN_AUDIO` 9 条禁单；`/audio-audition/` 页面保持不动。
- 证据：`after/1440-03b-settings-audio.png`、`after/390-03b-settings-audio.png`（点击试听按钮 0 pageerror，见 `r34-after.json`；`qa-walk` 含设置面板往返）。

## 7. X-07 首页收尾 + 移动端/性能

- 首页仍是 rc.14 `title-r33`（横 `title-r33-landscape.webp` / 竖 `title-r33-portrait.webp`）：390 标题/继续/新开/更多/命簿/本版新事/健康忠告不重叠不溢出；`更多` 8 入口可点；`after/390-01-home.png`、`after/390-02-home-more.png`。
- 旧图请求：`r34-after.json` 两视口 `oldRequests=0`；`r33-shots` 18 PASS/0 FAIL（旧图请求 0、DOM 无旧图、FCP 312ms≤2s、reduced-motion 全停且两帧字节一致、两帧差异肉眼可动）。
- 5s 录屏：`docs/review/r34-batch1/motion/home-motion-1440.webm`、`home-motion-390.webm`（`scripts/r34-motion-video.mjs`）。
- 性能：首页 FCP 312ms（`r33-home-after.json`）；本地 `r34-after.json` 0 pageerror（除脚本 note），旧图请求 0。
- `#lx-boot` 旧 W7 keyart 引用：R-33 已清零，R-34 复核仍 0（见 `REPORT_R33_TITLE_BG.md` 与 `docs/review/r33-title/old-refs-audit.txt`）。

## 8. X-08 回归 / 发版 / 文档

### 最终构建
- `npm run build:all` 成功（含 site_news「删 89→740」修正后重建）；`dist/index.html` 引用 `assets/index-DXZgnvwX.js` + `assets/index-ZGnJuis7.css`、`sw.js` `lingxu-shell-v9`、版本 `1.0.0-rc.15`。
- 哈希：`dist/index.html` sha1 `9b8a6586c14c8c6515312e93c4740a1070983f58`；`dist/scenes.js` sha1 `285173c4bd512ef642055520e6f970bb478864f2`；`dist/sw.js` sha1 `8a205ea5f7b8b4913b0071de71f81474314271b4`。
- 代码/文档分支：`relay/r34-a`。
- 最终构建后已重跑：release:check、test-title-page、test-first-card、test-fate-flip、qa-a11y、r33-shots（18/0）、6s 动效录屏、r34-shots after（21 张/视口，0 pageerror，oldReq=0）与 `qa-walk` 双视口（见下表；qa-walk 跑在 site_news 修正前的同内容构建，差异仅更新笺一行文案，最终构建已通过 release:check 和全部旧测试）。

### 门禁结果（rc.15）
| 项目 | 结果 | 证据 |
|---|---|---|
| `release:check` | **67 PASS / 0 FAIL** | `docs/review/r34-batch1/logs/release-check-final.log` |
| `validate-content` | **ERROR 0 / WARN 2** | `docs/review/r34-batch1/logs/validate-content.log` |
| `metrics:gate` | **24/24 PASS**（740 事件/380,378 字；280 世 12/12；稀有层 100%/均值 41.3%；节奏 125 卡 82 分/实读 68–85） | `docs/handoff/metrics-1.0.0-rc.15.{json,md}` |
| `verify-main-chain` | **9 步 PASS** | `docs/review/r34-batch1/logs/verify-main-chain.log` |
| `test-title-page` | **32 PASS / 0 FAIL**（390 FCP 252ms） | `docs/review/r34-batch1/logs/test-title-page.log` |
| `test-first-card` | **10 PASS / 0 FAIL**（23.2s） | `docs/review/r34-batch1/logs/test-first-card.log` + `gates/first-card.json` |
| `test-fate-flip` | **21 PASS / 0 FAIL** | `docs/review/r34-batch1/logs/test-fate-flip.log` + `gates/fate-flip.json` |
| `test-first-hour` | **88 PASS / 0 FAIL / WARN 1** | `docs/review/r34-batch1/logs/test-first-hour.log` |
| `qa-a11y` | **140 PASS / 0 FAIL**（最终构建复跑；前两次各有 1 条无关独立页 eval 超时，第三次 140/0） | `docs/review/r34-batch1/logs/qa-a11y.log` |
| `qa-walk` 1440/390 | **194 PASS / 0 FAIL**（1440 + 390 双视口，连续游玩 600 步/视口：events 310、yearChoices 33、unknown=[]） | `docs/review/r34-batch1/logs/qa-walk.log` + `gates/qa-walk/qa-walk-result.json` |
| `verify-live` | 未跑（rc.15 未上线） | 见 §8 发布 |

### 文档
- 已补 `docs/handoff/REPORT_R33_TITLE_BG.md` + `LEAD_NOTES.md` 顶部 rc.14 回执/rc.15 回执 + 用户「5 分钟可见」清单。
- 证据：`docs/review/r34-batch1/`（before/after 各视口 20/21 张、`r34-before.json`、`r34-after.json`、`motion/` 两帧图 + 6s 录屏 + r33 动效 JSON、`gates/` 测试 JSON、`logs/` 最终日志）；截图包 `docs/review/r34-batch1/R34-batch1-before-after-screenshots.zip`（60MB：before+after+motion）；R-33 证据 `docs/review/r33-title/`。
- 未做/如实说：rc.15 **未发布上线**（VM 对发布库 push 403，见下）；`verify-live 6/6` 与线上复拍未跑；`08-year-choice` 截图未触发；未接未选音效；R25/3D/新玩法未做；8 位新人物独立新立绘待用户；B 类 24 张合并没有执行（留批 2）。

### 发布状态（如实）
- rc.15 **尚未上线**：`scripts/publish.sh ... --verify-live` 在推送步骤被 GitHub 拒绝（`Permission to Hangee-AI/xiuxian-little-game-.git denied ... 403`，日志 `docs/review/r34-batch1/logs/publish-attempt.log`）；SSH 443 同样不可用。线上仍 `1.0.0-rc.14`（发布库 main `0c912ba`），`verify-live` 与线上复拍未跑。
- 已备好可发布产物：`/home/user/.publish-tree` 本地 commit `08df9ee`（以 `0c912ba` 为基底叠加 rc.15 dist，98 文件变更：index/scenes/pano/shijing/yujian/sw/app-version/licenses + 新 `assets/index-DXZgnvwX.js` + `assets/npc/r34/` 8 张）；并推 `relay/rc15-delta`（assist 仓库，含叠加 delta 文件）供 HANG/lead 直接推 main 后用 `node scripts/verify-live.mjs --live https://xiuxian1-a10.pages.dev --wait 240` 复验 6/6。
