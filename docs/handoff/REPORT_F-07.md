# REPORT_F-07 · 合规补证（A-21 风险缺口清单 + 台账补录）

> 任务：W4 第三轮 **F-07**（P2，可与他人并行）
> 分支：`deliver/F-07`
> 基线：`origin/main` @ `e9d7e94`（`e9d7e94a469085b21380fee9f92cfaff6c955528`，2026-12-16 clone）
> 性质：**只改文档，不碰代码**。未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署、未 push main。
> 分工：P-24 做完整台账（`P-24-rights-ledger.md`），本卡只做 **A-21 风险缺口清单 + 台账补证**，两份不重复。

---

## 1. 目标与结果

| 目标 | 结果 |
|---|---|
| 把「需要 user / lead 提供」的部分单独拆成一张清单 | 新建 [A-21-user-provided-list.md](../packaging/A-21-user-provided-list.md)，**26 条**，含「资产 / 需要什么材料 / 影响哪个平台审核项 / 风险等级」 |
| 把仓库里其实能确认的来源全部补进台账 | 更新 [A-21-rights-ledger.md](../packaging/A-21-rights-ledger.md)：**新增 4 条台账条目、修订 12 条、新增 12 行文件级旁证、新增 3 条风险** |
| 每资产能回答「哪来的 / 能不能商用 / 要不要署名」 | 台账四列齐全；答不出的统一进待提供清单，不写「已授权」 |
| 不虚构授权状态 | 未确认项由 **33 → 35**；新增项全部标「未确认」，只把 MIT / EULA / 条款原文写成「可点证据」 |

---

## 2. 改了什么

| 文件 | 动作 | 说明 |
|---|---|---|
| `docs/packaging/A-21-rights-ledger.md` | 更新（v2） | 基线改 `e9d7e94`；新增 §2.3 文件级旁证；新增 I-13 / I-14 / D-21 / D-22；重写 D-20；修订 I-04 / I-07 / A-06 / A-12 / A-13 / A-20 / D-14 / D-19 / F-01；风险表 +R11–R13；§6 / §7 / §8 / §9 / §10 同步 |
| `docs/packaging/A-21-user-provided-list.md` | 新建 | 提料单：P0 四类 + 新发现三类 + P1 声明类 + 汇总表 + 降级方案 |
| `docs/handoff/REPORT_F-07.md` | 新建 | 本报告 |

未改：`src/**`、`*.html`（含 `dungeon.html`）、`package.json`、`package-lock.json`、`pnpm-lock.yaml`、`README.md`、`docs/packaging/P-*.md`。

---

## 3. 本轮补进台账的 4 条（新发现）

> 这 4 条是 A-21 v1 没覆盖、但仓库有代码/脚本证据的项。全部标「未确认 / 部分确认」，没有一条写成「已授权」。

| 编号 | 条目 | 证据 | 判定 |
|---|---|---|---|
| I-13 | 剑狱 `dungeon.html` 内 **40 张 WebP（data URI）+ 5 张 CG**，由 **Meowa** 生成 | `dungeon.html` 40 个 `data:image/webp;base64`；`scripts/build-meowa-manifest.py`；`scripts/embed-meowa-art.py` | 未确认（账号 / 套餐 / 日期全无；Meowa 免费档不可商用，付费档可商用无需署名） |
| I-14 | 风回原 `petal3d` 5 个 GLB，其中 3 个由 **Fab / Megascans 烘焙** | `src/petal3d/assets.js:23`；`scripts/bake-mega-glb.mjs:15-19`（`beech` / `rocks` / `grass`） | 部分确认（脚本可复现；Fab 订单缺） |
| D-21 | **pixelfx**（MIT）随 `dungeon.html` 发布 | `scripts/build-pixelfx.mjs:60-70`；`dungeon.html:15007-15009`；`scripts/fetch-pixelfx.mjs` | 部分确认（MIT 属实，但只有一行注释，无版权行 / 许可全文） |
| D-22 | **双 lockfile 不一致**：`package-lock.json` + `pnpm-lock.yaml` | `pnpm-lock.yaml:1-20`；两份都无 `electron` / `electron-builder`；aholo 版本不同 | 未确认（上架前需定一份为准） |

