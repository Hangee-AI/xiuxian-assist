# REPORT W7-PK · 试玩包/主持包重打到 1.0.0-rc.1（LX-INT26 基线）

> 2026-12-19（Asia/Shanghai）· 交付分支 `deliver/W7-PK`（基于 `lingxu/integration@d1b0f60`，LX-INT26 已合）
> 范围：重打 `lingxu-1.0.0-rc2-playable.zip`、包内三件可见变化验证、更新主持包 P-21 v3 与包内 `OFFLINE.md`/`FEEDBACK.md`；未改 `src/**`、路由、存档 key；未 push `integration`/`main`；未 force。
> 说明：本沙箱内没有 INT26 的预构建 `dist/`，因此按 `origin/lingxu/integration@d1b0f60` 源码执行 `npm ci` + `npm run build:all` 重建 `dist`；产出 **224 文件 / 29,169,087 B**，与 `docs/handoff/REPORT_INT26.md` 记录一致（未运行 `release-check`/`publish.sh`，未部署）。

---

## 0. 三行结论

1. **基线就绪**：`lingxu/integration` 远端 tip `d1b0f603636fb71a881a57131248ee90150ea3e9`（LX-INT26），`package.json` = `1.0.0-rc.1`；本次按 7 seed × 40 复跑 `sim-endings` 为 **280 世 12/12**；重建 `dist` = 224 文件 / 29,169,087 B。
2. **试玩包已重打**：`deliver/W7-PK/lingxu-1.0.0-rc2-playable.zip` = **22,162,423 B / 230 文件**（= 224 个 `dist/` 文件 + `START.md`、`OFFLINE.md`、`FEEDBACK.md`、`feedback-template.csv`、`start.py`、`start.bat`），sha256 `312be61bfe649f718638b98a4137389d8f82bdc8bc3cae2c7f1a45ab23a975c5`；`unzip -t` 通过，解压后 `dist/` 与工作区 `dist/` **逐字节一致**；≤60MB，未为“看起来丰富”塞素材。
3. **包内三件验证通过**（真实 Chromium，经包内 `start.py` 启动离线包）：页脚显示 **`v1.0.0-rc.1 · 存档只留本机`**；首卡 **14,873 ms**（<30s，首张卡标题「你从哪儿来」）；破境演出（筑基）与年度行动卡（3 张 + 确认页）均正常打开与关闭；无 pageError、无外网请求。P-21 v3 旧包引用已全部替换为新包名/大小/sha256/版本与新的 `OFFLINE.md`/`FEEDBACK.md`。

---

## 1. 基线核对

```text
$ git ls-remote origin refs/heads/lingxu/integration
d1b0f603636fb71a881a57131248ee90150ea3e9	refs/heads/lingxu/integration

$ git show origin/lingxu/integration:package.json | grep -m1 '"version"'
  "version": "1.0.0-rc.1",

sim-endings 280 世（7 seed × 40，seeds 1,2,3,4,5,100,999）：
TOTAL 280
{"stele": 31, "bound": 32, "return": 26, "push": 24, "back": 27, "well": 26, "lamp": 25, "thunder": 32, "demon": 7, "heir": 21, "nameless": 13, "out": 9, "none_none": 7}
kinds 12/12 missing=[]
```

- `dist` 重建：`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci`；`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` → **224 文件 / 29,169,087 B**。
- 指纹：`entry_js = assets/index-D2QucCYV.js`（sha1 `9bc29ad45de99064b45a8ec9408a47096f502e4a`）；`scenes.js` sha1 `729881089df440913cdd5836549e5750dc2b00a4`。
- 证据：`docs/review/w7/PK/baseline-check.json`、`baseline-check.txt`、`sim-endings-280.json`。

---

## 2. 试玩包（步骤 1）

