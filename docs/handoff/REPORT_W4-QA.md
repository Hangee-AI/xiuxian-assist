# REPORT_W4-QA · 全库文风抽检（只讲像不像人写的）

- 卡：W4-QA ｜ 轨：内容质检 ｜ 提交：`3b9dda1`（`deliver/W4-QA`，父 `deliver/W4-TXT` @ `407ec1b`）
- 交付文件：`VOICE.md`、`docs/handoff/W4-QA-sampling.tsv`、`docs/handoff/W4-QA-before-after.md`、`docs/handoff/REPORT_W4-QA.md`；正文措辞改动分布在 `src/data_*.js` 与 `src/life.js` 的文本字段（共 56 个源码文件，未改任何判定/数值/选项/钩子）。

## 给用户的三行话（请用户转给 lead）

- 交了：全库按比例抽检 **120 张**（事件 70 / 账本 16 / 心事 28 / 人物 6），命中需改 **29 张（24.2%）**；命中全改，另做全库扫描修掉整句重复 9 张、加厚段重复、禁用/慎用词、格言收尾、心事模板与人物拒绝模板；新增 `VOICE.md`（1 页）与 5 组改前/改后对照。
- 自检：`validate-content` ERROR 0 / WARN 2；全量测试保持（账本 222 / 斗法 115 / 丹道 125 / 后山 125 / 命格 87 / 图鉴 80 / 行动 75 / 首小时 88/0/1 / 结局 41 / 存档 15 / check-chain 0）。
- 想请 lead 定：H-04C 产物已在共享盘（见本报告 §6，属美术轨，未在本轮重做）；`VOICE.md` 暂放仓库根目录，若希望挪到 `docs/` 或替换旧 `voice-guide` 引用请 lead 定。

---

## 1. 完成内容（逐条对卡面）

1. **抽样 120 张**：按全库比例（事件 637 / 账本 141 / 心事 265 / 人物 44）抽 70 / 16 / 28 / 6 = 120 张，逐张通读正文、选项与结果，逐张记命中/未命中（见 `W4-QA-sampling.tsv`）；另加读了 20 张（含 4 张章节卡 / 4 张周砚卡）与全库程序扫描。
2. **五类毛病逐类处理**：
   - 排比三连：`e_dao1`“谁也没说话，谁也没觉得需要说”、`tongmen_1` 物品三连、`q2_23_disciple` 三名孩子三连等改为具体动作/物件。
   - 结尾总结句：删/改 `c_wine_open`、`d_wine`、`w_dan_3`、`g_fi_1`、`g_jd_2`、`m_stone`、`c_cat_back`、`tt_wind`、`w_sword_3`、`c_oldman_answer` 等格言、顿悟、抽象收尾。
   - 仿佛/宛如/不禁/顿时与慎用词：清掉正文中全部 `仿佛/顿时` 及成批 `像是/轻轻/淡淡/微微/渐渐/说不清`，改为手指、器物、声音的具体动作。
   - 抽象名词堆砌：删“心里空了一块/心里却静了/觉得轻/觉得胸口沉/忽然明白”等，改写成手上活、脚下路、器物触感。
   - 所有人说话一个腔调：先改人物 `invite.refuse` 里成片的“改日/你自去/走不开”，让红姑用名册、师叔用粥锅、白棠用比试、落魄散修用破庙的雨说话；同批把 10 条 `self_*` 心事的“你在心里记了一句：……”模板拆开。
3. **全库扫描补漏**：修正 4 张章节卡 + 5 张主线卡（`s01_gate`/`s07_stele`/`s11_book`/`q2_06_ledger`/`q2_08_well`）中整句重复两遍的拼接错误；删掉账本/主线里重复的加厚段与空镜套话（`pojie_2`/`oldblade_1`/`tongmen_0`/`dingming_1`/`lg_med_open`/`lg_liuhua_open`/`lg_taimu_open`/`lg_lingce_open`/`lg_oldblade_open` 等）。
4. **建立 `VOICE.md`**：一页内写清叙述者距离、禁用/慎用词表、主要人物说话方式、对白与选项边界、交稿前五问，后续内容卡照此写。
5. **边界**：只改正文措辞；未改事实、数值、选项 `t` 结构、`fx`、`next/chain/need` 钩子；未新增 NPC/物品/字段；未跑 `build-*` / `vite` / `release-check` / `publish.sh`。

## 2. 命中率（120 张抽样）

| 类别 | 抽样 | 命中需改 | 命中率 |
|---|---:|---:|---:|
| 事件 | 70 | 16 | 22.9% |
| 账本（开头 2 + 回响 14） | 16 | 6 | 37.5% |
| 心事 | 28 | 3 | 10.7% |
| 人物 | 6 | 4 | 66.7% |
| **合计** | **120** | **29** | **24.2%** |

- 抽样清单与逐张命中记录：`docs/handoff/W4-QA-sampling.tsv`（seq 1–120）。
- 额外全库扫描命中不另计入上表；已一并修复（整句重复 9 张、加厚段重复与禁用词等）。

## 3. 五组改前 / 改后对照（详细版见 `W4-QA-before-after.md`）

### 组 1 · 整句重复：`ch1_coal`（`src/data_chapters.js`）

- 改前：……炭夹子上沾着黑灰，门缝里透出一点冷气，老孙的咳嗽在廊上散了一阵，屋里那盏灯没点。**炭夹子上沾着黑灰，门缝里透出一点冷气，老孙的咳嗽在廊上散了一阵，屋里那盏灯没点。**门板合上后……
- 改后：……炭夹子上沾着黑灰，门缝里透出一点冷气，老孙的咳嗽在廊上散了一阵，屋里那盏灯没点。门板合上后……
- 为什么：同一句原样出现两遍，像拼接故障；保留一遍，画面已经立住。

