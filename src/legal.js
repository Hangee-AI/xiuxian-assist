/* 灵墟 · 合规 UI（K-20R）
 * ------------------------------------------------------------------
 * 所有文案都从 src/legal-config.js 读取；本文件只负责组装 HTML 与
 * 首屏的适龄徽标 / 健康游戏忠告横幅 / 合规面板交互。
 * 标题页用 showPanel 打开；游戏内设置直接把 legalSettingsHtml() 嵌进设置页。
 */
import { LEGAL_CONFIG, LEGAL_PLACEHOLDER } from './legal-config.js';

export const LEGAL_TABS = Object.freeze([
  { id: 'age', name: '适龄提示' },
  { id: 'health', name: '健康忠告' },
  { id: 'agreement', name: '用户协议' },
  { id: 'privacy', name: '隐私政策' },
  { id: 'thirdParty', name: '第三方授权' },
]);

const HEALTH_DISMISS_KEY = 'lingxu.legal.health.v1';

export function escapeLegalHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  }[c]));
}

function fillFields(text) {
  const op = LEGAL_CONFIG.operator;
  return String(text == null ? '' : text)
    .replaceAll('__OPERATOR__', op.name)
    .replaceAll('__PUBLISHER__', op.publisher)
    .replaceAll('__CONTACT__', op.contactEmail)
    .replaceAll('__EFFECTIVE__', LEGAL_CONFIG.effectiveDate)
    .replaceAll('__ICP__', op.icp)
    .replaceAll('__APPROVAL__', op.approval)
    .replaceAll('__ADDRESS__', op.address);
}

function richText(text) {
  const safe = escapeLegalHtml(fillFields(text));
  const todo = escapeLegalHtml(LEGAL_PLACEHOLDER);
  return safe.split(todo).join(`<span class="legal-todo">${todo}</span>`);
}

function paragraphs(list) {
  return (list || []).map((p) => `<p class="legal-p">${richText(p)}</p>`).join('');
}

function docHtml(doc) {
  return (doc.sections || []).map((sec) => `
    <section class="legal-sec">
      <h3 class="legal-h">${escapeLegalHtml(sec.h)}</h3>
      ${paragraphs(sec.p)}
    </section>`).join('');
}

function operatorFootHtml() {
  const op = LEGAL_CONFIG.operator;
  return `
    <div class="legal-meta">
      <span>运营主体：${richText(op.name)}</span>
      <span>联系邮箱：${richText(op.contactEmail)}</span>
      <span>生效日期：${richText(LEGAL_CONFIG.effectiveDate)}</span>
      <span>备案号：${richText(op.icp)}</span>
      <span>版号 / 出版审批：${richText(op.approval)}</span>
    </div>`;
}

function ageHtml() {
  const a = LEGAL_CONFIG.age;
  return `
    <div class="legal-age-card">
      <div class="legal-age-mark"><b>${escapeLegalHtml(a.badge)}</b><span>${escapeLegalHtml(a.label)}</span></div>
      <div>
        <p class="legal-lead">${richText(a.summary)}</p>
        <p class="legal-p">适龄提示仅说明内容适宜人群，不替代监护人的判断。</p>
      </div>
    </div>
    <ul class="legal-list">
      ${a.notes.map((n) => `<li>${richText(n)}</li>`).join('')}
    </ul>`;
}

function healthHtml() {
  return `
    <p class="legal-lead">${escapeLegalHtml(LEGAL_CONFIG.age.label)} · 健康游戏忠告</p>
    <ul class="legal-health-list">
      ${LEGAL_CONFIG.health.map((line) => `<li>${escapeLegalHtml(line)}</li>`).join('')}
    </ul>
    <p class="legal-p legal-dim">本提示不阻挡操作，关闭后可随时从「合规与授权」或「设置」再次打开。</p>`;
}

