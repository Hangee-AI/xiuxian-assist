# 交给另一个 AI 的任务书：优化《灵墟》（网页修仙游戏）

> 把本文件内容直接贴给对方 AI，或让它先读：
> `C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu\docs\29-alt-ai-xiuxian.md`

---

## 1. 项目是什么

《灵墟》是一个**网页修仙游戏**，纯 HTML + JS（原生 ES Module + three.js），已经上线参赛。

- 线上地址：`https://xiuxian1-a10.pages.dev/scenes.html`（先打开玩 3 分钟）
- 主入口：`scenes.html`（开场 → 全景山门 → 白雾 → 宗门舆图 → 七个地点 → 各 2D 小游戏）

**核心循环**：测灵根 → 定宗门 → 每年做一件事（洞府六件事 / 出门走走 / 静修一年）→ 道行涨 / 破境 → 学丹方符方阵方 → 打妖兽（斗法）→ 渡劫 → 轮回（下一世带遗泽）。

---

## 2. 在本机哪里改（推荐）

```
工作目录：C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu\
```

**主要文件**：
| 文件 | 作用 |
| --- | --- |
| `scenes.html` | 主页面（舆图、面板、HUD、样式） |
| `src/scenes.js` | 主逻辑：场景切换、舆图热点、各 2D 面板、年份循环 |
| `src/life.js` | 境界 / 寿元 / 道行 / 事件池 / 未了的事 / 轮回 |
| `src/craft.js` | 炼丹、制符、阵法（方子学习与制作） |
| `src/duel.js`、`src/arena.js` | 斗法（三式剑击、蓄力、结算卡） |
| `src/codex.js`、`src/data_*.js` | 图鉴、事件与物品数据 |
| `src/pano.js` + `panorama.html` | 全景斗法页 |
| `src/vitals.js`、`src/power.js` | 气血 / 战力计算 |

**构建 / 预览 / 发布**（node 不在 PATH，用绝对路径）：
```bat
set NODE=C:\Users\18007\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe

%NODE% scripts\build-viewer-test.mjs        :: 构建 dist/
%NODE% scripts\serve-root.mjs               :: 本地预览 http://127.0.0.1:5191/scenes.html

bash scripts\publish.sh "feat(xxx): 改了什么"  :: 发布（会抢 .publish.lock，约 1 分钟生效）
```

---

## 3. 要不要给 GitHub 仓库？

**给线上地址 + 本机路径就够了**，仓库可以给，但要分清：

| 仓库 | 用途 | 给不给 |
| --- | --- | --- |
| `https://github.com/Hangee-AI/xiuxian-little-game-` | **发布产物**（dist：html/js/assets），Cloudflare Pages 从这里构建 | 可以给链接，但**不要给写权限**——直接 push 会覆盖发布产物 |
| `xiuxian-src`（私有） | 源码备份 | 需要 collaborative 权限才能看，通常不用给 |

**发布规则（必须告诉对方）**：
- 改完只能通过 `bash scripts/publish.sh "提交信息"` 发布，**不要手动 `git push`**
- 发布脚本会自动抢锁、瘦身、单提交推送，绕过它会破坏线上
- 两边同时改同一个文件会冲突：约定好分工（见第 5 节）

---

## 4. 任务目标（挑 1~2 个做深，别全做）

按优先级：

**A. 可玩性 / 反馈**
- 让「过一年」的每次点击都有明确收益与代价（现在是纯收益偏多）
- 破境演出已有（黑屏+雷+字卡），但**破境成功后缺少能力质变**：建议每境界解锁一个被动（如筑基=格挡、金丹=第二段剑、元婴=术法）
- 斗法：敌人出手前的预警不够明显；建议加地面红圈 + 音效

**B. 引导与目的感**
- 新玩家进舆图后不知道做什么：加一个 3 步引导（测灵根 → 去炼丹房 → 上渡劫台）
- 「下一步」提示目前是静态文字，建议做成可点击直达

**C. 内容量**
- 制符 / 阵法各补 4~6 张方子（现在符 6、阵 6，用户已同意扩充）
- 奇遇事件池：早年 25 张 + 因果链 14 张，可再加 20 张

**D. 表现**
- 场景背景图轮换已有；建议给关键面板加轻量动效（不是加装饰，是让反馈更明确）

---

## 5. 禁区（别碰）

1. **`D:\UE\` 目录、`realm-iso.*`、`src/realm-*.js`、`abyss.*`** —— 那些是 3D 实验，和这个 2D 游戏无关
2. **不要改 `scripts/publish.sh`** 的锁逻辑
3. **不要动 `.publish-token` / `.publish.lock`**
4. **不要用 PowerShell 改含中文的源码**（会毁编码）——用编辑器/写入工具，保持 UTF-8
5. 不要引入构建器（webpack/vite）或 npm 依赖，现在就是裸 ESM

---

## 6. 验收标准

1. `node --check src/*.js` 全部通过
2. `%NODE% scripts\build-viewer-test.mjs` 成功，`dist/scenes.js` 体积正常
3. 本地 `http://127.0.0.1:5191/scenes.html` 打开无 console 报错
4. 关键流程手动走一遍：开场 → 舆图 → 测灵根 → 炼丹 → 斗法 → 渡劫 → 轮回
5. 每改完一项，给一张截图 + 一句「改了什么、验证了什么」

---

## 7. 附：当前线上版本状态

- 图鉴系统（`src/gallery-data.js` + 命簿入口）
- 3D 实机截图背景轮换（8 个场景）
- 因果链三环（`src/data_chain.js` / `data_chain2.js`）
- 未了的事（`openThreads`）
- 斗法三式剑击 + 结算卡 + 低血警戒
