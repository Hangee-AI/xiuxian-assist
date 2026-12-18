# 灵墟 1.0 · 用户待填清单（W6-14）

> 基线：`origin/main` = `df151f0`（代码 `d73fd8c`，0.4.0）｜分支：`deliver/W6-14`
> 用法：以下每一项都写清「在哪个页面/文件出现、不填会怎样、格式要求」。能由用户直接拍板或提供的请逐项回填；不要编造主体、证照、价格、日期、AppID 或试玩数据。
> 口径：对外数字只用 R-18-06（事件 687 · 心事 265 · 人物 44（栏 27 / NPCS 11）· 开篇 42 · 回响 46 · 主线 54 · 图鉴 244 / 去重 190 · data 中文 324,488 · 40 世中位 118 卡 / 纯读 65 / 含决策 81（实读 71/87）· 重复 0.13% · 空档年 0）；版本 0.4.0。

---

## 0. 总表（先照这张表逐项回填）

| 编号 | 待填项 | 出现位置（页面/文件） | 不填会怎样 | 格式要求 / 建议值 |
|---|---|---|---|---|
| U-01 | 运营主体全称 | `src/legal-config.js` `operator.name`（标题页/设置「合规与授权」→ 用户协议/隐私政策）；`docs/packaging/P-22-store-final.md` §2/§3 `[待定]`；`docs/store/landing.html` 页脚 | 游戏内合规页与 EULA/隐私显示 `TODO(用户填写)` / `[待定]`；Steam 法律信息无法提交；对外主体不明 | 与营业执照/个体户/公司登记一致的全称；不要写简称 |
| U-02 | 出版 / 发行主体 | `src/legal-config.js` `operator.publisher`；`docs/packaging/P-22-store-final.md` §9 D-06；`docs/packaging/P-27-store-page-design.md` 侧栏发行位 | 合规页与商店页「发行」栏只能留占位；不能对外宣称发行关系 | 全称；若为个人项目无出版/发行方，明确写「无」或「个人」 |
| U-03 | ICP 备案号 | `src/legal-config.js` `operator.icp`；用户协议「主体与适用范围」；`docs/packaging/P-22-store-final.md` §2 | 游戏内用户协议显示 `TODO(用户填写)`；国内网页/平台合规信息不完整 | 例如「京ICP备XXXXXXXX号-1」；如不适用写「不适用」并注明原因 |
| U-04 | 版号 / 出版审批状态 | `src/legal-config.js` `operator.approval`；用户协议；`docs/packaging/P-22-store-final.md` §7.3 第 9 项 / §9 D-03 | 合规页显示占位；若上蒸汽平台或国内渠道无法提交审批信息 | 版号/ISBN/审批文号；或写「未申请」/「不适用（Steam 全球版）」；不要编造 |
| U-05 | 客服 / 合规联系邮箱 | `src/legal-config.js` `operator.contactEmail`；用户协议/隐私政策；`docs/packaging/P-22-store-final.md` §2/§3/§4；`docs/packaging/P-25-press-kit.md` §5；`docs/packaging/P-26-community-devlog.md` 回复模板 | 合规页、EULA、隐私、客服签名、媒体包全部显示 `TODO(用户填写)` / `[待定]`；Steam 审核与玩家联系渠道缺失 | 可收信的有效邮箱（建议独立域名邮箱，不用个人临时邮箱）；同时填 `contactEmail` 与客服签名 |
| U-06 | 联系地址 | `src/legal-config.js` `operator.address`；`docs/packaging/P-22-store-final.md` §2/§3（如适用） | 合规页地址显示占位；部分地区/平台法律信息不完整 | 省市区+详细地址或注册地址；如不适用写「不适用」并说明 |
| U-07 | 生效日期 | `src/legal-config.js` `effectiveDate`；用户协议/隐私政策；`docs/packaging/P-22-store-final.md` §2/§3 `[待定]` | 协议/隐私生效日期显示 `TODO(用户填写)`；无法发布 | `YYYY-MM-DD`；建议填正式发布日或用户协议定稿日 |
| U-08 | 管辖法院 | `docs/packaging/P-22-store-final.md` §2 第 11.2 条 `[待定]`；`src/legal-config.js` 如后续补管辖条款 | EULA 第 11.2 条留占位；无法提交审核 | 有管辖权的人民法院全称；或按法务意见写「被告住所地/合同履行地有管辖权的人民法院」 |
| U-09 | 客服响应时限 / 隐私保留期限 | `docs/packaging/P-22-store-final.md` §3 第 4.3/7 条、§4 客服模板、§9 D-14；`src/legal-config.js` 如后续补 | 客服话术与隐私政策留 `[待定] 个工作日` / `[待定]`；对外发布不完整 | 例如「3 个工作日」「7 个工作日」；保留期限写具体期限或「回复/处理完成后 X 日内删除」 |
| U-10 | 上线日期 / 发售日期 / 商店页公开时间 | `docs/packaging/P-22-store-final.md` §9 D-05；`docs/packaging/P-05-market-pricing.md`；`docs/packaging/P-27-store-page-design.md` 侧栏；`docs/store/landing.html` 页脚 | 商店页只能写「即将推出」；无法排期公告/预告片片尾/发布日清单 | `YYYY-MM-DD` 或「YYYY 年 Qx」；未定时保持「即将推出」，不要编造 |
| U-11 | AppID（Steam 主游戏 / Demo） | `docs/packaging/P-22-store-final.md` §6.3、§7.3 第 36 项、§9 D-08；`docs/packaging/P-27-store-page-design.md` 侧栏；Steamworks 后台 | 无法配置 Steam 商店页、Demo 存档隔离、成就/云存档、商店链接；`app-version.json` 的整数 10 只是 Android 旧包序号，不是 Steam AppID | Steamworks 分配的数字 AppID；主游戏与 Demo 各填一个；Demo 未做则写「不做 Demo」 |
| U-12 | 商店标签（Steam） | `docs/packaging/P-02-steam-page.md` §3；`docs/packaging/P-20-store-assets-v1.md` §6；`docs/packaging/P-27-store-page-design.md` §2.2；`docs/packaging/P-30-store-copy.md` §4 | 当前 18 个只是候选（`哲理` / `国产` 有争议）；不确认则商店页标签不完整或可能误导 | 从候选 18 个中确认最终 18 个、并选首屏 8 个；明确 `哲理` / `国产` 是否保留，或换成 `卡牌战斗` / `低容错` / `情感`；不要勾 `开放世界`/`多人`/`动作`/`沙盒` 等 |
| U-13 | 品牌元素确认 | `docs/packaging/P-27-store-page-design.md` §4；`docs/packaging/P-30-store-copy.md` §5；`docs/packaging/P-25-press-kit.md` §4；`docs/packaging/P-20-store-assets-v1.md` §4；`docs/store/landing.html` 首屏 | 胶囊/字标/主视觉/英文名/副标无法定稿；商店页与媒体包品牌不统一 | 逐项确认：中文名《灵墟》/ 标题页全称《灵墟 · 仙途》；英文参考名 *Lingxu*（是否用 *A Life in Ledgers* / *One Life, One Ledger*）；字标 + 朱砂「墟」印；副标「一世的账本」；A/B 套封面文案；Noto Serif SC + 色板；12+ 标识；最终主视觉/胶囊母版 |
| U-14 | 5 名真人试玩名单与组织 | `docs/handoff/DISPATCH_W6_1_0RC.md` §7；`docs/packaging/P-21-w5-playtest-host-kit.md`；`docs/packaging/P-21-playtest-kit.md`；W6-16 试玩包 | 1.0-rc 出口 Gate 第 8 项保持 **0/5**；没有首轮真人数据，无法定档；不得编造数据 | 5 人名单（称呼/联系方式/设备与浏览器/是否玩过/可约时间/是否同意录屏与匿名记录/观察员）；每人 30–40 分钟，链接 `https://xiuxian1-a10.pages.dev/`，按 P-21/W6-16 问卷与观察表记录 |
| U-15 | 定价、区域价、首发折扣、币种 | `docs/packaging/P-05-market-pricing.md`；`docs/packaging/P-02-steam-page.md` §6；`docs/packaging/P-22-store-final.md` §6.3、§9 D-01/D-02；`docs/packaging/P-27-store-page-design.md` 侧栏 | 商店页与定价审核只能留 `¥[待定]` / `$[待定]`；不能提交定价审核 | 国区 CNY 价、美区 USD 价、其他区策略；首发折扣百分比与持续天数；是否参加 Next Fest 折扣；是否 EA 低价后涨价 |
| U-16 | 发行形态（EA / 1.0 直发 / Demo） | `docs/packaging/P-02-steam-page.md` §2.6；`docs/packaging/P-22-store-final.md` §6.1、§9 D-04/D-08；`docs/packaging/P-30-store-assets.md` §8 | 商店页版本说明、标签「抢先体验」、Demo AppID 与存档隔离无法定 | 选 A（EA）或 B（1.0 直发）；是否做 Demo、Demo 是否独立 AppID；正式版是否涨价 |
| U-17 | 语言（简中 / 英文 / 繁中） | `docs/packaging/P-02-steam-page.md` §4-Q6；`docs/packaging/P-17-localization.md`；`docs/packaging/P-22-store-final.md` 冻结项 | 默认仅简体中文；英文商店短描述/英文名/繁中是否做无法定 | 明确首发语言；是否保留英文短描述作媒体包；是否排期英文/繁中 |
| U-18 | 上线地区 | `docs/packaging/P-22-store-final.md` §9 D-03；`docs/packaging/P-05-market-pricing.md` | 无法填定价地区、版号/审批与 EULA 适用说明 | 全球 / 仅国区 / 是否上蒸汽平台；是否考虑国内移动渠道 |
| U-19 | Steam 账号 / 后台与 Next Fest | `docs/handoff/DISPATCH_W6_1_0RC.md` §7；`docs/packaging/P-22-store-final.md` §7；`docs/packaging/P-05-market-pricing.md` §4 | 无法公开商店页、上传 Demo、报名 Next Fest、积累愿望单；W7 阻塞 | Steamworks 合作伙伴账号（实名/税务/银行完成）、商店页公开时间、Next Fest 目标场次、愿望单/公告负责人；账号与 2FA 由用户保管 |
| U-20 | 域名 / 官网 / 隐私政策 URL / 媒体邮箱 / 官方社媒 | `docs/packaging/P-22-store-final.md` §3/§9 D-06/D-11；`docs/packaging/P-25-press-kit.md` §5；`docs/packaging/P-26-community-devlog.md` §0.2 | 隐私政策无法发布为可访问网页并填进 Steam；媒体包与社区无正式联系方式 | 官网/落地页 URL；隐私政策可公开访问 URL；媒体邮箱；官方社媒账号（没有就写「暂无」，不要编） |
| U-21 | 预算（外包 / 素材 / 音乐 / 视频） | `docs/handoff/DISPATCH_W6_1_0RC.md` §7；`docs/packaging/P-28-audio-plan.md`；`docs/packaging/P-23-trailer-final.md`；`docs/packaging/P-30-store-assets.md` §8 | 生图、视频剪辑、新 BGM 采购/生成、外部配音/3D 资产无法启动；相关项继续 PENDING | 预算区间与可接受供应商/工具；是否用外部剪辑；新 BGM 是采购还是生成；胶囊/主视觉是否外包 |
| U-22 | 系统需求 / 桌面版验收 | `docs/packaging/P-02-steam-page.md` §5；`docs/packaging/P-22-store-final.md` §5；`docs/packaging/P-29-launch-checklist.md` | 商店页系统需求只能写暂定值；Steam 审核与玩家预期有风险 | 实测 Windows 10/11 64 位最低/推荐配置、安装体积、首启时间、集显可玩性；需桌面壳打包实测后回填 |

