# REPORT W8-B2 · 商店页/落地页 1.0 版

结论：PASS（1440/390 本地渲染 36/36 检查通过；链接自检内链 34/34 无 404、外链 200；对外数字全为 R-19-01，旧口径 0 命中；价格/发售日/主体/Store 链接均留「待用户定」占位）

- 分支：`deliver/W8-B2`
- 基线：**`origin/deliver/W8-D6@2b67c94`**（= `origin/main@5908541` + W8-D6 两笔提交 `8017f14`、`2b67c94`）。按卡面要求先 fetch `deliver/W8-D6` 并以它为基线，保留 D6 对 `docs/store/landing.html` 的 22 处 R-19-01 口径修改，未把旧数字改回去。
- 内容 commit：`36073bfb49e35809a320905f42062856225e4ba5`（`feat(W8-B2): 商店页/落地页 1.0 版（W7-SS 实机图 + Steam 胶囊 + 预告片位 + 合规链接占位）`）
- 本报告 commit：`34018de4deab96771ae32e3ecc3316bb04dbb656`（回填推送回执后另有小提交，见文末）。
- 依据：`docs/handoff/DISPATCH_W8_1_0_RELEASE.md` W8-B2；`docs/handoff/RULINGS_2026-12-19.md` R-19-01 / R-19-03 / R-19-07
- 边界：只改 `docs/store/**` 与新增本报告；未碰热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）；未改路由/存档 key；未新增依赖；未推 main / integration；未 force。

## 1. 交付物

| 交付项 | 文件 | 说明 |
|---|---|---|
| 主视觉 | `docs/store/img/keyart-title-16x9.webp` / `.jpg`（沿用 W7-B1，未替换） | 首屏 poster / fallback、预告片位海报 |
| 6–8 张截图（W7-SS） | `docs/store/img/w7ss-s03-event-1920x1080.png`、`w7ss-s02-map-1920x1080.png`、`w7ss-s05-echo-1920x1080.png`、`w7ss-s04-ledger-1920x1080.png`、`w7ss-s14-trib-1920x1080.png`、`w7ss-s06-fate-1920x1080.png`、`w7ss-s07-duel-1920x1080.png`、`w7ss-s08-craft-1920x1080.png` | 8 张 1920×1080，取自 `lingxu/integration:docs/review/w7/SS/screenshots/`（v1.0.0-rc.1 实机重拍）；另 2 张 390×844 移动端：`w7ss-s03-event-390x844.png`、`w7ss-s14-trib-390x844.png`；清单与 SHA-256 见 `docs/store/img/w7ss-manifest.json` |
| 旧截图清理 | 删除 10 张旧 `w7f2-*.png` | 避免商店目录混用 W7-F2 旧图；全部引用已切到 W7-SS |
| 卖点文案（R-19-01） | `docs/store/landing.html` | 首屏、三卖点、数字区、FAQ 全量使用 R-19-01；新增单世 129 卡 / 纯读 77–80 分 / 含决策 95–98 分 / 重复 0.04% / 280 世 12/12 合并最高 11.43% / 单 seed 最坏 22.5% 如实披露 / 稀有层 300 世覆盖 100% |
| Steam 胶囊 | `docs/store/capsule/capsule_main_616x353.png`、`capsule_header_460x215.png`、`capsule_hero_1920x620.png` | 尺寸严格 616×353 / 460×215 / 1920×620；由 `lingxu/integration` 的 W7-F2 派生图（1232×706 / 920×430 / 3840×1240）用 Pillow LANCZOS 50% 等比缩放生成；manifest 见 `docs/store/capsule/capsule-manifest.json` |
| 预告片位 | `docs/store/landing.html#trailer` | 16:9 海报占位 +「预告片位 · 待回填」；说明 W8-B1 45–60s / 竖屏 30s 制作中、W7-F1 60s 片在 `deliver/W7-F1`（二进制不入本引用仓库）；不放虚构链接 |
| 系统需求 | `docs/store/landing.html` FAQ「配置要求是什么？」 | 保留 Windows 最低/推荐表，明确标注「暂定值，待桌面壳实测与 W8-A6 可玩包回填」；网页版注明 WebGL2 |
| AI 披露 | `docs/store/landing.html` FAQ + 页脚；`privacy.html` / `terms.html` 同步 | 与 `src/legal-config.js` 的 `aiDisclosure` 一致；补 R-19-03 总口径「AI 辅助美术（AI 生成 + 人工筛选/修整）+ 程序化音效 + 原创文本」；全页无「全手绘」「零 AI」；如实保留 88 条 BLOCKED 与 BGM 未宣称清权 |
| 隐私 / 协议链接 | 新增 `docs/store/privacy.html`、`docs/store/terms.html`；`landing.html` 页脚与 `.release-slots` 链接 | 内容取自 `src/legal-config.js` 的 privacy/agreement；运营主体 / 邮箱 / 生效日期 / 备案号 / 版号全部标「待用户定」，不伪造主体 |
| 价格 / 发售日 / 主体 / Store 链接占位 | `docs/store/landing.html` `.release-slots`（5 项）+ 首屏 / CTA / FAQ / 页脚 | 明确标「待用户定」；Steam 按钮 disabled 标「待用户定」；无虚构 Store 链接 / 日期 / 价格 |
| 首屏循环视频补齐 | `docs/store/media/landing-loop-1080p.mp4` | 原 main / D6 基线缺该二进制（`landing.html` 引用会 404）；从 `lingxu/integration:docs/store/media/` 取回 W7-F3 落幅（1,963,410 B，sha256 `c008490320a69778b711aaff32802c36b4de6a16640c5e1f546561c5fa1da94f`） |
| 验收证据 | `docs/store/evidence/landing-1440.png`、`landing-390.png`、`validation.json` | 本地 HTTP 服务 + Playwright（系统 Chrome 157）全页截图与逐项校验 |

