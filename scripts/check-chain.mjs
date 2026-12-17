/* 因果链自检：埋了记号之后，隔几年真的会找上门来。 */
import * as life from '../src/life.js';

function mk() {
  const s = { spirit: { element: 'water', subElement: 'metal', quality: '中品', grade: 1, traits: [] }, life: null };
  const l = life.ensure(s);
  // 夹具补齐「成年后的三件必答题」：出身 / 立愿 / 择路。
  // 它们是 drawEvent 的 0.0 硬门（goal_pick）与 0.25 硬门（w_pick）；
  // 不填就会永远卡在门口，链卡一张也抽不到——测出来的是夹具坏了，不是链断了。
  l.origin = 'mountain'; l.way = 'sword'; l.wayAt = 18;
  l.run = { key: 'jindan', stage: 0, resolved: false, at: 18 };
  l.fateSkipped = 1;
  return s;
}
const years = (s) => life.ensure(s).year;

// 场景 1：借药给出去，之后 12 年里逐年掷，看链上的卡几时来
{
  const s = mk();
  const l = life.ensure(s);
  l.year = 20;
  l.story.flags.lend_herb = 20;
  const hit = [];
  for (let y = 21; y <= 32; y++) {
    l.year = y;
    l.lastEv = y - 5;
    for (let k = 0; k < 6; k++) {
      const c = life.drawEvent(s, 'map', true);
      if (c && c.chain) { hit.push(`${y} ${c.title}`); if (!l.seen[c.id]) l.seen[c.id] = true; }
    }
  }
  console.log('借药 →', hit.length ? hit.join(' | ') : 'FAIL 没有回声');
}

// 场景 2：拒借之后，应该有"他也学会说不"
{
  const s = mk();
  const l = life.ensure(s);
  l.year = 20;
  l.story.flags.refuse_herb = 20;
  const hit = [];
  for (let y = 21; y <= 34; y++) {
    l.year = y; l.lastEv = y - 5;
    for (let k = 0; k < 8; k++) {
      const c = life.drawEvent(s, 'map', true);
      if (c && c.chain && !hit.some((h) => h.endsWith(c.title))) { hit.push(`${y} ${c.title}`); l.seen[c.id] = true; }
    }
  }
  console.log('拒借 →', hit.length ? hit.join(' | ') : 'FAIL 没有回声');
}

// 场景 3：摸过狗，2 年后应出「它往墙根刨」，8 年后应出「它趴在门口」
{
  const s = mk();
  const l = life.ensure(s);
  l.year = 18;
  l.story.flags.dog_friend = 18;
  const hit = [];
  for (let y = 19; y <= 34; y++) {
    l.year = y; l.lastEv = y - 5;
    for (let k = 0; k < 4; k++) {
      const c = life.drawEvent(s, 'gate', true);
      if (c && c.chain && !hit.some((h) => h.endsWith(c.title))) { hit.push(`${y} ${c.title}`); l.seen[c.id] = true; }
    }
  }
  console.log('摸狗 →', hit.join(' | ') || 'FAIL');
}

// 场景 4：剑冢的猫 → 记方位 → 隔两年挖出锈剑
{
  const s = mk();
  const l = life.ensure(s);
  l.year = 20;
  l.story.flags.cat_led = 20;
  const seq = [];
  for (let y = 21; y <= 30; y++) {
    l.year = y; l.lastEv = y - 5;
    for (let k = 0; k < 4; k++) {
      const c = life.drawEvent(s, 'sword', true);
      if (c && c.chain) {
        seq.push(`${y} ${c.title}`); l.seen[c.id] = true;
        if (c.id === 'c_cat_again') l.story.flags.swordspot = y;
      }
    }
    if (l.story.flags.swordspot && !l.story.flags._logged) {
      // 模拟玩家在「猫又蹲在断碑上」里选了「留意记下位置」
      l.story.flags._logged = 1;
    }
  }
  console.log('猫 →', seq.join(' | ') || 'FAIL');
}

// 场景 5：没有任何记号时，不该冒出任何 chain 卡
{
  const s = mk();
  const l = life.ensure(s);
  let leak = 0;
  for (let y = 16; y <= 30; y++) {
    l.year = y; l.lastEv = y - 5;
    for (let k = 0; k < 4; k++) {
      const c = life.drawEvent(s, 'map', true);
      if (c && c.chain) leak++;
    }
  }
  console.log(leak ? `FAIL 无记号也出了 ${leak} 张链卡` : 'OK 无记号不出链卡');
}

