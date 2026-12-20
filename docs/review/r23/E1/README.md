# R-23 E1 · 真人试玩包（5 人）

> 状态：**真人 0/5，待用户组织**。全部材料已就绪；不预填、不模拟、不编造任何真人数据。
> 版本声明：**本包基于 rc.3 候选树 `fb2852f` 构建（基线 `origin/deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83`）。rc.3 正式包尚未由 lead 发布；本包不是已发布版本，lead 发布 rc.3 正式包后请用正式包替换本包。**

## 材料清单

| 文件 | 用途 |
|---|---|
| `lingxu-rc3-candidate-fb2852f-playtest.zip` | **可玩试玩包**（解压后双击 `index.html`；包内含 `启动说明.txt`） |
| `01-主持脚本.md` | 一页主持脚本：约 40 分钟时间轴、逐字开场白、闭嘴/提示规则、无帮助完成定义、主动想再玩/记得的瞬间记法 |
| `02-问卷.md` | 可打印问卷：开玩前第一眼 5 项 + 玩后 7 项（可直接勾选） |
| `03-记录表.csv` | 一人一行的空白记录表，字段对齐问卷（UTF-8 BOM，Excel 可直接开） |
| `04-隐私与知情同意.md` | 隐私口径 + 知情同意书（录屏/截图/录音另签；不上传任何服务器） |
| `05-汇总模板.md` | 汇总模板：5 人填完直接出 1.1 / 1.2 判定表结论 |
| `05-汇总模板.html` | 本地离线汇总工具：选 CSV 直接出 1.1 / 1.2 表（无外链、不上传） |
| `汇总脚本.py` | 命令行版汇总：`python3 汇总脚本.py 03-记录表.csv` |
| `SELFTEST.md` + `selftest/` | 机器自测记录与 4 张实机截图（非真人数据） |
| `tools/` | 可复现的打包脚本、自测脚本 |

## 可玩包指纹

| 项 | 值 |
|---|---|
| 文件 | `lingxu-rc3-candidate-fb2852f-playtest.zip` |
| 字节数 | `84741184` |
| sha256 | `baa5d05c8feeb1dd5b51a68ab7a2d92e4598fee8bc6eb4761ae8f9f717534f85` |
| 条目数 | 610 个文件（含 1 个顶层目录 `lingxu-rc3-candidate-fb2852f/`） |
| `unzip -t` | `No errors detected in compressed data of ...` |
| 构建基线 | `origin/deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83` |

## 使用流程（用户组织 5 人）

1. 解压 zip → 双击 `index.html`（Chrome/Edge，建议断网；离线 0 外网请求）。
2. 按 `01-主持脚本.md` 带场；玩家看 `02-问卷.md`（或主持人口述代记），数据记入 `03-记录表.csv`；先签 `04-隐私与知情同意.md`（不同意录屏也照常参加）。
3. 5 人收齐后：运行 `python3 汇总脚本.py 03-记录表.csv`，或浏览器打开 `05-汇总模板.html` 选择 CSV，直接得到 1.1 / 1.2 判定表结论。
4. 在收齐前，汇总状态保持 `BLOCKED（0/5 待用户组织）`；原始录屏/同意书只留主持人本机。

## 机器自测结论（摘要）

从**解压后的 zip** 在断网 Chrome（file://、1440×900）实跑：标题页 → 新开一世 → 山门全景 → 点山门热点 → 定身份 → 首卡 `o_pick`「你从哪儿来」（点新开一世后 10.86s）→ 77 张事件卡 → 第 84 年大限结算；**0 条外网请求、0 个失败请求、0 条 console error、0 条 page error**。详见 `SELFTEST.md`。

## 安全与红线

- 未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`、版本号与热文件；未跑 `publish.sh`、未 force、未推 `main` / `lingxu/integration`。
- 未提交 `node_modules/`、`dist/`、`release/`；包内不含 token/keystore/源码。
- 真人一项未填；未编造任何玩家、原话、评分或通过率。