### 1.1 胶囊 SHA-256 与尺寸

| 文件 | 尺寸 | 字节 | SHA-256 | 清权状态 |
|---|---|---:|---|---|
| `capsule_main_616x353.png` | 616×353 | 448,230 | `391c561afef54ca38867a2c7304d3b9f5e651141fa5242209940b1b6e5b5ae20` | BLOCKED（底图 W7-B1） |
| `capsule_header_460x215.png` | 460×215 | 205,658 | `eeb0a60629a2cf594335f4bcb26f53badaf6f0a42330f28c4ea5a0b00df122d6` | BLOCKED（底图 W7-B1） |
| `capsule_hero_1920x620.png` | 1920×620 | 2,395,310 | `aabb6361e6c5927b2d5011ee185b0f57b2cee68aed1322f427f30b330acd09cb` | BLOCKED（底图 W7-B1） |

## 2. 验收逐条对照

| 验收项 | 结果 | 证据 |
|---|---|---|
| 本地 1440 / 390 渲染截图无误 | **PASS** | `docs/store/evidence/validation.json`：`summary.passed=36 / total=36, all_pass=true`；1440：`scrollWidth=1440`、18/18 检查通过、15 张图 `brokenImages=[]`、console/page errors 0、failed requests 0、video `readyState=4`；390：`scrollWidth=390`、18/18 通过、同上。全页截图见 `docs/store/evidence/landing-1440.png`（4,306,032 B）与 `landing-390.png`（1,913,687 B）。隐私/协议页在 1440/390 也无 console/page error、无横向溢出 |
| 链接自检 0 404 | **PASS** | 每视口 34 条本地链接/资源检查全部 OK（`bad=0`），含 `img/**`、`media/landing-loop-1080p.mp4`、`privacy.html`、`terms.html`、页内锚点；`privacy.html`/`terms.html` 互链均存在；唯一外链 `https://xiuxian1-a10.pages.dev/` 实测 `curl -L` → `200` |
| 对外数字 = R-19-01 | **PASS** | 页面正文逐项含：755 / 385,679 / 约 38.6 万 / 68 / 97.1% / 72 / 44 / 129 / 77–80 / 95–98 / 0.04% / 12/12 / 11.43% / 22.5%；旧数字与禁用词扫描（`717|322,508|32 万|开篇 42|回响链 46|42 + 46|117/118 张|纯读 65/64|含决策 81/79|0.13%|0.26%|11/12|待 lead 定|全手绘|零 AI`）在 `landing.html` / `privacy.html` / `terms.html` = **0 hits** |
| 价格 / 发售日 / 主体 / Store 链接留占位并标「待用户定」 | **PASS** | 页脚 `.release-slots` 5 项（价格、发售日、运营主体/发行商、Steam Store 链接、合规文档）；页面正文「待用户定」9 处；Steam CTA 按钮 disabled 标「待用户定」；无虚构链接/日期/价格 |
| 截图 6–8 张（W7-SS） | **PASS** | 画廊 8 张均为 `w7ss-*`；移动端 2 张亦为 `w7ss-*`；`w7ss-manifest.json` 记录来源 1.0.0-rc.1 与哈希；旧 `w7f2-*` 10 张已删除 |
| Steam 胶囊 616×353 / 460×215 / 1920×620 | **PASS（文件与尺寸）；清权 BLOCKED（底图 W7-B1）** | 三张 PNG 尺寸逐项核对通过：`(616, 353)` / `(460, 215)` / `(1920, 620)`；`capsule-manifest.json` 标注每张来源与 BLOCKED |
| 主视觉 / 预告片位 / 系统需求 / AI 披露 / 隐私协议链接 | **PASS** | 主视觉沿用 W7-B1 keyart；`#trailer` 占位；FAQ 配置表标暂定；AI 披露补 R-19-03 总口径；`privacy.html` / `terms.html` 已建并入页脚链接 |
| 热文件 / 路由 / 存档 key / 依赖 | **PASS** | 改动文件仅 `docs/store/**` 与本报告；未改 `src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`；`package.json` 未动；未新增依赖 |

