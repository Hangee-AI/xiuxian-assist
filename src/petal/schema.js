/* 风回原 · 存档与挂账
 * 和剑狱、心渊一个路子：小游戏只写自己两个 key，主游戏在秘境面板领取。
 * 两边不共享存档，也不共享战斗状态。
 *
 * 存档（跨世保留）：最好的一趟、累计花瓣、见过的彩蛋、飞过几趟。
 * 挂账（按周结算）：这一周还能带回多少灵石/药材/悟/符。
 */
import { EGG_IDS } from './eggs.js';
import { REALM_IDS } from '../petal3d/realmData.js';

export const SAVE_KEY = 'lingxu.petal.save.v1';
export const REWARD_KEY = 'lingxu.petal.reward.v1';
export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/* 周上限：解压的地方，不该变成刷灵石的地方。 */
export const WEEKLY_CAP = { lingshi: 24, wu: 4, herb: 6, charm: 2 };
/* 单趟上限：飞得好也不至于一趟把一周的账撑满。 */
export const RUN_CAP = { lingshi: 8, wu: 2, herb: 4, charm: 1 };
/* 初见风物另给一点，且只在第一次遇见时给。 */
export const EGG_REWARD = { lingshi: 3, charm: 1 };

/* 40 像素记一里。90 秒约能飞九百多里，六处风物散在 260 到 900 里之间。 */
export const MILE = 40;

export const RES_KEYS = ['lingshi', 'wu', 'herb', 'charm'];
export const RES_NAME = { lingshi: '灵石', wu: '悟', herb: '药材', charm: '符' };

function zeroRes() {
  return { lingshi: 0, wu: 0, herb: 0, charm: 0 };
}

export function weekIndex(now = Date.now()) {
  return Math.floor(now / WEEK_MS);
}

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    /* 4399 的沙箱里可能不给 localStorage，读不到就当没有 */
    return null;
  }
}

function writeJson(key, v) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* 写不进去也不能打断这一趟 */
  }
}

/* ------------------------------- 本机存档 ------------------------------- */

export function blankSave() {
  return {
    best: 0, bestPetals: 0, totalPetals: 0, eggs: [], news: [], realms: [], runs: 0, lastAt: 0,
    /* 问山一趟：只留最好的一笔和累计，给下一局一个追的对象 */
    trial: { bestTime: 0, bestRank: '', bestSeals: 0, clears: 0, runs: 0 },
  };
}

export function readSave() {
  const raw = readJson(SAVE_KEY);
  if (!raw || typeof raw !== 'object') return blankSave();
  const eggs = Array.isArray(raw.eggs) ? raw.eggs.filter((id) => EGG_IDS.includes(id)) : [];
  const news = Array.isArray(raw.news) ? raw.news.filter((id) => EGG_IDS.includes(id)) : [];
  const realms = Array.isArray(raw.realms) ? raw.realms.filter((id) => REALM_IDS.includes(id)) : [];
  const tr = raw.trial && typeof raw.trial === 'object' ? raw.trial : {};
  const num = (v) => Math.max(0, Number(v) || 0);
  return {
    best: Math.max(0, Math.floor(Number(raw.best) || 0)),
    bestPetals: Math.max(0, Math.floor(Number(raw.bestPetals) || 0)),
    totalPetals: Math.max(0, Math.floor(Number(raw.totalPetals) || 0)),
    eggs: [...new Set(eggs)],
    news: [...new Set(news)],
    realms: [...new Set(realms)],
    runs: Math.max(0, Math.floor(Number(raw.runs) || 0)),
    lastAt: Number(raw.lastAt) || 0,
    trial: {
      bestTime: num(tr.bestTime),
      bestRank: typeof tr.bestRank === 'string' ? tr.bestRank : '',
      bestSeals: Math.min(9, Math.floor(num(tr.bestSeals))),
      clears: Math.floor(num(tr.clears)),
      runs: Math.floor(num(tr.runs)),
    },
  };
}

/** 主游戏取走「这趟新见的风物」，取完清空，免得反复提示。 */
export function takeEggNews() {
  const s = readSave();
  if (!s.news.length) return [];
  const out = [...s.news];
  s.news = [];
  writeSave(s);
  return out;
}

/** 见闻进度，给秘境面板用。 */
export function eggProgress() {
  const s = readSave();
  return { found: s.eggs.length, total: EGG_IDS.length, ids: [...s.eggs] };
}

export function writeSave(s) {
  writeJson(SAVE_KEY, s);
}

/* ------------------------------- 周挂账 ------------------------------- */

export function blankReward(week = weekIndex()) {
  return { week, earned: zeroRes(), pending: zeroRes(), lastRunAt: 0 };
}

function normRes(src) {
  const out = zeroRes();
  if (src && typeof src === 'object') {
    for (const k of RES_KEYS) out[k] = Math.max(0, Math.floor(Number(src[k]) || 0));
  }
  return out;
}

export function readReward() {
  const raw = readJson(REWARD_KEY);
  if (!raw || typeof raw !== 'object') return blankReward();
  const s = {
    week: Number(raw.week) || weekIndex(),
    earned: normRes(raw.earned),
    pending: normRes(raw.pending),
    lastRunAt: Number(raw.lastRunAt) || 0,
  };
  // 跨周只清「本周已取」，没领走的挂账照旧留着
  const nowWeek = weekIndex();
  if (s.week !== nowWeek) {
    s.week = nowWeek;
    s.earned = zeroRes();
  }
  return s;
}

export function writeReward(s) {
  writeJson(REWARD_KEY, s);
}

/** 这一趟按理该给多少（还没被周上限截）。 */
export function runTake({ petals = 0, miles = 0, firstEggs = 0 } = {}) {
  const p = Math.max(0, Math.floor(petals));
  const m = Math.max(0, Math.floor(miles));
  const e = Math.max(0, Math.min(EGG_IDS.length, Math.floor(firstEggs)));
  return {
    lingshi: Math.min(RUN_CAP.lingshi, Math.floor(p / 40) + e * EGG_REWARD.lingshi),
    wu: Math.min(RUN_CAP.wu, Math.floor(m / 300)),
    herb: Math.min(RUN_CAP.herb, Math.floor(p / 90)),
    charm: Math.min(RUN_CAP.charm, e * EGG_REWARD.charm),
  };
}

/** 落风结算：写挂账，返回这一趟实际带出去的东西。 */
export function settleRun(opts = {}) {
  const s = readReward();
  const want = runTake(opts);
  const got = zeroRes();
  let capped = false;
  for (const k of RES_KEYS) {
    const room = Math.max(0, (WEEKLY_CAP[k] || 0) - s.earned[k]);
    got[k] = Math.min(want[k], room);
    if (got[k] < want[k]) capped = true;
    s.earned[k] += got[k];
    s.pending[k] += got[k];
  }
  s.lastRunAt = Date.now();
  writeReward(s);
  return {
    got,
    want,
    capped,
    weekly: { earned: { ...s.earned }, cap: WEEKLY_CAP },
  };
}

/** 主游戏领取：领完清空挂账，本周已取额度不动。 */
export function claimReward() {
  const s = readReward();
  const out = { ...s.pending };
  const total = RES_KEYS.reduce((a, k) => a + out[k], 0);
  if (total <= 0) return null;
  s.pending = zeroRes();
  writeReward(s);
  return out;
}

/** 给秘境面板显示用。 */
export function rewardSummary() {
  const s = readReward();
  return { earned: { ...s.earned }, pending: { ...s.pending }, cap: WEEKLY_CAP };
}
