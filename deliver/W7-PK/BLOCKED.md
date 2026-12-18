# W7-PK BLOCKED · 基线尚未到 LX-INT26

- 检查时间：2026-12-19 04:34（Asia/Shanghai）
- 目标基线：`lingxu/integration`
- 实测远端 tip：`19335383fdb61366472671c855639a2c9023ece4`（`docs(LX-INT25): 回填 push 回执与远端 ls-remote`）
- 阻塞原因：未见 `LX-INT26` 提交；`package.json` 仍为 `0.4.0`（要求 `1.0.0-rc.1`）；`deliver/W7-V1`、`deliver/W7-K1` 均未合入；`sim-endings` 280 世（7 seed × 40）本次复跑为 10/12（缺 `out`、`demon`，与 `docs/handoff/REPORT_INT25.md` 一致，要求 12/12）。

按任务卡「如果 `lingxu/integration` 上还没有 INT26 的提交，停下回报，不要拿旧基线打包冒充」的要求：

- 未重打 `lingxu-1.0.0-rc2-playable.zip`
- 未产出新的文件数 / 字节数 / sha256 / 离线冒烟 / 版本页脚截图
- 未修改主持包 P-21 v3 及其引用
- 未改动路由与存档 key，未跑构建/发布脚本

解除阻塞后需重新执行 W7-PK 全部四步。
