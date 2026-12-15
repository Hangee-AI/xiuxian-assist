import './style.css';
import { ensureSerifFont } from './fonts.js';
ensureSerifFont();

/* ------------------------------------------------------------------ *
 *  灵墟 · 标题页
 *  旧 3D 广场已删：这里只负责「新开一世 / 继续命途」和命簿、设置、名单。
 *  进入游戏先交给 panorama.html（山门全景与开场），叩门入宗后再进 2D 主体。
 * ------------------------------------------------------------------ */

import {
  SAVE_KEY as KEY, SETTINGS_KEY, migrateSave, flushSaveFromDisk,
  recoverSaveIfNeeded, parseSaveJSON, exportSaveText, tryWriteSave, backupCurrentSave,
} from './save-keys.js';
import { AUDIO_DEFAULTS, saveAudioSettings } from './audio-bus.js';
const DEFAULT_SETTINGS = { ...AUDIO_DEFAULTS, textScale: 'normal', quality: 'auto' };
const SCALE_NAMES = { small: '小', normal: '常', large: '大' };
const QUALITY_NAMES = { auto: '自动', high: '高', medium: '中', low: '低' };
const REALM_NAMES = ['练气', '筑基', '金丹', '元婴', '化神'];

const panelRoot = document.getElementById('panel-root');
const introEl = document.getElementById('intro');

/* ---------------------------- 通用 UI ---------------------------- */
let panelCleanup = null;

function showPanel({ title, body, mount, wide, cls }) {
  closePanelInstant();
  panelRoot.innerHTML = `
    <div class="backdrop"></div>
    <section class="panel${wide ? ' wide' : ''}${cls ? ` ${cls}` : ''}">
      <button class="panel-close" aria-label="关闭">×</button>
      <h2 class="panel-title">${title}</h2>
      <div class="panel-body">${body}</div>
    </section>`;
  requestAnimationFrame(() => panelRoot.classList.add('open'));
  panelRoot.querySelector('.panel-close').addEventListener('click', closePanel);
  panelRoot.querySelector('.backdrop').addEventListener('click', closePanel);
  const cleanup = mount?.(panelRoot.querySelector('.panel-body'));
  panelCleanup = typeof cleanup === 'function' ? cleanup : null;
}

function closePanelInstant() {
  if (panelCleanup) {
    panelCleanup();
    panelCleanup = null;
  }
  panelRoot.classList.remove('open');
  panelRoot.innerHTML = '';
}

let closingTimer = null;
function closePanel() {
  if (!panelRoot.classList.contains('open') && !panelRoot.innerHTML) return;
  panelRoot.classList.remove('open');
  if (panelCleanup) {
    panelCleanup();
    panelCleanup = null;
  }
  clearTimeout(closingTimer);
  closingTimer = setTimeout(() => {
    if (!panelRoot.classList.contains('open')) panelRoot.innerHTML = '';
  }, 320);
}

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const modal = document.getElementById('title-confirm');
  if (modal && !modal.hidden) {
    modal.hidden = true;
    e.preventDefault();
    return;
  }
  closePanel();
});

function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  document.getElementById('app').appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 400);
  }, 1800);
}

/* ---------------------------- 设置 ---------------------------- */
function readSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    return { ...DEFAULT_SETTINGS, ...(raw && typeof raw === 'object' ? raw : {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}
function writeSettings(o) {
  saveAudioSettings(o);
}
function applyTextScale(v) {
  const k = v === 'small' ? 0.92 : v === 'large' ? 1.08 : 1;
  document.documentElement.style.setProperty('--panel-fs', String(k));
}
function applyQuality(v) {
  const root = document.documentElement;
  const body = document.body;
  if (QUALITY_NAMES[v]) root.dataset.quality = v;
  else delete root.dataset.quality;
  body.classList.toggle('q-low', v === 'low');
  body.classList.toggle('q-mid', v === 'medium');
}

/* ---------------------------- 存档 ---------------------------- */
function readSaveRaw() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    return migrateSave(raw);
  } catch {
    return null;
  }
}

/* 只认 2D 主体的存档：有 life，或有带 purity 的灵根。
   旧 3D 广场那套 done/sword/merit 不再算「可继续」。 */
function readSave2D(raw) {
  if (!raw) return null;
  const life = raw.life && typeof raw.life === 'object' ? raw.life : null;
  const spirit =
    raw.spirit && typeof raw.spirit === 'object' && raw.spirit.purity != null ? raw.spirit : null;
  return life || spirit ? { raw, life, spirit } : null;
}

