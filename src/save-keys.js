/* 灵墟 · 存档键与版本迁移
 * ------------------------------------------------------------------
 * 所有 localStorage 键集中在这里，避免多个页面各写一份字符串。
 * 迁移只补版本号，不擅自改玩法字段；老存档照常进游戏。
 */

export const SAVE_KEY = 'lingxu.save.v1';
export const RELIC_KEY = 'lingxu.relic.v1';
export const SETTINGS_KEY = 'lingxu.settings.v1';
export const SLOTS_KEY = 'lingxu.slots.v1';
export const SESSION_KEY = 'lingxu.session.v1';
export const CODEX_KEY = 'lingxu.codex.v1';
export const ABYSS_SAVE_KEY = 'lingxu.abyss.save.v1';
export const ABYSS_LASTRUN_KEY = 'lingxu.abyss.lastrun.v1';
export const ABYSS_REWARD_KEY = 'lingxu.abyss.reward.v1';
export const REALM_SAVE_KEY = 'lingxu.secret-realm.v2';
export const PETAL_SAVE_KEY = 'lingxu.petal.save.v1';
export const TRAIL_MARKS_KEY = 'lingxu.trial.marks.v1';
export const BACKHILL_NPC_KEY = 'lingxu.backhill.npc.v1';
export const BACKHILL_TRIAL_KEY = 'lingxu.backhill.trial.v1';
export const BACKHILL_DIFF_KEY = 'lingxu.backhill.diff.v1';
export const RAIL_KEY = 'lingxu.rail.closed';
export const REALM_MUTED_KEY = 'lingxu.realm.muted.v1';

export const SAVE_VERSION = 2;
export const CODEX_VERSION = 2;
/* 心渊三张表各自的版本：老档没有 schemaVersion，读取时按 1 迁移。 */
export const ABYSS_META_VERSION = 2;
export const ABYSS_LASTRUN_VERSION = 1;
export const ABYSS_REWARD_VERSION = 1;

/** 老存档补版本号；坏数据返回 null，交给调用方当新档处理。 */
export function migrateSave(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!raw.saveVersion) raw.saveVersion = SAVE_VERSION;
  return raw;
}

/** 图鉴老档补版本与空集；坏数据返回 null，让调用方从空册开始。 */
export function migrateCodex(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!raw.cats || typeof raw.cats !== 'object') raw.cats = {};
  if (!raw.seeds || typeof raw.seeds !== 'object') raw.seeds = {};
  raw.v = CODEX_VERSION;
  return raw;
}

/** 跨页前把磁盘上的那一世再写一遍：只补版本号，不覆盖内存里的新账。
 *  有内存 state 的页面仍应调用自己的 save()。 */
export function flushSaveFromDisk() {
  try {
    const raw = readSave();
    if (raw) localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  } catch { /* 隐私模式忽略 */ }
}

/** 读主档：解析失败或结构不对都返回 null，不让白屏。 */
export function readSave() {
  try {
    return migrateSave(JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'));
  } catch {
    return null;
  }
}
