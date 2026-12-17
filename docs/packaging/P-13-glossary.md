# P-13 · 术语表 / 命名规范更新 / 中英对照

> 版本：2026-12-15 · 交付人：发行包装助手 · 卡：P-13（W2）
> 用途：① 统一玩家可见专名（中文）② 给 Steam 英文页/UI 用的对照底表 ③ 给后续写手与本地化外包的"事实表"。
> 依据：`docs/naming-consistency.md`（N-01~N-09 及执行结果）、`src/data_people.js`、`src/life.js`（`RANKS`/`ACTS`/`questions`/`endingOfBase`）、`src/data_chapters.js`（`CHAPTERS`）、`src/scenes.js`（面板标题）、`index.html`、`src/main.js`、`docs/ART_DIRECTION.md`。
> **本卡不接 1.0 多语言**：英文列只是"要出海时可以直接用"的预备稿；1.0 商店页语言按 deep-dive §8.2 末条 = 简体中文。中文专名列是**强制**，英文列标"待定"的表示需 lead 拍板。

---

## 0. 三条总规则

1. **一个东西只有一个中文名**。已经定过口径的（`naming-consistency.md` 执行结果）按定稿写；下表"口径"列标 `已定` 的不要再造新词。
2. **专名不意译**：「灵墟」永远写「灵墟」，英文直接用 `Lingxu`，不译成 "Spirit Ruins" 之类。
3. **系统词不换词**：命簿不叫"笔记本"，账本不叫"账单"，道行不叫"经验"。见 §5 禁用译法。

---

## 1. 世界观专名（中文定稿 / 英文候选）

| 中文（定稿） | 英文候选 | 定义（一句话） | 首次出现 | 口径 |
|---|---|---|---|---|
| 灵墟 | Lingxu | 这个世界/这座山门的名字；游戏名 | 标题页 | 已定（不意译） |
| 仙途 | the Immortal Path | 副标；修道这条路 | 标题页副标 | 已定 |
| 一世的账本 | one life, one ledger | 产品核心概念（对外一句话） | 商店页/README | 已定（P-02 待对齐措辞） |
| 山门 | the Sect Gate | 宗门入口；第一章名 | 全景/舆图 | 已定 |
| 内门 | the Inner Sect | 第二章名 | 命簿章节 | 已定 |
| 山底 | the Mountain's Foot | 第三章名；井所在处 | 命簿章节 | 已定 |
| 井口 | the Wellmouth | 第四章名；渡劫台所在 | 命簿章节 | 已定 |
| 宗门广场 | Sect Square | 测灵根、大比、碑 | 舆图 | 已定 |
| 炼丹房 | Alchemy Room | 开炉、火候、炸炉 | 舆图 | 已定 |
| 藏经阁 | Scripture Pavilion | 抄经、拜师、学手艺 | 舆图 | 已定 |
| 剑冢 | Sword Mound | 择剑；守剑人所在 | 舆图 | 已定（`naming-consistency` N-09） |
| 渡劫台 | Tribulation Terrace | 三问、登台、雷 | 舆图 | 已定 |
| 后山秘境 | the Back Mountain | 3D 五景（山坳·心渊·雾林·烬灯·石阵） | 标题页入口 | 已定（范围见 §4.3） |
| 迷雾森林 | Mistwood | 循声、遇兽 | 舆图 | 已定 |
| 心渊 | Heart Abyss | 试炼塔（独立页） | 标题页/后山 | 已定 |
| 烬灯 | Ember Lantern | 独立小游戏 | 标题页/后山 | 已定 |
| 剑狱 | Sword Prison | 2D 像素秘境（独立页） | 标题页「剑狱残卷」 | 已定 |
| 天阙剑冢 / 天阙剑阁 / 剑渊 | (Sword Prison 内部区名) | 剑狱内层级 | `docs/slice-contract.md` | 已定（对外不单列） |
| 风回原 | Wind-return Plain | 御剑小游戏，**已冻结** | 代码里仍有入口 | 1.0 不对外宣传 |
| 山脚 | the Foot of the Mountain | 茶婆、农户 | 事件卡 | 已定 |
| 甲子 | a sixty-year cycle | 时间单位（六十年） | 命簿 | 待定（英文是否保留音译 `jiazi`） |
| 落籍 | registration | 入宗登记 | 出身卡 | 待定（英文用 register/registration） |

---

## 2. 系统词（数值与机制）

