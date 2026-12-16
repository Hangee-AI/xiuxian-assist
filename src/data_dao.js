/* ===== 日常丰盈 · 道侣的后半段 / 坐骑 / 凡间 =====
 * 三块补白：
 *  - 道侣线在「守灯」「备茶」之后、大限之前，再加几幕：换你守灯、问寿数、教你一手。
 *  - 坐骑系统一直在跑（收马、坐骑老去），却一张卡都没有——补两幕。
 *  - 凡间两幕：山门外的求药人、同门捎回的酒。效果都小，一年一件事。
 * 全部 once，数值克制（功德 ≤8、悟 ≤2、业力 ±1），不碰任何现有逻辑。
 */
import { ensure, gainMerit, yearsLeft, realmIndex, isGone } from './life.js';

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text, npc: null });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};
const karma = (s, n) => {
  const l = ensure(s);
  l.karma = Math.max(0, Math.min(9, (l.karma || 0) + n));
};
const gainWu = (s, n, why) => {
  ensure(s).wu += n;
  if (why) log(s, 'deed', why);
};
const keep = (s, key, name, desc, from) => {
  const l = ensure(s);
  if (!l.keepsakes[key]) l.keepsakes[key] = { name, desc, year: l.year, from: from || undefined };
};
const bondUp = (s, n) => {
  const l = ensure(s);
  const f = l.folk.find((x) => x.id === l.daoLv);
  if (f) f.bond = Math.min(8, (f.bond || 0) + n);
  return f;
};
const daoInMount = (s) => {
  const l = ensure(s);
  if (!l.daoLv || !l.seen.e_dao3) return false;
  const f = l.folk.find((x) => x.id === l.daoLv);
  return !!(f && f.state === '在山里');
};

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

