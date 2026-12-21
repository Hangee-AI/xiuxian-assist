/* ===== R25-A-1 样章 · 卖符的人「空符」三拍 =====
 *
 * 48h 样张：只交 1 条人物账本线（开头 + 两幕回响），3 张完整卡。
 * 目的：证明「短、具体、有代价、会回来」的写法能让人记住一个角色。
 * 只用既有字段与既有 helper；不新增人物/物品/系统字段/存档字段。
 * 接入：src/life.js 的 LEDGER_OPENERS / LEDGER_RETURNS 合并点（见 REPORT_R25-A-1）。
 *
 * 与既有「卖符的人」内容错开：
 *   - fuzhang 链写的是赊条与旧账；本链写一张没画过的空符。
 *   - 不写赊条、不写「最底下一张是你写的」、不写烧赊条。
 *   - 沿用人物志里「不收钱，只叫人画一张」「替我把这张送出去」「摊子后来没了，
 *     石阶上留着半截炭笔」这三处旧设定，但不改人物志原文。
 *
 * 自检：node --check src/data_r25_a1.js；node scripts/validate-content.mjs。
 */
import {
  ensure, ledgerAdd, ledgerSettle, spendLingshi, gainMerit, log, addFavor, spend,
} from './life.js';

const y = (s) => ensure(s).year;
const next = (s, e, patch) => ledgerAdd(s, {
  id: `lg_${e.chain}_${e.who || 'x'}_${(patch.stage || 1) + 1}`,
  chain: e.chain,
  kind: patch.kind || 'pact',
  who: e.who,
  name: e.name,
  amount: patch.amount || 1,
  due: y(s) + (patch.years != null ? patch.years : 8),
  scene: patch.scene || 'any',
  note: patch.note,
  stage: patch.stage || 1,
});

export const R25_LEDGER_OPENERS_A1 = [
  {
    id: 'lg_kongfu_open',
    once: true,
    sig: true,
    scenes: ['library', 'map'],
    ageMin: 18,
    ageMax: 50,
    title: '空符',
    body: '藏经阁石阶下，卖符的人收摊收到一半，把一张没画过的黄符压在石阶上，拿半截炭笔压住。纸边潮过一回，晒干了，起了毛。他抬头看你：「你替我画一张，画歪了也算。」又从箱底摸出那张空符，推过来：「这张你收着。等哪天你想写个名字，再想起它。」',
    opts: [
      {
        t: '收下，蹲下画一张（−1 年）',
        ledger: 1,
        res: '你蹲在石阶上画了半日，最后一笔抖了。他接过去对着光看了一会儿，说气是通的，夹进旧册里。空符留在你袖中，纸边硌手。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'fu', 10);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          log(s, 'bond', '你替卖符的人画了一张歪符，收下他一张空符。', 'fu');
          ledgerAdd(s, {
            id: 'lg_kongfu_fu',
            chain: 'kongfu',
            kind: 'pact',
            who: 'fu',
            name: '卖符的人',
            amount: 1,
            due: y(s) + 8,
            scene: 'any',
            note: '你替卖符的人画了一张歪符，收下他一张空符',
          });
        },
      },
      {
        t: '拿一块灵石换下（灵石 −1）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 1,
        res: '你把一块灵石放在摊角。他掂了掂，没推回来，把空符折了一道印，递给你：「花了钱的，写的时候手别抖。」',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'fu', 6);
          log(s, 'deed', '你用一块灵石换走了卖符的人一张空符。', 'fu');
          ledgerAdd(s, {
            id: 'lg_kongfu_fu',
            chain: 'kongfu',
            kind: 'pact',
            who: 'fu',
            name: '卖符的人',
            amount: 1,
            due: y(s) + 8,
            scene: 'any',
            note: '你用一块灵石换走了卖符的人一张空符',
          });
        },
      },
      {
        t: '把空符推回去',
        res: '你说一张空纸不值钱。他把空符收回箱底，炭笔在纸上敲了两下：「等你哪天想起来，这摊子兴许就收了。」你走的时候，他还在缝棚角。',
        fx: (s) => {
          addFavor(s, 'fu', -4);
          log(s, 'omen', '卖符的人给你一张空符，你说一张空纸不值钱。', 'fu');
        },
      },
    ],
  },
];

