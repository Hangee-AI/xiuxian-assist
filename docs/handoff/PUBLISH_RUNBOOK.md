# 发布 Runbook（PUBLISH_RUNBOOK）

> R-26 F-02 · 2026-12-22 · 线上：https://xiuxian1-a10.pages.dev （Cloudflare Pages 监听 `Hangee-AI/xiuxian-little-game-` 的 `main`，push 后约 1–3 分钟生效）

## 0. 结论先行

| 仓库 | 用途 | 能用的推送方式（实测） | 不能用的方式 |
| --- | --- | --- | --- |
| `Hangee-AI/xiuxian-assist`（公开镜像 / 协作分支 `assist`） | 交接文档、代码提交、临时搬运分支 | VM 上 `git push origin HEAD:assist`（HTTPS + `.publish-token` 内嵌）✅ | — |
| `Hangee-AI/xiuxian-little-game-`（**发布库**） | 只由 `scripts/publish.sh` 推；CF Pages 的源 | **HANG（Windows）SSH**：`ssh://git@ssh.github.com:443/Hangee-AI/xiuxian-little-game-.git`，用 HANG 的 `~/.ssh/id_ed25519` ✅ | VM 无 SSH key；VM 的 `.publish-token`（fine-grained PAT）push → 403 `Permission … denied to Hangee-AI` ❌；用户 12-22 给的 classic PAT 同样 403 ❌（读 `ls-remote` 可以） |
| `Hangee-AI/xiuxian-src`（私有源） | 需要时单独推 | 同 assist（HTTPS + 有权限的 token），本轮未涉及 | — |

**一句话**：VM 上 `bash scripts/publish.sh "msg"` 负责「打包 → 同步 dist-share → 生成 `.publish-tree` 提交」；**最后那一下 push 现在必 403**，要由 HANG 走 SSH 补推（§3）。哪天真机/CI 配好了 SSH，`publish.sh` 的 SSH 分支会自动成功，不需要 §3。

## 1. 发布前门禁（必须全过，缺一不发布）

```bash
cd /home/user/lingxu                                   # VM（Windows 上同理：lingxu 仓库根）
export TEMP="$PWD/.tmpbuild" TMP="$PWD/.tmpbuild"      # PowerShell: $env:TEMP="$PWD\.tmpbuild"; $env:TMP=$env:TEMP
npm run build:all                                      # 30–60s：vite build + pixelfx/abyss/backhill/secret-realm + shijing/petal2d/yujian/viewer + split + slim
npm run release:check                                  # 必须 0 FAIL（版本号、禁音名单、发布清单等）
node scripts/regress.mjs                               # 5 张基准图：0 console error / uncaught
node scripts/regress-browser.mjs                       # 5 个浏览器测试（F-01：自动找 Chrome/Edge）
node scripts/qa-walk.mjs --vp 1440,390 --out docs/review/rc5-qa   # 双视口整局：0 FAIL / 0 console / 0 HTTP≥400
node scripts/qa-state.mjs --out docs/review/rc5-qa/state          # 带状态存档回归：0 FAIL
node scripts/qa-audit.mjs --out docs/review/rc5-qa/audit          # Esc 层级 / 390 竖屏 / 旧页清单
```

- **版本号改动 4 处**（四处必须一致，release-check 会核对）：
  1. `package.json` → `version`
  2. `scripts/release-check.mjs` → `EXPECTED_VERSION`
  3. `app-version.json` → `webVersion`
  4. `THIRD_PARTY_LICENSES.txt` → 第 3 行「版本：1.0.0-rc.X（日期）」（搜旧版本号替换）
- 构建产物：`dist/`（含 `scenes.js` ≈3.1MB、`assets/index-<hash>.js/css`、`yujian.*`、`shijing.*`、`petal2d.*`、`sw.js`…）；`dist/` **不含** `app-version.json`（在仓库根 / `dist-share`）。
- 红线复查：`R21_FORBIDDEN_AUDIO` 不得进发布树（`publish.sh` 自检会阻断，见 §5）；不 `git add -A` 仓库根 700+ 遗留文件；不删 `public/assets`、`docs/review` 旧证据；R-19 口径数字不改。

## 2. VM 上跑 publish.sh（会成功到提交、在 push 处 403 退出，这是预期）

```bash
cd /home/user/lingxu && bash scripts/publish.sh "release: 1.0.0-rc.5 — …" > /home/user/publish-rc5.log 2>&1; echo EXIT=$?
```

脚本做的事（`scripts/publish.sh`）：`[1/5]` `node --check src/*.js` → `[2/5]` 打 pixelfx/viewer/shijing/yujian/petal2d → `[3/5]` 同步 `dist-share`（页面 + 素材 + 字体 + `app-version.json` + `THIRD_PARTY_LICENSES.txt` + 回补旧 8 首 BGM/旁白/CG；清 W7 ogg/sfx；`slim-release.py` 瘦身）→ `[4/5]` 在 `/home/user/.publish-tree` fetch/reset 远端 main 作为基底 → `[5/5]` 叠加本次产物、`git add -A`、`git commit`、校验禁音/回补/字体/结局 CG → 试 SSH（VM 无 key 必失败）→ 退 https（token 对发布库 403）→ `推送失败` exit 1。

