/* ===== 世界回声 · 没走的那条路 =====
 * ------------------------------------------------------------
 * 账本回声（life.js 里的 ECHOES）记的是「你做过的事」；
 * 这一层记的是「你选过的路」——出身、路线、愿、台上那一夜、认下的人。
 *
 * 一世只在山里回几次声：
 *   1. 过了三十年，世界开始拿你选过的路来问你；
 *   2. 同一个话题只回应一次（echoTopics），不重复念同一段；
 *   3. 每次回声都留一个「另一条路」的口子，那几句话最后会落进
 *      大限页与离山页的「没走的那条路」。
 *
 * 卡在生成时不落账：所有加减和 echoTopics 都写在选项的 res 里。
 * 玩家按 Esc 关掉，这一年就还没发生过，下一次还会遇见。
 */
import {
  ensure,
  log,
  gainMerit,
  addLingshi,
  addSpanYears,
  addIntent,
  addSecBonus,
} from './life.js';
import { ORIGINS } from './data_origin.js';
import { WAYS } from './data_way.js';
import { GOALS } from './data_goals.js';

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

/* 两次世界回声之间至少隔这么多年。和账本回声的十年各走各的计时：
 * 一个回头看旧事，一个回头看选择，撞在同一年会显得山里只有一种声音。 */
export const PATH_ECHO_GAP = 14;

/* ------------------------------ 没走的路 ------------------------------ */

const ORIGIN_ELSE = {
  mountain: '若你从山里来，你会先学会看天，再学会看人。',
  market: '若你从铺子里来，你会把每一笔恩情都记成账，到死都在对。',
  scholar: '若你从书里来，你会先信道理，再信剑。',
  orphan: '若你没有姓，你会比谁都知道，活着本身就是借来的。',
};

const WAY_ELSE = {
  sword: '剑那条路直，也窄；你会把命交给手里那柄剑，最后连名字也交出去。',
  dan: '丹那条路熬人；你会守着一炉火，把寿元一年一年添进去。',
  fu: '符那条路薄；你会把命押在纸上，赌雷落在别处。',
  body: '体那条路疼；你会把骨头拆开又接上，走起路来比别人直，也比别人慢。',
};

const GOAL_ELSE = {
  jindan: '你会多坐几十年，只为看一眼自己能不能活过那道坎。',
  revenge: '你会被一个名字追着走，直到把它放下，或者被它放下。',
  guard: '你会挡在别人前面，也挡在自己前面。',
  find: '你会一直往山下看，连雷落下来都不抬头。',
};

const RESOLVE_NAME = { up: '上去', flee: '不去', swap: '换人', cut: '封井' };
const RESOLVE_ELSE = {
  up: '你会上台。雷会先记住你的名字，碑上也会。',
  flee: '你会说不去，然后活到很老，老到忘了自己为什么没去。',
  swap: '你会把名字换成别人，每年腊月去烧纸，烧完就走。',
  cut: '你会问出那句「地脉能不能不填」，然后把一身道行倒回井里。',
};

/* 同一世里每次算出来的「另一条路」要是同一條：
 * 不能大限页和人物页各说一条，玩家会以为山里有两条没走的路。 */
function altOf(l, keys, chosen, salt) {
  const rest = keys.filter((k) => k !== chosen);
  if (!rest.length) return null;
  const n = Math.abs((Number(l.seed) || 0) + salt * 7 + 13);
  return rest[n % rest.length];
}

/** 没走的那条路：大限页 / 离山页用。只给已经选过的地方，不替没选的人编。 */
export function roadLines(state) {
  const l = ensure(state);
  const out = [];
  const push = (key, text) => {
    if (text) out.push({ key, text });
  };

  if (l.way && WAYS[l.way]) {
    const alt = altOf(l, Object.keys(WAYS), l.way, 1);
    if (alt) push('way', `你没走的那条路是${WAYS[alt].name}。${WAY_ELSE[alt]}`);
  }
  if (l.origin && ORIGINS[l.origin]) {
    const alt = altOf(l, Object.keys(ORIGINS), l.origin, 2);
    if (alt) push('origin', ORIGIN_ELSE[alt]);
  }
  if (l.run && GOALS[l.run.key]) {
    const alt = altOf(l, Object.keys(GOALS), l.run.key, 3);
    if (alt) push('goal', `你没立的那个愿是${GOALS[alt].name}。${GOAL_ELSE[alt]}`);
  }
  const res = l.story && l.story.flags && l.story.flags.resolve;
  if (res && RESOLVE_ELSE[res]) {
    const alt = altOf(l, Object.keys(RESOLVE_ELSE), res, 4);
    if (alt) push('resolve', `台上那一夜，你没说「${RESOLVE_NAME[alt]}」。${RESOLVE_ELSE[alt]}`);
  }

  const others = Array.isArray(l.fateOthers) ? l.fateOthers : [];
  if (!l.fate && l.fateSkipped) {
    push('fate', '你没有把谁放进心里。这一世，你的名字只被山门记着。');
  } else if (others.length) {
    push('fate', `你也没有认下${others[0]}。山里的路那么多，你们只擦过一次肩。`);
  }
  return out;
}

