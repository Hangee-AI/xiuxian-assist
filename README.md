# 灵墟 · 仙途

一个纯前端的中式修仙叙事游戏：标题页、山门全景、命簿事件、后山 3D 秘境、心渊试炼、风回原御剑、剑狱 2D 与烬灯均可独立进入。

存档在浏览器 `localStorage`，没有后端和账号。

---

## 快速开始

需要 Node ≥ 18。

```powershell
npm install
npm run dev
```

开发入口：

- 标题页：<http://localhost:5173/index.html>
- 山门全景：<http://localhost:5173/panorama.html>
- 命簿：<http://localhost:5173/scenes.html>

构建后本地预览：

```powershell
npm run build:all
npm run serve
```

`npm run serve` 固定打开 <http://127.0.0.1:5291/灵墟.html>，服务目录是 `dist/`。

---

## 当前入口

| 入口 | 内容 |
|---|---|
| `index.html` / `dist/灵墟.html` | 标题页、新开一世、命簿、设置 |
| `panorama.html` | 山门全景、入场视频、叩门 |
| `scenes.html` | 2D 命簿、事件卡、地图与各节点 |
| `backhill.html` | 后山 3D 枢纽 |
| `secret-realm.html` | 雾林 / 药谷 / 剑冢 / 雷泽四图秘境 |
| `abyss.html` | 心渊试炼塔 |
| `petal3d.html` | 风回原御剑 |
| `walk.html` | 3DGS 行走展示 |
| `dungeon.html` | 剑狱 2D |
| `jindeng.html` | 烬灯独立小游戏 |

`dist/灵墟.html` 是标题页单文件产物，当前约 **63 KB**；它不是整个游戏的全部资源，3D 子页仍从 `dist/assets/` 加载资产。

---

## 构建与验证

```powershell
# 全量构建
npm run build:all

# 只构建某个子页
npm run build:abyss
npm run build:backhill
npm run build:secret-realm
npm run build:petal3d
npm run build:jindeng

# 基准图回归 + 主链验证
npm run regress
npm run verify:chain

# 资源/秘境静态检查
node scripts/check-secret-realm.mjs

# 门控卡条件审计（剑狱/坐骑/道侣/徒弟/前世/A2）
npm run audit:gated

# 发布前一致性检查（hash 资源、入口、gate-lite、关键玩法）
npm run release:check
```

主要产物：

- `dist/灵墟.html`
- `dist/panorama.html`
- `dist/scenes.html` + `dist/scenes.js`
- `dist/backhill.html` + `dist/backhill.js`
- `dist/secret-realm.html` + `dist/secret-realm.js`
- `dist/abyss.html` + `dist/abyss.js`
- `dist/petal3d.html` + `dist/petal3d.js`
- `dist/walk.html` + `dist/walk.js`
- `dist/dungeon.html`
- `dist/jindeng.html`

根目录的 `abyss.html`、`petal3d.html`、`walk.html` 只用于直接调试；构建时会把对应 bundle 同步回根目录。

---

## 目录

```text
src/
  main.js              标题页、设置、存档槽
  pano.js              山门全景与入场
  scenes.js            2D 命簿与事件
  backhill/main.js     后山 3D 枢纽
  secret-realm/        四图 3D 秘境
  abyss/               心渊试炼塔
  petal3d/             风回原御剑
  jindeng/             烬灯
  audio.js / bgm.js    主游戏音效与曲库
  audio-bus.js         统一主/音乐/音效设置
  fonts.js             统一衬线字体注入
  loader-utils.js      GLTF / 二进制资源重试
scripts/
  build-*.mjs          各子页构建
  build-standalone.mjs 标题页单文件与资源清单
  probe.mjs            CDP 截图 / 控制台检查
  regress.mjs          基准图回归
  verify-main-chain.mjs 主链验收
public/assets/         运行期资产（GLB / 全景 / 音频 / 贴图）
assets/fonts/          Noto Serif SC 子集与 OFL 许可
dist/                  构建产物
```

---

## 调试参数

- `?q=low` / `?q=medium` / `?q=high`：子页画质档位。
- `?audio=1`：低画质下强制开声（风回原/秘境）。
- `?test=1` / `?debug=1`：部分子页暴露自动化探针。
- `?map=wuling|yaogu|jianzhong|leize`：秘境起始地图。
- `?reset=1`：重看山门入场。

---

## 已知限制

- 全部存档在 `localStorage`，换浏览器或清缓存会丢失。
- 没有账号、支付、联机和服务端存档。
- 外部 3D 生成 API 仍为本地 mock；真实密钥只能放服务端，不能进前端。
- 需要 WebGL；低画质会关闭部分后处理和音频。
- `dist-share/` 的单一发布源与发布链改造留到平台阶段。

优化进度与验收记录见 [GAME_RELEASE_OPTIMIZATION.md](GAME_RELEASE_OPTIMIZATION.md)。
