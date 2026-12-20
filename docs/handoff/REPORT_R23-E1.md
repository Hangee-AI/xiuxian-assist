# REPORT R23-E1 · 真人试玩包（5 人）

> 2026-12-20 · R-23 第 1 批 E1 · 交付分支 `deliver/R23-E1`
> 基线：`origin/deliver/W8-INT2` @ `fb2852fbedc8c7a0f6f6525c2be71b679984fa83`（rc.3 候选树）
> 口径：`DISPATCH_R23_LAUNCH_GRADE.md` §1（发售级定义）与 §5（红线）；该文件在 `origin/main`，`fb2852f` 基线树内不含，开工时从 `origin/main` 读取。
> 状态：**真人 0/5，待用户组织**；材料全部就绪，未编造任何真人数据。

---

## 给用户的三行话（请转给 lead）

1. **交了**：可玩 zip（`docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip`，84,741,184 B，sha256 `baa5d05c…3485`）＋ `docs/review/r23/E1/` 下主持脚本 / 问卷 / 记录表 CSV / 隐私同意 / 汇总模板（md + 本地 HTML + 脚本）/ 机器自测证据；报告本文件。
2. **自测**：从解压后的 zip 在断网 Chrome 157、1440×900、`file://` 下实跑：标题 → 新开一世 → 山门全景（真实点选）→ 身份 → 首卡 `o_pick`（点「新开一世」后 10.86s）→ 77 张卡 → 第 84 年大限结算；**0 外网请求、0 失败请求、0 console error、0 page error**；`unzip -t` 无错误。
3. **待 lead 定**：① rc.3 正式包发布后用正式包替换本候选包并回填指纹；② 3D 附带入口（shijing/yujian）真机 GPU 复测与剑狱 file:// manifest 限制由 lead 在正式包/桌面壳口径里定；③ 录屏保存期、激励、问题单归口等见 §7。

---

## 1. 交付物（均在 `docs/review/r23/E1/`）

| 文件 | 说明 |
|---|---|
| `lingxu-rc3-candidate-fb2852f-playtest.zip` | **可玩试玩包**（610 文件，解压后双击 `index.html`；包内 `启动说明.txt` 顶部写明「基于 rc.3 候选树 fb2852f 构建，lead 发布后用正式包替换」） |
| `01-主持脚本.md` | 一页主持脚本：约 40 分钟时间轴、逐字开场白、闭嘴/90 秒提示规则（最多 H1/H2）、「无帮助完成」定义、「主动想再玩」「记得的瞬间」记法、收尾核对 |
| `02-问卷.md` | 可打印问卷：开玩前第一眼 5 项（想点开 / 像完成品 / 说出一句印象 / 新旧二选一 / 可读性）+ 玩后 7 项（无帮助完成首局 / 想再来一局 / 换流派 / 说出两种流派 / 记得的瞬间 / 好玩 1–10 / 像完整游戏），全部可直接勾选 |
| `03-记录表.csv` | UTF-8 BOM CSV，一人一行，5 行 `P01`–`P05` 仅编号 + `状态=待填`；字段对齐问卷 + 主持记录（首卡秒数/卡点/主动想再玩/推荐/购买） |
| `04-隐私与知情同意.md` | 隐私口径 + 知情同意书；录屏/截图/录音另签；明确不联网、不上传任何服务器；原始材料只留主持人本机 |
| `05-汇总模板.md` | 5 人填完后直接出 **1.1 玩家面总判定 / 1.2 分项判定表** 的模板与口径（对齐 §1 / E1） |
| `05-汇总模板.html` | 本地离线汇总工具：选择 `03-记录表.csv` 即出 1.1 / 1.2 表；无外链、不上传；空表输出 `BLOCKED（0/5 待用户组织）` |
| `汇总脚本.py` | 命令行汇总：`python3 汇总脚本.py 03-记录表.csv`；空表输出 BLOCKED，不计算不编造 |
| `SELFTEST.md` + `selftest/` | 机器自测记录、原始 JSON、4 张实机截图（标题/山门全景/首卡/大限结算） |
| `tools/make_playable.py`、`tools/build_iife.mjs`、`tools/selftest.py` | 可复现的打包脚本与离线自测脚本 |
| `manifest.json`、`SHA256SUMS.txt`、`README.md` | 指纹与材料索引 |

### zip 指纹与校验（实际输出）

```text
$ stat -c '%s' docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip
84741184

$ sha256sum docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip
baa5d05c8feeb1dd5b51a68ab7a2d92e4598fee8bc6eb4761ae8f9f717534f85  docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip

$ unzip -t docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip | tail -2
    testing: lingxu-rc3-candidate-fb2852f/启动说明.txt   OK
No errors detected in compressed data of docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip.

$ unzip -Z1 ... | wc -l
610
```

