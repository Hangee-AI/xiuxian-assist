# REPORT W7-F5 · 试玩包 & 15 分钟主持脚本 & 观察表 / 反馈表 / 回收模板

> 2026-12-19 · W7-F5（P0，F 传播/包装轨）· 交付分支 `deliver/W7-F5`
> 基线 `lingxu/integration@d769fbb`；已 `git fetch origin main` 读 `DISPATCH_W7_BRILLIANT.md` F5 卡面（`main@60b7e3a`，含 `b348172` 的 F5 内容）与 `RULINGS_2026-12-18`（含 R-18-08）。
> 范围：离线试玩包、15 分钟主持脚本（不剧透）、观察表、玩家反馈表、回收模板、`docs/packaging/P-21` 更新；未改 `src/**`、路由、存档 key；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署；未 push `integration` / `main`；未 force。

---

## 0. 三行结论

1. **F5 交付完成**：`deliver/W7-F5/lingxu-1.0-rc-playable.zip` = **57,156,216 B**（≤60MB，539 文件，sha256 `96afb3ea0dee1daaea73ef91d712f2f9e2b41ff9bdaa9396f834fb9975a60d57`），包内含 5 行 README、`OFFLINE.md`、`FEEDBACK.md`、`feedback-template.csv`、`start.py/start.bat` 与线上 1.0-rc 静态构建；解压后运行 `python3 start.py` 可离线打开。
2. **主持材料已交**：`docs/packaging/P-21-playtest-kit.md` 更新为 v3（15 分钟首轮）；`P-21-v3/` 含主持脚本、观察表、反馈表、回收模板、汇总 CSV、15 分钟同意与隐私；观察表覆盖卡点/原话/再玩意愿/推荐意愿/NPS/时长；主持脚本含不剧透清单与 90 秒提示规则。
3. **口径与合规不隐**：数字只用 R-18-08；AI 预生成披露逐句引用 `src/legal-config.js` 原文；包内与 P-21 均写明 **88 条 BLOCKED**、**真人试玩 0/5（BLOCKED）**；旧口径事件数/旧字数 0 命中；自检 `python3 deliver/W7-F5/verify_f5.py` **PASS 156/156**（见 §3 实际输出）。

---

## 1. 做了什么（对应 F5 卡面）

| F5 卡面 | 交付 |
|---|---|
| `lingxu-1.0-rc-playable.zip`（≤60MB、README 5 行/离线说明/反馈表） | `deliver/W7-F5/lingxu-1.0-rc-playable.zip`，57,156,216 B；`README.md` 严格 5 行；`OFFLINE.md` 含离线启动、已知限制、R-18-08 口径、AI 披露原文、88 条 BLOCKED、0/5；`FEEDBACK.md` + `feedback-template.csv`（P01–P05 均 BLOCKED） |
| 15 分钟主持脚本（不剧透） | `docs/packaging/P-21-v3/01-host-script-15min.md`（141 行）：邀请话术、开场逐字稿、0:00–15:00 时间轴、5 问 + 推荐意愿/NPS/主观分、不剧透规则、90 秒提示规则 |
| 观察表（卡点/原话/再玩意愿/推荐意愿/NPS/时长） | `docs/packaging/P-21-v3/02-observe-sheet.md`（101 行）：试玩时长、卡点等级与 top 3、逐字原话、再玩意愿、推荐意愿、NPS 0–10、界面/文本分、有效性 |
| 反馈表 | `docs/packaging/P-21-v3/03-feedback-form.md`（80 行），与包内 `FEEDBACK.md` 逐字节一致 |
| 回收模板 | `docs/packaging/P-21-v3/04-recovery-template.md`（154 行）+ `04-summary-template.csv`（6 行 = 表头 + P01–P05 BLOCKED）；含数据空缺声明与解除 BLOCKED 条件 |
| `docs/packaging/P-21` 更新 | `docs/packaging/P-21-playtest-kit.md` 重写为 v3 唯一主文档（193 行）：15 分钟流程、包分发与离线启动、口径与合规、可执行发布步骤、能说/不能说、待 lead 定 |
| 同意与隐私 | `docs/packaging/P-21-v3/05-consent-and-privacy-15min.md`（86 行）：15 分钟场知情同意、录屏另签、数据只留本机、7 天撤回、90 天保存（待 lead 定） |
| 交付自检与证据 | `deliver/W7-F5/verify_f5.py`、`make_playable.py`、`manifest.json`、`SHA256SUMS.txt`、`pack-meta.json`；证据在 `docs/review/w7/F5/` |

