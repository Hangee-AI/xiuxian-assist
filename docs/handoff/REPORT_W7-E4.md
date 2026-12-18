# REPORT W7-E4 · 回响链 46→60

> 2026-12-18 · W7-E4 · 交付分支 `deliver/W7-E4` · 基线 `lingxu/integration@2d1fa4f`
> **碰热文件**：`src/life.js`（L55 新增 1 行 import；L64-65 合并数组追加 `LEDGER_OPENERS_EXT26` / `LEDGER_RETURNS_EXT26`，未动排期/判定逻辑）；`scripts/validate-content.mjs`（L74 import、L658 扩展包清单，未改校验阈值）。新增数据文件 `src/data_ledger_ext26.js`（1956 行）。未改 `src/scenes.js`、`scenes.html`、`index.html`、路由、存档 key、版本号；未新增系统字段/人物/物品/修为来源。

## 给用户的三行话

- 交了：**新增 14 条回响链（46→60），共 44 张卡**（14 张开头 + 30 张回响；12 条两幕 + `zhiye` / `shiqing` 两条三幕），覆盖 14 位重点人物/地点：苏持、姜蘅、阿拾、石大壮、洛清、宋绫、顾青、阿九、符摊小妹、掌门、丹房婆婆、老执事、执尺长老、红姑；不写 `cg/artKey`、不占 B2 的 `w7-e1..e30`，与 E1 30 张高光卡桥段错开；88 张实机触发截图（44 卡 × 1440/390）已出。
- 自检：`node --check` 绿；`validate-content` **ERROR 0 · WARN 2**（事件 701 · 账本开头 56 · 回响链 60；56 链运行时闭合模拟 0 ERROR）；`test-first-hour` **88/0/1**；`test-endings` **99**；`check-chain` exit 0；`audit-cards` **44/44 PASS**（孤链 3 年内 ≥2 条回响 14/14）；`test-ledger` 222 PASS；`shoot_cards.py` **88 PASS / 0 FAIL**（`pageErrors=0`、横向溢出 0）。
- 想请 lead 定：① **自然排期下的早期可见度缺口（如实报）**：新链追加在 56 条开头队尾，40/300 世样本里新链批次覆盖 11/14 与 14/14（单卡均值 4.6%/4.7%），按「首世/任意 3 年窗口 ≥2 条新链回响」自然排期为 0/40；**孤链口径**（开头记账后 3 年内）14/14 达标。若必须自然排期硬达「40 世 ≥80%」，需 lead 定是否调 `life.js` 开头轮转/slot 排期（本卡按“只接线 data_ledger_ext*.js”未改排期）；② `metrics:gate` 的 R-18-06 常量仍是 687/46/42，本卡未改（新口径按 R-18-08 由 lead 统一复算：本分支事件 701 / 账本开头 56 / 回响链 60）。

## 1. 新增 14 条链（46→60）

