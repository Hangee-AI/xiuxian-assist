/**
 * 部署到 Cloudflare Pages（Direct Upload）
 * ------------------------------------------------------------
 * 用法：
 *   CF_ACCOUNT=<account_id> CF_TOKEN=<api_token> node scripts/deploy-cloudflare.mjs [目录] [项目名]
 *
 * 令牌权限：Account → Cloudflare Pages → Edit
 * 账户 ID 在 Cloudflare 控制台首页右侧 / URL 里（/accounts/<32位十六进制>）
 *
 * 为什么用 multipart 而不是 zip：Cloudflare Pages 的 Direct Upload 接口吃的是
 * multipart/form-data，每个文件一个 part，part 的 filename 用**相对路径**
 * （assets/scenes/gate.jpg），正斜杠。zip 那套是 Netlify 的规矩。
 */
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(process.argv[2] || 'dist-share');
const PROJECT = process.argv[3] || 'lingxu';
const ACCOUNT = process.env.CF_ACCOUNT;
const TOKEN = process.env.CF_TOKEN;

if (!ACCOUNT || !TOKEN) {
  console.error('缺 CF_ACCOUNT / CF_TOKEN');
  process.exit(1);
}

const API = 'https://api.cloudflare.com/client/v4';
const H = { authorization: `Bearer ${TOKEN}` };

async function api(pathname, init = {}) {
  const r = await fetch(API + pathname, { ...init, headers: { ...H, ...(init.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  return { status: r.status, ok: r.ok && j.success !== false, body: j };
}

function walk(dir, base = '') {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    const rel = base ? `${base}/${name}` : name;
    const st = fs.statSync(abs);
    if (st.isDirectory()) out.push(...walk(abs, rel));
    else if (st.isFile()) out.push({ abs, rel });
  }
  return out;
}

const files = walk(SRC);
console.log(`准备上传 ${files.length} 个文件（${(files.reduce((s, f) => s + fs.statSync(f.abs).size, 0) / 1048576).toFixed(1)}MB）`);

// 1) 项目不存在就建
const list = await api(`/accounts/${ACCOUNT}/pages/projects`);
if (!list.ok) {
  console.error('列项目失败：', JSON.stringify(list.body.errors || list.body).slice(0, 400));
  process.exit(1);
}
const exists = (list.body.result || []).some((p) => p.name === PROJECT);
if (!exists) {
  const made = await api(`/accounts/${ACCOUNT}/pages/projects`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: PROJECT, production_branch: 'main' }),
  });
  if (!made.ok) {
    console.error('建项目失败：', JSON.stringify(made.body.errors || made.body).slice(0, 400));
    process.exit(1);
  }
  console.log(`建了项目 ${PROJECT}`);
} else {
  console.log(`项目 ${PROJECT} 已存在`);
}

// 2) 上传：multipart/form-data
const form = new FormData();
for (const f of files) {
  const buf = fs.readFileSync(f.abs);
  const type = /\.html?$/i.test(f.rel) ? 'text/html; charset=utf-8'
    : /\.js$/i.test(f.rel) ? 'text/javascript; charset=utf-8'
    : /\.css$/i.test(f.rel) ? 'text/css; charset=utf-8'
    : /\.json$/i.test(f.rel) ? 'application/json'
    : /\.mp4$/i.test(f.rel) ? 'video/mp4'
    : /\.(jpe?g)$/i.test(f.rel) ? 'image/jpeg'
    : /\.png$/i.test(f.rel) ? 'image/png'
    : 'application/octet-stream';
  form.append(f.rel, new Blob([buf], { type }), f.rel);
}

console.log('上传中…');
const t0 = Date.now();
const dep = await api(`/accounts/${ACCOUNT}/pages/projects/${PROJECT}/deployments`, {
  method: 'POST',
  body: form,
});
console.log(`上传耗时 ${((Date.now() - t0) / 1000).toFixed(1)}s · status ${dep.status}`);
if (!dep.ok) {
  console.error('部署失败：', JSON.stringify(dep.body.errors || dep.body).slice(0, 600));
  process.exit(1);
}
const url = dep.body?.result?.url || `https://${PROJECT}.pages.dev`;
console.log('部署地址：', url);
console.log('（生产环境：https://' + PROJECT + '.pages.dev ，若自定义域名请去控制台绑定）');