---

## 1. 合规主体 / 联系邮箱 / 备案号 / 版号（U-01 ~ U-09）

### 1.1 在代码里怎么填（`src/legal-config.js`）

`LEGAL_CONFIG` 里当前是 `TODO(用户填写)` 的字段：

```js
effectiveDate: 'TODO(用户填写)',
operator: {
  name: 'TODO(用户填写)',        // 运营主体全称
  publisher: 'TODO(用户填写)',   // 发行 / 出版主体
  icp: 'TODO(用户填写)',         // 网站备案号（如适用）
  approval: 'TODO(用户填写)',    // 版号 / 出版审批状态
  contactEmail: 'TODO(用户填写)',// 客服 / 合规联系邮箱
  address: 'TODO(用户填写)',     // 联系地址（如适用）
}
```

- **出现位置**：标题页/设置「合规与授权」面板的「用户协议」「隐私政策」；标题页 12+ 适龄提示/健康游戏忠告/第三方授权；`docs/packaging/P-22-store-final.md` §2 EULA / §3 隐私；`docs/store/landing.html` 页脚；`docs/packaging/K-20R-user-checklist.md`。
- **不填会怎样**：游戏内合规页直接显示 `TODO(用户填写)`；EULA/隐私政策仍是 `[待定]` 占位；Steam 法律信息与审核不能提交；对外发布主体不明。
- **格式要求**：
  - `name` / `publisher`：与证照/登记一致的全称；无发行/出版方时写「无」或「个人」并保持前后一致。
  - `icp`：`京ICP备XXXXXXXX号-1` 这类完整备案号；不适用写「不适用」并说明。
  - `approval`：版号/ISBN/审批文号；未申请写「未申请」；不适用写「不适用（Steam 全球版）」。
  - `contactEmail`：可收信邮箱；与 P-22 §4 客服签名、P-25 媒体联络一致。
  - `address`：省市区+详细地址或注册地址；不适用写「不适用」。
  - `effectiveDate`：`YYYY-MM-DD`；与 P-22 §2/§3 同步。