- 绝对路径（本任务工作区）：`/workspace/repo/docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip`
- 包名/说明均标「rc3-candidate-fb2852f」「基于 rc.3 候选树 fb2852f 构建；rc.3 正式包尚未由 lead 发布，lead 发布后用正式包替换」，不冒充已发布版本。

---

## 2. 怎么构建的（从 fb2852f 树，不改源文件）

1. 在基线 `fb2852f` 上：`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` → `npm run build:all`（exit 0；`dist/` 产物齐全）。
2. `python3 docs/review/r23/E1/tools/make_playable.py`：
   - 按 `scripts/publish.sh` 的发布资源白名单从 `dist/` 组包（`index/panorama/scenes/shijing/yujian/petal2d/dungeon` + `npc/beasts/pano/scenes/cg/art/video/voice/fonts/hero/endings/dungeon` 等）；
   - 剔除 R-21 已下线的 W7 `*.ogg`（含 `theme-title/bgm-*-01.ogg` 与 `sfx-*.ogg`）与 `dungeon/cg/_old`、`*.mp4`、`music/tiyuan-01.mp3`（按发布口径）；
   - **file:// 适配（仅 stage）**：入口用 esbuild 打为经典 IIFE（`assets/app.js`、`scenes.js`、`pano.js`、`petal2d.js`、`shijing.js`、`yujian.js`），HTML 去掉 `type="module"` / `crossorigin`；注入小 shim 让本地 `fetch` 快速失败（可选探测/音效回退无控制台噪音）、屏蔽 `crossOrigin` 属性，山门全景 `gate-sphere.jpg` 内联 data URL 以通过 WebGL 的 file:// 限制；标题页在 file:// 下不注册 SW、不显示假的离线提示；
   - **体积**：63 张 `npc`/`beasts` PNG 转 WebP（q84，改写入包 JS 引用 636 处）；`dungeon` 中同名 WebP 已存在的 PNG/JPG 去重 175 个（对齐 W7-F5 的 WebP-only 口径）。最终 zip 84.7 MB（< GitHub 单文件 100 MB 限制）。
3. 未改：`src/**`、`index.html`、`scenes.html`、`vite.config.js`、`package.json`、版本号、热文件；未跑 `publish.sh`、未 force、未推 `main` / `lingxu/integration`。

> 说明：`npm run build:all` 会在根目录生成若干构建文件（`abyss.js` 等，基线未跟踪），打包完成后已清理，未提交；`dist/`、`node_modules/` 为 gitignore，未提交。

---

## 3. 自测实际结果（从解压后的 zip，断网，`file://`）

环境：Chrome 157 headless（`/opt/google/chrome/chrome`）、1440×900、`context.set_offline(True)`、协议 `file://`、脚本 `tools/selftest.py`。原始结果：`docs/review/r23/E1/selftest/selftest-result.json`。

| 步骤 | 结果 |
|---|---|
| 标题页 | PASS：标题「灵墟 · 仙途」，版本 `v1.0.0 · 存档只留本机`，`新开一世` 可见；MaShanZheng / Lingxu Serif 字体 loaded |
| 新开一世 → 山门全景 | PASS：`panorama.html?first=1`；跳过开场后 3D 山门全景渲染，9 个热点（含「山门 · 叩门入宗」） |
| 点山门热点 → 身份 → 首卡 | PASS：真实鼠标点击热点进入 `scenes.html?first=1`，身份层 → 第一张卡 `o_pick`「你从哪儿来」；点「新开一世」后 **10.86s**（标题加载起 12.79s） |
| 玩一局到结算 | PASS：逐卡选择 + N 静修；共处理 **77 张事件卡**，第 **84 年**「大限」结算（寿尽·坐化），结算页标题/文案/人物/命格/心魔三问/命簿摘要正常 |
| 网络 | PASS：55 个请求全部 `file://`；`externalRequests=[]`、`nonFileRequests=[]`、`failedLocal=[]` |
| 错误 | PASS：`consoleErrors=[]`、`pageErrors=[]`（0/0） |

截图证据：`selftest/01-title-1440x900.png`、`02-panorama-1440x900.png`、`03-first-card-1440x900.png`、`04-ending-1440x900.png`。

附带入口冒烟：`petal2d.html` PASS（0 外网/0 error）；`dungeon.html` 标题页可显示但本地 `manifest.json` fetch 被 file:// CORS 拦截（2 console error，0 外网）；`shijing.html` / `yujian.html` 在无头 SwiftShader 下 3D 初始化超时未整页验证。以上均不属 E1 40 分钟核心路径（标题 → 开场 → 首卡 → 一局 → 结算）。

**真人数据：0/5 待用户组织**；记录表与汇总模板保持空白/BLOCKED，自测结果未填入任何真人字段。

---

## 4. 判定线（照 §1 / E1 写进材料）