/* ------------------------------ 回 声 卡 ------------------------------ */

const ORIGIN_BODY = {
  mountain:
    '山下捎来一包新米。捎米的人说，今年雨水好，地里的人都在念你。<br>' +
    '你想起自己已经很多年没下过地了。手伸出来看了看，茧还在。',
  market:
    '镇上有人捎来一封信。铺子盘出去了，账房先生走了。<br>' +
    '信末问你：当年那笔账，还算不算。',
  scholar:
    '老宅那块匾被人摘下来卖了。买主不识字，只认木头。<br>' +
    '你听说的时候，正在翻一本没有封面的书。',
  orphan:
    '山门口又捡到一个孩子。执事抱着他，站在你当年站过的位置，问你：这个，算谁家的？',
};

const WAY_BODY = {
  sword:
    '剑冢外头，一个刚入门的弟子抱着一柄比他高的剑。他问你：剑要练到什么时候才算练成？<br>' +
    '你想起自己当年也问过，问的是同一个人。',
  dan: '丹房的炉子坏了一角，没人会修。执事站在门口看了半天，最后把目光落到你身上。',
  fu: '山雨要来，符阵缺最后一道收笔。有人把空符纸推到你面前：门里只剩你还画得完。',
  body: '新来的弟子在广场上站桩，站到腿抖。教习不在。他们看着你，等你开口。',
};

const GOAL_BODY = {
  jindan: '有人在丹房外头问你：结丹到底是什么感觉？<br>你张了张嘴，发现自己说不清。',
  revenge: '你听说那个名字最近出现在山下的镇子上。也有人说不是。<br>你没有立刻下山。',
  guard: '山门今年又少了一个人。执事把名册合上，问你：还守得住吗？',
  find: '有人从山下来，说见过你要找的那个人。说完又改口，说记错了。',
};

const RESOLVE_BODY = {
  up: '又到腊月。你站在台下，看见今年上去的那个人。他回头看了你一眼，像在确认什么。',
  flee: '你活过了那一夜。后来每年腊月，山上都会少一个人。你数着，没说话。',
  swap: '赵阈的名字还在碑上。今年腊月你去烧纸，发现纸灰被人先扫过了。',
  cut: '井口没有再冒白气。有人说是你封的，也有人说本来就没开过。你没有解释。',
};

/* 落账只走这一个口：话题记一次，回声计时往前推。 */
function closeTopic(s, topic) {
  const l = ensure(s);
  if (!l.echoTopics || typeof l.echoTopics !== 'object') l.echoTopics = {};
  l.echoTopics[topic] = l.year;
  l.pathEchoAt = l.year;
}

const gainLine = (lines) => lines.filter(Boolean).join('　·　');
const withGain = (text, lines) => {
  const g = gainLine(lines);
  return g ? `${text}<br><br><span style="opacity:.55;font-size:12.5px;letter-spacing:.06em">${g}</span>` : text;
};

