# REPORT W7-E7 · 内容 QA（新卡 30 + 人物 12 + 回响 14 + 结局页 12）

> 2026-12-19 · W7-E7 · 交付分支 `deliver/W7-E7` · 基线 `lingxu/integration@b00c2f2`
> 派单原文：`main@b348172` `docs/handoff/DISPATCH_W7_BRILLIANT.md` §3 W7-E7；口径：`RULINGS_2026-12-18`（含 R-18-08）。
> **碰热文件**：仅 `src/data_events_ext15.js`（E1 30 张正文/选项/结果文案 24 行、30 处文本修复；未动字段、数值、判定、排期）。未改 `src/life.js`、`src/scenes.js`、`scripts/validate-content.mjs`、路由、存档 key、版本号；未新增系统字段/人物/物品/修为来源。
> 未 push `integration`/`main`，未 force；未重复 E1/E4/E5 已就绪内容；E7 修复均为原卡内文句校正，不新增桥段，与 E1/E4/E5 三批桥段保持错开。

## 给用户的三行话

- 交了：**134 项内容 QA 逐项矩阵**（E1 高光 30 张 + E5 核心 12 人/48 张 + E4 回响 14 链/44 张 + 结局页 12 项），**落地 30 处 E1 文本修复** + **8 处 E4/E5 就绪分支补丁**（`deliver/W7-E7/patches/`，未改其分支文件）；**60 张 1440×900 / 390×844 实机截图**、**40 世 / 300 世出现率**已出；`validate-content` **ERROR 0 · WARN 2**、`test-first-hour` **88/0/1**、`test-endings` **99**、`test-ledger` **222**、`check-chain` 0 FAIL、`audit-cards` **30/30 PASS**。
- 口径/边界：只用既有字段；E1 修复全在 `src/data_events_ext15.js`（L31–L1149，逐条见 `docs/review/w7/E7/qa-fixes.md`），不碰 `life.js` 排期；E4/E5 因尚未合入 integration，只做只读抽查并出可 `git apply --check` 的补丁；E2 终章页运行中，结局页按当前 integration 的 12 条 `ENDING_TALES` 抽查（12/12 PASS），待 E2 合入后复抽。
- 想请 lead 拍板：① E1 批次覆盖 40/300 世均 100%，但**单卡 40 世 ≥60% 为 0/30**（单卡 7.5%–45%、均值 26.9%；300 世均值 24.1%）——若硬按单卡 60% 需给 W7 高光卡开 `life.js` 专属排期，代价是挤占中段主拍/余拍槽位并可能拉高重复率，E7 未私自改，**待 lead 拍板**；② E4 40 世开头覆盖 11/14（78.6%）、回响链 9/14（64.3%），自然整世首世 3 年内 ≥2 条新链回响 0/40——若硬达 80% 需调开头轮转/到期优先，代价是旧链回声被挤后，**待 lead 拍板**；③ E5 就绪分支自带 `life.js` 专属排期（名场面 12 张排在主线前占 12 拍，余拍优先补 E5），代价见 E5 报告，E7 未再改 `life.js`；④ E5 名场面与三幕链存在「结果先行」时序风险（如先见到已套铁箍/已锔碗），需 E5 owner/lead 定是否加链状态条件；⑤ E4/E5 补丁是否由 lead 合入后应用，或由原作者吸收。

## 1. 内容 QA 范围与结果（逐项）

工具：`docs/review/w7/E7/tools/qa-audit.mjs`（只读；`--root` / `--scope=e1|e4|e5|endings`）。检查：字段白名单、id/标题、选项数、正文汉字区间、禁词表、卡内重复句、性别称谓触发词、实读时长估算（300 汉字/分）。人工复读另见 `docs/review/w7/E7/qa-fixes.md`。

| 类别 | 抽查对象 | 自动/逐项 | 人工发现 | 处理 |
|---|---|---:|---:|---|
| 新卡 30 | E1 `a2e15_*` 30 张（已在本基线） | 30/30 PASS | 30 处文本问题 | **本分支已修 30 处**（`src/data_events_ext15.js`） |
| 人物 12 | E5 12 人 / 48 张（`deliver/W7-E5` 只读） | 48/48 PASS | 5 处文本 + 分支依赖口径风险 | 5 处出 patch；风险列待 lead |
| 回响 14 | E4 14 链 / 44 张（`deliver/W7-E4` 只读） | 44/44 PASS | 3 处文本 | 3 处出 patch |
| 结局页 12 | 当前 integration `ENDING_TALES` 12 项 | 12/12 PASS | 0 处 | 未改 `life.js`（E2 在跑） |
| **合计** | **134 项** | **134/134 自动扫描 PASS** | **38 处** | **30 处本分支落地 + 8 处就绪分支补丁** |

