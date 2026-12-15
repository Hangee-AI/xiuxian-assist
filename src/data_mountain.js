/* ===== 山门年景 =====
 * ------------------------------------------------------------
 * 前三层都在写「你」：你这一世求什么（愿）、谁与你有关（命里人）、
 * 你走过的路怎么回响（世界回声）。这一层写「山」。
 *
 * 山也有它的一世。你进门的时候它是什么样，你走的时候它是什么样，
 * 中间烧过几回、关过几回门、换过几回匾——这些不该只由你决定，
 * 也不该与你无关。它自己会走到那一步，你只在几个当口上被问一句。
 *
 * 四幕，一世最多各见一次：
 *   承平（18）  山门的早晨。你还年轻，名册压在你脚边。
 *   内乱（38）  两封信。开与守，山门自己先吵起来。
 *   大劫（60）  山门那一夜。火烧到石阶第几级，看你怎么站。
 *   重立（84）  新刻的名字。匾上留什么，由你。
 *
 * 写法约定：
 *   - 卡 id 一律 mt_ 前缀；话题固定 topic: 'mountain'。
 *   - build() 只读状态决定给哪一幕；所有年份、道行、业、旗标
 *     都落在选项的 res 里。Esc 关掉 = 什么都没发生，下一次还会遇见。
 *   - 选项文案里出现的「你这一世求的是……」由 run 决定；没立愿就不写，
 *     不替玩家编一个愿。
 *   - 山门不判对错。守住、走开、两边都不站，各有各的账。
 */
import {
  ensure,
  log,
  gainMerit,
  addLingshi,
  spend,
  addWound,
} from './life.js';
import { GOALS } from './data_goals.js';

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

/* 两幕之间至少隔这些年。免得一次闭关跳几十年，回来连着撞四张。 */
export const MOUNTAIN_GAP = 12;

/* lean：负数偏「守」，正数偏「开」，0 是谁也不站的中间。
   saved：大劫那一夜的结果。1 守住，0 半存，-1 没守住。
   legacy：重立时留下的东西。'name' / 'rule' / 'none'。 */