- **注意**：W6-04 已改游戏内文本；本清单只列用户填写项，不替用户编造。填完 `src/legal-config.js` 后，标题页/说明/设置会一起生效（版本号仍从 `package.json` 读取）。

### 1.2 商店法律文本（P-22）

- **出现位置**：`docs/packaging/P-22-store-final.md` §2 EULA（生效日期、运营主体、联系方式、管辖法院）、§3 隐私政策（生效日期、运营主体、联系邮箱、保留期限、第七条两处、第九条两处）、§4 客服模板签名、§9 待定项表。
- **不填会怎样**：EULA/隐私/客服模板仍有 `[待定]`；按 P-22 红线，任何 `[待定]` 未替换前不得提交审核；客服模板不能直接发给玩家。
- **格式要求**：与 `src/legal-config.js` 同一套主体/邮箱/日期；管辖法院写全称；响应时限写「X 个工作日」；隐私保留期限写具体天数或删除条件。

### 1.3 备案号 / 版号（单独提醒）

- 备案号：`src/legal-config.js` `operator.icp` + 用户协议 + 官网/落地页页脚（如适用）。
- 版号：`src/legal-config.js` `operator.approval` + P-22 §7.3 第 9 项；Steam 全球版与蒸汽平台/国内渠道要求不同，按 U-18 地区决定是否申请。
- 不填：合规页占位、国内渠道/蒸汽平台无法提交；Steam 全球版至少要在 `approval` 写明「未申请」或「不适用」，不能留空白。

