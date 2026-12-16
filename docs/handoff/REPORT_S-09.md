# REPORT_S-09 · 新人物设计 8 人（N-06 / N-07）

> 2026-12-15 · S 轨 · W3 S-09
> 交付：`docs/lore/new-people-2.md`（新增，唯一设计稿）
> 基线：`origin/main` = `acc01e5`
> 只写文档：未改 `src/`、未改 `data_people*.js`、未碰剑狱线 / `dist` / `assets` / 发布脚本。

## 1. 文件与边界

| 文件 | 动作 | 内容 |
|---|---|---|
| `docs/lore/new-people-2.md` | 新增 | 8 人小传（300–500 字/人）、关系网（新↔新双向、新↔旧锚点）、账本/心事/结局交叉表、art/场景表、冲突预警 |
| `docs/handoff/REPORT_S-09.md` | 新增 | 本报告 |

- 未改任何源码；未新增人物、系统字段、道具、地点。
- 先交 2 人样板（§2.1 掌门、§2.5 守剑婢），确认口吻后补齐其余 6 人（§2.2–§2.4、§2.6–§2.8）。

## 2. 八人名单与一句话

| # | id | 名 | scene | art | 一句话 |
|---|---|---|---|---|---|
| 1 | `zongzhu` | 掌门 | `plaza` | `zongzhu.png` | 主殿椅子空着，他站着听事；名册亲手写，最后把册子推给你。 |
| 2 | `lib_clerk` | 老执事 | `library` | `lib_old_clerk.png` | 抄六十年经，手指黑进肉里；半块旧墨收了二十年。 |
| 3 | `measure_elder` | 执尺长老 | `plaza` | `elder_measure.png` | 乌木尺只量尺尾一寸红；判错过一次，去山下看过没敢过去。 |
| 4 | `dan_granny` | 丹房婆婆 | `alchemy` | `dan_old_woman.png` | 看火用耳朵；废丹捡进瓦罐，罐口压半块碎砖。 |
| 5 | `swordmaid` | 守剑婢 | `sword` | `sword_girl.png` | 守风口三排剑；哪柄哪年插的、插剑的人往哪边走，都记得。 |
| 6 | `lib_scribe` | 抄书人 | `library` | `lib_young_scholar.png` | 抄一页两个铜板；抄坏的页裁成纸条，订成自己的本子。 |
| 7 | `fu_shopgirl` | 符摊小妹 | `plaza` | `b_02.png` | 只卖空符纸与朱砂，不卖画好的符；爹留下的摊。 |
| 8 | `steward` | 红姑 | `plaza` | `a_05.png` | 内门月俸、住处、门禁都过她一只手；账记在脑子里。 |

**一句话结论**：8 人分别绑定“名册 / 书 / 尺 / 火 / 剑 / 字 / 纸 / 俸”八件物证，与 28 位旧人物不重名、不抢 `art` 字段；交叉表只引用现有 26 条账本链、135 条心事、12 类结局，可直接供 N-08 补钩子、A-14 做一致性审计。

## 3. 与 N-06 / N-07 的对齐

- `git ls-remote` 实测：
  - `deliver/N-06` = `dfd8e72`（4 人：掌门 / 老执事 / 执尺长老 / 丹房婆婆）
  - `deliver/N-07` = `195262d`（4 人：守剑婢 / 抄书人 / 符摊小妹 / 红姑）
- 前 4 人按 N-06 的 `src/data_people_ext.js` 写：id、name、title、scene、art、85 档动作（名册 / 钥匙 / 尺 / 旧布）全部对齐。
- 后 4 人按 N-07 的 `src/data_people_ext2.js` 写：
  - `swordmaid`：守风口三排剑，不是守碑；85 档给一柄无主剑。
  - `lib_scribe`：N-07 已把卡面“抄书少年”改为“抄书人”、代词用“她”（立绘为十八岁女性）；本稿跟随 N-07，不再写成“少年”。
  - `fu_shopgirl`：`scene` 为 `plaza`；只卖空符纸与朱砂，不画符；85 档给一小卷空纸。
  - `steward`：`name` 为“红姑”，`title` 为“内门掌事”；管月俸 / 住处 / 门禁；85 档拆木珠分三颗。

## 4. 自检原始输出

工具：临时脚本 `/tmp/check-s09.mjs`（不入库），直接读仓库数据：

- `PEOPLE`：28 人（`src/data_people.js`）
- 账本链：26 条（`src/data_ledger*.js` 的 `chain:` 去重）
- 心事：135 条（`MINDS` 93 + `MINDS_EXT` 24 + `MINDS_EXT2` 18）
- 结局：12 类（`docs/lore/endings-2.md` 表）

