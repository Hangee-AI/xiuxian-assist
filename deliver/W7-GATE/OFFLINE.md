# 离线说明 · 灵墟 v1.0.0-rc.1 试玩包

> 包名：`lingxu-1.0.0-rc2-playable.zip`（解压目录 `lingxu-1.0.0-rc2-playable/`）
> 构建基线：`Hangee-AI/xiuxian-assist` 的 `lingxu/integration@746dfc62f9389c81746b8a730dacdd4da16f9138`（LX-INT27，W7 全部 46 张卡 + 补给卡已合，`package.json` 版本 `1.0.0-rc.1`）。
> 指纹：`entry_js = assets/index-D2QucCYV.js`；`scenes.js sha1 = 5a3f1a00bf2937f8e8185aff3bbd47f014b1bfe2`（730,393 B）；`dist/` 共 **224 个文件、29,169,239 B**；zip 文件数 / 字节数 / SHA-256 以 `deliver/W7-GATE/pack-meta.json` 为准。
> 用途：5 人首轮真人试玩（15 分钟场）的离线包；线上地址 <https://xiuxian1-a10.pages.dev/> 仍为 0.4.0、未发布 rc.1，本轮以离线包为准（线上地址未在本包复验）。

---

## 1. 怎么离线启动

1. 解压 `lingxu-1.0.0-rc2-playable.zip`。
2. 进入解压出来的 `lingxu-1.0.0-rc2-playable/` 目录。
3. 主持人运行：

```bash
python3 start.py
```

   - 脚本只监听本机 `127.0.0.1:4173`，并尝试自动打开浏览器；它会把 `dist/` 作为站点根目录。
   - Windows 没有 `python3` 命令时，可双击 `start.bat`（会尝试 `py -3 start.py` 或 `python start.py`）。
   - 端口被占用时：`python3 start.py --port 4174`。
   - 不想用脚本时，可进入 `dist/` 目录运行 `python3 -m http.server 8080`，再打开 <http://127.0.0.1:8080/>；玩家本人不需要安装 Node、npm 或 Python。
4. 浏览器打开 <http://127.0.0.1:4173/>。推荐桌面版 Chrome 或 Edge，视口 1440×900 或 1920×1080，缩放 100%。
5. 不要直接双击 `dist/index.html`：`file://` 协议会限制模块加载、`localStorage` 与离线缓存，必须经本机 HTTP 服务打开。
6. 断网后刷新一次验证离线：页面、脚本、图片、音频均来自本目录 `dist/`，不需要外网。若断网后出现缺失，请记录时间与画面并联系 lead。

---

## 2. 本版变化与已知限制（测试前看一遍）

- 本包由 **LX-INT27 后的 `lingxu/integration@746dfc6`** 重新构建，含 W7 全部 46 张卡 + 补给卡（B8F 主视觉、K1 包体瘦身、CX 图鉴口径、SS 商店图晚于旧 W7-PK 的改动）。
- 标题页页脚与设置页版本显示为 **`v1.0.0-rc.1`**（已在本包内实测）；不再是 `v0.4.0`。
- 首张事件卡在启动后 30 秒内出现（本包离线实测；模型口径 19.5 秒，见 `docs/handoff/REPORT_W7-GATE.md`）。
- 命格翻牌（W7-A4）、年度行动卡 2.0（W7-D4）、破境演出（W7-D5）、结局终章页（W7-E2）均已打开验证可正常进入与关闭。
- 图鉴页数字为 **旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列**；不再出现 317 / 263。
- 本包 `dist/` 为 224 个文件、29,169,239 B；压缩包 ≤60MB，并已由 `slim-dist` 剪枝与重压。
  - 为控制包体，部分场景/立绘有同名 WebP 时只保留 WebP，且旧哈希入口包只保留当前 HTML 引用的文件。Chrome/Edge 已实测可加载；Safari/Firefox 与旧浏览器未逐一验证。
- 本包不含录屏软件、不含账号系统；游戏无联机、无内购、无广告、无遥测。存档只在浏览器 `localStorage`（主键 `lingxu.save.v1`），清缓存/换浏览器会丢失。
- 本包没有实时 AI 调用；所有 AI 参与内容都在发售前生成完毕（见 §4）。