function originCard(state, l) {
  const k = l.origin;
  const alt = altOf(l, Object.keys(ORIGINS), k, 2);
  const altName = alt ? ORIGINS[alt].name : '别处';
  return {
    id: `echo_origin_${k}_${l.year}`,
    topic: 'origin',
    noVoice: true,
    scenes: EVERY,
    scene: 'gate',
    kicker: '世界回声 · 来处',
    title: '来处',
    body: ORIGIN_BODY[k] || '有人从山下上来，问起你进门之前的事。你想了很久。',
    opts: [
      {
        t: '认下这个来处',
        res: (s) => {
          const l2 = ensure(s);
          closeTopic(s, 'origin');
          const gains = [];
          if (k === 'mountain') { addSpanYears(s, 2); gains.push('寿元 +2 年'); }
          else if (k === 'market') { addLingshi(s, 20); gains.push('灵石 +20'); }
          else if (k === 'scholar') { l2.wu += 2; gains.push('悟 +2'); }
          else { gainMerit(s, 6); gains.push('道行 +6'); }
          log(s, 'deed', `第 ${l2.year} 年，你把来处认了下来。`);
          return withGain('你把这个来处认了下来。它没给你什么，只是让你知道自己站在哪儿。', gains);
        },
      },
      {
        t: `想一想要是生在${altName}`,
        res: (s) => {
          const l2 = ensure(s);
          closeTopic(s, 'origin');
          l2.wu += 2;
          log(s, 'omen', '你想过若自己生在别处。');
          return withGain(
            `${alt ? ORIGIN_ELSE[alt] : ''}<br><br>你想完，还是站回了原来的地方。`,
            ['悟 +2']
          );
        },
      },
    ],
  };
}

function wayCard(state, l) {
  const k = l.way;
  const w = WAYS[k];
  const alt = altOf(l, Object.keys(WAYS), k, 1);
  const altName = alt ? WAYS[alt].name : '别的';
  return {
    id: `echo_way_${k}_${l.year}`,
    topic: 'way',
    noVoice: true,
    scenes: EVERY,
    scene: 'plaza',
    kicker: '世界回声 · 这条路',
    title: '这条路',
    body: WAY_BODY[k] || `有人问你，这些年到底在练什么。你想了想，指了指自己的手。`,
    opts: [
      {
        t: '把这条路再走一步',
        res: (s) => {
          const l2 = ensure(s);
          closeTopic(s, 'way');
          const gains = [];
          if (k === 'sword') { addIntent(s, 2); gains.push('剑意 +2'); }
          else if (k === 'dan') { addSecBonus(s, 4); gains.push('下次闭关 +40%'); }
          else if (k === 'fu') { l2.tribBoost = (l2.tribBoost || 0) + 0.02; gains.push('下次渡劫 +2%'); }
          else { addSpanYears(s, 2); gains.push('寿元 +2 年'); }
          log(s, 'deed', `你又把${w.name}这条路往前走了一步。`);
          return withGain(`你没有换方向。${w.line}`, gains);
        },
      },
      {
        t: `看看${altName}那条路`,
        res: (s) => {
          const l2 = ensure(s);
          closeTopic(s, 'way');
          l2.wu += 2;
          log(s, 'omen', `你想过若当年选了${altName}。`);
          return withGain(
            `${alt ? WAY_ELSE[alt] : ''}<br><br>你看了一会儿，还是回头走自己的路。`,
            ['悟 +2']
          );
        },
      },
    ],
  };
}

function goalCard(state, l) {
  const k = l.run.key;
  const g = GOALS[k];
  const alt = altOf(l, Object.keys(GOALS), k, 3);
  const altName = alt ? GOALS[alt].name : '别的';
  return {
    id: `echo_goal_${k}_${l.year}`,
    topic: 'goal',
    noVoice: true,
    scenes: EVERY,
    scene: 'map',
    kicker: '世界回声 · 所求',
    title: '求的东西',
    body: GOAL_BODY[k] || `有人问你这一世在求什么。你说了一个名字，自己听着都觉得陌生。`,
    opts: [
      {
        t: '还要求下去',
        res: (s) => {
          closeTopic(s, 'goal');
          gainMerit(s, 8);
          log(s, 'deed', `你还没有放下那个愿：${g.name}。`);
          return withGain(`你把这个愿又认了一遍。${g.motto}`, ['道行 +8']);
        },
      },
      {
        t: `想想要是求的是${altName}`,
        res: (s) => {
          const l2 = ensure(s);
          closeTopic(s, 'goal');
          l2.wu += 2;
          log(s, 'omen', '你想过若当初求的是别的。');
          return withGain(
            `${alt ? GOAL_ELSE[alt] : ''}<br><br>你想完，还是回到了自己这条路上。`,
            ['悟 +2']
          );
        },
      },
    ],
  };
}

