/* 灵墟 · 路线的第二层：同一件事，四条路各有各的做法
 * ------------------------------------------------------------
 * 「修行路线」（data_way.js 的 sword/dan/fu/body）原来只影响被动数值，
 * 玩家做选择时感觉不到自己已经站在某条路上。这里不改原卡的正文，
 * 也不动原选项：只在卡下面多给一条「只有这条路才看得见」的做法，
 * 让同一个路口在不同周目里真的不一样。
 *
 * 写法：
 *   WAY_FLAVOR[cardId] = [ { way, cond, t, res, fx } ]
 *   - way：只作 UI 记号（按钮后面加「剑修」小签），真正门控靠 cond
 *   - fx 里一律走 life.js 的 helper：addIntent / addSecBonus / addTribBoost /
 *     addSpanYears。单位在这些 helper 里统一（secBonus 存小数，参数按成写），
 *     别在这张表里直接写 l.secBonus += 3 —— 那会变成 ×4。
 *
 * 这些选项排在原选项之后：默认的高亮仍然给原卡的第一项，路线只是多一个
 * 「我这一世是这样活的」的说法。
 */
import {
  ensure,
  gainMerit,
  spend,
  addItem,
  hasItem,
  takeItem,
  addFavor,
  addIntent,
  addSecBonus,
  addTribBoost,
  addSpanYears,
} from './life.js';

const log = (s, kind, text, npc) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text, npc: npc || null });
};

/** 只有选了这条路才出现的选项。 */
const on = (way, o) => ({ ...o, way, cond: (s) => ensure(s).way === way && (!o.cond || o.cond(s)) });

