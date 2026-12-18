# REPORT_W6-14 · 商店/发布文案终稿核对 + 用户待填清单

> 卡：W6-14｜分支：`deliver/W6-14`｜基线：`origin/main` = `df151f0`（代码 `d73fd8c`，0.4.0）
> 口径：`docs/handoff/RULINGS_2026-12-18.md` R-18-06（事件 687 · 心事 265 · 人物 44（栏 27 / NPCS 11）· 开篇 42 · 回响 46 · 主线 54 · 图鉴 244 / 去重 190 · data 中文 324,488 · 40 世中位 118 卡 / 纯读 65 / 含决策 81（实读 71/87）· 重复 0.13% · 空档年 0；旧 588 / 637 作废）
> 范围：只改对外文档/文案与新增清单、报告；**未改游戏源码、未改游戏内文本（W6-04 范围）、未改热文件**；未改 `main`。

---

## 0. 给 lead 的结论

- **对外文案已对齐 0.4.0 / R-18-06**：核对并更新 **26 份既有文档 + 1 个商店落地页（已计入 26 份）+ 2 份新文档**（`USER-TO-FILL.md`、本报告）；既有文档 diff 为 **271 插入 / 387 删除**（含沿用 W6-02 的 P-18 重构 237 行）。
- **W6-02 已改的 6 份文档已沿用，不重复返工**：`README.md`、`P-01`、`P-02`、`P-18`、`P-27`、`P-15`（W6-02 分支 `7cdbebc` 已改，但基线 `main` 尚未合入；本卡采用其已改文本并在其上补 `NPCS 11`、去 AI 味、标签候选说明）。
- **W6-04 已定文本未重改**：W6-04 分支 `5181d22` 只改游戏内文本（51 文件 / 118 行 + `scenes.html` 1 行），本卡**未碰**这些文件；对外文档与 W6-04 无冲突。
- **W6-02 报告留给 W6-14 的旧数已清**：`P-20 / P-23 / P-25 / P-26 / P-29 / P-30` 等旧 637 / 261,185 / 113 卡 / 49/64 分口径已统一为 R-18-06；另补 `P-05 / P-07 / P-08 / P-10 / P-11 / P-16 / P-19 / P-21-w5 / docs/store/landing.html`。
- **用户待填清单**：`docs/handoff/W6/USER-TO-FILL.md`，**22 项主条目（U-01~U-22）+ 10 项缺件清单**；每项写清出现位置、不填后果、格式要求。
- **残留待拍板**：EA/1.0、定价与折扣、商店标签（哲理/国产 vs 卡牌战斗）、英文名/英文短描述、品牌元素最终确认、上线日期/地区、真人试玩 0/5、生图/视频/Steam 账号/授权凭证/新 BGM/桌面版实测、P-31 文档缺失（仓库无文件）。详见 §5。

---

## 1. 基线、分支与 W6-02/04 关系

- 克隆：`git clone https://github.com/Hangee-AI/xiuxian-assist.git /workspace`；`origin/main` = `df151f0`（代码 `d73fd8c`）。
- 分支：`git checkout -b deliver/W6-14`；未改 `main`。
- **W6-02**：`origin/deliver/W6-02` = `7cdbebc`（内容提交 `1d7b3f7`）。它已改 `README.md` / `P-01` / `P-02` / `P-18` / `P-27` / `P-15` 及 `app-version.json`、`src/scenes.js`、`scenes.html`、`scripts/audit-act2.mjs` 等。基线 `main` **尚未合入** W6-02，因此本卡对这 6 份文档采用 W6-02 的已改文本作为底稿（`git checkout origin/deliver/W6-02 -- ...`），再补本卡需要的内容；**未改** W6-02 的代码/热文件部分。
- **W6-04**：`origin/deliver/W6-04` = `5181d22`（内容提交 `dc0e45e`）。它只改游戏内文本（`src/data_*.js` 等 51 文件 / 118 行 + `scenes.html` 1 行），本卡**未改**任何游戏内文本或 `src/` 文件；本卡只核对对外文档不与 W6-04 冲突。

