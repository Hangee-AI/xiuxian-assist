/* ===== 命里人 =====
 * ------------------------------------------------------------
 * 亲疏是一把尺子，命里人是一条路。
 *
 * 一世只认一个人：先择，再走四幕——相识、共难、分岔、收束。
 * 每一幕都要你拿东西出来换：年头、灵石、寿元，或者干脆站到一边。
 * 最后那个人是留下、下山、反目，还是先你一步走，都由前面三幕攒出来。
 *
 * 它不改现有数值公式，只做三件事：
 *   1. 把「人」从好感条里拎出来，变成一条有始有终的线；
 *   2. 让这条线在合适的时候自己找上来，不看骰子；
 *   3. 到收束时给一句判语——大限页和离山页都要看得见。
 */
import {
  ensure,
  initWorld,
  addFavor,
  favorTier,
  addLingshi,
  addSpanYears,
  addIntent,
  gainMerit,
  spend,
  yearsLeft,
  log,
} from './life.js';

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

const P = (f) => (f && f.gender === '女' ? '她' : '他');
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

function karma(s, n) {
  const l = ensure(s);
  l.karma = Math.max(0, Math.min(9, (l.karma || 0) + n));
}

const addPath = (ft, k) => {
  if (ft && !ft.path.includes(k)) ft.path.push(k);
};
const hasPath = (ft, k) => !!(ft && ft.path.includes(k));

/* 每一幕结束后，下一幕什么时候来。不是死板的岁数：
 * 你这一世走得快，它就来得早；你耽搁了，它也往后挪。 */
function step(s, nextAt) {
  const l = ensure(s);
  const ft = l.fate;
  if (!ft) return;
  ft.act = Math.min(4, (ft.act || 0) + 1);
  ft.lastAt = l.year;
  ft.nextAt = nextAt;
  if (ft.act === 3) ft.act3At = l.year;
}