| chain | 人物（who / name） | 地点 | 开头卡（年龄 · 场景） | 回响（2–3 张） | 账 kind |
|---|---|---|---|---|---|
| `jiezhi` | 姜蘅 `herb_keeper` / 药圃灵植师 | 药圃 | `lg_jiezhi_open` 嫁接口（18–55 · alchemy/forest/map） | 剪口 → 分株 | pact/favor |
| `tiepeng` | 石大壮 `smith` / 剑冢铁棚 | 剑冢 | `lg_tiepeng_open` 风箱漏气（20–60 · sword/map/gate） | 火色发白 → 开刃 | pact/favor |
| `yusan` | 阿拾 `sweeper` / 山门扫阶童 | 山门 | `lg_yusan_open` 檐下那把伞（18–55 · gate/plaza/map） | 伞柄上的名字 → 撑回檐下 | pact/favor |
| `zhiye` | 苏持 `elder_su` / 戒律堂首座 | 戒律堂 | `lg_zhiye_open` 值夜签（20–55 · plaza/gate/map） | 三更的梆子 → 没写名字的一页 → 签还回来（三幕） | pact/favor |
| `mingtie` | 洛清 `noble_lady` / 外宗来客 | 山门外 | `lg_mingtie_open` 名帖上那一行（20–55 · gate/plaza/map） | 旧界桩 → 回帖 | favor |
| `biaogi` | 宋绫 `red_blade` / 镖路红刀 | 山道 | `lg_biaogi_open` 红布镖旗（22–60 · map/gate/plaza） | 少了半箱 → 红布还回来 | pact/favor |
| `shiqing` | 顾青 `painter` / 山门外画师 | 画案 | `lg_shiqing_open` 半碟石青（20–55 · gate/plaza/map） | 像上的脸 → 空着的那段路 → 画案空了（三幕） | favor |
| `muxia` | 阿九 `night_walker` / 夜行送货人 | 门房/夜路 | `lg_muxia_open` 夜里的木匣（20–55 · gate/map/forest） | 收件人 → 近处的信 | pact/favor |
| `zhusha` | 符摊小妹 `fu_shopgirl` | 山道符摊 | `lg_zhusha_open` 一碟朱砂（18–55 · gate/map/plaza） | 墨浮了 → 空纸一卷 | favor |
| `duanyu` | 掌门 `zongzhu` | 主殿 | `lg_duanyu_open` 殿角漏雨（22–65 · plaza/gate/map） | 补瓦人的名字 → 雨停之后 | pact/favor |
| `luhui` | 丹房婆婆 `dan_granny` | 丹房灶边 | `lg_luhui_open` 一筐炉灰（20–60 · alchemy/forest/map） | 灰里的陶片 → 瓦罐满了 | favor |
| `shaishu` | 老执事 `lib_clerk` | 藏经阁 | `lg_shaishu_open` 阁前的竹席（20–60 · library/map/plaza） | 雨点落在书上 → 竹片补书 | pact/favor |
| `muchi` | 执尺长老 `measure_elder` | 测灵殿 | `lg_muchi_open` 乌木尺（20–55 · plaza/gate/map） | 量错的那一回 → 尺尾的刻痕 | pact/favor |
| `fenli` | 红姑 `steward` | 内门 | `lg_fenli_open` 少的一份（20–55 · plaza/gate/map） | 红纸包 → 腕上的木珠 | pact/favor |

- 合计 **14 条链 / 44 张卡**（14 开头 + 30 回响）；12 条两幕链，`zhiye`、`shiqing` 两条三幕（共用 `branch`）；每条链 2–3 张回响。
- 完整逐卡文本、选项、后果、孤链 3 年时序见 `docs/review/w7/E4/cards.md` / `cards.json`；交付副本 `deliver/W7-E4/cards.md` / `cards.json`。
- 字段：开头卡只用 `id/once/sig/scenes/ageMin/ageMax/title/body/opts`；回响只用 `title/branch/body/opts`；选项只用 `t/cond/res/fx`（开头加 `ledger:1`）；账本只用既有 `ledgerAdd { id, chain, kind, who, name, amount, due, scene, note, branch }`。无新增脚本/字段/物品；`addItem` 仅复用既有 `herb`，货币只走既有 `lingshi`。
- 每条卡都有具体物件、动作、价钱（麻布条/瓦盆/淬火桶/油纸三文/值夜签/蓝布条/三块灵石/银皮木匣/朱砂碟/铜盆/瓦罐碎砖/竹席浆糊/桐油/月例红纸包），无排比与总结句。

## 2. 与 E1 / 既有链的错开

