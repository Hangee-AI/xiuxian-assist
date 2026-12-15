/* 风回原的挂账，回到灵墟时入账。
 * 小游戏那边只写自己的一套 key；这里负责把它折成这一世真正拿到手的资源。
 * 新见的风物也在这里记进人生日志，免得只在秘境面板里躺着。
 */
import * as life from './life.js';
import { claimReward, rewardSummary, takeEggNews, eggProgress } from './petal/schema.js';
import { EGG_TITLES } from './petal/eggs.js';

const RES_NAME = { lingshi: '灵石', herb: '药材', charm: '符', wu: '悟' };

/** 领取风回原带回来的东西。返回 { lingshi, herb, charm, wu, bits, news } 或 null。 */
export function claimPetalReward(state) {
  const got = claimReward();
  const news = takeEggNews();
  if (!got && !news.length) return null;

  const l = life.ensure(state);
  if (got) {
    if (got.lingshi > 0) life.addLingshi(state, got.lingshi);
    if (got.herb > 0) life.addItem(state, 'herb', got.herb);
    if (got.charm > 0) life.addItem(state, 'charm', got.charm);
    if (got.wu > 0) l.wu = (l.wu || 0) + got.wu;
  }

  const bits = [];
  for (const k of ['lingshi', 'herb', 'charm', 'wu']) {
    if (got && got[k] > 0) bits.push(`${RES_NAME[k]} +${got[k]}`);
  }
  life.log(state, 'omen', `你在风回原上飞了一趟，带回来：${bits.join('，') || '一身花香'}。`);

  const eggNames = news.map((id) => EGG_TITLES[id]).filter(Boolean);
  if (eggNames.length) {
    life.log(state, 'omen', `风回原见闻：${eggNames.join('、')}。`);
  }

  return { ...(got || { lingshi: 0, herb: 0, charm: 0, wu: 0 }), bits, news: eggNames };
}

export { rewardSummary as petalRewardSummary, eggProgress as petalEggProgress };