另有一处**重要纠错**：A-21 v1 把 Fab / Megascans 判为「只是采购清单」，本轮确认**15 个包实际在用**（`src/secret-realm` 31 处、`src/backhill/main.js:2212`、`scripts/build-jindeng.mjs:33-34`、`bake-mega-glb.mjs`），D-20 从「部分确认」升级为「未确认」。

---

## 4. 文件级旁证（本轮最硬的一条）

`scripts/slim-manifest.json` 是发布瘦身脚本的产物记录，能证明「打包时这些文件在 / 不在」：

| 文件 | out（字节） | 结论 |
|---|---:|---|
| `bgm-1..5` | 1,453,004 / 2,212,172 / 1,738,988 / 1,474,604 / 743,948 | 有实际文件 |
| `bgm-6.mp3` | **2,620,021** | 与下行同值 |
| `assets/music/tiyuan-01.mp3` | **2,620,021** | **`bgm-6` 疑为心渊曲副本，不是独立第 6 首** |
| `assets/music/battle.mp3` | 无条目 | 心渊战斗层可能未随包 |
| `intro-amb.mp3` | 768,670 | 有文件 |
| `intro-a-full` / `intro-b-full` / `intro-a-1..3` / `intro-b-1..3` | 无条目 | **打包时 8 个旁白文件都不在发布目录** |

配合代码可确认：`src/pano.js:1879,1891` 只调 `playVoice('intro-*-full','')`，回退 `speak('')` 是空串；6 个分句文件全仓库 **0 处引用**。因此「线上有配音」目前**无法证明**，只能证明「字幕 + 系统语音回退」。这一条不改变授权风险，但改变了对外口径。

---

## 5. 改前 → 改后指标

| 指标 | 改前（A-21 v1） | 改后（F-07） | 说明 |
|---|---:|---:|---|
| 未确认项 | 33 | **35** | +I-13（Meowa）、+D-20（Fab 实际在用） |
| 台账条目（编号行） | F 17 / A 23 / I 12 / D 20 | F 17 / A 23 / **I 14** / **D 22** | 新增 I-13、I-14、D-21、D-22 共 4 条 |
| 新修订的既有条目 | — | **12 条** | F-01、A-06、A-12、A-13、A-20、I-04、I-07、D-14、D-19、D-20、R4、R9 |
| 文件级旁证 | 0 | **12 行** | §2.3 `slim-manifest` 表 |
| 风险条数 | 10 | **13** | +R11 Fab 档位、+R12 Meowa 档位、+R13 AIGC 标识 |
| 「待提供」条目 | 未单列 | **26** | 21 高 + 5 中 |

---

## 6. 待用户提供表（26 条）

> 与 [A-21-user-provided-list.md](../packaging/A-21-user-provided-list.md) §4 同表。平台审核项缩写：**S-AI**＝Steam 内容调查（生成式 AI 披露）；**S-素材**＝Steam 商店页素材审核；**DMCA**＝版权投诉 / 下架；**AIGC**＝中国大陆分发 AIGC 标识；**3PL**＝随包第三方许可声明。

