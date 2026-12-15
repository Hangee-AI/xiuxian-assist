/* 灵墟 · 斗法 v2.1
 * ------------------------------------------------------------
 * 在 v2 基础上加了三层「鬼谷味」：
 *   1. 功法词条：同一门功法，按灵根纯度长出不同词条（锋锐 / 贯穿 / 流转 / 回元 / 灼心 / 震荡 / 守气 / 回声）
 *   2. 法宝符箓：战斗里能直接掷符、服丹（从袋子里扣）
 *   3. 站位架势：近身 / 游走 / 远攻，互相克制，敌人也会换架势
 *
 * 对外只有一个 duel({ state, foe, mySub }) -> Promise<'win'|'lose'|'flee'>
 */

import * as vitals from './vitals.js';
import { powerOf, swing } from './power.js';
import { silhouette } from './arena.js';
import { sfx } from './audio.js';
import { battleItems } from './battle.js';
import { take as itemTake } from './items.js';
import { CRIT_RATE, rollCrit, applyCrit, absorbGuard } from './combat-rules.js';

const SLOW = (typeof location !== 'undefined' && /[?&]dxl=1/.test(location.search)) ? 4 : 1;
const wait = (ms) => new Promise((r) => setTimeout(r, ms * SLOW));
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* 浮层里的血只是这一场的账本，真正的外面那本还是 vitals。
   每一笔伤害/回血当场记账，收场时不再直接改 l.hp。 */
function hurtMe(state, amount, reason) {
  if (!C) return 0;
  const before = C.hp;
  C.hp = Math.max(0, C.hp - Math.max(0, Math.round(amount)));
  const applied = Math.max(0, before - C.hp);
  if (applied) vitals.hurt(state, applied, reason);
  return applied;
}

function healMe(state, amount) {
  if (!C) return 0;
  const before = C.hp;
  C.hp = Math.min(C.hpMax, C.hp + Math.max(0, Math.round(amount)));
  const applied = Math.max(0, C.hp - before);
  if (applied) vitals.heal(state, applied);
  return applied;
}

/* ------------------------------- 功法 ------------------------------- */

const SKILL_DEF = {
  metal: [
    { id: 'jianqi', name: '庚金剑气', elem: 'metal', cost: 7, cd: 0, dmg: 1.55, desc: '一线金气，专破护体' },
    { id: 'wanjian', name: '万剑归宗', elem: 'metal', cost: 22, cd: 3, dmg: 0.55, hits: 5, desc: '五剑连斩' },
  ],
  wood: [
    { id: 'chanteng', name: '缠藤', elem: 'wood', cost: 8, cd: 2, dmg: 0.7, ctrl: 'root', desc: '缚住一回合' },
    { id: 'huichun', name: '回春诀', elem: 'wood', cost: 12, cd: 3, heal: 0.3, desc: '气血回来三成' },
  ],
  water: [
    { id: 'xuanshui', name: '玄水弹', elem: 'water', cost: 8, cd: 0, dmg: 1.05, splash: 1, desc: '湿冷入骨' },
    { id: 'bingfeng', name: '冰封', elem: 'water', cost: 18, cd: 3, dmg: 0.9, ctrl: 'stun', desc: '冻住一回合' },
  ],
  fire: [
    { id: 'huoqiu', name: '火球术', elem: 'fire', cost: 9, cd: 0, dmg: 1.25, burn: 2, desc: '灼烧两回合' },
    { id: 'baoyan', name: '爆炎', elem: 'fire', cost: 20, cd: 2, dmg: 2.1, burn: 2, selfHurt: 0.08, desc: '伤人也伤己' },
  ],
  earth: [
    { id: 'luoshi', name: '落石', elem: 'earth', cost: 9, cd: 2, dmg: 1.15, ctrl: 'stun', desc: '砸晕一回合' },
    { id: 'yanjia', name: '岩甲', elem: 'earth', cost: 10, cd: 3, shield: 0.35, desc: '护体挡三成' },
  ],
  common: [
    { id: 'yinlei', name: '引雷', elem: 'thunder', cost: 14, cd: 2, dmg: 1.85, trueDmg: 1, desc: '天雷，穿护体' },
    { id: 'yufeng', name: '御风', elem: 'wind', cost: 6, cd: 1, dodge: 1, desc: '这一回合不挨打' },
  ],
};

const ELEM_COLOR = {
  metal: [255, 224, 150], wood: [140, 230, 150], water: [120, 190, 255],
  fire: [255, 140, 70], earth: [205, 170, 110], thunder: [190, 200, 255], wind: [200, 240, 230],
};
const ELEM_NAME = { metal: '金', wood: '木', water: '水', fire: '火', earth: '土', thunder: '雷', wind: '风' };