### 组 2 · 结尾格言：`c_wine_open`（`src/data_chain2.js`）

- 改前：你把它挪到更里的一格。**有些日子，是要留着过的。**
- 改后：你把它挪到更里的一格，**壶底磕在架板上，响了一声。**
- 为什么：删掉总结人生的句子，让“挪一格”和“壶底磕响”自己说。

### 组 3 · 禁用词 / 口气：`fu` 卖符的人（`src/data_people.js`）

- 改前：你路过，他只说「画一张」，**仿佛**你早欠他一张。
- 改后：你路过，他只说「画一张」，**跟讨旧账一样**。
- 为什么：去“仿佛”，换成摊主讨账的具体口气，遮住名字也认得出。

### 组 4 · 同一腔调：`steward` 红姑拒绝（`src/data_people_ext2.js`；同批改 `lv_04` / `baitang` / `w_05` 等）

- 改前：**「月末最忙。改日。」**
- 改后：**「月末的名册没对完，走不开。」**
- 为什么：原先多人都用“理由+改日/你自去”模板；改后每人的拒绝都落在自己手边的账、锅、剑、破庙上。

### 组 5 · 加厚段重复：`lg_med_open`（`src/data_ledger.js`）

- 改前：……药碗边上搁着一只缺口的木勺，药面上浮着一点黑沫，**炉膛里的火低着。**陈执事的账本页角卷起，笔杆上刻着一个小字，他等你答话。**陈执事把账本压在炉台边，扣上一只旧瓷碗。炉膛里的火低了一寸。**
- 改后：……碗边搁着一只缺口的木勺，药面上浮着一点黑沫。陈执事的账本页角卷起，笔杆上刻着一个小字，他等你答话。**炉膛里的火低了一寸。**
- 为什么：前句“火低着”后句又“火低了一寸”，账本也交代两遍；删重复，留一个动作收尾。

## 4. 自检原始输出（完整输出见交付包 `tests-final.txt`）

```text
node --check: 56 files OK
=== test-ledger ===
===== 222 PASS / 0 FAIL =====
=== test-duel ===
===== 115 PASS / 0 FAIL =====
=== test-alchemy ===
===== 125 PASS / 0 FAIL =====
=== test-shijing ===
===== 125 PASS / 0 FAIL =====
=== test-fates ===
===== 87 PASS / 0 FAIL =====
命格验收通过。
=== test-codex ===
===== 80 PASS / 0 FAIL =====
=== test-actions ===
===== 75 PASS / 0 FAIL =====
年度行动验收通过。
=== test-first-hour ===
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
=== test-endings ===
===== 41 PASS / 0 FAIL =====
=== test-save ===
===== 15 PASS / 0 FAIL =====
=== validate-content ===
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
=== check-chain ===
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）  # 退出码 0
```

## 5. 文件与残留

- 正文措辞：`src/data_*.js`（55 个）+ `src/life.js`（仅事件/故事卡正文、结果、日志字符串；未动判定与数值）。
- 新增：`VOICE.md`、`docs/handoff/W4-QA-sampling.tsv`、`docs/handoff/W4-QA-before-after.md`、`docs/handoff/REPORT_W4-QA.md`。
- 未碰：选项结构/收益/代价、事件与心事数量、跨世字段、任何 `next/chain/need` 钩子；未跑构建、未部署、未推 main。
- 已知：抽样对“人物”只抽 6 张（按比例），但人物同腔问题另做了全量 `invite.refuse` 扫描；`VOICE.md` 里人物声线表覆盖 13 位主要角色，其余照词条物件写。

## 6. H-04C 状态（同一任务包中的另一张）

- 共享盘 `/trae/shared/agv2_e15135d0fa62c74c826e680ef039b5451927c42d/H-04C/` 已有完整产物：`H-04C.bundle`、`images.zip`、`REPORT_H-04C.md`、`sha256.txt`（5 头像补道具 + 3 图标矢量重画 + 苏持戒尺道具层；`deliver/H-04C` 基于 `deliver/H-04R`）。本轮 W4-QA 未改其任何文件，也未重做；其报告记录的 push 为 403 已停手。
- 待 lead 定：H-04C 报告中列出的 4 项待定（tokens 缺失、苏持底图、接入点、丹药图标 40px 辨识）仍留给 lead。

## 7. 待 lead 定事项

1. `VOICE.md` 放仓库根目录是否合适；若 lead 要统一到 `docs/` 或替换注释里引用的 `docs/lore/voice-guide.md`，下轮可挪。
2. 是否需要在合入后补跑一次 40 世节奏模拟复读（本轮只改文本，未跑 `sim-pace` 以外的影响门禁）。
3. H-04C 的 4 项美术待定见 §6。

## 8. push 记录（403 即停，未重试）

- 分支：`deliver/W4-QA`（实现提交 `3b9dda1`）
- 尝试一次：`git push https://github.com/Hangee-AI/xiuxian-assist.git deliver/W4-QA:refs/heads/deliver/W4-QA`，返回：
  `remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` / `The requested URL returned error: 403`（exit 128）。
- 按约定 **403 即停、未自动重试**；token 仅通过进程环境变量传给 askpass，未写入任何文件、报告、`.git/config` 或磁盘日志。分支与 bundle 已就绪，待 lead 授予该仓库 Contents: Read and write 后从共享盘 `W4-QA/deliver-W4-QA.bundle` 推送即可。