补充说明：

- 试玩包构建来源为线上 1.0-rc 部署静态站（`Hangee-AI/xiuxian-little-game-` main @ `2a80d3d4ccf5fa39e6a6a0bdb9bc6792ca1b80da`），入口 `assets/index-zR0I_6LY.js`，`scenes.js` sha1 `d3b60f4370a4460d7d431f81a192b3f87760b45b`，与 W7-F2/F3 截图指纹一致。未运行构建脚本，只做静态打包与裁剪。
- 包内裁剪 217 个文件（完整清单在 `deliver/W7-F5/pack-meta.json`）：剑狱/后山有同名 WebP 的 PNG/JPG 回退图只留 WebP；移除当前构建未引用的旧图、旧哈希入口包与未引用的 `assets/dungeon/hero3_meowa/`（含内部 `_batch` 元数据）；排除 `.git`、source map、`node_modules`、`_headers`、禁用音频。

---

## 2. 改动文件与位置

| 文件 | 行号 / 位置 | 改动 |
|---|---|---|
| `docs/packaging/P-21-playtest-kit.md` | L1–L193（整体重写为 v3）；L49–L75 口径与 AI 披露；L140–L159 可执行发布步骤 | P-21 唯一主文档更新为 15 分钟首轮执行包 |
| `docs/packaging/P-21-v3/01-host-script-15min.md` | L1–L141（新增） | 15 分钟主持脚本（不剧透） |
| `docs/packaging/P-21-v3/02-observe-sheet.md` | L1–L101（新增） | 观察表：卡点/原话/再玩意愿/推荐意愿/NPS/时长 |
| `docs/packaging/P-21-v3/03-feedback-form.md` | L1–L80（新增） | 玩家反馈表 |
| `docs/packaging/P-21-v3/04-recovery-template.md` | L1–L154（新增） | 回收与整理模板、0/5 BLOCKED 声明 |
| `docs/packaging/P-21-v3/04-summary-template.csv` | L1–L6（新增） | 5 行空白汇总 CSV，P01–P05 均 BLOCKED |
| `docs/packaging/P-21-v3/05-consent-and-privacy-15min.md` | L1–L86（新增） | 15 分钟场知情同意与隐私 |
| `deliver/W7-F5/README.md` | L1–L5（新增） | 包内 5 行 README |
| `deliver/W7-F5/OFFLINE.md` | L1–L101（新增） | 离线说明、已知限制、R-18-08 口径、AI 披露原文、88 BLOCKED、0/5 |
| `deliver/W7-F5/FEEDBACK.md` | L1–L80（新增） | 包内玩家反馈表（与 P-21-v3/03 相同） |
| `deliver/W7-F5/feedback-template.csv` | L1–L6（新增） | 包内空白回收模板 |
| `deliver/W7-F5/start.py` / `start.bat` | L1–L52 / L1–L17（新增） | 本机静态服务器（Python 3 标准库），不要求玩家装 Node |
| `deliver/W7-F5/make_playable.py` | L1–L187（新增） | 从线上 1.0-rc 静态构建重打离线包（含裁剪与 pack-meta） |
| `deliver/W7-F5/verify_f5.py` | L1–L330（新增） | 交付自检（zip/README/AI 披露/口径/合规/证据） |
| `deliver/W7-F5/host/` | 6 个文件（新增） | P-21-v3 副本，便于整包交付 |
| `deliver/W7-F5/lingxu-1.0-rc-playable.zip` | 57,156,216 B（新增） | F5 试玩包 |
| `deliver/W7-F5/manifest.json` / `SHA256SUMS.txt` / `pack-meta.json` | 新增 | 包指纹、裁剪清单、逐文件 sha256 |
| `docs/review/w7/F5/` | `manifest.json` / `SHA256SUMS.txt` / `evidence.md` / `verify-output.txt` / `zip-listing.txt` / `offline-check.json` / `screenshots/`（新增） | 证据 |
| `docs/handoff/REPORT_W7-F5.md` | 本文件（新增） | 报告 |