---

## 2. 改了哪些文件、多少处

### 2.1 文件清单（26 份既有 + 2 份新增）

**对外文案核心（沿用 W6-02 + 本卡补充）**
- `README.md`：沿用 W6-02 的 R-18-06 数字与 40 世节奏；本卡补 `人物栏 27 / NPCS 11`。
- `docs/packaging/P-01-product-truth.md`：沿用 W6-02 的 0.4.0 / R-18-06 truth 表；本卡补 `人物栏 27 / NPCS 11`。
- `docs/packaging/P-02-steam-page.md`：沿用 W6-02 的 0.4.0 数字；本卡去 AI 味（Q1/Q3/§2.5/§2.7）、加标签候选说明。
- `docs/packaging/P-18-demo-and-changelog.md`：沿用 W6-02 的 0.4.0 Demo 清单/CHANGELOG/版本号规范（删除旧 v0.2 日志与未做项）；本卡补 NPCS 11 自检。
- `docs/packaging/P-27-store-page-design.md`：沿用 W6-02 的 R-18-06 数字与 v0.4.0 版本说明（§3 截图仍 v0.3.0，0.4.0 重拍归 W6-12）。
- `docs/packaging/P-15-consistency.md`：沿用 W6-02 的顶部现行口径说明（R-18-06），正文历史表保留。

**本卡直接更新**
- `docs/packaging/P-05-market-pricing.md`：文本 324,488 / 约 32 万字；40 世中位 118/65/81（实读 71/87）；事件 687；真人试玩时长仍待测。
- `docs/packaging/P-07-social-devlog.md`：内容量口径改三十二万字级（324,488）。
- `docs/packaging/P-08-press-kit.md`：687 / 324,488 / 人物栏 27 / NPCS 11；去 AI 味（因果账本、核心在记账不在刷数值）。
- `docs/packaging/P-10-community.md`：687 / 265 / 46 / 44（栏 27 / NPCS 11）/ 54 / 40 世节奏；people 42 → 44；去 AI 味（闭环、渡劫不是考数值）。
- `docs/packaging/P-11-store-copy.md`：单世内容改 40 世中位 118/65/81（实读 71/87）；事件 687；7 结局 → 12 类结局；时长说明更新。
- `docs/packaging/P-16-press-kit.md`：687 / 324,488 / 人物栏 27 / NPCS 11；单世节奏改 R-18-06；自检 TOTAL 240121 → 324488；去 AI 味（核心在记账）。
- `docs/packaging/P-19-community-execution.md`：637 → 687；20 万字 → 32 万字；四百多张 → 六百多张；自检日期/HEAD 更新。
- `docs/packaging/P-20-store-assets-v1.md`：0.4.0 / R-18-06 全量数字；截图 v0.3.0 说明；短/长描述 687；去 AI 味（渡劫三问）；标签候选说明。
- `docs/packaging/P-21-w5-playtest-host-kit.md`：版本口径 v0.4.0；数字口径 687/324,488/人物栏 27 / NPCS 11；线上版本说明更新。
- `docs/packaging/P-22-store-final.md`：D-13 关闭（P-01/P-02 已按 R-18-06 统一）；正文数字引用更新；EULA/隐私 `[待定]` 保留（转 USER-TO-FILL）。
- `docs/packaging/P-23-trailer-final.md`：版本 v0.4.0；数字 687/324,488/118/65/81（实读 71/87）/0.13%；片尾 v0.4.0；截图 v0.3.0 说明。
- `docs/packaging/P-24-rights-ledger.md`：版本 v0.4.0（BGM 0 文件事实不变）。
- `docs/packaging/P-25-press-kit.md`：版本 v0.4.0；全量数字与新闻稿更新；去 AI 味（核心不是数值堆叠，而是…）；截图 v0.3.0 说明。
- `docs/packaging/P-26-community-devlog.md`：版本 v0.4.0；全量数字与 4 篇 Devlog 数字更新；去 AI 味（年度行动不是数值按钮/到期回响不是随机/命格不是称号/不考手速）。
- `docs/packaging/P-28-audio-plan.md`：版本 v0.4.0（BGM 0/4 首移除/古琴回退不变）。
- `docs/packaging/P-29-launch-checklist.md`：版本 v0.4.0；数字 687/324,488/118/65/81/实读 71/87/0.13%；版本检查项 v0.4.0。
- `docs/packaging/P-30-store-copy.md`：687；新增完整 R-18-06 内容体量；百册 263 → 图鉴 10 类 244 / 去重 190 + 新玩法 73 单列；标签对齐 18 候选并注明待用户确认；短描述字数 33 修正。
- `docs/packaging/P-30-store-assets.md`：图鉴口径 244/190（说明 SC-07 既有截图文件名/画面为全册口径）；687/324,488/人物栏 27 / NPCS 11；历史口径冲突关闭；短描述字数 33 修正。
- `docs/packaging/P-30-one-pager.md`：图鉴 244/190 + 73 单列；新增内容体量段；去 AI 味（“它不是”改为“边界”，去掉重复否定排比）。
- `docs/store/landing.html`：v0.2.1 → v0.4.0；事件 637 → 687；图鉴 263 → 244/去重 190；源码 SHA d73fd8c；截图标注 v0.3.0（0.4.0 重拍归 W6-12）；数字来源改 0.4.0/R-18-06。

