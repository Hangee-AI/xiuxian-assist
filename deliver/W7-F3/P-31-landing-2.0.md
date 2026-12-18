# P-31 · 《灵墟》落地页 2.0（W7-F3）

> 2026-12-19 · W7-F3（P1，F 传播/包装轨）· 交付分支 `deliver/W7-F3` · 基线 `lingxu/integration@d769fbb`
> 依据：`main@b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` F3 卡面 + `docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）。
> 口径：数字只用 R-18-08 对外口径；AI 预生成披露与 `P-02 §4-Q7` / `P-04 §2` / `src/legal-config.js` 逐条一致；合规状态对齐 F2（`deliver/W7-F2:deliver/W7-F2/store-page-2.0.md` §9）。
> 状态：**发行前展示稿（DRAFT）**——未部署、未上 Steam；价格、折扣、发售日、上线地区、运营主体、发行商、联系邮箱均为「待 lead 定」。

---

## 0. 一页结论

- **落地页 2.0 已完成**：`docs/store/landing.html` 重写为 2.0，首屏静音循环（17.54 秒、无音轨、1280×720 H.264）+ 一句话钩子 + 三卖点；截图画廊 **8 张** 1920×1080；玩法 **3 步**；试玩 CTA；FAQ **6 条**（时长 / 结局 / AI / 授权 / 配置 / 真人试玩）；移动端 390 验收；未改 `/` 路由与游戏源码。
- **数字只用 R-18-08 口径**：事件 **717**（含 E1 新增 30）、心事 **265**、人物 **44**（人物栏 27 / NPCS 11）、开篇 **42** + 回响链 **46**、主线 **54**（4 章）、图鉴 **244** 去重 **190**、`src/data_*.js` 中文 **322,508** 字（约 32 万字）；40 世中位 **117** 卡 / 纯读实读 **64** 分（raw 59）/ 含决策实读 **79** 分（raw 74）。旧口径事件数与字数在本卡交付物中 **0 命中**。
- **合规不隐**：AI **预生成**披露（7 句逐字同 `src/legal-config.js`，含「游戏运行时不调用任何 AI 模型」「不含真人配音、也不含对真人声音的克隆」）；**88 条 BLOCKED**（B1 12 + B2 60 + B3 16）；基线 **130 条 CLEAR**；发布树另有 **247 条 BLOCKED**（历史口径）；**真人试玩 0/5**。页面不写「全部素材已获商用授权」「BGM 已清权」「已验证好玩」。
- **去 AI 味**：页面正文只写具体物、动作、价钱与规则（三块灵石、一碗药、一枚旧铜钱、炉次、符料、80%、3 回合 × 2 选 1）；不用排比句与总结口号。
- **自检**：`python3 deliver/W7-F3/verify_f3.py` → **PASS 61/61**；1440 / 390 / 1920 三视口 `scrollWidth == 视口宽`，图片全载，console error 0，外部请求 0，视频 17.54 秒且无音轨，reduced-motion 回退与暂停/播放按钮可用。

---

## 1. F3 卡面要求 → 交付位置

| 卡面要求（DISPATCH F3 原文） | 交付实现 | 证据 |
|---|---|---|
| 首屏静音循环 15–20s 视频/动图 | `docs/store/media/landing-loop-1080p.mp4`：**17.54 秒**、1280×720、H.264、**无音轨**；由 1.0-rc 实拍静帧（W7-F2 截图 + W7-B1 主视觉）做慢推与交叉淡入，页面明示「实机画面静帧剪辑，非录屏；F1 预告片到位后替换」；`poster` 用 `img/keyart-title-16x9.webp`；`muted autoplay loop playsinline`；`prefers-reduced-motion` 时隐藏视频显示静态主视觉；带「暂停动效 / 播放动效」按钮 | `docs/review/w7/F3/validation.json` `video.ffprobe`、`*.video_duration_15_20`、`*.reduced_motion_shows_fallback`、`*.motion_toggle_works`；生成脚本 `deliver/W7-F3/build-loop.py` |
| 一句话钩子 | 首屏 `p.hero-line`：「十六岁上山，一年只够做一件事；欠下的账写在命簿上，到期会带着旧物找上门。」 | `docs/store/landing.html` 首屏；§5.3 中英对照 |
| 三卖点 | `#pillars` 三栏：① 欠下的账，记着年份；② 一年一格，寿元是成本；③ 大限之后，进下一世。每条只写机制、物件与代价 | `landing.html` `#pillars`（`.pillar` × 3）；`verify_f3.py` `pillars_count_3` |
| 截图画廊 8 张 | `#gallery` `.gallery-grid .shot` × **8**，全部 1920×1080，来自 W7-F2 1.0-rc 线上实拍：S03 选择落账 / S02 舆图 / S05 到期回响 / S04 因果账 / S14 渡劫三问 / S06 命格 / S07 试炼斗法 / S08 丹道制符 | `docs/review/w7/F3/landing-1440.png`、`landing-390.png`；`deliver/W7-F2` 截图清单；`verify_f3.py` `gallery_count_8` |
| 玩法 3 步 | `#how` `.step` × **3**：① 测灵根，翻命格；② 每年选一件事，落一笔账；③ 渡劫三问，结算大限。另附 W7-F4 分享卡三样本（碑 / 雷 / 传） | `landing.html` `#how`；`verify_f3.py` `steps_count_3` |
| 试玩 CTA | `#play` 主按钮打开线上 1.0-rc：`https://xiuxian1-a10.pages.dev/`（2026-12-19 实测 HTTP 200，entry `index-zR0I_6LY.js`）；次按钮「同站游戏首页（/）」`href="/"`；Steam 愿望单为 disabled 占位；明示试玩包未发布、不放假链接 | `landing.html` `#play`；`verify_f3.py` `play_cta_live_url`、`root_route_link` |
| FAQ（时长/结局/AI/授权/配置） | `#faq` 6 条 `<details>`：单世时长 / 结局覆盖 / AI 披露 / 授权状态 / 配置要求（暂定表）/ 真人试玩 0/5；summary 含关键词「时长 / 结局 / AI / 授权 / 配置」 | `landing.html` `#faq`；`verify_f3.py` `faq_count_6`、`faq_topics`；`docs/review/w7/F3/faq-open-1440.png` |
| 移动端 | 390×844 全页验收：`scrollWidth=390`、无横向溢出元素、图片全载、视频与排版可用；画廊单列、导航收起、按钮全宽；另附 2 张 390×844 移动端实拍（事件卡 / 渡劫三问） | `docs/review/w7/F3/landing-390.png`、`m-hero.png`、`m-faq.png`；`validation.json` `390.*` |
| 不破坏 `/` 路由 | 未改 `index.html`、`sw.js`、`vite.config.js`、`src/**`、路由与存档 key；落地页保持独立静态文件 `docs/store/landing.html`（建议挂 `/store/landing.html`，`/` 仍是游戏标题页）；页面提供 `href="/"` 回游戏首页 | `git diff --name-only origin/lingxu/integration...` 仅 `docs/store/**`、`docs/packaging/P-31-landing-2.0.md`、`docs/review/w7/F3/**`、`docs/handoff/REPORT_W7-F3.md`、`deliver/W7-F3/**` |

