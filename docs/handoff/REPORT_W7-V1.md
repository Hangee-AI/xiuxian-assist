# REPORT W7-V1 · 版本标识统一到 1.0.0-rc.1 + 重拍 S01 对外截图

> 日期：2026-12-19 · 基线：`lingxu/integration @ b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`（开工时 `git ls-remote` 实测为 `b00c2f2`，与派单一致；完工推送时远端已因 INT25 并行合流推进到 `1933538` — 试合并 `origin/lingxu/integration` 无冲突，自动合并 README / release-check / src/main.js，本分支仍按派单基线交付，未改基线、未 push integration）
> 工作分支：`deliver/W7-V1` · 交付：`deliver/W7-V1/` · 证据：`docs/review/w7/V1/`
> 纪律：未改玩法/路由/存档 key；未动 F5 已交付 57MB 试玩包；未 push `integration`/`main`；未 force；未部署。

---

## 0. 结论

1. **v0.4.0 来源查清（非猜测）**：唯一显示源是 `package.json` 的 `version`，经 `src/legal-config.js` 读取为 `LEGAL_CONFIG.version`，再由标题页页脚 / 说明 / 设置渲染；线上 1.0-rc 的入口 JS 里直接内嵌字面量 `"0.4.0"`，证明该构建使用的输入 `package.json` 仍是 `0.4.0`（源 `main` 的 bump 提交 `84c2915` 未反映到已构建/已发布的 1.0-rc 静态产物中）。`app-version.json` 的整数 `10` 是 Android 旧包序号，不是页脚版本的来源；不存在硬编码或构建时环境变量注入。
2. **版本统一到 `1.0.0-rc.1`**：`package.json` 已从 `0.4.0` 升到 `1.0.0-rc.1`；README、说明页、标题页设置页、页脚、随包许可文本、`app-version.json`（新增 `webVersion`，保留 Android 整数 `10`）口径一致；本地构建产物（`dist/assets/index-jr-ZK16H.js`、`dist/scenes.js`）实测内嵌 `1.0.0-rc.1`。
3. **补齐版本一致性断言**：`scripts/release-check.mjs` 新增 8 条版本断言（package.json = `1.0.0-rc.1`、legal-config 读取 pkg.version、许可文本一致、app-version Web 口径一致、入口与 scenes.js 内嵌当前版本且无 `0.4.0` 残留）；`release:check` 由 38 PASS 增至 **46 PASS / 0 FAIL**。
4. **S01 重拍完成**：以本地 `1.0.0-rc.1` 构建实拍空存档标题页 `1920×1080` 与 `390×844`（页脚实测 `v1.0.0-rc.1 · 存档只留本机`，说明/设置均含 `v1.0.0-rc.1`，console error 0，无横向滚动）；旧 `p20-s01-title-v0.4.0-*` 两张已删除，新文件已写入 `docs/packaging/store-assets/screenshots/`，并更新 `capture-manifest.json` / `SCREENSHOTS.md` / `P-27` / `SCREENSHOT-REPLACEMENTS.md`。
5. **门禁全过**：`node --check`（151 个 `src/*.js` + 2 脚本）exit 0；`validate-content` **ERROR 0 · WARN 2**；`test-title-page` **31 PASS / 0 FAIL**；`test-first-hour` **88 PASS / 0 FAIL / 1 WARN**；`check-chain` OK；`build:all` exit 0；`release:check` **46 PASS / 0 FAIL**；额外 `check-store-assets` **34 OK / 0 FAIL**。
6. **F5 57MB 包未动**：`deliver/W7-F5/lingxu-1.0-rc-playable.zip`（57,156,216 B，sha256 `96afb3ea…`）仍镜像旧构建，需 lead 用本卡新构建重打（见 §5 清单）。

---

## 1. v0.4.0 来源证据链

### 1.1 源码链路（唯一真源）