---

## 2. 商店标签与品牌元素（U-12 / U-13）

### 2.1 商店标签

- **出现位置**：`docs/packaging/P-02-steam-page.md` §3（18 个候选 + 不用标签）；`docs/packaging/P-20-store-assets-v1.md` §6；`docs/packaging/P-27-store-page-design.md` §2.2（首屏 8 个）；`docs/packaging/P-30-store-copy.md` §4；`docs/packaging/P-11-store-copy.md` §6（分层建议）。
- **当前候选 18 个**：`叙事` `剧情丰富` `选择导向` `多结局` `修仙` `角色扮演` `文字冒险` `时间管理` `资源管理` `独立` `单人` `水墨` `风格化` `氛围` `重玩价值` `角色培养` `哲理` `国产`；首屏 8 个：`叙事` `选择导向` `修仙` `时间管理` `多结局` `单人` `独立` `水墨`。
- **需要用户拍板**：`哲理` / `国产` 是否保留；是否用 `卡牌战斗` / `低容错` / `情感` 替换；`roguelite` 是否使用（P-02/P-11 有争议）。最终以 Steam 后台可勾选标签为准。
- **不填会怎样**：商店页标签只能沿用候选；若与内容不符会误导预期/差评；Steam 后台标签未确认则商店页未完成。
- **格式要求**：最终 18 个标签（可少于 18，但按 Steam 上限）+ 首屏 8 个；明确禁用标签（开放世界/多人/动作/沙盒/类魂/抢先体验（未定 EA 前）/多语言/全程配音）。

