结论：PASS（已复核 K-20R 与 `src/legal-config.js` 7 个占位字段；交付「用户待填 6 项」+ 每项在哪填/格式/示例/怎么验；不伪造任何主体信息；发现 2 个待 lead 定项：publisher/address 不渲染界面、旧审计行号漂移，已如实记录）

# REPORT W8-D4 · 隐私/协议/适龄/主体待填清单

- 卡：W8-D4（批 1）
- 分支：`deliver/W8-D4`（从 `origin/main@5908541` 切出）
- 交付提交（清单 + K-20R 注记 + 证据）：`f4f7b8a0d116e72742a15605d6a122ab83ff3e79`
- 基线：`origin/main = 5908541`（`package.json` `1.0.0-rc.2`）
- 未改：任何 `src/`（含 `src/legal-config.js`）、路由、存档 key、版本号、热文件、发布树、线上；未跑 build/vite/release-check/publish；未 push `main` / `integration`；未 force；未部署。

## 1. 改动文件

| 路径 | 类型 | 说明 |
|---|---|---|
| `docs/packaging/LEGAL-USER-FILL-1.0.md` | 新增 | W8-D4 主交付：K-20R 复核（当前行号 + 旧行号对照）、`src/legal-config.js` 占位检查、**用户待填 6 项**（字段/在哪填/格式/示例/验法）、统一验收命令、R-19-06 对照、待 lead 定 |
| `docs/packaging/K-20R-user-checklist.md` | 修改（+2 行注记） | 顶部加 W8-D4 复核注记：7 字段未变；不要删 `LEGAL_PLACEHOLDER` 常量；旧「grep TODO=0」口径修正为字段计数=0；publisher/address 当前不渲染；行号以新清单为准 |
| `docs/handoff/rehearsal/W8-D4/legal-placeholder-check.log` | 新增 | `node --check` exit 0；`grep LEGAL_PLACEHOLDER` 7 字段行；`TODO(用户填写)` 仅注释 :5 + 常量 :15；raw tokens 输出 |
| `docs/handoff/rehearsal/W8-D4/legal-config-runtime-check.log` | 新增 | 运行时遍历实测：`placeholder_fields_count=7`（逐字段列出）；version `v1.0.0-rc.2`；age `12+/min=12`；health 4 句；aiDisclosure 7 条 |
| `docs/handoff/rehearsal/W8-D4/k20r-recheck.log` | 新增 | 界面接线当前真实行号；P-22 `[待定]` 48 处；K-20R 清单字段行 |

## 2. 实测输出（原始摘要；完整见 `docs/handoff/rehearsal/W8-D4/`）

### 2.1 `src/legal-config.js` 占位检查（未伪造主体）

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

- 所有 7 字段仍为 `TODO(用户填写)`；配置中无任何编造的主体/备案/版号/邮箱/日期。
- 协议/隐私正文使用 `__OPERATOR__` / `__CONTACT__` / `__EFFECTIVE__` / `__ICP__` / `__APPROVAL__`（`legal-config.js:53,128`），由 `legal.js:25-35` 的 `fillFields()` 在运行时替换。

### 2.2 K-20R 复核（代码仍接线；行号已漂移）

```text
index.html:489-495  标题页合规入口一行（原审计写 287-293）
index.html:506      12+ 徽标（原 299）
index.html:507      健康忠告横幅（原 300）
src/main.js:683-691 openLegal 合规面板（原 601-611）
src/main.js:415-423 设置合规入口（原 355-374）
src/main.js:695-732 说明；:707 运营主体/联系邮箱（原 613-646）
src/main.js:734-759 制作名单；:745 发行/运营（原 648-674）
src/main.js:1178-1186 mountTitleLegal 绑定（原 881）
src/legal.js:55-65  合规面板页脚（name/contactEmail/effectiveDate/icp/approval）
src/legal.js:125-152 面板 tab/绑定；:155-192 首屏徽标/健康横幅；:211-235 游戏内设置
src/scenes.js:109-110 import；:11142-11143 游戏内合规段（原 36-37,8501-8502）
src/legal-config.js 现 211 行（原审计写 1-199）
```

- 结论：K-20R 功能无回退；审计文档旧行号需按新清单更新（本卡未改 `K-20R-compliance-audit.md`，在 `LEGAL-USER-FILL-1.0.md §1.2` 给对照表）。
- 发现：`operator.publisher` / `operator.address` 当前**只在配置里**（`fillFields` 有 `__PUBLISHER__`/`__ADDRESS__` 规则但协议/隐私正文未用；合规页脚/说明/制作名单/游戏内设置均不显示）→ **待 lead 定**是否展示。
- `docs/packaging/P-22-store-final.md` 仍有 **48 处 `[待定]`**（价格/地区/日期/主体/邮箱/管辖法院/保留期限等），属用户/法务待填，未由本卡编造。

## 3. 用户待填 6 项（摘要；完整说明/示例/验法见 `LEGAL-USER-FILL-1.0.md §2`）

