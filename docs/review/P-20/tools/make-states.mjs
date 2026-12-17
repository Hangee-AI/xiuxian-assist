#!/usr/bin/env node
/* 生成 P-20 截图用合法演示存档（只调用当前集成版 src/life.js 与 src/codex.js）。
   用法：node docs/review/P-20/tools/make-states.mjs [输出目录，默认 /tmp/lxstates] */
import fs from 'fs';
import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../..');
const life = await import('file://' + path.join(ROOT, 'src/life.js'));
const codex = await import('file://' + path.join(ROOT, 'src/codex.js'));
const OUT = process.argv[2] || '/tmp/lxstates';
fs.mkdirSync(OUT, { recursive: true });
const clone = (x) => JSON.parse(JSON.stringify(x));

const spirit = {
  element: 'fire', elementName: '火', subElement: 'earth', subElementName: '土', purity: 60,
  gradeKey: 'high', gradeName: '上品', gradeHp: 124,
  traits: [{ id: 'qiyun', name: '气运', desc: '渡劫失败不散功（一次）' }],
  roots: { metal: 8, wood: 12, water: 10, fire: 58, earth: 12 },
};

function midState(year = 34) {
  const s = { merit: 40, done: { gate: true, alchemy: true, sword: true, realm: true, fu: true }, spirit: clone(spirit), sword: 'duanshui', tribulation: null, life: life.newLife(), saveVersion: 2 };
  life.ensure(s);
  const l = s.life;
  l.year = year; l.span = 80; l.realm = 1; l.realmAt = 22; l.wu = 12; l.karma = 1;
  l.origin = 'mountain'; l.originAt = 16; l.gender = '女'; l.name = '青岚'; l.way = 'sword'; l.wayAt = 22;
  l.fate = 'fuyuan'; l.fateCard = 'fuyuan'; l.fateOffers = ['fuyuan', 'jiangu', 'yaoren']; l.fatePickedAt = 16; l.fateSeen = { fuyuan: 2, jiangu: 1 };
  l.lingshi = 26;
  l.bag = { herb: 5, blood: 1, hide: 1, bone: 2, pill: 2, charm: 1, tally: 1, jade: 1, sword: 'duanshui' };
  l.items = { p_huiqi: 2, t_zhenhun: 1, p_liaoshang: 1 };
  const metIds = ['chen', 'nvzi', 'qingwu', 'baitang', 'zongzhu'];
  const favors = { chen: 64, nvzi: 48, qingwu: 72, baitang: 58, zongzhu: 36 };
  l.met = {}; l.people = {};
  for (const id of metIds) {
    l.met[id] = 1;
    l.people[id] = { favor: favors[id], gifts: 1, giftYear: year - 3, talkYear: year - 1, joinYear: -1, met: true, lastLine: '' };
  }
  l.chronicle = [
    { year: 16, kind: 'deed', text: '第 16 年，你上了山，在测灵石上按下手印。', npc: null },
    { year: 19, kind: 'bond', text: '陈执事把炉边那碗药推到你面前，说先记着。', npc: 'chen' },
    { year: 22, kind: 'omen', text: '剑冢的风比往年大。你摸到一柄剑的柄，它认得你。', npc: 'nvzi' },
    { year: 26, kind: 'deed', text: '你在后山寻回一件信物，登记在册。', npc: null },
    { year: 29, kind: 'bond', text: '白棠在溪边等你，问你借剑三天。', npc: 'baitang' },
    { year: 32, kind: 'evil', text: '赵阈记下了你在大比上说的那句话。', npc: 'zhao' },
    { year, kind: 'deed', text: '第 ' + year + ' 年，你在丹房守完了这一炉火。', npc: 'chen' },
  ];
  l.mind = [{ id: 'newbie_start', got: 16, due: 24 }];
  l.ledger = []; l.ledgerDone = {}; l.ledgerLost = {};
  life.ledgerAdd(s, { id: 'lg_med_chen', chain: 'med', kind: 'debt', who: 'chen', name: '陈执事', amount: 1, due: year + 4, scene: 'alchemy', note: '欠陈执事一炉丹' });
  life.ledgerAdd(s, { id: 'lg_swordlend_mid', chain: 'swordlend', kind: 'pact', who: 'baitang', name: '白棠', amount: 1, due: year + 6, scene: 'sword', note: '答应把剑借给白棠三天' });
  life.ledgerAdd(s, { id: 'lg_grudge_mid', chain: 'grudge', kind: 'grudge', who: 'zhao', name: '赵阈', amount: 1, due: year + 8, scene: 'plaza', note: '赵阈记着你大比上那一句' });
  life.ledgerAdd(s, { id: 'lg_lend_mid', chain: 'lend', kind: 'favor', who: 'qingwu', name: '青梧', amount: 2, due: year + 10, scene: 'map', note: '青梧替你在山门做了保' });
  l.ledgerDone = { lg_old_done: 1 };
  life.gainMerit(s, Math.max(0, 150 - life.daoOf(s)));
  l.duel = { runs: 3, wins: 2, losses: 1, fled: 0, lastAt: 30, lastFoe: 'sect_mate', seen: { sect_mate: 2, sword_spirit: 1, robber: 1 } };
  l.alchemy = { crafts: 4, byLine: { dan: 3, fu: 1 }, made: { r_liaoshang: 2, r_huiqi: 1, r_fu_pingan: 1 }, failed: { r_huiqi: 1 }, tries: { r_liaoshang: 2, r_huiqi: 2, r_fu_pingan: 1 } };
  l.shijing = { runs: 2, cleared: 1, tokens: 3, lamps: 1, demons: 1, swords: 1, arrays: 1, extras: 1, best: 2, lastAt: 32, run: null, history: [] };
  l.obs = { sj_back_1: 20, sj_abyss_1: 22, sj_grove_1: 25, sj_burn_1: 27 };
  l.chapter = { n: 1, since: 16, done: { '0': 1 }, missed: {}, introSeen: {} };
  l.story = l.story || { seen: {}, flags: {} };
  l.story.flags = Object.assign({}, l.story.flags, { resolve: 'up' });
  return s;
}