### 2.2 品牌元素确认

- **出现位置**：`docs/packaging/P-27-store-page-design.md` §4（胶囊/头图/库资产尺寸与安全区、色板、字标规则）；`docs/packaging/P-30-store-copy.md` §5（A/B 套封面文案）；`docs/packaging/P-25-press-kit.md` §4（Logo/主视觉）；`docs/packaging/P-20-store-assets-v1.md` §4；`docs/store/landing.html` 首屏/页脚。
- **需要用户确认**：
  1. 中文名：《灵墟》/ 标题页全称《灵墟 · 仙途》是否最终；副标是否用「一世的账本」。
  2. 英文参考名：*Lingxu* 是否作为英文主标；副标用 *A Life in Ledgers* 还是 *One Life, One Ledger*（P-25/P-11 待定）。
  3. 字标 + 朱砂「墟」印的形态与比例；是否保持只放字标 + 印（不放副标/宣传句）。
  4. 封面文案 A 套（品牌向：一世的账本 / 你只有一辈子）还是 B 套（玩法钩子向：一年一格，六种行动 / 丹道制符 · 御剑云游）。
  5. 色板（深墨底、青绿、暗金、朱砂、暖灯）与字体（Noto Serif SC，OFL 1.1）是否冻结。
  6. 主视觉/keyart 用哪一版；是否用现有标题页/山门场景重排；是否接受 AI 生成底图并按 P-02 Q7/P-04 §2 披露。
  7. 12+ 适龄标识与合规入口是否保留在标题页/胶囊安全区外。
- **不填会怎样**：胶囊/头图/库资产/Logo 无法定稿；商店页与媒体包可能品牌不一致；A/B 封面无法出图。
- **格式要求**：逐项写「确认/否决 + 最终选型」；附最终字标/主视觉/胶囊母版文件或链接（没有就标「待生图」）。

---

## 3. 5 名真人试玩名单（U-14）