---

## 2. 改动文件与边界

| 路径 | 内容 |
|---|---|
| `docs/store/landing.html` | **重写为 2.0**：首屏视频/海报、三卖点、内容体量、8 图画廊 + 移动端实拍、玩法 3 步 + 分享卡、试玩 CTA、FAQ 6 条、披露页脚；内嵌 CSS 与少量内联 JS（仅动效暂停/播放），无外链字体、图床、统计 |
| `docs/store/media/landing-loop-1080p.mp4` | **新增**：17.54 秒静音循环（1280×720 H.264，无音轨，1.96 MB），由 `deliver/W7-F3/build-loop.py` 生成 |
| `docs/store/img/` | **更新**：8 张 1920×1080 画廊图、2 张 390×844 移动端图、3 张 F4 分享卡样本、W7-B1 标题主视觉 jpg/webp；移除旧 1440×900 图与未引用副本 |
| `docs/store/evidence/` | **刷新**：`landing-1440.png`、`landing-390.png`、`validation.json` 与 2.0 页面一致 |
| `docs/packaging/P-31-landing-2.0.md` | **新增**：本文件（口径、来源、合规、中英对照、待定项） |
| `docs/review/w7/F3/` | **新增**：`landing-1440.png`、`landing-390.png`、`hero-1920x1080.png`、`faq-open-1440.png`、`m-hero.png`、`m-faq.png`、`validation.json`、`SHA256SUMS.txt` |
| `deliver/W7-F3/` | **新增**：`landing.html`、`img/`、`media/`、`P-31-landing-2.0.md`、`verify_f3.py`、`build-loop.py`、`validation.json`、`manifest.json`、`SHA256SUMS.txt` |
| `docs/handoff/REPORT_W7-F3.md` | **新增**：交付报告 |

**未触碰**：`src/**`、`index.html`、`scenes.html`、`sw.js`、`vite.config.js`、`package.json`、`public/**`、`docs/packaging/L-02*`、既有业务文档、`main` / `lingxu/integration` 分支。**未运行**：`build-*`、`vite`、`release-check`、`publish.sh`、部署。**未 push** `integration` / `main`；未 force。

---

## 3. 口径与事实来源

| 项 | 页面写法 | 来源 / 复核 |
|---|---|---|
| 事件卡 | **717**（含 30 张高光事件） | 用户 2026-12-19 口径 + R-18-08；`deliver/W7-F2:store-page-2.0.md` §2.4；`assistant/W7-E1:REPORT_W7-E1.md`（30 张，山门 6 / 剑冢 7 / 后山 6 / 渡劫 6 / 暮年 5）；E1 分支未合入基线，合入前不标已上线 |
| 心事 / 人物 | **265** / **44**（人物栏 27 / NPCS 11） | R-18-08；`src/data_people.js`、`src/life.js`（同 F2 复核） |
| 账本 / 回响链 / 主线 | **42** 开篇 + **46** 回响链 / **54** 节点（4 章） | R-18-08；`src/data_ledger*.js`、`src/life.js`（同 F2） |
| 图鉴 | **244** 项，去重 **190** 项 | R-18-08；`P-27-store-page-2.0.md` §2.4 |
| 中文字数 | **322,508**（`src/data_*.js`，约 32 万字） | R-18-08（2026-12-18 签字）；F2 §2.4 实测 |
| 时长 | 40 世中位 **117** 卡；纯读实读 **64** 分（raw 59）；含决策实读 **79** 分（raw 74） | R-18-08；`REPORT_INT19.md` / `REPORT_INT22.md`；F2 §2.5 |
| 结局 | 12 类：碑 / 还 / 推 / 回 / 无名 / 雷 / 出 / 账 / 井 / 灯 / 魔 / 传；1.0-rc 覆盖 **280 世 11/12 +「出」定向 PASS**；1.0 正式版必须 **12/12** | R-18-08；`src/codex.js` `ENDINGS`；F2 §2.6 |
| AI 披露 | 7 句逐字同 `src/legal-config.js` `aiDisclosure`；强调**预生成**、运行时无模型、无真人配音/克隆、不模仿在世艺术家、不含第三方 IP | `src/legal-config.js:201-209`；`P-02 §4-Q7`；`P-04 §2`；F2 §2.8；`verify_f3.py` 逐句比对 7/7 |
| 授权状态 | 基线 **130 条 CLEAR**；W7 **88 条 BLOCKED**（B1 12 主视觉 + B2 60 高光插画 + B3 16 立绘/表情）；W6-15 发布树 **247 条 BLOCKED**（历史口径） | `deliver/W7-F2:docs/review/w7/F2/compliance-evidence.md`；各 W7 分支 L-02 JSON 实测；`docs/packaging/L-02-rights-ledger.md` §12–§15 |
| 真人试玩 | **0/5（BLOCKED）**；P-21 主持包与反馈表已备；不编造推荐率 / NPS / 试玩时长 | `REPORT_P-21.md`、`REPORT_GATE-040.md`；F2 §9.3 |
| 线上试玩入口 | `https://xiuxian1-a10.pages.dev/`（2026-12-19 实测 HTTP 200；entry `index-zR0I_6LY.js` / `index-C8bpnKBU.css`；scenes.js sha1 `d3b60f4370…`） | 本卡 `curl` 复核 + F2 `compliance-evidence.md` §4 |
| 截图 | 8 张 1920×1080 画廊 + 2 张 390×844 移动端；全部来自 W7-F2 1.0-rc 实拍，未用 S01 标题图（线上标题页页脚仍显示旧版本号） | `deliver/W7-F2:screenshots/`、`screenshot-manifest.json` |
| 分享卡样本 | 3 张 1080×1350（第 3 世「碑」、第 7 世「雷」、第 12 世「传」），来自 F4 真实存档样本导出 | `docs/review/w7/F4/cards/`；`REPORT_W7-F4.md` §2–§3 |
| 配置要求 | 暂定表（Windows 10/11 64 位、双核 2.0 / 四核 2.5 GHz、4/8 GB、WebGL2、2 GB 暂定） | `P-02 §5`；待 K-02 桌面壳实测回填 |
| 版本 / 构建 | 页面写「1.0-rc 候选（编号待 lead 统一；基线 `lingxu/integration@d769fbb`）」；不写已上线 | 基线 `package.json` 仍为旧版本号，主分支为 1.0-rc 版本号；线上标题页仍显示旧号（F2 §9.4），待 lead 统一后重拍 |

