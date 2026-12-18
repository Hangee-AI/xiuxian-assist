# W7-F7 · 灵墟 1.0 发布物料包与发布清单（Release Checklist）

> 日期：2026-12-19 · 任务卡：W7-F7（P0，F 传播/包装轨）
> 任务口径：`origin/main@b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` F7 + `RULINGS_2026-12-18.md`（含 R-18-08）
> 代码基线：`lingxu/integration@d769fbb3aaf542aa1b3ac48c3cc04084aa4cb382`
> 交付分支：`deliver/W7-F7`（本文件 + `deliver/W7-F7/` + `docs/review/w7/F7/` + `docs/handoff/REPORT_W7-F7.md`）
> 边界：只写发布清单/打包演练/证据；未改 `src/**`、路由、存档 key、`index.html`、`scenes.html`；未 push `integration`/`main`；未 force；未部署。

---

## 0. 使用规则与当前结论

- 本文件是 **1.0 发布签核清单**，只写事实与可复核证据；未确认项写「待 lead 定 / 待用户填写」，不编造。
- 标 **★** 为阻断项：任一 ★ 未过即 No-Go（延期 / 降范围 / 回滚）。
- 发布日执行时再逐项勾选；**不得预勾**。本卡已做的只是「干净目录构建 + 发布链演练」，不等于内容/合规已放行。
- 本次演练结果：**干净目录 `npm run build:all` → `node scripts/release-check.mjs` → `bash scripts/publish.sh` 均 exit 0**（§12）；但发布签核仍有下方 **§13 阻断项**，不能据此宣布可发布。

### 0.1 关键结论（先看 6 行）

1. **可复现演练通过**：干净临时目录（无 `.git`/`node_modules`/`dist`/`dist-share`）中 `build:all` exit 0（dist **674 文件 / 60,537,079 B**）、`release-check` exit 0（基线 **38 PASS / 0 FAIL**）、`publish.sh` exit 0（发布树演练提交 `ba9a590d14d4503f0db5f84abb44656e9e119514`，**236 文件 / 42,514,867 B**；11 个禁用音频全部 ABSENT，8 张结局 CG 齐全）。
2. **演练只证明构建/发布机制**：发布对象被重写到本地 bare 仓库（未触碰真实发布仓库、未部署）；`release-check` 为基线旧门禁（W7-G2 升级后的 52 项门禁在 `deliver/W7-G2` 分支：47 PASS / 5 FAIL，未合入）。
3. **数字口径暂按 G2 审计实测值**：事件 **717** · 字数 **346,716** · 心事 **265** · 人物 **44** · 开篇 **42** + 回响链 **46** · 图鉴 **244** 去重 **190**；**等 lead 正式发文确认**。
4. **合规未闭环（不隐去）**：L-02 源包台账 651/651 = 100%，其中 **88 条 BLOCKED**（B1 12 / B2 60 / B3 16）；`verify-rights-ledger --strict` exit 1，`compliance_pass=false`（G-04 / G-06 / G-08 BLOCKED）；**真人试玩 0/5（BLOCKED）**。
5. **发布树台账仍是旧快照**：`docs/packaging/L-02-publish-tree-ledger.json` 对应旧发布树 `efbdd46`（751 文件 / 504 CLEAR / 247 BLOCKED），与本次演练树 236 文件不一致；正式发布前需 lead/G5 重建并重签（§6.3）。
6. **版本号存在不一致**：基线 `package.json` 为 `0.4.0`，`origin/main` 为 `1.0.0-rc.1`，W7-F1/F5 实测线上标题页仍显示 `v0.4.0`，LEAD_NOTES 记 `v1.0.0-rc.1`；正式发布前必须由 lead 统一版本与标题页显示（§1.1）。

---

## 1. 版本 / hash / 包体

### 1.1 版本与提交锚点

| 项 | 实测 / 记录值 | 说明 |
|---|---|---|
| 任务代码基线 | `lingxu/integration@d769fbb3aaf542aa1b3ac48c3cc04084aa4cb382` | 本次构建/演练源 |
| 派单来源 | `main@b348172`（`DISPATCH_W7_BRILLIANT.md` F7 / `RULINGS_2026-12-18`） | 本机 `origin/main` 实测已前进到 `60b7e3a`；文档口径无变化 |
| 基线 `package.json` version | `0.4.0` | 标题页/`legal-config.js` 读该值 |
| `origin/main` `package.json` version | `1.0.0-rc.1` | 未合入当前基线 |
| 线上标题页页面版本 | W7-F1/F5 实测为 `v0.4.0`；LEAD_NOTES 记 `v1.0.0-rc.1` | **不一致，待 lead 统一**；本卡不改版本号 |
| 发布演练提交（仅本地 bare） | `ba9a590d14d4503f0db5f84abb44656e9e119514` | 未推送真实发布仓库 |
| 源包授权台账 | `docs/packaging/L-02-rights-ledger.json`（651 条） | §6 |
| 发布树授权台账快照 | `docs/packaging/L-02-publish-tree-ledger.json`（旧树 `efbdd46`，751 条） | 过期，待重建（§6.3） |

