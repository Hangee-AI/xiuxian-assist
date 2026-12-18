# REPORT W7-F3 · 落地页 2.0

> 2026-12-19 · W7-F3（P1，F 传播/包装轨）· 交付分支 `deliver/W7-F3` · 基线 `lingxu/integration@d769fbb`
> 已 `git fetch origin main` 读 `main@b348172` 的 `DISPATCH_W7_BRILLIANT.md` F3 卡面与 `RULINGS_2026-12-18`（含 R-18-08）。
> 素材来源：F2 商店页（`deliver/W7-F2 @ b84b42a`，10×1920 截图 + 口径）、F4 分享卡（`deliver/W7-F4 @ 475f8a6`，已在基线合入，3 样本卡）、W7-B1 主视觉（`docs/packaging/W7-gallery/`）；F1 预告片未到位（未等待），首屏循环用 1.0-rc 实拍静帧剪辑并明示。
> 范围：仅落地页 2.0 静态文件、文案文档、证据与交付副本；未改游戏源码/路由/存档 key；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署；未 push `integration` / `main`；未 force。

---

## 0. 三行结论

1. **落地页 2.0 已交**：`docs/store/landing.html` 重写，含 17.54 秒静音循环视频（无音轨）+ 一句话钩子 + 三卖点 + **8 张** 1920×1080 截图画廊 + 玩法 **3 步** + 试玩 CTA + **6 条** FAQ（时长/结局/AI/授权/配置/真人试玩）+ 披露页脚；`/` 路由与游戏源码未动。
2. **口径与合规对齐**：数字只用 R-18-08（717 / 265 / 44 / 42+46 / 244·190 / 322,508 / 117 / 实读 64·raw 59 / 含决策 79·raw 74 / 280 世 11/12 + out PASS / 1.0 必须 12/12）；AI 预生成披露 7 句逐字同 `src/legal-config.js`；页面出现 **88 条 BLOCKED**、**130 条 CLEAR**、**247 条 BLOCKED**、**真人试玩 0/5**；旧口径事件数/字数 **0 命中**。
3. **自检 PASS 61/61**：1440 / 390 / 1920 三视口 `scrollWidth == 视口宽`、无溢出元素、14 张图全载、console error 0、外部请求 0、视频 17.54 秒且无音轨、reduced-motion 回退与暂停/播放按钮可用。交付 `deliver/W7-F3`（23 文件，含 `manifest.json` / `SHA256SUMS.txt`）与证据 `docs/review/w7/F3/`。

---

## 1. 做了什么（对应 F3 卡面）

