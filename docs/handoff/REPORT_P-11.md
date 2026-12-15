# REPORT_P-11 · 商店素材文案（截图配文 / capsule / 成就 / 标签）

## 给用户的三行话（请转给 lead）
- 交了：`docs/packaging/P-11-store-copy.md`——3 条钩子、≤120 字短描述、6 组 capsule 短句、10 张截图配文、14 个成就（名字/描述/触发/依据）、三层标签 + 禁用清单、长描述骨架。
- 自检：只出文档未改源码；`node --check src/life.js|scenes.js|main.js|pano.js` 全 OK、`sim-events 40` 正常；所有宣称逐条对到源码行（基线 282 事件/57 心事/28 人/12 条链/7 结局）。
- 想请 lead 定：**待与 P-02 对齐**（主钩子、短描述、capsule 副标、时长与 AI 披露段）；英文主标；成就做 14 个还是 30 个；是否用「轻度 Rogue」标签。

## 1. 已交内容
| 章节 | 内容 |
|---|---|
| §0 | 事实弹药表（每条给数字 + 依据文件/行） |
| §1 | 3 版一句话钩子（主打/机制/情绪） |
| §2 | 短描述：现在可用版 96 字 + 目标版（标注不可启用） |
| §3 | capsule/header 6 个尺寸的短句与规则 |
| §4 | 截图 8 张（+2 可选）配文，标来源页面与可选字幕 |
| §5 | 成就 14 个（含隐藏 2 个），触发映射现有字段 |
| §6 | 标签三层（必选/题材/玩法）+ 禁用标签 |
| §7 | 长描述 11 段骨架（含"不得写"的两段） |
| §8 | 现在不能写的话（7 条自查） |
| §9 | 与 P-02 对齐清单（6 条） |
| §10 | 待 lead 定（5 条） |

## 2. 自检原始输出
```
$ node --check src/life.js
OK
$ node --check src/scenes.js
OK
$ node --check src/main.js
OK
$ node --check src/pano.js
OK
```
```
$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 64，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```
事实核对：
```
$ node --input-type=module -e "import('./src/life.js').then(m=>{console.log(m.RANKS.map(r=>r.name+':'+r.at).join(' '));console.log('returns',Object.keys(m.LEDGER_RETURNS).join(','))})"
练气:0 筑基:80 金丹:200 元婴:380 化神:560
returns med,night,lend,save,grudge,coal,rub,boy,tea,swordlend,herbhelp,jiangdan
```

## 3. 待定问题（待 lead 定）
1. **待与 P-02 对齐**：主钩子（A/B/C）、短描述、capsule 副标、长描述第 8 条（时长）与第 11 条（AI 披露）。
2. 英文主标：`Lingxu` 或 `Lingxu: A Life in Ledgers`。
3. 成就首批 14 个 or 30 个（后者需图鉴/人物线配合）。
4. 是否用「轻度 Rogue / Roguelite」标签。
5. 截图是否出现 3D 后山/剑狱（出现则必须标支线）。
6. 是否公开"7 种结局"（卖点 vs 攻略化）。

## 4. 改动文件清单
- `docs/packaging/P-11-store-copy.md`（新增）
- `out/P-11/docs/packaging/P-11-store-copy.md`（镜像）
- `out/P-11/REPORT_P-11.md`（本报告）
- 未改源码/页面。

## 5. 未做的事
- 未生成 capsule 图片（只有文案；素材在完整工作区）。
- 未截取实机截图（clone 无 `docs/screens/`、`public/`）。
- 未接入 Steam 成就（依赖 K-14）。
- 未写 AI 披露段落（等 P-02 口径，避免两套说法）。
