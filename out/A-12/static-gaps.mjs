/* A-12 · 断点取证（静态 + 引擎，不碰源码）
 * 每条输出都带 file:line 或可复算的数字，报告里直接引用。
 * 运行：node out/A-12/static-gaps.mjs
 * 退出码：0
 */
import { readFileSync } from 'node:fs';
import * as life from '../../src/life.js';
import * as craft from '../../src/craft.js';

const ROOT = new URL('../../', import.meta.url).pathname;
const read = (p) => readFileSync(ROOT + p, 'utf8').split('\n');
const show = (p, a, b, tag) => {
  const L = read(p);
  console.log(`\n## ${tag}  (${p}:${a}-${b})`);
  for (let i = a; i <= b; i++) console.log(`${p}:${i}: ${L[i - 1]}`);
};
const hit = (p, re, tag) => {
  const L = read(p);
  console.log(`\n## ${tag}  (${p})`);
  L.forEach((s, i) => { if (re.test(s)) console.log(`${p}:${i + 1}: ${s.trim().slice(0, 180)}`); });
};

/* 1) 新档首分钟：deepLink 直接吞掉开场与强制引导 */
show('src/scenes.js', 6303, 6308, '开场/强制引导被 deepLink 跳过');
show('src/scenes.js', 6320, 6329, '强制引导只在 !deepLink 分支里');
show('src/scenes.js', 6232, 6236, '沙漏翻年才抽第一张卡');
show('src/scenes.js', 6173, 6173, '一年 = 现实 60 秒');
hit('src/pano.js', /scenes\.html\?scene=map/, '叩门入宗跳转即 deepLink');

/* 2) 出身卡位置 */
show('src/life.js', 4691, 4697, '出身卡只在 drawEvent 里返回');

/* 3) 引导死路：底栏指藏经阁，但师承卡不在藏经阁 */
show('src/life.js', 9589, 9593, '底栏第一步就是「去藏经阁学一门手艺」');
hit('src/data_paths.js', /^\s{4}(id|path|scenes|req|touched|yearMin|any|roots|gradeAtLeast|bond|knows|wuMin):/, '师承卡条件');
show('src/craft.js', 212, 231, '师承卡只在转场时给，且条件全过才给');

/* 4) 文案：三年 vs 五年 */
show('src/life.js', 9592, 9592, '底栏写「三年一次」');
show('src/scenes.js', 3124, 3124, '秘境按钮写「五年」');
show('src/scenes.js', 3517, 3517, '实际扣 5 年');

/* 5) HUD 入口数 */
{
  const H = read('scenes.html');
  const block = (a, b) => H.slice(a - 1, b).join('\n');
  const n1 = (block(2458, 2465).match(/<button/g) || []).length;
  const n2 = (block(2468, 2478).match(/<button/g) || []).length;
  console.log(`\n## HUD 入口数  (scenes.html:2458-2478)\n常驻 ${n1} + 更多 ${n2} = ${n1 + n2} 个按钮；K-04 目标 ≤8 主入口`);
}

/* 6) 内容空槽：E-06/E-07/E-08 尚未写入 */
{
  const mods = await Promise.all([
    import('../../src/data_events_ext4.js'),
    import('../../src/data_events_ext5.js'),
    import('../../src/data_events_ext6.js'),
    import('../../src/data_events_ext7.js'),
  ]);
  console.log('\n## 事件扩展槽位');
  mods.forEach((m, i) => {
    const k = Object.keys(m)[0];
    console.log(`data_events_ext${4 + i}.js: ${k} = ${m[k].length} 张`);
  });
  console.log(`life.EVENTS 合计 ${life.EVENTS.length} 张`);
}

/* 7) 引擎复算：同一份「中品火/下品土」新档，三个地点各能拿到什么师承卡 */
{
  const mk = (element, gradeName) => {
    const st = { merit: 0, done: {}, spirit: { element, purity: 40, gradeKey: 'mid', gradeName, traits: [] } };
    life.newLife(st);
    const l = life.ensure(st);
    l.year = 21;
    l.touched = { library: 1, alchemy: 1, sword: 1, realm: 1 };
    return st;
  };
  console.log('\n## 引擎复算：师承卡在哪个地点出（年 21，三地都去过）');
  for (const [el, g] of [['fire', '中品'], ['earth', '下品'], ['metal', '中品']]) {
    const st = mk(el, g);
    const row = ['library', 'alchemy', 'sword', 'map'].map((sc) => `${sc}=${craft.drawPathCard(st, sc)?.id || '—'}`);
    console.log(`${g}${el}：${row.join(' ')}`);
  }
  const st2 = mk('fire', '中品');
  life.ensure(st2).wu = 2;
  console.log(`中品火 + 悟2：library=${craft.drawPathCard(st2, 'library')?.id || '—'}`);
  console.log(`底栏 nextStep：${life.nextStep(mk('fire', '中品')).label} / ${life.nextStep(mk('fire', '中品')).sub}`);
}

/* 8) 版本口径 */
show('index.html', 104, 104, '标题页版本号');
console.log('\n## 旧截图版本\n docs/assist-input/01-title.png 底部写 v1.0；线上（out/A-12/live-title.png）写 v0.1.0');

process.exit(0);
