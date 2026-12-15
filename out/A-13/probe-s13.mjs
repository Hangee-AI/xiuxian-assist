/**
 * A-13 · s13_truth 被 namesGone 丢弃的定点复现（只读 src，不改任何源码）
 *
 * 用法：node out/A-13/probe-s13.mjs
 *
 * 背景：S-06 §2 把碑/还/推/回/账/魔六类都挂在 `resolve` 上，而 `resolve`
 * 只有 s13_truth（52 岁）一个来源。本脚本证明：52 岁时赵阈已离场（33 岁
 * `WORLD_BEATS.zhao_leave`），s13 的第三个选项文案里写着「赵阈」，
 * `namesGone()` 把整张卡判成「点名了已离场的人」，于是 nextBeat 直接
 * `seen=1` 跳过 → resolve 永远缺失 → 六类全部落进 nameless。
 */
import * as life from '../../src/life.js';

function mk(year = 52) {
  const st = { merit: 0, done: {}, spirit: null, tribulation: null, life: life.newLife() };
  const l = life.ensure(st);
  l.year = year;
  return { st, l };
}
const line = (s) => console.log(s);

line('== 1. 赵阈在 33 岁离场（WORLD_BEATS，src/life.js:504-539） ==');
{
  const { st, l } = mk(16);
  for (let y = 0; y < 70 && !life.isDead(st); y += 1) life.spend(st, 1);
  line(`  spend 到第 ${l.year} 年；world.zhao_leave=${l.world.zhao_leave || 0}；isGone('zhao')=${life.isGone(l, 'zhao')}`);
}

line('\n== 2. namesGone() 为什么判 s13 有罪 ==');
{
  const { l } = mk(52);
  l.world = { zhao_leave: 1, chen_new: 1, laozu_dead: 1 };
  const s13 = life.STORY.find((b) => b.id === 's13_truth');
  line(`  namesGone(s13_truth)=${life.namesGone(l, s13)}`);
  const hit = (s13.opts || []).filter((o) => String(o.res || '').includes('赵阈')).map((o) => o.t);
  line(`  命中「赵阈」的选项：${hit.join(' / ')}（cond 是 met.zhao，namesGone 不看 cond）`);
}

line('\n== 3. 52 岁调 nextBeat：s13 被跳过并记 seen ==');
{
  const { st, l } = mk(52);
  l.world = { zhao_leave: 1, chen_new: 1, laozu_dead: 1 };
  for (let i = 0; i < 8; i += 1) {
    const b = life.nextBeat(st);
    line(`  第 ${i + 1} 次 nextBeat → ${b ? b.id : 'null'}（year ${l.year}）`);
    if (!b) break;
    l.story.seen[b.id] = 1;
    const o = (b.opts || [])[0];
    if (o && o.fx) o.fx(st);
  }
  line(`  结束后 story.seen.s13_truth = ${l.story.seen.s13_truth || 0}`);
  line(`  story.flags.resolve = ${JSON.stringify(l.story.flags.resolve)}`);
  line(`  endingOf(resolve 缺失, trib ok) = ${life.endingOf({ ...st, tribulation: { ok: true, rate: 0.5 } }, true).key}`);
}

line('\n== 4. 对照：只给 s13 加 goneOk（内存补丁，不动 src） ==');
{
  const { st, l } = mk(52);
  const s13 = life.STORY.find((b) => b.id === 's13_truth');
  s13.goneOk = true;
  l.world = { zhao_leave: 1, chen_new: 1, laozu_dead: 1 };
  l.met.zhao = 1;
  for (let i = 0; i < 8; i += 1) {
    const b = life.nextBeat(st);
    line(`  第 ${i + 1} 次 nextBeat → ${b ? b.id : 'null'}（year ${l.year}）`);
    if (!b) break;
    l.story.seen[b.id] = 1;
    const o = (b.opts || [])[0];
    if (o && o.fx) o.fx(st);
    if (b.id === 's13_truth') break;
  }
  line(`  story.seen.s13_truth = ${l.story.seen.s13_truth || 0}；resolve = ${JSON.stringify(l.story.flags.resolve)}`);
  if (l.story.flags.resolve) {
    st.tribulation = { ok: true, rate: 0.5 };
    line(`  endingOf(up) = ${life.endingOf(st, true).key}`);
  }
  s13.goneOk = false;
}

line('\n== 5. s06_zhao 同样被 namesGone 丢掉：met.zhao 的来路也断了 ==');
{
  const { st, l } = mk(35);
  l.world = { zhao_leave: 1 };
  const s06 = life.STORY.find((b) => b.id === 's06_zhao');
  line(`  namesGone(s06_zhao)=${life.namesGone(l, s06)}（卡片 who='zhao'，正文点名赵阈）`);
  const before = !!l.met.zhao;
  for (let i = 0; i < 6; i += 1) {
    const b = life.nextBeat(st);
    if (!b || b.id === 's06_zhao') { if (b) { l.story.seen[b.id] = 1; const o = (b.opts || [])[0]; if (o && o.fx) o.fx(st); } }
    if (b && b.at > 40) break;
  }
  line(`  35 岁起连抽 6 次主线，是否见到 s06：${!!l.story.seen.s06_zhao}；met.zhao ${before} → ${!!l.met.zhao}`);
}

line('\n== 6. 全场清点：赵阈/陈执事/守台老人离场后，哪些主线节点会被 namesGone 丢掉 ==');
{
  const { l } = mk(80);
  l.world = { zhao_leave: 1, chen_new: 1, laozu_dead: 1 };
  const hits = life.STORY.filter((b) => life.namesGone(l, b)).map((b) => `${b.id}(${b.at})`);
  line(`  ${hits.join('、') || '（无）'}`);
}