### 1.2 本次构建产物 hash（基线 `d769fbb`，可复现）

命令：`npm run build:all`（在干净目录执行；见 `deliver/W7-F7/rehearsal.sh`）。
构建结果：`dist/` **674 文件 / 60,537,079 B**。

| 产物 | 字节 | sha256 |
|---|---:|---|
| `dist/index.html` | 32,834 | `d1df53190c47479354feb22f4b0397650c89821ca2d4ee583e14add4fb87cbc8` |
| `dist/assets/index-CKKHFe_A.js` | 94,067 | `b18a565ce19fb03285affc6a028e79923767d6b18251da69338f15ecf3ecb82a` |
| `dist/assets/index-C8bpnKBU.css` | 52,789 | `b3462cdf289579f366246fc039645513401b1ceb3ee58b9fd3b22def355feeeb` |
| `dist/assets/gate-lite-CvrmtZB1.webp` | 163,728 | `0be091375e4ad99a1937aeae17cb32de178b663be564cc8e4fc9ccf6d5ddf57c` |
| `dist/scenes.js` | 2,851,294 | `e970dbf795fe301483415bbe8ee40f92e821ac416ddc19b37b1e5ba67d3ac057` |
| `dist/scenes.html` | 312,591 | `5815f3866ec2c910ab8dabe11f7e2a655a7745999b6b12c58496479f96a9b2d9` |
| `dist/pano.js` | 2,399,547 | `60ea11437097fced848a7b847bbec95d5d9d419b95d2541a16cddd53c0187ddb` |
| `dist/panorama.html` | 50,267 | `45dc2c0af529e3932330494f358f5bdb98867d9a6b69d170e3d5204b4d1e0b2d` |
| `dist/shijing.js` | 2,400,948 | `2abcf42d3bbc58685b2513e01ce279d6e8464034eee29ff0365c29e147de95a8` |
| `dist/shijing.html` | 53,235 | `b6c883f69c58fecf9fc74226e5341451d6a4ac7a629b4e450e8a5f7682e6d0c8` |
| `dist/yujian.js` | 664,094 | `8ee8d485a346dbe9c9113169623285e40304100c1a208943a83008a8a2ef420a` |
| `dist/yujian.html` | 27,533 | `3fb9e6bbbaf49c0b9bdcc5f7b594f276ffd62f76e96d4584a6002b097535bb09` |
| `dist/petal2d.js` | 75,236 | `64c6b69528b213ac97a7434cfdb2dfcf22e878db4ccb32953b998811ca17ab02` |
| `dist/dungeon.html` | 1,472,953 | `edcdde7c01a497b32a3bb00d86a5119431eecfdd9ae31432276e7e4ec3960555` |
| `dist/sw.js` | 7,493 | `d65b6693ff5dcb1dbe3417e5a1a978260976d790b4668ddf00cb35f292828e76` |
| `dist/pfx-lite.js` | 1,143,335 | `31532b22225199aa779b047ccba173fe53be1c9ca690e80e0cb7ca90b732cde2` |
| `THIRD_PARTY_LICENSES.txt` | 12,180 | `c3de4d5e2f03cc9f0e55232dd2c0298cfe362e3ca09acd0b69de7eeb268b8715` |
| `public/assets/fonts/NotoSerifSC-subset.woff2` | 1,497,964 | `6f4494c4f9677e8a1ce4370ab0f350be530b33071314b99d56fc1ed8ae6e8761` |
| `public/assets/fonts/LICENSE-NotoSerifSC.txt` | 4,350 | `5e0da210fb04058a8c0087985d2d456b931c2579811a49655721d3cf0c36b6d6` |

- 说明：上表为关键产物 sha256（演练实测）；完整逐文件清单可用 `cd dist && find . -type f -print0 | sort -z | xargs -0 sha256sum` 复算。`dist/petal2d.html`（24,377 B）等其余文件 hash 见上述命令或 `deliver/W7-F7/rehearsal.sh` 产物。

