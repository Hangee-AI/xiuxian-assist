/* W8-A2 标注段（碰热文件）：制作名单 / 说明面板补齐制作分工、AI 辅助美术声明（AI 生成 + 人工筛选修整）、
 * 程序化音效、字体与第三方许可、致谢；对外数字按 R-19-01；未改路由/存档 key。 */
/* W7-D5 标注段（碰热文件）：仅标题页设置新增「破境闪白」开关（沿用 lingxu.settings.v1），未改路由/存档 key。 */
/* W7-B5 触碰标注：标题页离页改走 src/w7b5.js 的到站过场（目的地主视觉 + 墨迹题字，
 * 0.76s / 轻量 0.32s / 减少动效 0ms，可点击或按键立即跳过）；路由与存档 key 未改。 */
/* W7-B8F 标注段（碰热文件）：标题页云游/后山两帧主视觉由旧 H-03 keyart-v3-c / forest-v3 换为 B1 keyart-yujian-16x9 / keyart-backhill-16x9（只换引用，未改 7.2s 交叉淡入/9.2s 慢推/路由/存档 key）。 */
import './style.css';
import { NEWS } from './site_news.js';
import { ensureSerifFont } from './fonts.js';
ensureSerifFont();
import { installDiag } from './diag.js';
installDiag();
import { LEGAL_CONFIG, LEGAL_PLACEHOLDER } from './legal-config.js';
import {
  escapeLegalHtml, legalPanelHtml, bindLegalPanel, mountTitleLegal,
} from './legal.js';

/* ------------------------------------------------------------------ *
 *  灵墟 · 标题页（W7-A3 标题页 2.0）
 *  三帧主视觉（山门 / 云游 / 后山）慢推交叉淡入；标题与副标呼吸；八项菜单 + hover 音效。
 *  旧 3D 广场已删：这里只负责「继续命途 / 新开一世」和云游、后山、命簿、设置、说明、名单。
 *  R-21 H3 恢复进场 CG：「新开一世 / 继续命途」都先进 panorama.html 山门全景
 *  （intro-a/b 视频 + 旁白 + intro-amb），叩门入宗 → 身份 → 首卡；12.5s 文字序章默认停用，
 *  仅在显式带 ?prologue=1 时回看（与 opening-cg 二选一，不重复播）。
 * ------------------------------------------------------------------ */

import {
  SAVE_KEY as KEY, migrateSave, flushSaveFromDisk,
  recoverSaveIfNeeded, parseSaveJSON, exportSaveText, tryWriteSave, backupCurrentSave, mergeSidecars,
} from './save-keys.js';
import { createSaveDesk } from './saves.js';
import { readAudioPrefs, saveAudioPrefs } from './audio-bus.js';
import { sfx as playSfx } from './audio.js';
import { startTitleTheme } from './title-theme.js';
/* K-28：设置与无障碍统一到 src/settings.js（标题页 / 全景页 / 主体共用一份）。 */
import { transitionTo, prewarmDestination } from './w7b5.js';
import {
  QUALITY_NAMES, TEXT_SCALES, textScaleName, readSettings, writeSettings,
  applyAccessibility, applyTextScale, applyReduceMotion, applyContrast, applyQuality,
  KEY_ACTIONS, KEY_DEFAULTS, keyName, readKeymap, readDigitKeys, DEFAULT_DIGITS,
  findKeyConflict, DIGIT_COUNT,
} from './settings.js';
const REALM_NAMES = ['练气', '筑基', '金丹', '元婴', '化神'];
/* J-00E：标题页首次提示单独记在小键里，不碰主存档 lingxu.save.v1。 */
const YUJIAN_HINT_KEY = 'lingxu.hint.yujian.v1';

const panelRoot = document.getElementById('panel-root');
const introEl = document.getElementById('intro');

/* ---------------------------- 通用 UI ---------------------------- */
let panelCleanup = null;
let panelOpener = null;

