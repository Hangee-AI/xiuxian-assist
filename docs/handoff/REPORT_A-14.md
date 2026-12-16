# REPORT_A-14 · 人物 / 心事 / 账本 / 结局一致性 v2（只报不改）

> 审计助手 · 2026-12-15 · 分支 `deliver/A-14` · 基线 `origin/main = acc01e5`
> 合并快照 = main + `deliver/N-06`、`N-07`、`M-04`、`M-05`、`C-10..C-15`、`S-06`（S-09 后推，已纳入）
> **未改 `src/`、未改现有 `scripts/`**；脚本只有 `out/A-14/audit.mjs`。

## 给用户的三行话（请转 lead）

- 交了：18 条问题矩阵（P0 8 / P1 4 / P2 6）+ 36 人覆盖表 + 可复跑脚本 `out/A-14/audit.mjs`。
- 自检：`node out/A-14/audit.mjs --verify` → **56/56 证据行命中**；计数、覆盖、离场卡全部脚本复跑（§4 贴原始输出）。
- 想请 lead 定：① 掌门 70 岁换代要不要接 `NPC_GONE`（要动 `life.js`）；② `lamp` / `push` 两条结局与 49 岁身死的守台老人、33 岁下山的赵阈怎么圆；③ `b_02.png` 换图，还是按 S-09 写「两摊相邻」。

---

## 0. 口径（先说清楚，免得把「没合入」报成「不存在」）

- **合并口径**：临时目录 `git archive origin/main` 取出整个 `src/`，再用 `git show origin/deliver/<卡>:<路径>` 覆盖 10 个内容文件，最后 `import life.js`。不是 main 现状，也不是某个分支单跑。
- **卡面数字 vs 实测**（差异都要说明，否则复跑对不上）：

  | 卡面 | 实测（合并后） | 差异来源 |
  |---|---|---|
  | `PEOPLE` 36（28+8） | **36** | 一致 |
  | `PEOPLE_ORDER` 15 | **19** | main 的 ORDER 只有 11（`w_*`、`lv_02/elder_03/lv_04` 不入栏），N-06/N-07 各 +4 |
  | 账本 26 链 | **36 链 / 32 张开头卡** | 26 张开头卡 + 6 张新卡（C-10..15）；另有 4 条链（coal/rub/boy/tea）的入口写在 `data_chapters.js:179-337`，本来就不在 `LEDGER_OPENERS` |
  | 心事 135+ | **183** | 135（main）+ M-04 20 + M-05 28 |
  | 结局 12 | **12** | S-06 §0 的 12 个 key |

- **离场年**以 `life.js` 的 `WORLD_BEATS` 为准：`zhao` 33（`zhao_leave`）/ `chen` 41（`chen_new`）/ `laozu` 49（`laozu_dead`）；`NPC_GONE`（`life.js:539`）只认这三人。`pickMind` 用 `!isGone` 整条过滤，账本用 `ledgerTick` 把到期账 `shelved`，`namesGone` 会滤掉一切点名了离场者的静态文本——所以「离场后仍被点名」不是文风问题，是卡直接不出来。
- **S-09**：第一次 `git ls-tree` 报 `Not a valid object`，第二遍 `git fetch` 才取到（`8725d43`，刚推）。本报告按 8725d43 纳入，不写成「不存在」。
- **只读边界**：没跑 `build-*` / `vite` / `release-check` / `publish.sh`；没跑 `validate-content`（在未合入的 main 上会拿空 stub 跑，结论无意义）；没碰剑狱线、`dist/`、`assets/`、`public/`、发布脚本。

---

## 1. 合并后计数

| 项 | 数 | 备注 |
|---|---|---|
| PEOPLE | 36 | 旧 28 + N-06 4 + N-07 4；无重复 key、无重复 art |
| PEOPLE_ORDER | 19 | 11 + 8；8 个新人全进人物栏 |
| MINDS | 183 | M-04 20 条（10 组 × 2）、M-05 28 条（16 条 70+ / 12 条 18–30） |
| 账本开头卡 | 32 | 旧 26 + C-10..15 各 1 |
| 账本链 | 36 | 32 + 4 条章节链（coal/rub/boy/tea） |
| 结局 | 12 | S-06 定稿；只有 2 类具名人物：`push`→赵阈、`lamp`→守台老人 |

结构自检（脚本自动）：心事 id / 开头卡 id / 链名 / keepsake id **重复 0**（立绘另做过比对：36 人无重复）；`after` / `next` 断链 **0**；`npc` / `who` 指向不存在的人 **0**；`need` 键越界 **0**；场景非法 **0**。

---

## 2. 覆盖矩阵（36 人 × 心事 183 × 账本 36 链 × 结局 12）