export const SEASONS = [
  {
    id: 'peace',
    name: '承平',
    at: 18,
    scene: 'gate',
    kicker: '山门 · 承平',
    title: '山门的早晨',
    body(s) {
      const l = ensure(s);
      const tail = goalTail(l, {
        guard: '你这一世说要护山。护山不是从火烧起来那天才开始的，是从这种早晨开始的。',
        find: '你这一世说要找人。名册上每个名字，你都多看了一行。',
        revenge: '你这一世记着一个名字。名册翻了半本，没看到。',
        jindan: '你这一世只求结丹。名册、钟声、灰，都拦不住你往后山走。',
      });
      return (
        '天还没亮透，执事房的钟先响了。今年新入门的名字贴在山门里侧，墨还没干。' +
        '有人把一摞名册搬到你脚边，说：你来得早，帮着看一眼。' +
        '<br><br>名册最上面那个名字，写得歪。' +
        (tail ? `<br><br>${tail}` : '')
      );
    },
    opts: [
      {
        t: '留下来，把名册看完',
        res:
          '你把每个名字念了一遍。念到那个写歪的，你停了一下。' +
          '执事房的人说：这个孩子，昨天在门口站到天黑。',
        fx: (s) => {
          const l = ensure(s);
          gainMerit(s, 6);
          l.wu = (l.wu || 0) + 1;
          l.mountain.lean = (l.mountain.lean || 0) - 1;
          resolveSeason(s, 'peace');
          log(s, 'deed', '承平年的一个早晨，你把新入门的名册看完了。');
        },
      },
      {
        t: '把名册推回去，先去练自己的',
        res: '钟响第二遍的时候，你已经在后山了。名册还压在石阶上。',
        fx: (s) => {
          const l = ensure(s);
          l.wu = (l.wu || 0) + 2;
          l.mountain.lean = (l.mountain.lean || 0) + 1;
          resolveSeason(s, 'peace');
          log(s, 'deed', '承平年的一个早晨，你没看名册，先去了后山。');
        },
      },
      {
        t: '找到那个写歪的名字，替他说一句话',
        res:
          '你说：这个留下。执事房看了你一眼，把名字圈上了。' +
          '那个孩子后来一直在山门里扫地，见了你就低头。',
        fx: (s) => {
          const l = ensure(s);
          gainMerit(s, 10);
          l.mountain.lean = (l.mountain.lean || 0) - 1;
          l.flags.mt_spoke = l.year;
          resolveSeason(s, 'peace');
          log(s, 'deed', '承平年的一个早晨，你替名册上一个写歪的名字说了句话。');
        },
      },
    ],
  },

  {
    id: 'strife',
    name: '内乱',
    at: 38,
    scene: 'library',
    kicker: '山门 · 内乱',
    title: '两封信',
    body(s) {
      const l = ensure(s);
      const tail = goalTail(l, {
        guard: '你这一世要护的山，正在问你要一个答案。',
        find: '你要找的人也许就在山下。门开不开，你都得下山。',
        revenge: '你记着的那个名字，也许就在门外。',
        jindan: '你只求结丹。可门一开，丹房的药材就得分出去一半。',
      });
      return (
        '两封信摆在你桌上，落款都是你熟悉的人。' +
        '<br><br>一封说，后山那扇门该开了：山下的人上来躲一躲，库里的书也该让人读。' +
        '另一封说，门一开，就关不上了。' +
        '<br><br>拆哪一封，另一封就知道。' +
        (tail ? `<br><br>${tail}` : '')
      );
    },
    opts: [
      {
        t: '拆「开」的那封',
        res:
          '你回信只写了两个字：开吧。' +
          '半个月后，山道上多了许多生面孔。有人在丹房外搭了棚，有人夜里在藏经阁抄书。',
        fx: (s) => {
          const l = ensure(s);
          gainMerit(s, 5);
          l.wu = (l.wu || 0) + 1;
          l.mountain.lean = (l.mountain.lean || 0) + 1;
          l.flags.mt_open = l.year;
          resolveSeason(s, 'strife');
          log(s, 'deed', '内乱那年，你在两封信里回了「开」。');
        },
      },
      {
        t: '拆「守」的那封',
        res:
          '你回信只写了一行：门先别开。' +
          '第二天，山门外的棚子拆了。有人下山时回头看了一眼，没有说什么。',
        fx: (s) => {
          const l = ensure(s);
          gainMerit(s, 8);
          l.mountain.lean = (l.mountain.lean || 0) - 1;
          l.flags.mt_close = l.year;
          resolveSeason(s, 'strife');
          log(s, 'deed', '内乱那年，你在两封信里回了「守」。');
        },
      },
      {
        t: '两封都不拆，压在砚台下',
        res:
          '你把两封信叠在一起，压在砚台底下。' +
          '后来两边都来过人，坐下喝了一碗茶，谁也没提那封信。',
        fx: (s) => {
          const l = ensure(s);
          l.wu = (l.wu || 0) + 2;
          l.flags.mt_neutral = l.year;
          resolveSeason(s, 'strife');
          log(s, 'omen', '内乱那年，两封信你都没拆。');
        },
      },
    ],
  },

  {
    id: 'calamity',
    name: '大劫',
    at: 60,
    scene: 'gate',
    kicker: '山门 · 大劫',
    title: '山门那一夜',
    body(s) {
      const l = ensure(s);
      const m = l.mountain || {};
      // 内乱亲眼看过，才能说「你当年主张开/关」。跳年跨过那一幕的人，
      // 没拆过那两封信——不能替他编一个立场。
      const strifePlayed = !!(m.seen && m.seen.strife) && !(m.missedIds && m.missedIds.strife);
      const leanTail = !strifePlayed
        ? '当年那两封信，你没赶上。如今没人来问你该怎么办。'
        : (m.lean || 0) < 0
          ? '你当年主张关门。门关得早，外头的人进不来，里头的人也出不去。'
          : (m.lean || 0) > 0
            ? '你当年主张开门。如今门里多了许多生面孔，有人提着水桶往火里跑，有人站在门边看。'
            : '当年那两封信，你谁也没回。如今没人来问你该怎么办。';
      const tail = goalTail(l, {
        guard: '你这一世说要护山。这一夜，山在问你算不算数。',
        find: '你要找的人还在山下。你往山下看了一眼，又转回来。',
        revenge: '你的仇人也许就在火里。你握着剑，站了一会儿。',
        jindan: '你只求结丹。可丹房在后山，火也在后山。',
      });
      // 收了徒弟的人，这一夜不是一个人站在门口。
      const d =
        l.disciple && l.disciple.alive
          ? `<br><br>${l.disciple.name}站在门口，没问，也没走。`
          : '';
      return (
        '后山起了火。不是一处，是三处。' +
        '<br><br>执事房敲钟的时候，钟绳断了一根。有人从山下跑上来，说外头也乱了，' +
        '分不清是来救火的，还是来趁火的。' +
        `<br><br>${leanTail}` +
        d +
        (tail ? `<br><br>${tail}` : '')
      );
    },
    opts: [
      {
        t: '守在山门（−2 年）',
        res:
          '你在山门站到天亮。火烧到石阶第三级，停了。' +
          '后来有人说，那天夜里山门没退过一步。你的手背留了一块疤，阴天会痒。',
        fx: (s) => {
          const l = ensure(s);
          spend(s, 2);
          gainMerit(s, 14);
          l.mountain.saved = 1;
          l.mountain.lean = (l.mountain.lean || 0) - 1;
          addWound(s, { name: '火伤', years: 3, pen: 0.05, note: '守山门那一夜留下的' });
          resolveSeason(s, 'calamity');
          log(s, 'deed', '大劫那一夜，你守在山门，站到天亮。');
        },
      },
      {
        t: '带人从后山走（−2 年）',
        res:
          '你带着老人和孩子从后山下去。走到半路，有人回头，看见前山的火把半边天照红了。' +
          '你没有回头。',
        fx: (s) => {
          const l = ensure(s);
          spend(s, 2);
          gainMerit(s, 8);
          l.wu = (l.wu || 0) + 1;
          l.mountain.saved = 0;
          resolveSeason(s, 'calamity');
          log(s, 'deed', '大劫那一夜，你带着人从后山走了。');
        },
      },
      {
        t: '一个人先走',
        res:
          '你从侧门出去。身后有人叫你，你没回头。' +
          '第二天，山门还在，你没有回去看。',
        fx: (s) => {
          const l = ensure(s);
          // log('evil') 自己记 1 点业，这里只再补 1 点，合起来 2 点。
          l.karma = Math.max(0, (l.karma || 0) + 1);
          l.mountain.saved = -1;
          addLingshi(s, 18); // 走的时候，丹房里能带的都带上了
          resolveSeason(s, 'calamity');
          log(s, 'evil', '大劫那一夜，你一个人先走了。');
        },
      },
    ],
  },

  {
    id: 'rebuild',
    name: '重立',
    at: 84,
    scene: 'gate',
    kicker: '山门 · 重立',
    title: '新刻的名字',
    body(s) {
      const l = ensure(s);
      const m = l.mountain || {};
      // 大劫那一夜你没赶上：重立可以写，但不能替那一夜编一个结果。
      // 生成卡时 missedIds 还没落，得同时看 seen：没见过大劫，就是没赶上。
      const missedCalamity =
        !(m.seen && m.seen.calamity) || !!(m.missedIds && m.missedIds.calamity);
      const head = missedCalamity
        ? '山门重立过了。新匾挂上去，旧匾收在执事房。执事房问你：要不要添一行。'
        : m.saved === 1
          ? '火烧过的地方长出了草。执事房要重刻山门的匾，问你：刻什么。'
          : m.saved === 0
            ? '山门还在，人少了一半。匾是新的，字是旧的。执事房问你：要不要添一行。'
            : m.saved === -1
              ? '你回来的时候，山门只剩半截。草从石缝里长出来，没人扫。' +
                '一个不认识的年轻人正把倒下的木梁往边上拖。'
              : '山门还是你离开时的样子。匾旧了，字还认得出来。';
      // 内乱那一年的立场，会留到重立这天：门里是谁，说话是什么口音。
      // 那一幕没赶上的人，没有立场可留，别替他说。
      const strifePlayed = !!(m.seen && m.seen.strife) && !(m.missedIds && m.missedIds.strife);
      const leanLine = missedCalamity || !strifePlayed
        ? ''
        : (m.lean || 0) > 0
          ? '<br><br>山门里的人换过一茬，操着山下口音的比从前多。'
          : (m.lean || 0) < 0
            ? '<br><br>山门里还是那些老面孔。少了的那些，没人提。'
            : '<br><br>山门里没添多少新面孔，也没少多少。';
      const d = l.disciple && l.disciple.alive
        ? `<br><br>${l.disciple.name}站在旁边。他比你矮下去一截了。`
        : '';
      return head + leanLine + d;
    },
    opts: [
      {
        t: '把自己的名字刻上去',
        res:
          '石匠问刻哪一面。你说：朝外。' +
          '刻完他退后两步看了看，说：这名字，后来的人会看见。',
        fx: (s) => {
          const l = ensure(s);
          gainMerit(s, 10);
          l.mountain.legacy = 'name';
          resolveSeason(s, 'rebuild');
          log(s, 'deed', '重立那年，你把名字刻在了山门朝外的一面。');
        },
      },
      {
        t: '给后来的人留一条规矩',
        res:
          '你说：山门里，谁先进的门不算数，谁先伸的手才算。' +
          '执事房把这句话写在新匾下面，字很小。',
        fx: (s) => {
          const l = ensure(s);
          gainMerit(s, 12);
          l.wu = (l.wu || 0) + 1;
          l.mountain.legacy = 'rule';
          resolveSeason(s, 'rebuild');
          log(s, 'deed', '重立那年，你给山门留了一条规矩：谁先伸的手才算。');
        },
      },
      {
        t: '什么也不刻',
        res:
          '你在山门前站了一会儿，说：就这样吧。' +
          '执事房的人等了一会儿，见你没有下文，把笔收了。',
        fx: (s) => {
          const l = ensure(s);
          l.wu = (l.wu || 0) + 2;
          l.mountain.legacy = 'none';
          resolveSeason(s, 'rebuild');
          log(s, 'omen', '重立那年，你什么也没让山门刻下。');
        },
      },
    ],
  },
];

