import * as life from '../src/life.js';

function mkState(element = 'water') {
  const s = {
    spirit: { element, subElement: 'metal', quality: '中品', grade: 1, traits: [] },
    life: null,
  };
  life.ensure(s);
  return s;
}

// 1) 头 8 年（16-24 岁）逐年在"广场/山门"掷，看会不会跳出拜师类卡
const s = mkState();
const titles = [];
for (let i = 0; i < 10; i++) {
  const c = life.drawEvent(s, 'plaza', true);
  const l = life.ensure(s);
  titles.push(`${l.year} ${c ? c.title : '(无)'}`);
  l.year += 1;
  l.lastEv = l.year - 5; // 保证每年都掷
}
console.log(titles.join('\n'));

const l = life.ensure(s);
const bad = ['断在最后一笔', '你踩坏了一条线'].filter((t) => titles.some((x) => x.includes(t)));
console.log(bad.length ? 'FAIL 早期出现了拜师卡: ' + bad.join(',') : 'OK 早期没有拜师卡');

// 2) 到过藏经阁 + 满 20 岁后，符卡应该能出
const s2 = mkState();
const l2 = life.ensure(s2);
l2.year = 21;
life.touch(s2, 'library');
const c2 = life.drawEvent(s2, 'library', true);
console.log('21 岁·到过藏经阁 →', c2 ? c2.title : '(无)');

// 3) 机缘卡（拜师）该被"到过 + 满 20 岁"卡住
import * as craft from '../src/craft.js';
function pathCase(year, touched) {
  const st = mkState('water');
  const l = life.ensure(st);
  l.year = year;
  if (touched) life.touch(st, touched);
  const c = craft.drawPathCard(st, touched || 'library');
  return c ? c.title : '(无)';
}
console.log('19 岁·到过藏经阁 →', pathCase(19, 'library'));
console.log('21 岁·没去过 →', pathCase(21, null));
console.log('21 岁·到过藏经阁 →', pathCase(21, 'library'));
