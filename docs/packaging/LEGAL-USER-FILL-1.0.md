# 灵墟 1.0 · 隐私/协议/适龄/主体待填清单（W8-D4）

> 日期：2026-12-19 ｜ 基线：`origin/main@5908541`（`package.json` `1.0.0-rc.2`）
> 复核对象：`docs/packaging/K-20R-compliance-audit.md`、`K-20R-user-checklist.md`、`K-20R-rights-ledger.md`、`src/legal-config.js`、`src/legal.js`、`src/main.js`、`src/scenes.js`、`index.html`
> 原则：**主体信息一律不伪造**。运营主体、发行/出版主体、备案号、版号/审批、联系邮箱、联系地址、生效日期全部由用户提供；团队只写清「在哪填 / 填什么格式 / 示例 / 填完怎么验」。
> 证据：`docs/handoff/rehearsal/W8-D4/`（`legal-placeholder-check.log`、`legal-config-runtime-check.log`、`k20r-recheck.log`）。

## 0. 一句话现状

- `src/legal-config.js` 是唯一合规配置；当前仍有 **7 个占位字段**（`effectiveDate` + `operator.name/publisher/icp/approval/contactEmail/address`），全部等于 `TODO(用户填写)`，**未编造任何主体信息**。
- 适龄 `12+`（`age.min=12`）、健康忠告 4 句、AI 披露 7 条已接入；`age`/`health` 为既有口径，需用户确认（尤其海外分级/发行地区）。
- 用户填完 `src/legal-config.js` 一处即可在标题页「合规与授权」、说明、制作名单、游戏内「命簿→设置」同步生效（见 §2 渲染位置）。
- 复核发现 2 个需注意点：① `operator.publisher` / `operator.address` 当前**只在配置里，不渲染到界面**（`fillFields` 支持 `__PUBLISHER__`/`__ADDRESS__` 但协议/隐私正文未使用）；② `K-20R-compliance-audit.md` 的若干行号是旧基线的，已在下表更新。**待 lead 定**：`publisher`/`address` 是否要在界面显示。

## 1. K-20R 复核结果（2026-12-19 实测）

### 1.1 占位检查（原始输出见 `rehearsal/W8-D4/legal-placeholder-check.log` / `legal-config-runtime-check.log`）

```text
$ node --check src/legal-config.js
exit=0

$ grep -n "LEGAL_PLACEHOLDER" src/legal-config.js
15:export const LEGAL_PLACEHOLDER = 'TODO(用户填写)';
19:  effectiveDate: LEGAL_PLACEHOLDER,
21:    name: LEGAL_PLACEHOLDER,        // 运营主体全称
22:    publisher: LEGAL_PLACEHOLDER,   // 发行 / 出版主体
23:    icp: LEGAL_PLACEHOLDER,         // 网站备案号（如适用）
24:    approval: LEGAL_PLACEHOLDER,    // 版号 / 出版审批状态
25:    contactEmail: LEGAL_PLACEHOLDER, // 客服 / 合规联系邮箱
26:    address: LEGAL_PLACEHOLDER,     // 联系地址（如适用）

$ node --input-type=module -e "…遍历 LEGAL_CONFIG 中 === LEGAL_PLACEHOLDER 的字段…"
placeholder_fields_count=7
effectiveDate
operator.name
operator.publisher
operator.icp
operator.approval
operator.contactEmail
operator.address
operator_keys=name,publisher,icp,approval,contactEmail,address
raw_tokens=__OPERATOR__,__CONTACT__,__EFFECTIVE__,__ICP__,__APPROVAL__
version=v1.0.0-rc.2
age=12+/min=12
health_lines=4
aiDisclosure_lines=7
```