function saveSummary(raw) {
  const s = readSave2D(raw);
  if (!s) return null;
  const { life, spirit } = s;
  const bits = [];
  if (life) {
    bits.push(`第 ${Math.max(0, Number(life.year) || 0)} 年`);
    if (life.gender && life.gender !== '未定') bits.push(String(life.gender));
  }
  if (spirit?.rootName) bits.push(`灵根 ${spirit.rootName}`);
  if (life) {
    const span = Math.max(0, Number(life.span) || 0);
    if (span) bits.push(`寿元 ${span}`);
    const rows = Array.isArray(life.chronicle) ? life.chronicle.length : 0;
    if (rows) bits.push(`账上 ${rows} 行`);
  }
  return { raw: s.raw, life, spirit, bits };
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/* ---------------------------- 命簿迁移 ---------------------------- */
/* 与主体存档面板同一套：纯 JSON，文件或粘贴都行，零后端 */
function openTransfer(mode) {
  const isExport = mode !== 'import';
  const saved = isExport ? readSaveRaw() : null;
  const raw = saved ? exportSaveText(saved) : '';
  if (isExport && !raw) {
    toast('此簿尚白，没有可带走的东西');
    return;
  }
  const year = saved && saved.life ? Math.max(0, Number(saved.life.year) || 0) : 0;
  showPanel({
    title: isExport ? '带走命簿' : '接回命簿',
    cls: 'ledger-panel',
    body: `
      <p class="panel-text">${isExport
        ? '这一段 JSON 就是你的命簿。存成文件，或粘到另一台机器上「接回命簿」。'
        : '把之前带走的 JSON 粘进来，或从文件读入，这一世就接上了。'}</p>
      <textarea class="transfer-box" id="transfer-box" ${isExport ? 'readonly' : ''} placeholder="粘贴命簿 JSON…">${isExport ? esc(raw) : ''}</textarea>
      <div class="panel-acts">
        ${isExport
          ? '<button class="btn gold" id="transfer-copy" type="button">复制 JSON</button><button class="btn ghost" id="transfer-download" type="button">下载 .json</button>'
          : '<button class="btn gold" id="transfer-load" type="button">接回这一世</button><label class="btn ghost" style="cursor:pointer">从文件读入<input type="file" id="transfer-file" accept=".json,application/json" style="display:none"></label>'}
      </div>`,
    mount(body) {
      const box = body.querySelector('#transfer-box');
      const take = (text) => {
        const parsed = parseSaveJSON(String(text || ''));
        if (parsed.error) {
          toast(parsed.error === '不是有效的 JSON。' ? '这段读不出来，确认是完整的命簿 JSON' : parsed.error);
          return;
        }
        try { backupCurrentSave('before-import'); } catch { /* 备份失败不挡导入 */ }
        const w = tryWriteSave(parsed.data);
        if (!w.ok) { toast('写不进浏览器存储，可能是隐私模式或空间不足'); return; }
        toast('命簿接上了');
        setTimeout(() => location.reload(), 420);
      };
      if (isExport) {
        body.querySelector('#transfer-copy')?.addEventListener('click', async () => {
          box.select();
          try {
            await navigator.clipboard.writeText(raw);
            toast('命簿已复制');
          } catch {
            try { document.execCommand('copy'); toast('已选中，按 Ctrl+C 复制'); } catch { toast('请手动复制'); }
          }
        });
        body.querySelector('#transfer-download')?.addEventListener('click', () => {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
          a.download = `灵墟-命簿-${year}岁.json`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 2000);
          toast('已导出这一世。');
        });
      } else {
        body.querySelector('#transfer-load')?.addEventListener('click', () => take(box.value));
        body.querySelector('#transfer-file')?.addEventListener('change', (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => take(reader.result);
          reader.readAsText(f);
        });
      }
    },
  });
}

