# REPORT W8-B3 · Press Kit / 媒体包

结论：PASS（包内文件齐、命名规范、数字只用 R-19-01；价格 / 发售日 / 主体 / 联系方式 / 预告片公开链接按卡面留「待用户定」）

- 分支：`deliver/W8-B3`（从 `origin/main@5908541` 拉出）
- 内容 commit：`35568c46f7793c6ba1dfff96b8dbf6b31f7252ca`
- 改动文件：`press-kit/**`（23 个包内文件 + `lingxu-press-kit-1.0.0.zip`）、`docs/handoff/PressKit.md`、`docs/handoff/REPORT_W8-B3.md`
- 依据：`docs/handoff/DISPATCH_W8_1_0_RELEASE.md` W8-B3；`docs/handoff/RULINGS_2026-12-19.md` R-19-01 / R-19-03 / R-19-07
- 未触碰热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）；未跑 build / vite / release-check / publish；未 force；未推 main / integration。

## 1. 交付物

| 交付项 | 路径 | 结果 |
|---|---|---|
| Logo | `press-kit/logo/lingxu-logo-1280x720.png`、`lingxu-logo-1024x576.png`、`lingxu-icon-184x184.png` | 透明底字标 + 朱砂「墟」印；来自 W7-F2 品牌资产（只读引用，不改源） |
| Key art 16:9 | `press-kit/keyart/lingxu-keyart-16x9-1920x1080.jpg` / `.webp` | 1920×1080；源 `docs/packaging/W7-gallery/keyart-title-16x9.*`（W7-B1） |
| Key art 1:1 | `press-kit/keyart/lingxu-keyart-1x1-1080x1080.jpg` / `.webp` | 1080×1080；由 16:9 原图居中偏右裁切，保留剑修、石阶、山门 |
| 截图 8 张 | `press-kit/screenshots/lingxu-screenshot-01..08-*-1920x1080.png` | 8 张均为 1920×1080 实机画面（W7-SS，v1.0.0-rc.1 同构建线） |
| Fact sheet | `press-kit/factsheet/factsheet-zh.md` | 一句话 / 基本信息 / 内容量 / 卖点 / 玩法 / 截图 / 主视觉 / 预告片 / AI 声明 / 授权说明 / 金句 |
| 预告片链接 | `press-kit/trailer/README.md` + `lingxu-trailer-cover-1920x1080.jpg` | 横/竖母版相对路径 + sha256；公开链接标「待用户定」 |
| AI 声明 | `press-kit/legal/ai-disclosure-zh.txt`、`ai-disclosure-en.txt`、`rights-notes.md` | 中文 7 行与 `src/legal-config.js` 的 `aiDisclosure` 逐行一致；英文与 P-04 §2 一致 |
| 打包 | `press-kit/lingxu-press-kit-1.0.0.zip` | 12,328,675 B；23 个文件；sha256 `e682628fdd82adb4c65966f5272796d6ff6a0859ecb49706fcd8b8223519f2d7` |
| 说明文档 | `docs/handoff/PressKit.md` | 文件树、事实表、卖点、预告片、AI 声明、来源/使用规则、自检、待定项 |
| 文件清单 | `press-kit/manifest.json` | 22 个内容文件的路径 / 字节 / sha256（zip 本身不含在清单） |

## 2. 验收逐条对照

| 验收项 | 结果 | 证据 |
|---|---|---|
| 包内文件齐：logo、keyart 16:9 / 1:1、截图 8 张、fact sheet、预告片链接、AI 声明 | PASS | `python3 /tmp/w8b3_check.py`：`required files present: 23 / 23`；文件树见 `PressKit.md` §1.1 |
| 命名规范 | PASS | 文件全小写英文/数字/连字符，无空格与中文（仅保留惯例 `README.md`）；脚本命名检查通过 |
| 图片规格 | PASS | 16 张图尺寸逐一核对：logo 1280×720 / 1024×576 / 184×184；keyart 1920×1080 / 1080×1080；8 截图与封面 1920×1080 |
| 无错别字 | PASS（人工逐段校读 + 脚本无语料/禁用表述命中） | `factsheet-zh.md`、`README.md`、`PressKit.md` 人工校读；`banned wording hits: 0` |
| 数字只用 R-19-01（755 / 385,679 / 68 / 72 / 44 / 129 卡 / 纯读 77–80 / 含决策 95–98 / 0.04% / 12/12 / 11.43% / 97.1%） | PASS | `old numbers hits: 0`；`factsheet` 含全部新数字；`PressKit.md` §2.3 逐项列 R-19-01 |
| 价格 / 发售日 / 主体留占位并标「待用户定」 | PASS | `factsheet-zh.md` 的「发售日」「价格」「运营 / 发行主体」「联系方式」均写「待用户定」；`PressKit.md` §7 |
| AI 表述按 R-19-03，不写不实表述 | PASS | 中文 7 行与 `src/legal-config.js` `aiDisclosure` 逐行比对相等（7/7）；禁用表述扫描 0 命中；授权说明写明 W7 88 条 `BLOCKED` 未闭环、不宣称全部素材可商用 |
| 不新增未授权素材 | PASS | 仅复制/派生仓库既有 W7 资产（截图 / 主视觉 / logo / 预告片封面）；1:1 为 16:9 原图裁切；未引入外部素材 |
| `docs/handoff/PressKit.md` + 打包 | PASS | 见 §1 交付物；`unzip -t` 无错误；zip 23 文件与 manifest 一致 |

