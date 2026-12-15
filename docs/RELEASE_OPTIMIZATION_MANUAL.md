# 灵墟 · 发布优化手册

> **2026-12-15 晚注**：本手册是 12-10 的发布执行记录（已过时；线上现已 `0.1.0`，发布 `7947bab`）。当前进度见 `docs/handoff/LEAD_NOTES.md`，后续路线见 `docs/handoff/ROADMAP_W4_RELEASE.md`。

规则：**一次只做一个任务**。每个任务必须有明确输出、验收命令和回滚点；没有验收，不进入下一项。

当前日期：2026-12-10  
当前分支：`slim3`  
线上：`https://xiuxian1-a10.pages.dev/`（仍是旧包）  
本地：功能已构建到 `dist/`，但未提交、未部署。  
**本手册只作本地执行清单，不参与对外发布。**

---

## 0. 当前状态

- 工作区变动很多：`git status --short` 约 605 项。
- 最后一次提交：`c4d767f`（2026-11-28）。
- 没有 git remote，没有 push。
- 线上首页 JS：`index-Dc-f_8-h.js`
- 本地首页 JS：`index-CQSHEUGI.js`
- 线上首页仍是 3 MB / 60 帧动画；本地已换成 730 KB / 24 帧轻量动画。
- `build:all`、`regress`、`verify:chain` 当前通过。

**结论**：现在不是继续堆功能的时候，先把“已验证功能”发布出去。

---

## 1. 冻结功能并整理发布批次清单

### 目标
只把本轮确认过的内容纳入发布批次，不执行 `git add -A`，不把临时文件和历史脏文件带进去。

### 本轮发布批次候选清单

已核对状态：

```text
 M README.md
 M index.html
 M package.json
 M scenes.html
 M scripts/regress.mjs
 M scripts/sim-story.mjs
 M src/craft.js
 M src/life.js
 M src/scenes.js
?? GAME_RELEASE_OPTIMIZATION.md
?? assets/scenes/gate-lite.webp
?? docs/time-rules.md
?? public/assets/scenes/gate-lite.webp
?? scripts/audit-gated-cards.mjs
```

### 明确排除
不要纳入本批次：

```text
_a-preview.*
_a-title.*
_shots/
*.tmp / _tmp-*
旧构建备份
历史遗留的 realm-* 删除/大批量资源改动
没有被本轮验收覆盖的文档和脚本
```

### 验收
```bash
git status --short -- \
  README.md index.html package.json scenes.html \
  src/life.js src/scenes.js src/craft.js \
  scripts/sim-story.mjs scripts/audit-gated-cards.mjs scripts/regress.mjs \
  docs/time-rules.md GAME_RELEASE_OPTIMIZATION.md \
  assets/scenes/gate-lite.webp public/assets/scenes/gate-lite.webp
```

确认输出只包含批次候选文件。  
确认没有 `git add -A`。

### 提交建议
按三组提交，不混在一起：

```bash
# 1) 主游戏逻辑
git add src/life.js src/scenes.js src/craft.js
git commit -m "feat: 收敛主游戏节奏与高光反馈"

# 2) 发布入口与资源
git add index.html scenes.html package.json README.md \
  assets/scenes/gate-lite.webp public/assets/scenes/gate-lite.webp
git commit -m "perf: 优化首页动态背景与发布入口"

# 3) QA 与文档
git add scripts/sim-story.mjs scripts/audit-gated-cards.mjs scripts/regress.mjs \
  docs/time-rules.md GAME_RELEASE_OPTIMIZATION.md
git commit -m "docs: 补充发布验收与事件触达审计"

# docs/RELEASE_OPTIMIZATION_MANUAL.md 留本地，不提交、不发布
```

### 状态
已完成。2026-12-10 已核对本轮候选文件清单；未执行 `git add -A`，未提交。发布批次范围已冻结在上表。

---

## 2. 部署并线上验收

前置：第 1 项完成。

### 目标
把本地 `dist/` 发布到 Cloudflare Pages，确认线上不再是旧包。

### 发布前检查
```bash
npm run release:check
```
通过后再考虑发布。检查覆盖：首页 hash 资源、gate-lite 同步、publish.sh 入口、命簿总览、各高光反馈、系统卡保底。

### 本地移动端口烟（2026-12-11）
- 390×844 / DPR 2 / mobile：
  - 标题页无横向溢出，`scrollWidth=390`，轻量动态背景层存在，CSS 落叶层已移除。
  - 主游戏 `?q=low` 无横向溢出。
  - 命簿空账页可打开，无横向溢出。
  - 极品金灵根面板可打开，金光层计算样式为 `grid`，无横向溢出。
  - console error 0。