---

## 4. 合规状态在页面的出现位置

| 事实 | 页面出现位置 |
|---|---|
| AI 预生成披露（7 句 + W7-B1/B2/B3 的 88 条 BLOCKED 说明） | FAQ「AI 生成内容怎么披露？」+ 页脚「AI 生成内容披露（预生成）」 |
| 88 条 BLOCKED（B1 12 / B2 60 / B3 16） | FAQ「素材授权都清完了吗？」+ 页脚「素材与授权」+ 试玩 CTA 状态列 + 页脚底栏 |
| 基线 130 条 CLEAR、发布树 247 条 BLOCKED | FAQ「素材授权都清完了吗？」+ 页脚「素材与授权」 |
| 真人试玩 0/5 | FAQ「有人试玩过吗？数据是真的吗？」+ 试玩 CTA 备注 + 页脚底栏 |
| 试玩包未发布、Steam 未上线 | 首屏备注、试玩 CTA、页脚底栏 |
| 价格 / 发售日 / 运营主体 / 发行商待定 | 页脚底栏明示「均为待 lead 定，未公布任何发行商或平台合作关系」 |
| 单机 / 离线 / 简体中文 / 12+；不做多语言承诺 | 首屏 eyebrow、meta 条、FAQ 配置、页脚 |
| 结局 11/12 现状 + 1.0 必须 12/12 | FAQ「有多少结局？现在都能走到吗？」 |

**页面不写**：全部素材已获商用授权、BGM 已清权、已验证好玩、开放世界、联机、多人、多语言、全程配音、发行商/平台合作、虚构下载地址、虚构试玩数据。

---

## 5. 对外文案：中文原稿 + 英文草稿

> 英文草稿仅供对外沟通参考，**均需母语润色（native-speaker polish）** 后再使用；游戏与页面首发仅简体中文，英文草稿不作为多语言承诺。英文草稿保持同一口径与同一组数字。

### 5.1 Meta

| 位置 | 中文原稿 | English draft (needs native polish) |
|---|---|---|
| `<title>` | 灵墟 · 一世的账本 | Lingxu · One Life, One Ledger |
| `meta description` | 《灵墟》修仙人生叙事 RPG：一年一格，账本会到期。717 张事件卡、322,508 中文字、12 类终局；可在线试玩 1.0-rc。 | Lingxu is a narrative cultivation-life RPG: one year buys one move, and every debt in your ledger comes due. 717 event cards, 322,508 Chinese characters, 12 endings; the 1.0-rc build is playable in the browser. |

### 5.2 导航与品牌

| 位置 | 中文原稿 | English draft (needs native polish) |
|---|---|---|
| 品牌 | 灵墟 / 一世的账本 | Lingxu / One Life, One Ledger |
| 导航 | 三卖点 / 截图 8 张 / 玩法 3 步 / 试玩 / FAQ / 披露 | Why it stands out / 8 screenshots / How it plays / Play / FAQ / Disclosure |
| 适龄 | 12+ 适龄提示 | 12+ age notice |

### 5.3 首屏