| F3 卡面 | 交付 |
|---|---|
| 首屏静音循环 15–20s 视频/动图 | `docs/store/media/landing-loop-1080p.mp4`：17.54 秒、1280×720 H.264、无音轨，由 W7-F2 实拍 1920×1080 静帧 + W7-B1 主视觉做慢推/交叉淡入（8 段 × 2.5s，0.35s 过渡）；首屏 `<video autoplay muted loop playsinline poster=...>`；页面诚实标注「静帧剪辑，非录屏；F1 到位后替换」；reduced-motion 显示静态主视觉；带「暂停/播放动效」按钮 |
| 一句话钩子 | 「十六岁上山，一年只够做一件事；欠下的账写在命簿上，到期会带着旧物找上门。」 |
| 三卖点 | ① 欠下的账，记着年份 ② 一年一格，寿元是成本 ③ 大限之后，进下一世（只写物件、动作、代价：三块灵石 / 一碗药 / 一枚旧铜钱 / 16 炉 / 80% / 3 回合 × 2 选 1） |
| 截图画廊 8 张 | S03 选择落账 / S02 舆图 / S05 到期回响 / S04 因果账 / S14 渡劫三问 / S06 命格 / S07 试炼斗法 / S08 丹道制符；全部 1920×1080，来自 F2 1.0-rc 实拍；未用 S01 标题图（线上标题页旧版本号） |
| 玩法 3 步 | ① 测灵根，翻命格 ② 每年选一件事，落一笔账 ③ 渡劫三问，结算大限；另附 F4 分享卡 3 样本（碑 / 雷 / 传） |
| 试玩 CTA | 主按钮 `https://xiuxian1-a10.pages.dev/`（2026-12-19 实测 HTTP 200，entry `index-zR0I_6LY.js`）；次按钮 `href="/"` 回同站游戏首页；Steam 愿望单 disabled 占位；试玩包未发布（W7-F5 制作中），不放假链接 |
| FAQ（时长/结局/AI/授权/配置） | 6 条 `<details>`：单世时长 / 结局覆盖 / AI 披露 / 素材授权 / 配置暂定表 / 真人试玩 0/5；summary 含「时长/结局/AI/授权/配置」 |
| 移动端 | 390×844 全页验收 `scrollWidth=390`、无溢出、图片全载；画廊单列、导航收起、按钮全宽；另附 390 实拍 2 张（事件卡 / 渡劫三问）与移动首屏/FAQ 截图 |
| 不破坏 `/` 路由 | 未改 `index.html`、`scenes.html`、`sw.js`、`vite.config.js`、`src/**`、路由与存档 key；落地页保持独立 `docs/store/landing.html`（建议挂 `/store/landing.html`，`/` 仍是游戏标题页）；页面提供 `href="/"` 链接 |
| 中文原稿 + 英文草稿 | `docs/packaging/P-31-landing-2.0.md` §5：按区块逐条给中文原稿 + English draft，英文全部标注「需母语润色（native-speaker polish）」；不作为多语言承诺 |

---

## 2. 改动文件与位置

| 文件 | 行号 / 位置 | 内容 |
|---|---|---|
| `docs/store/landing.html` | L1–L837（整体重写）；首屏 L427–L458；三卖点 L459–L499；内容体量 L500–L522；画廊 L523–L600；玩法 3 步 L601–L644（分享卡 L626–L643）；试玩 CTA L645–L672；FAQ L673–L748；页脚 L749–L803；动效脚本 L805–L834；响应式 L360–L400 | 落地页 2.0 |
| `docs/store/media/landing-loop-1080p.mp4` | 新增（17.54s / 1,963,410 B / 无音轨） | 首屏静音循环 |
| `docs/store/img/` | 新增 13 张（8 画廊 + 2 移动 + 3 分享卡）+ `keyart-title-16x9.jpg/.webp`；删除旧 1440×900 图与未引用副本（`keyart.jpg` 等 10 张） | 2.0 素材 |
| `docs/store/evidence/` | `landing-1440.png`、`landing-390.png`、`validation.json` 刷新 | 页面旁证据同步 |
| `docs/packaging/P-31-landing-2.0.md` | 新增，L1–L249 | 口径、来源、合规、中英对照、待定项 |
| `docs/review/w7/F3/` | 新增：`landing-1440.png`、`landing-390.png`、`hero-1920x1080.png`、`faq-open-1440.png`、`m-hero.png`、`m-faq.png`、`validation.json`、`SHA256SUMS.txt` | 验收证据 |
| `deliver/W7-F3/` | 新增：`landing.html`、`img/`（13 张 + 主视觉）、`media/`、`P-31-landing-2.0.md`、`verify_f3.py`（L1–L334）、`build-loop.py`（L1–L108）、`validation.json`、`manifest.json`、`SHA256SUMS.txt` | 交付副本（23 文件） |
| `docs/handoff/REPORT_W7-F3.md` | 本文件 | 报告 |

**未触碰**：`index.html`、`scenes.html`、`sw.js`、`vite.config.js`、`package.json`、`src/**`、`public/**`、`scripts/**`、`docs/packaging/L-02*`、W7 其他卡现有文件、`main` / `lingxu/integration`。

---

## 3. 怎么验（命令 + 结果）