未改：`src/**`、`index.html`、`scenes.html`、`sw.js`、`vite.config.js`、`package.json`、`public/**`、`scripts/**`、`docs/packaging/L-02*`、路由、存档 key、`main` / `lingxu/integration`。

---

## 3. 怎么验（命令 + 结果）

```text
$ python3 deliver/W7-F5/make_playable.py --site /tmp/lx-deploy
OK /workspace/lingxu/deliver/W7-F5/lingxu-1.0-rc-playable.zip
bytes=57156216 files=539 sha256=96afb3ea0dee1daaea73ef91d712f2f9e2b41ff9bdaa9396f834fb9975a60d57
pruned=217 source_commit=2a80d3d4ccf5

$ python3 deliver/W7-F5/verify_f5.py --write-evidence
W7-F5 verify: PASS 156/156
zip: 57156216 B, 539 files, sha256=96afb3ea0dee1daaea73ef91d712f2f9e2b41ff9bdaa9396f834fb9975a60d57

$ unzip -t deliver/W7-F5/lingxu-1.0-rc-playable.zip
No errors detected in compressed data of deliver/W7-F5/lingxu-1.0-rc-playable.zip.

$ unzip -Z1 deliver/W7-F5/lingxu-1.0-rc-playable.zip | ...  # 见 docs/review/w7/F5/zip-listing.txt
```

离线冒烟（解压后运行 `python3 start.py --no-open --port 4175`，Chromium 1440×900，原始输出 `docs/review/w7/F5/offline-check.json`）：

| 页面 | 请求数 | console error | page error | ≥400 | 结果 |
|---|---:|---:|---:|---|---|
| `/` | 7 | 1 | 0 | `assets/intro-a-poster-WOjvnT3s.jpg` 404 | 标题页可渲染，截图正常 |
| `/scenes.html?scene=map` | 9 | 1 | 0 | `abyss.html` 404 | 主游戏页可渲染，截图正常 |
| `/dungeon.html` | 84 | 0 | 0 | 0 | WebP-only 裁剪后全部资源加载成功 |
| `/shijing.html` | 4 | 0 | 0 | 0 | 通过 |
| `/yujian.html` | 3 | 0 | 0 | 0 | 通过 |
| `/petal2d.html` | 3 | 0 | 0 | 0 | 通过 |

- 两个 404 与线上 1.0-rc 的 SPA 回退行为一致：线上对这两个路径返回 `index.html`（`content-type: text/html`），离线静态服务器返回 404；不影响标题页和主流程，已写入 `OFFLINE.md` 已知限制。
- 未跑构建/发布脚本；未改源码，无需跑 `node --check` / 源码测试。`start.py` 由自检脚本 `compile()` 验证可编译。

---

## 4. 证据路径

- 主证据：`docs/review/w7/F5/evidence.md`
- 机器清单：`docs/review/w7/F5/manifest.json`、`docs/review/w7/F5/SHA256SUMS.txt`
- 自检输出：`docs/review/w7/F5/verify-output.txt`
- 包内条目：`docs/review/w7/F5/zip-listing.txt`
- 离线冒烟：`docs/review/w7/F5/offline-check.json`
- 截图：`docs/review/w7/F5/screenshots/offline-home-1440x900.png`、`offline-scenes-1440x900.png`
- 交付目录：`deliver/W7-F5/`（zip、README、OFFLINE、FEEDBACK、host 副本、脚本、manifest、SHA256SUMS、pack-meta）

