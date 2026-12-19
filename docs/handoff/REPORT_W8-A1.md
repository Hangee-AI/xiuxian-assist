# REPORT W8-A1 · 正式版版本与发布元数据

结论：PASS
分支：`deliver/W8-A1`（从 `deliver/W8-A2@486195a` 拉出）
日期：2026-12-19

## 1. 交付内容

- `package.json` → `"version": "1.0.0"`（同步 `package-lock.json` 根版本）。
- `app-version.json` → `webVersion: "1.0.0"`（Android 旧包整数 `version: 10` 保持，note 注明与 Web 1.0.0 无关）。
- `THIRD_PARTY_LICENSES.txt` 版本行 → `1.0.0（2026-12-19）`。
- `scripts/release-check.mjs` `EXPECTED_VERSION` → `'1.0.0'`，版本断言标题同步。
- 新增 `CHANGELOG.md`（0.1.0 → 1.0.0 里程碑，按实际提交/已交付内容写）。
- 新增 `docs/packaging/RELEASE-NOTES-1.0.0.md`（中文，可直接贴公告；数字只用 R-19-01，含 AI 声明口径）。
- 只改仓库内版本元数据，未自行构建发布包 / 未动线上与发布树；最终 1.0.0 构建与发布由 lead 执行。

## 2. 改动文件 / 热文件标注

| 文件 | 是否热文件 | 说明 |
|---|---|---|
| `package.json` | 否 | 版本 1.0.0 |
| `package-lock.json` | 否 | 根版本同步 1.0.0 |
| `app-version.json` | 否 | webVersion 1.0.0 + note |
| `THIRD_PARTY_LICENSES.txt` | 否 | 版本行 1.0.0 |
| `scripts/release-check.mjs` | 否 | EXPECTED_VERSION 1.0.0（版本断言同步） |
| `CHANGELOG.md` | 否 | 新增 |
| `docs/packaging/RELEASE-NOTES-1.0.0.md` | 否 | 新增 |
| `docs/review/w8/A1/probe.mjs` / `probe.json` / `release-check.log` / `sha256.txt` | 否 | 证据 |
| `docs/handoff/REPORT_W8-A1.md` | 否 | 本报告 |

未碰热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）。

## 3. 验收逐条

| 验收项 | 结果 | 证据 |
|---|---|---|
| 页脚显示 v1.0.0 | PASS | 探针：`#title-version` = `v1.0.0 · 存档只留本机`（`probe.json`） |
| 设置 / 说明版本同步 | PASS | 探针 `settingsHasV100=true`、`aboutHasV100=true` |
| 版本断言 | PASS | `release-check`：package.json 版本 = 1.0.0；legal-config 读取 package.json；THIRD_PARTY_LICENSES 一致；app-version.json webVersion 一致；构建入口内嵌当前版本；scenes.js 内嵌当前版本；无 0.4.0 残留（`release-check.log`） |
| `release-check` | PASS | exit 0，**60 PASS / 0 FAIL / 全部通过**（`release-check.log`） |
| 哈希 | PASS | 见下 §4 `sha256.txt` |
| 不自行发布 | PASS | 只改元数据，未构建发布包、未动发布树/线上 |

关键输出（`docs/review/w8/A1/release-check.log`）：

```text
PASS package.json 版本 = 1.0.0 · 1.0.0
PASS legal-config 版本读取 package.json
PASS THIRD_PARTY_LICENSES 版本与 package.json 一致 · 版本：1.0.0（2026-12-19）
PASS app-version.json Web 口径与 package.json 一致 · webVersion=1.0.0 / Android 旧包序号=10
PASS 构建入口内嵌当前版本 · index-BA0nSEhW.js
PASS 构建入口无旧版本 0.4.0 残留
PASS 主游戏 scenes.js 内嵌当前版本
PASS 主游戏 scenes.js 无旧版本 0.4.0 残留
...
60 PASS / 0 FAIL
全部通过
```

探针输出（`docs/review/w8/A1/probe.json`）：

```json
{
  "footer": "v1.0.0 · 存档只留本机",
  "settingsHasV100": true,
  "aboutHasV100": true,
  "pageErrors": [],
  "httpErrors": []
}
```

复现命令：

```bash
node --check scripts/release-check.mjs
npx vite build --emptyOutDir false
node scripts/build-viewer-test.mjs
node scripts/clean-dist-hashes.mjs
node scripts/release-check.mjs
node docs/review/w8/A1/probe.mjs
```

## 4. 修改文件 SHA256（`docs/review/w8/A1/sha256.txt`）

```text
3a4a4aff02387f5a68f1bd82148df0a638c2aa30ddc97f47d0aa711ec494d065  package.json
e336598c3f0c99a6d997bafcf0054290a48fc021e0cdc3be8872c9297c3869f9  app-version.json
f8fb47833af0a2fdae7ed83169dbe3538696da56d218118b5641c40bdf21b003  CHANGELOG.md
fd90faff0f302536704d94418963919c32c969a8ea1797d0f6c79a7204916906  docs/packaging/RELEASE-NOTES-1.0.0.md
b57d3b08ba8745517474c3dfbc12233eadc0fc826be0b8e78586568e2225debf  THIRD_PARTY_LICENSES.txt
9ab02bde6086630575feb8c7d077129e617ed66b63ae1cedc6957083358c61a7  scripts/release-check.mjs
0a06bb0c2450fc93080a6070ff9c61670252d468340e944746f81755ff7a2c86  dist/index.html
```

## 5. 提交与分支

- 实现提交：`3a982a7cbe308c8e29e176681d49f6085a64f0cd`（`W8-A1: 正式版 1.0.0 版本元数据 + CHANGELOG + 发布公告`）；本报告回填提交为其后一笔文档提交，分支 tip 以 `git ls-remote origin refs/heads/deliver/W8-A1` 为准。
- 推送：`git push -u origin deliver/W8-A1`（未 push main / integration，未 force）。
