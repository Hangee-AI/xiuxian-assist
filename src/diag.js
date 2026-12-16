/* 灵墟 · 诊断与本地日志（K-15）
 * ------------------------------------------------------------
 * 只做三件事：收错误、给面板读、导出一份纯文本。
 *  - 收：window error / unhandledrejection / console.error；资源加载失败单独记，
 *        没有 message 的 error 事件不硬编成「未知错误」。
 *  - 存：内存环形缓冲（默认 80 条），不写 localStorage、不碰存档语义。
 *  - 导：diagText() 生成纯文本，diagExport() 用 Blob 下载；下载失败只记录，不抛。
 * 任何包装都不改变原行为：console.error 照常输出，监听器不 preventDefault。
 */

const MAX = 80;
const buf = [];
const counts = { error: 0, rejection: 0, console: 0, resource: 0 };
let installed = false;
let seq = 0;

function stamp() {
  const d = new Date();
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`;
}

function clip(s, n = 600) {
  const t = String(s == null ? '' : s).replace(/\s+$/, '');
  return t.length > n ? `${t.slice(0, n)}…` : t;
}

/** 记一条。kind: error / rejection / console / resource。 */
export function diagRecord(kind, msg, extra = {}) {
  const k = counts[kind] === undefined ? 'error' : kind;
  counts[k] += 1;
  seq += 1;
  const row = {
    n: seq,
    t: stamp(),
    kind: k,
    msg: clip(msg),
    src: extra.src ? clip(extra.src, 220) : '',
    stack: extra.stack ? clip(extra.stack, 900) : '',
  };
  buf.push(row);
  if (buf.length > MAX) buf.splice(0, buf.length - MAX);
  return row;
}

/** 装监听。重复调用无副作用。 */
export function installDiag() {
  if (installed || typeof window === 'undefined') return installed;
  installed = true;

  window.addEventListener('error', (ev) => {
    // 资源（img/script）加载失败：没有 message，只有 target
    if (!ev.message && ev.target && ev.target !== window) {
      const el = ev.target;
      diagRecord('resource', `${el.tagName || '资源'} 加载失败`, {
        src: el.currentSrc || el.src || el.href || '',
      });
      return;
    }
    diagRecord('error', ev.message || '脚本错误', {
      src: ev.filename ? `${ev.filename}:${ev.lineno || 0}` : '',
      stack: ev.error && ev.error.stack ? ev.error.stack : '',
    });
  }, true);

  window.addEventListener('unhandledrejection', (ev) => {
    const r = ev.reason;
    diagRecord('rejection', r && r.message ? r.message : String(r || '未处理的 Promise 拒绝'), {
      stack: r && r.stack ? r.stack : '',
    });
  });

  const orig = console.error;
  if (typeof orig === 'function' && !orig.__lxDiag) {
    const wrapped = function lxDiagError(...args) {
      try {
        diagRecord('console', args.map((a) => {
          if (a instanceof Error) return a.message;
          if (typeof a === 'object') {
            try { return JSON.stringify(a); } catch { return String(a); }
          }
          return String(a);
        }).join(' '));
      } catch { /* 记录失败不影响原来的 console */ }
      return orig.apply(console, args);
    };
    wrapped.__lxDiag = true;
    console.error = wrapped;
  }
  return true;
}

export function diagEntries() {
  return buf.slice();
}

export function diagSummary() {
  return {
    total: buf.length,
    max: MAX,
    counts: { ...counts },
    ua: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    href: typeof location !== 'undefined' ? location.href : '',
  };
}

export function diagClear() {
  buf.length = 0;
  Object.keys(counts).forEach((k) => { counts[k] = 0; });
  seq = 0;
}

/** 纯文本；导出和面板预览共用同一份。 */
export function diagText() {
  const s = diagSummary();
  const head = [
    '灵墟 · 诊断日志',
    `时间：${new Date().toISOString()}`,
    `页面：${s.href}`,
    `UA：${s.ua}`,
    `计数：error ${s.counts.error} / rejection ${s.counts.rejection} / console ${s.counts.console} / resource ${s.counts.resource}`,
    `缓冲：${s.total} / ${s.max}`,
    '---',
  ];
  const body = buf.map((r) => `[${r.t}] #${r.n} ${r.kind} ${r.msg}${r.src ? ` @ ${r.src}` : ''}${r.stack ? `\n${r.stack}` : ''}`);
  return `${head.concat(body).join('\n')}\n`;
}

/** 下载一份 .txt；返回字节数。无 DOM/Blob 时返回 0。 */
export function diagExport(name) {
  const text = diagText();
  try {
    if (typeof document === 'undefined' || typeof Blob === 'undefined') return 0;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name || `lingxu-diag-${new Date().toISOString().replace(/[:.]/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch { /* ignore */ } }, 2000);
    return blob.size;
  } catch (e) {
    diagRecord('console', '导出诊断日志失败：' + (e && e.message ? e.message : e));
    return 0;
  }
}