## 3. 自检命令与输出（复现）

```bash
# 1) 渲染与链接/数字/溢出/控制台校验（临时脚本，未入库）
python3 /tmp/validate_w8b2.py
# 输出：ALL_PASS True；1440 scroll 1440 x 8194；390 scroll 390 x 11660；
#       每视口 18/18 checks 通过、links 34 bad 0、imgs 15 broken []
# 结果落在 docs/store/evidence/validation.json（本地 HTTP 服务 + Playwright，系统 Chrome）

# 2) 旧数字与禁用词扫描
grep -nE "717|322,508|322508|32 万|开篇 42|回响链 46|42 \+ 46|117 张|118 张|纯读 65|纯读 64|含决策 81|含决策 79|0\.13%|0\.26%|11/12|待 lead 定|全手绘|零 ?AI" \
  docs/store/landing.html docs/store/privacy.html docs/store/terms.html
# 输出：0 hits（exit 1）

# 3) 胶囊尺寸
python3 - <<'PY'
from PIL import Image
for f in ['capsule_main_616x353.png','capsule_header_460x215.png','capsule_hero_1920x620.png']:
    print(f, Image.open('docs/store/capsule/'+f).size)
PY
# 输出：(616, 353) / (460, 215) / (1920, 620)

# 4) 外链状态
curl -sS -o /dev/null -w "%{http_code}\n" -L --max-time 20 https://xiuxian1-a10.pages.dev/
# 输出：200
```

## 4. 阻碍 / 遗留（如实记录）

1. **胶囊底图清权 BLOCKED**：三张胶囊均由 W7-F2 派生自 W7-B1 主视觉生成，平台生图模型/条款未归档（L-02 `w7_b1` 12 条 BLOCKED）。本轮只交付可用的尺寸与占位，正式上架前按 W8-D1/D2 处置；未宣称已获商用授权。
2. **预告片位无成片**：W8-B1 主预告片（45–60s / 竖屏 30s）与 W7-F1 60s 片二进制不在本引用仓库；页面只放占位与说明，未放虚构链接，成片到位后替换 `#trailer`。
3. **价格 / 发售日 / 运营主体 / Steam Store 链接**：按 R-19-06 等用户定；`privacy.html` / `terms.html` 的主体、邮箱、生效日期、备案号、版号同样留「待用户定」。
4. **系统需求为暂定值**：桌面壳实测与 W8-A6 可玩包回填前，配置表保持「暂定」标注。
5. **AI 素材 88 条 BLOCKED**：页面如实保留，未写成已清权；详见 `docs/packaging/L-02-rights-ledger.md` 与 W8-D1/D2 材料。
6. **真人试玩 0/5**：页面如实标注 0/5，不编造试玩反馈。

## 5. 提交与推送

- 内容 commit：`36073bfb49e35809a320905f42062856225e4ba5`
- 报告 commit：`34018de4deab96771ae32e3ecc3316bb04dbb656`
- 推送目标：仅 `deliver/W8-B2`（不推 main / integration，不 force）；`git -c credential.helper= push origin HEAD:refs/heads/deliver/W8-B2` → `PUSH_RC=0`（非 403，未用 bundle）。
- 推送回执：
  ```text
  34018de4deab96771ae32e3ecc3316bb04dbb656	refs/heads/deliver/W8-B2
  ```
- 凭据：PAT 仅经进程环境变量 + 临时 `GIT_ASKPASS`（Username=`x-access-token`）；已清 `credential.helper`；未写入 remote URL / `.git/config` / commit message / 报告 / 日志；用后删除临时脚本。