```text
$ python3 deliver/W7-PK/make_playable.py --dist dist
OK .../deliver/W7-PK/lingxu-1.0.0-rc2-playable.zip
bytes=22162423 files=230 sha256=312be61bfe649f718638b98a4137389d8f82bdc8bc3cae2c7f1a45ab23a975c5
dist_files=224 dist_bytes=29169087 source_commit=d1b0f603636f

$ unzip -t deliver/W7-PK/lingxu-1.0.0-rc2-playable.zip
No errors detected in compressed data of deliver/W7-PK/lingxu-1.0.0-rc2-playable.zip.

$ diff -rq dist <解压>/lingxu-1.0.0-rc2-playable/dist
（0 差异）
```

| 项 | 值 |
|---|---|
| 包名 | `lingxu-1.0.0-rc2-playable.zip` |
| 字节数 | **22,162,423 B**（≤60,000,000 B；22.16 MB） |
| 文件数 | **230**（224 个 `dist/` 文件 + 6 个顶层交付文件；ZIP 条目 250 含目录） |
| 解压后字节 | 29,184,929 B（dist 29,169,087 B + 顶层文档/脚本 15,842 B） |
| sha256 | `312be61bfe649f718638b98a4137389d8f82bdc8bc3cae2c7f1a45ab23a975c5` |
| 顶层结构 | `lingxu-1.0.0-rc2-playable/` 下 `START.md`、`OFFLINE.md`、`FEEDBACK.md`、`feedback-template.csv`、`start.py`、`start.bat`、`dist/` |
| 一致性 | `unzip -t` 通过；解压 `dist/` 与工作区 `dist/` 逐字节一致（0 差异）；无源码/`.git`/`node_modules`/source map/token |

说明：`start.py`/`start.bat` 沿用 F5 结构，`start.py` 以 `dist/` 为站点根目录（`python3 start.py` → <http://127.0.0.1:4173/>）；`start.bat` 同样调用 `start.py`。

---

## 3. 包内三件验证 + 离线冒烟（步骤 2）

命令：`python3 deliver/W7-PK/verify_pk_browser.py --pkg <解压后的包目录> --out docs/review/w7/PK`
（真实 Chromium `/opt/google/chrome/chrome` + Python Playwright；先由包内 `python3 start.py --no-open --port 4173` 启动，所有页面来自压缩包解压后的 `dist/`；全程无外网请求、无 pageError。）

| 验证项 | 结果 | 证据 |
|---|---|---|
| 页脚版本 | **`v1.0.0-rc.1 · 存档只留本机`**（不含 `v0.4.0`） | `docs/review/w7/PK/shots/footer-version-1440.png` |
| 首卡 30 秒内 | 从点「启航」计时到第一张事件卡出现 **14,873 ms**（首局选项 13,978 ms；首卡标题「你从哪儿来」） | `docs/review/w7/PK/shots/first-card-1440.png` |
| 破境演出 | 洞府破境面板 → 点「稳破」→ `#break-cine.on` 打开：境界 `筑基`、母题 `dawn`、题字「筑基」、异象/正文/落款/印/跳过按钮齐全；点击跳过正常关闭 | `docs/review/w7/PK/shots/breakthrough-panel-1440.png`、`breakthrough-cine-1440.png` |
| 年度行动卡 | 舆图 `#dock-cards` 打开 3 张年度行动卡（历练/休养/营生，收益/风险/耗时）；点第一张进入「这一年会失去什么」确认页正常打开 | `docs/review/w7/PK/shots/annual-cards-1440.png`、`annual-confirm-1440.png` |
| 离线冒烟 | `offline-smoke.json` → **PASS**：footerVersion / firstCardWithin30s / breakthroughCine / annualCards / noPageErrors / noExternalRequests 全 true | `docs/review/w7/PK/offline-smoke.json` |

如实披露：离线冒烟中只有既有缺素材 404 `assets/video/intro-a-poster.jpg`（非本轮新增；与 A1/INT26 口径一致），无 pageError、无外联请求。

---

## 4. 主持包 P-21 v3 更新（步骤 3）