- `grep -n "TODO(用户填写)"` 命中 2 处：注释 `:5` 与常量定义 `:15`——**这是正常的**，不是漏填；字段用 `LEGAL_PLACEHOLDER` 引用。旧清单写「grep TODO 应为 0」会误报，正确验法是 §2 的字段计数 = 0（且不要删除 `LEGAL_PLACEHOLDER` 常量，`src/legal.js` / `src/main.js` 有 import）。
- 协议/隐私正文通过 `fillFields()` 替换 `__OPERATOR__` / `__CONTACT__` / `__EFFECTIVE__` / `__ICP__` / `__APPROVAL__`（`src/legal-config.js:53,128`；替换实现 `src/legal.js:25-35`）。

### 1.2 界面接线复核（当前真实行号；`k20r-recheck.log`）

| 位置 | 当前实现（实测行号） | K-20R 审计旧行号 | 状态 |
|---|---|---|---|
| 标题页合规入口一行 | `index.html:489-495`（适龄/健康/协议/隐私/第三方） | `index.html:287-293` | 存在，行号已漂移 |
| 标题页右上 12+ 徽标 | `index.html:506`；`src/main.js:1180`；`src/legal.js:155-192` | `index.html:299`；`main.js:881`；`legal.js:154-192` | 存在，行号已漂移 |
| 标题页健康忠告横幅 | `index.html:507`；`src/legal.js:155-192` | `index.html:300` | 存在，行号已漂移 |
| 合规与授权面板（5 标签） | `src/main.js:683-691`（`openLegal`）；`src/legal.js:125-152` | `main.js:601-611`；`legal.js:92-152` | 存在，行号已漂移 |
| 设置页合规入口 | `src/main.js:415-423` | `main.js:355-374` | 存在，行号已漂移 |
| 说明面板 | `src/main.js:695-732`；运营主体/邮箱 `:707` | `main.js:613-646` | 存在，行号已漂移（现含「运营主体/联系邮箱」） |
| 制作名单 | `src/main.js:734-759`；发行/运营 `:745` | `main.js:648-674` | 存在，行号已漂移 |
| 游戏内 命簿→设置 合规段 | `src/scenes.js:109-110`（import）、`:11142-11143`（模板）；`src/legal.js:211-235` | `scenes.js:36-37,8501-8502`；`legal.js:211-235` | 存在，行号已漂移 |
| 合规面板页脚显示的字段 | `src/legal.js:55-65`：`name`、`contactEmail`、`effectiveDate`、`icp`、`approval` | — | 5 字段可见；**`publisher`/`address` 不显示** |
| `publisher` / `address` | 仅 `src/legal-config.js:22,26` 与 `src/legal.js:29,34`（`fillFields` 替换规则） | — | **当前无界面输出**（待 lead 定是否展示） |
| 版本号来源 | `src/legal-config.js:13,18` 读 `package.json.version` → 当前 `v1.0.0-rc.2` | `legal-config.js:1-199` | 文件现 211 行；版本联动正常 |
| `age` / `health` / `thirdParty` | `legal-config.js:29-45,133-210`；`age=12+/min=12`，health 4 句，AI 披露 7 条 | — | 与 K-20R 台账一致 |
| `P-22-store-final.md` 待定 | `grep -c '\[待定\]'` = **48** 处 | — | 仍未替换（用户/法务项，不得由团队编造） |

> 结论：K-20R 的运行时实现仍在、无回退；审计文档的旧行号已过时（不影响功能），本表以当前代码为准。`publisher`/`address` 只存不显，是当前事实，**待 lead 定**是否补到协议/制作名单。

## 2. 用户待填 6 项（主清单）

> 填法统一：只改 `src/legal-config.js` 中对应字段的**引号内字符串**（保留 `LEGAL_PLACEHOLDER` 常量与对象结构）；不确定的值不要猜，按「不适用/未申请」如实填写。以下「示例」仅示意格式，**不是真实主体信息，不可原样提交**。

### 项 1 · 运营主体全称（`operator.name`）