| 中文（定稿） | 英文候选 | 定义 | 代码/依据 | 口径 |
|---|---|---|---|---|
| 道行 | Cultivation | 修行进度数值；到本境上限去洞府破境 | `life.js` `RANKS` at=0/80/200/380/560 | 已定 |
| 境界 | Realm | 练气/筑基/金丹/元婴/化神 | `life.js` `RANKS` | 已定 |
| 练气 / 筑基 / 金丹 / 元婴 / 化神 | Qi Refining / Foundation / Golden Core / Nascent Soul / Spirit Transformation | 五个境界 | 同上 | 已定 |
| 寿元 | Lifespan | 还能活几年（会随选择减少） | HUD `寿元 N`（`scenes.js` L649） | 已定 |
| 年岁 | Age | 今年多大 | 命簿首屏 | 已定 |
| 余寿 | years left | 寿元剩余（面板用词） | `yearsLeft()` | 已定（与寿元同义，面板内不混用，见 §4.2） |
| 灵石 | Spirit Stones | 通用货币 | `addLingshi` | 已定 |
| 悟 | Insight | 悟性点，影响闭关/渡劫 | `l.wu` | 已定 |
| 功德 | Merit | 做善事累计，影响渡劫 | `gainMerit` | 已定 |
| 业 / 业力 | Karma | 作恶累计，`业 +1` 写法 | `l.karma` | 已定（对外统一写「业」，不写「业力值」） |
| 因果账 | the Ledger (of debts) | 欠/恩/仇/约四类账 | `ledgerAdd`/`LEDGER_RETURNS` | 已定 |
| 欠 / 恩 / 仇 / 约 | debt / favor / grudge / pact | 四种账的类型 | `life.js` `ledgerOffers` L4295–4305 | 已定 |
| 到期 | due | 账到日子 | `e.due` | 已定 |
| 回响 | echo (return) | 到期时触发的那张卡 | `LEDGER_RETURNS`；注：**玩家可见文案是「回响卡」**（`scenes.js`、`life.js`）；「回声」只指心渊/剑狱带回的残式 | 已定（2026-12-16 按代码更正，旧写法「统一用回声」作废） |
| 了结 / 以物抵 / 缓几年 / 推掉 / 转 / 抵偿 | settle / barter / roll / refuse / turn / standin | 账的六类处置（9 个按钮） | `ledgerOffers` / `ledgerAct`；`test-ledger` 222 PASS | 已定（旧「四种处置」口径作废，见 §4.4） |
| 心事 | Unfinished Business | 有期限、要保管物的事 | `MINDS`（265 条） | 已定 |
| 命里人 | the One in Your Fate | 一世只认一个人，走四幕 | `data_fate.js` | 待定（英文备选 Fated One） |
| 三途 | the Three Paths | 丹 / 符 / 阵 | `data_dan`/`data_runes`/`data_arts` | 已定 |
| 丹 / 符 / 阵 | alchemy / talismans / formations | 三门手艺 | 同上 | 已定 |
| 剑意 | Sword Intent | 剑修积累值 | `l.swordIntent` | 已定 |
| 神功 | Arts | 功法（11 门，含师门传功） | `data_arts.js` | 待定（英文 Arts / Techniques） |
| 储物袋 | Satchel | 袋子/灵石/丹符 | `scenes.js` L4271 | 已定 |
| 本事 | Skills | 已学手艺与功法面板 | `scenes.js` L4330 | 已定 |
| 破境 | Breakthrough | 道行满，去洞府破境 | 洞府面板 | 已定 |
| 渡劫 | Tribulation | 登台挨雷 | `scenes.js` 渡劫台 | 已定 |
| 渡劫三问 | the Three Questions | 你怕死吗/你悔过吗/你还修吗 | `life.js` L1017/L1039/L1061 | 已定 |
| 大限 | the Last Day | 寿元尽，死在山上 | `scenes.js` L6071 | 已定（不译 "deadline"） |
| 轮回 | Reincarnation | 死后重开一世 | 主循环 | 已定 |
| 残念 | Lingering Thought | 跨世留下的东西 | `l.remnant` | 已定 |
| 图鉴 | Codex | 见过的 CG/实机/奇遇 | `scenes.js` L1028 | 已定 |
| 命簿 | the Ledger (book) | 记录这一世的书/面板 | `index.html` L85 | 已定（见 §4.1） |
| 账本 | the ledger (mechanic) | 命簿里的账页/可操作账 | `scenes.js` L4745/L8062 | 待定（见 §4.1） |
| 无名 | the Nameless | 玩家默认名；也是结局名 | 命名页/结局 | 已定 |