function save(name, state) {
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify({ save: state }));
  console.log('wrote', name, 'year', state.life.year, 'dao', life.daoOf(state), 'ledger', state.life.ledger?.length);
}

const mid = midState(34);
save('mid', mid);

const echo = clone(mid); life.ensure(echo);
echo.life.ledger = []; echo.life.ledgerDone = {};
life.ledgerAdd(echo, { id: 'lg_med_due', chain: 'med', kind: 'debt', who: 'chen', name: '陈执事', amount: 1, due: 34, scene: 'map', note: '欠陈执事一炉丹' });
echo.life.ledger[0].opened = 20; echo.life.ledger[0].due = 34;
save('echo', echo);

const trib = clone(mid); life.ensure(trib);
trib.life.year = 40; trib.done = { gate: true, alchemy: true, sword: true, realm: true, fu: true };
life.gainMerit(trib, Math.max(0, 172 - life.daoOf(trib)));
trib.life.story = trib.life.story || { seen: {}, flags: {} };
trib.life.story.seen = trib.life.story.seen || {};
for (const b of life.STORY) if (b.at <= 40) trib.life.story.seen[b.id] = 1;
trib.life.story.lastBeatAt = 40;
trib.life.flags = Object.assign({}, trib.life.flags, { resolve: 'up' });
trib.life.tribulation = null; trib.tribulation = null;
trib.life.ledger.forEach((e) => { e.due = Math.max(e.due, 45); e.shown = -99; });
save('trib', trib);

const ending = clone(mid); life.ensure(ending);
ending.life.year = 80; ending.life.span = 80;
for (const b of life.STORY) if (b.at <= 80) ending.life.story.seen[b.id] = 1;
ending.life.story.lastBeatAt = 80;
ending.life.flags = Object.assign({}, ending.life.flags, { resolve: 'up', tribStarted: 1 });
ending.life.tribulation = { ok: false, rate: 0.52, at: 74 };
ending.tribulation = { ok: false, rate: 0.52 };
ending.life.ledger.forEach((e, i) => { e.due = 50 + i * 4; e.shown = -99; });
save('ending', ending);

const fatefresh = clone(mid); life.ensure(fatefresh);
fatefresh.life.fate = null; fatefresh.life.fateCard = null; fatefresh.life.fatePickedAt = 0; fatefresh.life.fateOffers = []; fatefresh.life.fateSeen = {}; fatefresh.life.fateCardSkipped = false;
save('fatefresh', fatefresh);

const catBuckets = {};
function pick(cat, n) {
  const def = codex.CATS[cat] || codex.GAMEPLAY_CATS[cat]; if (!def) return;
  catBuckets[cat] = Object.fromEntries(def.items.slice(0, n).map((it) => [it.id, 1]));
}
pick('people', 12); pick('close', 6); pick('sworn', 2); pick('beasts', 6); pick('recipes', 8); pick('adv', 3); pick('paths', 2); pick('mounts', 1); pick('endings', 4); pick('minds', 5);
for (const k of Object.keys(codex.GAMEPLAY_CATS)) pick(k, 4);
fs.writeFileSync(path.join(OUT, 'codex.json'), JSON.stringify({ v: 2, cats: catBuckets, seeds: { [String(mid.life.seed || 12345)]: 1 }, finished: {} }));
console.log('codex totals', codex.totals({ v: 2, cats: catBuckets, seeds: {} }));
