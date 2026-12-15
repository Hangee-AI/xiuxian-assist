/**
 * 把 dist-share 打包成 zip 并部署到 Netlify（用你的 personal access token）
 *
 * 用法：
 *   node scripts/deploy-netlify.mjs <TOKEN> [站点名]
 *
 * 顺便：
 *   - 站点名会拼成 <名字>.netlify.app；重名就自动加后缀
 *   - 部署完会打印 https 链接
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const DIR = path.join(ROOT, 'dist-share');
const ZIP = path.join(ROOT, '..', 'lingxu-share.zip');

const token = process.argv[2] || process.env.NETLIFY_TOKEN;
const wantName = (process.argv[3] || 'lingxu-xianxia').toLowerCase().replace(/[^a-z0-9-]/g, '-');

if (!token) {
  console.error('缺少 token：node scripts/deploy-netlify.mjs <TOKEN>');
  process.exit(1);
}

const API = 'https://api.netlify.com/api/v1';
const H = { authorization: `Bearer ${token}` };

async function api(pathname, init = {}) {
  const r = await fetch(API + pathname, { ...init, headers: { ...H, ...(init.headers || {}) } });
  const text = await r.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* 非 json */
  }
  if (!r.ok) throw new Error(`Netlify ${pathname} → ${r.status} ${text.slice(0, 240)}`);
  return json;
}

function buildZip() {
  fs.rmSync(ZIP, { force: true });
  const ps = `Compress-Archive -Path '${DIR}\\*' -DestinationPath '${ZIP}' -CompressionLevel Optimal -Force`;
  execFileSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'ignore' });
  const mb = fs.statSync(ZIP).size / 1048576;
  console.log(`  打包完成 ${mb.toFixed(1)}MB → ${path.basename(ZIP)}`);
}

async function createSite() {
  // 先试想要的域名，重名就退到随机
  for (const name of [wantName, `${wantName}-${Math.random().toString(36).slice(2, 6)}`]) {
    try {
      const site = await api('/sites', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      console.log(`  建站成功：${site.name}.netlify.app`);
      return site;
    } catch (e) {
      console.log(`  站点名 ${name} 不可用，换一个…（${String(e.message).slice(0, 60)}）`);
    }
  }
  throw new Error('建站失败：这个名字前缀可能都被占了');
}

async function deploy(site) {
  const body = fs.readFileSync(ZIP);
  const d = await api(`/sites/${site.id}/deploys`, {
    method: 'POST',
    headers: { 'content-type': 'application/zip' },
    body,
  });
  console.log(`  部署提交：${d.id}（状态 ${d.state}）`);
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const cur = await api(`/deploys/${d.id}`);
    if (cur.state === 'ready' || cur.state === 'current') return cur;
    if (cur.state === 'error' || cur.state === 'rejected') throw new Error('部署失败：' + cur.state);
    process.stdout.write('  .');
  }
  throw new Error('部署超时（大概 2 分钟还没 ready）');
}

console.log('灵墟 · Netlify 部署');
buildZip();
const site = await createSite();
const dep = await deploy(site);
console.log('');
console.log('  上线完成 🎉');
console.log('  ' + (dep.ssl_url || dep.deploy_ssl_url || `https://${site.name}.netlify.app`));
console.log('');
console.log('  入口页：' + (dep.ssl_url || `https://${site.name}.netlify.app`) + '/scenes.html');
console.log('  全景页：' + (dep.ssl_url || `https://${site.name}.netlify.app`) + '/panorama.html');