| # | 资产 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|
| 1 | `bgm-1.mp3` | 曲名 + 剪映会员/单曲凭证 + 商用条款快照 + 导出日期 | S-AI / DMCA | 高 |
| 2 | `bgm-2.mp3` | 同上 | 同上 | 高 |
| 3 | `bgm-3.mp3` | 同上 | 同上 | 高 |
| 4 | `bgm-4.mp3` | 同上 | 同上 | 高 |
| 5 | `bgm-5.mp3` | 同上 | 同上 | 高 |
| 6 | `bgm-6.mp3` | 来源说明 + 是否等同 `tiyuan-01`；否则按上补 | 同上 | 高 |
| 7 | `battle.mp3`（主曲库） | 同 B-1 + 是否实播说明 | 同上 | 高 |
| 8 | `ending.mp3` | 同 B-1 | 同上 | 高 |
| 9 | `music/tiyuan-01.mp3` | 来源 + 授权/生成记录 + 平台条款 | S-AI / DMCA | 高 |
| 10 | `music/battle.mp3` | 同上 + 是否随包 | 同上 | 高 |
| 11 | `intro-a.mp4` | 原始带水印母版 + 账号/日期/任务 id + 条款 + 去标识依据 | S-AI / S-素材 / AIGC | 高 |
| 12 | `intro-b.mp4` | 同上 | 同上 | 高 |
| 13 | pano 22 张 | 逐张清单 + 原始带水印图 + 账号/条款 + 去标识依据 | S-AI / S-素材 / AIGC | 高 |
| 14 | Aholo 5 节点 GLB（gate/alchemy/sword/realm/tribulation） | 逐件 taskId + 账号 + Aholo 条款 | S-AI | 高 |
| 15 | hero 及变体 GLB | 3 个 taskId（4876237 / 4876364 / 4876622）+ 派生关系 + 动作片段来源 + 条款 | S-AI | 高 |
| 16 | tower / tower-low GLB | taskId + 概念图来源 + 条款 | S-AI | 高 |
| 17 | `textured (n).glb` 20 件 | 下载页 URL + 授权类型 + 是否 AI + 逐件用途 | S-AI / DMCA / 3PL | 高 |
| 18 | 心渊 9 件 GLB | 逐件来源 + 与 textured 批次映射 + 条款 | S-AI / DMCA | 高 |
| 19 | petal3d 5 件 GLB | Fab 订单（3 件）+ 另 2 件来源 + 是否随包 | 3PL / DMCA | 中 |
| 20 | TTS `-full` 2 个 | 是否存在 + 服务/音色 + 账号 + 商用条款 | S-AI / DMCA | 高 |
| 21 | TTS 分句 6 个 | 是否生成 / 是否随包 | 同上 | 中 |
| 22 | Fab 15 包 | 逐包订单 + 许可档位（Personal / Professional）+ 额外限制 | 3PL / DMCA | 高 |
| 23 | Meowa 40 图 + 5 CG | 账号 + 套餐档位 + 生成记录 + 参考图授权 | S-AI / S-素材 / AIGC | 高 |
| 24 | pixelfx | 上游 commit + LICENSE 全文 + 版权行 | 3PL | 中 |
| 25 | 字体 OFL | 子集化参数 + OFL 全文 + 随包清单 | 3PL | 中 |
| 26 | 项目 LICENSE / EULA / 隐私 / 三方声明 / 试听 / lockfile | 见清单 §3 S-1..S-5 | S-素材 / 3PL | 中 |

---

## 7. 复跑命令与输出

```bash
# 1) 基线
git clone https://github.com/Hangee-AI/xiuxian-assist.git
cd xiuxian-assist && git rev-parse HEAD
# e9d7e94a469085b21380fee9f92cfaff6c955528

# 2) 曲库映射（7 项，无 bgm-6）
grep -n "JOBS\|11月9日\|战斗\|结束语" scripts/make-bgm-library.py

# 3) 文件级旁证（bgm-6 与 tiyuan-01 同字节；旁白无条目）
python3 - <<'PY'
import json
d=json.load(open('scripts/slim-manifest.json',encoding='utf-8'))
for k,v in d.items():
    if 'dist-share/' in k and any(x in k for x in ['voice/bgm','music','video','voice/intro']):
        print(k.replace('dist-share/',''), v)
PY

# 4) 旁白代码路径（只找 -full；分句 0 引用）
grep -n "playVoice\|intro-a-full\|intro-b-full" src/pano.js
grep -rn "intro-a-1\|intro-b-1" src/ *.html | wc -l   # 0

# 5) Fab 实际在用（15 包）
grep -rho "mega/[A-Za-z0-9_-]*" src/ scripts/ | sort -u

# 6) Meowa 内嵌图
grep -o "data:image/webp;base64" dungeon.html | wc -l   # 40
grep -o "cg_prologue" dungeon.html | wc -l              # 1

# 7) pixelfx
grep -n "patch-gg" dungeon.html scripts/build-pixelfx.mjs

# 8) NPC 口径
python3 - <<'PY'
import re
s=open('src/npc_pool.js',encoding='utf-8').read()
b=s[s.find('NPC_POOL'):]
print(len(re.findall(r"id:\s*'",b)), len(set(re.findall(r"file:\s*'([^']+)'",b))))
PY
# 90 85

# 9) 表格结构（无错列）
# 见本轮本地检查：两份文档 bad tables = 0
```