### 1.3 包体（实测 / 引用）

| 包体 | 大小 | 状态 / 证据 |
|---|---:|---|
| Web 构建 `dist/` | **60,537,079 B**（674 文件） | 本次干净目录 `build:all` 实测 |
| `dist-share/` | **40,748,750 B** | 本次 `publish.sh` 实测（`du -sb`） |
| 发布树（演练提交 `ba9a590`） | **42,514,867 B**（236 文件） | 本地 bare 仓库实测；未推真实远端 |
| 离线试玩包 `deliver/W7-F5/lingxu-1.0-rc-playable.zip` | **57,156,216 B**（539 文件） | 引用 `deliver/W7-F5@d6a8d7e`；sha256 `96afb3ea0dee1daaea73ef91d712f2f9e2b41ff9bdaa9396f834fb9975a60d57` |
| 预告片横版 `deliver/W7-F1/lingxu-trailer-60s-1920x1080.mp4` | 27,368,473 B | 引用 `deliver/W7-F1@80fa0d3`；sha256 `22422efd171e28e1e4417265942c17e0270f5e87c2de10b95861522f162871b0`（已按 git blob 复核） |
| 预告片竖版 `deliver/W7-F1/lingxu-trailer-60s-1080x1920.mp4` | 24,119,890 B | 引用同分支；sha256 `2138f1edfe7d05aa3d9356db5fbb7a79738c7ba2bd642308ad7ee55b6db7401a`（已按 git blob 复核） |
| 桌面安装包 | 无（本卡未打） | `scripts/build-desktop.mjs` 在，但未在本次演练/未验收；待 lead 定 |

---

## 2. 渠道与发布对象

| 渠道 | 现状 | 发布路径 / 命令 | 阻断 / 备注 |
|---|---|---|---|
| Web 试玩（线上） | 已上线（LEAD_NOTES：`1.0-rc`；F1/F5 实测标题仍 `v0.4.0`） | `bash scripts/publish.sh "<说明>"` → 发布仓库 `Hangee-AI/xiuxian-little-game-` → Cloudflare Pages `https://xiuxian1-a10.pages.dev/` | 本次只做本地 bare 演练；真实发布需 lead 执行 |
| 离线试玩包 | F5 已交（zip 57.16MB / 539 文件 / sha256 见 §1.3） | 本地分发；包内 `python3 start.py` 或 `start.bat` | 镜像线上 1.0-rc（`2a80d3d`）构建，不含 W7 波 1 分支；正式发布前需重打 |
| Steam | **未上架**，未定档、未定价、无发行商 | 无 | 商店页文案在 W7-F2 分支；G-04 Steamworks AI 披露回执 BLOCKED；价格/日期/地区/主体 `[待 lead 定]` |
| 桌面端（Windows/Electron） | 壳与 `scripts/build-desktop.mjs` 在，未产出/未验收 | `node scripts/build-desktop.mjs`（依赖 electron-builder，本卡未跑） | 待 K-02/lead 定是否纳入 1.0；系统需求表仍标「待 K-02 桌面壳实测回填」 |
| 实体/其他 | 无计划记录 | — | 不虚构渠道 |

---

## 3. 对外文案（引用与同步要求）

