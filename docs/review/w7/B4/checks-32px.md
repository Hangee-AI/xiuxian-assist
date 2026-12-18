# W7-B4 · 32px 缩略可辨逐枚检查

- 规范：`viewBox 0 0 32 32`、线宽 `1.75`、圆头圆角、透明底、线性+低透明填色；深色 / 高对比两套。
- 方法：用同一份 SVG 源栅格化 16 / 32 / 48 / 64 四档（每档实际像素尺寸），对照图见 `comparison-16-32-48-64-dark.png` / `-hc.png` 与 2× 审查图 `*-2x.png`；逐枚目检并做像素/尺寸程序化核验。
- 结论：**40 / 40 枚 32px 可辨 PASS**；16px 作为辅助档均保留可识轮廓（细笔画自然收敛）；32/48/64 均无贴边裁切。
- 透明底：40 枚 × 2 主题 × 4 档 = 320 张 PNG 全部 RGBA，四角 alpha=0；SVG 无背景矩形、无 `<text>`、无外链。
- 相似度：32px RGBA 平均绝对差（0–255）阈值 ≤18 的成对审查项 **0 组**；最近 8 对见 `checks-32px.json` 与 `manifest.json`。
- 人工复核重点：`fate-qingzhong` 原双心造型与 `fate-danxin` 过近，已改为「双环同心结+垂穗」；`fate-wuzi` 原与 `skill-fu` 同为竖长矩形过近，已加云纹/缺口；`res-material` 原手提箱感改为束口袋。