---

## 3. 数字口径（W7-GATE 本包实测复跑）

- 内容量：事件卡 **755**、心事 **265**、人物 **44**（人物栏 27 / NPCS 11）、账本开头 **68**、回响链 **72**、主线 4 章 54 节点；`src/data_*.js` 中文 **385,679 字**（97 文件）。
- 图鉴：旧册 10 类 **244** 项（去重 **190**）＋ 新玩法 6 类 **73** 项单列。
- 节奏（40 世，seed 20261216）：中位 **129 卡**；纯读 **77 分**（实读 80 分）；含决策 **95 分**（实读 98 分）；重复 **0.04%**（2 / 5,087）；空档年 0。
- 结局：280 世（7 seed × 40）**12/12**；合并最高单类 **11.43%**（雷/账各 32/280）；**单 seed 最高单类 22.5%**（seed 1 雷 9/40，超过 17.5% 上限，待 lead 定口径）；默认 seed 40 世 **10/12**（缺 out、demon，如实披露）。
- 门禁：`metrics:gate` 硬门槛 **18/24 PASS / 6 FAIL**（见 §7），`release:check` 60 PASS / 0 FAIL。

---

## 4. AI 预生成披露（`src/legal-config.js` 原文，不改写）

```text
本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。
文本：事件卡、人物对话与叙述文本由生成式 AI 辅助起草，再由开发者逐条改写、审校。
图像：场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像，经人工挑选与后期处理。
音频：背景音乐与部分环境音为 AI / 程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆。
视频：开场动画为 AI 生成视频，经剪辑与画幅处理。
3D：后山秘境五景的场景、贴图与音效由代码程序化生成（非 AI 模型输出）；后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。
以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。
```

---

## 5. 授权与试玩状态（不隐去）

- W7 新增素材 **88 条 `BLOCKED`**：W7-B1 主视觉 12 条 + W7-B2 高光事件插画 60 条 + W7-B3 立绘/表情 16 条。平台生图条款、生成记录与 Steamworks AI 披露回执补齐前保持 `BLOCKED`。
- 不得对外称“全部素材已获商用授权”或“BGM 已清权”。
- 真人试玩 **0/5（BLOCKED）**：本包只提供试玩载体与空白反馈表，未收到任何真人记录，不预填、不编造。
- 游戏尚未上 Steam；价格、发售日、运营主体、发行商、联系邮箱均待 lead/用户定；不写发行商关系，不写开放世界、联机、多语言。
- 内容提示：含打斗、生死、离别与旧伤情节，建议 12 岁以上；未成年人请在监护人陪同下游玩。

---

## 6. 反馈与隐私

- 试完请填 `FEEDBACK.md`，或把 `feedback-template.csv` 对应编号行交回主持人；不要写真实姓名、手机号或社交账号。
- 反馈只用于内部改进，不用于宣传，不提供给第三方。
- 录屏/截图/录音只在另行签字同意时进行；不同意也可参加，只做文字记录。

---

## 7. 本包对应的 W7-GATE 门禁摘要

- `release:check`：**60 PASS / 0 FAIL**（exit 0）。
- `test-endings`：107 PASS / 0 FAIL；`test-first-hour`：88 PASS / 0 FAIL / 1 WARN（既有 Ⅲ-7）。
- `test-codex`：80 PASS / 0 FAIL；`test-first-card`：10 PASS / 0 FAIL（模型首卡 19.5s）。
- `sim-pace --runs=40`：中位 129 卡 / 纯读 77 分 / 含决策 95 分 / 重复 0.04% / 空档年 0。
- `metrics:gate`：18/24 硬门槛 PASS，6 项 FAIL：`content.events 755≠687`、`content.ledger_openers 68≠42`、`content.echo_chains 72≠46`、`content.data_cjk_chars 385,679≠322,508`、`pace.visible_incl_decision_minutes 98∉70–95`、`reach.openers_coverage_pct 97.1≠100`。
- 详细证据：`docs/handoff/REPORT_W7-GATE.md`、`docs/review/w7/GATE/`。