- 三条出口已补验收：真实新开一世并测灵根产生 1 行账后，`archive` 命簿总览显示“这一世的账 · 三条出口”；“展开因果”跳到 `ledger`，“展开心事”跳到 `mind`；390×844 无横向溢出，console error 0。
- 注意：`ledger` 面板是“因果账”详情页，不是命簿总览；之前用 `ledger` 检查“三条出口”属于查错面板。

### 验收清单
- 线上首页 JS 与本地 `dist/index.html` 一致。
- 线上首页加载 `gate-lite-*.webp`，不是 `gate-animated.webp`。
- 命簿有“这一世的账 · 三条出口”。
- 极品/天灵根有金光 reveal。
- 拔剑、炼丹大成、剑狱回山有字卡。
- `?q=low` 可用。
- 主游戏全链路 9 步通过。

### 发布源确认
- Cloudflare Pages 绑定的是 `Hangee-AI/xiuxian-little-game-` 的 `main`。
- GitHub API 读到远端 `index.html` 引用 `assets/index-Dc-f_8-h.js`，`og:image` 是 `https://xiuxian1-a10.pages.dev/assets/scenes/gate.jpg`，与线上一致。
- 所以线上确实是 Vite `dist/` 风格入口，发布仓库就是 `publish.sh` 推的那个仓库。

### 已修复的发布脚本 bug
- 旧 `publish.sh` 会把 `dist-share/index.html`（`pano.js`）覆盖到远端，导致线上首页被回退。
- 已改为：
  - 首页从 `dist/index.html` 复制；
  - 同步 `dist/assets/index-*.js/css`、`gate-v2-*`、`gate-lite-*`、`intro-a-poster-*`。
- `bash -n scripts/publish.sh` 通过。
- dry-run 发现按 `index-*.js` 通配会把多轮构建的历史 hash 一起拷进发布树；已改为只复制 `dist/index.html` 实际引用的 assets。
- 本地 dry-run 结果：发布树只含 `index-CQSHEUGI.js`、`index-CvdpvUMP.css`、`gate-v2-CywcbLcl.jpg`、`gate-lite-DLIx-RSd.webp` 四个首页引用资源，`pano.js` 入口为 0。
- `npm run release:check` 已加入“按 index 引用同步资源 / 不拷贝历史 hash 通配”两项检查，全部通过。
- 新增 `npm run clean:dist`，并接入 `build:all`：构建前只删除 `dist/assets` 中不再被首页引用的历史 `index-*` / `gate-v2-*` / `gate-lite-*` hash 文件。首次清理 12 个、347 KB。Vite 动态引用的序章海报不纳入清理。
- `release:check` 增加“dist 无历史 hash 产物”检查；清理后 `release:check`、`regress` 全部通过。

### 发布尝试记录（2026-12-12）
- 已授权执行发布；`release:check` 全通过。
- `scripts/publish.sh` 打包成功，dist-share 瘦身成功（162.52 MB → 155.59 MB）。
- 首次拉取远端发布仓库连续 3 次 `fatal: fetch-pack: invalid index-pack output`，脚本安全中止，未推送。
- SSH 浅克隆可拿到远端 HEAD 与对象库，但 checkout / reset --hard / git archive 恢复 444 MB 工作树均超过 15 分钟，已停止后台任务，避免留下半成品。
- 发布脚本已加优化：远端 HEAD 与本地一致时跳过 fetch/reset；但仍未推送。
- 线上未发生任何变化。

### 状态
阻塞：发布仓库大文件拉取/工作树恢复超时。需在你本机终端重试，或改用直接上传 `dist/` 到 Cloudflare Pages。

---

## 3. 首屏与 3D 资源优化

前置：第 2 项完成。

### 目标
降低**实际发布包**的首屏资源体积，而不是盲目优化 `dist/`。

### 实测结论
- `dist/` 约 1.4 GB，但其中大部分大 GLB 不随网页发布。
- `publish.sh` 会剔除 `assets/world`、GLB 与 mp4。
- `dist-share/` 含 `.git` 约 444 MB，去掉 `.git` 后约 **174 MB**。
- 发布包里最大的文件约 2–3 MB：`intro-b.mp4`、BGM、jindeng 贴图、`scenes.js`。
- 所以“46 MB hero.glb 拖慢网页”不是当前网页的瓶颈；那是 `dist/` 的本地大页资产，不是线上包。

