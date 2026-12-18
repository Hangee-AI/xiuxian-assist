# 灰度 / 预览发布方案 · W6-11

> 适用：Web 发布链（发布仓库 `Hangee-AI/xiuxian-little-game-` `main` → Cloudflare Pages → <https://xiuxian1-a10.pages.dev/>）。
> 基线：线上 0.4.0（发布树 `efbdd46`）；本卡不执行真实预览推送（只做 dry-run 演练，线上未动）。

## 0. 结论先行（平台限制）

- **平台原生不支持**：Cloudflare Pages **没有**按百分比（10%/50%）或按路径（`/scenes` 新旧并存）的流量灰度/金丝雀路由；也没有 A/B 分流。它在生产分支（当前 `main`）上是「一次部署、全量切换」。
- **平台支持**：**分支预览部署（preview deployments）**。向发布仓库推非生产分支（如 `preview-w6-11`）会自动生成独立预览部署，通常地址为 `https://<branch>.<project>.pages.dev/`（分支名不要带 `/`；项目子域/项目名以 Cloudflare Pages 控制台为准），**不改变生产域名内容**；另有按 commit hash 的预览别名（以控制台为准）。
- **替代方案（当前采用）**：
  1. **preview 分支整站预发**：候选发布树推到 `preview-*` 分支 → 在预览 URL 做发布前检查/真人走查；
  2. 通过后按正常发布链更新 `main`（全量切换，CF 约 1 分钟生效）；
  3. 发布后 1 小时高频探测 + 回滚预案（`ROLLBACK-PLAYBOOK.md`），出事 5 分钟内回到上一发布树。
- **不成立的「假灰度」**：`?v=` / `?debug=1` 只是查询参数/缓存破坏，不是服务端分流（纯静态站，没有按参数切版本的能力）；4 个入口（云游/后山等）是页面路径，不是流量比例开关；生产 main 上同时放新旧资源不会自动让一半玩家走新版（`index.html` 只能引用一套 hash 入口）。
- **未来可选（当前未配置，待 lead 定）**：自定义域名 + Cloudflare Worker/Rules 做按路径/比例的请求分流；需要 Cloudflare 账号 zone、Worker 部署与自定义域名，当前只有 `*.pages.dev` 且本卡无 CF 凭证，未实现、未验证。

## 1. 前置条件与未知项（发布前确认）

| 项 | 现状 | 需要谁确认 |
|---|---|---|
| Cloudflare Pages 项目名 / `*.pages.dev` 子域 | 线上为 `xiuxian1-a10.pages.dev`；脚本默认按 `--project xiuxian1-a10` 推导预览 URL | R-PLAT（发布前在控制台确认） |
| 项目接入方式 | 发布链是 Git push 发布仓库 `main` 触发 CF；**是否启用 Git 集成分支预览**需控制台确认 | R-PLAT |
| 分支预览开关 | CF Pages 默认非生产分支可预览；若关闭/项目是 Direct Upload，推 preview 分支不会生成预览 | R-PLAT |
| CF API/账号凭证 | 仓库无 CF token（也不应入库）；`deploy-cloudflare.mjs` 走 Direct Upload 需 `CF_ACCOUNT`/`CF_TOKEN` | R-LEAD/R-PLAT |
| 预览访问保护 | 预览 URL 默认公网可访问（除非另配 Cloudflare Access）；不要放敏感信息 | R-PLAT |
| 构建配额 | 每次 preview 分支 push 会触发一次构建，消耗项目构建额度/时间 | R-PLAT |

> 若确认项目不是 Git 集成（而是 Direct Upload），则「推 preview 分支」路径不成立；替代为第 4 节的 Direct Upload preview 或回到「仅本地/无灰度」并加强发布后值守。

## 2. 可执行的「灰度 1 步」方案

### 方案 A（推荐先验证预览管线）：把当前/指定发布树 commit 推 preview 分支

脚本：`scripts/preview-publish.mjs`（**只允许 `preview-*` / `gray-*` 分支；拒绝 main/assist/production；dry-run 不 push；push 后校验生产 main 未变**）。