function focusablesIn(root) {
  return [...root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter((el) => el.getClientRects().length > 0);
}

/* K-11：面板是对话框——开时记住哪颗按钮开的，关时把焦点还回去 */
function showPanel({ title, body, mount, wide, cls }) {
  const active = document.activeElement;
  if (active && active !== document.body && !panelRoot.contains(active)) panelOpener = active;
  /* R-26 A-03：上一轮 closePanel 排的 320ms 清空定时器必须先取消。
     否则「Esc 关掉旧面板 → 320ms 内再点开新面板」时，新面板的 rAF 还没加上 .open，
     旧定时器就把刚写进去的 innerHTML 清空（随后 rAF 里 querySelector('.panel') 为 null 抛 TypeError）。 */
  clearTimeout(closingTimer);
  closingTimer = null;
  closePanelInstant();
  panelRoot.innerHTML = `
    <div class="backdrop"></div>
    <section class="panel${wide ? ' wide' : ''}${cls ? ` ${cls}` : ''}" role="dialog" aria-modal="true" aria-label="${String(title || '面板').replace(/"/g, '&quot;')}">
      <button class="panel-close" aria-label="关闭">×</button>
      <h2 class="panel-title">${title}</h2>
      <div class="panel-body">${body}</div>
    </section>`;
  requestAnimationFrame(() => {
    /* 面板可能在等这一帧期间被关掉/替换（快速开关、切页）：拿不到就安静退出，不抛异常。 */
    const panel = panelRoot.querySelector('.panel');
    if (!panel) return;
    panelRoot.classList.add('open');
    const first = focusablesIn(panel);
    if (first.length) {
      try { first[0].focus({ preventScroll: true }); } catch { /* ignore */ }
    }
  });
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
  const back = panelOpener;
  panelOpener = null;
  if (back && back.isConnected && typeof back.focus === 'function') {
    try { back.focus({ preventScroll: true }); } catch { /* 原按钮没了就算了 */ }
  }
  clearTimeout(closingTimer);
  closingTimer = setTimeout(() => {
    closingTimer = null;
    if (!panelRoot.classList.contains('open')) panelRoot.innerHTML = '';
  }, 320);
}

/* 面板开着时 Tab 只在面板里转 */
let confirmOpener = null;
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab' || !panelRoot.classList.contains('open')) return;
  const list = focusablesIn(panelRoot);
  if (!list.length) return;
  const i = list.indexOf(document.activeElement);
  if (e.shiftKey) {
    if (i <= 0) { e.preventDefault(); list[list.length - 1].focus(); }
  } else if (i === -1 || i === list.length - 1) {
    e.preventDefault();
    list[0].focus();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const modal = document.getElementById('title-confirm');
  if (modal && !modal.hidden) {
    modal.hidden = true;
    const back = confirmOpener;
    confirmOpener = null;
    if (back && back.isConnected) { try { back.focus({ preventScroll: true }); } catch { /* ignore */ } }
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

/* ---------------------------- 设置 ----------------------------
   K-28：读写与「字号 / 高对比度 / 减少动效 / 画质」的应用都在
   src/settings.js，本页只负责面板与即时刷新，避免三处各写一份。 */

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
        mergeSidecars(parsed.sidecars, parsed.data);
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
        <div class="panel-acts"><button class="btn ghost" id="ledger-import" type="button">接回命簿</button><button class="btn ghost" id="ledger-saves" type="button">存档 · 三档</button></div>`,
      mount(body) {
        body.querySelector('#ledger-import')?.addEventListener('click', () => openTransfer('import'));
        body.querySelector('#ledger-saves')?.addEventListener('click', openSaves);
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
        <button class="btn ghost" id="ledger-saves" type="button">存档 · 三档</button>
      </div>`,
    mount(body) {
      body.querySelector('#ledger-export')?.addEventListener('click', () => openTransfer('export'));
      body.querySelector('#ledger-import')?.addEventListener('click', () => openTransfer('import'));
      body.querySelector('#ledger-saves')?.addEventListener('click', openSaves);
    },
  });
}

/* W7-F4：标题页分享卡入口。只在当前命簿已经收场时生成；
   模型层与 Canvas 层按需动态加载，不把主游戏数据包塞进标题页首屏。 */
async function openShareCardFromTitle() {
  const raw = readSaveRaw();
  if (!raw || !raw.life) {
    toast('此簿尚白，还没有可分享的结局。');
    return;
  }
  const l = raw.life;
  const ended = !!((l.flags && l.flags.endingRecorded) || (l.story && l.story.flags && l.story.flags.departed));
  if (!ended) {
    showPanel({
      title: '分享卡',
      body: '<p class="panel-text">这一世还没收场。走到结局页时，那里会生成这一世的分享卡。</p>',
    });
    return;
  }
  try {
    const [{ buildShareCardModel }, { openShareCardDialog }] = await Promise.all([
      import('./share-card-model.js'),
      import('./share-card.js'),
    ]);
    const model = buildShareCardModel(raw);
    if (!model.ending) {
      toast('这一世没有留下结局，暂时生成不了分享卡。');
      return;
    }
    openShareCardDialog(model, { notify: toast });
  } catch (err) {
    console.warn('分享卡没打开', err);
    toast('分享卡没打开，稍后再试。');
  }
}

/* K-27：三档位 / 自动备份 / 导出导入 / 坏档恢复，标题页与主体设置共用一份实现。 */
function openSaves() {
  const desk = createSaveDesk({
    getData: () => readSaveRaw(),
    notify: toast,
    reload: () => location.reload(),
  });
  showPanel({
    title: '存档 · 三档',
    wide: true,
    cls: 'saves-panel',
    body: '',
    mount(body) { desk.mount(body); },
  });
}