| 文件 | 更新 |
|---|---|
| `docs/packaging/P-21-playtest-kit.md` | 包名→`deliver/W7-PK/lingxu-1.0.0-rc2-playable.zip`；大小→22,162,423 B / 230 文件；sha256→`312be61b…`；版本→`v1.0.0-rc.1`；§3.1 包内结构改为 `START.md + OFFLINE.md + FEEDBACK.md + template + start.py/bat + dist/`；§3.2 标注线上未复验、以离线包为首选；§3.3/§6 指纹与校验改为新包；§1.1 数字口径改为 LX-INT26 复验（385,679 字 / 129 卡 / 77 分 / 12/12，默认 40 世 10/12 披露）；§0.2/§7/§8 移除旧包与 `v0.4.0` 已知问题、保留 88 BLOCKED 与 0/5 |
| `docs/packaging/P-21-v3/01-host-script-15min.md` | 离线包新名；页脚核对改为应显示 `v1.0.0-rc.1`（不一致先停）；线上可能旧构建 |
| `docs/packaging/P-21-v3/02-observe-sheet.md` | 运行方式改为新包名（本轮首选离线包）；版本栏改为应显示 `v1.0.0-rc.1` |
| `docs/packaging/P-21-v3/03-feedback-form.md` | 标题改为 1.0.0-rc.1；版本栏注明本包应为 `v1.0.0-rc.1`（与包内 `FEEDBACK.md` 逐字节一致） |
| `docs/packaging/P-21-v3/04-recovery-template.md` | W7-F5 → W7-PK 口径 |
| `docs/packaging/P-21-v3/05-consent-and-privacy-15min.md` | 适用改 W7-PK；试玩版本改 1.0.0-rc.1 离线包优先 |
| `deliver/W7-PK/START.md` / `OFFLINE.md` / `FEEDBACK.md` | 新包启动说明、离线说明（新包名/构建来源/指纹/版本/限制/LX-INT26 数字口径/AI 披露/88 BLOCKED/0/5）、反馈表；`OFFLINE.md` 含 `src/legal-config.js` 7 条 AI 披露原文 |
| `deliver/W7-PK/host/` | P-21-v3 六份主持材料副本，保持与 `docs/packaging/P-21-v3/` 一致 |

---

## 5. 交付与自检

- 试玩包：`deliver/W7-PK/lingxu-1.0.0-rc2-playable.zip`
- 交付脚本/元数据：`deliver/W7-PK/make_playable.py`、`verify_pk.py`、`verify_pk_browser.py`、`pack-meta.json`、`manifest.json`、`SHA256SUMS.txt`、`START.md`、`OFFLINE.md`、`FEEDBACK.md`、`feedback-template.csv`、`start.py`、`start.bat`、`host/`
- 证据：`docs/review/w7/PK/`（`offline-smoke.json`、`manifest.json`、`sha256.txt`、`baseline-check.json`、`baseline-check.txt`、`sim-endings-280.json`、`zip-listing.txt`、`verify-output.txt`、`shots/`）
- 自检：`python3 deliver/W7-PK/verify_pk.py --write-evidence` → **PASS 62/62**（见 `docs/review/w7/PK/verify-output.txt`）
- 未改：`src/**`、路由、存档 key；未 push `integration`/`main`；未 force；未部署。

---

## 6. 待 lead 定

1. **线上站**：<https://xiuxian1-a10.pages.dev/> 是否同步到 1.0.0-rc.1 未在本轮复验；同步前试玩以离线包为准。
2. **对外数字口径**：P-21/OFFLINE 采用 LX-INT26 复验值（385,679 字 / 129 卡 / 77 分 / 12/12）；`P-01` 仍是旧版（324,488），正式对外前由 lead 统一。
3. `deliver/W7-CX`、`deliver/W7-SS` 未合入，按用户说明不影响本包；未等待。
4. W7 新增素材 88 条 `BLOCKED` 与真人试玩 0/5 状态未变，不冒充已授权/已回收。