**新增**
- `docs/handoff/W6/USER-TO-FILL.md`（158 行）：用户待填清单（U-01~U-22）+ 缺件清单（10 项）。
- `docs/handoff/REPORT_W6-14.md`（本文件）。

### 2.2 统计

- 既有文档改动：**26 份文件**，**+271 / -387 行**（`git diff HEAD --numstat`，含 P-18 沿用 W6-02 的结构性精简 237 行）。
- 新增文件：**2 份**（USER-TO-FILL 158 行；REPORT 本文件）。
- 其中沿用 W6-02 已改：**6 份**（README / P-01 / P-02 / P-18 / P-27 / P-15）；本卡直接更新：**20 份**（含 landing.html）。
- 游戏源码/游戏内文本：**0 份**（未改 `src/`、未改热文件）。

---

## 3. 核对方法 / 复跑命令与结果

### 3.1 代码实测（只读）

```bash
node --input-type=module -e "import('./src/life.js').then(async L=>{const P=await import('./src/data_people.js'); console.log('EVENTS',L.EVENTS.length,'MINDS',L.MINDS.length,'PEOPLE',Object.keys(P.PEOPLE).length,'ORDER',P.PEOPLE_ORDER.length,'OPENERS',L.LEDGER_OPENERS.length,'RETURNS',Object.keys(L.LEDGER_RETURNS).length,'STORY',L.STORY.length,'CHAPTERS',L.CHAPTERS.length,'NPCS',Object.keys(L.NPCS).length)})"
# 输出：EVENTS 687 MINDS 265 PEOPLE 44 ORDER 27 OPENERS 42 RETURNS 46 STORY 54 CHAPTERS 4 NPCS 11

python3 - <<'PY'
import glob,re
print(sum(len(re.findall(r'[\u4e00-\u9fff]',open(f,encoding='utf-8').read())) for f in glob.glob('src/data_*.js')))
PY
# 输出：324488
```

### 3.2 旧口径扫描

```bash
grep -rnE '637|261,185|588|0\.3\.1' README.md docs/packaging docs/store/landing.html
```

