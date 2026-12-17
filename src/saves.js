/* 灵墟 · 存档台（K-27）
 * ------------------------------------------------------------------
 * 标题页与主体「设置 → 存档」共用这一份：3 个档位 + 自动备份 +
 * JSON 导出/导入 + 坏档恢复。只操作既有键，不改主档语义：
 *   - 主档仍是 lingxu.save.v1（saveVersion 由 save-keys.js 维护）
 *   - 档位沿用 lingxu.slots.v1：玩家只见前 3 档，第 4–9 项原样保留，
 *     全景页（pano.js）那边的旧槽位不会被这次改动抹掉
 *   - 自动备份 / 坏档留底沿用 save-keys.js 的 lingxu.save.backup.v1 /
 *     lingxu.save.corrupt.v1
 *
 * 这里只做「读、存、覆盖、导出、导入」的薄层；健康检查、版本迁移、
 * 配额取舍都在 save-keys.js 里，避免两套口径。
 */

import {
  SLOT_MAX, BACKUP_MAX,
  listBackups, backupCurrentSave, removeBackup,
  readCorrupt, clearCorrupt,
  parseSaveJSON, exportSaveText, tryWriteSave,
  readSlotStore, writeSlotStore,
  collectSidecars, cleanSidecars, mergeSidecars,
} from './save-keys.js';

/* 玩家可见的档位数。存储层仍按 SLOT_MAX（9）清洗，兼容旧页面。 */
export const SLOT_COUNT = 3;

const REALM_NAMES = ['练气', '筑基', '金丹', '元婴', '化神'];

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function sizeText(n) {
  const v = Math.max(0, Number(n) || 0);
  return v < 1024 ? `${v} B` : `${Math.round(v / 1024)} KB`;
}

function fmtTime(at) {
  const n = Number(at) || 0;
  if (!n) return '时间未记';
  try { return new Date(n).toLocaleString('zh-CN'); } catch { return '时间未记'; }
}

/** 一行摘要：第几年 · 境界 · 性别；没有 life 的旧档只写「只有灵根」。 */
export function slotLabel(data) {
  const l = data && data.life;
  if (!l || typeof l !== 'object') return '只有灵根';
  const bits = [`第 ${Math.max(0, Number(l.year) || 0)} 年`];
  const ri = Math.max(0, Math.min(REALM_NAMES.length - 1, Number(l.realm) || 0));
  bits.push(REALM_NAMES[ri]);
  if (l.gender && l.gender !== '未定') bits.push(String(l.gender));
  return bits.join(' · ');
}

/* 存储层完整 9 项；给玩家的只有前 3 项。 */
function readAllSlots() {
  return readSlotStore(SLOT_MAX);
}

/** 前 3 个档位的原始条目（含 data），空档为 null。 */
export function readVisibleSlots() {
  return readAllSlots().slice(0, SLOT_COUNT);
}

/** 写回前 3 档，保留第 4–9 项，不把别的页面的槽位冲掉。 */
export function writeVisibleSlots(arr) {
  const all = readAllSlots();
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const e = Array.isArray(arr) ? arr[i] : null;
    if (!e || typeof e !== 'object' || !e.data) {
      all[i] = null;
      continue;
    }
    const entry = {
      at: Number.isFinite(Number(e.at)) ? Number(e.at) : Date.now(),
      label: String(e.label || slotLabel(e.data)).slice(0, 80),
      data: e.data,
    };
    const sidecars = cleanSidecars(e.sidecars);
    if (Object.keys(sidecars).length) entry.sidecars = sidecars;
    all[i] = entry;
  }
  return writeSlotStore(all, SLOT_MAX);
}

/** 把某一世存入档位。返回 {ok,error}，失败时不动原档位。 */
export function saveCurrentToSlot(index, data) {
  const i = Number(index);
  if (!Number.isInteger(i) || i < 0 || i >= SLOT_COUNT) return { ok: false, error: '档位编号不对。' };
  if (!data || typeof data !== 'object') return { ok: false, error: '这一世还没有可存的命簿。' };
  const slots = readVisibleSlots();
  slots[i] = { at: Date.now(), label: slotLabel(data), data, sidecars: collectSidecars() };
  return writeVisibleSlots(slots) ? { ok: true } : { ok: false, error: '档位写不进去，可能是存储空间不足。' };
}