| 位置 | 中文原稿 | English draft (needs native polish) |
|---|---|---|
| Eyebrow | 修仙人生叙事 RPG · 单机 · 离线 · 简体中文 · 12+ | Narrative cultivation-life RPG · Single-player · Offline · Simplified Chinese · 12+ |
| 标题 / 副标 | 灵墟 / 一世的账本 | Lingxu / One Life, One Ledger |
| 钩子 | 十六岁上山，一年只够做一件事；欠下的账写在命簿上，到期会带着旧物找上门。 | You climb the mountain at sixteen. One year buys one thing. Every debt is written in your ledger, and when it comes due it returns with the old object in hand. |
| 主按钮 | 打开网页试玩 · 1.0-rc | Play in browser · 1.0-rc |
| 次按钮 | 看 8 张实机截图 | See 8 in-game screenshots |
| 说明 | 当前可在线试玩 1.0-rc 网页版。试玩包 `lingxu-1.0-rc-playable.zip` 尚未发布（W7-F5 制作中）；Steam 商店页与愿望单入口未上线，本页不放虚构链接。 | The 1.0-rc browser build is playable now. The demo zip `lingxu-1.0-rc-playable.zip` is not released yet (W7-F5 in progress). The Steam store page and wishlist are not live; this page has no placeholder download links. |
| 要点条 | 717 张事件卡 / 322,508 中文字（约 32 万）/ 12 类终局 / 无账号 · 无联机 · 无内购 · 无广告 · 无遥测 / 存档只留本机 | 717 event cards / 322,508 Chinese characters (~320k) / 12 endings / No account · no multiplayer · no microtransactions · no ads · no telemetry / Saves stay on this device |
| 媒体说明 | 首屏为 15–20 秒静音循环：1.0-rc 实机画面静帧剪辑（2026-12-19 线上实拍，非录屏）；F1 预告片到位后可替换。 | Hero is a 15–20 second silent loop: a still-frame edit of 1.0-rc gameplay captured live on 2026-12-19 (not screen recording); replaceable once the F1 trailer arrives. |
| 动效按钮 | 暂停动效 / 播放动效 | Pause motion / Play motion |

### 5.4 三卖点

| 位置 | 中文原稿 | English draft (needs native polish) |
|---|---|---|
| 区块标题 | 三卖点 / 账本、寿元、下一世 / 下面三件事决定了这一世怎么过，也决定了账上留下什么。 | Three points / Ledger, lifespan, next life / These three things decide how this life is spent and what remains on the ledger. |
| 01 标题 | 欠下的账，记着年份 | Debts carry a due year |
| 01 正文 | 借出去的三块灵石、陈执事炉边那碗药、裴七的一枚旧铜钱，都会在因果账上写明欠谁、多少、哪年到期。 | Three spirit stones lent out, the bowl of medicine by Steward Chen's stove, the old copper coin from Pei Qi: each is written into the ledger with who owes it, how much, and which year it comes due. |
| 01 要点 | 到期变成回响卡，带着当年的物件和原话找上门；可以了结、以物抵、缓几年或推掉；普通账还能转、托人代还、以命抵、背业清账；推掉扣问心；问心直接算进渡劫率 | On the due year it becomes an echo card and returns with the object and the exact words from back then; you can settle it, pay in kind, delay it for a few years, or turn it away; ordinary debts can be transferred, repaid by someone else, paid with your own life, or cleared by taking on the burden; turning it away lowers your conscience, and conscience counts toward your tribulation odds |
| 02 标题 | 一年一格，寿元是成本 | One year per move; lifespan is the cost |
| 02 正文 | 静修、游历、访友、营生、探秘境、休养共用一份寿元；炼丹从炉次里扣，制符要消耗符料，访友只涨亲疏。 | Seclusion, travel, visiting, work, secret realms, and rest all share one lifespan pool; alchemy costs furnace slots, talismans consume materials, and visiting only raises closeness. |
| 02 要点 | 试炼斗法 3 回合，每回合 2 选 1（攻 / 守 / 术），敌方意图明示；炼丹看火候条停绿区；制符一笔画；每世开炉上限 16 炉；破境三选一：稳破 80% / 以药助 / 强行；失败不清空进度 | Trial duels last 3 rounds with 2 choices per round (attack / defend / art) and reveal enemy intent; alchemy stops the heat bar in the green zone; talismans are drawn in one stroke; up to 16 furnace runs per life; breakthroughs offer 3 choices (steady 80% / aid with pills / force) with the success rate shown, and failure does not wipe progress |
| 03 标题 | 大限之后，进下一世 | After the final hour comes the next life |
| 03 正文 | 渡劫成或不成，都会进大限页：写这一世停在第几章、账上还剩几笔、判词是什么。 | Whether tribulation passes or fails, you reach the final-hour page: which chapter this life stopped at, how many ledger entries remain, and the verdict. |
| 03 要点 | 12 类终局；下一世换一种活法，图鉴、残念与旧物跟着走；后山五景 20 处观景点；云游御剑三段路、6 处见闻；12 人立绘、40 枚图标；结局页可生成本机分享卡（碑帖 / 命簿 / 山门三版式），不上传存档 | 12 endings; the next life can take another path while the codex, lingering echoes, and old objects carry over; five back-mountain scenes with 20 viewpoints; three sword-flight routes and 6 discoveries; 12 character portraits and 40 icons; ending pages generate a local share card in three layouts (stele / ledger / gate) without uploading saves |

### 5.5 内容体量

| 位置 | 中文原稿 | English draft (needs native polish) |
|---|---|---|
| 标题 | 内容体量（R-18-08 口径）/ 717 张事件卡，322,508 中文字 | Content volume (R-18-08 basis) / 717 event cards, 322,508 Chinese characters |
| 来源注 | 数字来源：R-18-08（2026-12-18 签字）+ E1 新增 30 张高光事件（合计 717）；截图来源：1.0-rc 线上实拍（W7-F2，2026-12-19）；基线 lingxu/integration@d769fbb。 | Figures: R-18-08 (signed 2026-12-18) plus 30 highlight events added by E1 (717 total). Screenshots: live 1.0-rc capture (W7-F2, 2026-12-19). Baseline: lingxu/integration@d769fbb. |
| 统计项 | 717 事件卡（含 30 张高光事件）/ 265 心事 / 44 人物（人物栏 27 / NPCS 11）/ 42 + 46 账本开头 42 张 + 回响链 46 条 / 54 主线节点（4 章）/ 244 · 190 图鉴 244 项（去重 190 项）/ 322,508 中文字（`src/data_*.js`，约 32 万字）/ 12 类终局 | 717 event cards (including 30 highlight events) / 265 inner matters / 44 characters (27 roster / 11 NPCs) / 42 + 46 ledger openers and 46 echo chains / 54 main-story nodes (4 chapters) / 244 · 190 codex entries, 190 unique / 322,508 Chinese characters (`src/data_*.js`, ~320k) / 12 endings |