| 环节 | 文件 / 行 | 事实 |
|---|---|---|
| 真源 | `package.json:4`（基线） | `"version": "0.4.0"` |
| 读取 | `src/legal-config.js:13,18` | `import pkg from '../package.json'`；`version: \`v${pkg.version}\`` |
| 标题页页脚 | `index.html:480` + `src/main.js:1152`（改后 1153） | `versionEl.textContent = \`${LEGAL_CONFIG.version} · 存档只留本机\`` |
| 说明面板 | `src/main.js:699` | `网页版 ${LEGAL_CONFIG.version} · 制作：…` |
| 标题页设置面板 | `src/main.js:411`（W7-V1 新增版本行） | `网页版 ${LEGAL_CONFIG.version} · 制作：…` |
| 主游戏命簿/设置 | `src/scenes.js:10670` | `网页版 ${LEGAL_CONFIG.version} · 制作：…` |

结论：**`LEGAL_CONFIG.version` 没有独立配置值，也没有硬编码**；它直接取 `package.json.version`。`app-version.json` 的 `version: 10` 是 Android 旧包整型序号（R-18-04），与 Web 语义版本无关；`scripts/publish-app-bundle.mjs` 只维护该整数，不参与前端页脚渲染。

### 1.2 线上 1.0-rc 产物为何仍显示 v0.4.0

直接抓取线上（2026-12-19 03:38 实测）：

```text
GET https://xiuxian1-a10.pages.dev/
入口 JS：assets/index-zR0I_6LY.js
下载后 sha256：b3036cf78c2bd87a80a1cfefe36e89ef68ebaa591dd928782074ef645c30e90a
入口 JS 内嵌字面量（唯一版本字面量）：
  const Qt="0.4.0",Wt={version:Qt},D="TODO(用户填写)",N=Object.freeze({version:`v${Wt.version}`,...})
版本字面量统计：1 × "0.4.0"；0 × "1.0.0-rc.1"
发布树 2a80d3d 的 THIRD_PARTY_LICENSES.txt 第 3 行：版本：0.4.0（2026-12-18）
发布树 2a80d3d 根目录无 package.json（HTTP 404）
```

上游 `origin/main` 对照：

```text
origin/main:package.json -> "version": "1.0.0-rc.1"
84c2915 2026-12-18 17:13:43 +0800 chore(release): 版本 1.0.0-rc.1（1.0-rc 候选上线）  [只改 package.json 1 行]
7d3f583 2026-12-18 17:12:46 +0800 chore(release): 1.0-rc — 合入 LX-19..22（W6 收口…）
7d3f583:package.json -> "version": "0.4.0"
```

证据链结论：**线上 1.0-rc 静态产物在构建时读到的 `package.json` 仍是 `0.4.0`**——入口 JS 把该版本号内联成 `const …="0.4.0"` 后经 `LEGAL_CONFIG.version` 拼成 `v0.4.0`；`main` 的 `84c2915` 虽然把源码 `package.json` 改成 `1.0.0-rc.1`，但没有反映到已构建/已发布的 1.0-rc 产物（发布树 `2a80d3d` 同时保留 `0.4.0` 的许可文本）。F5 离线包镜像同一份线上 1.0-rc 静态构建，因此页脚也显示 `v0.4.0`（`REPORT_W7-F5.md §6.2` 已记录“构建包内版本 1.0.0-rc.1、页脚仍显示 v0.4.0”）；F2 截图同样拍到该页脚（`REPORT_W7-F2.md §5.1`）。

> 未发现：`LEGAL_CONFIG.version` 硬编码、其他 `v0.4.0` 源码硬编码、构建脚本环境变量注入、`app-version.json` 参与页脚渲染。基线集成分支 `package.json` 本身也仍是 `0.4.0`，所以从集成分支构建同样会显示 `v0.4.0`。

原始证据：`docs/review/w7/V1/evidence/01-version-source-before.txt`、`02-upstream-live-evidence.txt`。

---

## 2. 改动文件与位置