| # | id | 名 | 场景 | 心事(npc) | 账本链(who) | 心事里被点名 |
|---|---|---|---|---|---|---|
| 1 | `chen` | 陈执事 | `alchemy` | 12 | 3 | 0 |
| 2 | `shen` | 沈三 | `plaza` | 14 | 2 | 0 |
| 3 | `nvzi` | 那个女子 | `sword` | 12 | 1 | 0 |
| 4 | `laozu` | 守台老人 | `tribulation` | 11 | 1 | 0 |
| 5 | `xiao` | 小满 | `forest` | 13 | 2 | 3 |
| 6 | `fu` | 卖符的人 | `library` | 12 | 1 | 0 |
| 7 | `baitang` | 白棠 | `plaza` | 11 | 2 | 0 |
| 8 | `jiangyi` | 绛衣 | `realm` | 10 | 2 | 0 |
| 9 | `peiqi` | 裴七 | `forest` | 11 | 2 | 1 |
| 10 | `zhao` | 赵阈 | `plaza` | 9 | 2 | 2 |
| 11 | `qingwu` | 青梧 | `map` | 10 | 3 | 0 |
| 12 | `lv_02` | 沈红绡 | `plaza` | 3 | 1 | 0 |
| 13 | `elder_03` | 执法长老 | `plaza` | 4 | 2 | 0 |
| 14 | `lv_04` | 师叔 | `plaza` | 4 | 1 | 0 |
| 15 | `w_01` | 小弟子 | `plaza` | 3 | 0 | 0 |
| 16 | `w_03` | 山脚阿婆 | `gate` | 1 | 1 | 0 |
| 17 | `w_04` | 农妇 | `gate` | 2 | 0 | 0 |
| 18 | `w_05` | 落魄散修 | `plaza` | 2 | 0 | 0 |
| 19 | `w_06` | 说书人 | `plaza` | 2 | 2 | 0 |
| 20 | `w_07` | 魔道女子 | `realm` | 1 | 1 | 0 |
| 21 | `w_08` | 哑剑客 | `sword` | 3 | 1 | 0 |
| 22 | `w_09` | 盲厨子 | `plaza` | 3 | 2 | 0 |
| 23 | `w_10` | 小童 | `forest` | 2 | 0 | 0 |
| 24 | `w_11` | 妖修少年 | `forest` | 2 | 0 | 0 |
| 25 | `w_12` | 游方老道 | `gate` | 4 | 0 | 0 |
| 26 | `w_13` | 商队女子 | `gate` | 3 | 0 | 0 |
| 27 | `w_14` | 面具客 | `realm` | 2 | 0 | 0 |
| 28 | `w_15` | 游方僧 | `gate` | 3 | 0 | 0 |
| 29 | `zongzhu`（新） | 掌门 | `plaza` | 0 | 0 | 0 |
| 30 | `lib_clerk`（新） | 老执事 | `library` | 0 | 0 | 0 |
| 31 | `measure_elder`（新） | 执尺长老 | `plaza` | 0 | 0 | 0 |
| 32 | `dan_granny`（新） | 丹房婆婆 | `alchemy` | 0 | 0 | 0 |
| 33 | `swordmaid`（新） | 守剑婢 | `sword` | 0 | 0 | 0 |
| 34 | `lib_scribe`（新） | 抄书人 | `library` | 0 | 0 | 0 |
| 35 | `fu_shopgirl`（新） | 符摊小妹 | `plaza` | 0 | 0 | 0 |
| 36 | `steward`（新） | 红姑 | `plaza` | 0 | 0 | 0 |

读表结论：

- **8 位新人三层全零**：`zongzhu / lib_clerk / measure_elder / dan_granny / swordmaid / lib_scribe / fu_shopgirl / steward` 在 183 条心事里 npc 命中 0、正文点名 0，在 36 条链里 who 命中 0，在 12 类结局里 0。人物栏能加好感、能邀约，往下没有内容（P1-01）。
- 旧人里 `lv_02`（3 条）、`elder_03`（4）、`lv_04`（4）、`w_03/w_07`（1）偏薄，新人接上正好；但接的时候没有一条落点，等于 8 条线悬空。
- **场景负载**：`plaza` 14 人（旧 10 + 新 4：掌门 / 执尺长老 / 符摊小妹 / 红姑），`library` 3（卖符的人 / 老执事 / 抄书人），`alchemy` 2（陈执事 / 丹房婆婆），`sword` 3（那个女子 / 哑剑客 / 守剑婢）。四组「同场景同位」正是 P0-01/02/03/04/08 的来源。

---

## 3. 问题矩阵（P0 8 / P1 4 / P2 6）

优先级口径：**P0** = 合入后玩家能直接看见矛盾（串人、串图、结局里站着已死/已走的人）；**P1** = 某一层整条漏接或时间窗被离场截断；**P2** = 口径、图鉴、文档层面。

**速览**（详情见下）

| 编号 | 人物 | 载体 | 类型 |
|---|---|---|---|
| P0-01 | dan_granny / chen | 人物 | 撞桥段 |
| P0-02 | swordmaid / nvzi | 人物×账本×心事 | 撞桥段+称谓错 |
| P0-03 | lib_clerk / lib_scribe | 人物 | 撞桥段 |
| P0-04 | fu_shopgirl / fu | 人物（立绘） | 称谓错（同图不同人） |
| P0-05 | zongzhu | 人物×主线 | 年龄窗冲突（离场后仍被点名） |
| P0-06 | laozu | 结局 | 离场后仍被点名 |
| P0-07 | zhao | 结局 | 离场后仍被点名 |
| P0-08 | measure_elder / elder_03 | 人物 | 称谓错+撞桥段 |
| P1-01 | 8 位新人物 | 人物×心事×账本×结局 | 漏钩子 |
| P1-02 | measure_elder | 人物 | 称谓错（地点） |
| P1-03 | zhao | 心事（旧稿） | 离场后仍被点名 |
| P1-04 | chen / laozu / zhao | 账本（旧稿） | 年龄窗冲突 |
| P2-01 | swordmaid | 人物 | 称谓错 |
| P2-02 | lib_scribe / fu_shopgirl / steward | 人物 | 称谓错（数值口径） |
| P2-03 | zongzhu / dan_granny / measure_elder | 人物（图鉴） | 称谓错（同图不同名） |
| P2-04 | 掌门 | 人物（旧稿） | 称谓错 |
| P2-05 | w_03 / 茶棚的老婆婆 | 账本（旧稿） | 称谓错+漏接 |
| P2-06 | S-09 设计稿 | 文档 | 漏钩子（口径落后） |

---

### P0-01 · 撞桥段 · dan_granny / chen · 人物

- 证据：deliver/N-06:src/data_people_ext.js:127 、 main:src/data_people.js:37 、 deliver/N-06:src/data_people_ext.js:129
- 问题：丹房婆婆与陈执事的招牌本事是同一件「听火声判火候」：一个「添柴不用眼睛看，听火声就知道该添几根」，一个「看火不用眼，用耳朵」。同场景（alchemy）两位守炉人，玩家分不出谁是谁；婆婆 bio 35 还把两人写在同一口炉边。
- 改法：把婆婆的本事改成「闻味/摸炉壁/听丹滚」中只留一样，且与陈执事的「听柴火」错开；bio 35 保留同处一室，但别再重复他的判断方式。