- E1 修后：body 汉字 **15522**（单张 501–551）、整卡 **21924**（700–774）；实读估算 100–110 秒/张；分组 山门 6 / 剑冢 7 / 后山 6 / 渡劫 6 / 暮年 5。
- E5 修前基线：名场面正文 6422 汉字（507–606），三幕链正文 4188；E5 自动审计 12/12 链 3 年内闭合、48/48。
- E4 修前基线：14 链 44 卡，孤链 3 年内 ≥2 回响 14/14。
- 结局页：判词各 3 条 + 尾声 + sceneName 齐全，84–126 汉字，实读估算 17–25 秒。

## 2. 修复清单（摘要，逐条改前/改后见 `qa-fixes.md`）

**A. E1 本分支落地 30 处（`src/data_events_ext15.js`）**——类别覆盖错字/口径矛盾/禁词与总结句/称谓/性别代词/重复/时长：
- 性别代词：`hill_cliff_herb`「说**师姐**先下」→「说**你**先下」（玩家 `l.gender` 未定，不能假定女）。
- 称谓：`gate_roster`「**他**按手印用的朱泥」→「**你**」；`sword_stone_hand`「守剑的婢女」→「**守剑婢**」（与既有角色称谓一致）。
- 口径矛盾：`sword_bury`「无鞘剑」与后文剑鞘冲突→「旧剑」；脚夫「他留了」→「他没动」；`sword_splinter`「接好的剑」与「接不上只能打短刃」冲突→「改好的短刃」；`hill_well` 正文有井水、选项却「井底没有水」→「水只到脚踝」；`hill_lantern`「人莫回头」却「回头看了看」→「低头看了看」；`hill_flute` 选项「喊一声」结果「喊了两声」→「一声」；`trib_lend_sword`「拿命赔」与借据「两年工钱赔」统一；`trib_rain_pool`「三只草鞋里有一双鞋底」→「有两只」。
- 错字/病句：`gate_frost_bell`「齿咬上去」→「拿牙咬上去」；`sword_night_song`「歪脖子松倒了一扫帚」→「断了一枝」；`trib_thunder_self`「一会儿老一会儿小」→「一会儿老一会儿少」；`old_papers`「认得不认得的名字」→「认得和不认得的」；`gate_knock`「姓什么记不清了」→「那人姓什么记不清了」。
- 物象/数字：`gate_step`「第897/896级」→「第八百九十七/八十六级」；`hill_pool`「舀一瓢」与竹筒不符→「舀一筒」；`hill_pool` 剑鞘先“拿”后“解下”连续性修正；`old_tea` 铜钱补「褪色红绳穿着」以接选项「穿回红绳」；`old_blank_page`「半块干墨」→「半砚残墨」以接「笔尖蘸墨」；`trib_lend_sword`「借条」→「借雷契」。
- 重复/时长：`gate_step` 香脚/断香合并；`hill_stone_room` 结尾“石室外风”两句合并；`hill_flute` “同门说过/药篓破洞”合并；均补具体物象保持 body 501+ 汉字。
- 禁总结句：`old_blank_page`「你觉得这一页没那么空了」→「封皮上的浆糊印硌了一下掌心」；`old_sword`「剑跟人一样，老了就老了…」→「他拿斧背敲了敲石凳腿，说埋了就埋了，别立牌，省得有人来撬」。

**B. E4 就绪分支补丁 3 处**（`deliver/W7-E7/patches/W7-E4-qa-fixes.patch`，`git apply --check` 通过）：
- `lg_muchi_open` 开头补「红底下露出一道旧刻痕」，接回响 2「尺尾的刻痕」；`yusan` 回响 2 雨停后改「伞面上的存水顺着伞沿滴下来」；`lg_zhusha_open` 选项 2 补「摊主找回余下几文」。