| # | 图标名 | 中文 | 分组 | 16px | 32px | 48px | 64px | 结论 | 32px 检查备注 |
|---:|---|---|---|---|---|---|---|---|---|
| 01 | `fate-jiangu` | 剑骨 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 剑身+骨节柄；32px 轮廓独立于斜剑 skill-sword |
| 02 | `fate-yaoren` | 药人之体 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 葫芦收腰+药叶；瓶口与腹部分层清晰 |
| 03 | `fate-tiansha` | 天煞孤星 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 四芒孤星+独峰；与山形/洞穴图标不混 |
| 04 | `fate-fuyuan` | 福缘深厚 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 祥云头+垂结双段；云头与结坠可分辨 |
| 05 | `fate-shoucai` | 守财奴 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 方孔圆钱+钱串；中心方孔在 32px 仍留空 |
| 06 | `fate-canjuan` | 残卷命格 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 缺角残卷+左轴；斜缺口与轴杆醒目 |
| 07 | `fate-zaohui` | 早慧 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 灯盏+焰芯；灯身与火焰两层 |
| 08 | `fate-wancheng` | 晚成 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 枯桩+新芽；右侧单叶与主干分明 |
| 09 | `fate-qingzhong` | 情种 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 双环同心结+垂穗；已改离双心造型，与丹心不混 |
| 10 | `fate-danxin` | 丹心 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 心形+内焰；火焰填色居中 |
| 11 | `fate-jianghu` | 江湖客 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 斗笠+水纹；帽檐横线与双层波纹分界清楚 |
| 12 | `fate-kuxiu` | 苦修者 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 木鱼+鱼槌；斜槌打破圆轮廓 |
| 13 | `fate-wuzi` | 无字命 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 无字碑+云纹+缺角；已加云纹与缺口区别于符纸 |
| 14 | `fate-chengye` | 承业 | 命格 | 可辨 | **PASS** | PASS | PASS | **PASS** | 印钮+印身+转承箭；方印轮廓独立 |
| 15 | `realm-zhuji` | 筑基 | 境界 | 可辨 | **PASS** | PASS | PASS | **PASS** | 三级台基+顶珠；阶梯横线清晰 |
| 16 | `realm-jindan` | 金丹 | 境界 | 可辨 | **PASS** | PASS | PASS | **PASS** | 丹丸+内旋+外弧；内旋线为识别点 |
| 17 | `realm-yuanying` | 元婴 | 境界 | 可辨 | **PASS** | PASS | PASS | **PASS** | 莲瓣托珠；左右瓣+中瓣对称 |
| 18 | `realm-huashen` | 化神 | 境界 | 可辨 | **PASS** | PASS | PASS | **PASS** | 元神小人+云气+顶光；人物轮廓明确 |
| 19 | `act-seclude` | 静修 | 行动 | 可辨 | **PASS** | PASS | PASS | **PASS** | 香炉+三炷香+烟；三竖线与炉腹 |
| 20 | `act-travel` | 游历 | 行动 | 可辨 | **PASS** | PASS | PASS | **PASS** | 竹杖+行囊+云线；斜杖与圆囊 |
| 21 | `act-visit` | 访友 | 行动 | 可辨 | **PASS** | PASS | PASS | **PASS** | 双杯+热气；左右双杯错落 |
| 22 | `act-work` | 营生 | 行动 | 可辨 | **PASS** | PASS | PASS | **PASS** | 天平秤+秤砣；横梁双盘 |
| 23 | `act-explore` | 探秘境 | 行动 | 可辨 | **PASS** | PASS | PASS | **PASS** | 双峰+洞口；中央洞门负形 |
| 24 | `act-rest` | 休养 | 行动 | 可辨 | **PASS** | PASS | PASS | **PASS** | 茶碗+双汽；单碗区别于访友双杯 |
| 25 | `ledger-debt` | 借出去的钱 | 账本 | 可辨 | **PASS** | PASS | PASS | **PASS** | 钱币+欠条；左圆右方 |
| 26 | `ledger-favor` | 人情 | 账本 | 可辨 | **PASS** | PASS | PASS | **PASS** | 竹简+系带+结；竖简纹与横带 |
| 27 | `ledger-grudge` | 仇 | 账本 | 可辨 | **PASS** | PASS | PASS | **PASS** | 交叉双刃；X 形剪影 |
| 28 | `ledger-pact` | 约 | 账本 | 可辨 | **PASS** | PASS | PASS | **PASS** | 符节+中缝折线+双孔；锯齿中缝为识别点 |
| 29 | `skill-dan` | 丹道 | 技能 | 可辨 | **PASS** | PASS | PASS | **PASS** | 丹丸+炉腹；上圆下釜 |
| 30 | `skill-fu` | 制符 | 技能 | 可辨 | **PASS** | PASS | PASS | **PASS** | 符纸+云雷纹+尖底；尖底与折线 |
| 31 | `skill-zhen` | 阵法 | 技能 | 可辨 | **PASS** | PASS | PASS | **PASS** | 八角阵盘+内菱+中心点；八角外廓 |
| 32 | `skill-sword` | 剑意 | 技能 | 可辨 | **PASS** | PASS | PASS | **PASS** | 斜剑+护手+气弧；斜向独立于剑骨 |
| 33 | `res-lingshi` | 灵石 | 资源 | 可辨 | **PASS** | PASS | PASS | **PASS** | 六面晶石+棱线；晶面分割 |
| 34 | `res-herb` | 草药 | 资源 | 可辨 | **PASS** | PASS | PASS | **PASS** | 三叶草+根须；三叶分叉 |
| 35 | `res-tally` | 信物 | 资源 | 可辨 | **PASS** | PASS | PASS | **PASS** | 玉牌+孔+垂穗；盾形牌身 |
| 36 | `res-material` | 材料 | 资源 | 可辨 | **PASS** | PASS | PASS | **PASS** | 束口袋+系口双耳；圆腹收口，已改离手提箱 |
| 37 | `res-scroll` | 神功 / 残页 | 资源 | 可辨 | **PASS** | PASS | PASS | **PASS** | 横卷+双轴+中结；横轴与中结 |
| 38 | `codex-beast` | 百妖 | 图鉴 | 可辨 | **PASS** | PASS | PASS | **PASS** | 兽面+双角+獠牙；面具轮廓 |
| 39 | `codex-mount` | 坐骑 | 图鉴 | 可辨 | **PASS** | PASS | PASS | **PASS** | 鹿首+双角；角叉识别 |
| 40 | `codex-people` | 众生 | 图鉴 | 可辨 | **PASS** | PASS | PASS | **PASS** | 双人前后剪影；大小双头 |

## 最近 8 对（32px 像素差，供复核）

| 图标 A | 图标 B | 32px 像素 MAD | alpha IoU |
|---|---|---:|---:|
| `ledger-pact` | `res-scroll` | 20.58 | 0.829 |
| `res-lingshi` | `res-tally` | 21.14 | 0.818 |
| `ledger-favor` | `res-lingshi` | 21.19 | 0.837 |
| `act-seclude` | `skill-dan` | 21.62 | 0.705 |
| `skill-fu` | `res-tally` | 23.22 | 0.811 |
| `skill-dan` | `res-material` | 23.26 | 0.734 |
| `fate-shoucai` | `res-tally` | 23.5 | 0.79 |
| `ledger-favor` | `res-tally` | 23.58 | 0.825 |