export const WAY_FLAVOR = {
  /* ---------------- 早年：路还没选，但已经能看出往哪边长 ---------------- */
  y_moon: [
    on('sword', {
      t: '对着月亮练剑',
      res: '没人教过你这一式。你把剑举到月亮和影子中间，练到手腕发酸。',
      fx: (s) => {
        addIntent(s, 1);
        gainMerit(s, 2);
        log(s, 'deed', '月下没人，你对着影子练了半宿剑。');
      },
    }),
    on('body', {
      t: '在月下站桩到天亮',
      res: '露水顺着领口进去。天亮时你收了势，膝盖没有抖。',
      fx: (s) => {
        addSpanYears(s, 1);
        log(s, 'deed', '你在月下站了一夜桩，天亮时膝盖没有抖。');
      },
    }),
  ],
  y_thunder: [
    on('sword', {
      t: '拔剑，对着云站到雷停',
      res: '雷在别的山头上滚。你的剑尖对着它，一直没有落下去。',
      fx: (s) => {
        addIntent(s, 2);
        log(s, 'deed', '你站在渡劫台上，拔剑对着云里的雷，站到雷停。');
      },
    }),
    on('fu', {
      t: '在台上画一道引雷符',
      res: '笔画到一半，云里亮了一下。你画完了，雷没有下来。',
      fx: (s) => {
        addTribBoost(s, 0.02);
        gainMerit(s, 2);
        log(s, 'deed', '你在渡劫台上画了一道引雷符。云亮了，雷没有下来。');
      },
    }),
  ],
  y_snow: [
    on('dan', {
      t: '煮一壶药茶',
      res: '雪落在壶盖上化了。茶很苦，你一口一口喝完。',
      fx: (s) => {
        addSecBonus(s, 1);
        log(s, 'deed', '初雪那天，你煮了一壶药茶，一个人喝完。');
      },
    }),
    on('fu', {
      t: '在雪上画一道符',
      res: '雪面留不住墨。你画完，风一吹就没了，可你记得每一笔。',
      fx: (s) => {
        addTribBoost(s, 0.01);
        log(s, 'deed', '你在初雪的雪面上画了一道符，风一吹就没了。');
      },
    }),
  ],
  y_borrow: [
    on('dan', {
      t: '把自己那株也给他',
      cond: (s) => hasItem(s, 'herb', 2),
      res: '他捧着两株药，站了一会儿才走。你没说第二年不用还。',
      fx: (s) => {
        takeItem(s, 'herb', 1);
        addFavor(s, 'shen', 2);
        addSecBonus(s, 1);
        log(s, 'bond', '同门来借药，你把最后两株分了一株给他。', 'shen');
      },
    }),
  ],
  y_oldman: [
    on('body', {
      t: '把柴接过来，替他背一程',
      res: '柴比看上去沉。老人空着手走在前头，几次回头看你。',
      fx: (s) => {
        gainMerit(s, 4);
        addSpanYears(s, 1);
        log(s, 'deed', '你替一个背柴的老人把柴背下了山。');
      },
    }),
  ],

  /* ---------------- 主线前后的常客 ---------------- */
  e_letter: [
    on('fu', {
      t: '先给信画一道符',
      res: '符贴上去，信纸自己展开了一角。你才拆的封。',
      fx: (s) => {
        addTribBoost(s, 0.01);
        ensure(s).wu += 1;
        log(s, 'omen', '一封落款在十年后的信，你先给它画了一道符。');
      },
    }),
  ],
  e_nameless: [
    on('sword', {
      t: '先以剑意压住它',
      res: '你的剑还没出鞘，石缝里那柄先震了一下，然后安静了。',
      fx: (s) => {
        addIntent(s, 2);
        gainMerit(s, 3);
        log(s, 'deed', '石缝里的无名剑动了，你先用剑意把它压住，才伸手。');
      },
    }),
  ],
  e_stele: [
    on('sword', {
      t: '把碑上的名字记进剑意里',
      res: '你没有拓。你站在碑前，把那一行一个一个字念进心里，念完才走。',
      fx: (s) => {
        addIntent(s, 1);
        gainMerit(s, 3);
        log(s, 'deed', '剑碑上的名字你一个一个字念进心里，没有拓。');
      },
    }),
    on('fu', {
      t: '拓完烧一道符',
      res: '符灰落在拓纸上，字反而更清楚了。',
      fx: (s) => {
        addTribBoost(s, 0.01);
        gainMerit(s, 2);
        log(s, 'deed', '你在剑碑前拓了字，又烧了一道符。');
      },
    }),
  ],

  /* ---------------- 中后期：位置、账、同辈 ---------------- */
  mid_count: [
    on('body', {
      t: '把这一年用来站桩',
      res: '你数着自己的脉站了一年。栏里那行字没变，你的腿比去年稳。',
      fx: (s) => {
        addSpanYears(s, 1);
        ensure(s).wu += 1;
        log(s, 'deed', '六十岁那年，你把一整年用来站桩，数自己的脉。');
      },
    }),
    on('dan', {
      t: '在丹房守一夜旧火',
      res: '火压得很低。你守到天亮，炉壁上的旧裂纹一道也没动。',
      fx: (s) => {
        addSecBonus(s, 2);
        log(s, 'deed', '六十岁那年，你在丹房守了一夜旧火。');
      },
    }),
  ],
  mid_grave: [
    on('sword', {
      t: '在碑前把剑拔出来，又插回去',
      res: '剑入土的时候没有声音。你站直的时候，忽然想起他二十岁那年的样子。',
      fx: (s) => {
        addIntent(s, 1);
        gainMerit(s, 2);
        log(s, 'omen', '同门的新坟前，你把剑拔出来又插了回去。');
      },
    }),
    on('body', {
      t: '替他站完那炷香',
      res: '香烧到一半风大了。你侧身挡着，一直站到香灭。',
      fx: (s) => {
        gainMerit(s, 4);
        log(s, 'bond', '同门的新坟前，你替他站完了那炷香。');
      },
    }),
  ],
  mid_shishu: [
    on('sword', {
      t: '带他去剑冢认一柄剑',
      res: '他在那排旧剑前站了很久，最后挑了最不起眼的一柄。你说：眼力还行。',
      fx: (s) => {
        addIntent(s, 1);
        addFavor(s, 'xiao', 1);
        log(s, 'bond', '你带叫你师叔的小辈去剑冢，认了一柄剑。', 'xiao');
      },
    }),
  ],
  mid_new_head: [
    on('dan', {
      t: '用一炉丹换这趟差事',
      res: '新掌门收了丹，差事另派了人。他没说为什么，你也没问。',
      fx: (s) => {
        addSecBonus(s, 1);
        gainMerit(s, 2);
        log(s, 'deed', '新掌门派差事，你用一炉丹换掉了这一趟。');
      },
    }),
    on('sword', {
      t: '提剑去议事',
      res: '你把剑放在桌角，没有出鞘。议事散得比平时快。',
      fx: (s) => {
        addIntent(s, 2);
        ensure(s).karma += 1;
        log(s, 'evil', '新掌门议事，你提剑去了，剑放在桌角。');
      },
    }),
  ],
  mid_dongfu: [
    on('body', {
      t: '选最靠山壁那块，自己凿',
      res: '你凿了三个月。石壁很硬，凿完的那间屋子，冬天不冷。',
      fx: (s) => {
        addSpanYears(s, 2);
        gainMerit(s, 6);
        log(s, 'deed', '你没有划那块平地，自己在山壁上凿了一间屋子。');
      },
    }),
    on('fu', {
      t: '在洞口布一道阵',
      res: '阵线埋在土里，看不出。下雨的时候，洞口那块地总是干的。',
      fx: (s) => {
        addTribBoost(s, 0.01);
        gainMerit(s, 4);
        log(s, 'deed', '你在洞府门口布了一道阵。下雨时洞口那块地总是干的。');
      },
    }),
  ],
  mid_ask_me: [
    on('dan', {
      t: '给他一炉丹，抵那枚玉',
      res: '他把丹收下，玉没有拿走。他说师父欠的是玉，不是丹；可他还是走了。',
      fx: (s) => {
        addSecBonus(s, 1);
        gainMerit(s, 3);
        log(s, 'deed', '来讨师父旧账的年轻人，你给了一炉丹抵那枚玉。');
      },
    }),
    on('fu', {
      t: '替师父烧一道符',
      res: '符烧到一半，年轻人先跪下了。他说，这一脉还认人。',
      fx: (s) => {
        addTribBoost(s, 0.01);
        gainMerit(s, 4);
        log(s, 'bond', '来讨旧账的年轻人，你替师父烧了一道符。');
      },
    }),
  ],
  mid_herb_sign: [
    on('dan', {
      t: '自己开一小块药圃（−2 年）',
      cond: (s) => ensure(s).year < (ensure(s).span || 80) - 6,
      res: '你把种子按行距埋好，插上木牌。第二年，木牌歪了，药没歪。',
      fx: (s) => {
        spend(s, 2);
        addSecBonus(s, 2);
        addItem(s, 'herb', 2);
        log(s, 'deed', '你自己开了一小块药圃，种子按行距埋好。');
      },
    }),
    on('body', {
      t: '徒手去后山采',
      res: '石头把手背划了一道。你背回来的药，比药圃领的多。',
      fx: (s) => {
        addItem(s, 'herb', 2);
        gainMerit(s, 2);
        log(s, 'deed', '没有牌子，你徒手去后山采了两株药。');
      },
    }),
  ],
  mid_own_furnace: [
    on('dan', {
      t: '用自己这口炉开一炉',
      cond: (s) => hasItem(s, 'herb', 2),
      res: '炉子又裂了一道，丹成了。你把丹放在掌心看了一会儿。',
      fx: (s) => {
        takeItem(s, 'herb', 2);
        addItem(s, 'pill', 1);
        addSecBonus(s, 2);
        log(s, 'deed', '你在自己那口废炉上开了一炉，炉子又裂了一道，丹成了。');
      },
    }),
    on('fu', {
      t: '给炉子贴一道镇火符',
      res: '符贴在裂口上。后来炉子再没炸过，符也没掉。',
      fx: (s) => {
        addTribBoost(s, 0.01);
        gainMerit(s, 3);
        log(s, 'deed', '你给后院那口废炉贴了一道镇火符。');
      },
    }),
  ],
  mid_young_ask: [
    on('sword', {
      t: '握着剑，教他一式',
      res: '他学得慢。你没有催，让他把那一式空走了三十遍。',
      fx: (s) => {
        addIntent(s, 1);
        addFavor(s, 'xiao', 1);
        log(s, 'bond', '有个小辈问你当年怎么熬过来的。你握着剑教了他一式。', 'xiao');
      },
    }),
    on('dan', {
      t: '让他闻一闻炉火',
      res: '他凑近炉口，被热气逼得退了半步。你说：记住这个味儿。',
      fx: (s) => {
        addSecBonus(s, 1);
        log(s, 'deed', '有个小辈问你当年怎么熬过来的。你让他闻了闻炉火。');
      },
    }),
    on('fu', {
      t: '教他画一笔',
      res: '他画歪了。你说歪的也算，先学会把最后一笔画完。',
      fx: (s) => {
        addTribBoost(s, 0.01);
        log(s, 'deed', '有个小辈问你当年怎么熬过来的。你教他画了一笔符。');
      },
    }),
    on('body', {
      t: '让他站半个时辰桩',
      res: '他站了一炷香就抖。你说：我当年站了三年。他信了。',
      fx: (s) => {
        addSpanYears(s, 1);
        log(s, 'deed', '有个小辈问你当年怎么熬过来的。你让他站了半个时辰桩。');
      },
    }),
  ],
  mid_last_friend: [
    on('sword', {
      t: '把磨了半辈子的剑给他看',
      res: '他摸了摸剑脊上的豁口，说：你磨得比我好。你们没有换东西。',
      fx: (s) => {
        addIntent(s, 1);
        addFavor(s, 'qingwu', 2);
        log(s, 'bond', '最后一个旧人要走，你把磨了半辈子的剑给他看。', 'qingwu');
      },
    }),
    on('dan', {
      t: '给他一颗丹',
      cond: (s) => hasItem(s, 'pill', 1),
      res: '他收下，没有当场吃。走到山门口，又回头朝你抬了抬手。',
      fx: (s) => {
        takeItem(s, 'pill', 1);
        addSecBonus(s, 1);
        addFavor(s, 'qingwu', 3);
        log(s, 'bond', '最后一个旧人要走，你给了他一颗丹。', 'qingwu');
      },
    }),
  ],
  mid_own_grave: [
    on('fu', {
      t: '在碑上贴一道符',
      res: '符贴上去，风一吹就卷。你按住它，按了很久。',
      fx: (s) => {
        addTribBoost(s, 0.01);
        gainMerit(s, 2);
        log(s, 'omen', '你给自己那块空坟的碑上贴了一道符。');
      },
    }),
    on('body', {
      t: '把那块地踩实',
      res: '你用脚把石灰圈里的土踩了一遍，踩得很平。',
      fx: (s) => {
        addSpanYears(s, 1);
        gainMerit(s, 3);
        log(s, 'omen', '你把自己那块空坟的地踩实了。');
      },
    }),
  ],
  mid_own_name: [
    on('sword', {
      t: '名号里带一个「剑」字',
      res: '谱牒师写得很慢。写完抬头看你一眼，说这号没人用过。',
      fx: (s) => {
        addIntent(s, 2);
        gainMerit(s, 4);
        log(s, 'omen', '你给自己立的号里带一个「剑」字。');
      },
    }),
    on('dan', {
      t: '名号里带一个「炉」字',
      res: '谱牒师笑了，说这号听着有烟火气。刻碑的人不认识那个字，问了三回。',
      fx: (s) => {
        addSecBonus(s, 1);
        gainMerit(s, 3);
        log(s, 'omen', '你给自己立的号里带一个「炉」字。');
      },
    }),
  ],
  mid_ancestor: [
    on('sword', {
      t: '受了拜，回剑冢站一夜',
      res: '剑冢里没人。你站在那块被磨薄的石头旁边，站到天亮。',
      fx: (s) => {
        addIntent(s, 2);
        log(s, 'deed', '受了三十个后辈的拜，你回剑冢站了一夜。');
      },
    }),
    on('body', {
      t: '受拜时没有弯腰',
      res: '三十个人起身的时候，你站得比他们直。有人小声说：老祖的背真直。',
      fx: (s) => {
        addSpanYears(s, 2);
        gainMerit(s, 3);
        log(s, 'omen', '三十个后辈拜你为老祖，你受了，没有弯腰。');
      },
    }),
  ],

  /* ---------------- 故人线：同一个回响，四条路的答法 ---------------- */
  c_herb_leave: [
    on('dan', {
      t: '把采药的法子留给他',
      res: '你在纸上画了半页药图，标了哪几处坡上长什么。他折好，塞进怀里。',
      fx: (s) => {
        addSecBonus(s, 1);
        addFavor(s, 'shen', 2);
        log(s, 'bond', '同门要下山，你把采药的法子画了半页给他。', 'shen');
      },
    }),
  ],
  c_boy_stand: [
    on('body', {
      t: '把他背上山（−1 年）',
      res: '你背着他走了大半日。到了山上，他一句话没说，先把你扶住。',
      fx: (s) => {
        spend(s, 1);
        gainMerit(s, 6);
        addFavor(s, 'shen', 2);
        log(s, 'bond', '查私账那回，你把那个年轻人背上了山。', 'shen');
      },
    }),
    on('sword', {
      t: '背着他走，剑挂在腰上',
      res: '剑柄硌着他的腿。他一路没喊，到了地方才说：师兄，你的剑真沉。',
      fx: (s) => {
        addIntent(s, 1);
        gainMerit(s, 4);
        log(s, 'bond', '查私账那回，你背着那个年轻人走，剑挂在腰上。', 'shen');
      },
    }),
  ],
  c_seed_harvest: [
    on('dan', {
      t: '用丹火催一催',
      res: '火压得极低，绕着那株白的转了半圈。第二天，叶背的细毛更密了。',
      fx: (s) => {
        addItem(s, 'herb', 2);
        addSecBonus(s, 2);
        log(s, 'deed', '你用丹火催了催自己种的那株白药。');
      },
    }),
  ],
  c_grave_line: [
    on('sword', {
      t: '把剑插在坟前',
      res: '剑入土三寸。你走的时候没有拔，第二年路过，它还在。',
      fx: (s) => {
        addIntent(s, 1);
        gainMerit(s, 3);
        log(s, 'omen', '你把剑插在自己那块空坟前，没有拔。');
      },
    }),
  ],
  c_tablet_incense: [
    on('fu', {
      t: '替他画一道引路符',
      res: '符烧成灰，落在牌位前的香灰上。你听见楼下有人合上了书。',
      fx: (s) => {
        addTribBoost(s, 0.01);
        gainMerit(s, 3);
        log(s, 'bond', '你在自己牌位前烧了一道引路符。');
      },
    }),
  ],
  c_wine_open: [
    on('fu', {
      t: '在酒坛上贴一道符',
      res: '符贴上，泥缝里的气就不跑了。你没有开，酒还在。',
      fx: (s) => {
        addTribBoost(s, 0.01);
        gainMerit(s, 2);
        log(s, 'omen', '那壶封口裂了的酒，你贴了一道符，没有开。');
      },
    }),
  ],
};