/* 词条池：按灵根纯度抽，纯度越高词条越多 */
const TRAITS = {
  sharp: { name: '锋锐', text: '伤害 +12%', dmg: 1.12 },
  pierce: { name: '贯穿', text: '无视护体', pierce: true },
  flow: { name: '流转', text: '耗灵 −2', cost: -2 },
  leech: { name: '回元', text: '命中回血一成', leech: 0.1 },
  burnx: { name: '灼心', text: '灼烧多一回合', burn: 1 },
  shock: { name: '震荡', text: '暴击率 +10%', crit: 0.1 },
  ward: { name: '守气', text: '出手得一成护体', ward: 0.1 },
  echo: { name: '回声', text: '多追一击（45%）', echo: 0.45 },
};

function traitSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function rollTraits(skill, state) {
  const sp = state.spirit || {};
  const purity = clamp(sp.purity || 50, 10, 100);
  const n = purity >= 78 ? 2 : 1;
  const keys = Object.keys(TRAITS);
  const out = [];
  let s = traitSeed(skill.id + ':' + purity);
  for (let i = 0; i < n; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const k = keys[s % keys.length];
    if (!out.includes(k)) out.push(k);
  }
  return out;
}

function skillsFor(state) {
  const sp = state.spirit || {};
  const elem = SKILL_DEF[sp.element] ? sp.element : 'metal';
  const list = [...SKILL_DEF[elem]];
  if (SKILL_DEF[sp.subElement] && sp.subElement !== elem) list.push(SKILL_DEF[sp.subElement][0]);
  list.push(SKILL_DEF.common[0]);
  list.push(SKILL_DEF.common[1]);
  return list.map((s) => ({ ...s, traits: rollTraits(s, state) }));
}

/* ------------------------------- 架势 ------------------------------- */

const STANCES = [
  { id: 'close', name: '近身', hint: '伤害 +25% · 挨打 +20%', dmg: 1.25, taken: 1.2 },
  { id: 'roam', name: '游走', hint: '闪避 +18% · 伤害 −15%', dmg: 0.85, taken: 0.85, dodge: 0.18 },
  { id: 'far', name: '远攻', hint: '伤害 +15% · 挨打 +30%', dmg: 1.15, taken: 1.3 },
];
const COUNTER = { close: 'far', far: 'roam', roam: 'close' };
const stanceOf = (id) => STANCES.find((s) => s.id === id) || STANCES[0];

/* --------------------------- 战斗状态 --------------------------- */

let C = null;
let LAYER = null;
let FX = null;
let busy = false;

function makeCombat(state, foe) {
  const dao = powerOf(state);
  const rank = Math.min(4, Math.floor(dao / 90));
  const hpMax = vitals.hpMax(state);
  const hpNow = Math.max(1, vitals.hpOf(state));
  C = {
    state,
    initialHp: hpNow,
    hp: hpNow,
    hpMax,
    mp: 26 + rank * 8,
    mpMax: 26 + rank * 8,
    // 大比文字回合里法宝罩出的护体，进浮层也带着，不能只认一种打法。
    shield: Math.max(0, Math.round(foe.guard || 0)),
    // 文字回合里已经吃下去的加攻，拔剑上台后仍然算数。
    atkBonus: Math.max(0, Math.round(foe.myAtkBonus || 0)),
    buffs: [],
    dots: [],
    stance: 'roam',
    foe: {
      hp: Math.max(1, Math.round(foe.hp)),
      hpMax: Math.max(1, Math.round(foe.hp)),
      atk: Math.max(1, Math.round(foe.atk || 6)),
      name: foe.name || '来人',
      sub: foe.sub || '',
      atkDown: Math.max(0, Math.round(foe.atkDown || 0)),
      missNext: !!foe.relicMiss,
      telegraph: null,
      root: false,
      stun: false,
      stance: 'close',
    },
    turn: 0,
    over: null,
    skills: skillsFor(state).map((s) => ({ ...s, cdLeft: 0 })),
  };
  return C;
}

function itemsOf(state) {
  // 和回合制斗法共用同一张物品效果表：造出来的丹符阵在浮层里也掏得出来。
  return battleItems(state).map((it) => ({
    id: it.id,
    name: it.name,
    count: it.n,
    desc: it.note || '这一战里能用。',
  }));
}

/* ------------------------------ 画布特效 ------------------------------ */