function openSettings() {
  const st = readSettings();
  const ap = readAudioPrefs();
  const toggle = (k, on) =>
    `<button class="btn ${on ? 'gold' : 'ghost'} set-toggle" data-toggle="${k}" type="button">${on ? '开' : '关'}</button>`;

  showPanel({
    title: '设置',
    body: `
      <div class="set-rows">
        <div class="set-row"><div><span class="sr-name">版本</span><span class="sr-note">网页版 ${escapeLegalHtml(LEGAL_CONFIG.version)} · 制作：${escapeLegalHtml(LEGAL_CONFIG.maker)}</span></div></div>
        <div class="set-row" style="display:block">
          <div><span class="sr-name">合规与授权</span><span class="sr-note">适龄提示 ${escapeLegalHtml(LEGAL_CONFIG.age.badge)} · 健康游戏忠告 · 用户协议 · 隐私政策 · 第三方素材与字体授权</span></div>
          <div class="legal-btn-row">
            <button class="btn ghost" type="button" data-legal-open="age">适龄 12+</button>
            <button class="btn ghost" type="button" data-legal-open="health">健康忠告</button>
            <button class="btn ghost" type="button" data-legal-open="agreement">用户协议</button>
            <button class="btn ghost" type="button" data-legal-open="privacy">隐私政策</button>
            <button class="btn ghost" type="button" data-legal-open="thirdParty">第三方授权</button>
          </div>
        </div>
        <div class="set-row">
          <div><span class="sr-name">音效</span><span class="sr-note">面板、结算与剑狱的合成音</span></div>
          ${toggle('sound', st.sound)}
        </div>
        <div class="set-row">
          <div><span class="sr-name">背景音乐</span><span class="sr-note">标题页主题曲、舆图与秘境里的古风配乐</span></div>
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
          <div><span class="sr-name">音效音量 · ${ap.volume}%</span><span class="sr-note">程序化音景；独立存 lingxu.audio.v1，默认 60</span></div>
          <input class="set-range" type="range" min="0" max="100" step="1" value="${ap.volume}" id="set-sfx-volume" />
        </div>
        <div class="set-row">
          <div><span class="sr-name">静音 · ${ap.muted ? '开' : '关'}</span><span class="sr-note">一键收掉全部合成音</span></div>
          <button class="btn ${ap.muted ? 'gold' : 'ghost'} set-toggle" data-audio-mute type="button">${ap.muted ? '开' : '关'}</button>
        </div>
        <div class="set-row">
          <div><span class="sr-name">字号 · ${textScaleName(st.textScale)}</span><span class="sr-note">标准 17px / 大 19.6px / 特大 22.4px；只换字，不动布局</span></div>
          <div class="seg" id="set-scale">
            ${TEXT_SCALES
              .map((s) => `<button type="button" data-scale="${s.id}" class="${st.textScale === s.id ? 'on' : ''}">${s.name}</button>`)
              .join('')}
          </div>
        </div>
        <div class="set-row">
          <div><span class="sr-name">高对比度</span><span class="sr-note">正文纯白、面板纯黑、按钮描边加亮；只换颜色，不动布局</span></div>
          ${toggle('highContrast', st.highContrast)}
        </div>
        <div class="set-row">
          <div><span class="sr-name">减少动效</span><span class="sr-note">热点浮现、卡片落入、呼吸光与过场淡入全部停掉；只留换图</span></div>
          ${toggle('reduceMotion', st.reduceMotion)}
        </div>
        <div class="set-row">
          <div><span class="sr-name">破境闪白</span><span class="sr-note">关掉后破境演出不再闪白；减少动效 / 低画质也会自动跳过闪白</span></div>
          ${toggle('flash', st.flash !== false)}
        </div>
        <div class="set-row">
          <div><span class="sr-name">画质</span><span class="sr-note">自动跟随帧率；低档关掉大部分界面动效</span></div>
          <div class="seg" id="set-quality">
            ${Object.keys(QUALITY_NAMES)
              .map((k) => `<button type="button" data-quality="${k}" class="${(st.quality || 'auto') === k ? 'on' : ''}">${QUALITY_NAMES[k]}</button>`)
              .join('')}
          </div>
        </div>
        <div class="set-row" style="display:block">
          <div><span class="sr-name">键位 · 主要操作</span><span class="sr-note">点右边那枚键，再按一个新键；N 静修、方向键与 Tab 留给系统，Esc 始终能收面板</span></div>
          <div class="set-keys" id="set-keys">
            ${KEY_ACTIONS.map((a) => `<div class="set-key"><span>${a.name}</span><button type="button" class="btn ghost" data-kbind="${a.id}">${keyName(readKeymap()[a.id])}</button></div>`).join('')}
            <button type="button" class="btn ghost" id="set-kreset">恢复默认</button>
          </div>
        </div>
        <div class="set-row" style="display:block">
          <div><span class="sr-name">键位 · 数字选卡</span><span class="sr-note">默认主键盘 1–9 与小键盘 1–9 都能选；改了一颗，就按这一组来，最多 ${DIGIT_COUNT} 颗</span></div>
          <div class="set-keys" id="set-digits">
            ${(readDigitKeys(st) || DEFAULT_DIGITS).map((code, i) => `<div class="set-key"><span>${i + 1}</span><button type="button" class="btn ghost" data-dbind="${i}">${keyName(code)}</button></div>`).join('')}
            <button type="button" class="btn ghost" id="set-dreset">恢复 1–9</button>
          </div>
        </div>
        <div class="set-row">
          <div><span class="sr-name">全屏</span><span class="sr-note">沉浸模式，按 F11 亦可</span></div>
          <button class="btn ghost" id="set-full" type="button">${document.fullscreenElement ? '退出全屏' : '进入全屏'}</button>
        </div>
      </div>
      <p class="set-note">设置与主体共用一份，存在本机浏览器（lingxu.settings.v1）。</p>`,
    mount(body) {
      body.querySelectorAll('[data-toggle]').forEach((b) => {
        b.addEventListener('click', () => {
          const s = readSettings();
          const k = b.dataset.toggle;
          s[k] = !s[k];
          writeSettings(s);
          if (k === 'reduceMotion') applyReduceMotion(s[k]);
          else if (k === 'highContrast') applyContrast(s[k]);
          b.classList.toggle('gold', s[k]);
          b.classList.toggle('ghost', !s[k]);
          b.textContent = s[k] ? '开' : '关';
        });
      });

      const RANGES = [
        ['#set-volume', 'volume', '总音量'],
        ['#set-music-volume', 'musicVolume', '音乐音量'],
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

      /* H-06：音效音量单独走 lingxu.audio.v1，松手试听一声，不碰设置 / 命簿。 */
      const sfxRange = body.querySelector('#set-sfx-volume');
      sfxRange?.addEventListener('input', () => {
        const p = saveAudioPrefs({ volume: Math.max(0, Math.min(100, Number(sfxRange.value) || 0)) });
        const label = sfxRange.closest('.set-row')?.querySelector('.sr-name');
        if (label) label.textContent = `音效音量 · ${p.volume}%`;
      });
      sfxRange?.addEventListener('change', () => playSfx('card_pick', true));
      body.querySelector('[data-audio-mute]')?.addEventListener('click', () => {
        const p = readAudioPrefs();
        const next = saveAudioPrefs({ muted: !p.muted });
        const btn = body.querySelector('[data-audio-mute]');
        if (btn) {
          btn.classList.toggle('gold', next.muted);
          btn.classList.toggle('ghost', !next.muted);
          btn.textContent = next.muted ? '开' : '关';
        }
        const row = btn?.closest('.set-row');
        const label = row?.querySelector('.sr-name');
        if (label) label.textContent = `静音 · ${next.muted ? '开' : '关'}`;
        if (!next.muted) playSfx('card_pick', true);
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

      // K-28：改键。点按钮后下一次按键就是新键；冲突/被系统占用的键直接提示。
      const conflictText = (conflict, code) => {
        if (conflict.type === 'action') return `「${keyName(code)}」已经给了「${conflict.action.name}」，换一个。`;
        if (conflict.type === 'digit') return `「${keyName(code)}」已经是数字选卡的第 ${conflict.index + 1} 颗，换一个。`;
        return `「${keyName(code) || '这个键'}」留给系统（Esc / N 静修 / 方向键 / Tab / 空格），换一个。`;
      };
      body.querySelectorAll('[data-kbind]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.kbind;
          const act = KEY_ACTIONS.find((a) => a.id === id);
          b.textContent = '按键…';
          b.classList.add('gold');
          const onKey = (e) => {
            e.preventDefault();
            e.stopPropagation();
            document.removeEventListener('keydown', onKey, true);
            if (e.key === 'Escape') {
              b.textContent = keyName(readKeymap()[id]);
              b.classList.remove('gold');
              return;
            }
            const code = e.code;
            const s = readSettings();
            const conflict = findKeyConflict(code, { ignoreAction: id, settings: s });
            if (conflict) {
              toast(conflictText(conflict, code));
              b.textContent = keyName(readKeymap()[id]);
              b.classList.remove('gold');
              return;
            }
            s.keymap = { ...(s.keymap || {}), [id]: code };
            writeSettings(s);
            b.textContent = keyName(code);
            b.classList.remove('gold');
            toast(`「${act.name}」改成 ${keyName(code)}。`);
          };
          document.addEventListener('keydown', onKey, true);
        });
      });
      body.querySelector('#set-kreset')?.addEventListener('click', () => {
        const s = readSettings();
        s.keymap = {};
        writeSettings(s);
        body.querySelectorAll('[data-kbind]').forEach((b) => {
          b.textContent = keyName(KEY_DEFAULTS[b.dataset.kbind]);
        });
        toast('键位已恢复默认。');
      });
      // K-28：数字选卡键逐颗重绑；默认 1–9（含小键盘），改一颗即整组转自定义。
      body.querySelectorAll('[data-dbind]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.dbind);
          b.textContent = '按键…';
          b.classList.add('gold');
          const onKey = (e) => {
            e.preventDefault();
            e.stopPropagation();
            document.removeEventListener('keydown', onKey, true);
            if (e.key === 'Escape') {
              b.textContent = keyName((readDigitKeys() || DEFAULT_DIGITS)[idx]);
              b.classList.remove('gold');
              return;
            }
            const code = e.code;
            const s = readSettings();
            const conflict = findKeyConflict(code, { ignoreDigit: idx, settings: s });
            if (conflict) {
              toast(conflictText(conflict, code));
              b.textContent = keyName((readDigitKeys() || DEFAULT_DIGITS)[idx]);
              b.classList.remove('gold');
              return;
            }
            const cur = (readDigitKeys(s) || DEFAULT_DIGITS).slice();
            cur[idx] = code;
            s.digits = cur;
            writeSettings(s);
            b.textContent = keyName(code);
            b.classList.remove('gold');
            toast(`数字键 ${idx + 1} 改成 ${keyName(code)}。`);
          };
          document.addEventListener('keydown', onKey, true);
        });
      });
      body.querySelector('#set-dreset')?.addEventListener('click', () => {
        const s = readSettings();
        s.digits = null;
        writeSettings(s);
        body.querySelectorAll('[data-dbind]').forEach((b) => {
          b.textContent = keyName(DEFAULT_DIGITS[Number(b.dataset.dbind)]);
        });
        toast('数字键恢复 1–9（含小键盘）。');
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

/* ---------------------------- 合规与授权 ---------------------------- */
function legalField(value) {
  const esc = escapeLegalHtml(value);
  return value === LEGAL_PLACEHOLDER ? `<span class="legal-todo">${esc}</span>` : esc;
}

function openLegal(tab = 'age') {
  showPanel({
    title: '合规与授权',
    wide: true,
    cls: 'legal-panel',
    body: legalPanelHtml(tab),
    mount(body) { bindLegalPanel(body); },
  });
}

/* ---------------------------- 本版新事（V-07） ---------------------------- */
function openNews() {
  const rows = NEWS.sections.map((sec) => `
    <section style="margin:0 0 16px">
      <div class="sr-name" style="color:var(--gold,#d8b877);margin-bottom:6px">${escapeLegalHtml(sec.tag)}</div>
      ${sec.items.map((it) => `<div class="set-row" style="display:block"><div><span class="sr-name">${escapeLegalHtml(it.title)}</span><span class="sr-note">${escapeLegalHtml(it.text)}</span></div></div>`).join('')}
    </section>`).join('');
  showPanel({
    title: '本版新事',
    body: `<p class="set-note" style="margin-top:0">版本 ${escapeLegalHtml(NEWS.version)} · 更新于 ${escapeLegalHtml(NEWS.updated)} · 只列已经上线的改动。</p>${rows}`,
  });
}

/* ---------------------------- 说明 ---------------------------- */
/* 买断制网页游戏，说明书只讲三件常被问的事：存哪里、会不会上传、多大的孩子能玩。 */
function openAbout(opts = {}) {
  const appendixOpen = !!(opts && opts.appendix);
  const age = LEGAL_CONFIG.age;
  const op = LEGAL_CONFIG.operator;
  showPanel({
    title: '说明',
    body: `
      <div class="set-rows">
        <div class="set-row"><div><span class="sr-name">版本</span><span class="sr-note">网页版 ${escapeLegalHtml(LEGAL_CONFIG.version)} · 制作：${escapeLegalHtml(LEGAL_CONFIG.maker)}</span></div></div>
        <div class="set-row"><div><span class="sr-name">存档</span><span class="sr-note">只写在本机浏览器，不上传。换设备或清缓存前，去「命簿 → 带走命簿」存一份 JSON，到新设备「接回命簿」。</span></div></div>
        <div class="set-row"><div><span class="sr-name">隐私</span><span class="sr-note">没有账号，不采集个人信息，不投放广告。本机只存命簿（含槽位与自动备份）、设置、图鉴/成就等本地记录；完整说明见「隐私政策」。</span></div></div>
        <div class="set-row"><div><span class="sr-name">适龄</span><span class="sr-note">${escapeLegalHtml(age.label)} ${escapeLegalHtml(age.badge)} · ${escapeLegalHtml(age.summary)}</span></div></div>
        <div class="set-row"><div><span class="sr-name">运营主体</span><span class="sr-note">${legalField(op.name)} · 联系邮箱：${legalField(op.contactEmail)}</span></div></div>
        <div class="set-row"><div><span class="sr-name">入口</span><span class="sr-note">主线是 2D 账本主游戏：「新开一世 / 继续命途」都先进山门全景（先播进场视频 intro-a/b + 旁白 + 环境音，可按界面「跳过」或 ?nointro=1 跳过），叩门入宗 → 定身份 → 落第一笔；12.5 秒文字序章默认停用，可用 <code>?prologue=1</code> 回看（也可用 panorama.html?intro=1 重看进场）。标题页「后山秘境」与游戏内「更多 → 后山秘境」是纯代码实景扩展（山坳 · 心渊 · 雾林 · 烬灯 · 深处石阵），和命簿共用同一份存档；「云游 · 御剑」已接入主游戏（标题页 / 舆图 / 秘境面板 / 更多均可进），落地回主游戏会把见闻与奖励记进本世命簿，云游进度单独存 <code>lingxu.yujian.v1</code>；「剑狱残卷」仍为附录。</span></div></div>
        <div class="set-row"><div><span class="sr-name">制作名单</span><span class="sr-note">内容 / 程序 / 美术 / 音频 / 测试；AI 辅助美术（AI 生成 + 人工筛选修整）、程序化音效、原创文本；字体与第三方许可见「第三方授权」。</span></div><button class="btn ghost" type="button" id="about-credits">制作名单</button></div>
        <div class="set-row" style="display:block">
          <div><span class="sr-name">合规与授权</span><span class="sr-note">用户协议、隐私政策、第三方素材与字体授权、健康游戏忠告；可随时关闭并再次打开。</span></div>
          <div class="legal-btn-row">
            <button class="btn ghost" type="button" data-legal-open="age">适龄 12+</button>
            <button class="btn ghost" type="button" data-legal-open="health">健康忠告</button>
            <button class="btn ghost" type="button" data-legal-open="agreement">用户协议</button>
            <button class="btn ghost" type="button" data-legal-open="privacy">隐私政策</button>
            <button class="btn ghost" type="button" data-legal-open="thirdParty">第三方授权</button>
          </div>
        </div>
        <div class="set-row" style="display:block">
          <details class="about-appendix"${appendixOpen ? ' open' : ''}>
            <summary><span class="sr-name">独立小游戏与直达</span><span class="sr-note">云游 · 御剑已接入主游戏；剑狱残卷保留附录直达；风回原 2D 已冻结、主入口隐藏。</span></summary>
            <div class="about-links">
              <a class="btn ghost" id="about-yujian" href="./yujian.html?from=index">云游 · 御剑（主游戏入口）</a>
              <a class="btn ghost" href="./dungeon.html?from=index">入剑狱残卷（附录）</a>
            </div>
            <p class="sr-note" style="margin:8px 0 0">云游 · 御剑掠过山门 · 云阶、剑冢 · 万剑、后山 · 三界门，落地可带见闻与奖励回主游戏，也可转入后山秘境；云游进度记在 <code>lingxu.yujian.v1</code>，见闻与奖励落地后按主游戏账本入账。剑狱一趟一年、回山落账（剑意 / 旧伤 / 回声）。风回原仅保留直达 <code>./petal2d.html</code>。</p>
          </details>
        </div>
      </div>
      <p class="set-note">页面打不开、图不出来，先按 Ctrl+F5 强刷一次；多数是浏览器留了旧缓存。</p>`,
    mount(body) {
      body.querySelector('#about-credits')?.addEventListener('click', openCredits);
    },
  });
}

function openCredits() {
  const op = LEGAL_CONFIG.operator;
  showPanel({
    title: '制作名单',
    cls: 'credits-panel',
    body: `
      <div class="credits">
        <div class="cr-mark">灵墟</div>
        <p class="cr-sub">一世一簿 · 因果自记 · ${escapeLegalHtml(LEGAL_CONFIG.version)}</p>
        <div class="cr-rows">
          <div><span>制作</span><b>${escapeLegalHtml(LEGAL_CONFIG.maker)}</b></div>
          <div><span>发行 / 运营</span><b>${legalField(op.name)}</b></div>
        </div>
        <div class="cr-sec">制作分工</div>
        <div class="cr-rows">
          <div><span>内容</span><b>829 张事件卡 · 约 41.4 万字 · 开篇 72 · 回响链 76 · 心事 275 · 人物 44</b></div>
          <div><span>程序</span><b>命簿 · 因果账本 · 三途 · 渡劫 · 后山五景 · 云游 · 御剑 · 风回原 · 剑狱（附录）</b></div>
          <div><span>引擎</span><b>原生 JS · three.js（MIT，后山秘境）</b></div>
          <div><span>美术</span><b>AI 辅助美术（AI 生成 + 人工筛选修整）</b></div>
          <div><span>音频</span><b>旧 8 首 BGM（bgm-1..6 / battle / ending，来源剪映素材库，商用授权待确认）· 其余音效为 WebAudio 程序化合成</b></div>
          <div><span>测试</span><b>脚本回归 · 多视口实机走查 · 真人试玩</b></div>
        </div>
        <div class="cr-sec">AI 与素材声明</div>
        <div class="cr-rows">
          <div><span>AI 辅助美术</span><b>场景 / 舆图 / CG / 立绘等图像为 AI 生成 + 人工筛选修整；游戏运行时不调用任何 AI 模型</b></div>
          <div><span>文本</span><b>原创文本与事件卡；AI 辅助起草后由开发者逐条改写、审校</b></div>
          <div><span>音频</span><b>旧 8 首 BGM 来自剪映素材库，商用授权待确认；未确认前不改用现状，确认后按结论替换或保留；音效为程序化合成，72 条候选音效未接入；无真人配音、无声音克隆</b></div>
          <div><span>字体</span><b>Noto Serif SC（SIL OFL 1.1，随包保留许可声明） · 标题书法：马善政 / 站酷小薇 / 霞鹜文楷（OFL 1.1，本地子集）</b></div>
          <div><span>第三方组件</span><b>three.js（MIT）· pixelfx（MIT）· Vite / esbuild（MIT，仅构建期）</b></div>
        </div>
        <div class="cr-sec">致谢</div>
        <div class="cr-rows">
          <div><span>致谢</span><b>每一个入墟的人</b></div>
        </div>
        <p class="cr-note">存档只写在本机浏览器，不上传服务器。<br />把这一世讲给朋友听，就是最好的谢礼。</p>
        <div class="legal-btn-row">
          <button class="btn ghost" type="button" data-legal-open="thirdParty">第三方素材与字体授权</button>
          <button class="btn ghost" type="button" data-legal-open="agreement">用户协议</button>
          <button class="btn ghost" type="button" data-legal-open="privacy">隐私政策</button>
        </div>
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
  /* R-21 H3：文字序章与开场 CG 二选一，显式回看序章时不再叠播 opening-cg。 */
  if (qs.get('prologue') === '1') return;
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
  // W7-B5：到站过场代替旧「推门 + 整页消失」；目的地是山门云阶，盖层不超过 1.2s。
  introEl?.classList.add('gate-open');
  flushSaveFromDisk();
  const q = new URLSearchParams(location.search);
  const pass = new URLSearchParams();
  if (q.get('nointro') === '1') pass.set('nointro', '1');
  if (q.get('intro') === '1') pass.set('intro', '1');
  transitionTo(`./panorama.html${pass.toString() ? `?${pass}` : ''}`, 'title');
}

/* ---------------------------- 新开一世 ---------------------------- */
/* R-21 H3：恢复旧进场链路——清掉旧命簿（有旧档时先确认）后进山门全景，
   看 intro-a/b 视频 + 旁白 + intro-amb，再叩门入宗；带 first=1 让全景把首局
   「身份 → 首卡」交回 scenes 的首局漏斗（不再从标题页直跳 scenes 跳过山门）。
   ?prologue=1 是显式回看旧 12.5s 文字序章的开关，默认不走。 */
function startFirstRun() {
  try { sessionStorage.removeItem('lingxu.autostart'); } catch {}
  try { localStorage.removeItem(KEY); } catch {}
  introEl?.classList.add('gate-open');
  flushSaveFromDisk();
  const q = new URLSearchParams(location.search);
  const replayPrologue = q.get('prologue') === '1';
  if (replayPrologue) {
    transitionTo('./scenes.html?first=1&prologue=1', 'title');
    return;
  }
  const pass = new URLSearchParams({ first: '1' });
  if (q.get('nointro') === '1') pass.set('nointro', '1');
  if (q.get('intro') === '1') pass.set('intro', '1');
  transitionTo(`./panorama.html?${pass}`, 'title');
}

/* J-01：标题页主入口「云游 · 御剑」；进云游前记下来源，落地后可回主游戏领奖励。 */
function openYujianFromTitle() {
  try {
    sessionStorage.setItem('lingxu.yujian.from', 'index');
    sessionStorage.removeItem('lingxu.yujian.return');
  } catch { /* 隐私模式忽略 */ }
  introEl?.classList.add('gate-open');
  flushSaveFromDisk();
  transitionTo('./yujian.html?from=index', 'yujian');
}

/* J-00E/J-01：首次进标题页提示一次「云游 · 御剑」；关掉或下次进入都不再出现。 */
function setupYujianHint() {
  const hint = document.getElementById('title-yujian-hint');
  if (!hint) return;
  let seen = false;
  try { seen = !!localStorage.getItem(YUJIAN_HINT_KEY); } catch { /* 隐私模式按首次处理 */ }
  if (seen) return;
  hint.hidden = false;
  try { localStorage.setItem(YUJIAN_HINT_KEY, '1'); } catch { /* 写不进就只在本页提示 */ }
  document.getElementById('title-yujian-open')?.addEventListener('click', () => {
    hint.hidden = true;
    openYujianFromTitle();
  });
  document.getElementById('title-yujian-close')?.addEventListener('click', () => {
    hint.hidden = true;
  });
}

/* ---------------------------- 标题页 2.0（W7-A3） ----------------------------
   首帧「山门」已由 index.html 内联脚本立刻挂载；这里延迟挂载「云游 / 后山」两帧，
   每 7.2 秒交叉淡入并重新起慢推（9.2s ease-out），全程不碰路由与存档 key。
   W7-B8F：云游/后山两帧已接 B1 主视觉（public/assets/art/w7/，横 1920×1080 / 竖 1080×1920）；按 W7-K1 瘦身口径只留 WebP。 */
const TITLE_EXTRA_FRAMES = [
  {
    id: 'yun',
    portraitWebp: './assets/art/w7/keyart-yujian-9x16.webp 1080w',
    webpSrcset: './assets/art/w7/keyart-yujian-16x9.webp 1920w',
    src: './assets/art/w7/keyart-yujian-16x9.webp',
  },
  {
    id: 'back',
    portraitWebp: './assets/art/w7/keyart-backhill-9x16.webp 1080w',
    webpSrcset: './assets/art/w7/keyart-backhill-16x9.webp 1920w',
    src: './assets/art/w7/keyart-backhill-16x9.webp',
  },
];

let titleHoverPlays = 0;

function buildTitleFrame(def) {
  const frame = document.createElement('div');
  frame.className = 'tb-frame';
  frame.id = `tb-${def.id}`;
  frame.dataset.frame = def.id;
  const pic = document.createElement('picture');
  if (def.portraitWebp) {
    const pw = document.createElement('source');
    pw.media = '(orientation: portrait)';
    pw.type = 'image/webp';
    pw.sizes = '100vw';
    pw.srcset = def.portraitWebp;
    pic.appendChild(pw);
  }
  if (def.portraitJpg) {
    const pj = document.createElement('source');
    pj.media = '(orientation: portrait)';
    pj.sizes = '100vw';
    pj.srcset = def.portraitJpg;
    pic.appendChild(pj);
  }
  if (def.webpSrcset) {
    const webp = document.createElement('source');
    webp.type = 'image/webp';
    webp.sizes = '100vw';
    webp.srcset = def.webpSrcset;
    pic.appendChild(webp);
  }
  const img = document.createElement('img');
  img.width = 1920;
  img.height = 1080;
  img.alt = '';
  img.decoding = 'async';
  img.sizes = '100vw';
  if (def.jpgSrcset) img.srcset = def.jpgSrcset;
  img.src = def.src;
  pic.appendChild(img);
  frame.appendChild(pic);
  return frame;
}

function setupTitleBackdrop() {
  const bg = document.getElementById('title-bg');
  if (!bg) return;
  const frameList = () => [...bg.querySelectorAll('.tb-frame')];
  const dots = [...document.querySelectorAll('#title-scenes span')];
  const prefersReduce = () =>
    document.documentElement.dataset.motion === 'reduce' ||
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let idx = 0;
  let timer = null;
  let mounted = false;

  const setScene = (i) => {
    const list = frameList();
    if (!list.length) return;
    idx = ((i % list.length) + list.length) % list.length;
    list.forEach((f, k) => {
      if (k === idx) {
        f.classList.remove('active');
        void f.offsetWidth; /* 重起慢推 */
        f.classList.add('on', 'active');
      } else {
        f.classList.remove('on', 'active');
      }
    });
    const id = list[idx].dataset.frame;
    dots.forEach((d) => d.classList.toggle('on', d.dataset.scene === id));
  };

  const canCycle = () =>
    frameList().length > 1 && !prefersReduce() && !document.hidden &&
    !introEl?.classList.contains('gate-open') && !introEl?.classList.contains('gone');

  const schedule = () => {
    clearTimeout(timer);
    if (!canCycle()) return;
    const ms = readSettings().quality === 'low' ? 9000 : 7200;
    timer = window.setTimeout(() => {
      if (canCycle()) setScene(idx + 1);
      schedule();
    }, ms);
  };

  const mountRest = () => {
    if (mounted) return;
    mounted = true;
    for (const def of TITLE_EXTRA_FRAMES) {
      if (!bg.querySelector(`.tb-frame[data-frame="${def.id}"]`)) bg.appendChild(buildTitleFrame(def));
    }
    if (!prefersReduce()) {
      setScene(0);
      schedule();
    }
  };

  /* 等首帧落定（或 1.2 秒兜底）再拉第二、三帧，不和首屏抢带宽。 */
  const gateImg = bg.querySelector('.tb-frame[data-frame="gate"] img');
  if (gateImg) {
    const kick = () => window.setTimeout(mountRest, 260);
    if (gateImg.complete && gateImg.naturalWidth) kick();
    else {
      gateImg.addEventListener('load', kick, { once: true });
      gateImg.addEventListener('error', kick, { once: true });
      window.setTimeout(kick, 1200);
    }
  } else {
    window.setTimeout(mountRest, 300);
  }
  document.addEventListener('visibilitychange', schedule);

  /* 诊断口：给验收脚本读当前帧与切换次数（不参与玩法 / 存档）。 */
  window.__titleA3 = {
    version: '2.0',
    get frames() { return frameList().map((f) => f.dataset.frame); },
    get active() { return frameList()[idx]?.dataset.frame || 'gate'; },
    get cyclable() { return canCycle(); },
    next() { setScene(idx + 1); schedule(); },
    hoverPlays() { return titleHoverPlays; },
  };
}

/* hover 音效：只挂菜单按钮；触屏不触发；音频引擎在首次真实手势后才建 AudioContext。 */
function setupMenuHoverSfx() {
  const buttons = [...document.querySelectorAll('#intro .title-item, #intro .title-secondary button')];
  let lastAt = 0;
  const ping = (btn) => {
    if (btn.disabled) return;
    const now = performance.now();
    if (now - lastAt < 80) return;
    lastAt = now;
    titleHoverPlays += 1;
    playSfx('open');
  };
  for (const btn of buttons) {
    btn.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      ping(btn);
    });
    btn.addEventListener('focus', () => ping(btn));
  }
}

/* ---------------------------- 启动 ---------------------------- */
function boot() {
  const bootSettings = readSettings();
  applyAccessibility(bootSettings);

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
    confirmOpener = newBtn;
    const first = document.getElementById('confirm-new');
    if (first) { try { first.focus({ preventScroll: true }); } catch { /* ignore */ } }
  });
  document.getElementById('confirm-cancel')?.addEventListener('click', () => {
    if (confirmModal) confirmModal.hidden = true;
    if (confirmOpener && confirmOpener.isConnected) { try { confirmOpener.focus({ preventScroll: true }); } catch { /* ignore */ } }
    confirmOpener = null;
  });
  document.getElementById('confirm-new')?.addEventListener('click', () => {
    try {
      localStorage.removeItem(KEY);
    } catch {}
    startFirstRun();
  });

  /* 剑狱已降级为独立附录：不在标题页主入口露出，只有「说明 → 附录」与直达 URL 可进；
     剑狱自己的 lx_meta 与试炼印记照常记录，离开时可回到本页。 */
  /* 后山秘境：纯代码程序化的五处实景，独立成页；与主游戏共用同一份命簿。 */
  /* J-01：云游 · 御剑正式接入主游戏（标题页 / 舆图 / 秘境面板 / 更多均可进）。 */
  document.getElementById('menu-yujian')?.addEventListener('click', openYujianFromTitle);
  document.getElementById('menu-shijing')?.addEventListener('click', () => {
    introEl?.classList.add('gate-open');
    flushSaveFromDisk();
    transitionTo('./shijing.html?from=index', 'backhill');
  });
  document.getElementById('menu-ledger')?.addEventListener('click', openLedger);
  document.getElementById('menu-share')?.addEventListener('click', openShareCardFromTitle);
  document.getElementById('menu-saves')?.addEventListener('click', openSaves);
  document.getElementById('menu-settings')?.addEventListener('click', openSettings);
  document.getElementById('menu-about')?.addEventListener('click', () => openAbout());
  document.getElementById('menu-news')?.addEventListener('click', openNews);
  document.getElementById('menu-credits')?.addEventListener('click', openCredits);
  /* H-06：标题页按钮轻点；首次真实手势才由 audio.js 建 AudioContext */
  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn || btn.disabled) return;
    playSfx('click');
  });
  setupMenuHoverSfx();
  setupTitleBackdrop();
  /* W7-C1：标题页主题曲《入墟》（72 s 无缝循环，跟随音量/静音设置） */
  startTitleTheme();
  setupYujianHint();
  /* W7-B5：悬停/聚焦入口时预取目的地主视觉，过场第一帧不空等。 */
  const prewarmPairs = [
    ['menu-yujian', 'yujian'], ['menu-shijing', 'backhill'], ['menu-new', 'title'], ['menu-continue', 'title'],
  ];
  for (const [id, key] of prewarmPairs) {
    const btn = document.getElementById(id);
    if (!btn) continue;
    btn.addEventListener('pointerenter', () => prewarmDestination(key));
    btn.addEventListener('focus', () => prewarmDestination(key));
  }
  const versionEl = document.getElementById('title-version');
  if (versionEl) versionEl.textContent = `${LEGAL_CONFIG.version} · 存档只留本机`;

  /* K-20R：适龄徽标 / 健康游戏忠告横幅 / 所有 [data-legal-open] 入口
     统一打开同一个「合规与授权」面板；关闭后可从徽标、页脚、设置、说明再次打开。 */
  mountTitleLegal({ onOpen: openLegal });
  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-legal-open]') : null;
    if (!btn) return;
    e.preventDefault();
    openLegal(btn.dataset.legalOpen || 'age');
  });

  /* 兼容旧链接：保留 ?from=（abyss / backhill / yujian / index…）、?intro=1、?nointro=1
     与 #auto / lingxu.autostart 的原行为；只记录来源，不改 URL、不拦旧入口。 */
  const bootQs = new URLSearchParams(location.search);
  const from = bootQs.get('from');
  if (from) document.documentElement.dataset.from = from;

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