export const R25_LEDGER_RETURNS_A1 = {
  kongfu: [
    {
      title: '写个名字',
      body: '隔了这些年，摊子还在，棚布换了一块旧的。卖符的人正拿麻线缝棚角，见你来，先问：「那张空符，写了没有？」他把炭笔在石阶上磨了两下，递过来：「写一个名字。写你不想忘的，或者你答应过的。写完给我看一眼。」',
      opts: [
        {
          t: '写自己的名字（−1 年）',
          res: '你写了自己的名字，笔画很慢。他对着光看了一会儿，把炭笔收回去：「写得不深。以后记得描一遍。」',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'fu', 8);
            gainMerit(s, 4);
            ensure(s).wu += 1;
            log(s, 'bond', '你在卖符的人那张空符上写了自己的名字。', 'fu');
            ledgerSettle(s, e.id);
            next(s, e, {
              kind: 'pact',
              amount: 1,
              years: 8,
              note: '你在卖符的人那张空符上写了自己的名字',
              stage: 1,
            });
          },
        },
        {
          t: '写答应过的人名（−1 年）',
          res: '你写下一个名字，写完把符扣在石阶上。他没拿起来看，只说：「写上了，就别让人等。」',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'fu', 10);
            gainMerit(s, 6);
            log(s, 'bond', '你在卖符的人那张空符上写了一个答应过的人的名字。', 'fu');
            ledgerSettle(s, e.id);
            next(s, e, {
              kind: 'pact',
              amount: 1,
              years: 8,
              note: '你在卖符的人那张空符上写了一个答应过的人的名字',
              stage: 1,
            });
          },
        },
        {
          t: '把空符还给他',
          res: '你说还没想好，把空符放回石阶上。他没接，拿炭笔把符纸往你这边推了推：「那就再想想。纸不催人。」',
          fx: (s, e) => {
            addFavor(s, 'fu', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '卖符的人问空符写了没有，你说还没想好。', 'fu');
          },
        },
      ],
    },
    {
      title: '摊子收了',
      body: '藏经阁石阶下空了。卖符的人蹲在台阶上，把最后几张旧符叠齐，塞进木箱。他脚边留着那半截炭笔，磨得一边高一边低。见你来，他伸手：「那张符，拿来我看看。看完这一眼，我就下山了。」',
      opts: [
        {
          t: '把符递给他',
          res: '他接过去，对着光看了很久，折好夹进那本旧册。起身时把脚边的炭笔踢到你面前：「这个给你。往后要写什么，自己画。」',
          fx: (s, e) => {
            addFavor(s, 'fu', 12);
            gainMerit(s, 8);
            ensure(s).keepsakes.r25_banbi = {
              name: '半截炭笔',
              desc: '卖符的人下山前留在石阶上的。磨得一边高一边低。',
              year: ensure(s).year,
              from: '卖符的人',
            };
            log(s, 'bond', '摊子收了，你把写了名字的空符递给卖符的人。他把半截炭笔留给了你。', 'fu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '收进袖里，不给他看',
          res: '你把符往袖里收了收。他看了你一会儿，笑了一下：「行。写给自己看的，不用给人瞧。」他提起木箱，没再回头。',
          fx: (s, e) => {
            addFavor(s, 'fu', 6);
            ensure(s).wu += 1;
            log(s, 'omen', '摊子收了，你把写了名字的空符收进袖里，没给卖符的人看。', 'fu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '当面把符烧了',
          res: '你把符凑到摊边那盏油灯上。纸烧得很快，他伸手拦了一下，没拦住。他看着灰落在石阶上，把木箱盖上，说：「烧了就烧了。」',
          fx: (s, e) => {
            addFavor(s, 'fu', -6);
            log(s, 'omen', '摊子收了，你当着卖符的人的面把那张符烧了。', 'fu');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