| 文件 | 位置 / 改动 |
|---|---|
| `package.json` | L4 `"version": "0.4.0"` → `"1.0.0-rc.1"`（唯一真源） |
| `package-lock.json` | L3 / L9 root `0.2.1` → `1.0.0-rc.1`（与 package.json 对齐；依赖包版本未动） |
| `src/main.js` | L411 设置面板新增「版本」行（读取 `LEGAL_CONFIG.version`）；说明/页脚原逻辑不变 |
| `README.md` | L8 新增「当前版本：1.0.0-rc.1（标题页 / 说明 / 设置显示 `v1.0.0-rc.1`）」 |
| `app-version.json` | 保留 Android `version: 10` / `url` / `at`；新增 `"webVersion": "1.0.0-rc.1"`，`note` 注明与 Web 版本 1.0.0-rc.1 无关 |
| `THIRD_PARTY_LICENSES.txt` | L3 `版本：0.4.0（2026-12-18）` → `版本：1.0.0-rc.1（2026-12-19）` |
| `scripts/release-check.mjs` | L35–L59 新增 8 条版本一致性断言（见 §3） |
| `scripts/release-day-check.mjs` | L89/L121/L130 的 `标题 v0.4.x` 改为与 `package.json` 一致的通用/当前文案；原 `VERSION-01` 断言保留 |
| `docs/packaging/P-18-demo-and-changelog.md` | 当前版本 / 版本号口径 / 四处现状 / bump 清单 / 自检同步到 1.0.0-rc.1（CHANGELOG v0.4 历史保留） |
| `docs/packaging/store-assets/screenshots/` | 删除 `p20-s01-title-v0.4.0-1440x900.png`、`…-390x844.png`；新增 `p20-s01-title-v1.0.0-rc.1-1920x1080.png`、`…-390x844.png` |
| `docs/packaging/store-assets/capture-manifest.json` | S01 两条改为 `v1.0.0-rc.1` 新尺寸/路径/哈希/本地构建指纹；补 `legacy_version` / `version_scope` / `w7_v1` |
| `docs/packaging/store-assets/SCREENSHOTS.md` | 标题/说明/S01 行/逐图校验行/重拍说明改为 S01=1.0.0-rc.1、其余 26 张仍 v0.4.0 |
| `docs/packaging/store-assets/SCREENSHOT-REPLACEMENTS.md` | S01 两条与备注更新为 1.0.0-rc.1 替换记录 |
| `docs/packaging/P-27-store-page-design.md` | S01 链接改为新 1920×1080 / 390×844；状态注记与截图纪律同步 |
| `docs/packaging/store-assets/tools/check-store-assets.mjs` | 适配 S01 1920×1080 + `v1.0.0-rc.1`、其余 26 张 `v0.4.0` 的混合清单校验 |
| `docs/review/w7/V1/**`、`deliver/W7-V1/**` | 证据、报告与交付镜像 |

未改：`src/life.js`、路由、存档 key、玩法逻辑、`public/**`、`deliver/W7-F5/**`、`lingxu/integration`、`main`。

---

## 3. release-check 版本一致性断言（新增 8 条）

基线 `scripts/release-check.mjs` 原本没有版本断言（版本相关断言在 `scripts/release-day-check.mjs` 的 `VERSION-01`，已保留其为通用断言）。本卡在 `release-check` 补齐：

1. `package.json 版本 = 1.0.0-rc.1`
2. `legal-config 版本读取 package.json`（`from '../package.json'` + `version: \`v${pkg.version}\``）
3. `THIRD_PARTY_LICENSES 版本与 package.json 一致`
4. `app-version.json Web 口径与 package.json 一致`（`webVersion` 相等且 Android `version` 仍为整数）
5. `构建入口内嵌当前版本`（`dist/assets/index-*.js` 含 `"1.0.0-rc.1"`）
6. `构建入口无旧版本 0.4.0 残留`
7. `主游戏 scenes.js 内嵌当前版本`
8. `主游戏 scenes.js 无旧版本 0.4.0 残留`

结果：`release:check` **46 PASS / 0 FAIL · 全部通过**（证据 `docs/review/w7/V1/evidence/gates/release-check.log`）。

---

## 4. S01 截图重拍

- 来源：本卡本地构建 `dist/`（`package.json 1.0.0-rc.1`，入口 `assets/index-jr-ZK16H.js`），本地静态服务 `http://127.0.0.1:8765/index.html`。
- 状态：全新空存档（无 `lingxu.save.v1`），关闭提示，空存档标题页。
- 尺寸 / 文件 / 哈希：