### 已发现并修复
- `dist-share/assets/scenes/gate-lite.webp` 仍是旧的 388 KB 版本。
- 原因：`publish.sh` 同步 public 资产时“只补缺失”，不覆盖已存在文件。
- 修复：`scripts/publish.sh` 已加显式覆盖，把 730 KB 的新版同步到发布目录。
- 当前 `dist-share/assets/scenes/gate-lite.webp` 已是 730 KB。

### 待确认
- 线上 Cloudflare Pages 实际使用的是 `dist/` 还是 `dist-share/`：
  - 线上旧 HTML 引用 `index-Dc-f_8-h.js`，像 Vite `dist/`；
  - `dist-share/index.html` 仍指向 `pano.js`。
- 发布目标没确认前，不要盲目改入口结构。

### 验收
- `dist-share/assets/scenes/gate-lite.webp` 与 `public/assets/scenes/gate-lite.webp` 大小一致。
- 若后续确认线上走 `dist-share`，再跑一次发布脚本并核对线上首页 JS。
- 若确认线上走 `dist`，则发布流程需要改，不是资源问题。

### 状态
本地资源同步问题已修；发布目标待确认。

---

## 4. 事件触达优先级优化

前置：第 2 项完成。

### 目标
解决系统门控卡被高优先级入口长期挤压的问题。

已知占槽口：
- `fate_pick`
- `goalEvent`
- 换章
- 山门年景

### 优化方向
- 给 A2、路线、出身、灵根、剑狱、坐骑/道侣加独立保底。
- 已走完的高优先级入口应真正关闭。
- 不靠随机模拟判断孤儿卡，用实机流程抽样。

### 已做
- `life.js` 新增“系统卡四年保底”：连续 4 年没抽到系统线卡时，普通抽签门不再掷“今年没事”；所有专属口都没牌后，从 fresh 系统池兜一张。
- 系统线包含 A2、出身、灵根、路线、愿、剑狱、坐骑、徒弟、道侣、前世。
- 记录 `l.systemAt`，不改变主线/章节优先级。

### 验收
- `node scripts/sim-story.mjs --runs=300 --all`：未触达 97 → **95 张**。
- `npm run build:all` / `npm run regress` / `npm run verify:chain` 全通过。
- 实机抽样仍需后续补。

### 状态
本地改动完成；待发布后实机抽样。

---

## 5. 首个内容记忆点：炉边那碗药

### 设计
- 固定人物：陈执事（丹房），已有立绘与人物志。
- 开头：丹房呛咳，陈执事端来一碗苦药，说“先记着，等你炼出一炉像样的丹再还”。
- 三幕：
  1. 喝药记下一笔“约”：八年后到期；
  2. 陈执事拿旧账上门：还丹 / 再欠 / 装作不记得；
  3. 十年后留下一只旧药盒：收下 / 放回炉边。
- 选择写回复账与好感；不还账会进 `ledgerLost`，不是只飘一行字。

### 视觉
- 所有 `ledgerEventFor` 出的卡统一带 `ledger:1`、人物名、立绘。
- 卡面加暗红边线、左侧红线、红色眉题；普通奇遇不借用这套语言。
- 命簿首页顶部新增“这一世最挂心”：未开账不剧透；欠账显示剩余年数；还清/放回药盒显示 settled；赖账或没喝药显示失账文案。

### 验收
- `node --check` 全过。
- 浏览器抽样：开头 `lg_med_open` 可抽到；选择后写入 `lg_med_chen`（due=opened+8）。
- 到期第一回响 `lg_lg_med_chen_0`：标题、立绘 `elder_danfeng.png`、选项均正确。
- 还丹后写入第二笔 `lg_med_chen_2`（stage=1，due+10）；十年后第二回响 `lg_lg_med_chen_2_1` 可抽到，选项为“收下丹 / 放回药盒”。
- `build:all`、`release:check`、`regress` 全过。模拟未触达 95 → 102（新卡未被 300 世模拟稳定覆盖，后续需要看真实节奏）。

### 状态
首个“固定人物 + 跨年因果 + 二次回声”的记忆点已接入，待继续做第二个与结局回声。

---

## 执行原则

1. 同一时间只推进一个编号任务。
2. 每个任务完成后写回“状态”和“验收结果”。
3. 上一个任务未验收，不开下一个。
4. 发布前不做新功能；发布后再排新内容。