### P0-02 · 撞桥段+称谓错 · swordmaid / nvzi · 人物×账本×心事

- 证据：deliver/N-07:src/data_people_ext2.js:20 、 main:src/data_people.js:93 、 deliver/N-07:src/data_people_ext2.js:26 、 main:src/data_ledger_ext.js:41 、 deliver/M-04:src/data_mind_ext3.js:54
- 问题：守剑婢（剑冢守婢）与旧的守剑人（那个女子）同场景同职务；「剑+名字」这个剑冢核心意象被三层重复：新人「有人来取剑，先问插剑的人叫什么」、旧账本 swordkeep「底下压着一个名字，拔了风就把名字吹散」、M-04 心事「碑上要是有名字，我就还」。三个来源都在讲「名字寄在剑/碑上」。
- 改法：守剑婢只留「认剑不认人」的动作，不再碰碑上名字与取剑问答；把「碑上名字」整条线还给 nvzi 与 swordkeep。称谓统一：她叫「守剑婢」，nvzi 一律「守剑人/那个女子」。

### P0-03 · 撞桥段 · lib_clerk / lib_scribe · 人物

- 证据：deliver/N-06:src/data_people_ext.js:55 、 deliver/N-07:src/data_people_ext2.js:54
- 问题：藏经阁两位新人的记忆点是同一句：老执事「手指是黑的，洗不净，墨早吃进肉里」，抄书人「指尖常年有墨，洗不净」。同场景、同手艺、同狼狈相，立绘之外没有区分度。
- 改法：抄书人换成「纸/裁/订」的手上痕迹（纸边割口、浆糊、线头），把「墨吃进肉」只留给抄了六十年的老执事；两人的话也别都用「洗不净」。

### P0-04 · 称谓错（同图不同人） · fu_shopgirl / fu · 人物（立绘）

- 证据：deliver/N-07:src/data_people_ext2.js:85 、 main:src/life.js:5730 、 main:src/data_people.js:184 、 deliver/S-09:docs/lore/new-people-2.md:363
- 问题：符摊小妹用 b_02.png，而旧事件卡 n_fu 早把同一张图给了「卖符的人」（PEOPLE.fu 自己用的是 b_07.png）；两人又都支符摊（一个广场、一个藏经阁阶下）。同一张脸先当旧符贩、再当新符摊小妹，玩家会认成同一人。S-09 §3.3-2 已预警；N-07 报告「无人占用」只对了 PEOPLE，漏了事件卡。
- 改法：换一张未占用立绘；若 lead 不批换图，就在两人 lines 里明写「两摊相邻、眉眼有几分像」，并在图鉴里标「同图不同人」。

### P0-05 · 年龄窗冲突（离场后仍被点名） · zongzhu · 人物×主线

- 证据：deliver/N-06:src/data_people_ext.js:23 、 main:src/data_mid.js:143 、 main:src/data_mid.js:147 、 main:src/life.js:539
- 问题：新人物「掌门」是一条从 0 到 85 档的常驻词条，但主线 mid_new_head（70 岁起）已经写「掌门换了。旧的那个坐化在冬天，新的是你看着长大的那一辈」。70 岁后老掌门已死，人物栏仍可邀约、bio 85 还在「把名册推给你」；NPC_GONE 也没接 zongzhu，`isGone` 拦不住。
- 改法：二选一：① 把 zongzhu 接进 NPC_GONE（gate 用 mid_new_head 的旗标），bio 85 改在 70 岁前；② 改 mid_new_head 的措辞为「换了掌门，旧的那个还在后殿」并补换代后的人物状态。需动 life.js，待 lead 定。

### P0-06 · 离场后仍被点名 · laozu · 结局

- 证据：deliver/S-06:docs/lore/endings-2-final.md:105 、 deliver/S-06:docs/lore/endings-2-final.md:167 、 main:src/life.js:522 、 main:src/life.js:523
- 问题：结局「灯 lamp」的入口与判词都落在守台老人身上（74 岁 q2_35「给守台老人」、judgment「守台老人走的那年，把火钳留给了你」），但 WORLD_BEATS 里守台老人 49 岁就死了（laozu_dead），且 NPC_GONE 会把他从后续卡里滤掉。74 岁这一档没有人可以「给」。
- 改法：把「灯」的落点从守台老人改成「台边的空位/他自己的火钳」，或把 lamp 入口前移到 49 岁前；判词改回忆口气。属 S-06 条件表，待 lead 定。

### P0-07 · 离场后仍被点名 · zhao · 结局（S-06 新稿 × life.js 旧设定）

- 证据：deliver/S-06:docs/lore/endings-2-final.md:132 、 deliver/S-06:docs/lore/endings-2-final.md:98 、 main:src/life.js:512 、 main:src/life.js:513
- 问题：结局「推 push」判词写「台上站着赵阈」，落点在 52 岁的渡劫台；但赵阈 33 岁就下山（zhao_leave，NPC_GONE）。玩家 33 岁后再也遇不到他，结局却把他放上台，还是「换一个人上去」那条线的主角。
- 改法：判词改成「台上站着的那个人，像赵阈」或换成无名弟子；若坚持是赵阈，push 的条件要改成「33 岁前已 met.zhao」并在正文里交代他为何回来。

### P0-08 · 称谓错+撞桥段 · measure_elder / elder_03 · 人物