/* ---------------------------- 面板 ---------------------------- */
function openLedger() {
  const info = saveSummary(readSaveRaw());
  if (!info) {
    showPanel({
      title: '命簿',
      cls: 'ledger-panel',
      body: `
        <div class="ledger-empty">
          <div class="le-seal">白</div>
          <p class="le-title">此簿尚白</p>
          <p class="le-words">命簿不替你写。新开一世，从测灵根那一笔起，才算有了字。</p>
        </div>
        <div class="panel-acts"><button class="btn ghost" id="ledger-import" type="button">接回命簿</button></div>`,
      mount(body) {
        body.querySelector('#ledger-import')?.addEventListener('click', () => openTransfer('import'));
      },
    });
    return;
  }

  const { life, spirit } = info;
  const rows = [];
  if (life) {
    rows.push(['年岁', `第 ${Math.max(0, Number(life.year) || 0)} 年 · 寿元 ${Math.max(0, Number(life.span) || 0)}`]);
    const realmIdx = Math.max(0, Math.min(REALM_NAMES.length - 1, Number(life.realm) || 0));
    rows.push(['境界', REALM_NAMES[realmIdx]]);
  }
  rows.push([
    '灵根',
    spirit?.rootName
      ? `${esc(spirit.rootName)}${spirit.gradeName ? ` · ${esc(spirit.gradeName)}` : ''}`
      : '未测',
  ]);
  if (life) {
    const rowsN = Array.isArray(life.chronicle) ? life.chronicle.length : 0;
    rows.push(['命簿', rowsN ? `账上 ${rowsN} 行` : '还没落笔']);
    const dg = life.dungeon && Number(life.dungeon.runs) > 0 ? life.dungeon : null;
    if (dg) {
      rows.push([
        '剑狱',
        `${Number(dg.runs) || 0} 趟${dg.deepest ? ` · 最深第 ${Number(dg.deepest) || 0} 层` : ''}${dg.cleared ? ' · 走到底了' : ''}`,
      ]);
    }
  }

  const recent = life && Array.isArray(life.chronicle) ? life.chronicle.slice(-3) : [];
  const quote = recent.length
    ? recent
        .map(
          (r) =>
            `<span class="lq-line"><b>第 ${Math.max(0, Number(r.year) || 0)} 年</b>${esc(r.text)}</span>`,
        )
        .join('')
    : '<span class="lq-line empty">此世刚起笔，墨迹还没干。</span>';

  showPanel({
    title: '命簿',
    cls: 'ledger-panel',
    body: `
      <div class="ledger">
        <div class="ledger-side">命 簿</div>
        <div class="ledger-head">
          <span class="lg-seal">灵墟</span>
          <div class="lg-meta">
            <b>此世记事</b>
            <span>${new Date().toLocaleDateString('zh-CN')} 翻</span>
          </div>
        </div>
        <dl class="ledger-rows">
          ${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
        </dl>
        <p class="ledger-quote">${quote}</p>
      </div>
      <div class="panel-acts">
        <button class="btn ghost" id="ledger-export" type="button">带走命簿</button>
        <button class="btn ghost" id="ledger-import" type="button">接回命簿</button>
      </div>`,
    mount(body) {
      body.querySelector('#ledger-export')?.addEventListener('click', () => openTransfer('export'));
      body.querySelector('#ledger-import')?.addEventListener('click', () => openTransfer('import'));
    },
  });
}

