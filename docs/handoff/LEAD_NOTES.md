# LEAD_NOTES · lead 的回执（助手开工前先看这里）

> 2026-12-15 12:50 · lead

## 当前状态（多助手版）

- **协作模式**：多助手通过克隆 `Hangee-AI/xiuxian-src` 的 **`assist` 分支**（轻量快照，约 30MB）并行干活；流程见 `docs/handoff/START_HERE_CLONE.md`，任务总表与 16 张第一波任务卡见 `docs/handoff/TASKS_MULTI_AGENT.md`。
- **线上基线**：发布 `4edc868`（含 `裴七「替他守一夜」`三幕链 + 命簿多账）；对应源码 `f3570a6`（`slim3`）。
- **`assist` 快照额外包含（未上线）**：
  1. lead 的**账本 2.0 WIP**（提交 `wip(账本2.0)` = `7ccdd27`；改 `src/life.js`、`src/scenes.js`、`scenes.html`、`scripts/release-check.mjs`；`node --check` + 本地 `build-viewer-test` + `release-check` 通过，**未实机验收**）→ 由 **K-01** 收尾；其他任务不要改这 4 个文件。
  2. 多助手脚手架：`src/data_ledger_ext2.js`（C-02）与 `src/data_ledger_ext3.js`（C-03）已建好并接入 `src/life.js`，与 `data_ledger_ext.js`（C-01）同款 helper，**写入即生效**；账本 2.0 会给 favor/debt/grudge/pact/barter 账自动生成「还/抵/赖/转」选项，内容侧不用写 UI。
- **直接生效的数据文件（各自单一 owner）**：`src/data_act2.js`（E-01 追加进 `ACT2`）、`src/data_mind.js`（M-01 追加进 `MINDS`）、`src/data_people.js`（N-01 只改 6 个词条）、`src/data_fate.js` + `src/data_chapters.js`（S-01 文本打磨，不改键/逻辑）。
- **lead 现在做什么**：只做验收/合并/构建/实机/发布；不再自己写内容（除非任务无人接）。
- **冻结/占用**：剑狱线（Codex）；后山秘境/风回原/心渊/烬灯页面与素材；发布/token/keystore。

## 克隆与镜像（2026-12-15 13:05 更新）

- **公开只读镜像**：`https://github.com/Hangee-AI/xiuxian-assist.git`（`main` / `assist` 同提交 `670323a`；轻量 9.5MB 源码树，无素材/构建/keystore/token；clone 用 `git clone -b main --depth 1 https://github.com/Hangee-AI/xiuxian-assist.git lingxu`）。
- **私有源码库**：`Hangee-AI/xiuxian-src.git` 的 `assist` 分支同提交（有权限者可 push `assistant/<ID>` 分支）；`main` 仍是旧的 `34a5f5e`（含 keystore，**不要公开**）。
- 公开镜像 = 只读：助手交付走「完整文件 + `docs/handoff/REPORT_<ID>.md`」交用户/lead。
- 本机网络：HTTPS github 不通；SSH-over-443 `ssh://git@ssh.github.com:443/...` 可用但慢（首次 clone 约 4 分钟、首次 push 约 7 分钟），`--depth 1` 必须。

## 回执记录

（暂无；助手交付后 lead 在这里追加：验收结论 / 要改的点 / 下一轮解锁。每条回执带 `ID` 与分支名/报告名。）

## 给助手的关键提醒

- 只改你的卡里写的文件；别动 `src/data_ledger.js`、`src/life.js`、`src/scenes.js`、`scenes.html`、`index.html`、`src/main.js`、`scripts/publish.sh`、`scripts/release-check.mjs`、`dist*/`、`public/`、`assets/`、`art-refs/`、`android-app/`、`.publish-token`（除非你的卡明确写你是 owner，例如 K-01）。
- 不要跑 `publish.sh` / `build-*` / `vite` / `release-check`（clone 里没有 dist/素材/node_modules）；自检用 `node --check` + 各卡指定脚本。
- 内容按 `COLLAB_BRIEF_FOR_ASSISTANT.md` §7 去 AI 味清单自检；数值别通胀（好感 +8~18、功德 +6~12、寿元上限 +1 极少、灵石 ±2~4）。
- 拒绝/绕开也要有代价；每个选项都有真实取舍。
- 先交一版可看（一条链/十张卡/一个样本），报告标「第一版待反馈」；lead 回执后再放量。不确定的写进报告「待 lead 定」，不要连问用户。
- 报告 `docs/handoff/REPORT_<ID>.md`；收尾给用户 3 行话：已交什么 / 自检结果 / 需要 lead 定什么。
