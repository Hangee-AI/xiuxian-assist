# REPORT_P-24 · 授权台账与版权清单（可裁决版）

- 卡：W4 第四轮 **P-24** ｜ 轨：P（包装 / 资产） ｜ 分支：`deliver/P-24`
- 基线：`origin/main` @ `476da2c1bbc34a0b4b2b910e62c0ed839a564645`（2026-12-16 `git fetch origin && git reset --hard origin/main`）
- 交付文件（**仅此 2 个，均为文档**）：
  - [docs/packaging/P-24-rights-ledger.md](../packaging/P-24-rights-ledger.md)（主交付：完整授权台账 + 版权清单 + 35 项可裁决化）
  - [docs/handoff/REPORT_P-24.md](REPORT_P-24.md)（本文件）
- 性质：**只写文档**。未改 `src/`、`*.html`、`README.md`、`docs/packaging/A-21-*.md`、`P-0*.md` 或任何源码 / 素材；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署、未 push。
- 上游：继续 F-07 的成果，**不从零重建**；编号、数量、风险等级全部沿用 [A-21-rights-ledger.md](../packaging/A-21-rights-ledger.md) v2 与 [A-21-user-provided-list.md](../packaging/A-21-user-provided-list.md)（26 条提料单）。

---

## 1. 完成内容（逐条对卡面 / 用户口径）