**C. E5 就绪分支补丁 5 处**（`deliver/W7-E7/patches/W7-E5-qa-fixes.patch`，`git apply --check` 通过）：
- `w75_jiangyi` 开头布包内「旧银簪」与发间银簪重复→「旧木梳」；同卡选项 3 扣 1 灵石仅“问价”→补“请师傅到门口、付跑腿钱”；`w75_swordmaid`「这周」→「上半个月」；`lg_e5xiao_open` / `lg_e5jiangheng_open` 文价（五文/六文）与 1 灵石结果补“押 1 块灵石、找回余下几文”。

**D. 未擅自改、留 lead/E5 owner**：E5 名场面 `w75_baitang` / `w75_xiao` / `w75_jiangyi` / `w75_zongzhu` / `w75_jiangheng` / `w75_peiqi` 默认三幕链已完成（结果先行风险）；`e5peiqi` 开头选项 2 已买箍、回响 1 又买 3 灵石箍的分支文案冲突。

## 3. 改动文件 + 行号

| 文件 | 类型 | 改动 |
|---|---|---|
| `src/data_events_ext15.js` | 文本修复 | 24 行改动、30 处文本点：L31、L109、L149、L189、L343、L384、L459、L510、L540、L574、L614、L651、L691、L711、L728、L742、L843、L881、L957、L1032、L1069、L1106、L1145、L1149（逐条见 `docs/review/w7/E7/qa-fixes.md` §1） |
| `docs/handoff/REPORT_W7-E7.md` | 新增 | 本报告 |
| `docs/review/w7/E7/*` | 新增证据 | `shots/` 60 张（30 卡 ×1440/390）、`shoot-result.json`、`ids.json`、`qa-matrix.md`、`qa-fixes.md`、`qa-{e1,e4,e5,endings}.{json,md}`、`cards.{json,md}`、`occurrence-{e1,e4,e5}-{40,300}.{txt,json}`、`SELFTEST.txt`、`logs/`、`tools/`（`qa-audit.mjs` / `shoot_cards.py`） |
| `deliver/W7-E7/*` | 新增交付 | 报告副本、`SELFTEST.txt`、`qa-matrix.md`、`qa-fixes.md`、`cards.json`、`occurrence-*.txt`、`shoot-result.json`、`patches/W7-E4-qa-fixes.patch`、`patches/W7-E5-qa-fixes.patch`、`manifest.txt` |

- 未改：`src/life.js`、`src/scenes.js`、`index.html`、`scripts/*`、`package.json`、路由表、`lingxu.save.v1` 存档 key、`PEOPLE`/`ITEMS`/修为源；未提交 `node_modules`/`dist`/`release`/凭据。

## 4. 门禁 / 自检（原始输出见 `docs/review/w7/E7/SELFTEST.txt` 与 `logs/`）

```text
$ node --check src/data_events_ext15.js
NODE_CHECK_OK

$ node scripts/validate-content.mjs
事件 717 · 心事 265 · 账本开头 42 · 回响链 46 · 人物 44
汇总：ERROR 0 · WARN 2
（WARN 2 为基线旧账：标题重复「丹房起火」、LEDGER_RETURNS.med 第一幕仅 1 个第二笔选项）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（Ⅲ-7 陈执事记忆点）

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1 …（退出码 0）

$ node docs/review/w7/E1/tools/audit-cards.mjs --json=docs/review/w7/E7/cards.json --md=docs/review/w7/E7/cards.md
cards=30 groups={"山门":6,"剑冢":7,"后山":6,"渡劫":6,"暮年":5} bodyCJK=15522 (501–551) totalCJK=21924 (700–774)
issues=0 NONE
PASS 30 / 30 · card checks ALL PASS

$ node docs/review/w7/E7/tools/qa-audit.mjs --scope=...（e1 / e4 / e5 / endings）
e1 30/30 · e4 44/44 · e5 48/48 · endings 12/12 · 合计 134/134 fail=0
```

## 5. 证据：实机截图 + 出现率

**实机截图（1440×900 / 390×844，共 60 张）**：走真实 `scenes.html` + `src/scenes.js`（临时静态服务，未改构建脚本；`window.__scene.card(card)` 渲染真实事件卡）。
```text
$ python3 docs/review/w7/E7/tools/shoot_cards.py --url http://127.0.0.1:8777/scenes.html --ids docs/review/w7/E7/ids.json --out docs/review/w7/E7
PASS 60 / FAIL 0
1440: pageErrors=0 cg404=0 extraHttpErrors=4
390: pageErrors=0 cg404=0 extraHttpErrors=4
```
- `docs/review/w7/E7/shots/01-a2e15_gate_roster-1440.jpg` … `30-a2e15_old_blank_page-390.jpg`；每张断言标题匹配、3 个可点选项、面板打开、横向溢出 0。
- `extraHttpErrors=4` 为基线瘦身仓既有缺失（`assets/hero/hero_face.png`、`shijing/abyss/dungeon/petal2d.html` 未放入临时静态目录），无新增 4xx/5xx、无 JS `pageerror`；`cg404=0`（B2 的 `assets/cg/w7-e*.jpg` 已在本基线）。