// 场景 6：第三环——借药→只收一株（herb_friend）→ 4 年后他把剑留下 → 6 年后他没回来
{
  const s = mk();
  const l = life.ensure(s);
  l.year = 24;
  l.story.flags.herb_friend = 24;
  life.bond(s, 'shen', 3);
  const hit = [];
  for (let y = 25; y <= 40; y++) {
    l.year = y; l.lastEv = y - 5;
    for (let k = 0; k < 8; k++) {
      const c = life.drawEvent(s, 'map', true);
      if (c && c.chain && !hit.some((h) => h.endsWith(c.title))) {
        hit.push(`${y} ${c.title}`);
        if (c.id === 'c_herb_leave') { l.story.flags.herb_sword = y; }
        if (c.id === 'c_herb_orphan') l.story.flags._orphan = 1;
      }
    }
  }
  console.log('借药·第三环 →', hit.join(' | ') || 'FAIL');
  console.log(hit.some((h) => h.includes('他没有回来')) ? 'OK 第三环到齐' : 'FAIL 第三环没到');
}

// 场景 7：狗埋了 → 2 年后长草
{
  const s = mk();
  const l = life.ensure(s);
  l.year = 26; l.story.flags.dog_buried = 26;
  const hit = [];
  for (let y = 27; y <= 34; y++) {
    l.year = y; l.lastEv = y - 5;
    for (let k = 0; k < 8; k++) {
      const c = life.drawEvent(s, 'gate', true);
      if (c && c.chain && !hit.some((h) => h.endsWith(c.title))) hit.push(`${y} ${c.title}`);
    }
  }
  console.log('埋狗·第三环 →', hit.join(' | ') || 'FAIL');
}

// 场景 8：挖到锈剑 → 2 年后碑背面有字
{
  const s = mk();
  const l = life.ensure(s);
  l.year = 26; l.story.flags.sword_dug = 26;
  const hit = [];
  for (let y = 27; y <= 34; y++) {
    l.year = y; l.lastEv = y - 5;
    for (let k = 0; k < 8; k++) {
      const c = life.drawEvent(s, 'sword', true);
      if (c && c.chain && !hit.some((h) => h.endsWith(c.title))) hit.push(`${y} ${c.title}`);
    }
  }
  console.log('锈剑·第三环 →', hit.join(' | ') || 'FAIL');
}

// 场景 9：未了的事清单
{
  const s = mk();
  const l = life.ensure(s);
  l.year = 34;
  l.story.flags.lend_herb = 27;
  l.story.flags.dog_buried = 30;
  l.story.flags.cat_led = 25;
  const th = life.openThreads(s);
  console.log('未了的事 →', th.map((t) => `${t.title}（等 ${t.years} 年）`).join(' | ') || 'FAIL 空');
  // 看到 c_herb_return 之后，借药那条应该自动消失
  l.seen = l.seen || {};
  l.seen.c_herb_return = 1;
  const th2 = life.openThreads(s);
  console.log(th2.some((t) => t.k === 'lend_herb') ? 'FAIL 已了的事还在' : 'OK 了了就消失');
}

// 场景 10：剑狱回山只许消费一次（lingxu.dungeon.last.v1 双消费断言）
// 同一趟记录连续喂两遍 syncDungeon：第二遍必须无事发生，账页只许多一行、runs 只 +1。
{
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => { mem.set(k, String(v)); },
    removeItem: (k) => { mem.delete(k); },
  };
  const s = mk();
  const l = life.ensure(s);
  l.year = 20;
  l.span = 90;
  const lines0 = l.chronicle.length;
  const at = Math.max(Number(l.bornAt) || 0, Date.now()) + 10;
  mem.set('lingxu.dungeon.last.v1', JSON.stringify({ at, stage: 2, victory: true }));
  const first = life.syncDungeon(s, { cost: true });
  const second = life.syncDungeon(s, { cost: true });
  const added = l.chronicle.length - lines0;
  const swordLines = l.chronicle.filter((c) => /剑狱/.test(c.text)).length;
  const runs = l.dungeon && l.dungeon.runs;
  const echoes = (l.dungeon && l.dungeon.echoes || []).length;
  console.log('回山双消费 →', JSON.stringify({
    first: !!first, second: !!second, runs, added, swordLines, echoes,
  }));
  console.log('回山新行 →', l.chronicle.slice(lines0).map((c) => `${c.kind}|${c.text}`).join(' / '));
  console.log(!second && runs === 1 && swordLines === 1 && echoes === 1
    ? 'OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）'
    : 'FAIL 同一趟被记了两次');
  delete globalThis.localStorage;
}
