#!/usr/bin/env node
/* A-26F · probeHtmlHead 分块回归（P2-1）
 *
 * 从 src/scenes.js 抽出 probeHtmlHead 的真实源码，在 Node 里用真实 dungeon.html
 * 按 60 字节切块喂给 ReadableStream，复现 A-26 的首块切分场景，断言不再误判。
 * 用法：node scripts/test-probe-html.mjs
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scenesSrc = readFileSync(path.join(ROOT, 'src/scenes.js'), 'utf8');
const start = scenesSrc.indexOf('const PROBE_MAX_BYTES');
const end = scenesSrc.indexOf('function afterFirstPaint', start);
if (start < 0 || end < 0) throw new Error('无法从 src/scenes.js 抽取 probeHtmlHead');
const probeHtmlHead = new Function(`${scenesSrc.slice(start, end)}; return probeHtmlHead;`)();

const html = readFileSync(path.join(ROOT, 'dungeon.html'));
const titleAt = html.indexOf(Buffer.from('<title>'));
const firstChunkHasTitle = titleAt >= 0 && titleAt < 60;

function streamResponse(bytes, chunkSize = 60) {
  const stream = new ReadableStream({
    start(controller) {
      for (let i = 0; i < bytes.length; i += chunkSize) {
        controller.enqueue(new Uint8Array(bytes.subarray(i, i + chunkSize)));
      }
      controller.close();
    },
  });
  return { ok: true, body: stream, text: async () => new TextDecoder().decode(bytes) };
}

const results = [];
const check = (name, got, want) => {
  const pass = got === want;
  results.push({ name, got, want, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  got=${got} want=${want}`);
};

// 1. 真实 dungeon.html 按 60B 切块（首块不含 <title>）：修复前读首块误判 false
check('dungeon.html 60B 切块 → 识别已发布', await probeHtmlHead('./dungeon.html', /秘境 · 剑狱/), true);
console.log(`      fixture: bytes=${html.length} titleAt=${titleAt} firstChunkHasTitle=${firstChunkHasTitle}`);

// 2. 标题在 60B 之后，但整页确实没有目标标题：读到 </head> 后判未发布
const other = new TextEncoder().encode('<html><head>' + ' '.repeat(200) + '<title>别的页</title></head><body></body></html>');
const prevFetch = globalThis.fetch;
globalThis.fetch = async () => streamResponse(other, 60);
check('无目标标题（60B 切块）→ 判未发布', await probeHtmlHead('./other.html', /秘境 · 剑狱/), false);

// 3. 404：明确未发布
globalThis.fetch = async () => ({ ok: false, status: 404, body: null, text: async () => '' });
check('404 → 判未发布', await probeHtmlHead('./missing.html', /秘境 · 剑狱/), false);

// 4. 网络失败：按已发布兜底，不藏入口
globalThis.fetch = async () => { throw new TypeError('network down'); };
check('网络失败 → 按已发布', await probeHtmlHead('./dungeon.html', /秘境 · 剑狱/), true);

// 5. 超过 64KB 仍没读到 </head>：按已发布兜底
const big = new TextEncoder().encode('<html><head>' + 'x'.repeat(70 * 1024));
globalThis.fetch = async () => streamResponse(big, 60);
check('超过 64KB 无 </head> → 按已发布', await probeHtmlHead('./big.html', /秘境 · 剑狱/), true);

// 6. 超时兜底：流卡住 1.5s 后按已发布
globalThis.fetch = (url, opts) => new Promise((resolve, reject) => {
  opts?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')), { once: true });
});
check('流卡住超时 → 按已发布', await probeHtmlHead('./hang.html', /秘境 · 剑狱/), true);

globalThis.fetch = prevFetch;
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed} PASS / ${failed} FAIL`);
process.exit(failed ? 1 : 0);
