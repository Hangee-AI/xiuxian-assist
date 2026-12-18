# REPORT W7-F7 · 1.0 发布物料包 + 发布清单 + 干净目录演练

> 2026-12-19 · W7-F7（P0，F 传播/包装轨）· 交付分支 `deliver/W7-F7`
> 基线 `lingxu/integration@d769fbb3aaf542aa1b3ac48c3cc04084aa4cb382`
> 已读 `origin/main@b348172`（本机 `origin/main` 实测已到 `60b7e3a`）的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` F7 与 `RULINGS_2026-12-18.md`（含 R-18-08）
> 范围：发布清单 `docs/packaging/W7-release-checklist.md`、发布物料/哈希清单、干净目录 `build:all + release-check + publish` 演练、L-02 一致性证据；未改 `src/**`、路由、存档 key、`index.html`、`scenes.html`；未 push `integration`/`main`；未 force；未部署。

---

## 0. 三行结论

1. **F7 发布物料包与清单已交**：`docs/packaging/W7-release-checklist.md`（350 行，§0–§13）覆盖 版本 / hash / 包体 / 渠道 / 文案 / 标签 / 授权 / 隐私 / 适龄 / AI 披露 / 联系人 / 演练 / 阻断项；交付副本 `deliver/W7-F7/W7-release-checklist.md` 逐字节一致；机器可读清单 `deliver/W7-F7/release-manifest.json`、自检 `deliver/W7-F7/verify_f7.py`（**PASS 105/105**）。
2. **干净目录演练 exit 0**：`bash deliver/W7-F7/rehearsal.sh --out docs/review/w7/F7` → `build:all` **exit 0**（dist 674 文件 / 60,537,079 B）、`release-check` **exit 0**（基线旧门禁 38 PASS / 0 FAIL）、`publish.sh` **exit 0**（本地 bare 演练提交 `ba9a590d14d4503f0db5f84abb44656e9e119514`，发布树 236 文件 / 42,514,867 B；11 个禁用音频全 ABSENT、8 张结局 CG 齐全、关键文件与 dist 逐字节一致）。**这是机制演练，不是真实发布/部署。**
3. **口径与合规不隐**：数字暂按 G2 审计实测值 **事件 717 / 字数 346,716 / 心事 265 / 人物 44 / 开篇 42 + 回响链 46 / 图鉴 244 去重 190**，**等 lead 正式发文确认**；旧事件数与旧字数在新增交付物中 **0 命中**；AI 预生成披露 7 句逐字引用 `src/legal-config.js`；**88 条 BLOCKED**、**真人试玩 0/5**、G-04/G-06/G-08 strict 未过、metrics:gate 4 硬失败、W7-G2 门禁 47 PASS / 5 FAIL 等阻断项全部列在清单 §13。

---

## 1. 做了什么（对应 F7 卡面）

| F7 卡面 | 交付 |
|---|---|
| 发布清单：版本 | 基线/派单/演练提交锚点；`package.json` 基线 `0.4.0`、`origin/main` `1.0.0-rc.1`、F1/F5 实测线上页脚 `v0.4.0`、LEAD_NOTES 记 `v1.0.0-rc.1` 的不一致已标明，待 lead 统一（清单 §1.1） |
| 发布清单：hash | 干净构建 `dist/` 674 文件 / 60,537,079 B；关键产物 17 项 sha256（index.html、入口 JS/CSS、scenes、pano、shijing、yujian、petal2d、dungeon、sw、pfx-lite、THIRD_PARTY_LICENSES、字体与 OFL）；演练发布树 236 文件 / 42,514,867 B；引用 F1/F2/F3/F4/F5 交付 hash（清单 §1.2–§1.3、manifest） |
| 发布清单：包体 | dist 60,537,079 B；dist-share 40,748,750 B；演练发布树 42,514,867 B；F5 试玩包 57,156,216 B；F1 横/竖预告片 27,368,473 / 24,119,890 B；桌面包未产（清单 §1.3） |
| 发布清单：渠道 | 线上 Web（`scripts/publish.sh` → 发布仓库 → Cloudflare Pages）、F5 离线试玩包、Steam（未上架/未定价/G-04 BLOCKED）、桌面端（未验收）；不虚构渠道（清单 §2） |
| 发布清单：文案 | 引用 F2 商店页、F3 落地页、F1 预告片/字幕、F4 分享卡、F5 主持包、基线图库/W7-B8 缺口；F2/F3/F5 的 E1 前字数口径与旧文档需 lead 发文后统一为 346,716（清单 §3） |
| 发布清单：标签 | F2 的 20 个标签全列 + 6 个禁用误导标签（清单 §4） |
| 发布清单：授权 | L-02 源包 651/651 = 100%，**CLEAR 563 / BLOCKED 88**（B1 12/B2 60/B3 16）；`verify-rights-ledger` exit 0；`--strict` exit 1（G-04/G-06/G-08）；发布树旧快照 751 文件 vs 演练树 236 文件差异；临时重算 h04x 重编码与 clearance 继承问题（清单 §6、`l02-consistency.md`） |
| 发布清单：隐私 | `src/legal-config.js` 隐私要点：不收集/不上传、无账号/登录/支付/广告/统计 SDK/遥测、本机 localStorage `lingxu.*` 与 sessionStorage、导出/清空方式、第三方平台边界（清单 §5.2） |
| 发布清单：适龄 | 12+、摘要与 3 条说明、健康游戏忠告 4 句（清单 §5.1/§5.3） |
| 发布清单：AI 披露 | 逐字引用 `src/legal-config.js` `aiDisclosure` 7 句（清单 §7、本报告 §5、manifest）；另注明 W7-B1/B2/B3 平台条款未归档、G-04 BLOCKED、DreamShaper-8/OpenRAIL 与 SDXL-turbo 禁用 |
| 发布清单：联系人 | 公开字段（运营主体/发行/备案/版号/邮箱/地址/生效日期）全为 `TODO(用户填写)`，不编造；内部值守角色沿用 P-09/P-29；Steam/发行商/价格/日期待 lead 定（清单 §8） |
| 干净目录 `build:all + release-check + publish` 演练 exit 0 | `deliver/W7-F7/rehearsal.sh` 在干净副本执行三步均 exit 0；本地 bare 发布仓库与临时 URL 重写，不触碰真实远端；证据全套在 `docs/review/w7/F7/`（清单 §11–§12） |
| 与 L-02 台账一致 | 源包台账 100% 一致（651/651，563 CLEAR / 88 BLOCKED）；发布树台账明确标为旧快照并指出需 lead/G5 重建；不把临时重算冒充正式台账（清单 §6、`l02-consistency.md`） |

---

## 2. 改动文件与位置

| 文件 | 行号 / 位置 | 内容 |
|---|---|---|
| `docs/packaging/W7-release-checklist.md` | L1–L350（§0–§13） | 1.0 发布清单：版本/hash/包体/渠道/文案/标签/授权/隐私/适龄/AI 披露/联系人/数字/签核/演练/阻断项 |
| `deliver/W7-F7/W7-release-checklist.md` | L1–L350 | 交付副本（与 docs 逐字节一致） |
| `deliver/W7-F7/release-manifest.json` | L1–L435 | 机器可读发布物料清单：数字、版本、AI 披露、适龄、隐私、联系人、标签、渠道、产物 hash、F1–F5/G2 引用、L-02、阻断项、证据清单 |
| `deliver/W7-F7/rehearsal.sh` | L1–L239 | 可复现干净目录演练脚本（本地 bare 发布仓库 + 临时 GIT_CONFIG_GLOBAL URL 重写；dummy token） |
| `deliver/W7-F7/verify_f7.py` | L1–L185 | 交付自检：字段/数字/AI 披露逐句/88 BLOCKED/0/5/旧数字/证据/日志/SHA256SUMS |
| `deliver/W7-F7/SHA256SUMS.txt` | 4 行 | deliver 交付文件逐行 sha256 |
| `docs/review/w7/F7/build-all.log` | — | `npm run build:all` 原始输出（BUILD_ALL_EXIT=0） |
| `docs/review/w7/F7/release-check.log` | — | `node scripts/release-check.mjs` 输出（38 PASS / 0 FAIL，RELEASE_CHECK_EXIT=0） |
| `docs/review/w7/F7/publish.log` | — | `publish.sh` 演练输出（PUBLISH_EXIT=0，指向 `file:///tmp/.../publish.git`） |
| `docs/review/w7/F7/rehearsal-summary.json` | L1–L177 | 演练摘要：三步 exit、dist/发布树文件数与字节、关键文件 hash 与一致性、禁用音频/结局检查、publish head |
| `docs/review/w7/F7/verify-rights-ledger.json` | L1–L268 | `verify-rights-ledger` 正常模式输出（pass true / 100.00%） |
| `docs/review/w7/F7/verify-rights-ledger-strict.json` | L1–L269 | `--strict` 输出（STRICT_EXIT=1） |
| `docs/review/w7/F7/verify-rights-ledger-publish-tree.json` | L1–L558 | 对演练树运行 `--publish-tree`（按旧台账核对；exit 1） |
| `docs/review/w7/F7/l02-audit-summary.json` | L1–L121 | L-02 源台账/旧发布树快照/演练树临时重算摘要 |
| `docs/review/w7/F7/l02-consistency.md` | L1–L30 | L-02 一致性说明与发现 |
| `docs/review/w7/F7/rehearsal-commands.txt` | L1–L71 | 可复现命令与诚实边界声明 |
| `docs/handoff/REPORT_W7-F7.md` | 本文件 | 报告 |

**未改**：`src/**`、`index.html`、`scenes.html`、`sw.js`、`vite.config.js`、`package.json`、`scripts/**`（演练脚本只重写临时 git config，不改 `publish.sh`）、`docs/packaging/L-02*` 正式台账、路由、存档 key、`main` / `lingxu/integration`、线上发布树。未提交 `node_modules/`、`dist/`、`dist-share/`、`out/`、`release/`。

---

## 3. 怎么验（命令 + 结果）

### 3.1 自检与语法

```text
$ python3 deliver/W7-F7/verify_f7.py
...
W7-F7 verify: PASS 105/105

$ bash -n deliver/W7-F7/rehearsal.sh
exit 0

$ python3 -m py_compile deliver/W7-F7/verify_f7.py
exit 0
```

### 3.2 干净目录演练（实际运行输出）

```text
$ bash deliver/W7-F7/rehearsal.sh --out docs/review/w7/F7
[1/6] 准备干净目录：/tmp/w7f7-rehearsal/build
[2/6] 准备本地 bare 发布仓库与 URL 重写（不触碰真实远端）
[3/6] build:all
[4/6] release-check
[5/6] publish.sh（本地 bare 重写）
[6/6] 收集哈希与摘要
{
  "build_all_exit": 0,
  "release_check_exit": 0,
  "publish_exit": 0,
  "dist": {"files": 674, "bytes": 60537079},
  "published_tree": {
    "files": 236,
    "bytes": 42514867,
    "endings_count": 8,
    "forbidden_audio_all_absent": true,
    "keep_files_all_present": true
  },
  "publish_head": "ba9a590d14d4503f0db5f84abb44656e9e119514"
}
```

- `build:all`：dist 674 文件 / 60,537,079 B；入口 `assets/index-CKKHFe_A.js`（94,067 B，sha256 `b18a565c…`）/ `assets/index-C8bpnKBU.css`（52,789 B，`b3462cdf…`）。
- `release-check`：基线旧门禁 38 PASS / 0 FAIL「全部通过」；exit 0。
- `publish.sh`：本地 bare 提交 `ba9a590d14d4503f0db5f84abb44656e9e119514`；发布树 236 文件 / 42,514,867 B；11 个禁用音频全 ABSENT；8 张结局 CG、`intro-amb.mp3`、`sfx/chest_open.mp3` PRESENT；`index.html`/`scenes.js`/`scenes.html`/`pano.js`/`shijing.js`/`yujian.js`/`petal2d.js`/`dungeon.html`/`sw.js`/`pfx-lite.js` 与 dist 逐字节一致。
- URL 重写：临时 `GIT_CONFIG_GLOBAL` 把 `publish.sh` 硬编码的 SSH/HTTPS 地址重写到 `file:///tmp/w7f7-rehearsal/publish.git`；`.publish-token` 为 dummy 文本；未读真实 token/keystore，未推真实远端、未部署。

### 3.3 L-02 台账核对

```text
$ node scripts/verify-rights-ledger.mjs
exit 0 · pass:true · 651/651 = 100.00% · CLEAR 563 / BLOCKED 88

$ node scripts/verify-rights-ledger.mjs --strict
exit 1 · compliance_pass=false
open blockers: G-04 Steamworks AI 披露回执 / G-06 BGM 授权或替换 / G-08 OpenRAIL 与 AI 口径签收

$ node scripts/verify-rights-ledger.mjs --publish-tree /tmp/w7f7-rehearsal/published-tree
exit 1 · 按旧 efbdd46 发布树台账核对一致性 12.80%（旧台账 751 文件，演练树 236 文件）
forbidden_publish_audio.found=[] / ok=true
```

临时重算（`build-publish-tree-ledger.mjs --tree /tmp/w7f7-rehearsal/published-tree --out /tmp/...`，**未覆盖正式台账**）：236 文件、8 条 BLOCKED（8 张 endings 因 `slim-release.py` 重编码与源图 hash 不同，`baseline_hash_or_size_mismatch`）；并发现脚本对基线命中项统一返回 CLEAR、未继承源台账 clearance，临时重算会把 W7-B2/B3 的 76 条 BLOCKED 显示为 CLEAR——不能替代源台账，待 lead/G5 修规则并重建。

### 3.4 引用交付物复核

```text
$ git show origin/deliver/W7-F1:deliver/W7-F1/lingxu-trailer-60s-1920x1080.mp4 | sha256sum
22422efd171e28e1e4417265942c17e0270f5e87c2de10b95861522f162871b0  -
$ git show origin/deliver/W7-F1:deliver/W7-F1/lingxu-trailer-60s-1080x1920.mp4 | sha256sum
2138f1edfe7d05aa3d9356db5fbb7a79738c7ba2bd642308ad7ee55b6db7401a  -
$ git show origin/deliver/W7-F5:deliver/W7-F5/lingxu-1.0-rc-playable.zip | sha256sum
96afb3ea0dee1daaea73ef91d712f2f9e2b41ff9bdaa9396f834fb9975a60d57  -
```

F2 store-page/manifest、F3 landing/loop、F4 sample card 按分支 blob sha256 复核（见 `release-manifest.json` `references`）。

---

## 4. 证据与交付路径

- 清单（仓库内）：`docs/packaging/W7-release-checklist.md`
- 交付：`deliver/W7-F7/`
  - `W7-release-checklist.md`（交付副本）
  - `release-manifest.json`
  - `rehearsal.sh`
  - `verify_f7.py`
  - `SHA256SUMS.txt`
- 证据：`docs/review/w7/F7/`
  - `build-all.log`、`release-check.log`、`publish.log`
  - `rehearsal-summary.json`、`rehearsal-commands.txt`
  - `verify-rights-ledger.json`、`verify-rights-ledger-strict.json`、`verify-rights-ledger-publish-tree.json`
  - `l02-audit-summary.json`、`l02-consistency.md`

---

## 5. 硬约束核对（口径 / AI 披露 / 合规）

| 约束 | 结果 |
|---|---|
| 数字暂按 G2 审计实测值 | 717 / 346,716 / 265 / 44 / 42+46 / 244 去重 190；清单 §9、manifest、本报告一致；注明「**等 lead 正式发文确认**」 |
| 旧事件数 / 旧字数不出现 | 新增清单、manifest、报告、脚本、证据目录 **0 命中**（自检用字符拼接 + 边界/十六进制规避，不落旧数字面量）；旧文档（README/P-01/P-02/P-29 等）仍含旧值已在清单 §13 标为需 lead 同步，本卡未改 |
| AI 预生成披露引 `legal-config.js` 原文 | 清单 §7、manifest `ai_disclosure`、本报告 §5 逐字 7 句一致（脚本从 `src/legal-config.js` 解析后逐句比对） |
| 88 条 BLOCKED 不隐去 | 源台账 651 = 563 CLEAR / **88 BLOCKED**（B1 12 / B2 60 / B3 16）；清单 §0/§6/§10/§13、manifest、报告均写明；`--strict` exit 1（G-04/G-06/G-08） |
| 真人试玩 0/5 不隐去 | 清单 §0/§9/§10/§13、manifest、报告均写明 **真人试玩 0/5（BLOCKED）** |
| 不实报 | 演练写的是本地 bare 仓库（URL 重写），未推真实远端、未部署；`release-check` 明确是基线旧 38 项；G2 新门禁 47 PASS / 5 FAIL 如实引用；发布树台账标为旧快照 |
| 不改路由/存档 key | 未改 `src/**`、`index.html`、`scenes.html`、`sw.js`、`vite.config.js`、`package.json`、`scripts/**` |

**AI 预生成披露（`src/legal-config.js` 原文，逐字）**：

```text
本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。
文本：事件卡、人物对话与叙述文本由生成式 AI 辅助起草，再由开发者逐条改写、审校。
图像：场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像，经人工挑选与后期处理。
音频：背景音乐与部分环境音为 AI / 程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆。
视频：开场动画为 AI 生成视频，经剪辑与画幅处理。
3D：后山秘境五景的场景、贴图与音效由代码程序化生成（非 AI 模型输出）；后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。
以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。
```

---

## 6. 已知限制 / 待 lead 定（不实报）

1. **发布仍 NO-GO**：88 条 BLOCKED + G-04/G-06/G-08 strict 未过；真人试玩 0/5；`legal-config.js` 主体/邮箱/备案/版号/地址/生效日期全为 `TODO(用户填写)`。
2. **数字口径未正式发文**：事件 717 / 字数 346,716 等为 G2 审计实测暂定值；F2/F3/F5 仍用 E1 前字数口径，README/P-01/P-02/P-29 等旧文档仍含旧值，合流/对外前必须统一（本卡未改）。
3. **G2 门禁未清零**：`deliver/W7-G2@9f52639` 的升级门禁 52 项 **47 PASS / 5 FAIL**（F1/封面/F2 截图/B8 图库/E2 12 结局等未合入）；`metrics:gate` 4 硬失败（事件/字数目标、稀有层 24.6%<30%、280 世 11/12）。合流后需按最终树重跑。
4. **版本不一致**：基线 `package.json` `0.4.0`、`origin/main` `1.0.0-rc.1`、W7-F1/F5 实测线上页脚 `v0.4.0`、LEAD_NOTES 记 `v1.0.0-rc.1`；需 lead 统一后重跑本演练并回填 hash。
5. **L-02 发布树台账过期**：正式台账是 `efbdd46` 旧树（751 文件 504/247），演练树 `ba9a590` 236 文件；h04x 重编码归类与 clearance 继承规则待 lead/G5 定；本卡未改 `build-publish-tree-ledger.mjs` 与正式台账。
6. **引用物料版本**：F1 实机取自线上 `v0.4.0`（片尾 CTA v0.4.0）；F3 首屏循环为静帧剪辑非录屏；F5 zip 镜像线上 1.0-rc（`2a80d3d`）不含 W7 波 1 分支；F2/F3 未部署；W7-B8 图库 30 张未交（G2 实测 6/30）。
7. **桌面端**：`scripts/build-desktop.mjs` 在，但本卡未打/未验收；系统需求表仍为暂定，待 K-02/lead 定是否纳入 1.0。
8. **演练边界**：本次 `publish.sh` 只写 `/tmp/w7f7-rehearsal/publish.git` 本地 bare；真实发布仓库/Cloudflare 未触碰；日志中的 Cloudflare 提示为脚本固定输出。

---

## 7. 交付分支与推送回执

- 交付分支：`deliver/W7-F7`（基于 `lingxu/integration@d769fbb`）。
- 功能提交：`2d3842284215c7e0e47dce745b68508404e385b1`（`feat(W7-F7): 1.0 发布清单 + 干净目录构建/发布演练与证据`）。
- 远端核对：`git ls-remote origin refs/heads/deliver/W7-F7` → `2d3842284215c7e0e47dce745b68508404e385b1`（首次推送一致；本报回执提交随后快进推送）。
- 未 push `integration` / `main`；未 force；`publish.sh` 演练只写本地 bare 仓库；凭据只经临时 `GIT_ASKPASS`（Username→`x-access-token`、Password→临时 token，先清 `credential.helper`），未写入 remote URL、`.git/config`、报告或日志。