| 项 | 内容 |
|---|---|
| 在哪填 | `src/legal-config.js:21`：`name: LEGAL_PLACEHOLDER,` → `name: '你的运营主体全称',` |
| 出现/生效位置 | 合规与授权面板页脚（`legal.js:55-65`）、标题页「说明」（`main.js:707`）、「制作名单 → 发行/运营」（`main.js:745`）、游戏内命簿设置（`legal.js:231-233`）、用户协议/隐私政策正文（`legal-config.js:53,128` 经 `fillFields`） |
| 格式 | 与营业执照/个体户/公司登记一致的**全称**；不要写简称；不要写「灵墟项目组」（那是制作署名，`maker` 字段固定） |
| 示例 | `示例：'某某（上海）网络科技有限公司'`（仅示例） |
| 填完怎么验 | 运行 §3 的字段计数命令应 `placeholder_fields_count` 减 1；页面「合规与授权」页脚不再显示橙色 `TODO(用户填写)`；`grep -n "运营主体：" src/legal-config.js` 查看协议模板（模板里是 `__OPERATOR__`，运行时替换） |

### 项 2 · 发行 / 出版主体（`operator.publisher`）

| 项 | 内容 |
|---|---|
| 在哪填 | `src/legal-config.js:22`：`publisher: LEGAL_PLACEHOLDER,` |
| 出现/生效位置 | **当前只存配置，不渲染界面**（`legal.js:29` 仅支持 `__PUBLISHER__` 替换，但协议/隐私正文未使用；`operatorFootHtml` 不输出）；外部商店/法律文本需同步写（`P-22-store-final.md §9 D-06` 等，属商店文本待填） |
| 格式 | 有发行/出版方写全称；没有写 `'无'` 或 `'个人'`（与商店页/P-22 口径保持一致）；不要编造发行关系 |
| 示例 | `示例：'无（个人作品）'` 或 `示例：'某某文化传媒有限公司'`（仅示例） |
| 填完怎么验 | 字段计数命令减 1；**界面不会变化是当前已知事实**（待 lead 定是否展示）；若 lead 决定显示，需另行改源码（本卡不改源码） |

### 项 3 · 网站备案号与版号/出版审批（`operator.icp`、`operator.approval`）

| 子字段 | 在哪填 | 格式 | 示例（仅示意） | 出现位置 / 验法 |
|---|---|---|---|---|
| `operator.icp` 网站备案号 | `src/legal-config.js:23` | 完整备案号，如 `京ICP备XXXXXXXX号-1`；无/不适用写 `'无'` 或 `'不适用'`（必要时在协议外说明原因，代码里只填短值） | `示例：'京ICP备00000000号-1'` | 用户协议正文 `legal-config.js:53`（`__ICP__`）、合规面板页脚 `legal.js:62`；填后页面页脚/协议不再显示占位 |
| `operator.approval` 版号 / 出版审批状态 | `src/legal-config.js:24` | 版号/ISBN/审批文号；未申请写 `'未申请'`；不适用写 `'不适用（Steam 全球版）'`；不要推测 | `示例：'不适用（Steam 全球版）'` 或 `示例：'国新出审〔20XX〕XXXX号'` | 用户协议正文 `legal-config.js:53`（`__APPROVAL__`）、合规面板页脚 `legal.js:63`；同步检查 `P-22-store-final.md §7.3/§9`（该文档仍有 48 处 `[待定]`） |

> 发行地区/版号策略属用户拍板（`P-22 §9 D-03`、`R-19-06 #3`）；团队不替用户判断是否申请版号。

### 项 4 · 联系邮箱与联系地址（`operator.contactEmail`、`operator.address`）

| 子字段 | 在哪填 | 格式 | 示例（仅示意） | 出现位置 / 验法 |
|---|---|---|---|---|
| `operator.contactEmail` 客服 / 合规联系邮箱 | `src/legal-config.js:25` | 可收信的有效邮箱（建议正式域名邮箱/客服邮箱，不用个人临时邮箱）；与 P-22 客服签名、P-25 媒体联络保持一致 | `示例：'support@example.com'` | 用户协议 `:53`（`__CONTACT__`）、隐私政策 `:128`；合规面板页脚 `legal.js:60`；说明 `main.js:707`；游戏内设置 `legal.js:232` |
| `operator.address` 联系地址 | `src/legal-config.js:26` | 省市区+详细地址或注册地址；不适用写 `'不适用'` | `示例：'示例省示例市示例区示例路 1 号'` | 当前**只存配置不渲染**（`legal.js:34` 支持 `__ADDRESS__` 但正文未使用）；P-22 法律文本如需地址需用户确认后自行补；**待 lead 定**是否显示 |