- 证据：deliver/N-06:src/data_people_ext.js:86 、 main:src/data_people.js:401 、 main:src/data_people.js:403 、 main:src/data_mind_ext2.js:64
- 问题：「执尺长老」与既有「执法长老」只差一字，同场景（plaza）、同为长老、同样拿尺：一个乌木尺量灵根，一个戒尺镇门规（M-03 还有一条「裂了的戒尺」）。名字＋道具双重撞车，玩家会读混。
- 改法：二选一：① 新人改名「测灵执事/量尺执事」（降一级，避开「长老」）；② 保留名字但把道具换成「测灵石/灵根簿」，不再用尺。称谓表里两条必须能一眼分开。

### P1-01 · 漏钩子 · 8 位新人物 · 人物×心事×账本×结局

- 证据：deliver/N-06:src/data_people_ext.js:12 、 deliver/N-07:src/data_people_ext2.js:18
- 问题：8 位新人在合并后的世界里命中数全是 0：MINDS 183 条里 npc 指向他们的 0 条、正文点名 0 条；32 张账本开头卡里 who 是他们的 0 条；S-06 的 12 类结局一处未提。人物栏能加好感、能邀约，但往下的三层全是空的。N-08 未合入前不建议先把 8 人放进 PEOPLE_ORDER。
- 改法：按 S-09 §4 的交叉表给每人挂 1–2 句 lines 钩子（不改判定），等 N-08 补 invite/join 与 PAIR_BONDS；账本只挂现有链，不新增链。

### P1-02 · 称谓错（地点） · measure_elder · 人物

- 证据：deliver/N-06:src/data_people_ext.js:89 、 main:src/scenes.js:1062 、 main:src/data_mind.js:74
- 问题：执尺长老的 meet 写「山门测灵石前排队」，但测灵石在广场（scenes.js 两处写「广场正中一方测灵石」），新人词条自己的 scene 也是 plaza；旧心事 newbie_start 的 key 是 visit_gate、文案却写「宗门广场」。同一块石头三个口径。
- 改法：统一成「广场测灵石」：新人 meet 改「广场测灵石前」，newbie_start 的 key 若要改 visit_plaza 属旧文件，报 lead。

### P1-03 · 离场后仍被点名 · zhao · 心事（旧稿）（既有，不属本轮新稿）

- 证据：main:src/data_mind_ext.js:255 、 main:src/data_mind_ext.js:270 、 main:src/life.js:513
- 问题：旧稿 M-02 的 mx_zhao_night（40 岁）与 mx_zhao_erase（45 岁）都挂在赵阈身上，而他 33 岁离场；pickMind 的 `!isGone` 会整条滤掉，这两条一世都开不了口。不是本轮新稿造成，但 W3 把 zhao 的账本链收在 33 岁前，更显得这两条是死卡。
- 改法：把两条的 npc 换成 zhao 的替代者（如 w_01/师叔），或把 when 收到 33 岁前；若保留，就在报告里标「随赵阈离场，永久不可达」。

### P1-04 · 年龄窗冲突 · chen / laozu / zhao · 账本（旧稿）（既有，不属本轮新稿）

- 证据：main:src/data_ledger.js:94 、 main:src/data_ledger_ext.js:81 、 main:src/data_ledger_ext4.js:44 、 main:src/data_ledger_ext9.js:45
- 问题：旧账本有 4 张开头卡的 ageMax 越过 NPC_GONE：med（chen，18–60）、taikeep（laozu，20–60）、shicheng（zhao，22–55）、fuxu（chen，26–62）。人走后到期账会被 shelved，开头卡却在人走后才抽得到，等于开局即搁下。C-10/C-11 的新链已按离场年收紧（22–26 / 18–28），旧链没跟着改。
- 改法：把这 4 张的 ageMax 收到离场年前（chen 41 / laozu 49 / zhao 33），或给它们 goneOk 的「人走了账还在」写法。

### P2-01 · 称谓错 · swordmaid · 人物

- 证据：deliver/N-07:src/data_people_ext2.js:20 、 main:src/data_chapters.js:223
- 问题：守剑婢的 title 写「守冢」，而旧内容里「守冢老人」是另一条链的人（rub 链 lg_rub_old_rub 的 name），world-bible 也把守剑人/守冢老人/守碑人分开。title 用「守冢」会把她和守冢老人并成一人。
- 改法：title 改成「剑冢 · 守剑婢」或「剑冢」，把「守冢」留给守冢老人。

### P2-02 · 称谓错（数值口径） · lib_scribe / fu_shopgirl / steward · 人物

- 证据：deliver/N-07:src/data_people_ext2.js:77 、 deliver/N-07:src/data_people_ext2.js:141
- 问题：新人的 invite.need 用了 30 / 30 / 45，旧 28 人只用 15 / 35 / 60 三档（15×3、35×17、60×8）。邀约在非亲疏档位开口，人物页的档位提示对不上。
- 改法：把 30/45 归到 35/60 两档，或在 FAVOR_TIERS 之外明确「30/45 是邀约专用阈值」。

### P2-03 · 称谓错（同图不同名） · zongzhu / dan_granny / measure_elder · 人物（图鉴）

- 证据：main:src/npc_pool.js:33 、 main:src/npc_pool.js:21 、 main:src/npc_pool.js:34
- 问题：三张新立绘在 npc_pool 里已有别的名字：zongzhu.png=宗主、dan_old_woman.png=柳婆婆、elder_measure.png=测灵长老。同一张脸在路人卡与人物志里叫两个名，图鉴会串。
- 改法：图鉴口径统一按人物志（掌门/丹房婆婆/执尺长老），并在 npc_pool 的这三条上加注释「人物志同图」；不改 art。

### P2-04 · 称谓错 · 掌门 · 人物（旧稿）

- 证据：main:src/data_early.js:545 、 deliver/N-06:src/data_people_ext.js:14
- 问题：旧事件 data_early「问路的老人」写「哪条路能上宗主殿」，新人词条与 S-09 都定「掌门 / 主殿」，world-bible 已禁「宗主」。一处旧稿没跟上。
- 改法：把「宗主殿」改成「主殿」；同一句不用改别的。