export function clearSlot(index) {
  const i = Number(index);
  if (!Number.isInteger(i) || i < 0 || i >= SLOT_COUNT) return false;
  const slots = readVisibleSlots();
  slots[i] = null;
  return writeVisibleSlots(slots);
}

/** 读取档位：先验结构，覆盖主档前给当前这一世留一份自动备份。 */
export function loadSlot(index, opts = {}) {
  const i = Number(index);
  const slot = readVisibleSlots()[i];
  if (!slot) return { ok: false, error: '这个档位是空的。' };
  const parsed = parseSaveJSON(JSON.stringify(slot.data));
  if (parsed.error) return { ok: false, error: `档位存档读不出来：${parsed.error}` };
  if (typeof opts.ensure === 'function') {
    try { opts.ensure(parsed.data); } catch { return { ok: false, error: '档位存档补不全，没有覆盖当前这一世。' }; }
  }
  try { backupCurrentSave('before-slot-load'); } catch { /* 备份失败不挡读档 */ }
  const w = tryWriteSave(parsed.data);
  if (!w.ok) return { ok: false, error: '写不进浏览器存储，当前这一世没有动。' };
  mergeSidecars(slot.sidecars, parsed.data);
  return { ok: true, data: parsed.data };
}

export function restoreBackup(index, opts = {}) {
  const i = Number(index);
  const backup = listBackups()[i];
  if (!backup) return { ok: false, error: '这份备份已经不在了。' };
  const parsed = parseSaveJSON(backup.raw);
  if (parsed.error) return { ok: false, error: `这份备份读不出来：${parsed.error}` };
  if (typeof opts.ensure === 'function') {
    try { opts.ensure(parsed.data); } catch { return { ok: false, error: '这份备份补不全，没有覆盖当前这一世。' }; }
  }
  try { backupCurrentSave('before-backup-restore'); } catch { /* 备份失败不挡恢复 */ }
  const w = tryWriteSave(parsed.data);
  if (!w.ok) return { ok: false, error: '备份写不进主档，当前这一世没有动。' };
  mergeSidecars(backup.sidecars, parsed.data);
  return { ok: true, data: parsed.data };
}

/** 导入 JSON：解析 → 补结构 → 先备份 → 原子写；失败不覆盖当前一世。 */
export function importSaveText(text, opts = {}) {
  const parsed = parseSaveJSON(String(text == null ? '' : text));
  if (parsed.error) return { ok: false, error: parsed.error };
  if (typeof opts.ensure === 'function') {
    try { opts.ensure(parsed.data); } catch { return { ok: false, error: '这份存档的结构补不全，没有覆盖当前这一世。' }; }
  }
  try { backupCurrentSave('before-import'); } catch { /* 备份失败不挡导入 */ }
  const w = tryWriteSave(parsed.data);
  if (!w.ok) return { ok: false, error: '写不进浏览器存储，可能是隐私模式或空间不足。' };
  mergeSidecars(parsed.sidecars, parsed.data);
  return { ok: true, data: parsed.data };
}