**怎么确认「只差最后一推」**：看日志里 `[5/5]` 之后出现 `403` / `Permission to Hangee-AI/xiuxian-little-game-.git denied`，且 `git -C /home/user/.publish-tree log --oneline -1` 是本次新提交、`git status` 干净。此后**不要**再改 `dist-share` 或重跑构建（否则 tree 会变）。

## 3. 403 处置：HANG 走 SSH 补推（rc.4 与 rc.5 都这么推的）

思路：发布树大（几十 MB），不在两机之间搬全量；只把本次 delta（`publish.sh` 新提交相对其父提交的变更文件）经 `xiuxian-assist` 临时分支搬到 HANG，在 HANG 的 `.publish-tree` 里叠加成同 tree 的提交，再用 SSH push 到发布库 `main`。

### 3.1 VM：把 delta 推到 assist 的临时分支

```bash
cd /home/user/.publish-tree
git log --oneline -2                                  # 记下本次提交（HEAD）与上一版（HEAD~1）
git diff --name-status HEAD~1 HEAD                    # 看 delta（通常几十个文件：scenes.js / index.html / assets/index-*.js 等）
# 把 delta 文件拷进一个临时目录，git init 后提交、推到 assist 的临时分支（分支名如 relay/rc5-YYYYMMDD）
ORIGIN_URL="$(git -C /home/user/lingxu remote get-url origin)"   # 内含 token，别 echo / 别写进日志
#  ...（cp --parents 变更文件到 /home/user/relay-rc5；git init; git add -A; git commit; git push "$ORIGIN_URL" HEAD:relay/rc5-YYYYMMDD）
```

> 注意：`git diff --name-status` 里如果有删除（`D`），HANG 端对应文件要删掉（见 3.2 的 `rsync --delete` 或手工 `git rm`）。
> 也可以直接 `git format-patch`/bundle，但本次 delta 含二进制大文件，用「拷文件 + 临时分支」最稳。

### 3.2 HANG（Windows）：fetch → 叠加 → commit → SSH push

切环境：`manage_environment(action="switch", env_id="client:582478:744820068582144")`，用 PowerShell 工具执行：

```powershell
$git = "C:\Program Files\Git\cmd\git.exe"
$pt  = "C:\Users\18007\Documents\deepseek-harness\default-workspace\.publish-tree"
# 1) 先确认 HANG 的 .publish-tree 与远端发布库 main 同一基底（git rev-parse HEAD 对得上），否则先 git fetch origin main && git reset --hard FETCH_HEAD
& $git -C $pt fetch ssh://git@ssh.github.com:443/Hangee-AI/xiuxian-assist.git relay/rc5-YYYYMMDD
& $git -C $pt checkout FETCH_HEAD -- .        # 把 delta 叠加到工作区（删除项需另 git rm）
& $git -C $pt add -A
& $git -C $pt commit -m "release: 1.0.0-rc.5 ..."
& $git -C $pt push origin HEAD:main           # origin 是 SSH：ssh://git@ssh.github.com:443/Hangee-AI/xiuxian-little-game-.git
& $git -C $pt rev-parse HEAD                  # 记下新提交
```

- HANG 的 `core.autocrlf=true` 不影响 blob（rc.4 实测 tree hash 与 VM 一致）；**以 `git -C $pt rev-parse HEAD^{tree}` 与 VM 的 `.publish-tree` 对照为准**。
- 推完在 VM 上删掉 assist 临时分支：`git -C /home/user/lingxu push origin --delete relay/rc5-YYYYMMDD`。
- 若 HANG 的 `.publish-tree` 不是最新基底（比如别人推过），先 `git fetch origin main` → `git reset --hard FETCH_HEAD`，再重复 3.2（**不要 force push 覆盖别人**）。

## 4. 发布后核对（自动化，逐条做，别只看「完成」）

```bash
BASE=https://xiuxian1-a10.pages.dev
# ① 首页引用的入口 hash = 本地 dist/index.html
curl -s $BASE/ | grep -oE 'assets/index-[A-Za-z0-9_-]+\.(js|css)' | sort -u
grep -oE 'assets/index-[A-Za-z0-9_-]+\.(js|css)' dist/index.html | sort -u
# ② 版本号
curl -s $BASE/app-version.json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).webVersion))"   # 期望 1.0.0-rc.5
# ③ scenes.js 与本地 dist 同一份（sha1 + 字节数）
curl -s $BASE/scenes.js | sha1sum ; sha1sum dist/scenes.js ; curl -sI $BASE/scenes.js | grep -i content-length
# ④ 关键页 200 且不是「SPA 回退成 index」：首页 / scenes.html / panorama.html / shijing.html / yujian.html / petal2d.html / dungeon.html / r25-play.html / ui-r25.html / ui-lab.html / audio-audition/
node scripts/qa-audit.mjs --out docs/review/rc5-qa/audit --only links --live $BASE
# ⑤ 线上双视口整局复验（不再改代码，结果直接当线上证据）
node scripts/qa-walk.mjs --live $BASE --vp 1440,390 --maxiter 1200 --maxms 420000 --out docs/review/rc5-qa-online
```