### 5.6 画廊与移动端

| 位置 | 中文原稿 | English draft (needs native polish) |
|---|---|---|
| 标题 / 说明 | 实机画面 / 截图画廊 8 张 / 1920×1080，1.0-rc 线上实拍；由 W7-F2 采集，无调试层、无合成界面。 | In-game / 8 screenshots / 1920×1080, captured live from 1.0-rc by W7-F2; no debug overlays, no composited UI. |
| S03 | 选择落账 · 炉边那碗药：选项写明「欠一碗药钱」「摸出灵石付了 −3 灵石」「说不必，我自己熬」「顺路捎一程 −1 年 · 灵石 +12」。 | Choice written down · The bowl by the stove: options state "owe the price of a bowl" / "pay with spirit stones, −3" / "decline and brew it myself" / "escort on the way, −1 year, +12 spirit stones". |
| S02 | 一年一格 · 舆图：宗门广场、藏经阁、炼丹房、剑冢、渡劫台、符山、阵眼、洞府、后山秘境、迷雾森林；底栏为六种年度行动。 | One year per move · Map: sect plaza, scripture hall, alchemy room, sword tomb, tribulation platform, talisman mountain, array eye, cave, back-mountain realm, misty forest; the bottom bar holds six annual actions. |
| S05 | 到期回响 · 裴七的一枚旧铜钱：账上的年份到了，旧物与旧话被翻出来重新问一遍。 | Echo on the due year · Pei Qi's old copper coin: the year arrives and the old object and old words are brought back for another answer. |
| S04 | 因果账 · 可处置：欠谁、多少、哪年到期逐笔列出，可了结、以物抵、缓几年、推掉，也能转、托人代还、以命抵、背业清账。 | Ledger · actions: every entry lists who, how much, and the due year; settle it, pay in kind, delay, or refuse; also transfer, have another repay it, pay with your life, or clear it by taking on the burden. |
| S14 | 渡劫三问：你怕死吗、你悔过吗、你还修吗；问题引用这一世写下过的年份和原话。 | Three tribulation questions: Are you afraid to die? Do you regret anything? Will you keep cultivating? They quote the years and the exact words you wrote in this life. |
| S06 | 开局命格 · 三选一：命 / 运 / 劫三张牌翻面，每张一句白话解释；可跳过，之后在命簿回看。 | Opening fates · pick one of three: fate / fortune / tribulation cards flip with one plain-language line each; skippable and reviewable later in the ledger. |
| S07 | 试炼斗法：3 回合，每回合 2 选 1（攻 / 守 / 术），敌方意图明示；失败不清空进度。 | Trial duels: 3 rounds, 2 choices per round (attack / defend / art), enemy intent revealed; failure keeps progress. |
| S08 | 丹道制符：文火 / 武火 / 猛火 / 三煨四档火候；成功率、品质、耗时与失败代价写在同一屏。 | Alchemy and talismans: four heat tiers (gentle / strong / fierce / triple simmer); success rate, quality, time, and failure cost on one screen. |
| 移动端 | 390×844 移动端：事件卡与渡劫三问在 390 宽下无横向滚动，选项与正文一屏可读；触控目标不小于 44px。桌面键鼠是主操作方式，移动端为适配支持；本页同样按 390 宽排版验收。 | 390×844 mobile: event cards and tribulation questions have no horizontal scroll at 390px, with options and body text readable on one screen; touch targets are at least 44px. Keyboard and mouse on desktop is the primary setup; mobile is adapted support, and this page is also checked at 390px. |

### 5.7 玩法 3 步与分享卡

| 位置 | 中文原稿 | English draft (needs native polish) |
|---|---|---|
| 标题 | 玩法 3 步 / 从上山到下一世 | How it plays in 3 steps / From the mountain gate to the next life |
| 第 1 步 | 测灵根，翻命格：十六岁上山测灵根；三张命格牌（命 / 运 / 劫）翻面，每张一句白话解释。十秒内选一张，也可以跳过，之后在命簿里回看。 | Test your root, flip your fate: at sixteen you test your spiritual root; three fate cards (fate / fortune / tribulation) flip with one plain-language line each. Pick one within ten seconds or skip and review it later in the ledger. |
| 第 2 步 | 每年选一件事，落一笔账：在舆图上选去处或闭关，耗掉一年。事件卡 2–3 选 1，每项写清耗时、所得与风险；欠账记下对象、数目和到期年份。斗法、炼丹、制符、破境都在这一年里完成。 | Each year, pick one thing and write one entry: choose a place on the map or seclude yourself, spending one year. Event cards offer 2–3 choices, each stating time, gain, and risk; debts record the other party, the amount, and the due year. Duels, alchemy, talismans, and breakthroughs all fit inside that year. |
| 第 3 步 | 渡劫三问，结算大限：雷按账本与旧话问三句：你怕死吗、你悔过吗、你还修吗；回答改渡劫率与大限判词。成或不成都会进大限页，这一世收进命簿，下一世带着图鉴、残念与旧物重来。 | Three tribulation questions, then the final hour: thunder asks three questions drawn from your ledger and old words—Are you afraid to die? Do you regret anything? Will you keep cultivating? Answers change your tribulation odds and verdict. Pass or fail, you reach the final-hour page: this life closes in the ledger, and the next begins with codex, lingering echoes, and old objects. |
| 分享卡 | 结局分享卡（W7-F4）：结局页与大限页可生成分享卡：碑帖 / 命簿 / 山门三版式，由本机 Canvas 绘制，只在本机下载，不上传存档或个人信息。 | Ending share cards (W7-F4): ending and final-hour pages generate a share card in three layouts (stele / ledger / gate), drawn locally on Canvas and downloaded locally; no save or personal data is uploaded. |
| 图注 | 碑帖版式 · 样本（第 3 世 / 结局「碑」）/（第 7 世 / 结局「雷」）/（第 12 世 / 结局「传」） | Stele layout · sample (3rd life / ending "Stele") / (7th life / ending "Thunder") / (12th life / ending "Heir") |