---

## 3. 人物称谓（W2 定稿 28 位；现有 `PEOPLE` 44 位）

> 只列玩家会看到的称呼；`key` 是代码 id，不要改。
> **2026-12-16 更新**：`PEOPLE` 已扩到 44 位。下表是 W2 定稿的 28 位；W3/W4 新增 16 位（`zongzhu`/`lib_clerk`/`measure_elder`/`dan_granny`、`swordmaid`/`lib_scribe`/`fu_shopgirl`/`steward`、`elder_su`/`herb_keeper`/`sweeper`/`smith`、`noble_lady`/`red_blade`）见 `src/data_people_ext*.js`，待补齐本表。

| 称呼（定稿） | key | 身份 | 备注 |
|---|---|---|---|
| 陈执事 | `chen` | 丹房执事 | 已有 `med` 链（药钱） |
| 沈三 | `shen` | 同期外门 | 已有 `lend` 链 |
| 守剑人（那个女子） | `nvzi` | 剑冢 | **不写「守门人」**（N-01 已修） |
| 守台老人 | `laozu` | 渡劫台 | N-01 覆盖 |
| 小满 | `xiao` | 丹房药童 | `save` 链 |
| 卖符的人 | `fu` | 符摊 | — |
| 白棠 | `baitang` | 剑修 | `swordlend` 链 |
| 绛衣 | `jiangyi` | 魔道 | `jiangdan` 链 |
| 裴七 | `peiqi` | 同门 | `night` / `grudge` 链 |
| 赵阈 | `zhao` | 内门 | 结局「推」里有他 |
| 青梧 | `qingwu` | 溪边散修 | `herbhelp` 链 |
| 沈红绡 | `lv_02` | 江湖客 | — |
| 执法长老 | `elder_03` | 宗门执法 | — |
| 师叔 | `lv_04` | 同门前辈 | — |
| 小弟子 | `w_01` | 外门 | — |
| 山脚阿婆 | `w_03` | 茶婆 | — |
| 农妇 | `w_04` | 山下农户 | — |
| 落魄散修 | `w_05` | 江湖散修 | — |
| 说书人 | `w_06` | 走方说书 | — |
| 魔道女子 | `w_07` | 魔道 | — |
| 哑剑客 | `w_08` | 游历剑客 | **不能说话**（只写字/递物） |
| 盲厨子 | `w_09` | 斋堂 | — |
| 小童 | `w_10` | 山中小童 | — |
| 妖修少年 | `w_11` | 妖族 | — |
| 游方老道 | `w_12` | 云游道士 | — |
| 商队女子 | `w_13` | 走商行首 | — |
| 面具客 | `w_14` | 神秘客 | — |
| 游方僧 | `w_15` | 行脚僧 | — |

（另有 `zhouyan` 周砚：主线对手，不在 `PEOPLE` 里，见 `data_chapters.js` `RIVAL_DEF`。）

---

## 4. 命名规范更新（本轮核对出的冲突）

> 只报告 + 给建议名，**不改代码**（改动见 P-14 替换表）。

### 4.1 命簿 vs 账本（同一物的两个词）

- 现状：面板名用「命簿」（`index.html` L85、`scenes.js` L6983「命簿与账本」），账页/机制用「账本」（`scenes.js` L4593「账本 · 最近六行」、L4745「清修账本」、L8062「账本问心」、L4368「账本还是空的」）。
- 建议：**命簿 = 书/面板；账本 = 书里的那一叠账页（机制）**，并在首次出现处用一句括号注解统一（"命簿（账本）"只在入门页出现一次）。对外文案（商店页）统一用「命簿」，机制解释处用「账本」，两者不互换。
- 影响：P-11 已按此口径写（长描述同时出现"命簿"与"账本"）。

### 4.2 寿元 vs 余寿

- 现状：HUD 写「寿元 N」（`scenes.js` L649），部分面板写「余寿」。
- 建议：**HUD/正文统一「寿元」**；「余寿」只在说明性句子（"余寿不多"）里用，不作标签。

### 4.3 后山秘境的边界