---

## 5. 口径与合规（不隐去）

### 5.1 数字只用 R-18-08

- 文本：`src/data_*.js` 中文 **322,508 字**（对外“约 32 万字”）。
- 纯读：**实读 ~64 分**，同时披露 raw 59 分。
- 单世：40 世中位 **117 卡**。
- 结局：1.0-rc 接受“280 世 11/12 + out 定向测试 PASS”；1.0 正式版必须 12/12。
- 自检：旧口径事件数与旧字数在 P-21、P-21-v3、deliver、证据、报告中 **0 命中**（脚本用字符拼接检测，不在交付物中落旧数字面量）。

### 5.2 AI 预生成披露（`src/legal-config.js` 原文，不改写）

```text
本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。
文本：事件卡、人物对话与叙述文本由生成式 AI 辅助起草，再由开发者逐条改写、审校。
图像：场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像，经人工挑选与后期处理。
音频：背景音乐与部分环境音为 AI / 程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆。
视频：开场动画为 AI 生成视频，经剪辑与画幅处理。
3D：后山秘境五景的场景、贴图与音效由代码程序化生成（非 AI 模型输出）；后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。
以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。
```

### 5.3 未清项

- W7 新增素材 **88 条 `BLOCKED`**：W7-B1 主视觉 12 条 + W7-B2 高光事件插画 60 条 + W7-B3 立绘/表情 16 条；未清权前不得宣称全部素材已获商用授权。
- 真人试玩 **0/5（BLOCKED）**：包内与 P-21 所有模板均标 `BLOCKED`，无模拟/预填/编造数据；`FEEDBACK.md` 与 `feedback-template.csv` 为空白模板。
- 不写发行商关系、开放世界、联机、多语言；游戏未上 Steam；价格/日期/主体/邮箱均待 lead/用户定。

---

## 6. 已知限制 / 待 lead 定

1. **离线包版本**：本包镜像线上 1.0-rc（W6 收口，`2a80d3d`），不含 W7 波 1 分支内容；如 lead 在 W7 合流后重打正式包，需要重新生成 zip 并回填字节数/sha256/指纹。
2. **标题页版本显示**：线上与离线包页脚仍显示 `v0.4.0`（构建包内版本为 1.0.0-rc.1）；`OFFLINE.md` 已写明已知问题与指纹核对方式，正式发布前由 lead 决定修复或重拍。
3. **裁剪回退格式**：为控制 ≤60MB，剑狱/后山有同名 WebP 的 PNG/JPG 回退图只保留 WebP；Chrome/Edge 实测通过（`/dungeon.html` 84 请求 0 失败），Safari/Firefox 未验证。若要求保留回退图，需要提高包体上限或进一步压缩。
4. **离线启动依赖**：`start.py` 需要 Python 3；Windows 可用 `start.bat`，无 Python 时用任意静态服务器。不要求玩家安装 Node/npm/Python。
5. **已知 404**：`assets/intro-a-poster-WOjvnT3s.jpg` 与 `abyss.html` 在线上走 SPA 回退返回 `index.html`，离线静态服务器返回 404；不影响主流程。
6. **14 分钟/30 分钟版本**：本次主推 15 分钟场；`P-21-v2/` 的 30/60 分钟版保留历史参考，未改其内容。
7. **待 lead/用户拍板**：有效样本口径（15 分钟场建议自由玩 ≥5 分钟）、年龄门槛、报酬、录屏保存期、主持分工、返修 owner、Steam AI 披露回执与 88 条 BLOCKED 收口。

---

## 7. 可执行发布步骤

### 7.1 主持人执行（单场 15 分钟）