function initFx(canvas) {
  const g = canvas.getContext('2d');
  const sys = { parts: [], bolts: [], slashes: [], rings: [], run: false, raf: 0 };
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, canvas.clientWidth * dpr);
    canvas.height = Math.max(1, canvas.clientHeight * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  sys.resize = resize;
  sys.burst = (x, y, c, n = 20, spd = 240, life = 600, size = 3) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = spd * (0.3 + Math.random());
      sys.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.85 - 40,
        life: life * (0.6 + Math.random() * 0.7), t: 0, c, s: size * (0.6 + Math.random()) });
    }
  };
  sys.ring = (x, y, c, r = 90, life = 460) => sys.rings.push({ x, y, r, t: 0, life, c });
  sys.bolt = (x1, y1, x2, y2, c, life = 260) => {
    const pts = [];
    for (let i = 0; i <= 9; i++) {
      const k = i / 9;
      pts.push({ x: x1 + (x2 - x1) * k + (i && i < 9 ? rnd(-18, 18) : 0),
        y: y1 + (y2 - y1) * k + (i && i < 9 ? rnd(-14, 14) : 0) });
    }
    sys.bolts.push({ pts, t: 0, life, c });
  };
  sys.slash = (x1, y1, x2, y2, c, life = 220) => sys.slashes.push({ x1, y1, x2, y2, t: 0, life, c });

  const step = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    for (let i = sys.parts.length - 1; i >= 0; i--) {
      const p = sys.parts[i];
      p.t += 16;
      if (p.t >= p.life) { sys.parts.splice(i, 1); continue; }
      p.x += p.vx / 62; p.y += p.vy / 62; p.vy += 8.4;
      const k = 1 - p.t / p.life;
      g.globalAlpha = Math.max(0, k);
      const rr = Math.max(0.6, p.s * k);
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr * 3.4);
      gr.addColorStop(0, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},1)`);
      gr.addColorStop(.45, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},.55)`);
      gr.addColorStop(1, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},0)`);
      g.fillStyle = gr;
      g.beginPath(); g.arc(p.x, p.y, rr * 3.4, 0, Math.PI * 2); g.fill();
    }
    for (let i = sys.bolts.length - 1; i >= 0; i--) {
      const b = sys.bolts[i];
      b.t += 16;
      if (b.t >= b.life) { sys.bolts.splice(i, 1); continue; }
      const k = 1 - b.t / b.life;
      g.globalAlpha = Math.max(0, k);
      g.strokeStyle = `rgb(${b.c[0]},${b.c[1]},${b.c[2]})`;
      g.lineWidth = 2.2 * k + 0.6;
      g.shadowBlur = 18; g.shadowColor = `rgb(${b.c[0]},${b.c[1]},${b.c[2]})`;
      g.beginPath();
      b.pts.forEach((p, idx) => (idx ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      g.stroke(); g.shadowBlur = 0;
    }
    for (let i = sys.slashes.length - 1; i >= 0; i--) {
      const s = sys.slashes[i];
      s.t += 16;
      if (s.t >= s.life) { sys.slashes.splice(i, 1); continue; }
      const k = 1 - s.t / s.life;
      g.globalAlpha = Math.min(1, k * 1.7);
      g.strokeStyle = `rgb(${s.c[0]},${s.c[1]},${s.c[2]})`;
      g.lineWidth = 3 + 5 * k;
      g.shadowBlur = 24; g.shadowColor = `rgb(${s.c[0]},${s.c[1]},${s.c[2]})`;
      g.beginPath(); g.moveTo(s.x1, s.y1); g.lineTo(s.x2, s.y2); g.stroke(); g.shadowBlur = 0;
    }
    for (let i = sys.rings.length - 1; i >= 0; i--) {
      const r = sys.rings[i];
      r.t += 16;
      if (r.t >= r.life) { sys.rings.splice(i, 1); continue; }
      const k = r.t / r.life;
      g.globalAlpha = Math.max(0, (1 - k) * 0.9);
      g.strokeStyle = `rgb(${r.c[0]},${r.c[1]},${r.c[2]})`;
      g.lineWidth = 2.4;
      g.beginPath(); g.arc(r.x, r.y, 10 + (r.r - 10) * k, 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    sys.raf = requestAnimationFrame(step);
  };
  sys.start = () => { if (!sys.run) { sys.run = true; step(); } };
  sys.stop = () => { sys.run = false; cancelAnimationFrame(sys.raf); };
  sys.clear = () => { sys.parts = []; sys.bolts = []; sys.slashes = []; sys.rings = []; };
  return sys;
}

function anchor(sel) {
  const el = LAYER.querySelector(sel);
  if (!el) return { x: 0, y: 0 };
  const r = el.getBoundingClientRect();
  const cr = LAYER.getBoundingClientRect();
  return { x: r.left - cr.left + r.width / 2, y: r.top - cr.top + r.height * 0.42 };
}

/* ------------------------------ DOM ------------------------------ */

function ensureLayer() {
  if (LAYER) return LAYER;
  LAYER = document.createElement('div');
  LAYER.id = 'duel';
  LAYER.innerHTML = `
    <div class="dc-scene"></div>
    <canvas class="dc-fx"></canvas>
    <div class="dc-top">
      <div class="dc-foe-name"><b id="dc-foe">来人</b><span id="dc-foe-sub"></span>
        <em class="dc-foe-stance" id="dc-foe-stance"></em></div>
      <div class="dc-foe-hp"><i id="dc-foe-hp"></i></div>
      <div class="dc-telegraph" id="dc-tele"></div>
    </div>
    <div class="dc-foe-fig" id="dc-foe-fig"></div>
    <div class="dc-me-fig" id="dc-me-fig"></div>
    <div class="dc-me-panel">
      <div class="dc-me-top"><b id="dc-me-name">无名</b><span id="dc-me-sub"></span></div>
      <div class="dc-bar-row"><span class="lbl">气血</span><div class="dc-bar hp"><i id="dc-me-hp"></i></div><span class="val" id="dc-me-hp-t"></span></div>
      <div class="dc-bar-row"><span class="lbl">灵力</span><div class="dc-bar mp"><i id="dc-me-mp"></i></div><span class="val" id="dc-me-mp-t"></span></div>
      <div class="dc-buffs" id="dc-me-buffs"></div>
    </div>
    <div class="dc-turn" id="dc-turn">你的回合</div>
    <div class="dc-feed" id="dc-feed"></div>
    <div class="dc-stance-row" id="dc-stance-row"></div>
    <div class="dc-skills" id="dc-skills"></div>
    <div class="dc-items" id="dc-items"></div>`;
  document.body.appendChild(LAYER);
  FX = initFx(LAYER.querySelector('.dc-fx'));
  window.addEventListener('resize', () => FX.resize());
  return LAYER;
}

function floatText(hostSel, text, kind) {
  const host = LAYER.querySelector(hostSel);
  if (!host) return;
  const el = document.createElement('div');
  el.className = `dc-float ${kind || ''}`;
  el.textContent = text;
  host.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

function feed(text, tone) {
  const box = LAYER.querySelector('#dc-feed');
  const row = document.createElement('div');
  row.className = `dc-line ${tone || ''}`;
  row.textContent = text;
  box.appendChild(row);
  while (box.children.length > 3) box.removeChild(box.firstChild);
}

function shake() {
  LAYER.classList.remove('dc-shake');
  void LAYER.offsetWidth;
  LAYER.classList.add('dc-shake');
}

function flash(color) {
  const d = document.createElement('div');
  d.className = 'dc-flash';
  d.style.background = color;
  LAYER.appendChild(d);
  setTimeout(() => d.remove(), 300);
}

/* ------------------------------ 渲染 ------------------------------ */

function paint() {
  const f = C.foe;
  LAYER.querySelector('#dc-foe').textContent = f.name;
  LAYER.querySelector('#dc-foe-sub').textContent = f.sub;
  LAYER.querySelector('#dc-foe-stance').textContent = stanceOf(f.stance).name;
  LAYER.querySelector('#dc-foe-hp').style.width = Math.max(0, (f.hp / f.hpMax) * 100) + '%';

  LAYER.querySelector('#dc-me-hp').style.width = Math.max(0, (C.hp / C.hpMax) * 100) + '%';
  LAYER.querySelector('#dc-me-mp').style.width = Math.max(0, (C.mp / C.mpMax) * 100) + '%';
  LAYER.querySelector('#dc-me-hp-t').textContent = `${Math.max(0, Math.round(C.hp))}/${Math.round(C.hpMax)}`;
  LAYER.querySelector('#dc-me-mp-t').textContent = `${Math.max(0, Math.round(C.mp))}/${Math.round(C.mpMax)}`;

  LAYER.querySelector('#dc-me-buffs').innerHTML = [
    `<span class="dc-chip stance">${stanceOf(C.stance).name}</span>`,
    C.shield > 0 ? `<span class="dc-chip shield">护体 ${Math.round(C.shield)}</span>` : '',
    ...C.buffs.map((b) => `<span class="dc-chip ${b.kind}">${b.kind === 'dodge' ? '御风' : b.kind === 'root' ? '被困' : '眩晕'}</span>`),
    ...C.dots.map((d) => `<span class="dc-chip dot">灼 ${d.turns}</span>`),
  ].join('');

  const tele = LAYER.querySelector('#dc-tele');
  if (f.telegraph) {
    tele.className = 'dc-telegraph on';
    tele.textContent = `它在蓄力 —— 下一击必重（${f.telegraph.turns}）`;
  } else {
    tele.className = 'dc-telegraph';
    tele.textContent = '';
  }

  LAYER.querySelector('#dc-stance-row').innerHTML = STANCES.map((s) => `<button
    class="dc-stance${C.stance === s.id ? ' on' : ''}" data-stance="${s.id}" title="${s.hint}">${s.name}</button>`).join('');

  const turnEl = LAYER.querySelector('#dc-turn');
  if (turnEl) turnEl.className = 'dc-turn' + (!busy && !C.over ? ' on' : '');
  paintSkills();
  paintItems();
}

function paintSkills() {
  const wrap = LAYER.querySelector('#dc-skills');
  wrap.innerHTML = C.skills
    .map((s, i) => {
      const off = busy || s.cdLeft > 0 || C.mp < s.cost;
      const traits = (s.traits || []).map((t) => TRAITS[t]).filter(Boolean);
      return `<button class="dc-skill${off ? ' off' : ''}" data-skill="${i}"
        title="${s.desc || ''}${traits.length ? '\n' + traits.map((t) => t.name + '：' + t.text).join('\n') : ''}">
        <span class="dc-key">${i + 1}</span>
        <span class="dc-elem ${s.elem}">${ELEM_NAME[s.elem] || '术'}</span>
        <span class="dc-name">${s.name}</span>
        <span class="dc-traits">${traits.map((t) => t.name).join(' · ')}</span>
        <span class="dc-cost">${s.cost ? `灵 ${s.cost}` : '—'}</span>
        ${s.cdLeft > 0 ? `<span class="dc-cd">${s.cdLeft}</span>` : ''}
      </button>`;
    })
    .join('') + `<button class="dc-skill dc-basic${busy ? ' off' : ''}" data-basic="1">
      <span class="dc-key">空格</span><span class="dc-elem metal">剑</span>
      <span class="dc-name">剑击</span><span class="dc-cost">不耗灵力</span>
    </button>`;
}

function paintItems() {
  const wrap = LAYER.querySelector('#dc-items');
  wrap.innerHTML = itemsOf(C.state || {}).map((it) => `<button class="dc-item${(!it.count || busy) ? ' off' : ''}"
    data-item="${it.id}" title="${it.desc}">${it.name}<b>${it.count}</b></button>`).join('');
}

/* ------------------------------ 表现 ------------------------------ */

async function castAnim(elem, fromPlayer) {
  const me = anchor('#dc-me-fig');
  const foe = anchor('#dc-foe-fig');
  const src = fromPlayer ? me : foe;
  const dst = fromPlayer ? foe : me;
  const col = ELEM_COLOR[elem] || ELEM_COLOR.metal;

  if (elem === 'thunder') {
    for (let i = 0; i < 3; i++) {
      FX.bolt(dst.x + rnd(-40, 40), -40, dst.x + rnd(-24, 24), dst.y + rnd(-30, 24), col, 240 + i * 70);
      await wait(70);
    }
    FX.burst(dst.x, dst.y, col, 26, 320, 620, 3.4);
    flash('rgba(210,220,255,.26)');
    sfx('thunder');
    await wait(220);
    return;
  }
  if (elem === 'wind') {
    for (let i = 0; i < 16; i++) FX.burst(src.x + rnd(-50, 50), src.y + rnd(-70, 50), col, 2, 80, 520, 2.2);
    sfx('fog');
    await wait(200);
    return;
  }
  const n = 12;
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    const x = src.x + (dst.x - src.x) * k;
    const y = src.y + (dst.y - src.y) * k - Math.sin(k * Math.PI) * 52;
    FX.burst(x, y, col, 4, 26, 460, 3.2);
    FX.ring(x, y, col, 16, 220);
    if (i % 2 === 0) await wait(22);
  }
  if (elem === 'metal') FX.slash(dst.x - 70, dst.y - 46, dst.x + 70, dst.y + 34, col, 220);
  FX.burst(dst.x, dst.y, col, 22, 210, 540, 3);
  FX.ring(dst.x, dst.y, col, 74, 380);
  sfx('charge');
  await wait(160);
}

async function hitAnim(onFoe, dmg, crit, elem) {
  const sel = onFoe ? '#dc-foe-fig' : '#dc-me-fig';
  const col = ELEM_COLOR[elem] || [255, 255, 255];
  const a = anchor(sel);
  FX.burst(a.x, a.y, col, crit ? 30 : 18, crit ? 340 : 210, 560, crit ? 3.6 : 2.6);
  FX.ring(a.x, a.y, col, crit ? 96 : 62, 360);
  if (crit) FX.slash(a.x - 76, a.y - 54, a.x + 76, a.y + 42, [255, 255, 255], 200);
  floatText(sel, `−${Math.round(dmg)}`, crit ? 'crit' : 'hit');
  const el = LAYER.querySelector(sel);
  el.classList.remove('hurt');
  void el.offsetWidth;
  el.classList.add('hurt');
  flash(onFoe ? 'rgba(255,110,70,.14)' : 'rgba(255,40,40,.2)');
  shake();
  sfx(crit ? 'slash' : 'hit', true);
  await wait(crit ? 260 : 170);
}

function healAnim(n) {
  const a = anchor('#dc-me-fig');
  FX.burst(a.x, a.y, [150, 230, 160], 24, 90, 700, 3);
  FX.ring(a.x, a.y, [150, 230, 160], 84, 420);
  floatText('#dc-me-fig', `+${Math.round(n)}`, 'heal');
  sfx('good');
}

function shieldAnim(n) {
  const a = anchor('#dc-me-fig');
  FX.ring(a.x, a.y, [226, 196, 120], 100, 480);
  floatText('#dc-me-fig', `+${Math.round(n)}`, 'shield');
  sfx('good');
}

/* ------------------------------ 结算辅助 ------------------------------ */

function elemMul(state, elem) {
  const roots = (state.spirit && state.spirit.roots) || {};
  return 1 + Math.min(0.4, (roots[elem] || 0) / 200);
}
function traitSum(skill, key) {
  return (skill.traits || []).reduce((n, t) => n + ((TRAITS[t] && TRAITS[t][key]) || 0), 0);
}
function traitHas(skill, key) {
  return (skill.traits || []).some((t) => TRAITS[t] && TRAITS[t][key]);
}
function stanceAdvantage(mine, theirs) {
  if (COUNTER[mine] === theirs) return 1.2;
  if (COUNTER[theirs] === mine) return 0.86;
  return 1;
}

function tickDotsOnFoe() {
  for (let i = C.dots.length - 1; i >= 0; i--) {
    const d = C.dots[i];
    C.foe.hp = Math.max(0, C.foe.hp - d.dmg);
    const a = anchor('#dc-foe-fig');
    FX.burst(a.x, a.y, ELEM_COLOR.fire, 8, 70, 480, 2);
    floatText('#dc-foe-fig', `−${d.dmg}`, 'dot');
    d.turns -= 1;
    if (d.turns <= 0) C.dots.splice(i, 1);
  }
  if (C.foe.hp <= 0 && !C.over) C.over = 'win';
}

/* ------------------------------ 玩家出招 ------------------------------ */

async function playerCast(state, skill) {
  busy = true;
  paint();
  const f = C.foe;
  const my = powerOf(state);
  const sw = swing(my) + (C.atkBonus || 0);
  const cost = Math.max(0, (skill.cost || 0) + traitSum(skill, 'cost'));
  C.mp = Math.max(0, C.mp - cost);
  if (skill.cd) skill.cdLeft = skill.cd;

  if (skill.dodge) {
    C.buffs.push({ kind: 'dodge', turns: 1 });
    await castAnim('wind', true);
    feed('你御风而起，衣角都没落地。', 'good');
    return afterPlayer(state);
  }
  if (skill.heal) {
    await castAnim(skill.elem, true);
    const n = healMe(state, Math.round(C.hpMax * skill.heal));
    if (n) healAnim(n);
    feed(`木气回身，气血回来了 ${n}。`, 'good');
    return afterPlayer(state);
  }
  if (skill.shield) {
    await castAnim(skill.elem, true);
    const n = Math.round(C.hpMax * skill.shield);
    C.shield += n;
    shieldAnim(C.shield);
    feed('岩甲覆身，下一击先落在石头上。', 'good');
    return afterPlayer(state);
  }

  await castAnim(skill.elem, true);
  const st = stanceOf(C.stance);
  const echo = traitHas(skill, 'echo');
  const hits = (skill.hits || 1) + (echo ? 1 : 0);
  const critRate = CRIT_RATE + traitSum(skill, 'crit');
  let total = 0;
  for (let i = 0; i < hits; i++) {
    if (f.hp <= 0) break;
    const crit = rollCrit(critRate);
    const isEcho = echo && i === hits - 1;
    let d = Math.max(1, Math.round(
      sw * (skill.dmg || 1) * elemMul(state, skill.elem)
      * st.dmg * stanceAdvantage(C.stance, f.stance)
      * (1 + traitSum(skill, 'dmg')) * rnd(0.92, 1.1) * (isEcho ? 0.45 : 1),
    ));
    d = applyCrit(d, crit);
    if (skill.trueDmg || traitHas(skill, 'pierce')) d = Math.round(d * 1.15);
    f.hp = Math.max(0, f.hp - d);
    total += d;
    await hitAnim(true, d, crit, skill.elem);
    if (i < hits - 1) await wait(110);
  }
  const leech = traitSum(skill, 'leech');
  if (leech > 0 && total > 0) {
    const heal = healMe(state, Math.round(total * leech));
    if (heal) floatText('#dc-me-fig', `+${heal}`, 'heal');
    feed('回元：气机顺着剑锋倒流回来。', 'good');
  }
  const ward = traitSum(skill, 'ward');
  if (ward > 0) {
    const n = Math.round(C.hpMax * ward);
    C.shield += n;
    feed(`守气：护体 +${n}。`, 'good');
  }
  if (skill.ctrl) {
    f[skill.ctrl] = true;
    feed(skill.ctrl === 'stun' ? '它被砸得晃了一下。' : '藤蔓缠住它，挣不开。', 'good');
  }
  if (skill.burn) {
    const turns = skill.burn + traitSum(skill, 'burn');
    C.dots.push({ dmg: Math.max(1, Math.round(sw * 0.32)), turns });
    feed('火还黏在它身上。', 'good');
  }
  if (skill.selfHurt) {
    const sh = hurtMe(state, Math.max(1, Math.round(C.hpMax * skill.selfHurt)), '斗法反噬');
    await hitAnim(false, sh, false, 'fire');
    feed('爆炎反噬，你自己也被燎了一下。', 'bad');
    if (C.hp <= 0) { C.over = 'lose'; return endBattle(state); }
  }
  tickDotsOnFoe();
  if (f.hp <= 0) { C.over = 'win'; return endBattle(state); }
  return afterPlayer(state);
}

async function useItem(state, id) {
  if (busy || C.over) return;
  // 和回合制斗法共用 battle.js 的效果表：丹符阵的伤害/回血/护体是同一个数。
  const def = battleItems(state).find((x) => x.id === id);
  if (!def || !def.n) return;
  const pureHeal = def.heal && !def.dmg && !def.guard && !def.atk && !def.escape && !def.enemyMiss && !def.atkDown;
  if (pureHeal && C.hp >= C.hpMax) {
    feed('气血没缺，这东西先留着。', 'good');
    return;
  }
  busy = true;
  paint();
  if (!itemTake(state, id, 1)) { busy = false; return; }
  const seen = [];
  if (def.escape) { C.over = 'flee'; seen.push('脱身'); }
  if (def.dmg) {
    const d = Math.max(1, Math.round(def.dmg * (0.9 + Math.random() * 0.25)));
    C.foe.hp = Math.max(0, C.foe.hp - d);
    seen.push(`伤 ${d}`);
    FX.burst(anchor('#dc-foe-fig').x, anchor('#dc-foe-fig').y, [255, 236, 180], 30, 300, 700, 3.2);
    await hitAnim(true, d, false, 'metal');
  }
  if (def.heal) {
    const n = healMe(state, def.heal);
    if (n) { healAnim(n); seen.push(`气血 +${n}`); }
  }
  if (def.guard) { C.shield += def.guard; seen.push(`护体 +${def.guard}`); }
  if (def.atk) { C.atkBonus = (C.atkBonus || 0) + def.atk; seen.push(`攻 +${def.atk}`); }
  if (def.enemyMiss) { C.foe.missNext = true; seen.push('它下一击落空'); }
  if (def.atkDown) {
    C.foe.atkDown = (C.foe.atkDown || 0) + def.atkDown;
    seen.push(`它攻 −${def.atkDown}`);
  }
  feed(`${def.name}：${seen.join(' · ')}`, 'good');
  if (C.foe.hp <= 0) C.over = 'win';
  if (C.over) return endBattle(state);
  return afterPlayer(state);
}

async function afterPlayer(state) {
  paint();
  await foeTurn(state);
  if (C.over) return endBattle(state);
  C.turn += 1;
  for (const s of C.skills) if (s.cdLeft > 0) s.cdLeft -= 1;
  C.mp = Math.min(C.mpMax, C.mp + 4);
  C.dots = C.dots.filter((d) => d.turns > 0);
  paint();
  busy = false;
  paintSkills();
  return null;
}

function pickFoeStance() {
  const f = C.foe;
  const r = Math.random();
  if (r < 0.34) f.stance = COUNTER[C.stance] || 'close';
  else if (r < 0.67) f.stance = STANCES[Math.floor(Math.random() * STANCES.length)].id;
  else f.stance = C.stance;
}

async function foeTurn(state) {
  const f = C.foe;
  if (C.over) return;
  // 法宝削攻与必闪在文字回合和浮层里都算数。
  const atk = Math.max(1, Math.round(f.atk - (f.atkDown || 0)));
  if (f.missNext) {
    f.missNext = false;
    feed('他袖里那件法宝一闪，这一击落了空。', 'good');
    floatText('#dc-me-fig', '闪开', 'good');
    return;
  }
  if (f.stun || f.root) {
    feed(f.stun ? '它愣在原地，这一回合什么都没做。' : '它在藤里挣了两下，没挣开。', 'good');
    f.stun = false;
    f.root = false;
    return;
  }
  pickFoeStance();
  paint();
  const st = stanceOf(C.stance);
  if (f.telegraph && f.telegraph.turns <= 0) {
    f.telegraph = null;
    const d = Math.round(atk * 2.4 * st.taken * stanceAdvantage(f.stance, C.stance) * rnd(0.95, 1.1));
    feed(`${f.name}把攒了两回合的这一击砸了下来。`, 'bad');
    await wait(180);
    await enemyHit(state, d, true);
    return;
  }
  if (f.telegraph) {
    f.telegraph.turns -= 1;
    feed(`${f.name}还在蓄力……`, 'bad');
    await wait(140);
  }
  await wait(140);
  const dodge = st.dodge || 0;
  if (dodge > 0 && Math.random() < dodge) {
    feed('你步法一转，它这一下擦着衣角过去。', 'good');
    floatText('#dc-me-fig', '闪开', 'good');
    return;
  }
  const d = Math.round(atk * st.taken * stanceAdvantage(f.stance, C.stance) * rnd(0.85, 1.15));
  await enemyHit(state, d, false);
  if (!C.over && !f.telegraph && Math.random() < 0.28) {
    f.telegraph = { turns: 1 };
    feed(`${f.name}退了半步，气机开始往上走。`, 'bad');
    sfx('charge');
  }
}

async function enemyHit(state, dmg, heavy) {
  if (C.buffs.some((b) => b.kind === 'dodge')) {
    C.buffs = C.buffs.filter((b) => b.kind !== 'dodge');
    feed('风一散，它这一下打空了。', 'good');
    floatText('#dc-me-fig', '闪开', 'good');
    return;
  }
  await castAnim('earth', false);
  const grd = absorbGuard(C.shield || 0, dmg);
  C.shield = grd.guard;
  if (grd.absorb > 0) floatText('#dc-me-fig', `挡 ${grd.absorb}`, 'shield');
  const d = hurtMe(state, grd.left, '斗法');
  if (d > 0) {
    await hitAnim(false, d, heavy, 'earth');
    feed(`${heavy ? '重击' : '它出手'}，你挨了 ${d}。`, 'bad');
  } else {
    feed('护体把这一下全接住了。', 'good');
  }
  if (C.hp <= 0) C.over = 'lose';
}

async function endBattle(state) {
  busy = true;
  paint();
  if (C.over === 'win') {
    const el = LAYER.querySelector('#dc-foe-fig');
    el.classList.add('die');
    await wait(460);
    FX.burst(anchor('#dc-foe-fig').x, anchor('#dc-foe-fig').y, [255, 240, 200], 44, 360, 820, 3.4);
    sfx('slash', true);
    feed('它倒了。', 'win');
  } else {
    const el = LAYER.querySelector('#dc-me-fig');
    el.classList.add('down');
    sfx('down', true);
    feed('你跪了下去。', 'lose');
  }
  await wait(760);
  return C.over;
}

/* ------------------------------ 入口 ------------------------------ */

export function duel(o) {
  const state = o.state;
  const foe = o.foe || {};
  ensureLayer();
  makeCombat(state, {
    name: foe.name, sub: foe.sub,
    hp: Math.max(1, Math.round(foe.hp || 60)),
    atk: Math.max(1, Math.round(foe.atk || 6)),
    // 文字回合里已经生效的法宝效果必须原样带进浮层，不能在这里漏掉。
    guard: foe.guard,
    relicMiss: foe.relicMiss,
    atkDown: foe.atkDown,
    myAtkBonus: foe.myAtkBonus,
  });

  const meFig = LAYER.querySelector('#dc-me-fig');
  meFig.innerHTML = '';
  meFig.className = 'dc-me-fig';
  const meCv = silhouette();
  meCv.classList.add('dc-sil');
  meFig.appendChild(meCv);

  const foeFig = LAYER.querySelector('#dc-foe-fig');
  foeFig.innerHTML = '';
  foeFig.className = 'dc-foe-fig' + (foe.kind ? ` kind-${foe.kind}` : '');
  if (foe.portrait) {
    const img = document.createElement('img');
    img.src = foe.portrait;
    img.className = 'dc-portrait';
    foeFig.appendChild(img);
  } else {
    const cv = silhouette();
    cv.classList.add('dc-sil', 'foe');
    foeFig.appendChild(cv);
  }

  LAYER.className = 'on' + (foe.kind ? ` dc-kind-${foe.kind}` : '');
  FX.resize();
  requestAnimationFrame(() => FX.resize());
  LAYER.querySelector('#dc-me-name').textContent = (state.life && state.life.name) || '无名';
  LAYER.querySelector('#dc-me-sub').textContent = o.mySub || '';
  LAYER.querySelector('#dc-feed').innerHTML = '';
  feed(`${C.foe.name}挡在你面前。`, 'bad');

  paint();
  FX.start();
  sfx('open');

  return new Promise((resolve) => {
    let resolved = false;
    const done = (res) => {
      if (resolved) return;
      resolved = true;
      cleanup(res);
      resolve(res);
    };
    const useSkill = (idx) => {
      if (busy || C.over || resolved) return;
      const s = C.skills[idx];
      if (!s || s.cdLeft > 0 || C.mp < s.cost) return;
      sfx('click');
      playerCast(state, s).then((r) => { if (r) done(r); })
        .catch((e) => { busy = false; paint(); console.error(e); });
    };
    const basic = () => {
      if (busy || C.over || resolved) return;
      sfx('click');
      playerCast(state, { id: 'basic', name: '剑击', elem: 'metal', cost: 0, dmg: 1, traits: [] })
        .then((r) => { if (r) done(r); })
        .catch((e) => { busy = false; paint(); console.error(e); });
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { if (!busy && !C.over) done('flee'); return; }
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= C.skills.length) { useSkill(n - 1); return; }
      if (e.code === 'Space') { e.preventDefault(); basic(); }
    };
    const onClick = (e) => {
      const sk = e.target.closest('[data-skill]');
      if (sk) return useSkill(parseInt(sk.dataset.skill, 10));
      if (e.target.closest('[data-basic]')) return basic();
      const stBtn = e.target.closest('[data-stance]');
      if (stBtn) {
        if (busy || C.over) return;
        C.stance = stBtn.dataset.stance;
        sfx('click');
        feed(`你换到${stanceOf(C.stance).name}，脚下重新找了位置。`, 'good');
        paint();
        return;
      }
      const it = e.target.closest('[data-item]');
      if (it) return useItem(state, it.dataset.item);
    };
    document.addEventListener('keydown', onKey);
    LAYER.addEventListener('click', onClick);

    function cleanup(res) {
      document.removeEventListener('keydown', onKey);
      LAYER.removeEventListener('click', onClick);
      FX.stop();
      FX.clear();
      LAYER.className = '';
      // 每一笔伤害/回血已经走 vitals，这里不再直接改 l.hp，
      // 否则 hurtLog 和「死因」会被收场时的一次赋值抹掉。
    }
  });
}