- 与 `assistant/W7-E1` 的 30 张 `a2e15_*` 高光卡桥段全部避开：未写名册墨迹、锅底粥、钟绳、门缝布鞋、第九百级铜钱、池底玉扣、剑脊字、拓纸字、剑鞘信、石上指印、雨里换剑、剑鸣、断口缺口、井里敲、崖缝药、七步灯笼、半块干粮、水里左手、半笛、劈歪的雷、半炷香、雷光人、借剑引雷、石缝指骨、水洼雷、竹帚字、锈剑、没烧完的纸、碗底钱、空白页；新链桥段为嫁接口/风箱/旧伞/值夜/名帖/镖旗/画像/木匣/朱砂/漏雨/炉灰/晒书/乌木尺/月例。
- 不写 `cg` / `artKey`，不占 `w7-e1..e30` 与 B2 `assets/cg/w7-e*`；`audit-cards` 已断言本包卡面无 `cg/artKey` 字段。
- 与既有 46 链错开：未改 `data_ledger.js` / `data_ledger_ext..ext25` 任何旧链 id、文本、数值；`ledgerAdd` 的 `who` 全部使用既有 `PEOPLE` / `NPCS` id。

## 3. 改动文件 + 行号

| 文件 | 改动 |
|---|---|
| `src/data_ledger_ext26.js` | 新增 1956 行：`LEDGER_OPENERS_EXT26`（14 张）+ `LEDGER_RETURNS_EXT26`（14 链 / 30 张）；仅 import 既有 life helper（`ensure/ledgerAdd/ledgerSettle/addLingshi/spendLingshi/addItem/gainMerit/log/addFavor/spend`） |
| `src/life.js` | L55 import `LEDGER_OPENERS_EXT26, LEDGER_RETURNS_EXT26`；L64-65 追加进 `_LEDGER_EXT_OPENERS` / `_LEDGER_EXT_RETURNS`（仅接线） |
| `scripts/validate-content.mjs` | L74 `import * as LX26`；L658 ledgerFiles 清单追加 `data_ledger_ext26.js` |
| `docs/handoff/REPORT_W7-E4.md` | 本报告 |
| `docs/review/w7/E4/*` | 证据：44 卡 ×2 视口截图 88 张、`shoot-result.json`、`cards.json/md`、`occurrence-40/300.{txt,json}`、`ids.json`、`SELFTEST.txt`、`logs/`、`tools/`（`audit-cards.mjs`、`occurrence.mjs`、`shoot_cards.py`） |
| `deliver/W7-E4/*` | 报告副本、`data_ledger_ext26.js` 副本、`cards.md/json`、`occurrence-40/300.txt`、`shoot-result.json`、`SELFTEST.txt`、`manifest.txt` |

## 4. 怎么验（命令 + 结果）

```text
$ node --check src/data_ledger_ext26.js && node --check src/life.js && node --check scripts/validate-content.mjs
NODE_CHECK_OK

$ node scripts/validate-content.mjs
事件 701 · 心事 265 · 账本开头 56 · 回响链 60 · 人物 44
[PASS] 60 项 · 开头 56 张 / 回响 60 链 · three-act 49 · legacy-single 4 · branched 7 · 错误 0 · 提示 1
[PASS] 56 项 · 模拟 56 条 / 101 个开头选项 · 错误 0 · 提示 0
汇总：ERROR 0 · WARN 2

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（Ⅲ-7 陈执事记忆点在自然排期里不可靠）

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node docs/review/w7/E4/tools/audit-cards.mjs --json=... --md=...
chains=14 cards=44 openers=14 returns=30 bodyCJK=6056
returnsByChain={"jiezhi":2,"tiepeng":2,"yusan":2,"zhiye":3,"mingtie":2,"biaogi":2,"shiqing":3,"muxia":2,"zhusha":2,"duanyu":2,"luhui":2,"shaishu":2,"muchi":2,"fenli":2}
孤链3年内≥2回响: 14/14
issues=0 NONE
PASS ALL · audit-cards

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ python3 docs/review/w7/E4/tools/shoot_cards.py --url http://127.0.0.1:8766/scenes.html --ids docs/review/w7/E4/ids.json --out docs/review/w7/E4
PASS 88 / FAIL 0
1440: pageErrors=0 httpErrors=69
390: pageErrors=0 httpErrors=69
```