export function downloadText(filename, text) {
  if (typeof document === 'undefined') return false;
  try {
    const url = URL.createObjectURL(new Blob([String(text)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return true;
  } catch { return false; }
}

/**
 * 存档台控制器：html() 出内容，bind(root) 挂事件，mount(root) 一步到位。
 * opts:
 *   getData()   → 当前这一世（主档对象）；没有就返回 null
 *   ensure(data)→ 可选，主体里用 life.ensure 补齐老档字段
 *   notify(msg) → 可选，toast
 *   reload()    → 覆盖主档成功后怎么回到游戏（标题页刷新，主体回舆图）
 */
export function createSaveDesk(opts = {}) {
  const getData = typeof opts.getData === 'function' ? opts.getData : () => null;
  const ensure = typeof opts.ensure === 'function' ? opts.ensure : null;
  const notify = typeof opts.notify === 'function' ? opts.notify : () => {};
  const reload = typeof opts.reload === 'function'
    ? opts.reload
    : () => { try { location.reload(); } catch { /* Node 里没有 location */ } };

  let root = null;
  let pending = null;
  let message = '';
  let draft = '';

  function rerender() {
    if (!root) return;
    root.innerHTML = html();
    bind(root);
  }

  function copyText(text) {
    const done = (ok, failMsg) => {
      message = ok ? '命簿 JSON 已复制。' : failMsg;
      if (ok) notify(message);
      rerender();
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => done(true), () => fallback());
    } else fallback();
    function fallback() {
      if (typeof document === 'undefined') return done(false, '复制失败，请手动导出文件。');
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
      done(ok, '复制失败，请手动导出文件。');
    }
  }

  function takeImport(text) {
    const r = importSaveText(text, { ensure: ensure || undefined });
    if (!r.ok) {
      message = r.error;
      rerender();
      return;
    }
    message = '命簿接上了。';
    notify(message);
    setTimeout(() => reload(), 500);
  }

  function html() {
    const slots = readVisibleSlots();
    const backups = listBackups();
    const corrupt = readCorrupt();
    const confirm = pending
      ? `<div class="sv-confirm">
          <b>${pending.kind === 'slot' ? `读取档位 ${pending.index + 1}？` : `用备份 ${pending.index + 1} 覆盖？`}</b>
          <span>当前这一世会先留一份自动备份；覆盖后回到游戏，旧的一世要找回就只能从备份里翻。</span>
          <div class="sv-acts">
            <button class="btn gold" type="button" data-sv-yes="1">确定</button>
            <button class="btn ghost" type="button" data-sv-no="1">取消</button>
          </div>
        </div>`
      : '';
    const slotRows = slots.map((s, i) => `<div class="sv-slot">
        <div>
          <b>档位 ${i + 1} · ${s ? esc(s.label) : '空'}</b>
          <span>${s ? esc(fmtTime(s.at)) : '还没存过'}</span>
        </div>
        <div class="sv-acts">
          <button class="btn ghost" type="button" data-sv-save="${i}">${s ? '覆盖' : '存入'}</button>
          ${s ? `<button class="btn ghost" type="button" data-sv-load="${i}">读取</button>
            <button class="btn ghost" type="button" data-sv-del="${i}">删除</button>` : ''}
        </div>
      </div>`).join('');
    const backupRows = backups.length
      ? backups.map((b, i) => `<div class="sv-slot">
          <div>
            <b>备份 ${i + 1} · ${esc(b.label)}</b>
            <span>${esc(fmtTime(b.at))} · ${esc(b.reason === 'auto' ? '自动' : b.reason)} · ${sizeText(b.bytes)}</span>
          </div>
          <div class="sv-acts">
            <button class="btn ghost" type="button" data-sv-bak="${i}">恢复</button>
            <button class="btn ghost" type="button" data-sv-bakdel="${i}">删除</button>
          </div>
        </div>`).join('')
      : '<p class="sv-text sv-dim">还没有自动备份。落笔后最多每 60 秒留一份，最多 3 份。</p>';
    const corruptRow = corrupt
      ? `<div class="sv-slot">
          <div>
            <b>损坏留底 · ${esc(fmtTime(corrupt.at))}</b>
            <span>${sizeText(Number(corrupt.bytes) || corrupt.raw.length)} · 打不开的原文，留给你导出排查</span>
          </div>
          <div class="sv-acts">
            <button class="btn ghost" type="button" data-sv-corrupt-dl="1">下载</button>
            <button class="btn ghost" type="button" data-sv-corrupt-del="1">丢弃</button>
          </div>
        </div>`
      : '<p class="sv-text sv-dim">没有坏档留底。主档读不出来时，开场会自动试自动备份与档位；救不回来的原文会留在这里。</p>';
    return `
      ${message ? `<div class="sv-note">${esc(message)}</div>` : ''}
      ${confirm}
      <div class="sv-sec">存档槽位 · ${SLOT_COUNT} 档</div>
      <p class="sv-text">主档只有一份；三个档位留给你想回去的那一世。读档前，当前这一世会先自动备份。</p>
      ${slotRows}
      <div class="sv-sec">自动备份 · ${backups.length}/${BACKUP_MAX}</div>
      <p class="sv-text">主档读不出来时，开场会先试自动备份，再试档位。备份最多 3 份，不会无限长。</p>
      ${backupRows}
      <div class="sv-sec">导出 / 导入 · JSON</div>
      <p class="sv-text">导出的是这一世与百册/成就/遗泽/印记的 JSON；换设备或清缓存前存一份。导入前会先备份当前这一世，侧键按合并处理。</p>
      <div class="sv-acts">
        <button class="btn ghost" type="button" data-sv-download="1">下载 .json</button>
        <button class="btn ghost" type="button" data-sv-copy="1">复制 JSON</button>
        <label class="btn ghost" style="cursor:pointer">从文件导入
          <input type="file" id="sv-file" accept=".json,application/json" style="display:none">
        </label>
      </div>
      <textarea class="sv-textarea" id="sv-text" rows="4" placeholder="粘贴命簿 JSON…">${esc(draft)}</textarea>
      <div class="sv-acts">
        <button class="btn gold" type="button" data-sv-import="1">导入这段 JSON</button>
      </div>
      <div class="sv-sec">坏档恢复</div>
      ${corruptRow}
    `;
  }

  function bind(el) {
    if (!el) return;
    root = el;
    el.querySelectorAll('[data-sv-save]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.svSave);
      const r = saveCurrentToSlot(i, getData());
      message = r.ok ? `已存入档位 ${i + 1}。` : r.error;
      if (r.ok) notify(message);
      rerender();
    }));
    el.querySelectorAll('[data-sv-load]').forEach((b) => b.addEventListener('click', () => {
      pending = { kind: 'slot', index: Number(b.dataset.svLoad) };
      message = '';
      rerender();
    }));
    el.querySelectorAll('[data-sv-del]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.svDel);
      message = clearSlot(i) ? `档位 ${i + 1} 已清空。` : '档位清不掉，可能是浏览器存储被锁住了。';
      rerender();
    }));
    el.querySelectorAll('[data-sv-bak]').forEach((b) => b.addEventListener('click', () => {
      pending = { kind: 'backup', index: Number(b.dataset.svBak) };
      message = '';
      rerender();
    }));
    el.querySelectorAll('[data-sv-bakdel]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.svBakdel);
      message = removeBackup(i) ? `备份 ${i + 1} 已删除。` : '这份备份已经不在了。';
      rerender();
    }));
    el.querySelectorAll('[data-sv-yes]').forEach((b) => b.addEventListener('click', () => {
      const p = pending;
      pending = null;
      if (!p) return;
      const r = p.kind === 'slot'
        ? loadSlot(p.index, { ensure: ensure || undefined })
        : restoreBackup(p.index, { ensure: ensure || undefined });
      if (!r.ok) {
        message = r.error;
        rerender();
        return;
      }
      message = p.kind === 'slot' ? '档位已接回。' : '备份已恢复。';
      notify(message);
      setTimeout(() => reload(), 500);
    }));
    el.querySelectorAll('[data-sv-no]').forEach((b) => b.addEventListener('click', () => {
      pending = null;
      message = '取消了，什么都没动。';
      rerender();
    }));
    el.querySelectorAll('[data-sv-download]').forEach((b) => b.addEventListener('click', () => {
      const data = getData();
      if (!data) { message = '这一世还没有可导出的命簿。'; rerender(); return; }
      const y = data.life ? Math.max(0, Number(data.life.year) || 0) : 0;
      message = downloadText(`灵墟-命簿-${y}岁.json`, exportSaveText(data)) ? '已导出这一世。' : '浏览器没允许下载，请用复制 JSON。';
      if (message.startsWith('已导出')) notify(message);
      rerender();
    }));
    el.querySelectorAll('[data-sv-copy]').forEach((b) => b.addEventListener('click', () => {
      const data = getData();
      if (!data) { message = '这一世还没有可复制的命簿。'; rerender(); return; }
      copyText(exportSaveText(data));
    }));
    el.querySelector('#sv-file')?.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => takeImport(String(reader.result || ''));
      reader.readAsText(f);
    });
    el.querySelector('#sv-text')?.addEventListener('input', (e) => { draft = e.target.value; });
    el.querySelector('[data-sv-import]')?.addEventListener('click', () => {
      const t = el.querySelector('#sv-text')?.value || '';
      draft = t;
      if (!t.trim()) { message = '先粘一段命簿 JSON。'; rerender(); return; }
      takeImport(t);
    });
    el.querySelectorAll('[data-sv-corrupt-dl]').forEach((b) => b.addEventListener('click', () => {
      const c = readCorrupt();
      if (!c) { message = '没有损坏留底。'; rerender(); return; }
      message = downloadText(`lingxu-corrupt-${Date.now()}.json`, c.raw) ? '损坏原文已导出。' : '浏览器没允许下载。';
      rerender();
    }));
    el.querySelectorAll('[data-sv-corrupt-del]').forEach((b) => b.addEventListener('click', () => {
      clearCorrupt();
      message = '损坏留底已丢弃。';
      rerender();
    }));
  }

  function mount(el) {
    if (!el) return;
    el.innerHTML = html();
    bind(el);
  }

  return { html, bind, mount, rerender };
}