1. 解压 `lingxu-1.0-rc-playable.zip`，运行 `python3 start.py`（或 `start.bat`），确认 `http://127.0.0.1:4173/` 可打开；核对 zip sha256 与 `deliver/W7-F5/manifest.json` 一致。
2. 线上版打开 `https://xiuxian1-a10.pages.dev/`，确认入口为 `assets/index-zR0I_6LY.js`；任一版本打不开先停，联系 lead。
3. 打印 `P-21-v3/05-consent-and-privacy-15min.md`、`02-observe-sheet.md`、`03-feedback-form.md`；主持人自用 `01-host-script-15min.md`。
4. 按 0:00–15:00 时间轴执行；`T0` 从玩家第一次点击算；自由玩 9 分钟；默认不提示，90 秒才给 `H1`，再 90 秒给 `H2`，最多两次。
5. 11:00–13:30 逐字问 5 问并记录再玩意愿、推荐意愿、NPS；13:30–14:30 收反馈表；14:30–15:00 核对字段、停录屏、清无痕窗口。
6. 会后 24 小时内按 `P01`–`P05` 归档原始材料到主持人本机 `W7-playtest/raw/`；做匿名检查；未满 5 份不填汇总表。

### 7.2 回收与解除 BLOCKED

1. 5 份原始记录收齐后，按 `P-21-v3/04-recovery-template.md` 誊抄到 `04-summary-template.csv` 与一页结论。
2. 只写“本场 5 人中 N 人……”，不外推；有效/无效场次分开写；缺失写“缺失（原因）”。
3. 满足解除条件后把状态从 `BLOCKED` 改为“已回收”；未满足前保持 `0/5` + `BLOCKED`。
4. 只把去标识汇总交给 lead；原始录屏/同意书不进仓库、不上传公共网盘。

### 7.3 lead 合入后

1. 合并 `deliver/W7-F5`；如用 W7 合流后构建重打试玩包，运行 `make_playable.py --site <新静态站>`，更新 `deliver/W7-F5/manifest.json`、`SHA256SUMS.txt`、`docs/review/w7/F5/evidence.md` 与 P-21 指纹。
2. 跑 `python3 deliver/W7-F5/verify_f5.py --write-evidence`，确认 PASS。
3. 正式上架前按 `docs/packaging/P-21-playtest-kit.md` §1 与 `src/legal-config.js` 核对 AI 披露、88 条 BLOCKED、0/5 状态；Steam AI 披露回执由用户/lead 提交后回填。
4. 不把本报告的试玩包当作最终发行包；正式发行包由 lead 在完整工作区重打并重建 L-02 台账。

---

## 8. 是否影响既有门禁

- 未改 `src/**`、`index.html`、`scenes.html`、`sw.js`、`vite.config.js`、`package.json`、`public/**`、`scripts/**`；未改路由与存档 key；未改 L-02 台账。
- 只新增/更新 `docs/packaging/P-21*`、`deliver/W7-F5/`、`docs/review/w7/F5/`、本报告；门禁与测试脚本零影响。
- 未运行 `build-*` / `vite` / `release-check` / `publish.sh`；未部署；未 push `integration` / `main`；未 force。

---

## 9. 推送回执

- 交付分支：`deliver/W7-F5`（基于 `lingxu/integration@d769fbb`）
- 功能提交：`de949577058c0bbf87a3feee722f07ca86fe7ddb`（`feat(W7-F5): 1.0-rc 试玩包 + 15 分钟主持脚本 / 观察表 / 回收模板`）
- 远端核对：`git ls-remote origin refs/heads/deliver/W7-F5` → `de949577058c0bbf87a3feee722f07ca86fe7ddb`（首次推送一致；本报告回执提交随后快进推送）
- 未 push `integration` / `main`；未 force；凭据只经临时 `GIT_ASKPASS`（Username/Password 仅进程环境变量），未写入 remote URL、`.git/config`、报告或日志。