| 物料 | 分支 / 路径 | 状态与口径 |
|---|---|---|
| 商店页 2.0 | `deliver/W7-F2@b84b42ab0def` → `docs/packaging/P-27-store-page-2.0.md`、`deliver/W7-F2/store-page-2.0.md` | 可提交文案底稿，**不是已上线页面**；短描述 3 版（24/29/27 字）、长描述 8 段、What's new、10×1920 + 3×390 截图、7 件胶囊、20 标签、系统需求、语言表、AI 披露、88 BLOCKED、0/5 |
| 落地页 2.0 | `deliver/W7-F3@8d83b4d5c4c9` → `docs/store/landing.html`、`docs/store/media/landing-loop-1080p.mp4` | 静态文件已交（23 文件）；首屏循环 17.54s 静帧剪辑（非录屏），F1 到位后可替换；未部署；`/` 路由未动 |
| 60s 预告片 | `deliver/W7-F1@80fa0d3f798b` → `deliver/W7-F1/`、`docs/packaging/trailer/` | 横 1920×1080 / 竖 1080×1920 各 60.000s / 30fps；中英 SRT + 内嵌双轨；实机来自线上 `v0.4.0`，片尾 CTA 写 `v0.4.0`；1.0 正式前需 lead 决定是否补拍/改角标 |
| 结局分享卡 | `deliver/W7-F4@475f8a6795c9`（已在基线 `d769fbb`）→ `src/share-card*.js`、`docs/packaging/W7-F4-share-card.md`、`docs/review/w7/F4/` | 3 版式 × 3 真实样本 × 3 尺寸 = 27 张 PNG；本机 Canvas 生成、不外传；`verify_f4` PASS 271/271、`test-save` 15/15 |
| 试玩主持包 | `deliver/W7-F5@d6a8d7ef292b` → `docs/packaging/P-21-playtest-kit.md`、`docs/packaging/P-21-v3/` | 15 分钟主持脚本 + 观察表 + 反馈表 + 回收模板 + 同意隐私；0/5 BLOCKED |
| 图库 | 基线 `docs/packaging/W7-gallery/`（B1 3 张主视觉 × 横竖 × jpg/webp = 12 文件） | W7-B8 目标 30 张未交（G2 实测 6/30）；B1 素材 L-02 暂标 BLOCKED |
| README / 旧包装文档 | 基线 `README.md`、`docs/packaging/P-01/P-02/P-29` 等 | 仍含旧口径数字，**不得直接用于 1.0 对外**；需 lead 按正式口径统一回填（本卡未改） |

**文案硬口径（待 lead 正式发文确认）**：

- 事件 **717** · 字数 **346,716** · 心事 **265** · 人物 **44** · 开篇 **42** + 回响链 **46** · 图鉴 **244** 去重 **190**。
- 时长：R-18-08 记录对外「实读约 64 分（同时披露 raw 59）」；G2 实测 40 世中位 119 卡 / raw 66 / 实读 72 与 R-18-08 记录值有差，**待 lead 正式发文确认**后再统一对外。
- 结局：1.0-rc 接受「280 世 11/12 + `out` 定向测试 PASS」；**1.0 正式版必须 12/12**（W7-E2 未交，当前 280 世 11/12、缺 `out`）。
- 合流前检查：F2/F3/F5 仍写 E1 之前的字数口径，须在 lead 正式发文后统一改为 **346,716**；不得混用「717 + 旧字数」。

---

## 4. 标签（20 个，取自 F2 `P-27`）

`叙事` `剧情丰富` `选择导向` `多结局` `修仙` `角色扮演` `文字冒险` `时间管理` `资源管理` `独立` `单人` `水墨` `风格化` `氛围` `重玩价值` `角色培养` `哲理` `国产` `情感` `卡牌战斗`

不用的标签（会误导）：`开放世界` `多人` `动作` `类魂` `沙盒` `roguelike`。

---

## 5. 合规 / 隐私 / 适龄（来源：`src/legal-config.js`）

### 5.1 适龄提示（原文）

- 等级：**12+**（`age.badge` / `age.min=12` / `age.label=适龄提示`）
- 摘要：`本作含打斗、生死与旧伤情节，建议 12 周岁以上玩家游玩。`
- 说明：
  - `类型：单机、离线的中文修仙叙事游戏；无联机、无内购、无广告。`
  - `内容：剧情涉及打斗、生死、旧伤与人情债务等虚构情节。`
  - `建议：未成年人请在监护人陪同下游玩，合理安排时间。`

### 5.2 隐私政策要点（`src/legal-config.js` `privacy`）

- 不收集、不上传个人信息；没有账号、登录、支付、广告、统计 SDK 或遥测上报。
- 本机 `localStorage` 保存 `lingxu.` 前缀键（如 `lingxu.save.v1` 命簿、`lingxu.settings.v1` 设置、槽位、自动备份、图鉴、成就、后山/心渊/剑狱本地记录）；会话使用 `sessionStorage` 保存临时状态。
- 查看/导出：命簿 → 存档 / 带走命簿（纯 JSON）；设置可查看/重置；删除方式为清除站点数据或桌面版本机用户目录，删除后不可恢复。
- 第三方平台：若通过 Steam 等平台游玩，平台自身账号/支付/云存档/崩溃统计按平台隐私政策处理；本作不主动上传游戏进度。
- 未成年人保护与联系：12+；主体/邮箱/生效日期字段为 `TODO(用户填写)`（不编造）。

### 5.3 健康游戏忠告（原文）

`抵制不良游戏，拒绝盗版游戏。`
`注意自我保护，谨防受骗上当。`
`适度游戏益脑，沉迷游戏伤身。`
`合理安排时间，享受健康生活。`

---

