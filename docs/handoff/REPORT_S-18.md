# REPORT_S-18 · W4 人物关系网与十链交叉引用

- 卡：S-18 ｜ 轨：S（人物 / 关系 / 合并审计） ｜ 正文提交：`cee1509`（`cee15090de3006343bc7e8137344d4e98d0762a3`）
- 分支：`deliver/S-18` ｜ 基线：`origin/main` @ `fced33a`
- 交付：`docs/lore/cast-and-chains-w4.md`（97 行，6,236 个汉字；含 pair 表格竖线转义修正）＋本报告。
- 范围：只写关系网、挂接建议与合并清单；未改人物、心事、账本、pair 或 `src/`。

## 覆盖数量（含任务差额）

| 对象 | 实际覆盖 |
|---|---:|
| N-15 / N-16 新人 | **8** |
| N-09–N-13 旧人 | **17**（任务总数写 16，逐项 3+3+3+4+4=17） |
| C-16–C-25 新链 | **10** |
| N-14 计划双人 | **3 对**：`peiqi|nvzi`、`qingwu|baitang`、`shen|zhao` |
| 合计主要对象 | **35**（8+17+10），另列 3 对双人 |

17 位旧人：`xiao / shen / jiangyi / fu / zhao / chen / nvzi / laozu / lv_02 / elder_03 / lv_04 / w_08 / w_03 / w_06 / w_09 / w_13 / w_12`。

每人 / 每链均给主线、结局、心事、账本或合并边界；不是只列一张人物名单。

## 审计结论

1. **baseline 空槽**：`PEOPLE_EXT3 / EXT4` 为空；`PEOPLE_OVER` 至 `OVER5` 均为 `{}`；`PAIR_BONDS_EXT={}`；`data_ledger_ext16–25` 只有槽位注释与空数组 / 空回响。
2. **C-16 是远端样，不是 baseline**：只从 `origin/deliver/C-16` 读到 `baishi` 等正文，未将其视为已合入；C-17–C-25 不假设已交付。
3. **七个 C-16–C-22 人物需先注册 / 统一身份**：`zongzhu / swordmaid / steward / lib_clerk / measure_elder / dan_granny / lib_scribe` 不能只靠文案硬接；其中多个与图池旧标签是否同人未定。
4. **周砚走 rival**：C-24 必须 `who:'zhouyan'`、`name:'周砚'`，不加入 `PEOPLE`，不强加普通 pair。
5. **C-23 / C-25 必须使用新链键**：不得续入已有 `taikeep` / `liudeng`，否则回响会追加到第一链。除 C-16 的 `baishi` 外，文中的链键都明确是 S-18 建议名，不是源码事实。
6. **pair 注释有两处不准**：实际 `PAIR_BONDS` 没有 `chen|shen`、`chen|zhouyan`；且周砚不是 `PEOPLE`。合并应以真实 pair 表和校验器为准。
7. **缺输入**：`w_03` 儿子的身份 / 是否活着、是否在旧名册没有答案；不能擅自套成 `w_01`。8 位新人的专属心事与是否需补 `NPCS` 注册也要 lead / M 轨确认。

## 自检原始输出（尾部）

脚本 `/tmp/check-s18.mjs`，未提交。

```text
$ node --check /tmp/check-s18.mjs && node /tmp/check-s18.mjs
...（8 新人逐项、17 旧人逐项、C-16–C-25 逐项通过）
✓ 旧人 id 真实存在 w_08
✓ 旧人 id 真实存在 w_03
✓ 旧人 id 真实存在 w_06
✓ 旧人 id 真实存在 w_09
✓ 旧人 id 真实存在 w_13
✓ 旧人 id 真实存在 w_12
✓ W4 槽位注释含 elder_su
...（8 个新人槽位全部通过）
✓ C-16 文件存在
...（C-17–C-25 全部存在）
✓ data_people_over.js baseline 为空覆盖
...（OVER2–OVER5 全部为空）
✓ PAIR_BONDS_EXT 为空
✓ 既有 pair chen|xiao
✓ 既有 pair laozu|zhao
✓ 既有 pair baitang|shen
✓ 既有 pair qingwu|xiao
✓ 既有 pair baitang|nvzi
✓ 既有 pair fu|peiqi
✓ 既有 pair chen|jiangyi
✓ 注释所称 chen|shen / chen|zhouyan 确实不在实际 PAIR_BONDS
✓ swordmaid/nvzi 与 PEOPLE/NPCS 边界明确
✓ 除 baishi 外链键均明确为建议
✓ N-14 表格中的 pair 竖线均已转义，避免坏列
✓ 禁用词 0
✓ 汉字 6236 ≥1500
  行 97；总字符 15620；汉字 6236
✓ src/ 零改动
结果：S-18 全部通过（8 新 + 17 旧 + 10 链 + 3 pair / 现状 / 禁用词）
check_exit=0
```

`git diff --check -- docs/lore/cast-and-chains-w4.md` 通过。未运行内容校验或模拟：没有新增 / 修改任何游戏数据，且本稿引用的空槽不会因文档存在而变成有效事件。

## 给 lead 的最短合并顺序

1. 先定 8 新人与 C-16–C-22 的注册、称谓、立绘撞脸与 `NPCS` 边界。
2. N-09–N-13 只按 `bioExtra / lines / invite / gift / combat` 字段合并，不整表覆盖旧台词；按 `at` 排序并查 W3 同岁补充。
3. 十链先 grep 实际运行 `chain` 键，再合并 opener / return；C-23、C-25 强制新键，C-24 走 rival。
4. 三对新 pair 与交付分支重新查重，两端必须在 `PEOPLE`；周砚不进普通 pair。
5. 主线 / 结局只做见证、补证和物件回响，不自行点亮 `well_guard / lamp_keeper / heir / resolve / departed`。
6. 将新人专属心事、`w_03` 儿子身份、`w_03 / w_13 / w_12` 的账本缺口回派给对应 M / C 卡，不把本关系网当成那些正文已经交付。

## 未做 / 后续

- 未替 C-17–C-25 写三幕正文，未替 N-15 / N-16 写人物档案，未替 N-14 写双人事件。
- 未核实尚未推送的 C 卡分支内容；若后续交付改变链 id 或人物关系，应以实际分支更新本表。
- S-11–S-18 的文档卡至此均已分别建分支；每张的代码 / 实机接线仍由 K / A / lead 完成。