- **出现位置**：`docs/handoff/DISPATCH_W6_1_0RC.md` §7 用户侧待办；`docs/packaging/P-21-w5-playtest-host-kit.md`；`docs/packaging/P-21-playtest-kit.md`；W6-16 试玩执行包（待交付/待合入）。
- **需要用户提供**：
  - 5 位没玩过《灵墟》的真人（首轮 ≥5 人；建议不同设备/浏览器）。
  - 每位：称呼/姓名、联系方式、设备与系统/浏览器、是否玩过、可约时间、是否同意录屏与匿名记录、观察员姓名。
  - 组织与回收：按 W6-16/P-21 的邀请话术、知情同意书、任务脚本、观察记录表、问卷、访谈 5 问；链接 `https://xiuxian1-a10.pages.dev/`；每场 30–40 分钟；记录首世完成率、愿再开、愿推荐、卡点 top3、0–10 分。
- **不填会怎样**：1.0-rc 出口 Gate 第 8 项保持 **0/5**；没有真人首轮数据，无法定档；不得用 AI 编造试玩数据。
- **格式要求**：可直接填的表格（一行一人），并附每场观察表/问卷原始记录；数据空缺就写「暂无数据」，不要编。
- **时点**：W6 期间越早越好；1.0-rc 前至少完成首轮 5 人。

---

## 4. 定价 / 发行 / 语言 / 地区 / Steam / 联系方式 / 预算（U-10 / U-11 / U-15 ~ U-22）

- **定价与折扣**：P-05 给建议区间，但 P-22 红线要求商店页一律 `¥[待定]` / `$[待定]`；需用户拍板国区/美区/其他区价格、首发折扣百分比与天数、是否 EA 低价后涨价、是否参加 Next Fest 折扣。
- **发行形态**：P-02 §2.6 已备 EA / 1.0 两套文案；P-22 §6.1 两套价格区文案；需用户选 A 或 B；Demo 是否独立 AppID（U-11）。
- **语言**：默认仅简体中文；英文短描述/英文名/繁中是否保留或排期（P-17 有评估）；首发不做多语言承诺。
- **上线地区**：全球 / 仅国区 / 是否蒸汽平台；影响版号、定价、EULA。
- **Steam 账号与 Next Fest**：Steamworks 合作伙伴账号（实名/税务/银行）、AppID、商店页公开时间、Next Fest 场次、Demo 上传、愿望单/公告负责人；账号与 2FA 由用户保管。
- **域名/邮箱/社媒**：官网/落地页、隐私政策公开 URL、媒体邮箱、官方社媒；没有就写「暂无」，不要编造。
- **预算**：生图/胶囊/主视觉外包、预告片与短视频剪辑、新 BGM 采购或生成、外部配音/3D 资产、许可采购；决定哪些由用户侧做、哪些外包。
- **系统需求/桌面版**：P-02 §5/P-22 §5 目前是暂定值；需 Windows 桌面壳打包与实测后回填。

---

## 5. 缺件清单（AI 侧做不了 / 需用户或外部完成）

> 原则：不编造、不冒充。以下每项写「已备什么 / 缺什么 / 谁来做」。