- 现状：三种说法并存——①`README.md` §五「开发入口」：`backhill.html`=后山 3D 枢纽、`secret-realm.html`=四图秘境（雾林/药谷/剑冢/雷泽）、`shijing.html`=后山秘境（本版已给 `backhill`/`secret-realm`/`abyss` 标「仓库保留，未上线」）；②`src/main.js`：后山五景＝山坳·心渊·雾林·烬灯·石阵；③`src/data_people.js`/事件卡里"后山秘境"常指 three.js 秘境（寻信物）。
- 建议定稿：**后山秘境 = 3D 五景（`shijing.html`，后山·山坳 / 心渊·守塔人 / 雾林·听雾 / 烬灯·长明 / 后山深处·石阵）**；四图秘境（雾林/药谷/剑冢/雷泽）与剑狱、心渊、烬灯是**独立入口**，对外统称"支线"，不并入"后山秘境"。
- 影响：P-11 截图第 10 张标注"支线"。

### 4.4 账本机制：六类处置（9 个按钮），全部已实现

- 现状：`ledgerOffers`（`src/life.js`）返回 `settle` / `barter` / `roll` / `refuse` / `turn` / `transfer` / `standin` / `life` / `karma` 九个 key，`ledgerAct` 每个都有执行分支；`scenes.js` 把它们排成「主行 4 + 次行 5」；`node scripts/test-ledger.mjs` **222 PASS**。
- 归类：**了结**（`settle`，按钮随账类变：催还/收下/赔礼/践约）、**以物抵**（`barter`）、**缓几年**（`roll`）、**推掉**（`refuse`）、**转**（`turn` 转成别类 / `transfer` 转给别人）、**抵偿**（`standin` 托人代还 / `life` 以命抵 / `karma` 背业清账）。
- 链上的旧事（有回响卡的）不能转、不能托人代还；第一次回响露面或到期之前，了结/以物抵/抵偿也是灰的。
- 建议：对外/对内一律写 **六类处置**；旧口径「四种处置 / 转·替还未实现」**作废**（那是 K-17 之前的状态）。
- 影响：P-11 长描述、P-12 旁白、P-16 媒体包已按六类处置改。

### 4.5 章 vs 幕（两套四段结构）

- 现状：`ACTS` 四幕＝山门之外 / 乙字第七 / 山底下有东西 / 台上（`life.js` L6123–6128，大限页写「第N幕」，`scenes.js` L6078–6080、L4531）；`CHAPTERS` 四章＝山门 / 内门 / 山底 / 井口（`data_chapters.js`，命簿章节面板）。
- 风险：玩家会同时看到"第几章"和"第几幕"，两套都是四段，容易混。
- 建议：**章 = 境界章（按境界推进，命簿里）**；**幕 = 主线幕（按年岁推进，大限/结局页）**，并在 P-14 修掉混用（如 `docs` 里"故事停在第一章"应改"第一幕"，与代码一致）。

---

## 5. 界面文案中英对照（可直接用于英文 UI）

| 中文（现状） | 位置 | 英文 |
|---|---|---|
| 灵墟 / LINGXU · 仙途 | `index.html` L65–66 | Lingxu · the Immortal Path |
| 入此墟者，各凭灵根，各结因果 | `index.html` L69 | All who enter are judged by their roots, and bound by what they owe. |
| 继续命途 | `index.html` L73 | Continue |
| 新开一世 | `index.html` L77 | New Life |
| 剑狱残卷 | `index.html` L83 | Sword Prison: Fragments |
| 后山秘境 | `index.html` L84 | Back Mountain |
| 命簿 | `index.html` L85 | Ledger |
| 设置 / 说明 / 制作名单 | `index.html` L86–88 | Settings / About / Credits |
| 此簿尚白 · 新开一世，第一笔由你落 | `index.html` L93 | A blank ledger. The first entry is yours. |
| 残卷命簿 · 因果自记 | `index.html` L109 | A worn ledger, kept by causes and debts. |
| 一世一簿 · 因果自记 | `src/main.js` L448 | One life, one ledger — debts write themselves down. |
| 测灵根 / 炼一炉 / 择一剑 / 寻信物 | `scenes.js` L637–640 | Read your roots / Fire a furnace / Choose a blade / Find a token |
| 寿元 64 | `scenes.js` L649 | Lifespan 64 |
| 宗门广场 · 测灵根 | `scenes.js` L1851 | Sect Square — Spirit Roots |
| 炼丹房 · 炼一炉丹 | `scenes.js` L2565 | Alchemy Room — One Furnace |
| 剑冢 · 择一柄剑 | `scenes.js` L2807 | Sword Mound — Choose a Blade |
| 渡劫台 · 登台 | `scenes.js` L3671 | Tribulation Terrace — Ascend |
| 渡劫台 · 第X问 | `scenes.js` L3656 | Tribulation Terrace — Question {n} |
| 藏经阁 · 抄一卷经 | `scenes.js` L4023 | Scripture Pavilion — Copy a Scroll |
| 储物袋 | `scenes.js` L4271 | Satchel |
| 本事 | `scenes.js` L4330 | Skills |
| 清修账本 | `scenes.js` L4745 | The Quiet Ledger |
| 闭关 | `scenes.js` L4786 | Seclusion |
| 大限 / 身死 | `scenes.js` L6071 | The Last Day / Death |
| 终 | `scenes.js` L6074 | End |
| 入门 · 这一世怎么走 | `scenes.js` L6960 | Primer — How a Life Goes |
| 账本问心 | `scenes.js` L8062 | Ledger's Reckoning |
| 债 找 上 门 | `scenes.js` L5447 | The Debt Comes Calling |
| 你怕死吗？ | `life.js` L1017 | Are you afraid to die? |
| 你悔过吗？ | `life.js` L1039 | Do you regret it? |
| 你还修吗？ | `life.js` L1061 | Will you keep cultivating? |
| 碑 / 还 / 推 / 回 / 无名 / 雷 / 出 / 账 / 井 / 灯 / 魔 / 传 | `codex.js` `ENDINGS`（12 条）；`life.js` `endingOf` | The Stele / Return / The Push / Coming Back / Nameless / Thunder / Out / The Ledger / The Well / The Lamp / The Demon / The Heir |
| 图鉴 · CG 与实机掠影 | `scenes.js` L1028 | Codex — CG & In-Game Glimpses |

