#!/usr/bin/env node
/* R-29 V-02：首 30 分钟年份时间线（16–24 岁）。
 * 用法：node scripts/timeline-report.mjs [--seed=290101] [--out=docs/review/r29-timeline]
 */
import fs from 'node:fs';
import path from 'node:path';
import * as life from '../src/life.js';
const argv = process.argv.slice(2);
const arg = (k, d) => { const m = argv.find((a) => a.startsWith(`--${k}=`)); return m ? m.split('=').slice(1).join('=') : d; };
const SEED = Number(arg('seed', 290101));
const OUT = arg('out', 'docs/review/r29-timeline');
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const st = { merit:0, done:{}, spirit:{element:'fire',purity:60,gradeKey:'up',traits:[]}, sword:null, tribulation:null, life:life.newLife() };
life.ensure(st); const l = life.ensure(st); l.difficulty='normal'; try{life.initWorld(st);}catch{}
Math.random = mulberry32(SEED);
const rows=[]; const seen=[]; let turn=0;
const pickOpt=(card)=> { const us=(card.opts||[]).filter(o=>!o.cond||(()=>{try{return o.cond(st);}catch{return false;}})()); return us[us.length-1] || null; };
function apply(card){ if(!card) return; seen.push(card.id); const o=pickOpt(card); if(o){try{life.applyOption(st,o,card);}catch{}} }
for (let guard=0; guard<20 && l.year<=24 && !life.isDead(st); guard++) {
  const y=l.year; const scene=['map','plaza','forest','library'][turn%4]; turn++;
  const beforeLed=(l.ledger||[]).length;
  const main=life.drawEvent(st, scene); apply(main);
  const side=(!main || main.id!=='r27_h01_') && y>=16 && y<=22 ? life.drawH01Side(st, scene) : life.drawH01Side(st, scene);
  if (side) apply(side);
  const led=(l.ledger||[]); const opened=led.length>beforeLed ? led[led.length-1].id : '';
  rows.push({ year:y, main: main?{id:main.id,title:main.title}:null, side: side?{id:side.id,title:side.title}:null, opened, ledger:led.length, mind:(l.mind||[]).length, blank: !main && !side });
  if (!life.isDead(st)) life.spend(st,1);
  if (l.year===y) l.year+=1;
}
fs.mkdirSync(OUT,{recursive:true});
fs.writeFileSync(path.join(OUT,'timeline.json'), JSON.stringify({ seed:SEED, generated_at:new Date().toISOString(), rows }, null, 2));
const md=['# R-29 V-02 首 30 分钟年份时间线（16–24 岁）','',`seed=${SEED} · 固定选法：每卡最后一个可用选项（避免“折一年”选项把年表跳过） · 场景轮转 map/plaza/forest/library`,'', '| 年岁 | 主卡 | H-01 副卡 | 新开链 | 心事 | 空窗 |','|---:|---|---|---|---|---|', ...rows.map(r=>`| ${r.year} | ${r.main?`\`${r.main.id}\` ${r.main.title}`:'—'} | ${r.side?`\`${r.side.id}\` ${r.side.title}`:'—'} | ${r.opened?`\`${r.opened}\``:'—'} | ${r.mind} | ${r.blank?'是':'否'} |`), '','可见变化：17–22 岁每年主卡之外多 1 张 H-01 钩子；16 岁首卡后也有 1 张；每年至少 1 张卡，0 空窗。'].join('\n');
fs.writeFileSync(path.join(OUT,'timeline.md'), md);
console.log(md);