## 6. 授权台账（L-02）与未闭环项

### 6.1 源包台账（`docs/packaging/L-02-rights-ledger.json`，权威）

| 项 | 实测 |
|---|---|
| 条目总数 | **651**（全部 `in_package`） |
| 一致率 | **100.00%**（651/651 matched；missing/extra/hash/size/duplicates/incomplete 均为 0） |
| clearance | **CLEAR 563 / BLOCKED 88 / REMOVED 0** |
| **88 条 BLOCKED** | W7-B1 主视觉 **12** + W7-B2 高光事件插画 **60** + W7-B3 立绘/表情 **16** |
| W7-B4 图标 | 404 条 CLEAR（程序化矢量） |
| BGM | 5 首 Ogg 全 CLEAR（C1 主题曲 1 + C2 场景 BGM 4） |
| 禁用素材 | 4 条 `record_only` 已移除（absent）；`prohibited` SDXL-turbo 未进包 |
| `node scripts/verify-rights-ledger.mjs` | **exit 0**，`pass:true`，`consistency_percent=100.00%` |
| `node scripts/verify-rights-ledger.mjs --strict` | **exit 1**，`compliance_pass=false`；open blockers：**G-04** Steamworks AI 内容披露表单回执、**G-06** BGM 授权/替换（含发布树遗留，`w6_15` 段未随 C1/C2 更新）、**G-08** 法务/lead 对 OpenRAIL 与 AI 披露口径签收 |

> 结论：**不得对外宣称「全部素材已获商用授权」或「BGM 已清权」**；88 条 BLOCKED 与 G-04/G-06/G-08 必须保留披露，解除责任人与时点待 lead/G5。

### 6.2 发布树禁用音频 / 结局 CG（本次演练实测）

- 发布树（`ba9a590`）中 11 个禁用音频 **全部 ABSENT**：`assets/voice/bgm/bgm-1..6.mp3`、`battle.mp3`、`ending.mp3`、`assets/music/tiyuan-01.mp3`、`intro-a-full.mp3`、`intro-b-full.mp3`。
- 保留：`assets/voice/intro-amb.mp3`、`assets/voice/sfx/chest_open.mp3` PRESENT。
- 结局 CG：`assets/endings/*` **8 张**齐全（ascend/fall/passing/retire 各横竖 2 张）。
- `THIRD_PARTY_LICENSES.txt` 与 `assets/fonts/LICENSE-NotoSerifSC.txt` 均在发布树内。

### 6.3 发布树台账（`docs/packaging/L-02-publish-tree-ledger.json`）

- 当前文件是 **旧发布树 `efbdd46` 快照**：751 文件 = 504 CLEAR / 247 BLOCKED（含 11 个 P0 禁用音频）。
- 演练树 `ba9a590` 为 **236 文件**；`node scripts/verify-rights-ledger.mjs --publish-tree <演练树>` 按旧台账核对一致性 **12.80%**（旧台账对应旧的 751 文件树），**exit 1**，但禁用音频检查 `found=[] / ok=true`。
- 临时重算（未覆盖正式台账）显示 236 文件、8 条 BLOCKED：8 张 `assets/endings/*` 因 `scripts/slim-release.py` 重编码与源图 hash 不同，被 `build-publish-tree-ledger.mjs` 归为 `baseline_hash_or_size_mismatch`（该脚本对 h04c 有重编码豁免、对 h04x 没有）。
- 另发现：`build-publish-tree-ledger.mjs` 对「基线命中且 hash 相同」统一返回 `CLEAR`，未继承源台账的 clearance，临时重算会把 W7-B2/B3 的 76 条 BLOCKED 显示为 CLEAR；**不能以临时重算替代源台账**。
- **待 lead/G5 定**：正式发布时按合流后最终发布树重建 `L-02-publish-tree-ledger.json`，并决定 h04x 重编码归类与 clearance 继承规则；本卡未改该脚本与正式台账。

---

## 7. AI 生成内容披露（`src/legal-config.js` 原文，逐字引用）

> 以下 7 句与 `src/legal-config.js` 的 `LEGAL_CONFIG.thirdParty.aiDisclosure` 完全一致，不改写、不缩写：

```text
本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。
文本：事件卡、人物对话与叙述文本由生成式 AI 辅助起草，再由开发者逐条改写、审校。
图像：场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像，经人工挑选与后期处理。
音频：背景音乐与部分环境音为 AI / 程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆。
视频：开场动画为 AI 生成视频，经剪辑与画幅处理。
3D：后山秘境五景的场景、贴图与音效由代码程序化生成（非 AI 模型输出）；后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。
以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。
```

