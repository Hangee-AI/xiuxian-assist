# REPORT_W6-18 · 发布脚本与发布树合规收口（修 W6-17 终审 P0-2 / P0-3）

- **碰热文件：是**（`scripts/publish.sh`、`scripts/release-check.mjs`；`TASKS_MULTI_AGENT.md` 列为热文件）
- 日期：2026-12-18（Asia/Shanghai）
- 基线：`lingxu/integration` @ `61a9c1f`
- 分支：`deliver/W6-18`
- 依据：`docs/handoff/REPORT_W6-17.md`（§3.2 P0-2、§3.3 P0-3、§6.2 关闭条件）
- 边界：未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`、`main`；未重发线上；未运行 `publish.sh`；未提交 `node_modules/`、`dist/`、`release/`；未改 token/keystore。

---

## 1. 结论摘要

| 项 | 状态 | 说明 |
|---|---|---|
| P0-3 `publish.sh` 第 5 步白名单补 `endings` | **已修** | `scripts/publish.sh:227` 白名单加入 `endings`；第 3 步 dist-share 循环本就含 `endings`，已补断言 |
| P0-3 `pack.mjs` 同类遗漏 | **已修** | `scripts/pack.mjs:81` copyDir 目录补 `endings` |
| P0-3 `release-check.mjs` 同类遗漏 + 构建断言 | **已加** | `scripts/release-check.mjs:131-170`：校验 `dist/assets/endings` 恰好 8 个结局 CG、`publish.sh` 第 3/5 步白名单含 `endings`、`pack.mjs` 含 `endings`；`dist-share` 存在时校验覆盖 |
| P0-3 `publish.sh` 运行时构建断言 | **已加** | `scripts/publish.sh:254-270`：`dist/assets/endings/*` 必须全部进 `$PORT/assets/endings/`，必须为 8 个，否则 exit 1 |
| P0-2 `publish.sh` 排除 11 个未授权音频 | **已修** | `scripts/publish.sh:17` 定义清单；第 3 步跳过并清理 `dist-share`（`:94-100`、`:112`）；第 5 步从远端基底 `$PORT` 显式删除（`:231`）；发布树若仍残留直接 exit 1 并列出路径（`:247-253`）。`intro-amb.mp3` 保留 |
| P0-2 前置检查 | **已加** | `release-day-check` 新增阻断项 `RIGHTS-01`（`scripts/release-day-check.mjs:560-598`，支持 `--publish-tree`，默认 `../.publish-tree`，同时扫描 `dist-share`）；`verify-rights-ledger` 新增 `forbidden_publish_audio`（`scripts/verify-rights-ledger.mjs:311-330`，`--publish-tree` 或默认 `../.publish-tree`），命中即 `pass:false` 并列出路径 |
| 未授权音频清单（11 个） | 已固化 | `assets/voice/bgm/bgm-1..6.mp3`、`assets/voice/bgm/battle.mp3`、`assets/voice/bgm/ending.mp3`、`assets/music/tiyuan-01.mp3`、`assets/voice/intro-a-full.mp3`、`assets/voice/intro-b-full.mp3` |
| 线上/发布树实际效果 | **待 lead 重建** | 本卡不改发布树、不重发；lead 按 §5 三步执行后生效 |

---

## 2. 改动文件

| 文件 | 改动 |
|---|---|
| `scripts/publish.sh` | P0-3：第 5 步白名单补 `endings`；运行时断言 dist 的 8 张结局 CG 全部拷贝。P0-2：定义 11 个禁止音频清单，第 3 步不进 `dist-share` 并清理旧残留，第 5 步从 `$PORT` 显式删除，提交前残留检查 exit 1 并列出路径；`intro-amb.mp3` 不在清单内 |
| `scripts/pack.mjs` | P0-3：本地预览包 `copyDir` 目录清单补 `endings` |
| `scripts/release-check.mjs` | P0-3：新增 4 条断言（dist endings 8 文件、publish.sh 第 3 步/第 5 步白名单含 endings、pack.mjs 含 endings；dist-share 存在时额外校验覆盖） |
| `scripts/release-day-check.mjs` | P0-2：新增 `RIGHTS-01` 阻断检查（发布树/`dist-share` 若含 11 个禁止音频则 FAIL 并列出路径）；新增 `--publish-tree` 参数 |
| `scripts/verify-rights-ledger.mjs` | P0-2：新增 `forbidden_publish_audio` 硬检查（`--publish-tree` 或默认 `../.publish-tree`），命中即 `pass:false`，stderr + JSON 列出路径；`publishAudit.ok` 同步纳入 |

未改：`src/`、`index.html`、`scenes.html`、`vite.config.js`、`main`、`public/`、线上发布树。

---

## 3. 复跑结果（本机实跑）

环境：Linux / Node v22.23.4 / npm 10.9.9；`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` exit 0（423 packages）。

| 命令 | 结果 | 证据摘要 |
|---|---|---|
| 全量 `node --check`（`git ls-files '*.js' '*.mjs' '*.cjs'`） | **exit 0** | `checked=751 fail=0` |
| `bash -n scripts/publish.sh` | **exit 0** | 语法通过 |
| `node scripts/validate-content.mjs` | **exit 0** | `ERROR 0 · WARN 2` |
| `npm run build:all` | **exit 0** | `dist` 151 文件 / 34,409,683 B；`dist/assets/endings` **8 文件**齐全（`ending-{ascend,passing,fall,retire}-v1{,-portrait}.jpg`） |
| `npm run release:check` | **exit 0** | **37 PASS / 0 FAIL「全部通过」**；含新增 4 条 endings/pack 断言全 PASS |
| `node scripts/verify-rights-ledger.mjs` | **exit 0** | `pass:true`，130/130，一致率 100.00%；`forbidden_publish_audio.found=[]`（本机无发布树） |
| `node scripts/verify-rights-ledger.mjs --strict` | **exit 1（预期）** | 见 §4 解释 |
| 前置检查失败语义演练（临时发布树） | **符合预期** | `release-day-check --phase pre-1h --skip-tests --no-online --publish-tree /tmp/w618-pt-bad` → `RIGHTS-01 FAIL`，列出 `bgm-1.mp3 / bgm-6.mp3 / tiyuan-01.mp3 / intro-a-full.mp3`，exit 1；同目录仅放 `intro-amb.mp3` 时 `RIGHTS-01 PASS`。`verify-rights-ledger --strict --publish-tree /tmp/w618-pt-bad` → `forbidden_publish_audio.ok=false`，stderr 与 JSON 均列出 4 路径，exit 1 |

说明：`build:all` 在仓库根生成的未跟踪产物（`abyss.js`、`petal2d.js`、`secret-realm.bundle.js`、`shijing.js`、`walk.js`、`yujian.js`）已在验证后清理，未纳入提交。

---

## 4. `verify-rights-ledger --strict` 预期失败解释

本机干净 clone 下 `--strict` **exit 1** 属于**预期**，原因不是本卡脚本回归，而是台账仍记录旧发布树 `efbdd46` 的现状，尚未重建：

1. `docs/packaging/L-02-rights-ledger.json` 的 `w6_15.audio_publish_tree` 仍列 11 个 P0 音频路径，因此 `w6_15.p0_audio_files_in_publish_tree` 非空、`compliance_pass=false`；同时 `G-04`（Steam AI 披露回执）、`G-06`（BGM 授权/替换）、`G-08`（法务/lead 签收）仍为 `BLOCKED`。
2. 本卡未改发布树、未改 L-02 台账（台账必须反映实际发布树，不能在重建前伪标 REMOVED）。待 lead 重建发布后，按 §5 第 3 步重生成发布树台账并复跑；届时 `forbidden_publish_audio` 应为空、11 个 P0 音频应从发布树消失，`G-06` 可随台账更新闭环；`G-04`/`G-08` 仍需用户/lead 回执与签收。
3. 新增的硬前置检查已在临时发布树演练中验证：只要实际发布树（或 `--publish-tree`）仍含 11 个禁止音频，`verify-rights-ledger` 会 `pass:false` 并直接列出命中路径（`release-day-check` 的 `RIGHTS-01` 同口径 FAIL）。

---

## 5. Lead 重建发布的三步操作与验收命令

> 前置：lead 在完整工作区操作；本卡未推 `main`、未重发线上。

### 第 1 步：合入并本地构建/门禁

```bash
git switch lingxu/integration
git merge deliver/W6-18   # 或按 lead 流程合入
npm ci                    # 如未安装依赖
npm run build:all
npm run release:check     # 期望 exit 0，37 PASS / 0 FAIL
ls dist/assets/endings | wc -l   # 期望 8
```

### 第 2 步：重建发布（脚本自动排除未授权音频并补 endings）

```bash
# 先确认发布树/工作区没有禁止音频残留（有则先按提示处理）
node scripts/release-day-check.mjs --phase pre-1h --skip-tests --no-online \
  --publish-tree ../.publish-tree

bash scripts/publish.sh "release: W6-18 发布树补 endings、移除未授权音频"
```

`publish.sh` 会：① 在 `dist-share` 跳过并清理 11 个禁止音频；② 第 5 步白名单拷贝 `endings`（8 张）；③ 从远端基底 `$PORT` 显式删除 11 个禁止音频（保留 `intro-amb.mp3`）；④ 提交前若 `$PORT` 仍含禁止音频或 `dist/assets/endings/*` 未完整拷贝（8 个）则直接 exit 1 并列出路径。

### 第 3 步：重建后验收（线上 + 台账）

```bash
# 1) 结局 CG：8 张均应为 200 image/jpeg（非 SPA text/html）
for f in ending-ascend-v1.jpg ending-ascend-v1-portrait.jpg \
         ending-passing-v1.jpg ending-passing-v1-portrait.jpg \
         ending-fall-v1.jpg ending-fall-v1-portrait.jpg \
         ending-retire-v1.jpg ending-retire-v1-portrait.jpg; do
  curl -sS -o /dev/null -w "assets/endings/$f %{http_code} %{content_type} %{size_download}\n" \
    "https://xiuxian1-a10.pages.dev/assets/endings/$f"
done
# 期望：每行 200 image/jpeg，size_download > 100000

# 2) 未授权音频：8 BGM + tiyuan-01 + intro-a/b-full 均应为 404（不得再是 200 audio/mpeg）
for f in assets/voice/bgm/bgm-1.mp3 assets/voice/bgm/bgm-2.mp3 assets/voice/bgm/bgm-3.mp3 \
         assets/voice/bgm/bgm-4.mp3 assets/voice/bgm/bgm-5.mp3 assets/voice/bgm/bgm-6.mp3 \
         assets/voice/bgm/battle.mp3 assets/voice/bgm/ending.mp3 assets/music/tiyuan-01.mp3 \
         assets/voice/intro-a-full.mp3 assets/voice/intro-b-full.mp3; do
  curl -sS -o /dev/null -w "$f %{http_code} %{content_type} %{size_download}\n" \
    "https://xiuxian1-a10.pages.dev/$f"
done
# 期望：404；若 Cloudflare Pages 仍按 SPA 回退返回 200 text/html，
# 则至少必须满足「不是 200 audio/mpeg 且不是原字节数」，并记录实际状态。

# 3) 保留项仍在线（项目合成 intro-amb + 许可全文）
curl -sS -o /dev/null -w "assets/voice/intro-amb.mp3 %{http_code} %{content_type}\n" \
  "https://xiuxian1-a10.pages.dev/assets/voice/intro-amb.mp3"      # 期望 200 audio/mpeg
curl -sS -o /dev/null -w "THIRD_PARTY_LICENSES.txt %{http_code} %{content_type}\n" \
  "https://xiuxian1-a10.pages.dev/THIRD_PARTY_LICENSES.txt"        # 期望 200 且非 SPA HTML

# 4) 重生成发布树台账并复跑门禁
node scripts/build-publish-tree-ledger.mjs --tree ../.publish-tree
node scripts/verify-rights-ledger.mjs --strict --publish-tree ../.publish-tree
node scripts/release-day-check.mjs --phase pre-1h --skip-tests --no-online \
  --publish-tree ../.publish-tree
```

验收通过口径：8 张 endings 均 `200 image/jpeg`；11 个未授权音频不再返回 `audio/mpeg`（理想为 404）；`intro-amb.mp3` 仍 200；`THIRD_PARTY_LICENSES.txt` 为真实文本；发布树台账无 `assets/endings/*` 缺失且无禁止音频命中。`verify-rights-ledger --strict` 是否整体 exit 0 仍取决于 `G-04`/`G-08` 外部回执与签收是否闭环。

---

## 6. 待 lead 定 / 未做

- **待 lead 定**：Cloudflare Pages 对已移除路径当前表现为 SPA 回退 `200 text/html`（基线实测缺文件如此）；验收脚本已同时兼容「404」与「非 `audio/mpeg`」口径，是否要额外加 404 处理由 lead 决定。
- **待 lead 执行**：合入并重建发布、重生成 `docs/packaging/L-02-publish-tree-ledger.json` 与发布树快照；`G-04`（Steam AI 披露回执）、`G-08`（法务/lead 签收）仍需用户/lead 提供。
- **未做**：未修改 `L-02-rights-ledger.json` / `L-02-publish-tree-ledger.json`（避免台账与当前发布树不一致）；未运行 `publish.sh`；未改 `src/`、`main`、线上发布树。