/* 愿在每一幕里说一句话。没立愿，就什么都不说。 */
function goalTail(l, table) {
  const k = l.run && l.run.key;
  return (k && table[k]) || '';
}

/* 一幕落下：把这一幕与它前面所有到期却没看过的幕一起勾掉。
 * 跳过的那些记在 missedIds 里——收束时要说得清「你不在山里的那些年」。 */
function resolveSeason(s, id) {
  const l = ensure(s);
  const m = l.mountain;
  if (!m) return;
  const idx = SEASONS.findIndex((x) => x.id === id);
  if (idx < 0) return;
  for (let i = 0; i <= idx; i++) {
    const x = SEASONS[i];
    if (!m.seen[x.id]) {
      m.seen[x.id] = l.year;
      if (i < idx) {
        m.missedIds[x.id] = 1;
        m.missed = (m.missed || 0) + 1;
      }
    }
  }
  m.season = Math.max(m.season || 0, idx + 1);
  m.at = l.year;
}

/* 跳年回来：前面几幕已经过去了，别让玩家只在结局页才知道。
 * 不新增一次抽卡，只把这段话垫在当前这一幕前面——一次跳年仍然只翻一张山门卡。
 * 不替没赶上的那一夜编结果：大劫只说看得见的痕迹，不说守没守住。 */
