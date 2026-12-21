/* W7-D6 后山/云游入口前置（纯规则与文案；不碰 DOM、不读写存储、不改路由/存档 key）
 * 复用 scenes.js 现有的一次性引导（lingxu.hour.v1 的 done 表），不新增存档 key：
 *   - 16 岁起，在宗门广场测过灵根后，给 1 次后山引导（可关，可点「去后山」）；
 *   - 18 岁起，在舆图给 1 次云游提示（可关，14 秒自动收起）；
 *   - 「更多」抽屉里的后山秘境 / 御剑云游入口常驻，不做年龄门槛。
 */
export const BACKHILL_GUIDE = Object.freeze({
  key: 'backhill',
  minYear: 16,
  title: '后山',
  cta: '去后山',
  text: '宗门广场往北，后山秘境的门开着：点舆图北边「后山秘境」，或右上「更多 → 后山秘境 · 寻物」。里头能寻信物、采药、点灯，带回的印记会折进这一世。',
});

export const YUJIAN_HINT = Object.freeze({
  key: 'yujian',
  year: 18,
  title: '御剑云游',
  text: '舆图东边「御剑云游」（或右上「更多 → 御剑云游」）能飞三区，共 6 条见闻：每条带回灵石 +2、道行 +1，落地记一行游历账，不折本世年份。',
});

/** 16 岁起、已在宗门广场测过灵根、且还没看过这条引导。 */
export function backhillGuideDue({ year, done, hasSpirit } = {}) {
  return Number(year) >= BACKHILL_GUIDE.minYear && !!hasSpirit && !(done && done[BACKHILL_GUIDE.key]);
}

/** 18 岁起一次云游提示；与旧档兼容：已经看过的 done.yujian 不再重播。 */
export function yujianHintDue({ year, done } = {}) {
  return Number(year) >= YUJIAN_HINT.year && !(done && done[YUJIAN_HINT.key]);
}

/** 读取 done 表里两条引导的已读状态（只读，不写）。 */
export function entryGuideFlags(done) {
  const d = done && typeof done === 'object' ? done : {};
  return {
    backhillSeen: !!d[BACKHILL_GUIDE.key],
    yujianSeen: !!d[YUJIAN_HINT.key],
  };
}