### 5.8 试玩 CTA

| 位置 | 中文原稿 | English draft (needs native polish) |
|---|---|---|
| 标题 | 试玩 CTA / 现在可玩：网页版 1.0-rc / 不用注册，打开即玩；进度只存在本机浏览器。试玩包压缩包还在制作中，Steam 页未上线。 | Play now / Playable now: 1.0-rc in the browser / No sign-up; open and play. Progress stays in your browser. The demo archive is still in production and the Steam page is not live. |
| 按钮 | 打开网页试玩 · 1.0-rc / 同站游戏首页（/）/ Steam 愿望单 未上线 | Play in browser · 1.0-rc / Game home on this site (/) / Steam wishlist — not live |
| 备注 | 试玩包 `lingxu-1.0-rc-playable.zip` 尚未发布（W7-F5 制作中）；本页不提供虚构下载地址。真人试玩 0/5，尚无 5 位真人的原始记录。 | The demo zip `lingxu-1.0-rc-playable.zip` is not released yet (W7-F5 in progress); this page provides no placeholder download URL. Human playtests: 0/5, no raw records from five players yet. |
| 状态列 | 版本与状态：1.0-rc 候选（线上网页版已可玩，entry `index-zR0I_6LY.js`，scenes.js sha1 `d3b60f4370…`）/ 单机 · 离线 · 简体中文 · 12+，无账号、无联机、无内购、无广告、无遥测 / 授权未清完：W7 新增 88 条 BLOCKED；真人试玩 0/5；AI 披露与授权细节见 FAQ / 价格 / 发售日 / 主体 / 发行商：均待 lead 定，本页不写发行商关系 | Version and status: 1.0-rc candidate (browser build playable; entry `index-zR0I_6LY.js`, scenes.js sha1 `d3b60f4370…`) / Single-player · offline · Simplified Chinese · 12+; no account, multiplayer, microtransactions, ads, or telemetry / Licensing not cleared: 88 new W7 items BLOCKED; human playtests 0/5; see FAQ for AI and licensing details / Price, release date, operator, and publisher: pending lead decision; no publisher relationship is claimed |

### 5.9 FAQ