**出现率（40 世 / 300 世，固定种子；逐年 `drawEvent` + `drawSideEvent`，选项取省年/接账）**：

| 批次 | 40 世 | 300 世 | 说明 |
|---|---|---|---|
| E1 新卡 30（本分支复跑） | 覆盖 **30/30（100%）**；有任意 E1 卡 40/40 世；每世中位 8、最大 15；单卡均值 **26.9%**（7.5%–45%） | 覆盖 **30/30（100%）**；有任意 300/300 世；每世中位 7、最大 15；单卡均值 **24.1%**（15%–33%） | 单卡 ≥60%：**0/30**（40/300 世）；单卡 ≥15%：28/30（40 世）、29/30（300 世） |
| E4 回响 14 链（就绪分支复跑） | 有开头 11/40 世（27.5%）；开头覆盖 **11/14（78.6%）**；回响链覆盖 **9/14（64.3%）**；开头单卡均值 4.6%、回响单链均值 2.5% | 有开头 96/300 世（32%）；开头覆盖 **14/14（100%）**；回响链覆盖 **14/14（100%）**；开头均值 4.7%、回响均值 2.6% | 孤链夹具 14/14；自然整世首世前 3 年 ≥2 条新链回响 0/40、0/300 |
| E5 核心 12 人 48 张（就绪分支复跑） | 覆盖 **48/48（100%）**；40/40 世；单卡均值 **99.4%**（95%–100%）；12 人 `met` 100% | 覆盖 **48/48（100%）**；300/300 世；单卡均值 **98.6%**（91%–100%）；12 人 `met` 100% | 单卡 ≥60%：48/48；依赖 E5 分支自带专属排期 |

- 原始输出：`docs/review/w7/E7/occurrence-e1-40.{txt,json}`、`occurrence-e1-300.{txt,json}`、`occurrence-e4-40.{txt,json}`、`occurrence-e4-300.{txt,json}`、`occurrence-e5-40.{txt,json}`、`occurrence-e5-300.{txt,json}`。
- 工具：E1 `docs/review/w7/E1/tools/occurrence.mjs`；E4/E5 用各自交付分支 `docs/review/w7/E4/tools/occurrence.mjs`、`docs/review/w7/E5/tools/occurrence.mjs`（只读复跑，未改其分支）。
- E1/E4/E5 三批桥段互不重叠（E4/E5 报告已列错开；E7 30 处均为原句校正，未新增桥段）。

## 6. 已知限制 / 待 lead 拍板

1. **E1 单卡 40 世 ≥60% 未达（待 lead 拍板）**：批覆盖 100%、300 世均值 24.1%，但单卡最高 45%、最低 7.5%（40 世）。若要硬达单卡 60%，需在 `life.js` 给 W7-E1 专属权重/保底/独立抽卡槽；**代价**：挤占中段主拍（a2/a2e 池约 370 张）与余拍槽位、抬高同世重复、可能影响 `sim-pace`/`test-first-hour` 节奏，且需与 E5 排期共用 `life.js` lane。E7 按约束未改 `life.js`，**待 lead 拍板**。
2. **E4 自然排期早期可见度缺口（待 lead 拍板）**：40 世开头覆盖 11/14（78.6%）、回响链 9/14（64.3%），自然整世首世前 3 年 ≥2 条新链回响 0/40；孤链夹具 14/14 正常。若硬达 40 世 ≥80%，需调 `life.js` 开头轮转插入位置/到期优先；**代价**：旧 46 链开头与回响被挤后，已合入整合的账本节奏会变，**待 lead 拍板**。
3. **E5 专属排期代价（现状如实披露）**：E5 就绪分支已在 `life.js` 加 E5 专属排期（名场面 12 张排在主线前占 12 拍；余拍优先补 E5 到期回响/初遇/名场面；`ledgerEventFor` 增可选 `preferPrefix` 默认空）。这使 48 张单卡 40 世最低 95%，但代价是主线与旧账本被让拍；E7 未再改 `life.js`，仅提醒 lead 合入 E5 时一并评估。
4. **E5 名场面「结果先行」与 `e5peiqi` 分支文案**：名场面默认三幕链后段状态（铁箍/铜锔/新木柄/新门轴/新竹管），事件卡可能先于账本链弹出；`e5peiqi` 开头选项 2 已买箍、回响 1 仍再买 3 灵石箍。需 E5 owner/lead 定是否加链状态 `cond` 或拆文案（不宜 E7 越权改 E5 排期）。
5. **E4/E5 补丁未落到其分支**：E4/E5 尚未合入 integration，E7 不在本分支复制其内容；3+5 处补丁已放 `deliver/W7-E7/patches/` 并在 `deliver/W7-E4`/`deliver/W7-E5` 工作树 `git apply --check` 通过，是否应用由 lead/原作者定。
6. **结局页 12 项与 E2 并发**：E2「结局终章」在跑，本卡只抽查当前 integration 的 12 条 `ENDING_TALES`（12/12 PASS），未改 `life.js`；E2 合入后需按 `qa-audit.mjs --scope=endings` 复抽终章页/判词/时长。
7. **口径数字未改**：R-18-08 口径与 `metrics:gate` 常量由 lead 统一复算；本卡未改 `metrics-content.mjs` / 版本号 / 商店数字。