function thirdPartyHtml() {
  const t = LEGAL_CONFIG.thirdParty;
  const groups = (t.groups || []).map((g) => `
    <section class="legal-sec">
      <h3 class="legal-h">${escapeLegalHtml(g.h)}</h3>
      <ul class="legal-list">
        ${g.items.map((it) => `
          <li>
            <b>${escapeLegalHtml(it.name)}</b>
            <span class="legal-tag">${escapeLegalHtml(it.license)}</span>
            <span class="legal-item-use">${richText(it.use)}</span>
            ${it.link ? `<a class="legal-link" href="${escapeLegalHtml(it.link)}" target="_blank" rel="noopener noreferrer">来源</a>` : ''}
          </li>`).join('')}
      </ul>
    </section>`).join('');
  return `
    <p class="legal-p">${richText(t.intro)}</p>
    ${groups}
    <section class="legal-sec">
      <h3 class="legal-h">AI 生成内容披露</h3>
      <ul class="legal-list">
        ${(t.aiDisclosure || []).map((line) => `<li>${richText(line)}</li>`).join('')}
      </ul>
    </section>`;
}

export function legalSectionBody(tab = 'age') {
  if (tab === 'health') return healthHtml();
  if (tab === 'agreement') return `<p class="legal-lead">${escapeLegalHtml(LEGAL_CONFIG.agreement.title)}</p>${docHtml(LEGAL_CONFIG.agreement)}`;
  if (tab === 'privacy') return `<p class="legal-lead">${escapeLegalHtml(LEGAL_CONFIG.privacy.title)}</p>${docHtml(LEGAL_CONFIG.privacy)}`;
  if (tab === 'thirdParty') return `<p class="legal-lead">${escapeLegalHtml(LEGAL_CONFIG.thirdParty.title)}</p>${thirdPartyHtml()}`;
  return ageHtml();
}

export function legalPanelHtml(tab = 'age') {
  const active = LEGAL_TABS.some((t) => t.id === tab) ? tab : 'age';
  return `
    <div class="legal-tabs" role="tablist" aria-label="合规与授权">
      ${LEGAL_TABS.map((t) => `<button type="button" role="tab" class="legal-tab${t.id === active ? ' on' : ''}" data-legal-tab="${t.id}" aria-selected="${t.id === active}">${t.name}</button>`).join('')}
    </div>
    <div class="legal-doc" data-legal-doc>${legalSectionBody(active)}</div>
    ${operatorFootHtml()}`;
}

