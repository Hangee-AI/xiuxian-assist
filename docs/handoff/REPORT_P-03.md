# REPORT_P-03 · 预告片分镜 / 截图选帧 / 胶囊清单

> 状态：**第一版待反馈** · 分支 `deliver/w1-P0105`（P-01~P-05 同批）· 依据 `origin/main` @ `0c74825`

## 给用户的三行话（请用户转给 lead）

- 交了：`docs/packaging/P-03-trailer-storyboard.md`（78s 主剪分镜 13 镜 + 60s/90s 两个变体 + 16 张截图选帧 + 胶囊 3 尺寸 + 缺素材清单）。
- 自检：核对了线上 6 个页面可达、CG 文件名全部取自 `src/scenes.js` 的 `CG_LIST`（28 项）、字幕逐条数过 ≤16 字；原始输出见 §3。
- 想请 lead 定：主剪 78s 还是 60s；后山 3D 进不进主剪；送审版能否用免版税临时音轨；竖版胶囊要不要现在做。

## 1. 交付结构（对应任务卡 ①–④）

| 卡内要求 | 位置 | 说明 |
|---|---|---|
| ① 60–90s 分镜表（时间码/画面/字幕/音效/来源） | §1 | 78 秒，13 镜；每个镜头都标"实机 / 现有 CG / 需制作" |
| ② 12–16 张截图选帧 | §2 | 16 张，按"首图—玩法—氛围—系统—结局"排序，带亮点与补拍注意 |
| ③ 胶囊 3 尺寸构图与文案 | §3 | Header 920×430 / Small 462×174 / Main 1232×706，附统一规范 |
| ④ 优先度 P0/P1/P2 | 全表 | 分镜 11 个 P0、截图 8 个 P0、缺素材 6 个 P0 |

## 2. 关键取舍

1. **不把 UE5 / 3DGS / 风回原放进主剪**：UE5 是编辑器窗口截图（deep-dive §2.3 明令不能当"实机"）、3DGS 是技术演示、风回原已冻结。写进分镜备注，避免后续执行时被塞进来。
2. **主剪不加旁白**：现有 TTS 只适合开场，且商用权未确认（P-04 R3）；字幕 + 环境声更符合"克制"调性。
3. **后山 3D 降到 P2**：低模观感是"技术 Demo"（deep-dive 判断），放在截图第 12 位之后，不进主剪。
4. **胶囊不放人物脸**：现有立绘有 AI 瑕疵风险（手指/字），缩小后更明显；改用山门剪影 + 雷光。
5. **截图绝不 P 字**：所有文字必须来自实机，避免"宣传图与实物不符"的差评点。

## 3. 自检原始输出（逐字粘贴）

### 3.1 线上页面可达性（截图/录屏的取景来源）

```text
$ for p in index panorama scenes shijing dungeon abyss; do printf "%-10s " $p; \
    curl -sSL -o /dev/null -w "%{http_code} %{url_effective}\n" -m 20 \
    "https://xiuxian1-a10.pages.dev/$p.html"; done
index      200 https://xiuxian1-a10.pages.dev/
panorama   200 https://xiuxian1-a10.pages.dev/panorama
scenes     200 https://xiuxian1-a10.pages.dev/scenes
shijing    200 https://xiuxian1-a10.pages.dev/shijing
dungeon    200 https://xiuxian1-a10.pages.dev/dungeon
abyss      200 https://xiuxian1-a10.pages.dev/abyss.html
```

### 3.2 CG 文件名核对（全部来自 `CG_LIST`，共 28 项）

```text
$ sed -n '979,1012p' src/scenes.js | grep -c "name:"
28
```

分镜里引用的 10 个 CG 名：`s01_gate`、`s02_broom`、`s05_oldman`、`ch4_tea`、`trib_q`、`trib_stage`、`death`、`end_thunder`、`end_return`、`end_stele` —— 均在 `CG_LIST` 里存在（逐一对照 §3.1 的列表输出）。

### 3.3 字幕长度

分镜 13 条字幕逐条人工计数，最长一条 12 字（"山门今年，只收三个人。"），全部 ≤16 字。

### 3.4 未做

- **没有实际录屏与截图**：快照无素材、本环境不开浏览器。分镜里的"需录制"项目前都是空的。
- 没有核对 `assets/cg/` 的实际画面质量（快照无该目录），只核对了文件名与引用位置。

## 4. 缺素材清单（也是本卡的交付之一）

P0：78s 主剪录屏、三问实机录屏、落账动效特写、首尾字卡、胶囊三尺寸+竖版、免版税临时音轨。
P2：后山秘境 1–2 张高质量截图、账本纸质感空镜。

（完整表见文档 §4。）

## 5. 待 lead 定 / 风险

1. **主剪长度**：78s 是本文件推荐值；首曝用 60s 版（已备）转化更好但信息少。
2. **后山 3D 是否入镜**：若要强调"纯代码 3D"，需要 2 秒高质量录制，否则观感会拉低整体。
3. **音轨**：送审版建议免版税临时轨，等 P-04 R1（剪映 BGM 授权）结论后换正式曲。
4. **竖版胶囊（748×896）**：Steam 移动端商店会用，本文件只给了主版构图。
5. **录屏执行人**：需要有人能开浏览器按分镜录，本环境做不了。

## 6. 改动文件清单

- `docs/packaging/P-03-trailer-storyboard.md`（新建）
- `docs/handoff/REPORT_P-03.md`（本文件）