```bash
# 第 0 步：只读演练（不 push；确认候选 commit 存在、分支名安全、main 不变）
node scripts/preview-publish.mjs --commit efbdd46 --branch preview-w6-11 --dry-run

# 灰度 1 步：推 preview 分支（只推 preview 分支，不动 main），并等待预览 URL 200
node scripts/preview-publish.mjs --commit efbdd46 --branch preview-w6-11 --wait
# 默认探测 https://preview-w6-11.xiuxian1-a10.pages.dev/；若实际预览 URL 不同：
#   --preview-url https://<实际预览地址>/   （或在 Cloudflare Pages 控制台 Deployments 查看预览链接）
```

说明：
- 该操作在生产发布仓库新建/更新 `refs/heads/preview-w6-11`，**不修改 `refs/heads/main`**；生产域名继续是 `efbdd46` 的 0.4.0。
- 等待 CF 构建（通常 1–2 分钟；`--wait --timeout 180` 每 15 秒探测）。
- 预览验证通过后，用正常发布链把候选合入/推送到 `main` 完成全量切换；如不通过，删除预览分支即可（见 §5），生产零影响。

### 方案 B：候选发布树只在 lead 本地 `.publish-tree`（未推 main）时预发

当前 `scripts/publish.sh` 的 `[5/5]` 会直接 push `main`，**没有 `--no-push` 参数**（本卡不改 hot 文件 `publish.sh`；是 lead 待拍板的增强项）。若要在真正上线前预发候选树：

```bash
# 在 lead 完整工作区：
# 1) 按 publish.sh [1/5]–[4/5] 完成构建、dist-share 同步、.publish-tree 本地 commit（不执行 [5/5] push main）
# 2) 用本地发布树 clone 推 preview 分支（脚本支持 --from-dir；仍然只推 preview-*）
node scripts/preview-publish.mjs --from-dir ../.publish-tree --commit HEAD \
  --branch preview-w6-11 --dry-run
node scripts/preview-publish.mjs --from-dir ../.publish-tree --commit HEAD \
  --branch preview-w6-11 --wait
```

说明与限制：
- 需要 lead 手工控制 `.publish-tree` 的本地提交阶段；若不想手工控制，可先走方案 A 验证当前发布树/预览管线，或把候选发布到 preview 分支（需先从 `.publish-tree` push 该 commit 到 preview 分支）。
- 预览分支与 `main` 是两个独立部署；**预览通过不等于 main 已更新**，仍需执行 `publish.sh` 或推 `main` 完成全量发布。

### 方案 C：Direct Upload 预览（仅当有 CF API 凭证且项目为 Direct Upload）

```bash
# 需先安装/具备 wrangler 与 CF API token（本仓库未内置 wrangler；token 不得入库）
npx wrangler pages deploy dist --project-name=<项目名> --branch=preview-w6-11
```

- 现有 `scripts/deploy-cloudflare.mjs` 只做 Direct Upload 生产部署（未带 `--branch` 预览参数）；不要在有线上风险时直接拿它试生产项目。
- **当前不可执行**：无 CF 凭证/账号信息；状态：**待 lead 定**。

## 3. 预览环境验证步骤（与发布日清单衔接）

```bash
# 1) 拿到预览 URL 后，生成预览快照（只读；注意这是预览不是生产）
node scripts/rollback-publish.mjs snapshot --url https://preview-w6-11.xiuxian1-a10.pages.dev/ \
  --out /tmp/preview-w6-11.json

# 2) 发布日检查（lead 完整工作区才能跑 DIST-01/ONLINE-02 的本地 dist 对比；
#    轻量 clone 会显示 SKIP，属环境限制）
node scripts/release-day-check.mjs --phase all \
  --url https://preview-w6-11.xiuxian1-a10.pages.dev/ \
  --snapshot /tmp/preview-w6-11.json --skip-tests

# 3) 人工走查（与 P-29/P-09 §5.2 一致）
#    - /、/scenes、/shijing、/yujian、/petal2d、/dungeon、/panorama 全 200 且非 SPA 回退页
#    - 标题版本、首屏/移动 1440×900 & 390×844 无横向滚动、console error=0
#    - 存档：新档/旧档/刷新；断网兜底
#    - 受影响功能专项回归
```