### P2-05 · 称谓错+漏接 · w_03 / 茶棚的老婆婆 · 账本（旧稿）（既有，不属本轮新稿）

- 证据：main:src/data_chapters.js:313 、 main:src/data_people.js:493 、 main:src/data_people.js:496
- 问题：主线 ch4_tea 的茶棚老婆婆与 w_03 山脚阿婆是同一个意象：都用「豁口/缺口」的碗、都守茶摊；但 ch4_tea 的三条 ledgerAdd 只写 name 不写 who，这条链不挂好感、也不进 NPC_GONE，玩家在账本里看到的是一个没有人物页的「茶棚的老婆婆」。
- 改法：给三条 ledgerAdd 补 `who: 'w_03'`（若确认是同一人），并把 name 统一成「山脚阿婆」；若刻意是两个人，就把碗的细节改成两样。

### P2-06 · 漏钩子（口径落后） · S-09 设计稿 · 文档

- 证据：deliver/S-09:docs/lore/new-people-2.md:13 、 deliver/S-09:docs/lore/new-people-2.md:373
- 问题：S-09 §0 与 §4.1 按「账本 26 链 / 心事 135 条」写交叉表；本轮并入后实际是 32 张开头卡 + 4 条主线链（36 链）/ 183 条心事。C-10..C-15 的 6 条新链不在 S-09 的交叉表里，N-08 照着写会漏挂。
- 改法：S-09 表格补 C-10..C-15 六条链与 M-04/M-05 的 48 条心事，或由 N-08 以本报告 §2 的实测数为准。

---

## 4. 自检原始输出（逐字粘贴）

