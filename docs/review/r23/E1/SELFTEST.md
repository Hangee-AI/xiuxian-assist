# R-23 E1 试玩包 · 机器自测记录（非真人数据）

> 机器自测只验证「包能离线打开、走到首卡、玩一局到结算」；**不是真人试玩数据**，问卷/记录表一项未填。
> 真人记录：**0/5 待用户组织**。

## 1. 环境与输入

| 项 | 值 |
|---|---|
| 基线 | `origin/deliver/W8-INT2` @ `fb2852fbedc8c7a0f6f6525c2be71b679984fa83`（rc.3 候选树，非 lead 已发布正式包） |
| 构建 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` → `npm run build:all` → `python3 docs/review/r23/E1/tools/make_playable.py` |
| 被测对象 | `docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip` 解压后的目录（不是 stage 源目录） |
| 离线方式 | Playwright Chromium `context.set_offline(True)` 全程断网 |
| 浏览器 | Google Chrome 157（headless，`/opt/google/chrome/chrome`） |
| 视口 | 1440×900 |
| 协议 | `file://`（直接打开解压后的 `index.html`，与双击打开等价） |
| 自测脚本 | `tools/selftest.py` |
| 原始结果 | `selftest/selftest-result.json` |

## 2. 实际跑出来的结果

| 步骤 | 实际结果 | 证据 |
|---|---|---|
| 离线打开标题页 | PASS：页面标题「灵墟 · 仙途」，版本显示 `v1.0.0 · 存档只留本机`，`新开一世` 可见；MaShanZheng / Lingxu Serif 字体均 `document.fonts.check = true` | `selftest/01-title-1440x900.png` |
| 新开一世 → 山门全景 | PASS：进入 `panorama.html?first=1`；跳过开场后 3D 山门全景正常渲染，9 个热点（含「山门 · 叩门入宗」） | `selftest/02-panorama-1440x900.png` |
| 点山门热点 → 身份层 | PASS：真实鼠标点击「山门 · 叩门入宗」进入 `scenes.html?first=1`，弹出「第一世 · 启航」身份层 | JSON `identity` |
| 身份 → 首卡 | PASS：第一张事件卡为 `o_pick`「你从哪儿来」；自动化用时：点「新开一世」后 **10.86s**（从标题页加载起 12.79s） | `selftest/03-first-card-1440x900.png` |
| 玩一局到结算 | PASS：逐卡选择 + N 静修推进；共处理 **77 张事件卡**，走到第 84 年大限结算「大限 · 享年 84」，结算页标题/寿尽文案/人物/命格/命簿摘要/心魔三问记录均正常 | `selftest/04-ending-1440x900.png` |
| 外网请求 | PASS：全部 55 个请求均为 `file://`；`externalRequests = []`、`nonFileRequests = []` | `selftest-result.json` |
| 本地请求失败 | PASS：`failedLocal = []` | `selftest-result.json` |
| 控制台错误 / 页面异常 | PASS：`consoleErrors = []`、`pageErrors = []` | `selftest-result.json` |

> 自测中的自动化操作会用脚本点击热点/卡片（与真人操作路径一致，只是更快）；真人首卡用时请在现场用秒表实测并填入记录表。自测数据**不得**填入 5 人记录表。

## 3. 附带入口冒烟（非本轮 40 分钟核心路径）

| 页面 | file:// 离线结果 | 说明 |
|---|---|---|
| `petal2d.html` | PASS（标题/夜景正常，0 外网请求、0 console error） | 附带入口 |
| `dungeon.html` | 标题页可显示；`assets/dungeon/xianxia/manifest.json` 本地 fetch 被 Chrome file:// CORS 拦截（2 条 console error、无外网请求） | 剑狱为附录页；E1 核心路径不依赖；正式包由 lead 用本地服务/桌面壳承载时不受此限 |
| `shijing.html` / `yujian.html` | 无头 SwiftShader 下 3D 初始化超时，未完成整页验证 | 附带 3D 入口；未纳入 E1 核心链路；真机 GPU 由 lead 在第 2/3 批复测 |

## 4. 构建与 file:// 适配做了什么（不改源文件）

- 基线树 `npm run build:all` 成功（exit 0）。
- 只在打包 stage 内改动（源 `src/`、`index.html`、`scenes.html`、`vite.config.js` 未改）：
  - 入口 JS 以 esbuild 重打为经典 IIFE（`assets/app.js` / `scenes.js` / `pano.js` / `petal2d.js` / `shijing.js` / `yujian.js`），HTML 去掉 `type="module"` 与 `crossorigin`（Chrome file:// 会拦 ESM/CORS）；
  - 注入 `file://` 小 shim：本地 `fetch` 快速失败（让可选能力探测/音效回退干净降级，不产生控制台 CORS 噪音）；山门全景贴图 `gate-sphere.jpg` 内联为 data URL（WebGL 不接受 file:// 跨源图片）；
  - 体积：`npc`/`beasts` 共 63 张 PNG 转 WebP（q84，改写 JS 引用），`dungeon` 同名 WebP 已存在的 PNG/JPG 去重 175 个；剔除 R-21 已下线的 W7 ogg/sfx；按 `publish.sh` 白名单组包。
- 其余与 rc.3 候选树一致；不含 token/keystore/源码/上传逻辑。

## 5. 复测命令

```bash
python3 docs/review/r23/E1/tools/make_playable.py      # 需先在 fb2852f 树跑过 npm ci + npm run build:all
mkdir -p /tmp/r23e1/extracted && cd /tmp/r23e1/extracted && unzip -q /<repo>/docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip
python3 /<repo>/docs/review/r23/E1/tools/selftest.py /tmp/r23e1/extracted/lingxu-rc3-candidate-fb2852f /<repo>/docs/review/r23/E1/selftest
```