export function bindLegalPanel(root) {
  if (!root) return;
  const tabs = [...root.querySelectorAll('[data-legal-tab]')];
  const doc = root.querySelector('[data-legal-doc]');
  if (!tabs.length || !doc) return;
  const select = (id) => {
    tabs.forEach((b) => {
      const on = b.dataset.legalTab === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
    doc.innerHTML = legalSectionBody(id);
    doc.scrollTop = 0;
    const panel = root.closest('.panel');
    if (panel) panel.scrollTop = 0;
  };
  tabs.forEach((b) => b.addEventListener('click', () => select(b.dataset.legalTab)));
}

/* 标题页：12+ 徽标 + 健康游戏忠告横幅 */
export function mountTitleLegal({ onOpen } = {}) {
  if (typeof document === 'undefined') return;
  const open = typeof onOpen === 'function' ? onOpen : () => {};
  const age = LEGAL_CONFIG.age;

  const badge = document.getElementById('legal-age-badge');
  if (badge) {
    badge.innerHTML = `<b>${escapeLegalHtml(age.badge)}</b><span>${escapeLegalHtml(age.label)}</span>`;
    badge.setAttribute('aria-label', `${age.label} ${age.badge}`);
    badge.addEventListener('click', () => open('age'));
  }
  const inlineAge = document.getElementById('title-legal-age');
  if (inlineAge) inlineAge.textContent = `${age.label} ${age.badge}`;

  const notice = document.getElementById('health-notice');
  if (!notice) return;
  const intro = document.getElementById('intro');
  let dismissed = false;
  try { dismissed = localStorage.getItem(HEALTH_DISMISS_KEY) === '1'; } catch { /* 隐私模式：本次仍显示 */ }
  if (dismissed) {
    notice.hidden = true;
    intro?.classList.remove('has-health');
    return;
  }
  notice.innerHTML = `
    <span class="hn-label">健康游戏忠告</span>
    <span class="hn-text">${LEGAL_CONFIG.health.map((l) => escapeLegalHtml(l)).join('')}</span>
    <button type="button" class="hn-more" data-hn-more>查看</button>
    <button type="button" class="hn-close" data-hn-close aria-label="关闭健康游戏忠告">×</button>`;
  notice.hidden = false;
  intro?.classList.add('has-health');
  notice.querySelector('[data-hn-more]')?.addEventListener('click', () => open('health'));
  notice.querySelector('[data-hn-close]')?.addEventListener('click', () => {
    notice.hidden = true;
    intro?.classList.remove('has-health');
    try { localStorage.setItem(HEALTH_DISMISS_KEY, '1'); } catch { /* 隐私模式：只关本次 */ }
  });
}

/* 游戏内「命簿 → 设置」用的可折叠合规段（scenes.html 不加载 style.css，全部复用现有类） */
function plainSections(sections) {
  return (sections || []).map((sec) => `
    <div style="margin-top:8px">
      <b style="font-weight:400;color:rgba(232,201,138,.86)">${escapeLegalHtml(sec.h)}</b>
      ${(sec.p || []).map((p) => `<div style="margin-top:4px;opacity:.78">${richText(p)}</div>`).join('')}
    </div>`).join('');
}

function inlineDetails(title, inner, open = false) {
  return `
    <details class="legal-inline" style="margin:8px 0;border-top:1px solid rgba(232,201,138,.12);padding-top:8px"${open ? ' open' : ''}>
      <summary class="panel-text" style="cursor:pointer;margin:0;color:rgba(232,201,138,.84);font-size:calc(16px * var(--fs-k,1))">${escapeLegalHtml(title)}</summary>
      <div class="panel-text" style="opacity:.78;margin-top:6px">${inner}</div>
    </details>`;
}

export function legalSettingsHtml() {
  const c = LEGAL_CONFIG;
  const tp = c.thirdParty;
  const groups = (tp.groups || []).map((g) => `
    <div style="margin-top:8px">
      <b style="font-weight:400;color:rgba(232,201,138,.86)">${escapeLegalHtml(g.h)}</b>
      ${g.items.map((it) => `<div style="margin-top:4px">${escapeLegalHtml(it.name)} · ${escapeLegalHtml(it.license)} · ${richText(it.use)}</div>`).join('')}
    </div>`).join('');
  const legal = `
    <div class="bio-sec">合规与授权</div>
    <div class="panel-text" style="opacity:.62">${richText(c.age.label)} ${escapeLegalHtml(c.age.badge)} · ${richText(c.age.summary)}</div>
    ${inlineDetails('健康游戏忠告', `<ul class="legal-health-list" style="margin:0;padding-left:18px">${c.health.map((l) => `<li>${escapeLegalHtml(l)}</li>`).join('')}</ul>`, true)}
    ${inlineDetails('用户协议', plainSections(c.agreement.sections))}
    ${inlineDetails('隐私政策', plainSections(c.privacy.sections))}
    ${inlineDetails('第三方素材与字体授权', `
      <div>${richText(tp.intro)}</div>
      ${groups}
      <div style="margin-top:10px"><b style="font-weight:400;color:rgba(232,201,138,.86)">AI 生成内容披露</b>
        ${tp.aiDisclosure.map((l) => `<div style="margin-top:4px;opacity:.78">${richText(l)}</div>`).join('')}
      </div>`, false)}
    <div class="panel-text" style="opacity:.5;margin-top:8px">
      运营主体：${richText(c.operator.name)} · 联系邮箱：${richText(c.operator.contactEmail)} · 生效日期：${richText(c.effectiveDate)}
    </div>`;
  return legal;
}
