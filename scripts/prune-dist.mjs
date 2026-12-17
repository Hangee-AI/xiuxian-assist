/**
 * K-16 · 瘦身 dist：清掉 dist/assets/scenes 下「运行时从未引用」的源图 PNG。
 *
 * 这些 PNG 是 H-03 场景/主视觉的源绘稿，运行时只引用同名 .jpg / resp/*.jpg（以及 WebP），
 * 但 Vite 的 publicDir 拷贝与 build-viewer-test 的 syncAssets 会把它们整包带进 dist，
 * 15 张共约 21 MB（占旧 dist 三分之一），既拖发布包也不参与任何首屏/场景渲染。
 *
 * 安全规则：逐个文件名在 dist 内所有 .html/.js/.css 文本中查引用，
 * 只有在「dist 内无任何文本引用」时才删除；源文件仍保留在 public/assets/scenes。
 *
 * 用法：node scripts/prune-dist.mjs [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function pruneDist(distDir = path.join(root, 'dist')) {
  const scenesDir = path.join(distDir, 'assets', 'scenes');
  const result = { removed: [], kept: [], bytes: 0 };
  if (!fs.existsSync(scenesDir)) return result;

  const pngs = fs.readdirSync(scenesDir)
    .filter((f) => /\.png$/i.test(f) && fs.statSync(path.join(scenesDir, f)).isFile());
  if (!pngs.length) return result;

  // 收集 dist 内全部前端文本（HTML/JS/CSS/JSON/Webmanifest）
  const haystacks = [];
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (/\.(?:html|js|mjs|css|json|webmanifest)$/i.test(ent.name)) {
        try { haystacks.push(fs.readFileSync(p, 'utf8')); } catch { /* ignore */ }
      }
    }
  };
  walk(distDir);
  const hay = haystacks.join('\n');

  for (const name of pngs) {
    const file = path.join(scenesDir, name);
    if (hay.includes(name)) {
      result.kept.push(name);
      continue;
    }
    const size = fs.statSync(file).size;
    fs.unlinkSync(file);
    result.removed.push({ file: `assets/scenes/${name}`, bytes: size });
    result.bytes += size;
  }
  return result;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const r = pruneDist();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(r, null, 2));
  } else {
    for (const x of r.removed) console.log(`- ${x.file} (${(x.bytes / 1024).toFixed(0)} KB)`);
    console.log(`清理未引用场景 PNG：${r.removed.length} 个 · ${(r.bytes / 1048576).toFixed(2)} MB` +
      (r.kept.length ? `（保留被引用 ${r.kept.length} 个）` : ''));
  }
}