function openSettings() {
  const st = readSettings();
  const toggle = (k, on) =>
    `<button class="btn ${on ? 'gold' : 'ghost'} set-toggle" data-toggle="${k}" type="button">${on ? '开' : '关'}</button>`;

  showPanel({
    title: '设置',
    body: `
      <div class="set-rows">
        <div class="set-row">
          <div><span class="sr-name">音效</span><span class="sr-note">面板、结算与剑狱的合成音</span></div>
          ${toggle('sound', st.sound)}
        </div>
        <div class="set-row">
          <div><span class="sr-name">背景音乐</span><span class="sr-note">舆图与秘境里的古风配乐</span></div>
          ${toggle('bgm', st.bgm)}
        </div>
        <div class="set-row">
          <div><span class="sr-name">总音量 · ${st.volume}%</span><span class="sr-note">音乐和音效一起调；拖动即时生效</span></div>
          <input class="set-range" type="range" min="0" max="100" step="5" value="${Number(st.volume) || 0}" id="set-volume" />
        </div>
        <div class="set-row">
          <div><span class="sr-name">音乐音量 · ${st.musicVolume}%</span><span class="sr-note">日常曲、战斗曲与结束语</span></div>
          <input class="set-range" type="range" min="0" max="100" step="5" value="${Number(st.musicVolume) || 0}" id="set-music-volume" />
        </div>
        <div class="set-row">
          <div><span class="sr-name">音效音量 · ${st.sfxVolume}%</span><span class="sr-note">合成音、旁白与环境声</span></div>
          <input class="set-range" type="range" min="0" max="100" step="5" value="${Number(st.sfxVolume) || 0}" id="set-sfx-volume" />
        </div>
        <div class="set-row">
          <div><span class="sr-name">字号</span><span class="sr-note">命簿正文、选项与结算的大小</span></div>
          <div class="seg" id="set-scale">
            ${['small', 'normal', 'large']
              .map((k) => `<button type="button" data-scale="${k}" class="${st.textScale === k ? 'on' : ''}">${SCALE_NAMES[k]}</button>`)
              .join('')}
          </div>
        </div>
        <div class="set-row">
          <div><span class="sr-name">画质</span><span class="sr-note">自动跟随帧率；低档关掉大部分界面动效</span></div>
          <div class="seg" id="set-quality">
            ${Object.keys(QUALITY_NAMES)
              .map((k) => `<button type="button" data-quality="${k}" class="${(st.quality || 'auto') === k ? 'on' : ''}">${QUALITY_NAMES[k]}</button>`)
              .join('')}
          </div>
        </div>
        <div class="set-row">
          <div><span class="sr-name">按键</span><span class="sr-note">Esc 关闭/跳过 · 1–9 选项 · Enter/空格 确认 · N 跳过旁白 · 斗法：1–技能 / 空格 剑击 / Esc 退走</span></div>
        </div>
        <div class="set-row">
          <div><span class="sr-name">全屏</span><span class="sr-note">沉浸模式，按 F11 亦可</span></div>
          <button class="btn ghost" id="set-full" type="button">${document.fullscreenElement ? '退出全屏' : '进入全屏'}</button>
        </div>
      </div>
      <p class="set-note">设置与主体共用一份，存在本机浏览器。</p>`,
    mount(body) {
      body.querySelectorAll('[data-toggle]').forEach((b) => {
        b.addEventListener('click', () => {
          const s = readSettings();
          const k = b.dataset.toggle;
          s[k] = !s[k];
          writeSettings(s);
          b.classList.toggle('gold', s[k]);
          b.classList.toggle('ghost', !s[k]);
          b.textContent = s[k] ? '开' : '关';
        });
      });

      const RANGES = [
        ['#set-volume', 'volume', '总音量'],
        ['#set-music-volume', 'musicVolume', '音乐音量'],
        ['#set-sfx-volume', 'sfxVolume', '音效音量'],
      ];
      RANGES.forEach(([sel, key, name]) => {
        const range = body.querySelector(sel);
        range?.addEventListener('input', () => {
          const s = readSettings();
          s[key] = Math.max(0, Math.min(100, Number(range.value) || 0));
          writeSettings(s);
          const label = range.closest('.set-row')?.querySelector('.sr-name');
          if (label) label.textContent = `${name} · ${s[key]}%`;
        });
      });

      body.querySelectorAll('[data-scale]').forEach((b) => {
        b.addEventListener('click', () => {
          const s = readSettings();
          s.textScale = b.dataset.scale;
          writeSettings(s);
          applyTextScale(s.textScale);
          body.querySelectorAll('[data-scale]').forEach((x) => x.classList.toggle('on', x === b));
        });
      });

      body.querySelectorAll('[data-quality]').forEach((b) => {
        b.addEventListener('click', () => {
          const s = readSettings();
          s.quality = b.dataset.quality;
          writeSettings(s);
          applyQuality(s.quality);
          body.querySelectorAll('[data-quality]').forEach((x) => x.classList.toggle('on', x === b));
        });
      });

      body.querySelector('#set-full')?.addEventListener('click', async (e) => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          toast('浏览器没允许全屏，可用 F11');
        }
        e.currentTarget.textContent = document.fullscreenElement ? '退出全屏' : '进入全屏';
      });
    },
  });
}

/* ---------------------------- 说明 ---------------------------- */
/* 买断制网页游戏，说明书只讲三件常被问的事：存哪里、会不会上传、多大的孩子能玩。 */
function openAbout() {
  showPanel({
    title: '说明',
    body: `
      <div class="set-rows">
        <div class="set-row"><div><span class="sr-name">版本</span><span class="sr-note">网页版 v1.0</span></div></div>
        <div class="set-row"><div><span class="sr-name">存档</span><span class="sr-note">只写在本机浏览器，不上传。换设备或清缓存前，去「命簿 → 带走命簿」存一份 JSON，到新设备「接回命簿」。</span></div></div>
        <div class="set-row"><div><span class="sr-name">隐私</span><span class="sr-note">没有账号，不采集个人信息，不投放广告。本机只留一份「命簿」和一条「设置」。</span></div></div>
        <div class="set-row"><div><span class="sr-name">适龄</span><span class="sr-note">含打斗、生死与旧伤情节，建议十二岁以上。</span></div></div>
        <div class="set-row"><div><span class="sr-name">入口</span><span class="sr-note">标题页「后山秘境」与游戏内「更多 → 后山秘境」：后山五处实景（山坳 · 心渊 · 雾林 · 烬灯 · 深处石阵）由代码现场搭出，和命簿共用同一份存档；每一处看过的景都记进同一本账。</span></div></div>
      </div>
      <p class="set-note">页面打不开、图不出来，先按 Ctrl+F5 强刷一次；多数是浏览器留了旧缓存。</p>`,
  });
}