| 缺件 | 已备什么 | 缺什么 | 谁来做 / 阻塞 |
|---|---|---|---|
| 胶囊 / 主视觉 / 库资产成图 | P-20/P-27 已定尺寸、安全区、字标规则、色板、A/B 封面文案；P-27 §4 有文字化安全区草图；现有标题页/keyart 可作底图 | Main 1232×706、Header 920×430、Small 462×174、Library 600×900、Hero 3840×1240、Logo 1280×720、Community Icon 184×184 的**成品图**（当前全部 PENDING）；主视觉最终母版 | 用户侧生图/美术（或外包）；AI 侧不编造成品；W6-12 已交规格与待生图清单 |
| 预告片 / 短视频成片 | P-23 78 秒 12 镜头分镜、字幕、音效说明、录屏清单；P-20 28 张实机静帧；P-30 10+2 张实机截图；`src/audio.js` 程序化音效与 CC0 开箱音效说明；BGM 0 文件/程序化古琴回退口径 | 78 秒主预告片 + 3 条 15/30/45 秒竖屏短视频的**录屏与剪辑成片**（当前全部 PENDING）；新 BGM（P-28 10 段规格，来源待确认/采购） | 用户侧录屏/外部剪辑（剪映/FFmpeg）；不得用 AI 视频冒充实机；W6-13 已备可直接剪的素材包 |
| Steam 账号 / 商店页 / Next Fest | P-02/P-22/P-27/P-30 文案与审核清单；P-20/P-27 截图规格；P-24 授权台账；P-29 发布日清单 | Steamworks 合作伙伴账号（实名/税务/银行）、AppID、商店页公开、Demo 上传、Next Fest 报名、愿望单与公告操作 | 用户侧；AI 无法登录/注册/操作 Steam 后台 |
| 5 名真人试玩 | W6-16/P-21 邀请话术、知情同意、任务、观察表、问卷、汇总模板；试玩链接 `https://xiuxian1-a10.pages.dev/` | 5 名真人名单与实测数据（首世完成率/愿再开/愿推荐/卡点/评分）；观察记录与问卷原件 | 用户侧组织；AI 不冒充玩家、不编数据；阻塞 1.0 定档 |
| 合规主体 / 备案 / 版号 | `src/legal-config.js` 字段结构、P-22 EULA/隐私模板、`docs/packaging/K-20R-user-checklist.md` | 运营主体/出版方/ICP 备案/版号或审批状态/联系邮箱/地址/生效日期/管辖法院/响应时限 | 用户/法务；不填则合规页与 Steam 法律信息留占位 |
| 素材授权凭证（AI 图/视频/TTS/GLB/BGM） | P-24/L-02 台账、P-04 AI 披露口径、P-28 音频规格；字体 OFL、4 张 CC0 贴图、开箱 CC0 音效已核；BGM 0 文件已移除 4 首 | 部分 AI 图/视频/TTS/GLB 的来源/许可凭证；新 BGM 采购/生成与授权；P-24 剩余待补项 | 用户侧补凭证/采购/替换；W6-15 负责授权收口；未确认前不写「已获全部商用授权」 |
| 新 BGM（P-28 10 段） | P-28 10 段规格（BPM/调式/时长/配器/循环点）、检索词/生成 brief、回退方案（合成古琴） | 10 段曲目成品与授权凭证；当前包内 BGM 文件 0 | 用户采购或生成；未落凭证前不进发行包、不写成已授权 |
| Windows 桌面版 / 系统需求实测 | P-02 §5/P-22 §5 暂定配置表；`desktop/` Electron 壳存在但未验收 | 桌面安装包、干净机器实测（安装体积/首启/最低内存/集显/离线通关/卸载存档提示）、Steamworks 集成 | 用户/lead 侧打包与实测；AI 侧不伪造实测值 |
| 品牌元素最终确认 | P-27/P-30/P-25 的 A/B 方案、字标规则、色板、尺寸 | 用户对名称/英文名/副标/字标/印/封面 A/B/主视觉的最终签字与母版 | 用户拍板；阻塞胶囊/Logo/商店页定稿 |
| P-31 文档 | 派单表列了 P-31，但仓库当前无 `docs/packaging/P-31-*.md` | 需 lead 确认是否漏交/改名/取消 | 待 lead 拍板；本卡未编造该文件 |

---

## 6. 回填后的复跑检查

- `grep -n 'TODO(用户填写)' src/legal-config.js`：应为 0（填完主体信息后）。
- `grep -rn '\[待定\]' docs/packaging/P-22-store-final.md`：发布前按 P-22 红线清零（本文档说明除外）。
- `grep -rnE '637|261,185|588|0\\.3\\.1' README.md docs/packaging docs/store/landing.html`：应只出现在明确历史段落（如 P-15 历史表、P-01 历史口径说明）。
- 商店页/预告片/胶囊/截图：确认版本号统一为 v0.4.0（或后续发版号）、数字只用 R-18-06。
- 真人试玩：5 人原始记录齐后再填汇总表；没有就写「暂无数据」。