- 样本：5 人，**≥3 人未看过旧版**；有效样本 = 5 才出总判定。
- 总判定（1.1）：**正向 ≥4/5**（好玩 ≥7 且 像完整/基本像 且 想再来一局）× **愿意推荐/购买 ≥3/5** × 未看过旧版 ≥3/5 → 全满足才「通过」；否则「不通过 / 待补样本 / BLOCKED」。当前 **BLOCKED（0/5 待用户组织）**。
- 分项（1.2）：第一眼 5 项、首卡 ≤20s（中位）、无帮助完成首局、想再来一局、换流派、说出两种流派、记得的瞬间、好玩 1–10、像完整游戏、主动想再玩（仅记录）。
- 汇总模板/脚本/HTML 在空 CSV 下只输出 BLOCKED，不计算、不编造；已在临时合成 CSV 上仅验证算法（临时文件已删除，不留仓库）。

---

## 5. 红线自检

- 不改既有内容数值口径；不新增教程型系统；不删旧文件；每条结论带证据（截图/JSON/命令输出）；未看到截图/录屏不写完成 —— 本报告只写实跑结果。
- 未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`、`package.json`、版本号；未跑 `publish.sh`、未 force、未推 `main` / `lingxu/integration`。
- token 只在进程环境变量 + 临时 `GIT_ASKPASS` 脚本中使用，先 `unset credential.helper`；临时脚本已删除；token 未进入 commit message / remote URL / 报告 / 日志 / 任何提交文件。
- 未提交 `node_modules/`、`dist/`、`release/`；zip 内不含 token/keystore/源码。

---

## 6. 改动文件清单

新增（均在 `docs/review/r23/E1/`）：
- `lingxu-rc3-candidate-fb2852f-playtest.zip`
- `01-主持脚本.md`、`02-问卷.md`、`03-记录表.csv`、`04-隐私与知情同意.md`
- `05-汇总模板.md`、`05-汇总模板.html`、`汇总脚本.py`
- `README.md`、`SELFTEST.md`、`manifest.json`、`SHA256SUMS.txt`
- `selftest/`（4 张 png + `selftest-result.json`）
- `tools/make_playable.py`、`tools/build_iife.mjs`、`tools/selftest.py`
新增：`docs/handoff/REPORT_R23-E1.md`（本文件）

未改任何既有源码/配置/文档。

---

## 7. 待 lead 定 / 已知限制

1. **正式包替换**：本包是 rc.3 候选树 `fb2852f` 构建的试玩候选包；lead 发布 rc.3 正式包后，用正式包重打并回填 zip 名/字节数/sha256（`make_playable.py` 可直接复用；版本说明文案需按正式包调整）。
2. **3D 附带入口**：`shijing.html` / `yujian.html` 在无头 SwiftShader 下超时未整页验收；`dungeon.html` 的 `manifest.json` 在 file:// 下被 CORS 拦截。核心 2D 主线已在 file:// 全绿。是否需要为附带 3D/剑狱提供「本地服务器启动器」或等桌面壳正式包，**待 lead 定**；当前 README 已如实标注。
3. **录屏/截图/录音保存期与撤回执行**：材料里写「只留主持人本机、不进仓库、不上传」，具体保存天数/销毁负责人**待 lead/用户定**。
4. **5 人组织、激励与场次**：用户负责；材料按 40 分钟/人设计，若改 30 分钟或 60 分钟需同步调整主持脚本时间轴。
5. **汇总口径阈值**：1.2 分项里 1.2 的逐项通过线（如「换流派 ≥3/5」「好玩均分 ≥7」「首卡中位 ≤20s」）在模板中已写明为建议线，若 lead 有更细口径可改 `汇总脚本.py` / `05-汇总模板.html` / `05-汇总模板.md` 同一处。
6. **问题单归口**：真人回收后的问题进 W9，由 lead 定优先级与 owner。
7. **构建体积裁剪**：`npc`/`beasts` PNG→WebP q84 与 dungeon WebP-only 去重是为压进 100 MB 限制；如 lead 正式包无单文件限制，可按 `publish.sh` 原口径保留 PNG/JPG 回退。

---

## 8. 推送回执

- 交付分支：`deliver/R23-E1`（基于 `origin/deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83`）
- 功能提交：`c528449651968a5eca7bb14a5342629372869c0f`（`feat(R23-E1): rc.3 候选树试玩包 + 主持脚本/问卷/记录表/隐私/汇总 + 离线自测`）
- 远端核对：`git ls-remote origin refs/heads/deliver/R23-E1` → `c528449651968a5eca7bb14a5342629372869c0f`（一致；push 输出 `[new branch] deliver/R23-E1 -> deliver/R23-E1`）
- 未 push `main` / `lingxu/integration`；未 force；凭据只经临时 `GIT_ASKPASS`（进程环境变量），脚本用后删除，未写入 remote URL / 报告 / 日志。
