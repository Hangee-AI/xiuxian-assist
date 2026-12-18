# REPORT W7-PK · 试玩包/主持包重打（BLOCKED：基线未到 LX-INT26）

> 2026-12-19 04:34（Asia/Shanghai）· 交付分支 `deliver/W7-PK`（基于 `lingxu/integration@1933538`）
> 结论：按指令在「先确认基线」处**停下回报**；未重打任何包、未修改 P-21、未伪造包内验证证据。未 push `integration` / `main`，未 force。

---

## 0. 三行结论

1. **基线未到 INT26**：`git ls-remote origin refs/heads/lingxu/integration` 实测 tip 为 `19335383fdb61366472671c855639a2c9023ece4`（`docs(LX-INT25): 回填 push 回执与远端 ls-remote`，2026-12-19 03:45:36 +0800）。
2. **三项基线特征均不成立**：`package.json` 版本仍为 `0.4.0`（非 `1.0.0-rc.1`）；`deliver/W7-V1`（`3be531e`）与 `deliver/W7-K1`（`277a549`）均不是 `lingxu/integration` 的祖先；`sim-endings` 280 世本次按 7 seed × 40 复跑为 10/12（缺 `out`、`demon`），与仓库 `docs/handoff/REPORT_INT25.md` §2.2 一致，非 12/12。
3. **因此停手**：未产出 `lingxu-1.0.0-rc2-playable.zip`，未改 `docs/packaging/P-21-playtest-kit.md` / `deliver/W7-F5/OFFLINE.md` / `FEEDBACK.md`，也未生成离线冒烟 JSON 或版本页脚截图（避免拿旧基线冒充 W7 可见变化）。

---

## 1. 基线核对（命令与结果）

```text
$ git ls-remote origin refs/heads/lingxu/integration
19335383fdb61366472671c855639a2c9023ece4	refs/heads/lingxu/integration

$ git log -1 --format='%H %ci %s' origin/lingxu/integration
19335383fdb61366472671c855639a2c9023ece4 2026-12-19 03:45:36 +0800 docs(LX-INT25): 回填 push 回执与远端 ls-remote

$ git show origin/lingxu/integration:package.json | grep -m1 '"version"'
  "version": "0.4.0",

$ git merge-base --is-ancestor origin/deliver/W7-V1 origin/lingxu/integration; echo $?
1    # NOT_MERGED（W7-V1 分支自身 package.json 为 1.0.0-rc.1，但未合入 integration）

$ git merge-base --is-ancestor origin/deliver/W7-K1 origin/lingxu/integration; echo $?
1    # NOT_MERGED（W7-K1 277a549 未合入 integration）
```

补充：

- 拉取最新 refs 后再次 `ls-remote` 复核，`lingxu/integration` 仍为 `1933538`。
- `sim-endings` 280 世：在 detached worktree 上用基线代码按 `scripts/metrics-content.mjs` 的 GATE-040 口径复跑 7 seed（`1,2,3,4,5,100,999`）× 40 世 = 280 世，合计 `kinds 10/12`，缺 `out`、`demon`（`none_none` 21），与 `docs/handoff/REPORT_INT25.md` §2.2 一致；未达 12/12。
- 以上原始输出落在 `docs/review/w7/PK/baseline-check.txt`、`baseline-check.json` 与 `sim-endings-280.json`。

---

## 2. 为满足「基线确认后要做」但本次未执行的事项

| 任务卡要求 | 本次状态 | 说明 |
|---|---|---|
| 重打 `lingxu-1.0.0-rc2-playable.zip`（START.md + start.py/start.bat，文件数/字节/sha256，`unzip -t`、与 dist 逐字节一致） | 未执行 | 基线未确认；未产出任何 zip |
| 包内验证三件（页脚 `v1.0.0-rc.1`、30 秒首卡、破境演出/年度行动卡） | 未执行 | 无新包可验；未生成冒烟 JSON/截图 |
| 更新主持包 P-21 v3 中旧包信息 | 未执行 | 未改 P-21 与 `deliver/W7-F5/*` 任何引用 |
| 包体 ≤60MB 并如实记录 K1 后大小 | 未执行 | 未打包 |

同时未改动：`src/**`、路由、存档 key；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署；未 push `integration` / `main`；未 force。

---

## 3. 解除阻塞条件（待 lead / LX-INT26）

满足以下全部条件后重新执行 W7-PK：

1. `lingxu/integration` 出现 `LX-INT26` 终合提交，且 `package.json` 为 `1.0.0-rc.1`；
2. `node scripts/sim-endings.mjs --runs=280` 达到 12/12 结局；
3. 工作区具备含 W7 波 1/2 的当前 `dist`（含 W7-V1 版本统一与 W7-K1 剪枝结果）。

---

## 4. 交付位置

- 报告：`docs/handoff/REPORT_W7-PK.md`
- 证据：`docs/review/w7/PK/baseline-check.json`、`docs/review/w7/PK/baseline-check.txt`、`docs/review/w7/PK/sim-endings-280.json`
- 阻塞标记：`deliver/W7-PK/BLOCKED.md`