| # | 待填项 | 字段（`src/legal-config.js` 行） | 格式 / 示例（仅示意，不可照抄） | 填完怎么验 |
|---:|---|---|---|---|
| 1 | 运营主体全称 | `operator.name`（:21） | 营业执照/登记全称；`示例：'某某（上海）网络科技有限公司'`；不要写「灵墟项目组」 | 字段计数减 1；页面合规页脚/说明/制作名单/游戏内设置不再显示橙色 `TODO(用户填写)` |
| 2 | 发行 / 出版主体 | `operator.publisher`（:22） | 全称；无则 `'无'` 或 `'个人'`；`示例：'无（个人作品）'` | 字段计数减 1；**当前界面不显示**（待 lead 定）；同步 P-22 法律文本 |
| 3 | 备案号 + 版号/审批 | `operator.icp`（:23）、`operator.approval`（:24） | `示例：'京ICP备00000000号-1'` / `'不适用（Steam 全球版）'` / `'未申请'`；不猜 | 字段计数减 1；用户协议「主体与适用范围」与合规页脚同步；P-22 48 处 `[待定]` 需另清 |
| 4 | 联系邮箱 + 联系地址 | `operator.contactEmail`（:25）、`operator.address`（:26） | 可收信邮箱 `示例：'support@example.com'`；地址或 `'不适用'` | 字段计数减 1；邮箱在协议/隐私/页脚/说明/游戏内设置同步；地址当前不渲染（待 lead 定） |
| 5 | 协议/隐私生效日期 | `effectiveDate`（:19） | `YYYY-MM-DD`；建议=正式发售日/定稿日；`示例：'20XX-XX-XX'` | 字段计数减 1；合规页脚/协议/隐私/游戏内设置显示同一日期 |
| 6 | 适龄与健康忠告口径确认 | `age.*`（:29-39）、`health`（:40-45） | 当前 `12+`/`min=12`/4 句忠告；若改 16+ 同步 `badge/min/summary/notes`（需用户/法务拍板） | `node --input-type=module -e` 打印 `age`/`health`；首屏徽标/横幅/面板与对外文本一致 |

**统一验收（填完 7 字段后）**：

```bash
node --check src/legal-config.js          # exit 0
node --input-type=module -e "…遍历字段…"   # 期望 placeholder_fields_count=0
grep -n "LEGAL_PLACEHOLDER" src/legal-config.js
# 期望仅剩第 15 行常量定义（不要删除，legal.js/main.js 有 import）
```

## 4. 验收逐条对照

| 验收项 | 结果 | 证据 |
|---|---|---|
| 复核 K-20R | PASS | `LEGAL-USER-FILL-1.0.md §1`：占位、运行时、界面接线、当前行号/旧行号对照；`k20r-recheck.log`；K-20R 功能无回退 |
| `src/legal-config.js` 占位检查 | PASS | `legal-placeholder-check.log`、`legal-config-runtime-check.log`：7 个占位字段逐一列出；`node --check` exit 0；无编造值 |
| 列「用户待填 6 项」+ 各字段说明/示例 | PASS | `LEGAL-USER-FILL-1.0.md §2`：6 项覆盖 7 字段 + age/health；每项含在哪填（行号）、格式、示例（标明仅示意）、生效位置、验法 |
| 不伪造主体信息 | PASS | 7 字段仍为 `TODO(用户填写)`；未改 `src/legal-config.js`；P-22 的 48 处 `[待定]` 未代填；示例均标「仅示意」 |
| 每项写清在哪填、填什么格式、填完怎么验 | PASS | §2 六张表 + §3 统一验收命令（语法检查/字段计数=0/不删常量/五处联动） |
| 仅写文档/证据，不改源码 | PASS | 改动仅 `docs/packaging/LEGAL-USER-FILL-1.0.md`、`K-20R-user-checklist.md`、`docs/handoff/rehearsal/W8-D4/*`、本报告 |

## 5. 待 lead 定

1. `operator.publisher` / `operator.address` 当前不渲染界面（只存配置）；是否补到协议正文或制作名单/说明（需源码改动，本卡未改）。
2. 旧 `K-20R-compliance-audit.md` 行号已漂移（本卡在新清单 §1.2 给当前行号；是否回写旧审计由 lead 定）。
3. `K-20R-user-checklist.md:22` 旧「grep TODO 应为 0」口径已在顶部注记修正为「字段计数=0、保留常量」；是否重写该行正文由 lead 定。
4. 12+ 与健康忠告四句是否按最终发行地区/平台调整（用户拍板）；协议/隐私是否经法务复核替换。

## 6. 推送回执

- 分支：`deliver/W8-D4`（从 `origin/main@5908541` 切出，非 force）。
- 提交：`f4f7b8a`（清单 + 注记 + 证据）→ `fed1098`（本报告）。
- 推送结果：`git push origin deliver/W8-D4` **exit 0**（未 403）。
- `git ls-remote` 实测：`fed109868e6e139d352494c956fc25f7aca21f51	refs/heads/deliver/W8-D4`。
- 未推 `main` / `integration`，未 force，未改 tag，未部署；token 仅经临时 `GIT_ASKPASS`，未落盘仓库/报告/日志，脚本已删。