| 文件 | 尺寸 | 字节 | SHA-256 |
|---|---|---|---|
| `docs/packaging/store-assets/screenshots/p20-s01-title-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1,286,902 | `279805d7c9888c530c222a5a89837589976ffc5951b8e384b3401980048b1a0d` |
| `docs/packaging/store-assets/screenshots/p20-s01-title-v1.0.0-rc.1-390x844.png` | 390×844 | 280,243 | `052c47902d82a1ab2356b9c4f8ac990868fbad294d1a29c25a365326f6ba8e47` |

- 实测断言（`docs/review/w7/V1/evidence/capture-result.json`）：
  - 1920 / 390 页脚 `#title-version` 均为 `v1.0.0-rc.1 · 存档只留本机`；
  - 设置面板 / 说明面板文本均含 `v1.0.0-rc.1`、不含 `v0.4.0`；
  - 1920/390 `scrollWidth == innerWidth`，console error 均为 0；
  - 对比旧图保存在 `docs/review/w7/V1/evidence/before-s01-*.png`。
- 说明：clone 快照缺 `public/assets/video/intro-a-poster.jpg`（线上有），为消除本地 404 只把线上同名 poster 放入 gitignored 的 `dist/assets/video/` 用于本机截屏，**未入库、未改 `public/**`**；其余图片全部为真实页面渲染，无合成改图。
- 清单/文档：`capture-manifest.json`、`SCREENSHOTS.md`、`P-27-store-page-design.md`、`SCREENSHOT-REPLACEMENTS.md` 已同步；`check-store-assets.mjs` **34 OK / 0 FAIL**。
- 复跑脚本：`python3 docs/review/w7/V1/tools/capture_v1_title.py`（先 `npm run build:all`）。

---

## 5. 「所有对外可见位置」清单

