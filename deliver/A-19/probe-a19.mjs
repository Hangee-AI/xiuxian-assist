/* A-19 可复核探针：只读 src/life.js，不改任何源码。
 * 运行：node deliver/A-19/probe-a19.mjs
 */
import {
  newLife, endingOf, heirEnding, questions, ensure, ledgerMood, spend, isDead, STORY,
} from '../../src/life.js';

const line = (s = '') => console.log(s);
const stateOf = () => ({ life: newLife(), merit: 0, done: {}, spirit: {} });
const trib = (s, ok = true) => {
  s.life.tribulation = { ok };
  return s;
};
const head = (t) => line('\n===== ' + t + ' =====');

/* ---------- 1. 12 类最小构造 ---------- */
head('1. 12 类最小构造（ok=true 除雷）');
const cases = [];
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'up';
  cases.push(['stele 干净 up', s, true]);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'cut';
  cases.push(['return cut', s, true]);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'swap';
  cases.push(['push swap', s, true]);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'flee';
  cases.push(['back flee', s, true]);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'blind';
  cases.push(['nameless blind', s, true]);
}
{
  const s = trib(stateOf());
  cases.push(['nameless 无 resolve', s, true]);
}
{
  const s = trib(stateOf());
  s.life.story.flags.departed = 1;
  cases.push(['out departed', s, true]);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'up';
  s.life.ledger = [{ id: 'a', due: 50 }, { id: 'b', due: 55 }];
  s.life.year = 60;
  cases.push(['bound up + due2', s, true]);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'cut';
  s.life.story.flags.well_guard = 1;
  cases.push(['well + cut', s, true]);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'up';
  s.life.story.flags.lamp_keeper = 1;
  cases.push(['lamp + up', s, true]);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'up';
  s.life.karma = 6;
  s.life.craft = { paths: { dan: { track: 'dark' } } };
  cases.push(['demon up karma6 dark', s, true]);
}
{
  const s = trib(stateOf(), false);
  cases.push(['thunder !ok', s, false]);
}
for (const [label, s, ok] of cases) {
  const e = endingOf(s, ok);
  line(`${label.padEnd(26)} => ${e.key.padEnd(9)} ${e.title}  lines=${e.lines.length}`);
}
{
  const s = stateOf();
  s.life.year = 80;
  s.life.span = 80;
  s.life.story.flags.heir = 1;
  const h = heirEnding(s);
  line(`${'heir 旗标 + 寿终'.padEnd(26)} => ${h ? h.key + ' ' + h.title + ' lines=' + h.lines.length : 'null'}`);
}
{
  const s = stateOf();
  s.life.year = 80;
  s.life.span = 80;
  s.life.disciple = { alive: true };
  const h = heirEnding(s);
  line(`${'heir 徒弟活着 + 寿终'.padEnd(26)} => ${h ? h.key + ' ' + h.title + ' lines=' + h.lines.length : 'null'}`);
}

/* ---------- 2. 顺序冲突 ---------- */
head('2. 顺序冲突（短路先到先得）');
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'up';
  s.life.karma = 6;
  s.life.craft = { paths: { dan: { track: 'dark' } } };
  s.life.ledger = [{ id: 'x', due: 1 }, { id: 'y', due: 2 }];
  s.life.year = 60;
  line(`demon vs bound            => ${endingOf(s, true).key}`);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'cut';
  s.life.story.flags.well_guard = 1;
  s.life.story.flags.lamp_keeper = 1;
  line(`well vs lamp              => ${endingOf(s, true).key}`);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'flee';
  s.life.story.flags.well_guard = 1;
  line(`well vs flee(回)          => ${endingOf(s, true).key}`);
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'up';
  s.life.story.flags.lamp_keeper = 1;
  s.life.ledger = [{ id: 'a', due: 1 }, { id: 'b', due: 2 }];
  s.life.year = 60;
  line(`lamp vs bound             => ${endingOf(s, true).key}`);
}
{
  const s = trib(stateOf());
  s.life.story.flags.departed = 1;
  s.life.story.flags.well_guard = 1;
  s.life.story.flags.lamp_keeper = 1;
  s.life.story.flags.resolve = 'up';
  s.life.karma = 9;
  s.life.craft = { paths: { dan: { track: 'dark' } } };
  line(`out vs 全部旗标           => ${endingOf(s, true).key}`);
}

/* ---------- 3. 定局时刻（同一存档，52 → 69 → 75） ---------- */
head('3. 定局时刻：同一世在 52/69/75 岁的 key');
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'up';
  s.life.year = 52;
  const k52 = endingOf(s, true).key;
  s.life.year = 69;
  s.life.story.flags.well_guard = 1;
  const k69 = endingOf(s, true).key;
  s.life.year = 75;
  s.life.story.flags.lamp_keeper = 1;
  const k75 = endingOf(s, true).key;
  line(`52 岁（无旗标）           => ${k52}`);
  line(`69 岁（s17 守下去）       => ${k69}`);
  line(`75 岁（s18 接灯）         => ${k75}  ← well 压过 lamp`);
  line('代码实际记录点：引雷成功那一瞬（scenes.js:4225）；死亡页不调 endingOf（scenes.js:6489-6499）。');
  line(`=> codex 只可能记到 ${k52}；${k69}/${k75} 无写入点。`);
}