- 结果：**无当前事实段命中**；仅剩明确历史/说明段（如 `P-15-consistency.md` 历史表、`P-01-product-truth.md` 历史口径/作废说明、`P-18`/`P-20`/`P-23` 等明确标注“现有截图为 v0.3.0”的说明）。`docs/packaging/P-13-glossary.md:179` 的 `L637–640` 是源码行号，不是事件数。
- `0.3.1` 在 `README.md` / `docs/packaging` / `docs/store/landing.html` 中为 **0 命中**。
- `docs/packaging/P-13-glossary.md` 等未列文件为历史/非对外文案，未改。

### 3.3 合规页核对

- `src/legal-config.js`：版本从 `package.json` 读取（现 0.4.0）；无旧数字/旧版本；主体/邮箱/备案/版号/地址/生效日期为 `TODO(用户填写)`，已列入 `USER-TO-FILL.md` U-01~U-09。
- `docs/store/landing.html` 合规与披露区：AI 披露与 P-02 Q7 / P-04 §2 一致；版本改 v0.4.0；页脚“价格、发售日、运营主体与平台信息待定”保留。
- `docs/packaging/P-22-store-final.md` EULA/隐私：`[待定]` 保留，未编造；已列入 USER-TO-FILL。

---

## 4. 去 AI 味改动（只改对外文案，保留事实）

| 文件 | 原句（节选） | 改后 | 保留事实 |
|---|---|---|---|
| P-02 | “核心是‘时间与代价’，不是战斗，也不是沙盒。” | “重心在时间和代价，不在战斗或沙盒。” | 非战斗/非沙盒 |
| P-02 | “有‘斗法’，但是……不是动作战斗，没有操作手感门槛。” | “有‘斗法’，按……做回合判定，不考操作手感。” | 回合制/非动作 |
| P-20 | “问题不是背好的答案，而是从你自己的账本里长出来的。” | “问题不用背，都是从你自己的账本里长出来的。” | 从账本生成 |
| P-25 | “《灵墟》的核心不是数值堆叠，而是「时间就是成本」。” | “《灵墟》把「时间就是成本」放在核心：” | 时间成本核心 |
| P-26 | “所以年度行动不是六个「数值按钮」，而是六种活法。” | “每个年度行动都对应一种活法：” | 六行动对应六种重心 |
| P-26 | “到期回响卡不是随机事件，而是按账本里的账排期回来的。” | “到期回响卡按账本里的账排期回来，不靠随机抽卡。” | 按账排期 |
| P-26 | “它不是一个称号，而是这一世的一把尺。” | “它不只挂个称号，会实际改变这一世的走法。” | 命格改权重/抉择 |
| P-26 | “它不考手速，考的是……” | “它不考手速，看的是……” | 非手速/看符丹功法 |
| P-30-one-pager | “它不是”重复否定排比 | “边界”分条陈述 | 边界事实不变 |
| P-08 / P-16 | “核心不是变强，是记账” | “核心在记账，不在刷数值” | 记账核心 |
| P-10 | “没有闭环渠道的曝光…”“闭环是重点” | “没有反馈渠道的曝光…”“反馈要能回到修改” | 反馈渠道要求 |
| P-30-copy | “百册 263 项” | “图鉴 10 类 244 项（去重 190）+ 新玩法 73 单列” | R-18-06 口径 |

> AI 披露原文（P-02 Q7 / P-04 §2 / P-30 §3.6 / `src/legal-config.js` `aiDisclosure`）未改，保持逐字同口径。

---

## 5. 残留待拍板 / 待用户 / 待其他卡