```text
$ python3 deliver/W7-F3/verify_f3.py
W7-F3 verify: PASS 61/61
evidence: /workspace/lingxu/docs/review/w7/F3

$ ffprobe -v error -show_entries format=duration,size:stream=codec_name,codec_type,width,height \
    -of json docs/store/media/landing-loop-1080p.mp4
duration=17.541667  size=1963410
streams=[{codec_name:"h264", codec_type:"video", width:1280, height:720}]
（无 audio stream）

$ curl -sS -o /dev/null -w "%{http_code}" https://xiuxian1-a10.pages.dev/
200

$ ls docs/review/w7/F3
faq-open-1440.png  hero-1920x1080.png  landing-1440.png  landing-390.png
m-faq.png  m-hero.png  SHA256SUMS.txt  validation.json
```

| 视口 | scrollWidth / innerWidth | 图片 | 溢出元素 | console / page error | 外部请求 | 视频 |
|---|---|---|---|---:|---:|---|
| 1440×900 | 1440 / 1440 | 14/14 | 0 | 0 / 0 | 0 | 17.541667s，muted/loop/playsinline，首帧自动播 |
| 390×844 | 390 / 390 | 14/14 | 0 | 0 / 0 | 0 | 同上 |
| 1920×1080 | 1920 / 1920 | 14/14 | 0 | 0 / 0 | 0 | 同上（首屏截图） |

- 结构计数：`.pillar` 3、`.gallery-grid .shot` 8、`.step` 3、`details.faq` 6（summary 含时长/结局/AI/授权/配置）。
- 合规：`src/legal-config.js` `aiDisclosure` 7 句逐句命中；必含 717/265/44/42 + 46/244/190/322,508/117/64/59/79/74/280 世/11/12/12/12/88 条 BLOCKED/130 条 CLEAR/247 条 BLOCKED/0/5/预生成 全部命中。
- 旧口径数字：按数字边界检查 0 命中（脚本不输出旧值）。
- 无障碍：`prefers-reduced-motion: reduce` 下视频 `display:none`、静态主视觉 `display:block`、视频暂停；「暂停动效 / 播放动效」按钮点击后 `video.paused` 在 true/false 间切换。
- 校验脚本逐行输出见 `docs/review/w7/F3/validation.json`。

---

## 4. 证据与交付路径

- 证据（仓库内）：`docs/review/w7/F3/`
  - `landing-1440.png`（1440×900 全页）、`landing-390.png`（390×844 全页）
  - `hero-1920x1080.png`（1920×1080 首屏）
  - `faq-open-1440.png`（FAQ 6 条展开）
  - `m-hero.png` / `m-faq.png`（390 视口首屏 / FAQ）
  - `validation.json`（三视口指标 + 视频 ffprobe + 逐项 check + 证据文件 sha256）
  - `SHA256SUMS.txt`
- 交付（仓库内）：`deliver/W7-F3/`
  - `landing.html`、`img/`、`media/landing-loop-1080p.mp4`、`P-31-landing-2.0.md`、`verify_f3.py`、`build-loop.py`、`validation.json`、`manifest.json`、`SHA256SUMS.txt`
- 主文档（仓库内）：`docs/packaging/P-31-landing-2.0.md`
- 共享交付（bundle 等）：见 §7。

---

## 5. 口径与合规（硬约束核对）

| 约束 | 结果 |
|---|---|
| 数字只用 R-18-08 | 页面/文档只用 717 / 265 / 44 / 42+46 / 244·190 / 322,508 / 117 / 实读 64（raw 59）/ 含决策 79（raw 74）/ 12 类终局 / 280 世 11/12 + out PASS / 1.0 必须 12/12；旧口径数字 0 命中 |
| 去 AI 味 | 正文写具体物与动作（三块灵石、一碗药、一枚旧铜钱、16 炉、80%、3 回合 × 2 选 1、-3 灵石 / -1 年 +12 灵石）；无排比句、无总结口号（旧版「不止一页 / 不止于此」已移除） |
| 合规不隐 | AI 预生成披露 7 句（FAQ + 页脚）；88 条 BLOCKED（FAQ + 页脚 + CTA 状态列 + 底栏）；130 条 CLEAR；247 条 BLOCKED；真人试玩 0/5（FAQ + CTA 备注 + 底栏）；试玩包未发布 / Steam 未上线 / 价格日期主体发行商待定 |
| 不虚构 | 不改写为已上线；不写发行商关系；不写开放世界/联机/多人/多语言/全程配音；不造玩家反馈、推荐率、NPS；不放虚构下载地址/愿望单链接 |
| 中英对照 | P-31 §5 全量按区块给中文原稿 + English draft，逐处标注需母语润色 |

