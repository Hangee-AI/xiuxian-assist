/* W7-D2 · 云游斗法点（三区各 1 个）
 * 纯状态机，无 DOM 依赖：三剑（3 次命中）在固定 3 拍内完成；
 * 每拍「凝势 2000ms → 破绽 1200ms」；三拍共 9600ms（含起手/收势在 8–12 秒口径内）。
 * 只有破绽窗口内按 空格 / 左键 才算命中；三剑全中为胜，否则可原地再战。
 * 成功：+1 条斗法见闻 + 灵石（首次）；失败不扣任何东西，可重试。
 * 本模块不改主游戏，不改移动/技能主循环。
 */

export const DUEL_ROUNDS = 3;
export const DUEL_PREP_MS = 2000;
export const DUEL_WINDOW_MS = 1200;
export const DUEL_ROUND_MS = DUEL_PREP_MS + DUEL_WINDOW_MS;
export const DUEL_TOTAL_MS = DUEL_ROUNDS * DUEL_ROUND_MS; // 9600ms，落在 8–12 秒
export const DUEL_MIN_MS = 8000;
export const DUEL_MAX_MS = 12000;
/* 演出遮挡上限：斗法面板面积 / 视口面积（CSS 以 max-height + max-width 兜底，实测见报告） */
export const DUEL_OCCLUSION_CAP = 0.30;

/* 三区各 1 个斗法点：坐标与 world.js 的地形/地标对齐，不挡见闻光点与落点。 */
export const YUJIAN_DUELS = [
  {
    id: 'gate_duel',
    zone: 'gate',
    name: '山门试剑',
    foe: '守山石傀',
    insightId: 'duel_gate',
    insightLabel: '山门试剑',
    insightText: '石傀收臂退开，山门风定。石阶云海让出一线，像在替你记下这一剑。',
    lingshi: 8,
    color: '#ffb878',
    spot: { x: 8.4, z: 47.5, y: 3.0 },
    lines: {
      prep: '石傀举臂，剑脊上浮起一线金光。',
      hit: '石屑迸开，石傀退了半步。',
      miss: '石傀一臂扫空，风声擦着耳侧过去。',
    },
  },
  {
    id: 'sword_duel',
    zone: 'sword',
    name: '剑冢引剑',
    foe: '残阵剑影',
    insightId: 'duel_sword',
    insightLabel: '剑冢引剑',
    insightText: '残阵归位，万剑低鸣。冢心那柄折剑，仿佛也替你应了一声。',
    lingshi: 10,
    color: '#bcdff0',
    spot: { x: 21.5, z: -11.5, y: 3.2 },
    lines: {
      prep: '残阵剑影聚形，九柄插剑同时轻颤。',
      hit: '剑影散了一缕，残阵重新排开。',
      miss: '剑影贴着肩头掠过，带起一串火星。',
    },
  },
  {
    id: 'backhill_duel',
    zone: 'backhill',
    name: '三界问剑',
    foe: '心渊剑影',
    insightId: 'duel_backhill',
    insightLabel: '三界问剑',
    insightText: '三界门里风停了半息。心渊剑影收势，潭灯照见你的剑锋。',
    lingshi: 12,
    color: '#c7efe6',
    spot: { x: 10.4, z: -33.2, y: 3.0 },
    lines: {
      prep: '心渊剑影自潭雾里立起，三道门风一齐收声。',
      hit: '剑影晃了一晃，潭面灯影碎开又合。',
      miss: '剑影从三界门缝里穿回，冷气贴上手腕。',
    },
  },
];

export function yujianDuelDef(id) {
  return YUJIAN_DUELS.find((d) => d.id === id || d.zone === id || d.insightId === id) || null;
}