> 英文为**候选**，未做母语润色；1.0 若不做英文，本列只作占位。

---

## 6. 禁用译法 / 禁用写法

| 禁用 | 原因 | 应写 |
|---|---|---|
| Spirit Ruins / Soul Wasteland（灵墟） | 专名不意译 | Lingxu |
| notebook / diary（命簿） | 丢了"账"的机制义 | Ledger |
| karma points（因果账） | 不是积分系统 | the ledger / debts |
| EXP / level（道行） | 不是经验条 | Cultivation |
| boss fight（渡劫） | 不是战斗 Boss | Tribulation |
| lover / romance（命里人） | 命里人不是恋爱系统 | the One in Your Fate |
| quest log（心事） | 心事有期限与保管物，不是任务列表 | Unfinished Business |
| sword hell（剑狱） | 音义都不对 | Sword Prison |
| 守门人 | 与「守剑人」撞名（N-01） | 守剑人 |
| 回响（玩家文案） | 2026-12-16 按代码更正 | 回响 / 回响卡 |
| 回声（指账本到期那张卡） | 与「回响」混用是错的 | 回声（只指心渊/剑狱残式） |
| 旧伤（指剑狱那一处） | N-02 已统一 | 剑伤 |
| 四种处置 / 六机制（还/抵/赖/转/替还/以物抵） | 旧枚举既漏「以命抵·背业清账」，又把已实现的「转」写成未实现 | 六类处置：了结 / 以物抵 / 缓几年 / 推掉 / 转 / 抵偿 |
| 开放世界 / 联机 / 多语言 / 动作 | 与事实不符 | — |

---

## 7. 繁中与英文的决策（待 lead 定）

| 项 | 现状 | 建议 | 成本 |
|---|---|---|---|
| 简体中文 | 已有 | 1.0 唯一语言 | 0 |
| 繁体中文 | 无 | 若做，只换字形 + 术语表校对（"里/裡"、"台/臺"），不建议机翻 | 低（需人工过一遍 10 万字） |
| 英文 | 无 | 1.0 不做；商店页可做英文页但不提供英文游戏 | 高（10 万字 + 术语统一 + 母语润色） |
| 其他语言 | 无 | 不做 | — |

依据：deep-dive §8.2 末条（"不做英文则明确中文 only"）。

---

## 8. 待 lead 定

1. **英文主标**：`Lingxu` 单词，还是 `Lingxu: A Life in Ledgers`（P-11 §10 也提到）。
2. **命里人的英文**：`the One in Your Fate` / `Fated One` / 保留 pinyin `mingliren`。
3. **甲子/落籍** 是否音译保留（`jiazi` / `luoji`）。
4. **是否做繁中**：若做，术语表需出一版繁中对照（本卡未做）。
5. **§4.1 命簿/账本** 是否按本卡定义落地改文案（改动在 P-14 替换表里已列）。
