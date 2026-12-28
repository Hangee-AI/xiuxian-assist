/* R-35 T1：24 类音效默认映射（按 docs/review/audio-audition/choices.md 推荐；改编号只改这里）*/
export const AUDIO_CLASSES = [
  { id: '01-click-confirm', name: '点击 / 确认', choice: 'A', file: './assets/voice/sfx/r35/01-click-confirm.mp3', keys: ['click', 'close', 'talk_tick'] },
  { id: '02-upgrade', name: '升级 / 成事', choice: 'A', file: './assets/voice/sfx/r35/02-upgrade.mp3', keys: ['good', 'ascend', 'victory', 'alchemy_done'] },
  { id: '03-evolve', name: '破境成功 / 进化', choice: 'B', file: './assets/voice/sfx/r35/03-evolve.mp3', keys: ['break_ok', 'break'] },
  { id: '04-hit', name: '受击 / 命中', choice: 'A', file: './assets/voice/sfx/r35/04-hit.mp3', keys: ['hit', 'hurt', 'wound'] },
  { id: '05-death', name: '身死 / 败落', choice: 'C', file: './assets/voice/sfx/r35/05-death.mp3', keys: ['down', 'defeat', 'ending_fall'] },
  { id: '06-pickup', name: '拾取 / 入袋', choice: 'C', file: './assets/voice/sfx/r35/06-pickup.mp3', keys: ['coin', 'chest'] },
  { id: '07-cannon', name: '炮击 / 爆发', choice: 'A', file: './assets/voice/sfx/r35/07-cannon.mp3', keys: ['alchemy_boom', 'charge'] },
  { id: '08-impact', name: '撞击 / 斩击', choice: 'A', file: './assets/voice/sfx/r35/08-impact.mp3', keys: ['swing', 'slash', 'duel_hit', 'block'] },
  { id: '09-boss-phase', name: '遇敌 / 转阶段', choice: 'A', file: './assets/voice/sfx/r35/09-boss-phase.mp3', keys: ['warn', 'omen', 'fog'] },
  { id: '10-wave-combo', name: '连击 / 符成', choice: 'A', file: './assets/voice/sfx/r35/10-wave-combo.mp3', keys: ['fu_done', 'fu_start'] },
  { id: '11-page-turn', name: '翻页 / 开卷', choice: 'A', file: './assets/voice/sfx/r35/11-page-turn.mp3', keys: ['page', 'codex_open', 'archive'] },
  { id: '12-error', name: '错误 / 失手', choice: 'A', file: './assets/voice/sfx/r35/12-error.mp3', keys: ['bad', 'flee'] },
  { id: '13-title-enter', name: '山门进入 / 开卷', choice: 'A', file: './assets/voice/sfx/r35/13-title-enter.mp3', keys: ['open'] },
  { id: '14-card-flip', name: '翻牌 / 落卡', choice: 'A', file: './assets/voice/sfx/r35/14-card-flip.mp3', keys: ['card_in'] },
  { id: '15-brush-write', name: '落笔', choice: 'A', file: './assets/voice/sfx/r35/15-brush-write.mp3', keys: ['brush_write'] },
  { id: '16-seal-stamp', name: '盖印 / 回执', choice: 'A', file: './assets/voice/sfx/r35/16-seal-stamp.mp3', keys: ['seal', 'ending_bell'] },
  { id: '17-ledger-settle', name: '收账 / 账本结算', choice: 'A', file: './assets/voice/sfx/r35/17-ledger-settle.mp3', keys: ['ledger_settle', 'thread'] },
  { id: '18-thunder', name: '雷劫落雷', choice: 'A', file: './assets/voice/sfx/r35/18-thunder.mp3', keys: ['thunder', 'trib_thunder'] },
  { id: '19-sword-ring', name: '剑鸣 / 出剑', choice: 'A', file: './assets/voice/sfx/r35/19-sword-ring.mp3', keys: ['sword_ring'] },
  { id: '20-break-fail', name: '破境失败', choice: 'A', file: './assets/voice/sfx/r35/20-break-fail.mp3', keys: ['break_fail'] },
  { id: '21-skill', name: '技能 / 法术', choice: 'A', file: './assets/voice/sfx/r35/21-skill.mp3', keys: ['charm', 'talisman', 'heal'] },
  { id: '22-echo', name: '回响 / 残页浮现', choice: 'A', file: './assets/voice/sfx/r35/22-echo.mp3', keys: ['echo'] },
  { id: '23-annual-action', name: '年度行动', choice: 'A', file: './assets/voice/sfx/r35/23-annual-action.mp3', keys: ['act_seclude', 'act_travel', 'act_visit', 'act_work', 'act_explore', 'act_rest'] },
  { id: '24-lamp', name: '后山观景 / 点灯', choice: 'A', file: './assets/voice/sfx/r35/24-lamp.mp3', keys: ['lamp'] },
];

export const AUDIO_KEY_TO_CLASS = (() => {
  const m = {};
  for (const c of AUDIO_CLASSES) for (const k of c.keys) { if (!m[k]) m[k] = c.id; }
  return m;
})();
export const AUDIO_CLASS_BY_ID = Object.fromEntries(AUDIO_CLASSES.map((c) => [c.id, c]));
export function audioClassFor(kind) {
  if (String(kind || '').startsWith('class:')) return String(kind).slice(6);
  return AUDIO_KEY_TO_CLASS[kind] || '';
}
export function audioFileFor(kind) {
  const id = audioClassFor(kind);
  return id ? AUDIO_CLASS_BY_ID[id]?.file || '' : '';
}
