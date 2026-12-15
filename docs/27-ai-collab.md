# 两个 AI 同时改这个项目：分工与规则

## 一、两个仓库，别搞混

| 仓库 | 内容 | 谁写 |
|---|---|---|
| `Hangee-AI/xiuxian-little-game-` | **发布产物**（scenes.html / scenes.js / panorama.html / pano.js / assets）→ Cloudflare Pages 自动部署到 https://xiuxian1-a10.pages.dev | 只由 `scripts/publish.sh` 写；**任何人不要手改、不要直接 push** |
| `Hangee-AI/xiuxian-src` | **源码**（src/ docs/ scripts/ tools/ + 小图资产） | 两个 AI 都往这里推 |

本机源码目录：`C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu`

## 二、文件所有权（重要）

> 同一个文件两个人同时改，一定会互相覆盖。按下面的表动手。

### AI-A（lead）负责
- `src/scenes.js` 里 **年份与行动**相关：`doYear()`、`panelCave()`、`bindCave()`、`showYearChoice()`、`updateDock()`、`nextStepOf()`、`DOCK_ITEMS`、`playBreak()`、`showDeath()`
- `src/pano.js`：斗法接线（`openBattle` / `actBtnUse` / `renderBattleEnd` / `nextHint`）
- `src/arena.js`（斗法画面）、`panorama.html` 里 `#bt-arena` 相关 CSS
- `scripts/publish.sh`、`scripts/build-viewer-test.mjs`、`scripts/probe.mjs`

### AI-B（qodar）负责
- `src/life.js`：生涯、事件、关系、宗门、经济（**除了** `YEAR_POOL` / `pickYear` / `lineageGain` / `applyLineage`）
- `src/npc_pool.js`、`src/codex.js`、`src/sect.js`、`src/data_*.js`
- `src/scenes.js` 里**面板函数**：`panelFolk`、`panelBio`、`panelSect`、`panelCodex`、`panelShop` 等
- `scenes.html` 里人物栏、书册相关 CSS

### 谁都不许碰
- `dist/`、`dist-share/`（构建产物，手改必丢）
- `.publish-token`
- `public/assets/world/`（87MB 点云，已废弃）

## 三、每次改完的固定动作

```bash
export PATH="/c/Users/18007/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin:$PATH"
node --check src/*.js        # 语法
node scripts/build-viewer-test.mjs
node scripts/probe.mjs out.png --url 'http://127.0.0.1:5173/scenes.html?scene=map' --wait 2500
```

提交：**单一主题、小步**。不要一次提交十个改动——出问题时回滚不动。

## 四、发布

只有 `scripts/publish.sh` 会写发布仓库：

```bash
bash scripts/publish.sh "feat(x): 一句话说清改了什么"
```

它会：校验 → 构建 → 同步 4 个文件 → 同步 assets → commit → push（带 retry + rebase）。

**规则：谁改完，谁发布；发布要抢锁。**

`publish.sh` 从第 2 行开始就 `mkdir .publish.lock`（原子的），拿到锁才往下走：

- 抢到锁 → 构建、提交、push，结束后 `trap` 自动删锁
- 抢不到 → 说明对方正在发；等 12 秒再试一次，仍失败就退出（本次不发布，稍后重发即可）
- 锁超过 10 分钟视为上次崩溃残留，自动清掉

所以两个人可以同时改、随时发，**不会互相覆盖**。不用再约会话时间。

唯一要守的是：**发布前先 `git status`**，确认工作区里没有别人改到一半的文件（有人会在改 `src/scenes.js` 时先存草稿）。

## 五、已知坑（血泪）

1. **PowerShell 读写含中文的源码会毁文件** → 只用 write/edit 工具或 python。
2. `git push` 报 `unpack-objects failed` / `remote end hung up`：`git config http.postBuffer 524288000` 后重试。
3. 发布仓库 `.git` 一旦超过 200MB，Cloudflare 构建直接失败 → 别往发布仓库塞 `assets/world`、`*.glb`、`*.mp4`。
4. `scenes.js` 里没有 `panelBody` 变量（那是 `pano.js` 的），面板一律写 `panelRoot.innerHTML`。
5. 无头截图要 `--pause`，否则 3DGS 每帧数秒会让 `Page.captureScreenshot` 挂住。

## 六、发布是"最后一步"，不是"改代码的前置"

**源码改了就会影响游戏**——因为 `publish.sh` 是把 `src/` 打包成 `dist/` 再推上去的。
所以「不自己发布」不等于「改了没用」：

- 你在 `src/` 里改 → 文件立刻变了
- 谁下一次跑 `publish.sh`，就带上你所有的改动一起上线
- 只是**生效时间**由发布那一次决定

如果你想让改动马上生效而不等别人：`bash scripts/publish.sh "说明"` 会自己抢锁（`.publish.lock`），
抢不到就说明对方正在发，等 12 秒再试一次。**锁是原子的，两个人同时发不会互相覆盖。**

## 七、本地预览（不发布也能看效果）

```bash
node scripts/build-viewer-test.mjs
node scripts/serve.mjs          # http://127.0.0.1:5173/scenes.html
```

改一次 → 构建 → 刷新页面，循环很快。**预览不要发布**。