function openCredits() {
  showPanel({
    title: '制作名单',
    cls: 'credits-panel',
    body: `
      <div class="credits">
        <div class="cr-mark">灵墟</div>
        <p class="cr-sub">一世一簿 · 因果自记</p>
        <div class="cr-rows">
          <div><span>制作</span><b>灵墟项目组</b></div>
          <div><span>引擎</span><b>原生 JS · three.js（后山秘境、剑狱）</b></div>
          <div><span>场景</span><b>山门 · 舆图 · 后山秘境 · 心渊 · 剑狱 · 烬灯</b></div>
          <div><span>鸣谢</span><b>每一个入墟的人</b></div>
        </div>
        <p class="cr-note">存档只写在本机浏览器，不上传服务器。<br />把这一世讲给朋友听，就是最好的谢礼。</p>
      </div>`,
  });
}

/* ---------------------------- 首页开场 CG ---------------------------- */
function playOpening() {
  const layer = document.getElementById('opening-cg');
  const video = document.getElementById('opening-video');
  const startBtn = document.getElementById('opening-start');
  const skipBtn = document.getElementById('opening-skip');
  const narration = document.getElementById('opening-narration');
  const heading = document.getElementById('opening-heading');
  if (!layer || !video || !startBtn || !skipBtn || !narration || !heading) return;

  const qs = new URLSearchParams(location.search);
  const force = qs.get('intro') === '1';
  if (!force && (qs.get('nointro') === '1' || readSettings().skipIntro)) return;

  const stages = [
    {
      src: './assets/video/intro-a.mp4',
      rate: 0.97,
      lines: [
        { t: 150, text: '三年了。' },
        { t: 2620, text: '翻过九十九座山，' },
        { t: 5620, text: '终于站在这条石阶底下。' },
      ],
    },
    {
      src: './assets/video/intro-b.mp4',
      rate: 0.835,
      lines: [
        { t: 200, text: '他们都说是假的。' },
        { t: 3950, text: '可山风里，确实有松香与钟声。' },
        { t: 7850, text: '原来世上，真有修仙宗门。' },
      ],
    },
  ];
  let stage = 0;
  let ended = false;
  let timers = [];
  const later = (fn, ms) => timers.push(window.setTimeout(fn, ms));
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  function narrate(lines) {
    narration.classList.remove('on');
    lines.forEach(({ t, text }) => {
      later(() => {
        narration.textContent = text;
        narration.classList.add('on');
      }, t);
    });
    later(() => narration.classList.remove('on'), lines[lines.length - 1].t + 2600);
  }

  function finish() {
    if (ended) return;
    ended = true;
    clearTimers();
    narration.classList.remove('on');
    heading.classList.remove('on');
    layer.classList.add('gone');
    video.pause();
    window.setTimeout(() => {
      layer.hidden = true;
      video.removeAttribute('src');
      video.load();
    }, 1100);
  }

  function playStage() {
    if (ended) return;
    const current = stages[stage];
    clearTimers();
    video.src = current.src;
    video.playbackRate = current.rate;
    heading.classList.toggle('on', stage === 0);
    narrate(current.lines);
    const attempt = video.play();
    if (attempt?.catch) attempt.catch(finish);
  }

  video.addEventListener('ended', () => {
    if (ended) return;
    if (stage === 0) {
      stage = 1;
      playStage();
    } else {
      finish();
    }
  });
  video.addEventListener('error', finish);
  skipBtn.addEventListener('click', finish);
  document.addEventListener('keydown', (e) => {
    if (!ended && startBtn.hidden && ['Escape', ' ', 'Enter'].includes(e.key)) {
      e.preventDefault();
      finish();
    }
  });
  startBtn.addEventListener('click', () => {
    startBtn.hidden = true;
    playStage();
  }, { once: true });

  layer.hidden = false;
}