## 3. 自检原始输出（逐字粘贴）

```text
$ python3 /tmp/w8b3_check.py
files in press-kit (excl zip): 23
required files present: 23 / 23
image dimensions checked: 16
naming regex checked: all files lowercase ascii/no spaces
zip files: 23 zip bytes: 12328675 zip sha256: e682628fdd82adb4c65966f5272796d6ff6a0859ecb49706fcd8b8223519f2d7
manifest files: 22 matches zip: True
old numbers hits: 0 banned wording hits: 0
AI disclosure lines matched legal-config: 7 lines, equal: True
unzip -t: No errors detected in compressed data of press-kit/lingxu-press-kit-1.0.0.zip.
RESULT: PASS

$ grep -rn '全手绘\|零 AI' press-kit docs/handoff/PressKit.md
（无输出；exit 1）

$ sha256sum press-kit/lingxu-press-kit-1.0.0.zip
e682628fdd82adb4c65966f5272796d6ff6a0859ecb49706fcd8b8223519f2d7  press-kit/lingxu-press-kit-1.0.0.zip

$ stat -c%s press-kit/lingxu-press-kit-1.0.0.zip
12328675

$ unzip -Z1 press-kit/lingxu-press-kit-1.0.0.zip | grep -v '/$' | wc -l
23

$ git diff --name-only origin/main..HEAD
docs/handoff/PressKit.md
press-kit/README.md
press-kit/factsheet/factsheet-zh.md
press-kit/keyart/lingxu-keyart-16x9-1920x1080.jpg
press-kit/keyart/lingxu-keyart-16x9-1920x1080.webp
press-kit/keyart/lingxu-keyart-1x1-1080x1080.jpg
press-kit/keyart/lingxu-keyart-1x1-1080x1080.webp
press-kit/legal/ai-disclosure-en.txt
press-kit/legal/ai-disclosure-zh.txt
press-kit/legal/rights-notes.md
press-kit/lingxu-press-kit-1.0.0.zip
press-kit/logo/lingxu-icon-184x184.png
press-kit/logo/lingxu-logo-1024x576.png
press-kit/logo/lingxu-logo-1280x720.png
press-kit/manifest.json
press-kit/screenshots/lingxu-screenshot-01-title-1920x1080.png
press-kit/screenshots/lingxu-screenshot-02-map-1920x1080.png
press-kit/screenshots/lingxu-screenshot-03-event-card-1920x1080.png
press-kit/screenshots/lingxu-screenshot-04-ledger-1920x1080.png
press-kit/screenshots/lingxu-screenshot-05-echo-1920x1080.png
press-kit/screenshots/lingxu-screenshot-06-fate-1920x1080.png
press-kit/screenshots/lingxu-screenshot-07-duel-1920x1080.png
press-kit/screenshots/lingxu-screenshot-08-tribulation-1920x1080.png
press-kit/trailer/README.md
press-kit/trailer/lingxu-trailer-cover-1920x1080.jpg
```

## 4. 待用户定 / 待 lead 定

**待用户定**

1. 发售日（占位，不写日期 / 季度 / 年份）
2. 价格与折扣（买断制；不写金额）
3. 运营 / 发行主体、版权行、联系方式（联系人 / 邮箱 / 时区）
4. 预告片公开播放链接（B 站 / YouTube / Steam）
5. Steam 商店页链接（未上线前不喊愿望单）
6. 官方社媒账号清单

**待 lead 定 / 遗留**

1. 版本号：媒体包按 1.0.0 正式版冻结稿写，仓库基线 `main@5908541` 的 `package.json` 为 `1.0.0-rc.2`；W8-A1 合入后回填正式版号与发布回执。
2. W7 新增 88 条素材授权仍在归档（R-19-03，W8-D1 / D2 跟进）；本包未宣称全部素材已获商用授权。
3. 截图为 v1.0.0-rc.1 同构建线实拍（W7-SS）；若 1.0.0 正式版重拍，可按同名替换并重打 zip。
4. 预告片母版在仓库 `deliver/W7-F1/`；未复制进 zip（卡面要「预告片链接」，且避免 27MB 重复入库）。
