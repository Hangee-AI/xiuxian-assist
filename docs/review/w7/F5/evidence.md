# W7-F5 证据 · 试玩包 / 主持脚本 / 观察表 / 回收模板

> 日期：2026-12-19 · 分支 `deliver/W7-F5` · 基线 `lingxu/integration@d769fbb`
> 本文件只记录仓库、压缩包与本地离线冒烟可复核的输出；不包含任何真人试玩数据。

---

## 1. 试玩包指纹

| 项 | 值 |
|---|---|
| 文件 | `deliver/W7-F5/lingxu-1.0-rc-playable.zip` |
| 字节数 | **57,156,216 B**（≤60,000,000 B） |
| sha256 | `96afb3ea0dee1daaea73ef91d712f2f9e2b41ff9bdaa9396f834fb9975a60d57` |
| 文件数（不含目录） | 539 |
| 解压后字节 | 64,677,242 B |
| 顶层目录 | `lingxu-1.0-rc-playable/` |
| 构建来源 | `Hangee-AI/xiuxian-little-game-` main @ `2a80d3d4ccf5fa39e6a6a0bdb9bc6792ca1b80da`（`chore(release): 1.0.0-rc.1 — W6 收口`） |
| 入口 JS | `assets/index-zR0I_6LY.js`（与线上 1.0-rc、W7-F2/F3 截图指纹一致） |
| `scenes.js` sha1 | `d3b60f4370a4460d7d431f81a192b3f87760b45b` |
| 页面显示版本 | 标题页页脚仍显示 `v0.4.0`（已知显示问题；构建包内版本为 1.0.0-rc.1） |

> 说明：离线包镜像的是当前线上 1.0-rc 静态构建（W6 收口）；W7 波 1 分支尚未合入该线上构建。正式发布前如 lead 用合流后构建重打，需回填新的字节数、sha256 与指纹。

---

## 2. 打包与裁剪（可复跑）

- 命令：`python3 deliver/W7-F5/make_playable.py --site /tmp/lx-deploy`（只读取已构建静态站，不运行 `build-*` / `vite` / `release-check` / `publish.sh`）。
- 裁剪 **217** 个文件，完整清单见 `deliver/W7-F5/pack-meta.json`：
  - 剑狱/后山中有同名 WebP 的 PNG/JPG 回退图只保留 WebP（`dungeon.html` 的 `imageSrcs()` 优先取 WebP）；
  - 当前构建未引用的旧图（如 `assets/scenes/sect-map.jpg`、`assets/scenes/gate-v2.jpg`、`assets/scenes/plaza-sky.jpg`、`assets/pano/forest7.jpg` 等）与旧哈希入口包；
  - 未引用旧生成目录 `assets/dungeon/hero3_meowa/`（含 `_batch` 内部路径元数据）；
  - `_headers`、`.git`、source map、`node_modules` 不进包。
- 包内不含源码、`.git`、`node_modules`、source map、部署配置、禁用音频、token/密钥。
- 已知非阻断 404：`assets/intro-a-poster-WOjvnT3s.jpg`、`abyss.html`。线上 1.0-rc 对这两个路径返回 SPA 回退的 `index.html`（content-type 为 `text/html`）；离线静态服务器返回 404，不影响标题页与主流程。

---

## 3. 离线冒烟（Playwright / Chromium 1440×900）

解压 zip 后运行 `python3 start.py --no-open --port 4175`，由 Chromium 打开本地地址；原始结果见 `docs/review/w7/F5/offline-check.json`。

| 页面 | 请求数 | console error | page error | 失败/≥400 | 说明 |
|---|---:|---:|---:|---|---|
| `/`（标题页） | 7 | 1 | 0 | `assets/intro-a-poster-WOjvnT3s.jpg` 404 | 与线上 SPA 回退差异，见 §2；截图正常 |
| `/scenes.html?scene=map` | 9 | 1 | 0 | `abyss.html` 404 | 与线上 SPA 回退差异，见 §2；截图正常 |
| `/dungeon.html` | 84 | 0 | 0 | 0 | 裁剪 PNG/JPG 回退后仅 WebP 仍全部加载 |
| `/shijing.html` | 4 | 0 | 0 | 0 | — |
| `/yujian.html` | 3 | 0 | 0 | 0 | — |
| `/petal2d.html` | 3 | 0 | 0 | 0 | — |