| 要求 | 交付位置 | 状态 |
|---|---|---|
| 字体 / 音频 / AI 图 / 代码 / 素材 100% 来源与许可 | P-24 §0.2 总量表、§2（35 项）、§3（已确认 / 部分确认 / 不适用，含字体 17、音频其余 4、代码其余 13 条）、§4 版权清单（按权利人分组） | 已覆盖；未确认项保持未确认，不写成已授权 |
| 每个资产能答「哪来的 / 能否商用 / 要不要署名」 | §2 每行「未确认点 + 要什么材料」；§3 每行「哪来的 / 能否商用 / 要不要署名」；§4 版权清单逐组给许可与版权义务 | 已写入 |
| 未确认项 + 动作 | §2 35 行逐项给「材料 / Owner / 核实属性 / 风险 / 后果 / 降级裁决」 | **35/35 可裁决** |
| 接着 F-07：33→35 项未确认、R11–R13、26 条提料单 | 全文沿用 A-21 v2 编号（A-01～A-10、A-12～A-20、I-01～I-10、I-13、D-13、D-14、D-18、D-19、D-20）；§0.1 说明分工；§8 链回 A-21 v2 / F-07 | 一致，未改编号与总数 |
| 把「未确认」收敛成「可裁决」：要什么材料、找谁要、不提供的后果 | §2 每行 4 个固定列：要什么材料（最低验收集）／找谁要（Owner）／不提供的后果／拿不到时裁决（降级） | 35/35 填写 |
| 标注哪些能自行核实（仓库内可查）、哪些必须用户提供 | §1.3 核实属性（自核 / 部分自核 / 须用户）+ §0.3 看板（自核 2、部分自核 32、须用户 1；必须用户提供 33/35）；§1.3 明确「仓库能自核边界」 | 已标注并汇总 |
| 相对链接 0 缺失 | 全文相对链接逐条检查（见 §5 自检输出） | 0 缺失 |
| 条目数与台账一致 | §2 35 行 vs A-21 v2 §5.1 35 项；§9 自检脚本断言 missing/extra 均为 0 | 35 = 35 |
| 每条有明确 owner | §1.2 Owner 字典（用户 / lead / 工程 + 法务协办）；§2 每行「找谁要（Owner）」非空；汇总 用户 33 / lead 1 / 工程 1 | 35/35 |
| AI 披露口径与 P-02 一致 | P-24 §5 对齐表：引用 [P-02 §4-Q7](../packaging/P-02-steam-page.md#L131-L134) 与 [P-04 §2](../packaging/P-04-assets-ai-legal.md#L72-L93)；写明不改披露正文、发现事实差异须同步三处 | 已对齐 |
| 交付 `deliver/P-24` + 报告，bundle 到共享盘 | 本分支 + 报告 + `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-24/`（bundle / BUNDLE.txt / 文件副本）；SHA 见 §8 与 BUNDLE.txt | 已交付 |

---

## 2. 改前 → 改后（F-07 / A-21 v2 → P-24）

| 指标 | 改前（A-21 v2 / F-07） | 改后（P-24） | 说明 |
|---|---:|---:|---|
| 完整台账 / 证据索引 | 有（A-21 v2） | 有（P-24 沿用并链接） | 不重做审计；P-24 作为卡面指定台账落点 |
| 未确认项 | 35 | **35** | 与 A-21 v2 §5.1 逐号一致，未漏未增 |
| 其中「可裁决」（有材料 + Owner + 后果 + 降级） | 0（只有风险/待补方向） | **35 / 35（100%）** | 每项一行，4 个固定列全部非空 |
| 无明确 Owner 的未确认项 | 35（只有建议负责人分散在 §6） | **0**（用户 33 / lead 1 / 工程 1） | 每条主 Owner 明确 |
| 明确「仓库可自核 vs 必须用户」 | 未逐项标注 | **自核 2 / 部分自核 32 / 须用户 1**；必须用户提供 **33/35** | D-18 lead 拍板 + 起草，D-19 工程自产 |
| 版权清单（按权利人 / 许可分组） | 分散在 A-21 各类表 | **P-24 §4 集中 19 组** | 含项目自有、随包第三方、AI 产出、Fab、BGM、TTS、系统回退、非遗 |
| 证据落盘 / 增量登记规范 | 只有「建 asset-receipts」 | **P-24 §6 目录 + ASSET_MANIFEST 字段 + H-03/H-04/I-02 增量登记表 + 裁决模板** | 防本轮新图入库后台账失真 |
| 相对链接 | A-21 v2 可点 | **146 条**（P-24 137 + 报告 9），**0 缺失**（见 §5） | 脚本检查 |
| 口径漂移处理 | D-22 行内标未确认但未计入 35 | **显式单列 §3.5，交 lead 定是否计 36** | 不擅改 A-21 总数 |

---

## 3. 35 项可裁决看板

| 类别 | 行数 | Owner（主） | 核实属性 | 风险 |
|---|---:|---|---|---|
| 音频（A-01～A-10、A-12～A-20） | 19 | 用户 19 | 部分自核 19 | 高 13（A-01～A-10、A-12、A-13、A-20）／中 6（A-14～A-19） |
| AI 生成图 / 3D / 视频（I-01～I-10、I-13） | 11 | 用户 11 | 部分自核 11 | 高 11 |
| 代码与素材（D-13、D-14、D-18、D-19、D-20） | 5 | 用户 3（D-13、D-14、D-20）／lead 1（D-18）／工程 1（D-19） | 部分自核 2／自核 2／须用户 1 | 高 2（D-14、D-20）／中 3（D-13、D-18、D-19） |
| **合计** | **35** | **用户 33 / lead 1 / 工程 1** | **自核 2 / 部分自核 32 / 须用户 1** | **高 26 / 中 9** |

> 逐项 4 个固定列（要什么材料 / 找谁要 / 不提供的后果 / 拿不到时裁决）均在 [P-24](../packaging/P-24-rights-ledger.md) §2 表中，可直接按编号抽检。

---

## 4. 关键裁决规则（P-24 写入的口径）

1. **三档裁决**：A 可商用（已确认）/ B 可商用但须署名或声明 / C 不可商用或无凭证 → 替换 / 删除 / 下线 / 降范围；「部分确认」不是终态。
2. **四问**：哪来的 / 能不能商用 / 要不要署名 / 有没有证据；缺一项不得升 A。
3. **仓库自核边界**：仓库能给引用、清单、数量、脚本、`slim-manifest` 字节、lock 元数据、官方 MIT / OFL 文本；**不能给**账号档位、订单 / 发票、条款快照、原始母版、真实文件 sha256 / 时长 / 音轨、试听、法务结论。
4. **Owner 字典**：用户 = 素材与账号持有人（33 项）；lead = 拍板 / 验收 / 法务代管（D-18）；工程 = 仓库内自产（D-19）；法务 / 包装 / 美术 / 音频 / 3D 为协办。
5. **降级不虚构**：拿不到就按 §2 末列替换 / 删除 / 下线 / 降范围，保留替换记录；不得把「平台可下载」写成「可商用」。
6. **AI 披露**：P-24 不改写 [P-02 Q7](../packaging/P-02-steam-page.md#L131-L134) / [P-04 §2](../packaging/P-04-assets-ai-legal.md#L72-L93)；维持「预生成 + 运行时不调用 AI + 无真人配音无克隆 + 3D 混合」；在 A-12/A-13 结案前不得对外称「有配音」。
7. **增量登记**：H-03 / H-04 / I-02 本轮新图入库前必须按 §6.2 补行（工具 / 账号 / 日期 / 提示词 / 母版 / 条款 / 去水印 / 回退图），并同步 P-02 / P-04 事实项。

---

## 5. 自检输出（脚本可复跑）

自检项：① 相对链接全部存在；② §2 35 行编号与 A-21 v2 §5.1 35 项逐号一致；③ 每行 9 列且 Owner 非空；④ 全文表格列数一致；⑤ P-24 的 AI 披露关键句与 P-02 / P-04 同口径。

```bash
python3 - <<'PY'
import re, os
files=['docs/packaging/P-24-rights-ledger.md','docs/handoff/REPORT_P-24.md']
all_rel=0; all_missing=[]
for p in files:
    s=open(p,encoding='utf-8').read()
    body=re.sub(r'```[\s\S]*?```','',s)
    links=re.findall(r'\[[^\]]*\]\(([^)]+)\)',body)
    checked=0; missing=[]
    for l in links:
        if l.startswith(('http://','https://','mailto:','#')): continue
        path=l.split('#')[0]
        if not path: continue
        checked+=1
        full=os.path.normpath(os.path.join(os.path.dirname(p),path))
        if not os.path.exists(full): missing.append((l,full))
    all_rel+=checked; all_missing+=missing
    print(f'{p}: relative_links={checked} missing={len(missing)}')
print('TOTAL relative_links=%d missing=%d'%(all_rel,len(all_missing)))
s=open(files[0],encoding='utf-8').read()
rows=re.findall(r'^\| \*\*(A-\d+|I-\d+|D-\d+)\*\* \|',s,re.M)
expected=[f'A-{i:02d}' for i in list(range(1,11))+list(range(12,21))]+[f'I-{i:02d}' for i in range(1,11)]+['I-13']+['D-13','D-14','D-18','D-19','D-20']
print('rows=%d unique=%d missing_ids=%s extra_ids=%s'%(len(rows),len(set(rows)),sorted(set(expected)-set(rows)),sorted(set(rows)-set(expected))))
owners={}; bad=[]
for ln in s.splitlines():
    m=re.match(r'^\| \*\*(A-\d+|I-\d+|D-\d+)\*\* \|',ln)
    if m:
        cols=[c.strip() for c in ln.strip().strip('|').split('|')]
        if len(cols)!=9: bad.append((m.group(1),len(cols)))
        o=cols[4]
        if not o: bad.append((m.group(1),'EMPTY_OWNER'))
        k='lead' if o.startswith('**lead**') else ('工程' if o.startswith('**工程**') else '用户')
        owners[k]=owners.get(k,0)+1
print('rows_bad_cols_or_owner=%d owners=%s'%(len(bad),owners))
PY
```

```text
docs/packaging/P-24-rights-ledger.md: relative_links=137 missing=0
docs/handoff/REPORT_P-24.md: relative_links=9 missing=0
TOTAL relative_links=146 missing=0
rows=35 unique=35 missing_ids=[] extra_ids=[]
rows_bad_cols_or_owner=0 owners={'用户': 33, 'lead': 1, '工程': 1}
docs/packaging/P-24-rights-ledger.md: tables=18 bad_table_rows=0
docs/handoff/REPORT_P-24.md: tables=3 bad_table_rows=0
phrase [游戏运行时不调用任何 AI 模型] P-24=True P-02=True P-04=True
phrase [不含真人配音] P-24=True P-02=True P-04=True
phrase [不含对真人声音的克隆] P-24=True P-02=True P-04=True
```

说明：最后三行来自额外的 AI 披露关键句比对脚本（读取 P-24 / P-02 / P-04 三份文件，确认「游戏运行时不调用任何 AI 模型」「不含真人配音」「不含对真人声音的克隆」三句在三处均存在且一致）。

未运行：`build-*`、`vite`、`release-check`、`publish.sh`、浏览器实机（文档卡；clone 无 `public/` / `assets/` / `dist/` / `node_modules`）。

---

## 6. 残留 / 风险（不在本卡可解）

1. **文件层仍不可核**：仓库快照无 `public/` / `assets/` / `dist/`；35 项中的文件存在性、sha256、时长、音轨、试听仍须完整工作区。
2. **D-14 是关键底牌**：豆包 / 即梦 / 剪映 / Aholo / Meowa / Azure 的账号与条款快照拿不到，多数 AI / BGM 项只能停在「部分自核」。
3. **去水印 / AIGC 标识**（R2 / R13）：本文只列风险与材料要求，不做法律结论；需 lead / 法务判。
4. **D-22 双 lockfile**：A-21 v2 行内标「未确认」但未计入 35；本文保持 35 口径并把 D-22 放 §3.5，需 lead 定是否计 36。
5. **部分确认项**（F-01、A-11、D-21、I-14）动作已归到 P-24 §3.5，是否本轮派工由 lead 定。
6. **26 条提料单 vs 35 项台账**：26 条是按材料包合并的视图（如 #26 合并 LICENSE / EULA / 隐私 / 声明 / 试听 / lockfile），不是另一套编号；P-24 以 35 项为验收口径。

---

## 7. 待 lead 定（与 P-24 §7 同表）

1. BGM 补授权还是替换（8 首 + 心渊 2 首）；2. `bgm-6` 与 `tiyuan-01` 是否同文件（要完整工作区 sha256）；3. `-full` 是否存在；4. 去水印法律判断；5. Fab 15 包档位与 raw gltf 移除；6. Meowa 账号档位与 `dungeon.html` 去留；7. AIGC 标识办法适用范围与留档责任；8. 项目 LICENSE / EULA 模式、客服邮箱、生效日期；9. D-22 双 lockfile 口径（35 还是 36）；10. `walk.html` / `viewer.html` / `model.html` 是否进发行包；11. 非遗外宣口径；12. AI 披露尺度（维持 P-02 / P-04）；13. 部分确认项（F-01 / A-11 / D-21 / I-14）本轮派工。

---

## 8. 交付

- 分支：`deliver/P-24`（基于 `origin/main` `476da2c1bbc34a0b4b2b910e62c0ed839a564645`）
- 文件：
  - `docs/packaging/P-24-rights-ledger.md`
  - `docs/handoff/REPORT_P-24.md`
- 共享盘交付目录：`/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-24/`
  - `P-24.bundle`（ref `refs/heads/deliver/P-24`，基于 base `476da2c`）
  - `BUNDLE.txt`（head SHA / 绝对路径 / 大小 / sha256 / 应用命令）
  - `P-24-rights-ledger.md`、`REPORT_P-24.md`（副本）
- 交付 commit / bundle sha256：见最终回执与 `BUNDLE.txt`。

---

*P-24 完 · 2026-12-16 · 文档卡；未改源码、未跑构建、未 push。*