> 建议同时准备正式客服/数据删除请求渠道；`P-22 §3/§4` 的响应时限/保留期限（`[待定]`）需用户在法务文本中定稿，不在此 JS 配置内。

### 项 5 · 协议 / 隐私生效日期（`effectiveDate`）

| 项 | 内容 |
|---|---|
| 在哪填 | `src/legal-config.js:19`：`effectiveDate: LEGAL_PLACEHOLDER,` |
| 出现/生效位置 | 用户协议 `legal-config.js:53`（`__EFFECTIVE__`）、隐私政策 `:128`、合规面板页脚 `legal.js:61`、游戏内设置 `legal.js:232` |
| 格式 | `YYYY-MM-DD`（严格 10 位数字/短横线）；建议 = 正式发售日或协议定稿日；与 `P-22 §2/§3` 保持一致 |
| 示例 | `示例：'20XX-XX-XX'`（不要填不存在的日期） |
| 填完怎么验 | 字段计数减 1；合规面板页脚/协议/隐私三处显示同一日期；可 `grep -n "effectiveDate" src/legal-config.js` 确认只改该行值 |

### 项 6 · 适龄提示与健康游戏忠告口径确认（`age.*`、`health`）

| 项 | 内容 |
|---|---|
| 在哪填 / 看 | `src/legal-config.js:29-45`：`age.min=12`、`age.badge='12+'`、`age.label='适龄提示'`、`age.summary`、`age.notes[3]`；`health` 4 句标准忠告 |
| 当前值 | `12+` / `min=12` / 摘要「本作含打斗、生死与旧伤情节，建议 12 周岁以上玩家游玩。」/ 4 句健康忠告（健康游戏忠告已在 `health_lines=4` 实测） |
| 需用户确认 | ① 12+ 是否为最终口径（发行地区/平台若需 8+/16+ 或 ESRB/PEGI，需用户拍板）；② 健康忠告标准四句是否按发行地区保留/增补；③ `age.notes` 三条是否需法务调整 |
| 格式 | `badge` 用 `'12+'` 这类字符串、`min` 用整数；`health` 保持 4 个字符串数组；`notes` 3 条字符串。**本项不是占位，不需编造主体**；如口径不变无需改动 |
| 示例 | 若改为 16+：`min: 16, badge: '16+', label: '适龄提示'`，同步改 `age.summary/notes`（示例，需用户/法务决定，勿擅改） |
| 填完怎么验 | `node --input-type=module -e "import {LEGAL_CONFIG} from './src/legal-config.js'; console.log(LEGAL_CONFIG.age, LEGAL_CONFIG.health)"`；页面首屏徽标/健康忠告横幅/合规面板「适龄提示」同步显示；如改口径，检查 P-02/P-04/P-22 等对外文本一致 |

## 3. 填完后的统一验收（照抄执行）