## 7. 交付与推送

- 分支：`deliver/W7-E7`（基线 `lingxu/integration@b00c2f2`）。
- 推送：`git -c credential.helper= -c core.askPass=/tmp/git-askpass.sh push https://github.com/Hangee-AI/xiuxian-assist.git HEAD:refs/heads/deliver/W7-E7` **成功**（未 force；未返回 403，无需走 bundle）。`ls-remote` 实测：`489a35a66ddf993f7c2c1a6b11f126ff5dcabb66 refs/heads/deliver/W7-E7`；`lingxu/integration` 仍 `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`，`main` 仍 `60b7e3abd7e160971e56ede01dc412d49b8c5a16`（本卡未改主线/整合分支）。内容+报告+证据提交：`489a35a6`（116 files changed）；本段回执为紧随其后的 docs 提交。
- 推送后已删除临时 `GIT_ASKPASS` 脚本，token 未写入报告、`.git/config` 或磁盘日志。
- 未 push `integration`/`main`，未 force，未改路由/存档 key；token 只经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；先清 credential.helper；用后删除）。

## 8. 复跑命令

```bash
node --check src/data_events_ext15.js
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node docs/review/w7/E1/tools/audit-cards.mjs --json=docs/review/w7/E7/cards.json --md=docs/review/w7/E7/cards.md
node docs/review/w7/E7/tools/qa-audit.mjs --root=/workspace/repo --scope=e1 --json=docs/review/w7/E7/qa-e1.json --md=docs/review/w7/E7/qa-e1.md
node docs/review/w7/E7/tools/qa-audit.mjs --root=/workspace/repo --scope=endings --json=docs/review/w7/E7/qa-endings.json --md=docs/review/w7/E7/qa-endings.md
node docs/review/w7/E1/tools/occurrence.mjs 40 a2e15 --json=docs/review/w7/E7/occurrence-e1-40.json
node docs/review/w7/E1/tools/occurrence.mjs 300 a2e15 --json=docs/review/w7/E7/occurrence-e1-300.json

# 实机截图（临时静态服务；Chrome + playwright）：
rm -rf /tmp/w7e7-serve && mkdir -p /tmp/w7e7-serve && cd /tmp/w7e7-serve
ln -sfn /workspace/repo/src src && ln -sfn /workspace/repo/public/assets assets
cp /workspace/repo/scenes.html /workspace/repo/package.json .
printf "import './src/scenes.js';\n" > scenes.js
python3 -m http.server 8777 --bind 127.0.0.1 &
python3 /workspace/repo/docs/review/w7/E7/tools/shoot_cards.py \
  --url http://127.0.0.1:8777/scenes.html --ids /workspace/repo/docs/review/w7/E7/ids.json --out /workspace/repo/docs/review/w7/E7

# E4/E5 只读审计与出现率（各自就绪分支工作树）：
# node docs/review/w7/E4/tools/occurrence.mjs 40 --json=.../occurrence-e4-40.json
# node docs/review/w7/E5/tools/occurrence.mjs 40 --json=.../occurrence-e5-40.json
```