1. **EA 还是 1.0 直发 / Demo**：P-02 §2.6、P-22 §6.1、P-30 §8；两套文案已备，需用户/lead 选 A 或 B；Demo 是否独立 AppID。
2. **定价 / 区域价 / 折扣 / Next Fest**：P-05、P-22 §6.3、§9 D-01/D-02；全部 `[待定]`，本卡未填。
3. **商店标签**：18 个候选（`哲理` / `国产` 有争议）；需用户在 Steam 后台确认，可换 `卡牌战斗` / `低容错` / `情感`；`roguelite` 是否使用待定。
4. **英文名 / 英文短描述 / 繁中**：P-25/P-11/P-17；`Lingxu` 英文名、*A Life in Ledgers* vs *One Life, One Ledger*、英文短描述是否保留作媒体包，均待用户拍板；首发默认仅简体中文。
5. **品牌元素最终确认**：字标 + 朱砂「墟」印、副标「一世的账本」、封面 A/B 套、主视觉/胶囊母版；需用户签字（USER-TO-FILL U-13）。
6. **合规主体 / 邮箱 / 备案 / 版号 / 地址 / 生效日期 / 管辖法院 / 响应时限 / 保留期限**：`src/legal-config.js` 与 P-22 `[待定]`，全部待用户/法务（U-01~U-09）。
7. **上线日期 / 上线地区 / Steam 账号 / AppID / Next Fest**：U-10/U-11/U-18/U-19；未定前只能写「即将推出」。
8. **5 名真人试玩**：仍 **0/5**；需用户组织并回填名单与记录（U-14）；阻塞 1.0-rc Gate 第 8 项。
9. **生图 / 胶囊 / 主视觉 / Logo / 库资产**：规格与文案已备（P-20/P-27），成品全部 PENDING；需用户侧生图/美术（USER-TO-FILL §5）。
10. **预告片 / 短视频成片**：P-23 分镜/字幕/静帧/录屏清单已备，成片 PENDING；需用户录屏/外部剪辑（不把 AI 视频当实机）。
11. **授权凭证 / 新 BGM**：P-24 台账、P-28 10 段规格已备；部分 AI 图/视频/TTS/GLB 凭证与新 BGM 授权仍缺，归 W6-15/用户；不写「已获全部商用授权」。
12. **系统需求 / Windows 桌面版**：P-02 §5/P-22 §5 仍暂定；桌面壳未验收/未出包，需打包实测回填（U-22）。
13. **P-31 文档缺失**：W6 派单表列了 P-31，但仓库当前无 `docs/packaging/P-31-*.md`；本卡未编造，待 lead 确认是否漏交/改名/取消。
14. **截图版本**：现有 28 张商店截图为 v0.3.0 实机（P-20/P-23/P-25/P-27/P-30）；文档已如实标注，0.4.0 重拍归 W6-12，未冒充。
15. **W6-02 的 `app-version.json` / 热文件改动**：本卡未重复改；等 lead 合入 W6-02。
16. **P-04 / K-20R 历史 BGM 风险段**：属历史审计与 W6-15 范围，本卡未改；对外当前口径已统一为「包内 BGM 0 文件 + 程序化古琴回退」。

---

## 6. 玩家可见变化

- 商店/发布/媒体/社区/落地页文档不再出现 637 / 261,185 / 588 / 0.3.1 等旧口径；版本统一 0.4.0，数字统一 R-18-06。
- 短描述、长描述、标签、发布说明、合规披露、新闻稿、Devlog、落地页之间不再互相打架；截图仍为 v0.3.0 的地方已明确标注，0.4.0 重拍归 W6-12。
- 合规页/商店法律文本中的用户占位不再被隐藏：全部列进 `USER-TO-FILL.md`，不编造主体、邮箱、备案号、版号、价格、日期、AppID 或试玩数据。
- 游戏内文本与玩法未改（W6-04 范围）；无新增系统/入口。

---

## 7. 推送记录

- 内容提交：`5aadb63`（`docs(W6-14): 对外文案对齐 R-18-06 + 用户待填清单/报告`）。
- 推送：`deliver/W6-14` → `origin` 成功；`git ls-remote origin refs/heads/deliver/W6-14` 复核为 `5aadb63939a1eec7a5e0d64fde3dbcc34339a05a`（无 403，未用 bundle 兜底）。
- 本记录为紧随内容提交之后的文档回填提交；`main` 未改。
