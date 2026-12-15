/* 灵墟 · 统一小游戏奖励挂账
 * ------------------------------------------------------------
 * 心渊、后山试剑坪、秘境四图把这一趟该带出去的东西写进同一张周账，
 * 外面 2D 仙途在秘境门口统一领取。两边不共享存档，也不共享战斗状态。
 * 旧实现放在 src/abyss/outerReward.js，现已收口到这里；那边只保留兼容再导出。
 */
import { ABYSS_REWARD_KEY, ABYSS_REWARD_VERSION } from '../save-keys.js';

export const REWARD_KEY = ABYSS_REWARD_KEY;
export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
export const WEEKLY_CAP = { lingshi: 30, wu: 6 };
/* 物资另算一套小上限：药是炼丹的米，符是秘境斗法的命，丹是续命的；
 * 兽血、兽皮、兽骨是后山试炼最常见的战利品，领回去都能在百宝阁折成灵石。
 * 一次试炼不能把整周的账撑满。 */
export const ITEM_CAP = { herb: 6, charm: 2, pill: 1, blood: 3, hide: 4, bone: 4 };

function weekIndex(now = Date.now()) {
  return Math.floor(now / WEEK_MS);
}

function zeroItems() {
  return { herb: 0, charm: 0, pill: 0, blood: 0, hide: 0, bone: 0 };
}

/** 后山试炼通用的战利品：按这一趟的击杀数折成能卖的原料。 */
export function lootFromKills({ victory, kills = 0 } = {}) {
  const it = zeroItems();
  if (!victory) {
    if (kills >= 10) it.herb = 1;
    return it;
  }
  if (kills >= 6) it.blood = kills >= 18 ? 2 : 1;
  if (kills >= 10) it.hide = kills >= 20 ? 2 : 1;
  if (kills >= 14) it.bone = kills >= 24 ? 2 : 1;
  return it;
}

function blank(week = weekIndex()) {
  return {
    schemaVersion: ABYSS_REWARD_VERSION,
    week,
    earnedLingshi: 0,
    earnedWu: 0,
    pendingLingshi: 0,
    pendingWu: 0,
    earnedItems: zeroItems(),
    pendingItems: zeroItems(),
    lastRunAt: 0,
  };
}

function normalize(raw) {
  if (!raw || typeof raw !== 'object') return blank();
  const nowWeek = weekIndex();
  const pick = (src) => {
    const out = zeroItems();
    if (src && typeof src === 'object') {
      for (const k of Object.keys(out)) out[k] = Math.max(0, Math.floor(Number(src[k]) || 0));
    }
    return out;
  };
  const s = {
    schemaVersion: ABYSS_REWARD_VERSION,
    week: Number(raw.week) || nowWeek,
    earnedLingshi: Math.max(0, Number(raw.earnedLingshi) || 0),
    earnedWu: Math.max(0, Number(raw.earnedWu) || 0),
    pendingLingshi: Math.max(0, Number(raw.pendingLingshi) || 0),
    pendingWu: Math.max(0, Number(raw.pendingWu) || 0),
    earnedItems: pick(raw.earnedItems),
    pendingItems: pick(raw.pendingItems),
    lastRunAt: Number(raw.lastRunAt) || 0,
  };
  // 跨周只重置“本周已挣”，没领走的挂账继续留着，不吞玩家的东西
  if (s.week !== nowWeek) {
    s.week = nowWeek;
    s.earnedLingshi = 0;
    s.earnedWu = 0;
    s.earnedItems = zeroItems();
  }
  return s;
}

export function readOuterReward() {
  try {
    return normalize(JSON.parse(localStorage.getItem(REWARD_KEY) || 'null'));
  } catch {
    return blank();
  }
}

function write(s) {
  try {
    localStorage.setItem(REWARD_KEY, JSON.stringify({ ...s, schemaVersion: ABYSS_REWARD_VERSION }));
  } catch {
    /* 隐私模式忽略 */
  }
}

/** 结算时挂账。返回这次真正加进去的数量，以及是否被周上限截住。
 *  items 是物资账：{ herb, charm, pill, blood, hide, bone }，
 *  由小游戏按这一趟的作为算好传进来，领出去后可在百宝阁卖灵石。 */
export function queueOuterReward({ victory, diff, kills = 0, items = {} } = {}) {
  const s = readOuterReward();
  const want =
    victory && diff?.outer
      ? { lingshi: diff.outer.lingshi || 0, wu: diff.outer.wu || 0 }
      : kills >= 5
        ? { lingshi: 1, wu: 0 }
        : { lingshi: 0, wu: 0 };

  const roomL = Math.max(0, WEEKLY_CAP.lingshi - s.earnedLingshi);
  const roomW = Math.max(0, WEEKLY_CAP.wu - s.earnedWu);
  const addL = Math.min(want.lingshi, roomL);
  const addW = Math.min(want.wu, roomW);

  const gotItems = zeroItems();
  let itemCapped = false;
  for (const k of Object.keys(gotItems)) {
    const wantN = Math.max(0, Math.floor(Number(items[k]) || 0));
    if (wantN <= 0) continue;
    const room = Math.max(0, (ITEM_CAP[k] || 0) - s.earnedItems[k]);
    gotItems[k] = Math.min(wantN, room);
    if (gotItems[k] < wantN) itemCapped = true;
    s.earnedItems[k] += gotItems[k];
    s.pendingItems[k] += gotItems[k];
  }

  s.earnedLingshi += addL;
  s.earnedWu += addW;
  s.pendingLingshi += addL;
  s.pendingWu += addW;
  s.lastRunAt = Date.now();
  write(s);

  return {
    lingshi: addL,
    wu: addW,
    items: gotItems,
    capped: addL < want.lingshi || addW < want.wu || itemCapped,
    weekly: {
      lingshi: s.earnedLingshi,
      wu: s.earnedWu,
      cap: WEEKLY_CAP,
      items: { ...s.earnedItems },
      itemCap: ITEM_CAP,
    },
  };
}

/** 外面仙途领取。领完清空 pending，保留本周已挣额度。 */
export function claimOuterReward() {
  const s = readOuterReward();
  const out = { lingshi: s.pendingLingshi, wu: s.pendingWu, items: { ...s.pendingItems } };
  const itemTotal = Object.values(out.items).reduce((a, b) => a + b, 0);
  if (out.lingshi <= 0 && out.wu <= 0 && itemTotal <= 0) return null;
  s.pendingLingshi = 0;
  s.pendingWu = 0;
  s.pendingItems = zeroItems();
  write(s);
  return out;
}
