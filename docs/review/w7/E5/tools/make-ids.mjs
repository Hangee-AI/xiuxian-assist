/* 生成 W7-E5 实机截图任务表 ids.json（48 张卡：初遇 12 + 共事 12 + 了结 12 + 名场面 12） */
import fs from 'node:fs';
import * as life from '../../../../../src/life.js';

const ROSTER = [
  ['shen', '沈三', 'e5shen', 'w75_shen'],
  ['qingwu', '青梧', 'e5qingwu', 'w75_qingwu'],
  ['baitang', '白棠', 'e5baitang', 'w75_baitang'],
  ['xiao', '小满', 'e5xiao', 'w75_xiao'],
  ['peiqi', '裴七', 'e5peiqi', 'w75_peiqi'],
  ['zhouyan', '周砚', 'e5zhouyan', 'w75_zhouyan'],
  ['zhao', '赵阈', 'e5zhao', 'w75_zhao'],
  ['jiangyi', '绛衣', 'e5jiangyi', 'w75_jiangyi'],
  ['swordmaid', '守剑婢', 'e5swordmaid', 'w75_swordmaid'],
  ['lib_clerk', '老执事', 'e5libclerk', 'w75_libclerk'],
  ['zongzhu', '宗主', 'e5zongzhu', 'w75_zongzhu'],
  ['herb_keeper', '姜蘅', 'e5jiangheng', 'w75_jiangheng'],
];

const tasks = [];
let seq = 0;
for (const [person, name, chain, nameId] of ROSTER) {
  const opener = life.LEDGER_OPENERS.find((o) => o.id === `lg_${chain}_open`);
  const returns = life.LEDGER_RETURNS[chain] || [];
  const nameCard = life.EVENTS.find((e) => e.id === nameId);
  const baseAge = person === 'zhao' ? 26 : 30;
  tasks.push({ seq: ++seq, slug: `e5${person}-open`, type: 'opener', id: opener.id, title: opener.title, age: baseAge, person, chain });
  returns.forEach((c, i) => tasks.push({
    seq: ++seq, slug: `e5${person}-r${i + 1}`, type: 'return', chain, stage: i, title: c.title, age: baseAge, person,
  }));
  tasks.push({ seq: ++seq, slug: `e5${person}-name`, type: 'name', id: nameCard.id, title: nameCard.title, age: baseAge, person, chain });
}
fs.writeFileSync('docs/review/w7/E5/ids.json', JSON.stringify(tasks, null, 2));
console.log(`ids=${tasks.length}`);