/* ---------------------------- 入墟 ---------------------------- */
function enter() {
  document.body.classList.remove('title-mode');
  // 样张转场：先推门，再淡出，别只是整页消失。
  introEl?.classList.add('gate-open');
  window.setTimeout(() => introEl?.classList.add('gone'), 240);
  flushSaveFromDisk();
  window.setTimeout(() => {
    location.href = './panorama.html';
  }, 620);
}

/* ---------------------------- 启航 ---------------------------- */
/* 首屏「启航」不再绕全景页：清掉旧命簿（有旧档时先确认），
   直接进 scenes 的首局漏斗，第一笔由 _openFirstRun 接着落。 */
function startFirstRun() {
  try { sessionStorage.removeItem('lingxu.autostart'); } catch {}
  introEl?.classList.add('gate-open');
  window.setTimeout(() => {
    location.href = './scenes.html?first=1';
  }, 200);
}

/* ---------------------------- 启动 ---------------------------- */
function boot() {
  const bootSettings = readSettings();
  applyTextScale(bootSettings.textScale);
  applyQuality(bootSettings.quality);

  const RECOVERY = recoverSaveIfNeeded();
  if (RECOVERY.status === 'recovered') {
    setTimeout(() => toast('命簿读不出来，已从自动备份恢复。'), 700);
  } else if (RECOVERY.status === 'corrupt') {
    setTimeout(() => toast('命簿损坏，原文已留底；可新开一世，或从命簿导入。'), 900);
  }
  const saveInfo = saveSummary(
    RECOVERY.status === 'ok' || RECOVERY.status === 'recovered' ? RECOVERY.data : readSaveRaw(),
  );
  const continueBtn = document.getElementById('menu-continue');
  const newBtn = document.getElementById('menu-new');
  const saveText = document.getElementById('title-save-text');
  const confirmModal = document.getElementById('title-confirm');

  if (saveInfo) {
    continueBtn.disabled = false;
    continueBtn.classList.add('primary');
    newBtn.classList.remove('primary');
    if (saveText) saveText.textContent = saveInfo.bits.join(' · ');
  } else {
    continueBtn.disabled = true;
    newBtn.classList.add('primary');
  }

  continueBtn?.addEventListener('click', enter);

  newBtn?.addEventListener('click', () => {
    const info = saveSummary(readSaveRaw());
    if (!info) {
      try { localStorage.removeItem(KEY); } catch {}
      startFirstRun();
      return;
    }
    const text = document.getElementById('confirm-text');
    if (text) {
      text.textContent = `旧命簿（${info.bits.join(' · ')}）会就此合上，这一世从头开始。若只是看看，选「留下这一世」。`;
    }
    if (confirmModal) confirmModal.hidden = false;
  });
  document.getElementById('confirm-cancel')?.addEventListener('click', () => {
    if (confirmModal) confirmModal.hidden = true;
  });
  document.getElementById('confirm-new')?.addEventListener('click', () => {
    try {
      localStorage.removeItem(KEY);
    } catch {}
    startFirstRun();
  });

  /* 剑狱已迁出后山秘境，作为标题页就能进的独立 2D 模式；
     剑狱自己的 lx_meta 与试炼印记照常记录，离开时可回到本页。 */
  document.getElementById('menu-dungeon')?.addEventListener('click', () => {
    introEl?.classList.add('gone');
    flushSaveFromDisk();
    window.setTimeout(() => {
      location.href = './dungeon.html?from=index';
    }, 380);
  });
  /* 后山秘境：纯代码程序化的五处实景，独立成页；与主游戏共用同一份命簿。 */
  document.getElementById('menu-shijing')?.addEventListener('click', () => {
    introEl?.classList.add('gone');
    flushSaveFromDisk();
    window.setTimeout(() => {
      location.href = './shijing.html?from=index';
    }, 380);
  });
  document.getElementById('menu-ledger')?.addEventListener('click', openLedger);
  document.getElementById('menu-settings')?.addEventListener('click', openSettings);
  document.getElementById('menu-about')?.addEventListener('click', openAbout);
  document.getElementById('menu-credits')?.addEventListener('click', openCredits);

  let autostart = false;
  try {
    autostart = sessionStorage.getItem('lingxu.autostart') === '1';
    if (autostart) sessionStorage.removeItem('lingxu.autostart');
  } catch {}
  if (autostart || location.hash.includes('auto')) {
    setTimeout(enter, 60);
  }
  // 开场 CG 由全景页统一播放，避免标题页与全景页连播两遍。
}

boot();