```
$ node out/A-14/audit.mjs --verify
证据回读：56/56 命中

$ node out/A-14/audit.mjs
== 计数 ==
{"people":36,"old":28,"new":8,"order":19,"minds":183,"mindsM4":20,"mindsM5":28,"openers":32,"chains":36,"chainsNew":6,"endings":12}
== 证据回读 == 56/56
== 覆盖矩阵（36 人） ==
旧 chen           陈执事    scene=alchemy     心事 12 | 链 3 | 被点名 0
旧 shen           沈三     scene=plaza       心事 14 | 链 2 | 被点名 0
旧 nvzi           那个女子   scene=sword       心事 12 | 链 1 | 被点名 0
旧 laozu          守台老人   scene=tribulation 心事 11 | 链 1 | 被点名 0
旧 xiao           小满     scene=forest      心事 13 | 链 2 | 被点名 3
旧 fu             卖符的人   scene=library     心事 12 | 链 1 | 被点名 0
旧 baitang        白棠     scene=plaza       心事 11 | 链 2 | 被点名 0
旧 jiangyi        绛衣     scene=realm       心事 10 | 链 2 | 被点名 0
旧 peiqi          裴七     scene=forest      心事 11 | 链 2 | 被点名 1
旧 zhao           赵阈     scene=plaza       心事  9 | 链 2 | 被点名 2
旧 qingwu         青梧     scene=map         心事 10 | 链 3 | 被点名 0
旧 lv_02          沈红绡    scene=plaza       心事  3 | 链 1 | 被点名 0
旧 elder_03       执法长老   scene=plaza       心事  4 | 链 2 | 被点名 0
旧 lv_04          师叔     scene=plaza       心事  4 | 链 1 | 被点名 0
旧 w_01           小弟子    scene=plaza       心事  3 | 链 0 | 被点名 0
旧 w_03           山脚阿婆   scene=gate        心事  1 | 链 1 | 被点名 0
旧 w_04           农妇     scene=gate        心事  2 | 链 0 | 被点名 0
旧 w_05           落魄散修   scene=plaza       心事  2 | 链 0 | 被点名 0
旧 w_06           说书人    scene=plaza       心事  2 | 链 2 | 被点名 0
旧 w_07           魔道女子   scene=realm       心事  1 | 链 1 | 被点名 0
旧 w_08           哑剑客    scene=sword       心事  3 | 链 1 | 被点名 0
旧 w_09           盲厨子    scene=plaza       心事  3 | 链 2 | 被点名 0
旧 w_10           小童     scene=forest      心事  2 | 链 0 | 被点名 0
旧 w_11           妖修少年   scene=forest      心事  2 | 链 0 | 被点名 0
旧 w_12           游方老道   scene=gate        心事  4 | 链 0 | 被点名 0
旧 w_13           商队女子   scene=gate        心事  3 | 链 0 | 被点名 0
旧 w_14           面具客    scene=realm       心事  2 | 链 0 | 被点名 0
旧 w_15           游方僧    scene=gate        心事  3 | 链 0 | 被点名 0
新 zongzhu        掌门     scene=plaza       心事  0 | 链 0 | 被点名 0
新 lib_clerk      老执事    scene=library     心事  0 | 链 0 | 被点名 0
新 measure_elder  执尺长老   scene=plaza       心事  0 | 链 0 | 被点名 0
新 dan_granny     丹房婆婆   scene=alchemy     心事  0 | 链 0 | 被点名 0
新 swordmaid      守剑婢    scene=sword       心事  0 | 链 0 | 被点名 0
新 lib_scribe     抄书人    scene=library     心事  0 | 链 0 | 被点名 0
新 fu_shopgirl    符摊小妹   scene=plaza       心事  0 | 链 0 | 被点名 0
新 steward        红姑     scene=plaza       心事  0 | 链 0 | 被点名 0
== 场景负载 ==
alchemy      2  chen dan_granny
plaza       14  shen baitang zhao lv_02 elder_03 lv_04 w_01 w_05 w_06 w_09 zongzhu measure_elder fu_shopgirl steward
sword        3  nvzi w_08 swordmaid
tribulation  1  laozu
forest       4  xiao peiqi w_10 w_11
library      3  fu lib_clerk lib_scribe
realm        3  jiangyi w_07 w_14
map          1  qingwu
gate         5  w_03 w_04 w_12 w_13 w_15
== 问题 {"P0":8,"P1":4,"P2":6} ==
[P0] 撞桥段 | dan_granny / chen | 人物 | deliver/N-06:src/data_people_ext.js:127 | main:src/data_people.js:37 | deliver/N-06:src/data_people_ext.js:129
   丹房婆婆与陈执事的招牌本事是同一件「听火声判火候」：一个「添柴不用眼睛看，听火声就知道该添几根」，一个「看火不用眼，用耳朵」。同场景（alchemy）两位守炉人，玩家分不出谁是谁；婆婆 bio 35 还把两人写在同一口炉边。
   改法：把婆婆的本事改成「闻味/摸炉壁/听丹滚」中只留一样，且与陈执事的「听柴火」错开；bio 35 保留同处一室，但别再重复他的判断方式。
[P0] 撞桥段+称谓错 | swordmaid / nvzi | 人物×账本×心事 | deliver/N-07:src/data_people_ext2.js:20 | main:src/data_people.js:93 | deliver/N-07:src/data_people_ext2.js:26 | main:src/data_ledger_ext.js:41 | deliver/M-04:src/data_mind_ext3.js:54
   守剑婢（剑冢守婢）与旧的守剑人（那个女子）同场景同职务；「剑+名字」这个剑冢核心意象被三层重复：新人「有人来取剑，先问插剑的人叫什么」、旧账本 swordkeep「底下压着一个名字，拔了风就把名字吹散」、M-04 心事「碑上要是有名字，我就还」。三个来源都在讲「名字寄在剑/碑上」。
   改法：守剑婢只留「认剑不认人」的动作，不再碰碑上名字与取剑问答；把「碑上名字」整条线还给 nvzi 与 swordkeep。称谓统一：她叫「守剑婢」，nvzi 一律「守剑人/那个女子」。
[P0] 撞桥段 | lib_clerk / lib_scribe | 人物 | deliver/N-06:src/data_people_ext.js:55 | deliver/N-07:src/data_people_ext2.js:54
   藏经阁两位新人的记忆点是同一句：老执事「手指是黑的，洗不净，墨早吃进肉里」，抄书人「指尖常年有墨，洗不净」。同场景、同手艺、同狼狈相，立绘之外没有区分度。
   改法：抄书人换成「纸/裁/订」的手上痕迹（纸边割口、浆糊、线头），把「墨吃进肉」只留给抄了六十年的老执事；两人的话也别都用「洗不净」。
[P0] 称谓错（同图不同人） | fu_shopgirl / fu | 人物（立绘） | deliver/N-07:src/data_people_ext2.js:85 | main:src/life.js:5730 | main:src/data_people.js:184 | deliver/S-09:docs/lore/new-people-2.md:363
   符摊小妹用 b_02.png，而旧事件卡 n_fu 早把同一张图给了「卖符的人」（PEOPLE.fu 自己用的是 b_07.png）；两人又都支符摊（一个广场、一个藏经阁阶下）。同一张脸先当旧符贩、再当新符摊小妹，玩家会认成同一人。S-09 §3.3-2 已预警；N-07 报告「无人占用」只对了 PEOPLE，漏了事件卡。
   改法：换一张未占用立绘；若 lead 不批换图，就在两人 lines 里明写「两摊相邻、眉眼有几分像」，并在图鉴里标「同图不同人」。
[P0] 年龄窗冲突（离场后仍被点名） | zongzhu | 人物×主线 | deliver/N-06:src/data_people_ext.js:23 | main:src/data_mid.js:143 | main:src/data_mid.js:147 | main:src/life.js:539
   新人物「掌门」是一条从 0 到 85 档的常驻词条，但主线 mid_new_head（70 岁起）已经写「掌门换了。旧的那个坐化在冬天，新的是你看着长大的那一辈」。70 岁后老掌门已死，人物栏仍可邀约、bio 85 还在「把名册推给你」；NPC_GONE 也没接 zongzhu，`isGone` 拦不住。
   改法：二选一：① 把 zongzhu 接进 NPC_GONE（gate 用 mid_new_head 的旗标），bio 85 改在 70 岁前；② 改 mid_new_head 的措辞为「换了掌门，旧的那个还在后殿」并补换代后的人物状态。需动 life.js，待 lead 定。
[P0] 离场后仍被点名 | laozu | 结局 | deliver/S-06:docs/lore/endings-2-final.md:105 | deliver/S-06:docs/lore/endings-2-final.md:167 | main:src/life.js:522 | main:src/life.js:523
   结局「灯 lamp」的入口与判词都落在守台老人身上（74 岁 q2_35「给守台老人」、judgment「守台老人走的那年，把火钳留给了你」），但 WORLD_BEATS 里守台老人 49 岁就死了（laozu_dead），且 NPC_GONE 会把他从后续卡里滤掉。74 岁这一档没有人可以「给」。
   改法：把「灯」的落点从守台老人改成「台边的空位/他自己的火钳」，或把 lamp 入口前移到 49 岁前；判词改回忆口气。属 S-06 条件表，待 lead 定。
[P0] 离场后仍被点名 | zhao | 结局 | deliver/S-06:docs/lore/endings-2-final.md:132 | deliver/S-06:docs/lore/endings-2-final.md:98 | main:src/life.js:512 | main:src/life.js:513
   结局「推 push」判词写「台上站着赵阈」，落点在 52 岁的渡劫台；但赵阈 33 岁就下山（zhao_leave，NPC_GONE）。玩家 33 岁后再也遇不到他，结局却把他放上台，还是「换一个人上去」那条线的主角。
   改法：判词改成「台上站着的那个人，像赵阈」或换成无名弟子；若坚持是赵阈，push 的条件要改成「33 岁前已 met.zhao」并在正文里交代他为何回来。
[P0] 称谓错+撞桥段 | measure_elder / elder_03 | 人物 | deliver/N-06:src/data_people_ext.js:86 | main:src/data_people.js:401 | main:src/data_people.js:403 | main:src/data_mind_ext2.js:64
   「执尺长老」与既有「执法长老」只差一字，同场景（plaza）、同为长老、同样拿尺：一个乌木尺量灵根，一个戒尺镇门规（M-03 还有一条「裂了的戒尺」）。名字＋道具双重撞车，玩家会读混。
   改法：二选一：① 新人改名「测灵执事/量尺执事」（降一级，避开「长老」）；② 保留名字但把道具换成「测灵石/灵根簿」，不再用尺。称谓表里两条必须能一眼分开。
[P1] 漏钩子 | 8 位新人物 | 人物×心事×账本×结局 | deliver/N-06:src/data_people_ext.js:12 | deliver/N-07:src/data_people_ext2.js:18
   8 位新人在合并后的世界里命中数全是 0：MINDS 183 条里 npc 指向他们的 0 条、正文点名 0 条；32 张账本开头卡里 who 是他们的 0 条；S-06 的 12 类结局一处未提。人物栏能加好感、能邀约，但往下的三层全是空的。N-08 未合入前不建议先把 8 人放进 PEOPLE_ORDER。
   改法：按 S-09 §4 的交叉表给每人挂 1–2 句 lines 钩子（不改判定），等 N-08 补 invite/join 与 PAIR_BONDS；账本只挂现有链，不新增链。
[P1] 称谓错（地点） | measure_elder | 人物 | deliver/N-06:src/data_people_ext.js:89 | main:src/scenes.js:1062 | main:src/data_mind.js:74
   执尺长老的 meet 写「山门测灵石前排队」，但测灵石在广场（scenes.js 两处写「广场正中一方测灵石」），新人词条自己的 scene 也是 plaza；旧心事 newbie_start 的 key 是 visit_gate、文案却写「宗门广场」。同一块石头三个口径。
   改法：统一成「广场测灵石」：新人 meet 改「广场测灵石前」，newbie_start 的 key 若要改 visit_plaza 属旧文件，报 lead。
[P1] 离场后仍被点名 | zhao | 心事（旧稿） | main:src/data_mind_ext.js:255 | main:src/data_mind_ext.js:270 | main:src/life.js:513
   旧稿 M-02 的 mx_zhao_night（40 岁）与 mx_zhao_erase（45 岁）都挂在赵阈身上，而他 33 岁离场；pickMind 的 `!isGone` 会整条滤掉，这两条一世都开不了口。不是本轮新稿造成，但 W3 把 zhao 的账本链收在 33 岁前，更显得这两条是死卡。
   改法：把两条的 npc 换成 zhao 的替代者（如 w_01/师叔），或把 when 收到 33 岁前；若保留，就在报告里标「随赵阈离场，永久不可达」。
[P1] 年龄窗冲突 | chen / laozu / zhao | 账本（旧稿） | main:src/data_ledger.js:94 | main:src/data_ledger_ext.js:81 | main:src/data_ledger_ext4.js:44 | main:src/data_ledger_ext9.js:45
   旧账本有 4 张开头卡的 ageMax 越过 NPC_GONE：med（chen，18–60）、taikeep（laozu，20–60）、shicheng（zhao，22–55）、fuxu（chen，26–62）。人走后到期账会被 shelved，开头卡却在人走后才抽得到，等于开局即搁下。C-10/C-11 的新链已按离场年收紧（22–26 / 18–28），旧链没跟着改。
   改法：把这 4 张的 ageMax 收到离场年前（chen 41 / laozu 49 / zhao 33），或给它们 goneOk 的「人走了账还在」写法。
[P2] 称谓错 | swordmaid | 人物 | deliver/N-07:src/data_people_ext2.js:20 | main:src/data_chapters.js:223
   守剑婢的 title 写「守冢」，而旧内容里「守冢老人」是另一条链的人（rub 链 lg_rub_old_rub 的 name），world-bible 也把守剑人/守冢老人/守碑人分开。title 用「守冢」会把她和守冢老人并成一人。
   改法：title 改成「剑冢 · 守剑婢」或「剑冢」，把「守冢」留给守冢老人。
[P2] 称谓错（数值口径） | lib_scribe / fu_shopgirl / steward | 人物 | deliver/N-07:src/data_people_ext2.js:77 | deliver/N-07:src/data_people_ext2.js:141
   新人的 invite.need 用了 30 / 30 / 45，旧 28 人只用 15 / 35 / 60 三档（15×3、35×17、60×8）。邀约在非亲疏档位开口，人物页的档位提示对不上。
   改法：把 30/45 归到 35/60 两档，或在 FAVOR_TIERS 之外明确「30/45 是邀约专用阈值」。
[P2] 称谓错（同图不同名） | zongzhu / dan_granny / measure_elder | 人物（图鉴） | main:src/npc_pool.js:33 | main:src/npc_pool.js:21 | main:src/npc_pool.js:34
   三张新立绘在 npc_pool 里已有别的名字：zongzhu.png=宗主、dan_old_woman.png=柳婆婆、elder_measure.png=测灵长老。同一张脸在路人卡与人物志里叫两个名，图鉴会串。
   改法：图鉴口径统一按人物志（掌门/丹房婆婆/执尺长老），并在 npc_pool 的这三条上加注释「人物志同图」；不改 art。
[P2] 称谓错 | 掌门 | 人物（旧稿） | main:src/data_early.js:545 | deliver/N-06:src/data_people_ext.js:14
   旧事件 data_early「问路的老人」写「哪条路能上宗主殿」，新人词条与 S-09 都定「掌门 / 主殿」，world-bible 已禁「宗主」。一处旧稿没跟上。
   改法：把「宗主殿」改成「主殿」；同一句不用改别的。
[P2] 称谓错+漏接 | w_03 / 茶棚的老婆婆 | 账本（旧稿） | main:src/data_chapters.js:313 | main:src/data_people.js:493 | main:src/data_people.js:496
   主线 ch4_tea 的茶棚老婆婆与 w_03 山脚阿婆是同一个意象：都用「豁口/缺口」的碗、都守茶摊；但 ch4_tea 的三条 ledgerAdd 只写 name 不写 who，这条链不挂好感、也不进 NPC_GONE，玩家在账本里看到的是一个没有人物页的「茶棚的老婆婆」。
   改法：给三条 ledgerAdd 补 `who: 'w_03'`（若确认是同一人），并把 name 统一成「山脚阿婆」；若刻意是两个人，就把碗的细节改成两样。
[P2] 漏钩子（口径落后） | S-09 设计稿 | 文档 | deliver/S-09:docs/lore/new-people-2.md:13 | deliver/S-09:docs/lore/new-people-2.md:373
   S-09 §0 与 §4.1 按「账本 26 链 / 心事 135 条」写交叉表；本轮并入后实际是 32 张开头卡 + 4 条主线链（36 链）/ 183 条心事。C-10..C-15 的 6 条新链不在 S-09 的交叉表里，N-08 照着写会漏挂。
   改法：S-09 表格补 C-10..C-15 六条链与 M-04/M-05 的 48 条心事，或由 N-08 以本报告 §2 的实测数为准。

$ git status --porcelain
?? docs/handoff/REPORT_A-14.md
# out/ 在 .gitignore（L27），脚本按 A-11/E-09 惯例 git add -f 入库
```