/* 创建一次斗法：round 0..2；phase prep → window → 下一拍 → result。 */
export function createDuelState(def, opts = {}) {
  if (!def) return null;
  return {
    id: def.id,
    def,
    phase: 'prep',
    round: 0,
    hits: 0,
    misses: 0,
    whiffs: 0,
    roundT: 0,
    elapsedMs: 0,
    hitRounds: [false, false, false],
    roundResults: ['', '', ''],
    outcome: null,
    done: false,
    attempts: Math.max(1, Math.round(Number(opts.attempts) || 1)),
    reduceMotion: !!opts.reduceMotion,
    lowQ: !!opts.lowQ,
    hitFlash: 0,
    event: 'start',
  };
}

/* 按下 空格 / 左键：只在当前拍破绽窗口内且未命中过时算一剑。 */
export function duelTap(st) {
  if (!st || st.done || st.phase === 'result') return { ok: false, reason: 'ended', hits: st ? st.hits : 0 };
  if (st.phase === 'window' && !st.hitRounds[st.round]) {
    st.hitRounds[st.round] = true;
    st.roundResults[st.round] = 'hit';
    st.hits += 1;
    st.hitFlash = 1;
    st.event = 'hit';
    return { ok: true, reason: 'hit', round: st.round, hits: st.hits, outcome: null };
  }
  st.whiffs += 1;
  st.event = 'whiff';
  return {
    ok: false,
    reason: st.phase === 'window' ? 'repeat' : 'early',
    round: st.round,
    hits: st.hits,
  };
}

/* 推进 dtMs；返回同一 state，便于链式/测试。 */
export function duelStep(st, dtMs) {
  if (!st || st.done) return st;
  let remain = Math.max(0, Number(dtMs) || 0);
  const flashDt = remain;
  while (remain > 0 && !st.done) {
    const phaseMs = st.phase === 'prep' ? DUEL_PREP_MS : DUEL_WINDOW_MS;
    const need = phaseMs - st.roundT;
    if (remain < need) {
      st.roundT += remain;
      st.elapsedMs += remain;
      remain = 0;
      break;
    }
    st.roundT = 0;
    st.elapsedMs += need;
    remain -= need;
    if (st.phase === 'prep') {
      st.phase = 'window';
      st.event = 'window';
    } else {
      if (!st.hitRounds[st.round]) {
        st.misses += 1;
        st.roundResults[st.round] = 'miss';
      }
      st.round += 1;
      if (st.round >= DUEL_ROUNDS) {
        st.round = DUEL_ROUNDS;
        st.phase = 'result';
        st.outcome = st.hits >= DUEL_ROUNDS ? 'win' : 'lose';
        st.done = true;
        st.event = 'finish';
      } else {
        st.phase = 'prep';
        st.event = 'next';
      }
    }
  }
  st.hitFlash = Math.max(0, st.hitFlash - flashDt / 220);
  return st;
}

export function duelRetry(st) {
  if (!st || !st.def) return null;
  return createDuelState(st.def, {
    reduceMotion: st.reduceMotion,
    lowQ: st.lowQ,
    attempts: (st.attempts || 1) + 1,
  });
}

/* 给 UI / 调试口用的只读摘要。 */
export function duelRoundInfo(st) {
  if (!st) return null;
  const phase = st.phase;
  const round = phase === 'result' ? DUEL_ROUNDS : Math.min(DUEL_ROUNDS, st.round + 1);
  const progress = phase === 'prep'
    ? Math.min(1, st.roundT / DUEL_PREP_MS)
    : phase === 'window'
      ? Math.min(1, st.roundT / DUEL_WINDOW_MS)
      : 1;
  return {
    phase,
    round,
    total: DUEL_ROUNDS,
    inWindow: phase === 'window',
    progress,
    hits: st.hits,
    misses: st.misses,
    whiffs: st.whiffs,
    outcome: st.outcome,
    attempts: st.attempts,
    done: st.done,
    elapsedMs: Math.round(st.elapsedMs),
    reduced: !!(st.reduceMotion || st.lowQ),
    hitFlash: st.hitFlash,
  };
}