```bash
# 1) 语法检查
node --check src/legal-config.js          # 期望 exit 0

# 2) 占位字段计数（期望 placeholder_fields_count=0）
node --input-type=module -e "
import { LEGAL_CONFIG, LEGAL_PLACEHOLDER } from './src/legal-config.js';
const out=[]; const walk=(o,p)=>{for(const [k,v] of Object.entries(o)){const q=p?p+'.'+k:k; if(v===LEGAL_PLACEHOLDER) out.push(q); else if(v&&typeof v==='object'&&!Array.isArray(v)) walk(v,q);}};
walk(LEGAL_CONFIG,''); console.log('placeholder_fields_count='+out.length); console.log(out.join('\n'));
"
# 填完 7 个字段后，上面只应输出：placeholder_fields_count=0

# 3) 确认没有误删常量（只应看到第 15 行定义，不应再有字段引用 LEGAL_PLACEHOLDER）
grep -n "LEGAL_PLACEHOLDER" src/legal-config.js
# 期望仅 1 行：15:export const LEGAL_PLACEHOLDER = 'TODO(用户填写)';

# 4) 原始字段核对（7 行，均为用户填的值）
nl -ba src/legal-config.js | sed -n '17,28p'

# 5) 页面五处联动（本地预览/构建后逐处看；不伪造截图）
#   a. 标题页底部「适龄提示 12+ / 健康游戏忠告 / 用户协议 / 隐私政策 / 第三方授权」→ 合规面板页脚
#   b. 标题页「说明」→ 运营主体 / 联系邮箱
#   c. 标题页「制作名单」→ 发行 / 运营
#   d. 游戏内「命簿 → 设置 → 合规与授权」→ 运营主体 / 联系邮箱 / 生效日期
#   e. 用户协议正文「主体与适用范围」、隐私政策第五条「未成年人保护与联系」
```

**额外提醒（不算 legal-config 占位，但属上线前必须清零的用户项）**：

- `docs/packaging/P-22-store-final.md` 仍有 **48 处 `[待定]`**（价格、折扣、上线地区、发售日、运营主体、邮箱、管辖法院、保留期限等）；按 P-22 红线，任何 `[待定]` 未替换不得提交商店/审核（归用户/法务）。
- `src/legal-config.js` 的 `publisher` / `address` 当前不渲染界面；若 lead 要求对外展示，需另开改动（本卡只写清单，不改源码）。
- 不要写「符合 GDPR/PIPL」等未经法务确认的结论；不要在对外材料写「全手绘 / 零 AI」（AI 披露口径见 `legal-config.js:201-209` 与 `P-04 §2`）。

## 4. 与 R-19-06「用户侧 6 件事」的对照

| R-19-06 用户事项 | 本文件覆盖 | 说明 |
|---|---|---|
| 1 真人试玩 ≥5 人 | 不覆盖 | 见 `DELIVER W8-C` 试玩包 / `REPORT_W8-E1.md §9 U1`；不得伪造 |
| 2 Steamworks AI 回执 + 平台条款 | 不覆盖（仅 AI 披露文案已在 `legal-config.js`） | 回执/条款属用户；见 `REPORT_W8-E1.md §9 U2`、`W8-D2` |
| 3 主体信息、定价、语言、发售日 | **部分覆盖（主体/协议/适龄/生效日期）** | 本文件 §2 覆盖 `legal-config.js` 7 字段 + age/health；定价/语言/发售日/AppID 在 P-22/P-05/P-17/P-27，不在 JS 配置 |
| 4 主题曲/音乐授权确认 | 不覆盖 | 见 `REPORT_W8-E1.md §9 U4`、`L-02`/`G5` |
| 5 生图/美术最终确认 | 不覆盖 | 88 条 BLOCKED 处置属 W8-D1/D2 + 用户；见 `REPORT_W8-E1.md §9 U5` |
| 6 上线后宣发与反馈回收 | 不覆盖 | 见 `REPORT_W8-E1.md §9 U6`、`W8-E4` |

## 5. 待 lead 定

1. `operator.publisher` / `operator.address` 是否要在游戏内界面显示（现仅存配置；`fillFields` 已支持 `__PUBLISHER__`/`__ADDRESS__`，但协议/隐私正文未插入这两个 token）。
2. 制作名单「发行 / 运营」当前显示 `operator.name`（法律主体）；若用户认为应显示 `publisher`，需源码改动（本卡未改）。
3. 12+ 与健康忠告四句是否按最终发行地区/平台调整（用户拍板）；是否需 ESRB/PEGI 等额外分级。
4. 用户协议/隐私政策是否需法务复核后替换正文（当前为 K-20R 按代码事实起草版本）。
5. 旧 `K-20R-user-checklist.md:22` 写「`src/legal-config.js` 中不应再出现 `TODO(用户填写)`」需按 §1.1 修正口径：保留常量定义，验字段计数=0。
