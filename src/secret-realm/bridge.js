/* 秘境 ↔ 主游戏（灵墟 · 仙途）的账目桥。
 * 主存档只有一个 lingxu.save.v1；这里只碰它认得的字段：
 * 背包 bag、剑意 swordIntent、灵石 lingshi。
 * 读不到存档就当一个临时的空账，不阻塞秘境本身。
 */
const MAIN_KEY = 'lingxu.save.v1';

export function readMain() {
  try {
    const raw = JSON.parse(localStorage.getItem(MAIN_KEY) || 'null');
    return raw && typeof raw === 'object' ? raw : null;
  } catch { return null; }
}

function writeMain(s) {
  try { localStorage.setItem(MAIN_KEY, JSON.stringify(s)); } catch {}
}

function bagOf(s) {
  s.life = s.life && typeof s.life === 'object' ? s.life : {};
  s.life.bag = s.life.bag && typeof s.life.bag === 'object' ? s.life.bag : {};
  return s.life;
}

export function addItem(id, n = 1) {
  const s = readMain();
  if (!s) return 0;
  const l = bagOf(s);
  const before = l.bag[id] || 0;
  l.bag[id] = before + Math.max(0, Math.floor(n));
  writeMain(s);
  return l.bag[id] - before;
}

export function addIntent(n = 1) {
  const s = readMain();
  if (!s) return 0;
  const l = bagOf(s);
  const before = l.swordIntent || 0;
  l.swordIntent = Math.max(0, Math.min(30, before + Math.round(n)));
  writeMain(s);
  return l.swordIntent - before;
}

export function addLingshi(n = 1) {
  const s = readMain();
  if (!s) return 0;
  const l = bagOf(s);
  const before = l.lingshi || 0;
  l.lingshi = Math.max(0, before + Math.round(n));
  writeMain(s);
  return l.lingshi - before;
}

/** 秘境开局要读的一点底子：剑意决定血上限和伤害，年岁只用来在 HUD 上做个记号。 */
export function meta() {
  const s = readMain();
  const l = s?.life || {};
  return {
    hasSave: !!s,
    intent: l.swordIntent || 0,
    year: l.year ?? null,
    span: l.span ?? null,
    bag: { ...(l.bag || {}) },
  };
}