- 原始日志逐份在 `docs/review/w7/E4/logs/`，汇总在 `docs/review/w7/E4/SELFTEST.txt`。
- `validate-content` 的 WARN 2 与基线一致（标题重名「丹房起火」、`LEDGER_RETURNS.med` 第一幕仅 1 个 `next`），本包新增 **0 WARN / 0 ERROR**。
- `check-chain` 只测旧 `data_chain` 静态链；本包 14 条新链由 `validate-content` 第 4/5 节真跑模拟（56 链 / 101 个开头选项）与 `audit-cards` 孤链时序双验。

## 5. 出现率（40 世 / 300 世，如实记录）

工具：`docs/review/w7/E4/tools/occurrence.mjs`（同 E1 口径：逐年 `drawEvent` + `drawSideEvent`，主线选省年、开头选 ledger 选项；固定种可复跑）。两批原始输出：`occurrence-40.{txt,json}`、`occurrence-300.{txt,json}`。

| 指标 | 40 世 | 300 世 |
|---|---|---|
| 有任意新链开头的世 | 11/40（27.5%） | 96/300（32.0%） |
| 有任意新链回响的世 | 10/40（25.0%） | 77/300（25.7%） |
| 开头批次覆盖（14 张中至少出现 1 次） | 11/14（78.6%） | 14/14（100%） |
| 回响链覆盖（14 链中至少出现 1 次） | 9/14（64.3%） | 14/14（100%） |
| 开头单卡均值 | 4.6% | 4.7% |
| 回响单链均值 | 2.5% | 2.6% |
| 孤链口径：开头后 3 年内 ≥2 条回响（隔离夹具，非整世批次） | 14/14（audit-cards） | 14/14（audit-cards） |
| 自然整世：首世前 3 年（16–18）≥2 条新链回响 | 0/40（0%） | 0/300（0%） |
| 自然整世：首个新链开头后 3 年内 ≥2 条回响 | 0/40（0%） | 0/300（0%） |
| 自然整世：任一 3 年窗口 ≥2 条不同新链回响 | 0/40（0%） | 2/300（0.7%） |

**如实说明（不粉饰）**：
1. 新链数据本身在**孤链夹具**（24 岁、只挂这一条账）下 14/14 都在开头后 3 年内弹出 ≥2 张回响（`audit-cards` 逐链 PASS；`validate-content` 运行时闭合全部通过）。
2. 放进**自然整世**后，`life.js` 的开头排期是 `18 + seenN*3`、56 条开头按 `openerRot` 连续轮转，14 条新链追加在队尾（索引 42–55），每世约只开头 6–10 条，连续块命中队尾的概率约 25%–35%，所以 40 世只有 11 世见过任何新开头；且账本到期按 `due/opened` 排队，先进先出会让新链回响被旧账挤后，导致自然整世「开头后 3 年内 ≥2 条回响」实测 0/40。E1 报告也遇到同类排期/覆盖缺口（单卡 40 世 ≥60% 达不到，交 lead 定）。
3. 若 lead 要求自然排期硬达「40 世 ≥80%」，需要在 `life.js` 另开一张排期票（例如把 ext26 开头交错排进轮转队列，或单独给新链优先/缩短到期排队），这不属于「只接线 data_ledger_ext*.js」的本卡范围，本卡未私自改排期，待 lead 定。

## 6. 实机截图（1440 + 390）

- 44 张卡 ×2 视口 = **88 张**：`docs/review/w7/E4/shots/01-jiezhi-open-1440.jpg` … `44-fenli-r2-390.jpg`。
- 开头卡走真实 `scenes.html` + `src/scenes.js` 的 `window.__scene.events()`；回响卡先执行真实开头卡的 `ledger` 选项，再用真实 `life.ledgerEventFor()` 到期弹出（非静态 HTML 拼图，非改数据）；每张检查标题匹配、可点选项 ≥2、面板打开、横向溢出 0，88/88 PASS。
- `pageErrors=0`；`httpErrors=69` 为基线瘦身仓缺素材的既有 404（`assets/npc/*` 这批人物立绘、`assets/hero/hero_face.png`、`assets/pano/sword.jpg`、临时静态目录未放入的 `shijing/abyss/dungeon/petal2d.html`），与本卡新增内容无关；缺图位置按 `scenes.js` 现有占位逻辑显示「立绘暂缺」，未留破图。
- 截图未改仓库构建脚本；临时静态服务只做 `src`/`assets` 软链，已用完关闭。