| 位置 | 中文原稿 | English draft (needs native polish) |
|---|---|---|
| 标题 | FAQ / 时长 / 结局 / AI / 授权 / 配置 | FAQ / Length / Endings / AI / Licensing / Specs |
| Q1 时长 | 单世时长？40 世模拟中位 117 张事件卡；纯读对外用实读口径约 64 分钟（同时披露 raw 59 分钟），含决策实读约 79 分钟（raw 74 分钟）。这些是 40 世模拟数据（R-18-08），不是真人试玩统计；真人试玩当前 0/5。 | How long is one life? Median across 40 simulated lives: 117 event cards; reading only: about 64 minutes by actual-reading estimate (raw 59 minutes disclosed alongside); with decisions: about 79 minutes actual-reading (raw 74). These are 40-life simulation figures (R-18-08), not human playtest statistics; human playtests are currently 0/5. |
| Q2 结局 | 有多少结局？现在都能走到吗？12 类终局：碑 / 还 / 推 / 回 / 无名 / 雷 / 出 / 账 / 井 / 灯 / 魔 / 传。大限页写这一世停在哪一章、账上还剩几笔没清，并给出判词；结局页可生成本机分享卡。1.0-rc 已知覆盖事实（R-18-08）：280 世（7 seed）11/12 +「出」定向测试 PASS；1.0 正式版必须 12/12（W7-E2 修复中）。本页不把 11/12 写成 12/12。 | How many endings, and can all be reached now? 12 endings: Stele / Return / Push / Back / Nameless / Thunder / Departure / Ledger / Well / Lamp / Demon / Heir. The final-hour page shows which chapter the life stopped at, how many entries remain, and the verdict; ending pages generate a local share card. Known 1.0-rc coverage (R-18-08): 11/12 across 280 lives (7 seeds) plus a targeted PASS for "Departure"; 1.0 must reach 12/12 (W7-E2 in progress). This page does not present 11/12 as 12/12. |
| Q3 AI | AI 生成内容怎么披露？本作在开发中使用生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型：文本（生成式 AI 辅助起草，再由开发者逐条改写、审校）；图像（场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像，经人工挑选与后期处理）；音频（背景音乐与部分环境音为 AI / 程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆）；视频（开场动画为 AI 生成视频，经剪辑与画幅处理）；3D（后山秘境五景的场景、贴图与音效由代码程序化生成（非 AI 模型输出）；后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出）。以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。W7-B1 主视觉、W7-B2 高光事件插画、W7-B3 立绘同属预生成 AI 图像，平台条款与生成记录尚未归档，L-02 标 BLOCKED。 | How is AI-generated content disclosed? Generative AI tools were used in development; all content is generated before release, and the game calls no AI model at runtime. Text: event cards, character dialogue, and narration were drafted with generative AI, then rewritten and reviewed line by line by the developer. Images: scene panoramas, maps, event CG, character portraits, and some prop textures are AI-generated, then hand-selected and post-processed. Audio: background music and some ambience are AI/procedurally generated or processed assets; opening narration is text-to-speech (TTS), with no human voice acting and no cloning of real voices. Video: the opening animation is AI-generated video, edited and reframed. 3D: the five back-mountain scenes, textures, and sound effects are procedurally generated in code (not model output); some 3D assets in the back-mountain hub and four realm maps come from AI 3D generation tools. Nothing imitates the specific work of a living artist, and no third-party IP characters are included. W7-B1 key art, W7-B2 highlight illustrations, and W7-B3 portraits are also pre-generated AI images; platform terms and generation records are not archived, and L-02 marks them BLOCKED. |
| Q4 授权 | 素材授权都清完了吗？没有全部清完，不宣称全部素材已获商用授权，也不写 BGM 已清权。基线 L-02：包内素材 130 条 CLEAR。W7 新增：88 条 BLOCKED（B1 主视觉 12 + B2 高光事件插画 60 + B3 立绘与表情 16）；合入后包内台账为 218 条（130 CLEAR + 88 BLOCKED）。W6-15 发布树台账另有 247 条 BLOCKED（发布树 efbdd46 历史口径，含 11 个 P0 音频文件），仍需 lead 处置。W7 的 88 条 BLOCKED 在 Steam AI 披露回执（G-04）与法务签收前保持 BLOCKED。 | Is all asset licensing cleared? Not fully; we do not claim all assets are commercially licensed or that BGM is cleared. Baseline L-02: 130 packaged items CLEAR. New in W7: 88 BLOCKED (12 B1 key art + 60 B2 highlight illustrations + 16 B3 portraits/expressions); after merge, the ledger is 218 items (130 CLEAR + 88 BLOCKED). The W6-15 release-tree ledger has another 247 BLOCKED (historical release tree efbdd46, including 11 P0 audio files), still pending lead action. The 88 W7 BLOCKED items remain BLOCKED until the Steam AI disclosure receipt (G-04) and legal sign-off. |
| Q5 配置 | 配置要求是什么？桌面端需求为暂定值，待 K-02 桌面壳实测回填：Windows 10 64 位（最低）/ Windows 11 64 位（推荐）；双核 2.0 GHz / 四核 2.5 GHz 以上；4 GB / 8 GB；支持 WebGL2 的集成显卡 / 独显或较新集显（后山 3D 场景更稳）；2 GB 可用空间（暂定）/ 2 GB 建议 SSD；键盘鼠标；支持 16:9 / 1920×1080 及以上。网页版可在桌面浏览器直接运行；390 宽移动端已做适配，但不是主操作方式，不做多语言承诺。 | What are the specs? Desktop requirements are provisional, pending K-02 desktop shell measurements: Windows 10 64-bit (min) / Windows 11 64-bit (rec); dual-core 2.0 GHz / quad-core 2.5 GHz+; 4 GB / 8 GB RAM; WebGL2 integrated GPU / discrete or newer integrated GPU (steadier for back-mountain 3D); 2 GB free space (provisional) / 2 GB SSD recommended; keyboard and mouse; 16:9 / 1920×1080 or higher. The browser build runs in desktop browsers; 390px mobile is adapted support, not the primary setup, and no other languages are promised. |
| Q6 试玩 | 有人试玩过吗？数据是真的吗？BLOCKED：真人试玩 0/5：P-21 主持包与反馈表已就绪，但尚未收到 5 位真人的原始记录。本页不编造玩家反馈、推荐率、NPS 或试玩时长；真人试玩完成前，不写「已验证好玩」。此项仍是 1.0-rc Gate 第 8 项的阻断点。 | Has anyone playtested it? Is the data real? BLOCKED: human playtests 0/5. The P-21 host kit and feedback forms are ready, but raw records from five players have not been received. This page does not invent player feedback, recommendation rates, NPS, or playtime; until playtests finish, it does not claim the game is "proven fun." This remains the blocker for item 8 of the 1.0-rc gate. |

### 5.10 页脚

| 位置 | 中文原稿 | English draft (needs native polish) |
|---|---|---|
| 区块标题 | 合规与披露 / AI 预生成披露、授权与发布状态 | Compliance and disclosure / Pre-generated AI disclosure, licensing, and release status |
| AI 小节 | AI 生成内容披露（预生成）：本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。文本/图像/音频/视频/3D 五条同 §5.9 Q3；以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。W7-B1 主视觉、W7-B2 高光事件插画、W7-B3 立绘为预生成 AI 图像，平台条款与生成记录未归档，L-02 标 BLOCKED；Steam AI 披露回执（G-04）待补。 | AI-generated content disclosure (pre-generated): Generative AI tools were used in development; all content is generated before release, and the game calls no AI model at runtime. The five items for text/images/audio/video/3D match §5.9 Q3; nothing imitates the specific work of a living artist and no third-party IP characters are included. W7-B1 key art, W7-B2 highlight illustrations, and W7-B3 portraits are pre-generated AI images; platform terms and generation records are not archived, L-02 marks them BLOCKED, and the Steam AI disclosure receipt (G-04) is pending. |
| 授权小节 | 素材与授权：基线 L-02 130 条 CLEAR；W7 新增 88 条 BLOCKED（B1 12 + B2 60 + B3 16）；发布树台账另有 247 条 BLOCKED（历史口径）；结论：不宣称全部素材已获商用授权，不写 BGM 已清权；待 AI 披露回执与法务签收；本页：静态页面，图片与视频均为本地文件，不加载第三方字体、图床或统计脚本。 | Assets and licensing: baseline L-02 130 items CLEAR; W7 adds 88 BLOCKED (B1 12 + B2 60 + B3 16); release-tree ledger has another 247 BLOCKED (historical basis). Conclusion: we do not claim all assets are commercially licensed or that BGM is cleared; pending AI disclosure receipt and legal sign-off. This page: static, with local image and video files only; no third-party fonts, image hosts, or analytics scripts. |
| 适龄 | 本作含打斗、生死与旧伤情节，建议 12 周岁以上玩家游玩。12+ | Contains combat, death, and old wounds; recommended for players aged 12 and up. 12+ |
| 版本 | 版本：1.0-rc 候选（编号待 lead 统一；基线 lingxu/integration@d769fbb）；截图：1.0-rc 线上实拍（W7-F2，2026-12-19；entry index-zR0I_6LY.js，scenes.js sha1 d3b60f4370…）；首屏循环：15–20 秒静音静帧剪辑（media/landing-loop-1080p.mp4，无音轨）；F1 预告片到位后替换 | Version: 1.0-rc candidate (number pending lead; baseline lingxu/integration@d769fbb). Screenshots: live 1.0-rc capture (W7-F2, 2026-12-19; entry index-zR0I_6LY.js, scenes.js sha1 d3b60f4370…). Hero loop: 15–20s silent still-frame edit (media/landing-loop-1080p.mp4, no audio track); replace when the F1 trailer arrives. |
| 底栏 | © 2026 灵墟项目组 · 单机 · 离线 · 简体中文 · 12+ / 本页为发行前展示稿，未上 Steam；价格、折扣、发售日、上线地区、运营主体、发行商与联系邮箱均为「待 lead 定」，未公布任何发行商或平台合作关系。真人试玩 0/5；W7 新增素材 88 条 BLOCKED。 | © 2026 Lingxu Project Team · Single-player · Offline · Simplified Chinese · 12+. This is a pre-release showcase page; not on Steam yet. Price, discount, release date, regions, operator, publisher, and contact email are all pending lead decision; no publisher or platform partnership is announced. Human playtests 0/5; 88 new W7 assets BLOCKED. |