- **CF 生效等待**：push 成功到线上可见约 1–3 分钟；轮询 `curl -s $BASE/app-version.json` 直到 `webVersion` 变成本次版本、或首页 index hash 换成新的（别在旧 hash 上就下结论）。
- 若 5 分钟后仍是旧版：看 CF Pages 部署列表 / 确认推的是 `main` 且提交是预期那个；必要时重推同一提交（`git push -f origin HEAD:main`）或等 1 分钟再查。
- 线上复验通过后：把 `docs/review/rc5-qa-online/`（截图 + `qa-walk-result.json`）留作证据；`docs/review/rc5-qa/` 的结果 JSON + 截图 **入 git**（assist 分支；VM 是 sparse-checkout，需要 `git sparse-checkout add docs/review/rc5-qa` 或 `git add --sparse`）。
- 回执：写回 `docs/handoff/LEAD_NOTES.md` 顶部（格式：`## <标题>（<时间>，lead）` + `- **要点**：…`，含线上 hash / scenes.js sha1 / 双视口结果 / 测试摘要）。

## 5. 发布树自检（publish.sh 内会阻断，出问题先看这里）

- `R21_FORBIDDEN_AUDIO`（W7 的 5 首 `.ogg` + 24 条 `sfx-*.ogg` + `tiyuan-01.mp3`）不得在发布树出现；`assets/voice/sfx/sfx-*.ogg` 也会被 find 清除；残留 → `[阻断] 发布树仍含 W7 下线音频`。
- `R21_REQUIRED_AUDIO`（旧 8 首 BGM `bgm-1..6.mp3` / `battle` / `ending`、`intro-a/b-full.mp3`、`intro-amb.mp3`、`intro-a/b.mp4` 进场 CG）必须都在；缺 → `[阻断] 发布树缺少 R-21 H4 回补音频/CG`。
- `R21_FONT_FILES`（4 woff2 + 4 OFL LICENSE）必须都在。
- `dist/assets/endings/*` 必须 ≥8 个文件且全部进发布树。
- `dist-share/index.html` 是 panorama 入口，**线上根 `/` 必须用 Vite 的 `dist/index.html` 覆盖**（`publish.sh` 的 `cp -f "$ROOT/dist/index.html" "$PORT/index.html"` 就是干这个的，别删）。
- 剑狱 `dungeon.html` 以 `dist/dungeon.html` 为准（`dist-share` 里那份是 11 月旧版）。

## 6. 常见失败与处置

| 现象 | 原因 | 处置 |
| --- | --- | --- |
| `publish.sh` 在 `[3/5]` 报 `python: command not found` | 缺 python | 只影响 `slim-release.py` 瘦身（不致命）；可在有 python 的机器跑，或忽略（素材已由 slim-dist 压过） |
| `publish.sh` 末尾 `推送失败 … exit 1`，日志见 403 `Permission … denied to Hangee-AI` | 发布库 token 无写权限（现状） | 走 §3，HANG SSH 补推 |
| `publish.sh` 报 `发布目录没准备好` / 远端基底不可用 | VM `.publish-tree` 损坏或网络不通 | 别删 `/home/user/.publish-tree`；先 `git -C /home/user/.publish-tree status` 看状态；网络恢复后重跑 |
| 另一个发布在跑（`.publish.lock`） | 并发保护 | 等 12 秒重试或 10 分钟后锁自动失效 |
| 线上首页仍是旧 index hash | CF 还没生效 / 推错分支 | 等 1–3 分钟轮询；确认 `git ls-remote` 发布库 `main` 是本次提交 |
| 线上 `/backhill.html` `/abyss.html` 打开是标题页 | 这些旧页**不在发布树**（未发布/下线），CF 对未知路径 SPA 回退到 `index.html`（200 text/html） | 不是 404 但也不是真页；`scenes.js` 已用 `probeHtmlHead` 探测标题后再显示入口（心渊隐藏、后山走 `shijing.html`），R25 样张默认路由已改 `main`（见 A-07 审计） |
| 线上 `/audio-audition/` 404 | `docs/review/audio-audition/` 缺失 | 确认该目录及 `audio/` 存在后重跑发布 |

## 7. 回滚

- 最快：在 HANG 的 `.publish-tree` 里 `git checkout <上一版提交> -- .` → `git commit -m "rollback to …"` → `git push origin HEAD:main`（等 1–3 分钟生效）。
- 或在 VM `git -C /home/user/.publish-tree checkout <上一版> -- .` 重新叠成新提交后按 §3 搬运。
- 回滚后同样跑 §4 的 ①②③ 核对线上 hash 与 `app-version.json`。