复跑方法（任何一台 clone 都能对）：

```bash
git fetch origin '+refs/heads/*:refs/remotes/origin/*'
node out/A-14/audit.mjs --verify    # 56 条证据行逐行回读
node out/A-14/audit.mjs             # 计数 + 覆盖 + 问题表
node out/A-14/audit.mjs --md=summary   # §3 速览表
node out/A-14/audit.mjs --md=findings  # §3 详情块
```

---

## 5. 排除的误报（这部分比问题表重要）

1. **S-09 一开始取不到**：`git ls-tree origin/deliver/S-09` 报 `Not a valid object name`，第二遍 fetch 才出现（`8725d43`）。已按分支内容纳入，没有写成「不存在」。
2. **main 的 `src/data_people_ext.js` 是空 stub，注释还是「宗主/测灵执事/丹婆」**：`deliver/N-06` 的文件头已改成「掌门/执尺长老/丹房婆婆」。合入即消失，**不报**。
3. **N-07 说四张 art「无人占用」**：对 PEOPLE 成立；但 `life.js:5730` 的事件卡 `n_fu` 已把 `b_02.png` 给了「卖符的人」（`PEOPLE.fu` 自己用的是 `b_07.png`）。只报 `b_02.png` 这一张，其余三张不报。
4. **`mx_zhao_night` / `mx_zhao_erase`**（40/45 岁）是 M-02 旧稿，不是本轮新稿；降为 P1 并标「既有」。同理旧账本 `med/taikeep/shicheng/fuxu` 的 `ageMax` 越离场，合并成一条 P1，不拆成 4 条。
5. **M-04 的 `after` 跨 chain**（如 `mx_shen_roll` 属 `shenback`、新条属 `sheninn`）：这是既有「旧链收尾→新链起头」的写法，`badAfter` / `badNext` 实测均为 0，不算断链。
6. **coal / rub / boy / tea 的「孤儿回响」**：脚本第一版误报；它们的入口在 `data_chapters.js:179-337`，不在 `LEDGER_OPENERS`。已在脚本里改成全 `src/` 扫 `chain: '<名>'`。
7. **8 位新人的 `dsl` 字段**：不是新字段，旧 28 人里 23 人都有（`data_people.js` 共 23 处 `dsl:`）。
8. **`PEOPLE_ORDER` 19 而非卡面 15**：不是缺陷，是「11 + 4 + 4」的算术；只在 §0 说明，不当问题报。
9. **M-05 给 `w_01` 小弟子写 70 岁卡**：正文自己写了「当年的小弟子如今也老了」，是按年龄改写的，不算年龄窗冲突。