/* ---------- 4. 旧档 ---------- */
head('4. 旧档 / 缺字段');
const legacy = (life) => ({ life, merit: 0, done: {}, spirit: {} });
{
  const s = legacy({ year: 72, span: 80, story: { flags: {} } });
  const e = endingOf(s, true);
  line(`极简旧档（无 resolve）    => ${e.key} / lines=${e.lines.length}`);
}
{
  const s = legacy({ year: 72, span: 80 });
  let out;
  try { out = endingOf(s, true).key; } catch (err) { out = 'CRASH ' + err.message; }
  line(`无 story 字段             => ${out}`);
}
{
  const s = legacy({ year: 72, span: 80, story: { flags: { resolve: 'up' } }, ledger: { bad: 1 }, craft: {} });
  let out;
  try { out = endingOf(s, true).key; } catch (err) { out = 'CRASH ' + err.message; }
  line(`坏 ledger / craft         => ${out}`);
}
{
  const s = legacy({ year: 72, span: 80, story: { flags: { resolve: 'up' } }, ledger: [null, {}], ledgerLost: { old: 1 } });
  const m = ledgerMood(s);
  line(`旧 ledgerLost 数字 1 笔   => mood=${JSON.stringify(m)} / key=${endingOf(s, true).key}`);
}
{
  const s = legacy({ year: 72, span: 80, story: { flags: { resolve: 'up' } }, ledger: [{ id: 'a', due: 60 }, { id: 'b', due: 61 }] });
  line(`旧档 2 笔已到期           => ${endingOf(s, true).key}`);
}
{
  const s = legacy({ year: 72, span: 80, story: { flags: { resolve: 'up' } }, karma: 6, craft: { paths: { dan: { track: 'dark' } } } });
  line(`旧档 karma6 + 邪门 track  => ${endingOf(s, true).key}`);
}
{
  const s = legacy({ year: 80, span: 80, story: { flags: { heir: 1 } } });
  const dead = isDead(s);
  const h = !s.life.tribulation && s.life.year >= s.life.span ? heirEnding(s) : null;
  line(`旧档寿终 + heir 旗标      => dead=${dead} / ${h ? h.key : 'null'}`);
}
{
  const s = legacy({ year: 80, span: 80, story: { flags: {} } });
  const h = !s.life.tribulation && s.life.year >= s.life.span ? heirEnding(s) : null;
  line(`旧档寿终 无徒弟无 heir    => ${h ? h.key : 'null（落回大限页，不在 12 类）'}`);
}
{
  const s = legacy({ year: 80, span: 80, story: { flags: { resolve: 'up' } }, tribulation: { ok: true } });
  line(`旧档寿终 + 渡过劫         => showDeath 不调 endingOf；endingOf 单算=${endingOf(s, true).key}`);
}

/* ---------- 5. 判词条数 / 追加句 ---------- */
head('5. 判词条数（design 4 行，代码 5–8 行）');
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'up';
  s.life.tribulation.retried = true;
  s.life.way = 'sword';
  s.life.story.flags.w_sig_sword = 1;
  s.life.origin = 'mountain';
  s.life.originAt = 16;
  s.life.ledgerDone = { a: 1 };
  const e = endingOf(s, true);
  line(`stele + 重试 + 清账 + 路线/出身 => ${e.lines.length} 行`);
  e.lines.forEach((x, i) => line(`  ${i + 1}. ${x}`));
}
{
  const s = trib(stateOf());
  s.life.story.flags.resolve = 'blind';
  s.life.story.flags.w_sig_sword = 1;
  s.life.way = 'sword';
  s.life.origin = 'mountain';
  s.life.originAt = 16;
  line(`nameless + 路线/出身      => ${endingOf(s, true).lines.length} 行`);
}

/* ---------- 6. 三问 ---------- */
head('6. 三问');
{
  const s = stateOf();
  const q = questions(s);
  line(`空账本 questions 条数     => ${q.length}（${q.map((x) => x.q).join(' / ')}）`);
}
{
  const s = stateOf();
  s.life.year = 79;
  s.life.span = 80;
  s.life.story.flags.heir = 1;
  const q = questions(s);
  const opt = q[2].opts.find((o) => o.t === '修');
  line(`Q3「修」代价              => years=${opt.years}`);
  spend(s, opt.years);
  line(`答完 Q3 后                => year=${s.life.year} span=${s.life.span} dead=${isDead(s)} tribulation=${!!s.life.tribulation}`);
  const h = !s.life.tribulation && s.life.year >= s.life.span ? heirEnding(s) : null;
  line(`showDeath 判定            => ${h ? h.key + '（传）' : '大限页（无 key）'}  ← 还没引雷`);
}
{
  const s = stateOf();
  const card = STORY.find((x) => x.id === 'q2_67_tribprep');
  const before = s.life.tribBoost;
  card.opts[0].fx(s);
  line(`q2_67「答真话」           => tribBoost ${before} → ${s.life.tribBoost}（不走三问，也不加加成）`);
}

/* ---------- 7. 提前登台：T2 先定局，s13 还没发生 ---------- */
head('7. 提前登台（45 岁）→ 52 岁才走 s13');
{
  const s = trib(stateOf());
  s.life.year = 45;
  const k45 = endingOf(s, true).key;      // scenes.js:4225 会在这里 codex.record
  s.life.year = 52;
  s.life.story.flags.resolve = 'up';      // life.js:6602 s13 之后才写入
  const k52 = endingOf(s, true).key;      // 只在 relicOf 里会被再次调用
  line(`45 岁（未走 s13）        => ${k45}  ← codex 记这个`);
  line(`52 岁（s13 选上去）      => ${k52}  ← 死亡时 relicOf 记这个`);
  line('结论：同一世 codex=无名、遗泽=碑、结局页=无名，三处不一致。');
}