未运行：`build-*`、`vite`、`release-check`、`publish.sh`、任何浏览器实机。原因：本卡是文档卡，且 clone 无素材 / `dist` / `node_modules`。

---

## 8. 残留 / 风险

1. **文件层仍不可核验**：仓库没有 `public/` / `assets/` / `dist/`，所有 `.mp3` / `.mp4` / `.glb` / `.webp` 实体都不在快照；本轮只能做到「代码引用 + 脚本 + 发布清单字节数」层。
2. **`bgm-6` 仍未定**：字节数与 `tiyuan-01.mp3` 相同只能算强线索，不能证明同一文件；需完整工作区做 sha256 比对。
3. **`-full` 是否存在仍未定**：本轮只能证明「发布目录里没有」；若完整工作区有，TTS 条款风险立刻回到 R4。
4. **Fab 15 包**：只确认「在用」，不能确认「哪一档许可」；Fab EULA 的「禁止单独分发」还牵涉发行包里是否残留 `mega/*.gltf` / `.bin`。
5. **Meowa 40 图**：只能确认生成工具链，不能确认账号档位；若为免费档，按条款不可商用，`dungeon.html` 又已上线，属于实质风险。
6. **AIGC 标识办法**：本文只引条文与官方链接，不判断适用范围；Steam 全球版与国内 Web / 4399 版是否分开处理，需法务。
7. **未做法务结论**：所有「去水印是否合规」「Fab 档位是否够」「TTS 是否可商用」都停在「需要材料」层。

---

## 9. 需要 lead 拍板

1. **BGM 补授权还是替换**（8 首 + 心渊 2 首）；预算 / 时间是否允许换正版曲库。
2. **`bgm-6` 与 `tiyuan-01` 是否同一文件**：请完整工作区给两个文件的 sha256；若同一，第 6 首按「重复曲目」处理，不再单列风险。
3. **`-full` 是否存在**：给路径 / 大小 / sha256；若不存在，对外统一改「字幕 + 系统语音」，并删 `make-narration.py` 的分句歧义。
4. **去水印的法律判断**：接受 / 不接受；接受需在台账写明依据并保留原始母版。
5. **Fab 档位**：15 包当时按 Personal 还是 Professional；是否需补差。
6. **Meowa 账号档位**：免费还是付费；若免费，`dungeon.html` 是重生成、替换还是下线。
7. **AIGC 标识办法适用范围**：是否只对国内分发处理；由谁留「无显式标识导出」记录与 6 个月日志。
8. **pixelfx**：是否把上游 LICENSE 全文纳入 `THIRD_PARTY_LICENSES.txt`（建议纳入）。
9. **项目 LICENSE / EULA**：闭源专有 / 源码可见禁再分发 / 开源。
10. **双 lockfile**：以 npm 还是 pnpm 为准；是否本批就补 electron / electron-builder。

---

## 10. 交付

- 分支：`deliver/F-07`
- 基线：`e9d7e94a469085b21380fee9f92cfaff6c955528`
- 交付 commit：见最终回执（本报告提交后）
- 文件：
  - `docs/packaging/A-21-rights-ledger.md`（更新）
  - `docs/packaging/A-21-user-provided-list.md`（新建）
  - `docs/handoff/REPORT_F-07.md`（新建）
- bundle：`/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/F-07/F-07.bundle`，ref `refs/heads/deliver/F-07`；绝对路径 / 大小 / sha256 见最终回执。

---

*F-07 完 · 2026-12-16 · 只改文档，未改代码。*