- 补充披露（不改变上述原文）：W7-B1 主视觉、W7-B2 高光事件插画、W7-B3 立绘同属预生成 AI 图像，平台条款/生成记录未归档，L-02 暂标 `BLOCKED`。
- Steam AI 披露回执：**G-04 BLOCKED**，待用户/lead 在 Steamworks 提交并回填。
- 模型许可：DreamShaper-8（CreativeML OpenRAIL-M）+ LCM LoRA（openrail++）；SDXL-turbo 不可商用，未进交付。

---

## 8. 联系人 / 主体信息

以下字段在 `src/legal-config.js` 中全部为 `TODO(用户填写)`，**不得编造**：

| 字段 | 值 | 状态 |
|---|---|---|
| 运营主体全称 | `TODO(用户填写)` | 待用户填写 |
| 发行 / 出版主体 | `TODO(用户填写)` | 待用户填写 |
| 网站备案号（如适用） | `TODO(用户填写)` | 待用户填写 |
| 版号 / 出版审批状态 | `TODO(用户填写)` | 待用户填写 |
| 客服 / 合规联系邮箱 | `TODO(用户填写)` | 待用户填写 |
| 联系地址（如适用） | `TODO(用户填写)` | 待用户填写 |
| 生效日期 | `TODO(用户填写)` | 待用户填写 |
| 制作署名 | `灵墟项目组` | 已填 |

- 内部发布值守角色（沿用 P-09 / P-29）：R-LEAD（统一对外/Go-No-Go）、R-BUILD（构建/发布/回滚）、R-LEGAL（授权/AI 披露）、R-CS（客服/反馈）；实际人名与联系通道 **待 lead 定**。
- Steam / 发行商联系、价格、折扣、发售日、上线地区：**待 lead 定**。

---

## 9. 数字口径明细与内容指标门禁（不隐去）

| 指标 | 暂定值（G2 审计实测） | 状态 |
|---|---:|---|
| 事件卡 | 717 | 等 lead 正式发文确认 |
| `src/data_*.js` 中文 | 346,716 | 等 lead 正式发文确认 |
| 心事 | 265 | 沿用 R-18-06/08 |
| 人物 | 44（人物栏 27 / NPCS 11） | 沿用 R-18-06/08 |
| 开篇 / 回响链 | 42 + 46 | 沿用 R-18-06/08 |
| 主线 | 4 章 54 节点 | 沿用 R-18-06/08 |
| 图鉴 | 244 / 去重 190 | 沿用 R-18-06/08 |
| 40 世中位 | 119 卡（G2 实测；R-18-08 记录 117） | 口径差异待 lead 定 |
| 纯读 / 含决策 | raw 66 / 82；实读 72 / 88（G2 实测） | 与 R-18-08 的 64/59/79 差异待 lead 定 |
| 重复率 / 空档年 | 0.21% / 0（40 世） | 披露 |
| 280 世结局 | **11/12**（缺 `out`；`out` 定向测试 PASS） | **1.0 正式版必须 12/12（W7-E2 未交）** |
| 稀有层 300 世均值 | 24.6%（目标 ≥30%） | **metrics:gate FAIL** |
| 真人试玩 | **0/5（BLOCKED）** | 不得编造数据，P-21 模板为空白 |

- `metrics:gate`（G2 分支按 R-18-08 重算）：硬门槛 **20/24 通过 / 4 失败**（事件与字数目标待 lead 重发、稀有层 24.6%<30%、280 世 11/12）。
- `release:check`（W7-G2 分支 52 项）：**47 PASS / 5 FAIL**——缺 W7-F1 预告片/封面（分支未合）、W7-B8 图库 30 张、W7-E2 12 结局、1920 截图不足（F2 等分支未合）。
- 基线旧门禁（38 项）本次演练 **38 PASS / 0 FAIL**；合入 W7 分支后必须按 G2 新门禁重跑。
- **旧口径数字**：本卡新增文档/脚本/证据内不出现旧事件数与旧字数（自检脚本动态检测，0 命中）。

---

## 10. 发布签核清单（发布日逐项勾选，不得预勾）

### 10.1 构建与包体