- 对比结论：预览通过 → 进入发布日清单（`RELEASE-DAY-CHECKLIST.md`）；预览失败 → 修候选后重推 preview 分支（或 `--force` 更新预览分支，仅影响 preview），生产不动。
- `snapshot --url <preview>` 的 `release_tree` 字段记录的是发布仓库 main（不是 preview 分支 commit）；**仅用于线上 hash 比对/健康检查**，不要把预览快照当成生产回滚快照。生产回滚快照必须用生产 URL 生成（见 `ROLLBACK-PLAYBOOK.md`）。

## 4. 域名切换 / 分路径灰度（平台能力说明）

- **Cloudflare Pages 生产分支切换**：在控制台 Settings/Builds & deployments 把 Production branch 改成另一分支，或把另一分支合并到 `main`；这是全量切换，不是多版本并存。当前生产分支 = `main`；**不要**为了灰度随意改生产分支配置（需要 R-PLAT/lead 操作并确认）。
- **自定义域名**：当前只使用 `xiuxian1-a10.pages.dev` 默认域名；没有自定义域名/多域名映射，无法做「旧域名→旧版、新域名→新版」的并行灰度。若有自定义域名，可在 CF Pages 后台绑定并把旧部署 preview 绑到子域名，但当前未配置。
- **分路径**：无原生路径路由；需要 Cloudflare Worker / Rules 按 cookie/header/path 重写到不同部署 URL；当前无 zone/Worker/域名配置，**未实现**。
- **回滚**：详见 `ROLLBACK-PLAYBOOK.md`（脚本回滚发布树 main / CF 控制台回滚上一部署均可，无需依赖灰度）。

## 5. 清理预览分支

验证结束（无论通过与否）删除预览分支，避免后续每次 push 触发无意义构建：

```bash
git push https://github.com/Hangee-AI/xiuxian-little-game-.git --delete refs/heads/preview-w6-11
# 只删 preview 分支；不动 main。CF 控制台的历史预览部署可按需保留/删除。
```

## 6. 限制清单（写进报告）

1. Cloudflare Pages **不支持**原生按百分比/按路径灰度；本方案是「整站 preview 预发 + main 全量切换」。
2. 是否真正生成预览 URL 依赖项目的 Git 集成与分支预览开关，本卡无 CF 控制台/API 凭证，**未在真实项目上验证**（已实测脚本 dry-run 与分支安全校验；真实预览推送未执行）。
3. `scripts/publish.sh` 无 `--no-push`/候选提交参数；真正上线前预发需 lead 手工在 `.publish-tree` 造提交（或后续给 publish.sh 加 dry-run/暂停参数——**待 lead 定**）。
4. `?v=` 不能做灰度；若浏览器/SW 缓存旧资源，用无痕/硬刷新，不通过 query 参数切版本。
5. 预览 URL 默认公网可访问；不要放未发布敏感信息，必要时在 CF 控制台加 Access。
6. 若项目实际为 Direct Upload 而非 Git 集成，preview 分支方案不生效；改用 wrangler `--branch`（需 CF 凭证，当前缺）。

## 7. 残留 / 待 lead 定

1. 项目名/子域、Git 集成与分支预览是否开启（R-PLAT 控制台确认）。
2. 是否为 1.0 引入自定义域名 + Worker 分路径/比例灰度（成本、权限、维护；默认不做）。
3. 是否给 `scripts/publish.sh` 增加 `--no-push` / `--dry-run` / `--preview-branch` 支持（让候选树预发一条命令完成）。
4. 是否安装 wrangler 作为 Direct Upload 预览备用（依赖与凭证管理）。
5. 预览分支命名规范/保留期限与谁来清理。