## 7. 已知限制 / 待 lead 定

1. **自然排期早期出现率未达硬指标**：见 §5；孤链时序 14/14 达标，自然 40 世 0/40 达标不了「首世 3 年内 ≥2 条回响（40 世 ≥80%）」，是否开排期票请 lead 定。
2. **`metrics:gate` 常量未改**：`scripts/metrics-content.mjs` 仍按 R-18-06（事件 687 / 账本开头 42 / 回响链 46）；本分支实测为 事件 701 / 账本开头 56 / 回响链 60，按 R-18-08 由 lead 统一复算并在合入 E1 后一起更新（合入后事件还会 +30）。
3. **基线素材缺口**：`public/assets/npc` 在本基线仅 `h04r/*`，截图里回响卡人物头图显示「立绘暂缺」；未新增/改动任何图与 `artKey`。
4. **`check-chain` 不覆盖 ledger 链**：它验的是旧 `data_chain` 链；新链由 `validate-content` 模拟 + `audit-cards` 孤链时序验证，已过。
5. **3 幕链采用既有 `branch` 写法**：`zhiye` / `shiqing` 按 ext11/12 的 `branch` 约定让 3 张回响不被「新格式应两幕」拦下；`validate-content` 模拟 56 链通过、`check-chain` 0 FAIL。

## 8. 交付与推送

- 分支：`deliver/W7-E4`（基于 `lingxu/integration@2d1fa4f`；未加 `assistant/` 前缀）。
- 内容+证据提交：`6d657d8f1e631ca5812f6b3ff66ecca7314ef684`（`6d657d8`，121 files changed / 16700 insertions）；本段回填为紧随其后的 docs 提交。
- 推送：`git -c credential.helper= push origin HEAD:refs/heads/deliver/W7-E4` **成功**（未 force）；`ls-remote` 实测：`6d657d8f1e631ca5812f6b3ff66ecca7314ef684 refs/heads/deliver/W7-E4`。未 push `main`（仍 `60b7e3a`；`b348172` 为其祖先，DISPATCH/RULINGS 由该提交读取）或 `lingxu/integration`（推送前后未由本卡改动；`ls-remote` 当时为 `d769fbb`，本卡基线仍按派单 `2d1fa4f`）。
- 未 force，未改路由/存档 key/版本号；token 只经临时 `GIT_ASKPASS`（`x-access-token` + token），已删除，未落盘。推送未返回 403，无需走 bundle。

## 9. 复跑命令

```bash
node --check src/data_ledger_ext26.js && node --check src/life.js && node --check scripts/validate-content.mjs
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/check-chain.mjs
node scripts/test-ledger.mjs
node docs/review/w7/E4/tools/audit-cards.mjs --json=docs/review/w7/E4/cards.json --md=docs/review/w7/E4/cards.md
node docs/review/w7/E4/tools/occurrence.mjs 40 --json=docs/review/w7/E4/occurrence-40.json
node docs/review/w7/E4/tools/occurrence.mjs 300 --json=docs/review/w7/E4/occurrence-300.json

# 实机截图（临时静态服务）：
rm -rf /tmp/w7e4-serve && mkdir -p /tmp/w7e4-serve && cd /tmp/w7e4-serve
ln -sfn /workspace/src src && ln -sfn /workspace/public/assets assets
cp /workspace/scenes.html /workspace/package.json .
printf "import './src/scenes.js';\n" > scenes.js
python3 -m http.server 8766 --bind 127.0.0.1 &
python3 /workspace/docs/review/w7/E4/tools/shoot_cards.py \
  --url http://127.0.0.1:8766/scenes.html --ids /workspace/docs/review/w7/E4/ids.json --out /workspace/docs/review/w7/E4
```