- [ ] **★** 代码冻结：终版 commit 记录，除 P0 外无新提交
- [ ] **★** 干净目录 `npm ci` → `npm run build:all` exit 0；记录 `dist` 文件数/字节/入口 hash
- [ ] **★** 合入 W7 最终范围后重跑 `release-check`（G2 新门禁）全部清零；旧 38 项与 G2 52 项结果都留档
- [ ] **★** `bash scripts/publish.sh` 只在授权窗口执行；不 force 到受保护分支；失败不公告
- [ ] 记录发布树 commit、线上入口 hash、回滚快照（`rollback-publish.mjs`）
- [ ] 桌面安装包是否纳入 1.0（待 lead 定）；若纳入需补 `scripts/build-desktop.mjs` 实测与包体 hash

### 10.2 内容 / 文案 / 数字

- [ ] **★** lead 正式发文确认数字口径（事件 717 / 字数 346,716 / 265 / 44 / 42+46 / 244·190 或最终合流树实测值）
- [ ] **★** F2 `P-27`、F3 `landing.html`、F5 `P-21`/`OFFLINE`、README、P-01/P-02/P-29 全部按正式口径统一；不得混用新旧口径
- [ ] 标签 20 个、截图 10+3、胶囊 7 件、预告片横竖 + 中英 SRT 与最终版本一致（F1 实机 `v0.4.0` 角标/CTA 是否补拍，待 lead 定）
- [ ] W7-B8 对外图库 30 张补齐（当前 6/30）或 lead 明确降范围

### 10.3 合规 / 授权 / 隐私 / 适龄 / AI 披露

- [ ] **★** 88 条 BLOCKED（B1 12 / B2 60 / B3 16）逐条结清（补平台条款/生成记录/替换/移除）或 lead 书面接受风险并保持对外披露
- [ ] **★** `verify-rights-ledger --strict` 通过：G-04（Steam AI 披露回执）、G-06（BGM/发布树遗留状态回填）、G-08（法务/lead 签收）清零
- [ ] **★** 发布树按最终树重建 `L-02-publish-tree-ledger.json`，禁用音频 0、结局 CG 8、许可文件齐全
- [ ] **★** 真人试玩 ≥5 人并回收记录（当前 **0/5 BLOCKED**）；未完成不得写「已试玩/已验证好玩」
- [ ] `src/legal-config.js` 用户填写全部 `TODO(用户填写)`（主体/邮箱/备案/版号/地址/生效日期）
- [ ] 隐私政策、用户协议、适龄 12+、健康忠告、AI 披露 7 句在游戏内与商店/落地页一致
- [ ] 价格/折扣/发售日/地区/发行商/Steam 状态：只用 lead 拍板值，未定保持待定

### 10.4 发布日与发布后

- [ ] **★** 发布前快照 + 回滚 dry-run；值守角色在线
- [ ] 发布后核对 `/`、`/scenes.html`、`/shijing.html`、`/yujian.html`、`/petal2d.html`、`/dungeon.html` 可开、入口 hash 与构建一致、console error 0
- [ ] 发布记录表回填（版本/源 commit/发布树 commit/线上 hash/问题/执行人）
- [ ] 首小时反馈分诊（P0/P1/P2）与回滚/热修决策

---

## 11. 本次演练的可复现命令（摘要）

```bash
# 0) 依赖（不提交 node_modules）
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci

# 1) 干净目录复制（排除 .git/node_modules/dist/dist-share/out/release）
#    脚本会自动完成 2)–4) 并生成本文件的证据：deliver/W7-F7/rehearsal.sh
bash deliver/W7-F7/rehearsal.sh --out docs/review/w7/F7

# 等价手工命令（在干净副本内）：
npm run build:all               # exit 0 · dist 674 文件 / 60,537,079 B
node scripts/release-check.mjs  # exit 0 · 38 PASS / 0 FAIL（基线旧门禁）
# 发布演练：把 publish.sh 的 SSH/HTTPS 地址经临时 GIT_CONFIG_GLOBAL 重写到本地 bare 仓库
# 并放置 dummy .publish-token；不触碰真实发布仓库、不部署
bash scripts/publish.sh "rehearsal W7-F7 clean publish"   # exit 0
```

说明：演练用 `GIT_CONFIG_GLOBAL` 临时配置把 `ssh://git@ssh.github.com:443/Hangee-AI/xiuxian-little-game-.git` 与 `https://x-access-token:<dummy>@github.com/Hangee-AI/xiuxian-little-game-.git` 重写到 `file:///tmp/.../publish.git`；`publish.sh` 本身未改。dummy token 仅用于满足脚本读取 `.publish-token`，不是任何真实凭据。

---

## 12. 本次演练结果（实测，exit 0）

