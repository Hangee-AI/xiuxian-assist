# LX-INT11 · 合流冲突与热文件复核（H-07）

- 日期：2026-12-17
- 基线：`lingxu/integration` @ `024baaf`（LX-INT10，与 H-07 切出点一致）
- 输入：`deliver/H-07` @ `78bc939`（`f50fb4e` 素材入库 + `78bc939` 报告），来自 `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/H-07/H-07.bundle`（sha256 `33a3cdacb405bb56d8da35dd55b9099369c913a010ef67d8b976b345d41a4417`）
- 合流方式：`git merge --no-ff deliver/H-07` → **`1d6dc32`**
- 许可复核修复：**`ed6911b`**（移除 4 首 BGM + 恢复 `src/bgm.js` 基线 + 台账/署名/核验文档）

## 1. 冲突统计

| 项 | 结果 |
|---|---|
| Git 文本冲突 | **0** |
| 冲突标记（`<<<<<<<` / `>>>>>>>`） | 0（src / 根 HTML / publish.sh 全扫） |
| 合并后 `src/bgm.js` 处置 | 因许可复核移除 4 首 BGM，恢复为 `024baaf` 基线版本（无差异） |
| 最终相对基线（`024baaf..ed6911b`） | 16 files changed, 521 insertions(+), 10 deletions(-) |

## 2. 逐文件复核（H-07 相对基线改动）

| 文件 | H-07 改动 | 集成线自 024baaf 起 | 冲突 / 备注 |
|---|---|---|---|
| `src/audio.js` | +25（`FILE_SFX.chest`、`SOUND.chest`、`GROUP_OF.chest`） | 0 改动 | 无冲突；保留（CC0 开箱音效 + 合成兜底） |
| `src/scenes.js` | +1（后山宝匣结算 `sfx('chest', true)`） | 0 改动 | 无冲突；保留 |
| `src/fonts.js` | 恢复 `FONT_URL='./assets/fonts/NotoSerifSC-subset.woff2'` | 0 改动 | 无冲突；保留（OFL 字体已核验） |
| `shijing.html` | +10（恢复 `@font-face`） | 0 改动 | 无冲突；保留 |
| `scripts/publish.sh` | +10/-?（字体同步源优先 `public/assets/fonts`） | 0 改动 | 无冲突；保留 |
| `src/bgm.js` | `TRACKS` 6→4 / 注释改 CC-BY | 0 改动 | 无 Git 冲突；**LX-INT11 许可复核后主动回退基线**（4 首 BGM 不随包） |
| `public/assets/fonts/*` | +2（woff2 + OFL 文本） | 0 | 新增，无冲突 |
| `public/assets/textures/*` | +4 CC0 JPG | 0 | 新增，无冲突 |
| `public/assets/voice/sfx/chest_open.mp3` | +1 CC0 | 0 | 新增，无冲突 |
| `public/assets/voice/bgm/bgm-1..4.mp3` | +4 | 0 | **许可复核后未入库 / 已移除**（见 `docs/art/LICENSE_VERIFY.md`） |
| `assets/CREDITS.md` | +43 | 0 | 合并后按删除 BGM 调整：移除 BGM 署名段，保留字体与 CC0 署名 |
| `docs/art/LICENSE_LEDGER_H07.md` | +117 | 0 | 合并后补充「BGM 已移除出包，仅留台账」说明 |
| `docs/art/LICENSE_VERIFY.md` | — | — | LX-INT11 新增：逐项回源核验记录 |
| `docs/handoff/REPORT_H-07.md` | +144 | 0 | 原报告保留，不改历史记录 |

## 3. 冲突判定结论

- H-07 从 `024baaf` 切出，集成线自身零改动，合并为干净合并（0 冲突）。
- 唯一需要集成人处置的不是文本冲突，而是**许可冲突**：H-07 的 4 首 BGM 在 FMA 标 CC BY 4.0，但权利人 Purple Planet 自站条款规定「售卖的游戏中商用需 Standard $8 授权」；按任务要求移除出包、仅留台账。
- 合并后 `node --check` 通过：`src/audio.js`、`src/bgm.js`、`src/fonts.js`、`src/scenes.js` 全 OK；四步构建全 exit 0。