---

## 6. 待 lead 定 / 风险

1. **掌门与 70 岁换代（P0-05）**：接 `NPC_GONE` 要动 `life.js`，本卡只报。若不改，70 岁后人物栏仍站着已坐化的掌门。
2. **`lamp` / `push` 两条结局（P0-06/07）**：一个是 74 岁的旗标挂在 49 岁就死的人身上，一个是 52 岁的判词让 33 岁下山的赵阈上台。要么改判词口气，要么改条件表，属 S-06/S-02 层面的取舍。
3. **`b_02.png`（P0-04）**：换图要 lead + 美术批；不换就按 S-09 §3.3-2 写「两摊相邻、眉眼有几分像」，并在图鉴标「同图不同人」。
4. **四组撞车（P0-01/02/03/08）**：丹房「听火」、剑冢「剑+名字」、藏经阁「墨手」、广场「两个长老两把尺」。必须有一方让一步；A-14 只给改法，不定谁改。
5. **8 人零覆盖（P1-01）**：N-08 未合入前，这 8 条是「能加好感但没下文」。若本轮要合，建议先只上 4 人，或等 N-08 一起合。

---

## 7. 下一轮建议

- **N-08**：按 S-09 §4（补 C-10..15 六条链）给 8 人各挂 1–2 句 `lines` 钩子；不新增链、不新增心事。S-09 的交叉表还是按「26 链 / 135 心事」写的，以 §1 实测数为准。
- **旧账清理**：把 4 张开头卡的 `ageMax` 收到离场年前，或给 `goneOk` 写法；`mx_zhao_*` 两条换 owner 或收窗。
- **K-07 接 12 结局时**：先跑本报告的 §3 P0-06/07 两条，别把「守台老人 49 死」「赵阈 33 走」原样接进去。