| 步骤 | 命令 | 退出码 | 关键结果 |
|---|---|---:|---|
| 干净复制 | tar 复制工作树（排除 `.git/node_modules/dist/dist-share/out/release`）+ 软链 `node_modules` | 0 | 起跑前 `dist/`、`dist-share/` 均不存在 |
| 构建 | `npm run build:all` | **0** | dist **674 文件 / 60,537,079 B**；entry `assets/index-CKKHFe_A.js` / `index-C8bpnKBU.css` |
| 门禁 | `node scripts/release-check.mjs` | **0** | **38 PASS / 0 FAIL**「全部通过」 |
| 发布演练 | `bash scripts/publish.sh "rehearsal W7-F7 clean publish"` | **0** | 本地 bare 提交 `ba9a590d14d4503f0db5f84abb44656e9e119514`；树 **236 文件 / 42,514,867 B**；11 禁用音频 ABSENT；endings 8；`intro-amb`/`chest_open` PRESENT |
| 差异核对 | `dist` vs 发布树关键文件 sha256 | 0 | `index.html`/`scenes.js`/`scenes.html`/`pano.js`/`shijing.js`/`yujian.js`/`petal2d.js`/`dungeon.html`/`sw.js`/`pfx-lite.js` 逐字节一致 |

证据：`docs/review/w7/F7/`
- `build-all.log`、`release-check.log`、`publish.log`
- `rehearsal-summary.json`（关键产物 sha256 + 文件数/字节）
- `verify-rights-ledger.json`、`verify-rights-ledger-strict.json`、`verify-rights-ledger-publish-tree.json`、`l02-audit-summary.json`、`l02-consistency.md`
- `rehearsal-commands.txt`

> 诚实声明：本次发布演练写的是 `/tmp` 下的本地 bare 仓库（通过临时 git URL 重写），**没有**推真实发布仓库、**没有**部署、**没有**访问线上；`publish.sh` 末尾打印的 Cloudflare 提示为脚本固定输出，不代表真实上线。真实发布由 lead 在授权窗口执行。

---

## 13. 阻断项 / 已知差异 / 待 lead 定（Go/No-Go）

| # | 类型 | 问题 | 归属 / 建议 |
|---:|---|---|---|
| 1 | **★ 阻断** | 88 条 BLOCKED（B1 12 / B2 60 / B3 16）未清权；G-04/G-06/G-08 strict 未过 | W7-G5 / C1/C2 / B1-B3 / lead；补证、替换或书面风险接受 |
| 2 | **★ 阻断** | 真人试玩 0/5 | 用户侧组织；F5 材料已就绪，不得编造 |
| 3 | **★ 阻断** | lead 尚未正式发文确认数字口径；F2/F3/F5 与 README/旧包装文档仍混用旧字数 | lead 发文后统一回填 |
| 4 | **★ 阻断** | `metrics:gate` 4 硬失败：事件/字数目标、稀有层 24.6%<30%、280 世 11/12 | lead 重发口径 / W7-E2 / W7-E6 |
| 5 | **★ 阻断** | W7-G2 升级门禁 47 PASS / 5 FAIL：F1/F2/B8/E2 等未合入、1920 截图不足、图库 6/30 | lead 合流 + W7-B8/E2/F1/F2 |
| 6 | **★ 阻断** | 版本号不一致（基线 `0.4.0` / main `1.0.0-rc.1` / 线上页脚 `v0.4.0`） | lead 统一版本与标题页 |
| 7 | **★ 阻断** | `legal-config.js` 主体/邮箱/备案/版号/地址/生效日期全为 `TODO(用户填写)` | 用户填写；不编造 |
| 8 | **★ 阻断** | 发布树授权台账为旧快照 `efbdd46`，与演练树不一致；h04x 重编码归类与 clearance 继承口径待定 | lead/G5 重建并重签 |
| 9 | 重要 | F1 实机取自线上 `v0.4.0`，片尾 CTA 写 `v0.4.0`；是否补拍 1.0 画面待定 | W7-F1 / lead |
| 10 | 重要 | F3 首屏循环为静帧剪辑非录屏；F5 zip 镜像线上 1.0-rc 不含 W7 波 1 分支 | F3/F5 / lead，正式前重做/替换 |
| 11 | 重要 | 桌面端安装包未产出/未验收；系统需求表为暂定 | K-02 / lead 定是否纳入 1.0 |
| 12 | 提示 | 现有基线文档（README、P-01/P-02/P-29、W7-F4 文档等）仍含旧口径；本卡未改 | lead 统一清理；对外前必须完成 |