---

## 6. 已知限制 / 待 lead 定

1. **F1 预告片未到位**：首屏循环是 1.0-rc 实拍静帧剪辑（慢推 + 交叉淡入，页面已标「非录屏」）；F1 到位后替换为 15–20 秒静音片段即可，页面结构无需改。
2. **部署路径**：本卡只交静态文件、未部署；建议挂 `/store/landing.html`，`/` 继续由游戏标题页占用（页面已加 `href="/"` 入口）。域名/路径待 lead 定。
3. **版本号**：基线 `lingxu/integration@d769fbb` 的 `package.json` 仍为旧号，`origin/main` 为 `1.0.0-rc.1`，线上标题页页脚仍显示旧号；页面写「1.0-rc 候选（编号待 lead 统一）」，未使用 S01 标题截图；待统一后重拍/回填。
4. **分支合入**：W7-E1（30 高光）、B1/B2/B3/B4、F2 尚未合入 `d769fbb`；事件 717 按 R-18-08 + 用户 2026-12-19 口径；合入前对应条目不得标为已上线。
5. **合规待办**：W7 新增 88 条 BLOCKED、发布树 247 条 BLOCKED、Steam AI 披露回执（G-04）、法务签收；真人试玩 0/5 仍需用户组织 5 位真人回填（P-21）。
6. **英文草稿**：P-31 §5 英文仅对稿参考，需母语润色；不随页面发布，也不构成多语言承诺。
7. **首屏主视觉授权**：`keyart-title-16x9.webp` 来自 W7-B1，继承 B1 的 BLOCKED 状态，已在页面 FAQ/页脚披露。

---

## 7. Push 状态与共享交付

- 已推 `deliver/W7-F3` 到 `https://github.com/Hangee-AI/xiuxian-assist.git`（单次 push，未 force，未推 `integration` / `main`）：
  - 交付提交：`63b72fee2d3aac77c43c4d0eda04b58b618d9852`（`docs(W7-F3): landing page 2.0 + silent loop + evidence`）
  - `git ls-remote ... refs/heads/deliver/W7-F3` → `63b72fee2d3aac77c43c4d0eda04b58b618d9852	refs/heads/deliver/W7-F3`
  - 未出现 403；本报告状态更新作为后续文档提交（非 force）推送。
- token 只经临时 `GIT_ASKPASS`（Username → `x-access-token`，Password → token，先清 `credential.helper`）传入；未写入任何文件、报告、`.git/config` 或日志。
- 共享交付目录：`/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/W7-F3/`（`REPORT_W7-F3.md`、`P-31-landing-2.0.md`、`landing.html`、`validation.json`、`manifest.json`、`SHA256SUMS.txt`、`HANDOFF.txt`）。

---

## 8. 是否影响既有门禁

- **未运行** `release-check` / `build-*` / `vite` / `publish.sh`（按卡面边界）。
- **未改** `src/**`、`public/**`、`index.html`、`scenes.html`、`sw.js`、`package.json`、`scripts/**`、路由、存档 key、L-02 台账；静态落地页与证据文件不参与现有游戏构建脚本与运行时。
- 预期不影响既有游戏门禁与线上 `/` 路由；若后续把 `docs/store/` 挂到站点子路径，需由 lead 安排部署与复核，不在本卡范围。