function returnNote(skipped) {
  const names = skipped.map((x) => x.name).join('、');
  const calamity = skipped.some((x) => x.id === 'calamity')
    ? '大劫那一夜你不在，石阶被熏黑了一段。'
    : '';
  // 一行小字，不占正文的气口：这一幕的画面要留给当前这一季。
  return `<div class="ev-note">山门没有停下来等你。你不在的那些年，它自己走过了：${names}。${calamity}</div>`;
}

function build(state, season, skipped = []) {
  const body = typeof season.body === 'function' ? season.body : () => season.body;
  return {
    id: `mt_${season.id}`,
    topic: 'mountain',
    sig: true,
    noVoice: true,
    scenes: EVERY,
    scene: season.scene,
    kicker: season.kicker,
    title: season.title,
    body: skipped.length ? (s) => returnNote(skipped) + body(s) : season.body,
    opts: season.opts,
  };
}

/* ------------------------------ 抽 卡 ------------------------------ */
/* 一次只给「当前最新」的那一幕：闭关一跳几十年，回来不该连撞四张。
 * 前面错过的幕在 resolveSeason 里一起勾掉，收束时算作「你不在山里的年」。 */
export function mountainFor(state, { due = false } = {}) {
  const l = ensure(state);
  const m = l.mountain;
  if (!m) return null;
  if (due && l.year - (m.at || 0) < MOUNTAIN_GAP) return null;
  const dueList = SEASONS.filter((x) => l.year >= x.at && !(m.seen && m.seen[x.id]));
  if (!dueList.length) return null;
  // 排在最新这一幕前面的，就是这些年里被跳过的。只在这一次的开头说一句。
  return build(state, dueList[dueList.length - 1], dueList.slice(0, -1));
}