export const DAOX = [
  /* ---------- 道侣 · 换你守灯（守灯那一幕的反串） ---------- */
  {
    id: 'd_guard', once: true, scenes: EVERY,
    cond: (s) => daoInMount(s),
    body: (s) => {
      const l = ensure(s);
      const f = l.folk.find((x) => x.id === l.daoLv);
      const n = f ? f.name : '那个人';
      const pr = f && f.gender === '女' ? '她' : '他';
      return `${n}闭关了。这回轮到你。你在洞府门口把灯挂好，想等${pr}出来那一刻，头一个看见的是光。第三夜你困得直点头，索性把灯芯拨亮了些，靠着门框坐着。`;
    },
    title: '这回换你守灯',
    opts: [
      { t: '守到对方出来',
        res: '第七日夜里门开了。对方看见你，看见灯，站了一会儿才说：「进来吧，粥给你温着。」这回换对方喝得很慢。',
        fx: (s) => {
          bondUp(s, 4); gainWu(s, 1);
          const l = ensure(s);
          const f = l.folk.find((x) => x.id === l.daoLv);
          keep(s, 'd_lamp', '门口的灯', '你给道侣守过七夜的那盏灯。', f ? f.name : '道侣');
          log(s, 'bond', '道侣闭关七日，你在门口守了七夜的灯。');
        } },
      { t: '实在困，回屋睡了',
        res: '你把灯留到天亮才回去。对方出关时灯还亮着。什么也没说，只是那天晚饭多添了一副碗筷——明知你不会用第二副。',
        fx: (s) => {
          bondUp(s, 2);
          log(s, 'bond', '道侣闭关，你守灯守到第三夜，实在困了。');
        } },
    ],
  },

  /* ---------- 道侣 · 寿数之问（大限之前，总得有人先开口） ---------- */
  {
    id: 'd_years', once: true, scenes: EVERY,
    cond: (s) => daoInMount(s) && yearsLeft(s) <= 40 && yearsLeft(s) > 18,
    body: (s) => {
      const l = ensure(s);
      const f = l.folk.find((x) => x.id === l.daoLv);
      const n = f ? f.name : '那个人';
      const pr = f && f.gender === '女' ? '她' : '他';
      return `灯下，${n}忽然问：「你的账，还剩几年？」${pr}的年岁和你不是一种数法，这个问题问得很轻，像问今晚喝什么茶。`;
    },
    title: '问你还剩几年',
    opts: [
      { t: '如实说',
        res: '对方没接话，起身把灯芯拨亮了一点。「那这些日子，都算赚的。」你忽然明白那人为什么总在门口坐着。',
        fx: (s) => {
          bondUp(s, 3); gainWu(s, 1);
          log(s, 'bond', '道侣问你还剩几年，你如实说了。');
        } },
      { t: '「问这个做什么」',
        res: '对方笑了一下：「记账罢了。」你没再问，这话就到这里。那晚的茶比往常酽，两个人坐到灯油见底。',
        fx: (s) => {
          bondUp(s, 2);
          log(s, 'bond', '道侣问你还剩几年，你岔开了话。');
        } },
    ],
  },

  /* ---------- 道侣 · 也会教人（凡人出身的那点巧劲） ---------- */
  {
    id: 'd_teach', once: true, scenes: EVERY,
    cond: (s) => daoInMount(s) && realmIndex(s) >= 2,
    body: (s) => {
      const l = ensure(s);
      const f = l.folk.find((x) => x.id === l.daoLv);
      const n = f ? f.name : '那个人';
      return `你的剑式有一处总差半分气，自己纠了几年没纠过来。${n}看了几回没说话，这日忽然拿柴刀比了个起手：「凡人劈柴，靠的是腰，不是腕。」你照着一试，果然顺了。`;
    },
    title: '教你一手',
    opts: [
      { t: '认真学完这一式',
        res: '半个时辰，柴劈了一垛，剑式顺了。对方拍掉手上的木屑：「修行人的路数太正，偶尔歪一下，反而对。」',
        fx: (s) => {
          gainWu(s, 2); bondUp(s, 2);
          log(s, 'deed', '道侣拿柴刀给你比划了一个起手，几年的毛病一下子顺了。');
        } },
      { t: '嘴上应着，回头自己练',
        res: '后来你在没人处练了半年，那一式才真正顺了。对方不知道，你也没提。',
        fx: (s) => {
          gainWu(s, 1);
          log(s, 'deed', '你偷偷把道侣那半句比划练了半年。');
        } },
    ],
  },

  /* ---------- 坐骑 · 它老了 ---------- */
  {
    id: 'd_mount_old', once: true, scenes: ['map', 'gate', 'plaza'],
    cond: (s) => {
      const l = ensure(s);
      const m = l.mount;
      return !!m && !l.story.flags.mount_old && (l.year - (m.bornYear || l.year)) >= Math.max(10, (m.span || 60) - 10);
    },
    body: (s) => {
      const m = ensure(s).mount;
      const n = m ? m.name : '它';
      return `${n}老了。上坡要歇两回，夜里咳。它还认得你，听见脚步声就把头抬起来，只是抬起得比从前慢。`;
    },
    title: '它走得慢了',
    opts: [
      { t: '带它把走过的路再走一遍',
        res: '你们走得很慢。它在一处忽然停下，吃什么似的嗅了很久——是你第一年喂过它草料的地方。它不走了，你就陪着站到日头偏西。',
        fx: (s) => {
          const m = ensure(s).mount;
          mark(s, 'mount_old');
          karma(s, -1); gainMerit(s, 6);
          keep(s, 'd_path', '它走过的路', '它老得走不动之前，你们把走过的路又走了一遍。', m ? m.name : '坐骑');
          log(s, 'bond', `你陪${m ? m.name : '坐骑'}把它走过的路又走了一遍。`);
        } },
      { t: '往后少让它驮东西',
        res: '你把行囊都自己背了。它跟在后面，走得不紧不慢，像卸了担子的老头，偶尔抬头看你一眼。',
        fx: (s) => {
          mark(s, 'mount_old'); gainMerit(s, 3);
          log(s, 'deed', '坐骑老了，你把行囊都改自己背。');
        } },
    ],
  },

  /* ---------- 坐骑 · 雨夜的马棚 ---------- */
  {
    id: 'd_mount_rain', once: true, scenes: ['map', 'gate', 'plaza'],
    cond: (s) => !!ensure(s).mount && !ensure(s).story.flags.mount_rain,
    body: (s) => {
      const m = ensure(s).mount;
      const n = m ? m.name : '它';
      return `半夜落雨，你起来查看洞府漏不漏，路过马棚，看见${n}站在棚里——身子往边上挪了挪，把檐下最干的那块地方空了出来。`;
    },
    title: '雨夜的马棚',
    opts: [
      { t: '在檐下陪它站一会儿',
        res: '雨打棚顶，你靠着它站着。它尾巴扫了扫，像在赶什么，又像在招呼你。雨停了你才回去，肩头是湿的。',
        fx: (s) => {
          mark(s, 'mount_rain'); gainMerit(s, 2);
          log(s, 'bond', '雨夜你起来添草，它在棚里给你挪出一块干的地方。');
        } },
      { t: '给它把草料添满再睡',
        res: '你添了双份的草。它低头吃，你回去睡你的。第二天槽是空的，草料一点没剩。',
        fx: (s) => {
          mark(s, 'mount_rain'); gainMerit(s, 1);
          log(s, 'deed', '雨夜你给坐骑添了双份的草。');
        } },
    ],
  },

  /* ---------- 凡间 · 山门外求药的人 ---------- */
  {
    id: 'd_village', once: true, scenes: ['gate', 'plaza', 'map'],
    cond: (s) => {
      const l = ensure(s);
      return (l.bag.pill || 0) > 0 && !l.story.flags.d_village;
    },
    body: '一个汉子在山门外等了两天，声音都哑了：村里孩子烧得说胡话，求一粒丹。执事房按规矩不给——丹药不外流。他看见你，又跪下去。',
    title: '山下有人上来',
    opts: [
      { t: '把自己袋里的丹给他',
        res: '你把袋里那粒塞给他。他磕了个头，你扶不住，只好由他磕完。他跑下山的时候，比来时快得多。',
        fx: (s) => {
          const l = ensure(s);
          l.bag.pill = Math.max(0, (l.bag.pill || 0) - 1);
          mark(s, 'd_village');
          gainMerit(s, 8); karma(s, -1);
          keep(s, 'd_pill', '救过孩子的一粒丹', '山门外那个汉子的孩子，是它救的。');
          log(s, 'deed', '你把自己的丹给了山门外求药的人。');
        } },
      { t: '下山亲自看一趟',
        res: '你下去看了一趟：是时疫，不重。你留了方子，教他们熬。走时全村送到村口，那孩子已经能追着狗跑了。',
        fx: (s) => {
          const l = ensure(s);
          l.bag.pill = Math.max(0, (l.bag.pill || 0) - 1);
          mark(s, 'd_village');
          gainMerit(s, 5); gainWu(s, 1, '你在山下村子里留了一张方子，救了一场时疫。');
          karma(s, -1);
          log(s, 'deed', '你下山替村里孩子看了一场时疫。');
        } },
      { t: '把话带到执事房，按规矩办',
        res: '你把话带到了。执事摇头，汉子在山门外又站了一天，走了。你后来路过山门，总觉得那儿少点什么。',
        fx: (s) => {
          mark(s, 'd_village');
          karma(s, 1); gainMerit(s, 1);
          log(s, 'deed', '山门外求药的人空手走了，你按规矩没给。');
        } },
    ],
  },

  /* ---------- 凡间 · 同门捎回的酒 ---------- */
  {
    id: 'd_wine', once: true, scenes: ['plaza', 'map', 'library', 'alchemy'],
    cond: (s) => realmIndex(s) >= 1 && !ensure(s).story.flags.d_wine,
    body: '一个下山办事的同门回来了，给你捎了壶酒：「山下酒坊酿的。掌柜说修行人不喝这个，我说未必。」酒壶用旧布裹着，壶口塞着木塞，布角渗出一点酒气，在门槛边散开。他鞋上全是泥，肩头还落着半片干树叶，站在门外没进来。',
    title: '捎回来的酒',
    opts: [
      { t: '请他进来喝一杯',
        res: '你们在檐下喝到月出。他说山外的路修了，说谁成亲了，说谁没了。都是小事，你听得很认真——山里待久了，这些小事比什么都金贵。',
        fx: (s) => {
          mark(s, 'd_wine');
          gainWu(s, 1); gainMerit(s, 2);
          log(s, 'deed', '同门捎回一壶酒，你们在檐下喝到月出。');
        } },
      { t: '收下，改日再喝',
        res: '你把酒搁在架上。后来换洞府、渡劫、搬过三次家，它一直没开——有些日子，是要留着过的。',
        fx: (s) => {
          mark(s, 'd_wine');
          gainMerit(s, 1);
          keep(s, 'd_wine_jar', '没开的那壶酒', '同门捎来的酒，你一直没舍得开。');
          log(s, 'deed', '同门捎回一壶酒，你收着没喝。');
        } },
    ],
  },

  /* ---------- 离开之后 · 丹房捎回来的半页纸 ---------- */
  {
    id: 'd_chen_letter', once: true, scenes: ['alchemy', 'plaza', 'map'],
    cond: (s) => isGone(ensure(s), 'chen') && !ensure(s).story.flags.d_chen_letter,
    body: '新管事在丹房门口叫住你，递过一个油纸包，纸角被摩得发亮：「后山那位托人带回来的。也没写给谁。」里面是半页火候纸，字很硬，最后一行是：「火先小后大，人也一样——这一句你早晚会懂。」油纸包上系着细麻绳，绳结打得很紧，纸角折了又压平，边上有几道指印。新管事把包递过来时，手在包上按了按，才松开。',
    title: '后山捎回来的半页纸',
    opts: [
      { t: '收进册子',
        res: '你把半页纸夹在自己的册子里，跟原来那本搁在一起。两本册子，一种字。',
        fx: (s) => {
          mark(s, 'd_chen_letter'); gainWu(s, 1);
          keep(s, 'd_chen_page', '半页火候纸', '陈执事后山捎回来的。字很硬，最后一行像是写给谁的。', '陈执事');
          log(s, 'omen', '陈执事从后山捎回半页火候纸，上面只有火候，没有名字。');
        } },
      { t: '让新管事转回去一句',
        res: '你说：「替我说一句，我明白了。」新管事点点头，也不知道他会不会带到。',
        fx: (s) => {
          mark(s, 'd_chen_letter'); gainMerit(s, 3);
          log(s, 'omen', '你让新管事替你说了一句：火先小后大，我明白了。');
        } },
    ],
  },

  /* ---------- 离开之后 · 石阶上的剑穗 ---------- */
  {
    id: 'd_zhao_sash', once: true, goneOk: true, scenes: ['gate', 'plaza', 'sword'],
    cond: (s) => isGone(ensure(s), 'zhao') && !ensure(s).story.flags.d_zhao_sash,
    body: '有人在石阶上捡到一枚剑穗，拿给你看：「是不是你的？」不是。可你认得——那年大比，赵阈坐在石栏上把它甩来甩去，说这东西硌手。剑穗的线头磨得起毛，结上沾着一点旧血，穗子底下坠着一枚很小的铜扣。石阶缝里卡着几根断穗，颜色和这一枚一样，被雨泡得发暗。',
    title: '石阶上的剑穗',
    opts: [
      { t: '收下来',
        res: '你把剑穗系在自己剑柄上。它比看上去旧，结得很松——像是从来不打算系紧的人打的结。',
        fx: (s) => {
          mark(s, 'd_zhao_sash'); gainWu(s, 1);
          keep(s, 'd_zhao_sash', '石阶上捡的剑穗', '赵阈下山时落在石阶上的。他没回来取。', '赵阈');
          log(s, 'omen', '赵阈下山后，石阶上留着一枚剑穗。你收下了。');
        } },
      { t: '挂回石栏',
        res: '你把它挂回石栏原来的位置。风一吹，穗子动了动，像那边还坐着个人。',
        fx: (s) => {
          mark(s, 'd_zhao_sash'); gainMerit(s, 2);
          log(s, 'deed', '你把赵阈的剑穗挂回了石栏。');
        } },
    ],
  },

  /* ---------- 离开之后 · 孤峰下没人烧的纸 ---------- */
  {
    id: 'd_laozu_paper', once: true, scenes: ['tribulation', 'map', 'gate'],
    cond: (s) => isGone(ensure(s), 'laozu') && !ensure(s).story.flags.d_laozu_paper,
    body: '孤峰下那堆纸没人烧了。你下山买了两刀，蹲在原来的位置点火。火苗蹿起来的时候，你才想起来：他烧了一辈子，没给自己烧过。火苗舔着纸边，灰片打着旋往坡下飘，石头边压着几块旧纸灰，硬的没烧透。你蹲得腿发麻，膝盖里的旧伤被山风吹得发酸。',
    title: '孤峰下的纸',
    opts: [
      { t: '替他把纸烧完',
        res: '烧到半夜，纸灰积了一小堆。你把灰拢起来，堆在他常坐的那块石头旁边。',
        fx: (s) => {
          mark(s, 'd_laozu_paper'); gainMerit(s, 6); karma(s, -1);
          log(s, 'deed', '守台老人死后，孤峰下的纸没人烧。你替他把两刀纸烧完了。');
        } },
      { t: '坐一会儿就走',
        res: '你在石头边坐了一会儿。风把没烧透的纸翻起来，你伸手压住，等它自己灭。',
        fx: (s) => {
          mark(s, 'd_laozu_paper'); gainWu(s, 1); gainMerit(s, 2);
          log(s, 'omen', '你在孤峰下坐了一会儿，看那堆纸自己烧完。');
        } },
    ],
  },
];