- 截图：`docs/review/w7/F5/screenshots/offline-home-1440x900.png`（1440×900，924,637 B）、`docs/review/w7/F5/screenshots/offline-scenes-1440x900.png`（1440×900，733,824 B）。
- 结论：离线包经本机静态服务器可打开标题页与主游戏页；剑狱 WebP-only 回退实测可加载（84 个请求 0 失败）。Safari/Firefox 未测。

---

## 4. 口径与合规证据

### 4.1 数字口径（只用 R-18-08）

- 文本：`src/data_*.js` 中文 **322,508 字**（对外“约 32 万字”）。
- 纯读：**实读 ~64 分**，同时披露 raw 59 分。
- 单世：40 世中位 **117 卡**。
- 结局：1.0-rc 接受“280 世 11/12 + out 定向测试 PASS”；1.0 正式版必须 12/12。
- 自检：P-21 / P-21-v3 / deliver / 证据 / 报告内旧口径事件数与旧字数 0 命中（脚本动态拼接检测，不落字面量）。

### 4.2 AI 预生成披露（`src/legal-config.js` 原文，不改写）

```text
本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。
文本：事件卡、人物对话与叙述文本由生成式 AI 辅助起草，再由开发者逐条改写、审校。
图像：场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像，经人工挑选与后期处理。
音频：背景音乐与部分环境音为 AI / 程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆。
视频：开场动画为 AI 生成视频，经剪辑与画幅处理。
3D：后山秘境五景的场景、贴图与音效由代码程序化生成（非 AI 模型输出）；后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。
以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。
```

- 自检脚本从 `src/legal-config.js` 解析 `aiDisclosure` 后逐句比对；`OFFLINE.md`、`P-21-playtest-kit.md`、本文件与报告均逐句一致。

### 4.3 未清项（不隐去）

- W7 新增素材 **88 条 `BLOCKED`**：W7-B1 主视觉 12 条 + W7-B2 高光事件插画 60 条 + W7-B3 立绘/表情 16 条。
- 真人试玩 **0/5（BLOCKED）**：包内 `feedback-template.csv` 5 行 P01–P05 状态均为 `BLOCKED`；无任何模拟/预填/编造数据。
- 不得对外称全部素材已获商用授权；游戏未上 Steam；无发行商关系；不含联机/开放世界/多语言。

---

## 5. 复跑命令

```bash
# 1) 从线上 1.0-rc 静态构建重打离线包（不运行构建脚本）
python3 deliver/W7-F5/make_playable.py --site /tmp/lx-deploy

# 2) 自检并写入 manifest / SHA256SUMS
python3 deliver/W7-F5/verify_f5.py --write-evidence

# 3) 压缩包完整性
unzip -t deliver/W7-F5/lingxu-1.0-rc-playable.zip

# 4) 离线冒烟（解压后）
unzip -q deliver/W7-F5/lingxu-1.0-rc-playable.zip -d /tmp/w7f5-offline
cd /tmp/w7f5-offline/lingxu-1.0-rc-playable && python3 start.py --port 4175
```

---

## 6. 证据文件

| 文件 | 内容 |
|---|---|
| `manifest.json` | 包指纹、来源、裁剪清单、AI 披露、逐项自检 |
| `SHA256SUMS.txt` | zip 与全部交付/文档/证据的 sha256 |
| `verify-output.txt` | `verify_f5.py --write-evidence` 原始输出 |
| `zip-listing.txt` | `unzip -Z1` 全部条目 |
| `offline-check.json` | 离线冒烟逐页请求/错误统计 |
| `screenshots/offline-home-1440x900.png` | 离线包标题页截图 |
| `screenshots/offline-scenes-1440x900.png` | 离线包主游戏页截图 |
| `evidence.md` | 本文件 |