---

## 6. 自检与证据

```text
$ python3 deliver/W7-F3/verify_f3.py
W7-F3 verify: PASS 61/61
evidence: docs/review/w7/F3

$ ffprobe -v error -show_entries format=duration,size:stream=codec_name,codec_type,width,height \
    -of json docs/store/media/landing-loop-1080p.mp4
duration=17.541667  size=1963410  streams=[{codec_name:h264, codec_type:video, width:1280, height:720}]
(无 audio stream)

$ curl -sS -o /dev/null -w "%{http_code}" https://xiuxian1-a10.pages.dev/
200
```

| 检查项 | 结果 | 证据 |
|---|---:|---|
| 1440×900 全页 | `scrollWidth=1440`，无溢出，图片全载，console error 0 | `docs/review/w7/F3/landing-1440.png`；`validation.json` `1440.*` |
| 390×844 全页 | `scrollWidth=390`，无溢出，图片全载，console error 0 | `docs/review/w7/F3/landing-390.png`、`m-hero.png`、`m-faq.png` |
| 1920×1080 首屏 | 主视觉 + 视频首帧 + CTA 可读 | `docs/review/w7/F3/hero-1920x1080.png` |
| FAQ 展开 | 6 条（时长 / 结局 / AI / 授权 / 配置 / 试玩 0/5） | `docs/review/w7/F3/faq-open-1440.png` |
| 视频 | 17.54 秒、1280×720 H.264、无音轨、muted/loop/playsinline | `validation.json` `video.ffprobe`、`*.video_*` |
| 无障碍动效 | reduced-motion：视频 `display:none`、静态主视觉 `display:block`、视频暂停；按钮可暂停/恢复 | `validation.json` `1440.reduced_motion_*`、`motion_toggle_works` |
| 外部请求 | 0（仅本地 http 服务、无第三方字体/图床/统计） | `validation.json` `*.external_requests` |
| AI 披露 | `src/legal-config.js` 7 句逐句命中 | `validation.json` `ai_disclosure_matches_legal_config` |
| 旧口径数字 | 0 命中（按数字边界复核） | `validation.json` `legacy_hits` |
| 必含合规项 | 88 条 BLOCKED / 130 条 CLEAR / 247 条 BLOCKED / 0/5 / 预生成 / R-18-08 口径数字 全部命中 | `validation.json` `required_copy_present` |
| 路由 / 源码 | 未改 `index.html`、`sw.js`、`src/**` | `git diff --name-only` 见报告 |

---

## 7. 已知限制 / 待 lead 定

1. **首屏视频素材**：F1 预告片尚未到位（`deliver/W7-F1` 未出现），当前 17.54 秒循环是 1.0-rc 实拍静帧剪辑（慢推 + 交叉淡入），页面已明示「非录屏」；F1 到位后替换为 15–20 秒静音片段即可，结构不用改。
2. **部署路径**：本卡只交静态文件，未部署。建议挂 `/store/landing.html`，`/` 保持游戏标题页；`href="/"` 已指回游戏首页。部署域名/路径待 lead 定。
3. **版本号**：基线 `lingxu/integration@d769fbb` 的 `package.json` 仍为旧版本号，`origin/main` 为 `1.0.0-rc.1`，线上标题页页脚仍显示旧号；页面写「1.0-rc 候选（编号待 lead 统一）」，待统一后重拍/回填。
4. **合入状态**：W7-E1（30 高光）、B1/B2/B3/B4、F2 尚未合入 `lingxu/integration@d769fbb`；页面数字按 R-18-08 + 用户 2026-12-19 口径写 717；对应素材与内容在合入前不得标为已上线。
5. **合规待办**：W7 新增 88 条 BLOCKED、发布树 247 条 BLOCKED、Steam AI 披露回执（G-04）、法务签收；真人试玩 0/5 仍需用户组织 5 位真人回填（P-21）。
6. **试玩包 / Steam / 价格 / 日期 / 主体 / 发行商**：均待 lead 定；当前只提供线上网页试玩，不提供虚构下载地址与愿望单链接。
7. **英文草稿**：§5 英文为对稿参考，需母语润色；不随页面发布，也不作为多语言承诺。
8. **截图选择**：未使用 W7-F2 的 S01 标题截图（线上标题页页脚仍显示旧版本号）；首屏用 W7-B1 主视觉 `keyart-title-16x9.webp`（该素材继承 B1 的 BLOCKED 状态，已在 §4 披露）。