function resolveCard(state, l) {
  const k = l.story.flags.resolve;
  const alt = altOf(l, Object.keys(RESOLVE_ELSE), k, 4);
  const altName = alt ? RESOLVE_NAME[alt] : '别的';
  return {
    id: `echo_resolve_${k}_${l.year}`,
    topic: 'resolve',
    noVoice: true,
    scenes: EVERY,
    scene: 'tribulation',
    kicker: '世界回声 · 那一夜',
    title: '那一夜',
    body: RESOLVE_BODY[k] || '又到腊月。台上没有灯，山下也没有。你站了很久。',
    opts: [
      {
        t: '那一夜我选过了',
        res: (s) => {
          const l2 = ensure(s);
          closeTopic(s, 'resolve');
          gainMerit(s, 10);
          l2.wu += 1;
          log(s, 'deed', '台上那一夜，你又一次认下了自己的选择。');
          return withGain('你没有改口。那一夜已经过去了，你还在山上。', ['道行 +10', '悟 +1']);
        },
      },
      {
        t: `要是当时选的是${altName}`,
        res: (s) => {
          const l2 = ensure(s);
          closeTopic(s, 'resolve');
          l2.wu += 2;
          log(s, 'omen', '你想过若那一夜选了别的。');
          return withGain(
            `${alt ? RESOLVE_ELSE[alt] : ''}<br><br>风从台上过去。你没有再往下想。`,
            ['悟 +2']
          );
        },
      },
    ],
  };
}

function roadCard(state, l) {
  const lines = roadLines(state).slice(0, 2);
  const preview = lines.length
    ? `<br><br><span style="opacity:.6">${lines.map((x) => x.text).join('<br>')}</span>`
    : '';
  return {
    id: `echo_road_${l.year}`,
    topic: 'road',
    noVoice: true,
    scenes: EVERY,
    scene: 'gate',
    kicker: '世界回声 · 没走的那条路',
    title: '没走的那条路',
    body:
      '有一年冬天，你在山门口遇见一个和你差不多年纪的人。<br>' +
      '他从另一条路上来，衣裳和你不一样，走路的样子也不一样。<br><br>' +
      '他说：我好像见过你。在另一个地方，另一辈子。<br>' +
      '你们站着看了彼此一会儿。雾从中间过去。' +
      preview,
    opts: [
      {
        t: '那不是我',
        res: (s) => {
          const l2 = ensure(s);
          closeTopic(s, 'road');
          gainMerit(s, 12);
          log(s, 'deed', '你在山门口见过一个像自己的人。你说：那不是我。');
          return withGain('你说：那不是我。那人点点头，走进雾里。你站在原地，把这一世又认了一遍。', ['道行 +12']);
        },
      },
      {
        t: '我有时候会想',
        res: (s) => {
          const l2 = ensure(s);
          closeTopic(s, 'road');
          l2.wu += 3;
          log(s, 'omen', '你在山门口见过一个像自己的人。你有时候会想，那也许是我。');
          return withGain('你没有追上去。可往后很多年，你偶尔会想起那条从雾里来的路。', ['悟 +3']);
        },
      },
    ],
  };
}

function build(state, topic) {
  const l = ensure(state);
  if (topic === 'origin') return originCard(state, l);
  if (topic === 'way') return wayCard(state, l);
  if (topic === 'goal') return goalCard(state, l);
  if (topic === 'resolve') return resolveCard(state, l);
  if (topic === 'road') return roadCard(state, l);
  return null;
}

/**
 * 世界回声：到了该回头看一眼的年份，挑一个还没回应过的话题。
 * due 为 true 时按 PATH_ECHO_GAP 掐间隔；生成卡不落账，Esc 关掉下一次还会来。
 */
export function worldEchoFor(state, { due = false } = {}) {
  const l = ensure(state);
  const seen = (l.echoTopics && typeof l.echoTopics === 'object') ? l.echoTopics : {};
  const last = Number(l.pathEchoAt) || 0;
  if (l.year < 30) return null;
  if (due && last && l.year < last + PATH_ECHO_GAP) return null;

  // 顺序就是分量：没走的路最先，其次那一夜，然后是路线、愿、来处。
  const order = [];
  if (!seen.road && l.year >= 46 && roadLines(state).length) order.push('road');
  if (!seen.resolve && l.story && l.story.flags && l.story.flags.resolve && l.year >= 50) order.push('resolve');
  if (!seen.way && l.way && WAYS[l.way] && l.year >= 35) order.push('way');
  if (!seen.goal && l.run && GOALS[l.run.key] && l.year >= 40) order.push('goal');
  if (!seen.origin && l.origin && ORIGINS[l.origin] && l.year >= 30) order.push('origin');
  if (!order.length) return null;
  return build(state, order[0]);
}