/* ------------------------------ 查 看 ------------------------------ */
export function mountainInfo(state) {
  const l = ensure(state);
  const m = l.mountain || {};
  const seen = m.seen || {};
  const missedIds = m.missedIds || {};
  const played = SEASONS.filter((x) => seen[x.id] && !missedIds[x.id]);
  const covered = SEASONS.filter((x) => seen[x.id]);
  const next = SEASONS.find((x) => !seen[x.id]) || null;
  const cur = covered.length ? covered[covered.length - 1] : null;
  return {
    season: m.season || 0,
    played,
    covered,
    cur,
    next,
    curName: cur ? cur.name : '',
    nextName: next ? next.name : '',
    left: next ? Math.max(0, next.at - l.year) : 0,
    saved: m.saved || 0,
    legacy: m.legacy || '',
    lean: m.lean || 0,
    missed: m.missed || 0,
    // 大劫是否真的在场经历过：seen 里有它、且不是跳年时补勾的。
    calamityPlayed: !!(seen.calamity && !missedIds.calamity),
    over: !next,
  };
}

/* 结局页那几句。山门的事只有一件要说清：你走的时候，它是什么样。 */
export function mountainVerdict(state) {
  const info = mountainInfo(state);
  if (!info.covered.length) return '你走的时候，山门还是你进门时的样子。';
  // 大劫没赶上：只说走到哪一幕，不替一座没经过那一夜的山编结果。
  // 注意 missedIds：跳年时前面的幕也会被写成 seen，只是没在场。
  // 只有「看过、而且不是被跨过去的」才算真的经过了那一夜。
  if (!info.calamityPlayed) {
    if (info.missed) return '你走的时候，山门已经不是你走时的样子。中间那几段，你不在。';
    const cur = info.cur ? info.cur.name : '承平';
    return `你走的时候，山门还在${cur}里。后面的事，你没赶上。`;
  }
  const legacy = info.legacy;
  const saved = info.saved;
  if (saved === 1) {
    if (legacy === 'rule') return '你走的时候，山门立着。门规的第一条，是你写的。';
    if (legacy === 'name') return '你走的时候，山门立着。匾上有你的名字，刻得比别人的深。';
    if (legacy === 'none') return '你走的时候，山门立着。你没有留下名字，门里的人睡得着。';
    return '你走的时候，山门立着。后来的人不记得那一夜，只记得门没有倒。';
  }
  if (saved === 0) {
    if (legacy === 'rule') return '你走的时候，山门还在，人少了一半。你留下的那条规矩，还有人在守。';
    if (legacy === 'name') return '你走的时候，山门还在。新匾上有你的名字，旧字被火燎掉了一半。';
    if (legacy === 'none') return '你走的时候，山门还在。你没有留话，他们也没问。';
    return '你走的时候，山门还在。人少了一半，钟还在敲。';
  }
  if (saved === -1) {
    if (legacy === 'rule') return '你走的时候，山门只剩半截。你写的规矩贴在新木梁上，风一吹就响。';
    if (legacy === 'name') return '你走的时候，山门只剩半截。你的名字刻在一块断石上，字还在。';
    if (legacy === 'none') return '你走的时候，山门只剩半截。草长得比人高，没人扫。';
    return '你走的时候，山门只剩半截。火没烧完的地方，后来又长出了草。';
  }
  // saved 只可能是 1 / 0 / -1，不会再走到这里。
  return '你走的时候，山门还在。';
}

/* 结局页的一块：一行年景，一句判语。没有走过任何一幕就不占位。 */
export function mountainLines(state) {
  const info = mountainInfo(state);
  if (!info.covered.length) return [];
  const arc = info.played.length
    ? info.played.map((x) => x.name).join(' → ')
    : info.covered.map((x) => x.name).join(' → ');
  const miss = info.missed ? `（有 ${info.missed} 段你不在）` : '';
  return [`${arc}${miss}。`, mountainVerdict(state)];
}