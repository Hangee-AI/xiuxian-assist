/**
 * 发布 App 热更新包
 *   1. 把 dist-share 打成 app-bundle.zip（排除 .git）
 *   2. 传到 GitHub Release（tag: app-v<版本>）
 *   3. 生成 app-version.json 放进 dist-share 并推送到 main（Cloudflare 自动部署）
 *
 * 用法：node scripts/publish-app-bundle.mjs 2 "这次改了什么"
 *   参数 1：版本号（整数，必须大于 App 里 www/version.txt）
 *   参数 2：更新说明（可选）
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OWNER = 'Hangee-AI';
const REPO = 'xiuxian-little-game-';
const TOKEN = process.env.GH_TOKEN;
if (!TOKEN) {
  console.error('缺少 GH_TOKEN 环境变量，发布中止。请先在 CI / 本机设置 GH_TOKEN。');
  process.exit(1);
}
const VERSION = Number(process.argv[2] || 0);
const NOTE = process.argv[3] || '';

if (!VERSION) {
  console.error('用法: node scripts/publish-app-bundle.mjs <版本号> "说明"');
  process.exit(1);
}

const root = path.resolve(import.meta.dirname, '..');
const shareDir = path.join(root, 'dist-share');
const zipPath = path.join(root, 'app-bundle.zip');

/* 1. 打包 */
fs.rmSync(zipPath, { force: true });
// App 只装主玩法，不装 3DGS 行走版那两百兆点云
const psScript = String.raw`
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $src = '${shareDir}'
  $skip = @('.git', 'world', 'workers')
  $files = Get-ChildItem $src -Recurse -File | Where-Object {
    $p = $_.FullName
    $bad = $false
    foreach ($s in $skip) { if ($p.Contains('\' + $s + '\')) { $bad = $true } }
    if ($_.Name -eq 'walk.html' -or $_.Name -eq 'viewer.html') { $bad = $true }
    if ($_.Extension -eq '.glb') { $bad = $true }
    -not $bad
  }
  $z = [System.IO.Compression.ZipFile]::Open('${zipPath}', 'Create')
  foreach ($f in $files) {
    $rel = $f.FullName.Substring($src.Length + 1).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $f.FullName, $rel, [System.IO.Compression.CompressionLevel]::Fastest) | Out-Null
  }
  $z.Dispose()
`;
execFileSync('powershell', ['-NoProfile', '-Command', psScript], { stdio: 'inherit' });
console.log(`打包完成：${(fs.statSync(zipPath).size / 1048576).toFixed(1)} MB`);

/* 2. 建 release */
const api = `https://api.github.com/repos/${OWNER}/${REPO}`;
const gh = (p, opts = {}) => fetch(api + p, {
  ...opts,
  headers: {
    authorization: `Bearer ${TOKEN}`,
    accept: 'application/vnd.github+json',
    'user-agent': 'lingxu-publish',
    ...(opts.headers || {}),
  },
});

const tag = `app-v${VERSION}`;
let rel = await (await gh(`/releases/tags/${tag}`)).json();
if (!rel.id) {
  rel = await (await gh('/releases', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      tag_name: tag,
      name: `灵墟 内容包 v${VERSION}`,
      body: NOTE || `内容包 v${VERSION}`,
    }),
  })).json();
  if (!rel.id) {
    console.error('建 release 失败', JSON.stringify(rel).slice(0, 300));
    process.exit(1);
  }
}
console.log('release:', rel.html_url);

/* 3. 上传 asset（同名先删） */
for (const a of rel.assets || []) {
  if (a.name === 'app-bundle.zip') {
    await gh(`/releases/assets/${a.id}`, { method: 'DELETE' });
  }
}
const buf = fs.readFileSync(zipPath);
const upload = await fetch(`https://uploads.github.com/repos/${OWNER}/${REPO}/releases/${rel.id}/assets?name=app-bundle.zip`, {
  method: 'POST',
  headers: {
    authorization: `Bearer ${TOKEN}`,
    'content-type': 'application/zip',
    'content-length': String(buf.length),
    'user-agent': 'lingxu-publish',
  },
  body: buf,
});
const upJson = await upload.json();
if (!upJson.browser_download_url) {
  console.error('上传失败', upload.status, JSON.stringify(upJson).slice(0, 300));
  process.exit(1);
}
console.log('asset:', upJson.browser_download_url);

/* 4. 写 app-version.json 并推送 */
const versionJson = {
  version: VERSION,
  url: upJson.browser_download_url,
  note: NOTE,
  at: new Date().toISOString(),
};
fs.writeFileSync(path.join(shareDir, 'app-version.json'), JSON.stringify(versionJson, null, 2), 'utf8');

const git = (args, cwd) => execFileSync('git', args, { cwd, stdio: 'pipe' }).toString();
git(['add', 'app-version.json'], shareDir);
try {
  git(['-c', 'user.name=lead', '-c', 'user.email=lead@local', 'commit', '-q', '-m', `chore(app): 内容包 v${VERSION} ${NOTE}`], shareDir);
} catch {
  console.log('没有新变更可提交');
}
const url = `https://x-access-token:${TOKEN}@github.com/${OWNER}/${REPO}.git`;
git(['push', url, 'HEAD:main'], shareDir);
console.log('已推送 app-version.json，Cloudflare 稍后自动部署。');
