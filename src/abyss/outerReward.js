/* 兼容层：实现已迁到 src/reward/index.js。
 * 保留这个模块只是给还没改过来的旧引用兜底，不再承载逻辑。
 */
export {
  REWARD_KEY,
  WEEK_MS,
  WEEKLY_CAP,
  ITEM_CAP,
  lootFromKills,
  readOuterReward,
  queueOuterReward,
  claimOuterReward,
} from '../reward/index.js';