const PLACES = ['山道', '广场西边的石阶', '丹房后墙', '藏经阁外的廊下', '溪边', '山门'];
function placeFor(f, k = 0) {
  let h = 0;
  for (const ch of String((f && f.id) || '') + k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PLACES[h % PLACES.length];
}
function sceneFor(sceneId) {
  return EVERY.includes(sceneId) ? sceneId : 'map';
}

/* 每人留下的一样东西。不是奖励，是往后翻人物卡时能看见的证物。 */
const KEEPSAKE = {
  oldfriend: { name: '一枚旧钱', desc: '边缘磨得发亮。他说是小时候带在身上的，后来忘了为什么一直留着。' },
  kindred: { name: '半卷剑谱', desc: '后半卷被撕掉了。他说剩下的够你走很远。' },
  admirer: { name: '一方手帕', desc: '洗得发白，边角绣着一个看不清的字。' },
  mortal: { name: '一只粗陶碗', desc: '碗口有个豁。他说用惯了，换新的反而不顺手。' },
  child: { name: '一包晒干的草', desc: '分不清是哪几种。他蹲在药圃边上一样一样挑的。' },
  keeper: { name: '一把旧钥匙', desc: '柄上缠着布。他说门早就不在了，留着也就是个念想。' },
  seller: { name: '一张空符', desc: '什么都没画。他说这张最贵，因为还没想好写什么。' },
  swordmad: { name: '一截断剑', desc: '断口很平。他说剑断了不算完，人还在就行。' },
  rival: { name: '一枚护心镜', desc: '正面有一道深痕，没修。他说修好了就不像自己了。' },
  climber: { name: '一枚旧玉', desc: '不值钱，握久了是温的。' },
  benefactor: { name: '一张旧借条', desc: '字迹褪了，落款那一行空着。' },
  beggar: { name: '一个空药瓶', desc: '塞子还在。他说瓶子比丹留得久。' },
  seizer: { name: '一块冷玉', desc: '放到天亮也不暖。他不知道这东西原本是谁的。' },
  halftruth: { name: '半张地图', desc: '另一半被他带走了。他说知道太多不好。' },
};
function keepsakeOf(f) {
  return KEEPSAKE[(f && f.arch) || ''] || { name: '一件旧物', desc: '认不出是什么，也记不得为什么一直留着。' };
}
function addKeepsake(s, f, end) {
  const l = ensure(s);
  const k = keepsakeOf(f);
  const tail = end === 'died' ? '他走的时候，这东西还在你手里。'
    : end === 'debt' ? '他没来得及还的那份人情，压在这件旧物下面。'
      : '他后来一直带在身上的东西，最后放在了你这儿。';
  l.keepsakes[`fate_${f.id}`] = {
    name: k.name,
    desc: `${k.desc}${tail}`,
    year: l.year,
    from: f.name,
  };
  return k.name;
}

/* ------------------------------ 选 人 ------------------------------ */
function candidates(state) {
  const l = ensure(state);
  const w = initWorld(state);
  const fav = (f) => (l.people[f.id] && l.people[f.id].favor) || 0;
  const seen = (f) => !!(l.met[f.id] || fav(f) > 0 || (f.bond || 0) > 0);
  // 命里人只能从「这一世真正打过交道的人」里选：没见过、没说过话的不配上这张卡。
  const alive = (w.folk || []).filter((f) => f.state === '在山里' && seen(f));
  alive.sort((a, b) => fav(b) - fav(a) || (b.bond || 0) - (a.bond || 0));
  return alive.slice(0, 3);
}

export function startFate(state, id, hint) {
  const l = ensure(state);
  if (l.fate) return '这一世已经认下了一个人。';
  const w = initWorld(state);
  const f = (w.folk || []).find((x) => x.id === id) || hint;
  if (!f) return '这个人已经不在山里了。';
  l.fate = {
    id: f.id, act: 0, path: [], at: l.year, nextAt: l.year + 5,
    act3At: 0, resolved: null, ending: '', deathYear: 0, lastAt: l.year,
  };
  addFavor(state, f.id, 4);
  log(state, 'bond', `第 ${l.year} 年，你把${f.name}记在了心里。${f.tell}`, f.id);
  return `你记住了${f.name}。${f.tell}<br><br>从这一年起，${P(f)}的事，你会多听一句。`;
}

export function fatePick(state) {
  const l = ensure(state);
  if (l.fate || l.fateSkipped) return null;
  // 和立愿同一个收口：四十岁以后的老存档不追认，免得刚认下一个人就走到头了。
  if (l.year < 22 || l.year > 40) return null;
  const list = candidates(state);
  if (!list.length) return null;
  const favOf = (f) => (l.people[f.id] && l.people[f.id].favor) || 0;
  const relChip = (f) => {
    const v = favOf(f);
    return v > 0 ? `${favorTier(v).name} · 亲疏 ${Math.round(v)}` : '见过面';
  };
  const knownLine = list.length === 1
    ? `这些年，真正和你有过往来的，只有${list[0].name}。`
    : `这些年，真正和你有过往来的，是${list.map((f) => f.name).join('、')}。`;
  return {
    id: 'fate_pick',
    sig: true,
    noVoice: true,
    scenes: EVERY,
    scene: 'map',
    kicker: '命里人 · 立命',
    title: '这一世，谁与你有关',
    body:
      `${knownLine}<br><br>` +
      '但总有一个，会在你往后的几十年里反复出现——不是巧合，是你自己一步一步走过去的。<br><br>' +
      '你这一世，愿意把谁记在心里？<br><br>廊下的灯芯爆了一下，执事翻页的手停在半空，风从窗缝进来，把纸角吹起又落下，等你开口。窗外山风把檐下的铜铃吹得轻响，窗纸又响了一声。',
    opts: [
      ...list.map((f) => ({
        t: `${f.name} · ${f.archName}<i class="ev-chip">${relChip(f)}</i>`,
        res: (s) => {
          const out = startFate(s, f.id, f);
          // 没被认下的那几个人，留给大限页那句「没走的那条路」。一世最多记两个。
          ensure(s).fateOthers = list.filter((x) => x.id !== f.id).map((x) => x.name).slice(0, 2);
          return out;
        },
      })),
      {
        t: '这一世先顾自己',
        res: (s) => {
          const l2 = ensure(s);
          l2.fateSkipped = l2.year;
          l2.fateOthers = list.map((x) => x.name).slice(0, 2);
          log(s, 'deed', '你没有把谁放进心里。这一世，你只走自己的路。');
          return '你没有往谁那边多看。<br><br>山里的路很长，一个人也走得完。';
        },
      },
    ],
  };
}

/* ------------------------------ 查 人 ------------------------------ */
export function fatePerson(state) {
  const l = ensure(state);
  if (!l.fate || !l.fate.id) return null;
  const w = initWorld(state);
  const f = (w.folk || []).find((x) => x.id === l.fate.id);
  if (!f) return null;
  return { f, ft: l.fate };
}

export const fateFor = (state, id) => !!(ensure(state).fate && ensure(state).fate.id === id);

const ACT_NAMES = ['相识', '共难', '岔口', '末了'];
function actName(ft) {
  if (!ft) return '';
  if (ft.resolved) return '已了';
  return ACT_NAMES[Math.min(3, ft.act || 0)];
}
function actLine(ft, f) {
  if (!ft) return '';
  if (ft.resolved) return '';
  if (!ft.act) return '还没走近。';
  if (ft.act === 1) return `你们一起走过一段。${P(f)}后来常来找你。`;
  if (ft.act === 2) {
    if (hasPath(ft, 'help')) return `你替${P(f)}挡过一件事。${P(f)}没提，但记着。`;
    if (hasPath(ft, 'watch')) return `那件事你没伸手。${P(f)}也没问。`;
    return `那件事你们各出了一半力。`;
  }
  if (ft.act === 3) return hasPath(ft, 'send') ? `${P(f)}下山了。` : `${P(f)}还没走。`;
  return '';
}

export function fateInfo(state) {
  const tf = fatePerson(state);
  if (!tf) return null;
  const { f, ft } = tf;
  const l = ensure(state);
  const dead = f.state === '不在了';
  const status = ft.resolved ? 'done' : dead ? 'gone' : 'active';
  const ending = ft.resolved ? ft.ending : '';
  return {
    id: f.id,
    name: f.name,
    art: f.file || '',
    arch: f.arch,
    archName: f.archName || '',
    act: ft.act || 0,
    actName: actName(ft),
    status,
    ending,
    endingName: ending && ENDINGS[ending] ? ENDINGS[ending].name : '',
    left: status === 'active' ? Math.max(0, (ft.nextAt || 0) - l.year) : 0,
    pct: ft.resolved ? 1 : Math.min(0.75, ((ft.act || 0) + 1) / 4),
    line: status === 'done'
      ? (ENDINGS[ending] ? ENDINGS[ending].verdict(f) : '这一页翻过去了。')
      : status === 'gone'
        ? `${P(f)}先走了。`
        : actLine(ft, f),
  };
}

/* ------------------------------ 结 局 ------------------------------ */
export const ENDINGS = {
  together: {
    name: '同行',
    title: () => '后来很多年',
    body: (f, l) =>
      `后来很多年，${f.name}都在山上。<br><br>` +
      `你闭关出来，${P(f)}在门口坐着；你从外面回来，${P(f)}先看见你。你们不常说话。可山道上那盏灯，总有人替你留着。<br><br>` +
      `有一年冬天，${P(f)}说：「我这一辈子，没走成。也不后悔。」` +
      (l.daoLv === f.id ? '<br><br>你们后来结了契。那纸契书，谁也没当回事，可谁也没撕。' : ''),
    verdict: (f) => `后来很多年，${P(f)}都在山上。你出门，${P(f)}总先看见你。`,
    log: (f) => `后来很多年，${f.name}都和你走在一处。`,
    favor: 8, merit: 6, guard: 1, keep: true,
    bits: ['护身 +1', '道行 +6', '亲疏 +8'],
    close: (f) => `${P(f)}把你的手按了一下，没说话。<br><br>山风从门口过来，把灯吹得晃了晃，没灭。`,
  },
  debt: {
    name: '欠着',
    title: () => '欠着的那一份',
    body: (f) =>
      `${f.name}还是下山了。临走前，${P(f)}把这些年攒下的东西分了一半，放在你门口，没留字。<br><br>` +
      `你后来听说${P(f)}在山下过得还行。你想过把那份人情还回去，可路太远，事太多。再后来，就只是偶尔想起来。`,
    verdict: (f) => `你帮过的那一份，${P(f)}记着，到死没还。`,
    log: (f) => `${f.name}下山了。你帮过${P(f)}的那一份，到死也没还。`,
    favor: 4, wu: 1, keep: true,
    bits: ['悟 +1', '亲疏 +4'],
    close: (f) => `你把${P(f)}留下的东西收好。<br><br>有一年你路过山门，下意识往那边看了一眼。没有人。`,
  },
  apart: {
    name: '各走各的',
    title: () => '各走各的',
    body: (f) =>
      `你们没有吵，也没有正式告别。<br><br>` +
      `${f.name}还是按${P(f)}自己的方式过完了那些年。你在山上，${P(f)}在山下，偶尔有人捎来一句话，说${P(f)}问起你。你应一声，也就过去了。<br><br>` +
      `有一年你下山，路过${P(f)}从前说过的那个镇子。你在路口站了一会儿，没进去。`,
    verdict: (f) => `你们后来各走各的。山门口碰见，点个头就过去了。`,
    log: (f) => `你和${f.name}后来各走各的。没有谁对不起谁。`,
    wu: 1,
    bits: ['悟 +1'],
    close: (f) => `你点点头，把这件事放下了。<br><br>${P(f)}的名字，后来你很少再念。`,
  },
  estranged: {
    name: '反目',
    title: () => '没有再说话',
    body: (f) =>
      `从那年以后，${f.name}再没来找过你。<br><br>` +
      `山道上遇见，${P(f)}会先让开半步，点一下头，然后走过去。你起初想解释，后来觉得没什么可解释的。<br><br>` +
      `有一年，你听说${P(f)}在背后替你说过一句话。你没有去问。`,
    verdict: (f) => `山道上遇见，${P(f)}先让半步，点一下头，走过去。`,
    log: (f) => `你和${f.name}最后没有再说话。`,
    favor: -10, karma: 1, intent: 2,
    bits: ['剑意 +2', '业 +1', '亲疏 −10'],
    close: (f) => `你转过身。<br><br>背后没有脚步声。这一次，${P(f)}也没有等。`,
  },
  died: {
    name: '死别',
    title: (f) => `${f.name}没等到`,
    body: (f, l, ft) =>
      `${f.name}走在你前头。<br><br>` +
      `${P(f)}没留下什么话。你收拾${P(f)}的东西时，才发现有几样是替你留的，都旧了。<br><br>` +
      `你后来路过${placeFor(f, 9)}，会慢一步。那里本该还有一个人。` +
      (!ft || !ft.act ? `<br><br>你们还没来得及走近。你只记得${P(f)}说过的那句话：「${f.tell}」` : ''),
    verdict: (f) => `${P(f)}走在前头。你路过那处，脚下会慢半步。`,
    log: (f) => `${f.name}走在你前头。`,
    favor: 0, merit: 4, guard: 1, intent: 2, keep: true,
    bits: ['护身 +1', '剑意 +2', '道行 +4'],
    close: (f) => `你把${P(f)}留下的东西收进袋里。<br><br>那一年剩下的日子，你照常过。只是走得更慢了些。`,
  },
};

function computeEnding(ft, f) {
  if (f.state === '不在了') return 'died';
  const watch = hasPath(ft, 'watch');
  const cool = hasPath(ft, 'cool');
  const send = hasPath(ft, 'send');
  const stay = hasPath(ft, 'stay');
  const follow = hasPath(ft, 'follow');
  const help = hasPath(ft, 'help');
  if (watch && (cool || send)) return 'estranged';
  if (help && (stay || follow)) return 'together';
  if (help && send) return 'debt';
  if (follow && !watch) return 'together';
  if (stay && !watch) return 'apart';
  return 'apart';
}

function applyEnding(s, f, end) {
  const l = ensure(s);
  const e = ENDINGS[end] || ENDINGS.apart;
  const bits = [];
  if (e.favor) addFavor(s, f.id, e.favor);
  if (e.merit) gainMerit(s, e.merit);
  if (e.wu) { l.wu = (l.wu || 0) + e.wu; }
  if (e.intent) addIntent(s, e.intent);
  if (e.karma) karma(s, e.karma);
  if (e.guard) { l.guard = (l.guard || 0) + e.guard; }
  if (e.keep) {
    const nm = addKeepsake(s, f, end);
    bits.push(`留下「${nm}」`);
  }
  log(s, end === 'estranged' || end === 'died' ? 'omen' : 'bond', e.log(f), f.id);
  return bits;
}

/* ------------------------------ 收 束 ------------------------------ */
function closeCard(state, f, ft, sceneId, forcedEnd) {
  const l = ensure(state);
  const end = forcedEnd || ft.ending || computeEnding(ft, f);
  const e = ENDINGS[end] || ENDINGS.apart;
  const body = typeof e.body === 'function' ? e.body(f, l, ft) : e.body;
  const dead = end === 'died';
  return {
    id: `fate_end_${end}`,
    sig: true,
    noVoice: true,
    scenes: EVERY,
    scene: sceneFor(sceneId),
    art: f.file || '',
    who: f.name,
    kicker: `命里人 · ${dead ? '死别' : '末了'}`,
    title: e.title(f),
    body,
    opts: [{
      t: dead ? `把${f.name}留在那一年` : '收下这一页',
      res: (s) => {
        const l2 = ensure(s);
        const r = l2.fate;
        if (!r || r.resolved) return '这一页已经翻过去了。';
        const w = initWorld(s);
        const f2 = (w.folk || []).find((x) => x.id === r.id) || f;
        const finalEnd = forcedEnd || r.ending || computeEnding(r, f2);
        r.resolved = 'done';
        r.ending = finalEnd;
        r.doneYear = l2.year;
        const bits = applyEnding(s, f2, finalEnd);
        const tail = typeof e.close === 'function' ? e.close(f2) : '';
        return tail + (bits.length
          ? `<br><br><span style="opacity:.55;font-size:12.5px;letter-spacing:.06em">${bits.join('　·　')}</span>`
          : '');
      },
    }],
  };
}

/* ------------------------------ 四 幕 ------------------------------ */
function actCard(state, f, ft, sceneId) {
  const l = ensure(state);
  const i = ft.act || 0;
  const base = {
    id: `fate_a${i + 1}`,
    sig: true,
    noVoice: true,
    scenes: EVERY,
    scene: sceneFor(sceneId),
    art: f.file || '',
    who: f.name,
  };
  const when = (n) => Math.max(l.year + n, (ft.at || l.year) + n + 4);

  if (i === 0) {
    return {
      ...base,
      kicker: '命里人 · 第一幕',
      title: `${f.name}的那一步`,
      body:
        `你和${f.name}认识了有些年。${f.tell}<br><br>` +
        `那天${P(f)}在${placeFor(f, 1)}等你，手里攥着一样东西。${P(f)}没说要给你，也没说不要。只说：「陪我走一段吧。就一段。」`,
      opts: [
        {
          t: `陪${P(f)}走这一段（1 年）`,
          res: (s) => {
            spend(s, 1);
            addFavor(s, f.id, 8);
            const l2 = ensure(s);
            l2.wu = (l2.wu || 0) + 1;
            addPath(l2.fate, 'warm');
            step(s, when(8));
            log(s, 'bond', `你陪${f.name}走了半日。${P(f)}把一直攥着的东西分了你一半。`, f.id);
            return `你们走了半日。${P(f)}把那个一直攥着的东西分了你一半——不值钱，可${P(f)}给得很慢，松手前停了一下。<br><br>` +
              `回来的路上，${P(f)}说：「下次有事，我还找你。」`;
          },
        },
        {
          t: '说改日',
          res: (s) => {
            addFavor(s, f.id, 1);
            addPath(ensure(s).fate, 'cool');
            step(s, when(8));
            log(s, 'deed', `${f.name}在山道上等你，你说改日。`, f.id);
            return `${P(f)}点点头，把东西收回去了。<br><br>你后来想不起来，那天${P(f)}到底想说什么。`;
          },
        },
      ],
    };
  }

  if (i === 1) {
    const canFull = (s) => ensure(s).lingshi >= 12 || yearsLeft(s) > 6;
    const canPart = (s) => ensure(s).lingshi >= 5 || yearsLeft(s) > 2;
    return {
      ...base,
      kicker: '命里人 · 第二幕',
      title: `${f.name}出了事`,
      body:
        `有人找上${f.name}，为的是${P(f)}一直想要的那件事——${f.want}。<br><br>` +
        `事情闹到了山门：要么把东西交出去，要么拿人。${P(f)}没有来找你。可你知道，${P(f)}在等。`,
      opts: [
        {
          t: `替${P(f)}平了这件事（12 灵石；不够则 3 年寿元）`,
          cond: canFull,
          res: (s) => {
            const l2 = ensure(s);
            let paid;
            if ((l2.lingshi || 0) >= 12) {
              addLingshi(s, -12);
              paid = '你把攒下的十二枚灵石推过去。债主数了两遍，收了。';
            } else {
              addSpanYears(s, -3);
              paid = '你把三年寿元押在了那张契上。';
            }
            addFavor(s, f.id, 12);
            gainMerit(s, 6);
            addPath(ensure(s).fate, 'help');
            step(s, when(9));
            log(s, 'bond', `你替${f.name}平了一笔账。`, f.id);
            return `${paid}<br><br>${P(f)}没道谢。第二天，你门口多了一双新做的鞋——针脚很粗，倒是合脚。`;
          },
        },
        {
          t: `能拿多少拿多少（5 灵石；不够则 1 年）`,
          cond: canPart,
          res: (s) => {
            const l2 = ensure(s);
            let paid;
            if ((l2.lingshi || 0) >= 5) {
              addLingshi(s, -5);
              paid = '你把身上能拿的都拿了出来，五枚灵石，一枚没剩。';
            } else {
              addSpanYears(s, -1);
              paid = '你拿不出现钱，只好拿一年寿元先顶上。';
            }
            addFavor(s, f.id, 5);
            gainMerit(s, 2);
            addPath(ensure(s).fate, 'half');
            step(s, when(9));
            log(s, 'bond', `${f.name}出事，你把能拿的都拿了出来。`, f.id);
            return `${paid}<br><br>事情还差一截，但${P(f)}总算过了这一关。${P(f)}说：「剩下的我自己想办法。」`;
          },
        },
        {
          t: '站在一边',
          res: (s) => {
            addFavor(s, f.id, -6);
            karma(s, 1);
            addPath(ensure(s).fate, 'watch');
            step(s, when(9));
            log(s, 'omen', `${f.name}出了事，你站在一边。`, f.id);
            return `${f.name}自己把这件事了了。办完那天，${P(f)}在你门口站了一会儿，没进来。<br><br>` +
              `你隔着窗看见${P(f)}的影子，没开门。`;
          },
        },
      ],
    };
  }

  // i === 2，分岔
  return {
    ...base,
    kicker: '命里人 · 第三幕',
    title: `${f.name}要走`,
    body:
      `山门外的路修好了。${f.name}把包袱打好，在门口等你。<br><br>` +
      `「我想下去看看。」${P(f)}说，「不是不回来。是想知道，山下有没有另一种活法。」<br><br>` +
      `${P(f)}没有问你跟不跟。可${P(f)}在等。`,
    opts: [
      {
        t: `留${P(f)}（1 年）`,
        res: (s) => {
          spend(s, 1);
          addFavor(s, f.id, 6);
          addPath(ensure(s).fate, 'stay');
          step(s, when(6));
          log(s, 'bond', `你把${f.name}留了下来。`, f.id);
          return `你说了很久。最后${P(f)}把包袱放下了，说：「那就再待几年。」<br><br>` +
            `你知道，${P(f)}不是因为你说得对。`;
        },
      },
      {
        t: `送${P(f)}下山`,
        res: (s) => {
          addFavor(s, f.id, 2);
          addPath(ensure(s).fate, 'send');
          const l2 = ensure(s);
          const ff = (initWorld(s).folk || []).find((x) => x.id === f.id);
          if (ff) ff.state = '离山';
          l2.fate.doneYear = l2.year;
          step(s, l2.year + 6);
          log(s, 'bond', `${f.name}下山了。你送到山门。`, f.id);
          return `你送到山门。${P(f)}没回头。<br><br>你站到看不见了，才回去。`;
        },
      },
      {
        t: `跟${P(f)}走一趟（4 年）`,
        cond: (s) => yearsLeft(s) > 8,
        res: (s) => {
          spend(s, 4);
          addFavor(s, f.id, 8);
          const l2 = ensure(s);
          l2.wu = (l2.wu || 0) + 1;
          gainMerit(s, 8);
          addPath(l2.fate, 'follow');
          step(s, l2.year + 6);
          log(s, 'bond', `你同${f.name}下山走了四年，又一起回来。`, f.id);
          return `你们一起走了四年。回来时，山门还是那个山门，你们都不是走的时候那两个人了。<br><br>` +
            `${P(f)}在门口站了一会儿，说：「还是山上好。」<br><br>你听不出${P(f)}是不是在说真话。`;
        },
      },
    ],
  };
}

/* ------------------------------ 抽卡入口 ------------------------------ */
export function fateEvent(state, sceneId) {
  const tf = fatePerson(state);
  if (!tf) return null;
  const { f, ft } = tf;
  if (ft.resolved) return null;
  const l = ensure(state);
  // 人先走了：不管走到第几幕，都收在这一页上。
  if (f.state === '不在了') return closeCard(state, f, ft, sceneId, 'died');
  // 三幕走完，等收束。
  if ((ft.act || 0) >= 3) {
    if (l.year >= (ft.nextAt || 0) || yearsLeft(state) <= 6) {
      return closeCard(state, f, ft, sceneId, null);
    }
    return null;
  }
  if (l.year < (ft.nextAt || 0)) return null;
  return actCard(state, f, ft, sceneId);
}

/* ------------------------------ 判 语 ------------------------------ */
export function fateVerdict(state) {
  const tf = fatePerson(state);
  if (!tf) return '';
  const { f, ft } = tf;
  const l = ensure(state);
  if (ft.resolved && ft.ending && ENDINGS[ft.ending]) {
    return `${f.name} · ${ENDINGS[ft.ending].verdict(f)}`;
  }
  if (f.state === '不在了') return `${f.name} · 死别。你还没走到那一步，${P(f)}先走了。`;
  if (l.year >= l.span) {
    const tail = (ft.act || 0) >= 3
      ? (hasPath(ft, 'send') ? '你们最后那几年，没有再见过。' : '你们最后那几年，话不多，但都还在。')
      : '有些话，没来得及说。';
    return `${f.name} · 你走在前头。${P(f)}还在山上。${tail}`;
  }
  return `${f.name} · ${actName(ft)}。还有 ${Math.max(0, (ft.nextAt || l.year) - l.year)} 年。`;
}

export const FATE_ACTS = ACT_NAMES;