| 位置 | 现状版本来源 | 处置 | 说明 |
|---|---|---|---|
| 标题页页脚 `#title-version`（`index.html` + `src/main.js:1153`） | `LEGAL_CONFIG.version` ← `package.json` | **已改** | 构建后实测 `v1.0.0-rc.1 · 存档只留本机`（1920/390） |
| 标题页「说明」面板（`src/main.js:699`） | 同上 | **已改** | 实拍文本含 `网页版 v1.0.0-rc.1` |
| 标题页「设置」面板（`src/main.js:411`） | 同上（新增版本行） | **已改** | 实拍文本含 `网页版 v1.0.0-rc.1` |
| 主游戏「命簿 → 设置 → 说明」（`src/scenes.js:10670`） | 同上 | **已改** | 构建 `dist/scenes.js` 含 `1.0.0-rc.1`、无 `0.4.0` |
| 合规/隐私/第三方授权弹层（`src/legal.js`） | 不显示版本号 | **不需要改** | `grep` 无版本输出 |
| `package.json` | 唯一真源 | **已改** | `1.0.0-rc.1` |
| `package-lock.json` 根版本 | 包清单 | **已改** | 根 `1.0.0-rc.1`（依赖包版本不动） |
| `src/legal-config.js` | 读 `pkg.version` | **不需要改** | 已经是单一真源接线，无硬编码 |
| `app-version.json` | Web 版本 + Android 旧包 | **已改** | 保留 `version: 10`，新增 `webVersion: 1.0.0-rc.1` 并改 note |
| `THIRD_PARTY_LICENSES.txt` | 随包文本 | **已改** | `版本：1.0.0-rc.1（2026-12-19）` |
| `README.md` | 对外项目说明 | **已改** | 新增当前版本 `1.0.0-rc.1` |
| `dist/` 构建产物（不入库） | 构建内嵌 | **已改** | `index-jr-ZK16H.js` / `scenes.js` 均内嵌 `1.0.0-rc.1` |
| `docs/packaging/P-18-demo-and-changelog.md` | 版本号规范文档 | **已改** | 当前版本/规范/自检同步 1.0.0-rc.1 |
| `docs/packaging/P-27-store-page-design.md` | 商店截图文档 | **已改** | S01 新链接与 1.0.0-rc.1 注记 |
| `docs/packaging/store-assets/SCREENSHOTS.md` / `capture-manifest.json` / `SCREENSHOT-REPLACEMENTS.md` | 截图清单 | **已改** | S01 新文件/尺寸/哈希/本地构建指纹 |
| `docs/packaging/store-assets/screenshots/S01` 两张 | 商店截图 | **已改** | 已替换为 1.0.0-rc.1 1920×1080 / 390×844 |
| `docs/packaging/store-assets/screenshots/S02–S14` 26 张 | W6-12 截图 | **待 lead 定** | 画面不含版本号，但文件名/manifest 仍标 `v0.4.0`；是否 1.0 合流后统一重拍 |
| `docs/packaging/P-20/P-21/P-21-v2/P-30/P-01/P-02/P-06/HOTFIX-SOP/RELEASE-DAY-QUICK-CARD/ROLLBACK-PLAYBOOK/P-23/P-25/P-26/W6-13` 等旧文档与预告片素材 | 历史口径 | **待 lead 定** | 部分含 `v0.4.0`/`v0.3.0` 历史引用或预告片字幕；本卡只改版本主路径，未批量改历史文档/重剪视频 |
| `docs/packaging/store-assets/tools/capture-live-shots.py`、`make-states.mjs` 注释 | 历史 W6-12 复现脚本 | **不需要改** | 保留为 v0.4.0 历史复现路径；本卡新 S01 用 `docs/review/w7/V1/tools/capture_v1_title.py` |
| `scripts/metrics-content.mjs`、`scripts/rollback-publish.mjs` 注释 | 内部注释/示例 | **不需要改** | 非玩家可见版本显示 |
| 线上 `https://xiuxian1-a10.pages.dev` | 线上静态站 | **待 lead 定** | 本卡未部署；发布后线上才会变为 `v1.0.0-rc.1`（当前仍 `v0.4.0`） |
| F5 试玩包 `deliver/W7-F5/lingxu-1.0-rc-playable.zip`（57,156,216 B） | 镜像旧 1.0-rc 静态站 | **待 lead 定** | **未动**；需 lead 用 1.0.0-rc.1 新构建重打并回填 sha256 |
| F2 分支 `deliver/W7-F2/screenshots/w7f2-s01-title-*.png` 与 `screenshot-manifest.json` | 线上旧版实拍 | **待 lead 定** | F2 分支不在当前基线；合流时需用本卡新 S01 替换或按新构建重拍 |
| 桌面版/Electron 构建产物 `LingXu-Setup-${version}` | `package.json.version` | **待 lead 定** | 本卡未出桌面包；脚本已自动跟随 `pkg.version` |
| 商店后台版本（Steam 等） | 未创建 | **待 lead 定** | 上架时由 lead 填写 |
| `scripts/release-check.mjs` | 门禁 | **已改** | 新增 8 条版本断言 |
| `scripts/release-day-check.mjs` | 发布日门禁 | **已改** | `VERSION-01` 保留；旧 `v0.4.x` 文案改为与 package.json 一致/当前版本 |
| `docs/packaging/store-assets/tools/check-store-assets.mjs` | 商店素材校验 | **已改** | 适配 S01 新尺寸/版本与混合清单 |

---

## 6. 门禁与证据（命令 + 结果）

| 门禁 | 结果 | 证据 |
|---|---|---|
| `node --check`（151 个 `src/*.js` + `scripts/release-check.mjs` / `scripts/release-day-check.mjs`） | PASS，exit 0 | `docs/review/w7/V1/evidence/gates/node-check.log` |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2** | `.../gates/validate-content.log` |
| `node scripts/test-title-page.mjs` | **PASS 31 · FAIL 0** | `.../gates/test-title-page.log` |
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1**（Ⅲ-7 accepted WARN） | `.../gates/test-first-hour.log` |
| `node scripts/check-chain.mjs` | OK（exit 0） | `.../gates/check-chain.log` |
| `npm run build:all` | exit 0（入口 `index-jr-ZK16H.js`） | `.../gates/build-all.log` |
| `npm run release:check` | **46 PASS / 0 FAIL · 全部通过** | `.../gates/release-check.log` |
| 额外：`node docs/packaging/store-assets/tools/check-store-assets.mjs` | **34 OK / 0 FAIL** | `.../gates/check-store-assets.log` |
| 额外：`python3 docs/review/w7/V1/tools/capture_v1_title.py` | `footer / no_overflow / panels / console0` 全 true，exit 0 | `evidence/capture.log`、`capture-result.json`、`screenshots/` |

