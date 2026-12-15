# REPORT_P-10 · 社区运营与活动方案

## 给用户的三行话（请转给 lead）
- 交了：`docs/packaging/P-10-community.md`——渠道矩阵、试玩招募/问卷/访谈脚本、反馈分类与闭环、以 Next Fest（2027-06-14 官方场次）为锚的活动排期、KPI 三段、客服 SOP。
- 自检：本卡只出文档，未改源码；`node --check src/life.js|scenes.js|main.js|pano.js` 全 OK，`node scripts/sim-events.mjs 40` 正常（64 种/世 64 次），原始输出见 §2。
- 想请 lead 定：渠道账号归属（个人号 vs 官方号）、是否开 Discord、试玩流程（手工发链接 vs Steam Playtest）、Next Fest 目标场次、反馈表单承载（是否留联系方式）。

## 1. 已交内容
| 章节 | 内容 | 可直接用吗 |
|---|---|---|
| §0 | 现状事实表（能玩什么/没有什么） | 是，每条带依据 |
| §1 | 三段 KPI（试玩 / Demo+Next Fest / 发售后 30 天） | 是，阈值标注来源 |
| §2 | 7 个渠道 + 做什么/频率 | 是 |
| §3 | 招募短文案、长文案、样本结构、60 分钟流程、8 题问卷、3 个访谈问题 | 复制改日期即可用 |
| §4 | 反馈表字段、5 类分类与 SLA、公开 bug 列表规范 | 是 |
| §5 | 8 阶段活动排期（含 Next Fest 官方日期） | 是（有依赖卡的地方已标） |
| §6 | 5 条 Devlog 选题 + 短视频结构 | 是 |
| §7 | 客服/舆情 SOP（含"不说"清单） | 是 |
| §8 | 合规与 AI 披露（等 P-02 口径） | 部分，披露措辞待 P-02 |
| §9 | 一人一周节奏 | 是 |

## 2. 自检原始输出
```
$ node --check src/life.js
OK
$ node --check src/scenes.js
OK
$ node --check src/main.js
OK
$ node --check src/pano.js
OK
```
```
$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 64，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```
事实核对：
```
$ node --input-type=module -e "import('./src/life.js').then(m=>console.log('minds',m.MINDS.length,'openers',m.LEDGER_OPENERS.length,'events',m.EVENTS.length,'story',m.STORY.length,'people',Object.keys(m.PEOPLE).length))"
minds 57 openers 8 events 282 story 18 people 28
```

## 3. 待定问题（待 lead 定）
1. 渠道账号归属与命名（个人号/官方号）。
2. 是否开 Discord（无英文版，建议暂不开）。
3. 试玩发放方式：手工发链接（现在）还是等 Steam Playtest（依赖 K-02/K-14）。
4. Next Fest 目标场次：2027-06-14（官方）；若 Demo 未就绪是否等 10 月（官方未公布日期）。
5. 反馈表单承载与隐私口径（需与 P-02 一致）。
6. 是否对外公开"一世 31 卡/20–30 分钟"这类体量数字。

## 4. 改动文件清单
- `docs/packaging/P-10-community.md`（新增）
- `out/P-10/docs/packaging/P-10-community.md`（镜像）
- `out/P-10/REPORT_P-10.md`（本报告）
- 未改任何源码/页面/scripts。

## 5. 未做的事
- 未注册账号、未建群、未联系媒体/UP 主/发行。
- 未定发售日期；未引用任何未公开数据。
- 未做表单落地页（只给字段与问卷题干）。