```
  OK   8 个小节：zongzhu, lib_clerk, measure_elder, dan_granny, swordmaid, lib_scribe, fu_shopgirl, steward
  INFO zongzhu 小传汉字 326
  INFO lib_clerk 小传汉字 321
  INFO measure_elder 小传汉字 305
  INFO dan_granny 小传汉字 326
  INFO swordmaid 小传汉字 301
  INFO lib_scribe 小传汉字 302
  INFO fu_shopgirl 小传汉字 305
  INFO steward 小传汉字 300
  OK   新人↔新人关系全部双向
  OK   新人→旧人 id 均在 PEOPLE(28) 中
  OK   8 人与 28 旧人物 name 无重复
  OK   8 人 art 均未占用旧人物 art 字段
  OK   交叉表引用：账本链 16 处 / 心事 16 处 / 结局 26 处，全部存在
  OK   关系锚点 59 处（账本卡 / 心事 / 人物 id / 源文件）全部存在
  INFO art zongzhu.png（zongzhu）其他源文件引用：life.js:6328, npc_pool.js:33, npc_pool.js:67
  INFO art lib_old_clerk.png（lib_clerk）其他源文件引用：npc_pool.js:29, npc_pool.js:66
  INFO art elder_measure.png（measure_elder）其他源文件引用：npc_pool.js:34
  INFO art dan_old_woman.png（dan_granny）其他源文件引用：npc_pool.js:21
  INFO art sword_girl.png（swordmaid）其他源文件引用：npc_pool.js:26
  INFO art lib_young_scholar.png（lib_scribe）其他源文件引用：npc_pool.js:30
  INFO art b_02.png（fu_shopgirl）其他源文件引用：life.js:5730, npc_pool.js:71
  INFO art a_05.png（steward）其他源文件引用：npc_pool.js:63
  OK   8 人 scene 均为现有合法场景

结果：PASS
```

补充命令与结果：

```
$ node --input-type=module -e "import {PEOPLE} from './src/data_people.js'; console.log(Object.keys(PEOPLE).length)"
28
$ grep -h "chain: '" src/data_ledger*.js | grep -o "chain: '[^']*'" | sort -u | wc -l
26
$ node --input-type=module -e "…MINDS + MINDS_EXT + MINDS_EXT2…"
135
$ grep -E "^\| [0-9]+ \| \`[a-z]+\`" docs/lore/endings-2.md | wc -l
12
```

## 5. 交叉表口径

- 账本：16 处引用，全部落在现有 26 链上；不新增 `chain`、不改 `who`。
- 心事：16 处引用，全部落在现有 135 条 `id` 上；不新增心事。
- 结局：26 处引用，全部是 `endings-2.md` 的 12 个 key；不新增判定。
- 事件类型只用现有 `deed` / `omen` / `bond`，写在“戏眼”列，不新增事件族。

## 6. 关系冲突预警（详见设计稿 §3.3）

1. **`b_02.png` 撞脸（P1）**：N-07 报告说四张 art 只在 `npc_pool.js` 当过路人，但 `life.js:5730` 的旧事件 `n_fu` 已把 `b_02.png` 给“卖符的人”用过；现在又给 `fu_shopgirl`。同在山道/广场两个符摊，玩家会认成同一人。N-08 可在文案里写成“两摊相邻、眉眼有几分像”，A-14 必标“同图不同人”；彻底分开只能换图（lead 批）。
2. **`swordmaid` 称谓（P2）**：守剑婢 / 守剑人 / 守冢老人 / 守碑人已是四个不同人/职位；N-08 一律写“守剑婢”，守剑人（`nvzi`）只写“那个女子”或“守剑的”。
3. **`dan_granny` 同图不同名（P2）**：`dan_old_woman.png` 在 `npc_pool.js` 叫“柳婆婆”，N-06 已声明不采用该 id；A-14 图鉴口径要标清。
4. **`lib_scribe` 性别（已由 N-07 处理，P2 留档）**：卡面“抄书少年”与女性立绘冲突；N-07 已改“抄书人 / 她”，本稿跟随，不再作为待定项。

## 7. 未做 / 边界

- 未改 `src/`、`data_people*.js`、`PAIR_BONDS`；N-08 若要补关系对，需另改 `data_people.js` 并走 lead 审核。
- `public/assets/npc/` 不随仓库克隆分发；art 是否落地以 `src/npc_pool.js`、`docs/21-npc-library.md`、`docs/22-npc-prompts-60.md` 与 lead 资源目录为准。
- 小传字数按汉字计（不含标点/ASCII），全部落在 300–330 之间；若 lead 按“含标点字符”计，字数会更高，仍在 300–500 内。

## 8. 提交

- 分支：`deliver/S-09`（基于 `origin/main` = `acc01e5`）
- 只提交：`docs/lore/new-people-2.md`、`docs/handoff/REPORT_S-09.md`
- 只推 `deliver/S-09`，不推 `main`，不 force，token 不落盘。