门禁顺序：`npm run build:all` → `npm run release:check`（release-check 只读 dist，根 `yujian.js`/`shijing.js` 等由 build 产出，未入库）。

---

## 7. 局限 / 未做 / 待 lead

- **未部署线上**：线上仍是旧静态产物（标题 `v0.4.0`），需 lead 合入后走发布链；发布后需复验线上标题/说明/设置与 `sw.js` 缓存。
- **F5 57MB 试玩包未动**：按派单要求只说明需重打，不触碰已交付包。
- **其余 26 张商店截图仍为 W6-12 v0.4.0**：画面本身不显示版本号，但文件名/manifest 保留历史版本标识；是否统一重拍由 lead 定。
- **F2 分支旧 S01**：F2 不在当前集成基线，未改其分支文件；合流/替换方式见 §5。
- **历史文档/预告片**：大量旧 `v0.4.0` 历史引用（含 W6-13 字幕）未批量改，避免把历史快照伪造成 1.0 事实。
- **本地 clone 缺视频 poster**：截屏时临时从线上取 `intro-a-poster.jpg` 放入 gitignored `dist/` 仅为消除 404；未改仓库素材。
- **app-version.json**：Android `version: 10` 未改（旧包序号），只补 Web 版本字段与说明；是否退役该文件由 lead 定。

---

## 8. 交付物

- `docs/handoff/REPORT_W7-V1.md`（本报告）
- `deliver/W7-V1/REPORT_W7-V1.md`
- `deliver/W7-V1/evidence/`（证据全量镜像）
- `docs/review/w7/V1/`（`evidence/`、`screenshots/`、`tools/capture_v1_title.py`）
- 新 S01 截图与清单/文档更新（见 §2、§4）
- 分支 `deliver/W7-V1`（推送记录见 §9；403 时改走共享 bundle）

---

## 9. 推送记录

- 交付分支：`deliver/W7-V1`，基于 `lingxu/integration @ b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`。
- 功能提交：`493dd15ce5300abcfafc8603b3f5434883b8563f`（`feat(W7-V1): 版本统一 1.0.0-rc.1 + S01 标题页重拍（1920×1080 / 390×844）`）。
- 推送：`git -c credential.helper= push origin HEAD:refs/heads/deliver/W7-V1`（token 仅经临时 `GIT_ASKPASS`，Username=`x-access-token`，Password 仅进程环境；不写入 remote URL / `.git/config` / 报告 / 日志；推送后临时 askpass 已删除）→ **成功**（非 403，未用 bundle）。
- 回执后本报告有 1 次仅改报告/交付镜像的追加提交（不 force）。
- `git ls-remote` 实测（推送后）：

```text
493dd15ce5300abcfafc8603b3f5434883b8563f	refs/heads/deliver/W7-V1
19335383fdb61366472671c855639a2c9023ece4	refs/heads/lingxu/integration
60b7e3abd7e160971e56ede01dc412d49b8c5a16	refs/heads/main
```

- 基线变化说明：开工时 `integration=b00c2f2`；推送时远端已推进到 `1933538`（LX-INT25 并行合流）。在临时 worktree 试合并 `origin/lingxu/integration` 返回 `MERGE_EXIT=0`（自动合并 README.md / scripts/release-check.mjs / src/main.js，无冲突；未提交），因此 lead 可直接合流。
- 共享 bundle：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/W7-V1/W7-V1.bundle`（分支范围 `b00c2f2..deliver/W7-V1`，sha256 见同目录 `.sha256`）。
- 推送目标：仅 `deliver/W7-V1`；**未 push `integration` / `main`**，未 force，未部署。
