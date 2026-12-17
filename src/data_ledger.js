/* ===== 因果账 =====
 * 一件事做下去，不是当场结算完就没了。
 * 借钱、救人、结仇，都记成一本账；到了日子，人和事自己找上门。
 *
 * 三种账：
 *   欠（debt）  你欠别人的：到期要还，还不上就记业。
 *   恩（favor） 别人欠你的：到期可以收，也可以免。
 *   仇（grudge）他记着你：到期会来，躲不躲得掉看你怎么选。
 *   约（pact）  说好要办的：到期没办，关系就淡一层。
 *
 * 每一条链都是「一件开头 + 两次回响」：
 *   开头在普通事件池里出现，选完记下一笔；
 *   第一次回响把账收一半，同时把下一笔挂上；
 *   第二次回响才是这条线真正的句号。
 */
import {
  ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor, spend,
  addSpanYears, addTribBoost, addIntent,
} from './life.js';

const y = (s) => ensure(s).year;
const nm = (e) => (e && (e.name || (e.who ? e.who : '那个人'))) || '那个人';
const next = (s, e, patch) => ledgerAdd(s, {
  // 与开头卡同前缀，账本里一眼看得出是同一条线
  id: `lg_${e.chain}_${e.who || 'x'}_${(patch.stage || 1) + 1}`,
  chain: e.chain,
  kind: patch.kind || 'favor',
  who: e.who,
  name: e.name,
  amount: patch.amount || 1,
  due: y(s) + (patch.years || 8),
  scene: e.scene || 'any',
  note: patch.note,
  stage: patch.stage || 1,
  // 回响还跟着原来那一支走；不分岔的老链这里就是 null
  branch: patch.branch !== undefined ? patch.branch : e.branch,
});

/* =============================== 开头 =============================== */

export const LEDGER_OPENERS = [
  {
    id: 'lg_lend_open', once: true, sig: true,
    scenes: ['gate', 'plaza', 'map', 'library'],
    ageMin: 20, ageMax: 55,
    title: '六块灵石',
    body: '沈三在广场边等你，鞋上全是泥。他张了几次嘴，才说：山下家里出了事，想借六块灵石。他说三年，最多六年，一定还。沈三鞋帮裂了口，里面塞着干草，手指在衣角上蹭了半天。道旁有人收摊，木轮碾过石板，他往旁边让了半步，又把右手缩回袖里，一直没抬头。沈三接过灵石，用一块旧布包了三层，塞进怀里，又伸手按了按，怕它滑出来。广场边的石阶上落着一层细灰，他靴尖在灰里蹭出一道印，转身走时没回头，只把手抬了一下。道旁收摊的老人正把最后一屉炊饼倒进竹筐，热气扑在他肩上，他让得慢了半步，肩头沾了一点白面。走出十几步，他又停下来，把袖口里露出的半截草绳塞回去，弯腰系了系鞋带。鞋带是麻的，断过一截，打了个死结。远处丹房的钟敲了一声，广场上的人陆续往山门那头走。他站在人群边上，等那阵脚步声过去，才往山下走。走到山门那道石槛前，回头看了一眼，见你还站在原地，便点了点头，把布包往怀里又按了按。',
    opts: [
      {
        t: '借他六块',
        ledger: 1,
        res: '你把六块灵石数给他。他接过去，手有点抖，说：我记着。',
        cond: (s) => (ensure(s).lingshi || 0) >= 6,
        fx: (s) => {
          addLingshi(s, -6);
          ledgerAdd(s, {
            id: 'lg_lend_shen', chain: 'lend', kind: 'debt', who: 'shen', name: '沈三',
            amount: 6, due: y(s) + 6, scene: 'gate',
            note: '借给沈三六块灵石，说好六年内还',
          });
        },
      },
      {
        t: '把手里的都给他',
        ledger: 1,
        res: '你把袋底翻出来，一共没几块。他愣了一下，还是收下了。',
        cond: (s) => (ensure(s).lingshi || 0) > 0,
        fx: (s) => {
          // 说「都给他」就真的都给他。原来压在 6 块以上，身上有 30 块时
          // 这一项和「借他六块」一模一样，两个按钮点哪个都没区别。
          const n = ensure(s).lingshi || 0;
          addLingshi(s, -n);
          addFavor(s, 'shen', 4);
          ledgerAdd(s, {
            id: 'lg_lend_shen', chain: 'lend', kind: 'debt', who: 'shen', name: '沈三',
            amount: n, due: y(s) + 6, scene: 'gate',
            note: `借给沈三 ${n} 块灵石，说好六年内还`,
          });
        },
      },
      {
        t: '说手头也紧',
        res: '他没再说什么，点点头走了。你看着他的背影，觉得那六块灵石其实拿得出来。',
        fx: (s) => {
          addFavor(s, 'shen', -6);
          log(s, 'omen', '沈三来借灵石，你说手头也紧。', 'shen');
        },
      },
    ],
  },
  {
    id: 'lg_med_open', once: true, sig: true,
    scenes: ['alchemy', 'map', 'gate'],
    ageMin: 18, ageMax: 60,
    title: '炉边那碗药',
    body: '你被药气呛得咳了一声。陈执事没抬头，从炉边端过一碗黑药，说：喝了。你问多少钱，他把账本翻到空白一页，笔尖停着：先记着，等你炼出一炉像样的丹再还。碗沿烫手，药苦得你皱眉。碗边搁着一只缺口的木勺，药面上浮着一点黑沫。陈执事的账本页角卷起，笔杆上刻着一个小字，他等你答话。炉膛里的火低了一寸。药碗底下压着一角旧方子，纸边卷起，上头写着三味药，最末一味的墨被水洇开了。陈执事把方子抽出来，折了两折，塞回账本夹层里，才把账本合上。炉台边的铜勺磕在碗沿，响了一声；他伸手把勺柄转到里侧，免得被路过的人碰掉。丹房外有人挑水经过，木桶碰着门槛，洒出半瓢水，在青石上洇出一片深色。陈执事看了一眼，没说话，拿抹布把那摊水往门外赶。药柜最下层还有半包炭，袋口用麻绳扎着，绳头磨得起了毛。窗纸外头天还没亮透，炉膛里的火映在墙上，一跳一跳。',
    opts: [
      {
        t: '端起来喝了（欠一碗药钱）',
        ledger: 1,
        res: '你一口气喝完。陈执事把那页写上几个字，推到一边，像什么也没发生。',
        fx: (s) => {
          addFavor(s, 'chen', 4);
          ledgerAdd(s, {
            id: 'lg_med_chen', chain: 'med', kind: 'pact', who: 'chen', name: '陈执事',
            amount: 1, due: y(s) + 8, scene: 'alchemy',
            note: '欠陈执事一碗药钱，说好炼出一炉丹再还',
          });
        },
      },
      {
        t: '摸出灵石付了（−3 灵石）',
        res: '陈执事看了你一眼，把灵石收进抽屉。他说：记性好，是修仙的毛病。',
        cond: (s) => (ensure(s).lingshi || 0) >= 3,
        fx: (s) => {
          spendLingshi(s, 3);
          addFavor(s, 'chen', 8);
          gainMerit(s, 6);
          log(s, 'deed', '你在丹房付了那碗药钱。', 'chen');
        },
      },
      {
        t: '说不必，我自己熬',
        res: '你把碗推回去。陈执事哦了一声，低头去看炉火。那页账没写，火却噼啪响了一下。',
        fx: (s) => {
          addFavor(s, 'chen', -5);
          log(s, 'omen', '陈执事端来的药，你没喝。', 'chen');
        },
      },
    ],
  },
  {
    id: 'lg_night_open', once: true, sig: true,
    scenes: ['forest', 'map', 'gate'],
    ageMin: 20, ageMax: 60,
    title: '替他守一夜',
    body: '裴七从山下回来，鞋底磨穿了。他说要去后坡取一样东西，天亮前准回，又怕林子里有人看见他空着的火堆。他没把话说完，只把那半块冷馒头塞给你。裴七的头发上沾着露水，肩上还落着一片干叶，火堆里只剩几根柴。他说完转身要走，又停下来，把地上的木棍踢到火堆边。他把那半块馒头又往你手里推了推。后坡传来两声鸟叫。火堆边的石头被烤得发烫，裴七把水囊放在石头上，囊口没塞紧，漏出一点水，滋滋地冒白气。他走之前，把剑解下来靠在树根，剑鞘上的旧布条在风里飘。林子里有虫子叫，忽远忽近，后坡的树影压得很低，露出一小块灰白的天。裴七的鞋底磨穿的地方，露出半截脚趾，他往火边缩了缩，又起身把散落的柴拢成一堆。他从怀里摸出一小块盐巴，用叶子包着，放在火堆边，说天亮回来就着水喝。远处有石头滚下坡的声音，停了停，又响了一下。他临走把那盏没点的灯挂在树枝上，灯罩破了个口，风一吹就晃。',
    opts: [
      {
        t: '替他守到天亮（−1 年）',
        ledger: 1,
        res: '你坐到火堆旁。林子里有风，有兽，有一整夜没说完的话。天亮时裴七回来，看见你没走，愣了一下。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'peiqi', 10);
          ledgerAdd(s, {
            id: 'lg_night_peiqi', chain: 'night', kind: 'favor', who: 'peiqi', name: '裴七',
            amount: 1, due: y(s) + 6, scene: 'forest',
            note: '你替裴七守了一夜，他说回来还',
          });
        },
      },
      {
        t: '陪他一起去',
        res: '你跟着他上了后坡。东西取到了，两个人一路没说话。回来时火堆早灭了，裴七说：算你陪我走了一趟。',
        fx: (s) => {
          addFavor(s, 'peiqi', 8);
          gainMerit(s, 8);
          log(s, 'deed', '你陪裴七上后坡取东西。', 'peiqi');
        },
      },
      {
        t: '说我也有事',
        res: '裴七点头，把火堆拨小了些。你走出去很远，回头还看得见那一点光。',
        fx: (s) => {
          addFavor(s, 'peiqi', -6);
          log(s, 'omen', '裴七请你守一夜，你说自己有事。', 'peiqi');
        },
      },
    ],
  },
  {
    id: 'lg_save_open', once: true, sig: true,
    scenes: ['forest', 'map'],
    ageMin: 22, ageMax: 60,
    title: '雾林里有人喊',
    body: '雾林深处传来一声喊。你循声过去，小满被一棵倒下的树压住了腿，脸白得像纸。她看见你，先是愣了一下，然后没喊救命，只说：别告诉执事。她腿边的草被压平了一片，鞋底上沾着泥，手一直按着那棵树干。雾从林子里漫出来，她的嘴唇发白，说话时气息很短。她脚踝肿起一圈，裤腿被血和泥粘在皮肤上，动一下，牙就咬紧。',
    opts: [
      {
        t: '把她背出来（−1 年）',
        ledger: 1,
        res: '你把她背出雾林。她一路没吭声，到你放下她的时候，才说：我记着。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'xiao', 12);
          ledgerAdd(s, {
            id: 'lg_save_xiao', chain: 'save', kind: 'favor', who: 'xiao', name: '小满',
            amount: 1, due: y(s) + 4, scene: 'alchemy',
            note: '你在雾林里把小满背了出来',
          });
        },
      },
      {
        t: '回去喊人',
        res: '你跑回丹房喊人。他们来得很快，把小满抬走了。你站在雾里，听见自己的心跳。',
        fx: (s) => {
          gainMerit(s, 6);
          addFavor(s, 'xiao', 4);
          log(s, 'deed', '你在雾林里替小满喊来了人。', 'xiao');
        },
      },
      {
        t: '先顾自己',
        res: '你转身走了。雾很大，身后的喊声很快就听不见了。',
        fx: (s) => {
          addFavor(s, 'xiao', -8);
          log(s, 'evil', '你听见雾林里的喊声，走了。', 'xiao');
        },
      },
    ],
  },
  {
    id: 'lg_grudge_open', once: true, sig: true,
    scenes: ['sword', 'plaza', 'map'],
    ageMin: 24, ageMax: 65,
    title: '剑冢外的裴七',
    body: '裴七在剑冢外堵住你。「执事面前那句话，是你说的吧。」他没拔剑，手一直按在剑柄上。旁边站着几个人，都没走。裴七的剑鞘缠着旧布，手背上的旧疤绷得发白，旁边的人脚都站住了。风从剑冢里吹出来，带着铁锈味，路边的草叶一齐低下去。裴七的鞋底沾着剑冢里的黑泥，脚边几块碎石被踩进土里。他身后那几个人抱着胳膊，其中一个手里转着一截断剑穗，穗子上的线头散开，被风吹得扫过手腕。剑冢口的铁门半开着，门轴生锈，风一过就吱呀响一声。',
    opts: [
      {
        t: '当众把话说开',
        ledger: 1,
        res: '你把那天的话原原本本说了一遍。裴七听完，没接话，转身走了。旁边的人也没散。',
        fx: (s) => {
          addFavor(s, 'peiqi', -8);
          ledgerAdd(s, {
            id: 'lg_grudge_peiqi', chain: 'grudge', kind: 'grudge', who: 'peiqi', name: '裴七',
            amount: 1, due: y(s) + 5, scene: 'sword',
            note: '裴七认为你在执事面前驳了他的面子',
          });
        },
      },
      {
        t: '让一步',
        res: '你说那天是自己说重了。裴七看了你一会儿，手从剑柄上松开。',
        fx: (s) => {
          gainMerit(s, 8);
          addFavor(s, 'peiqi', 4);
          log(s, 'deed', '剑冢外，你给裴七让了一步。', 'peiqi');
        },
      },
      {
        t: '不理他',
        ledger: 1,
        res: '你从他身边走过去。身后有人低声笑了一下。你没回头。',
        fx: (s) => {
          addFavor(s, 'peiqi', -12);
          ledgerAdd(s, {
            id: 'lg_grudge_peiqi', chain: 'grudge', kind: 'grudge', who: 'peiqi', name: '裴七',
            amount: 2, due: y(s) + 4, scene: 'sword',
            note: '裴七把剑冢那件事记在了你身上',
          });
        },
      },
    ],
  },

  /* ---------- 剑：白棠借剑 ---------- */
  {
    id: 'lg_swordlend_open', once: true, sig: true,
    scenes: ['sword', 'plaza', 'map', 'gate'],
    ageMin: 21, ageMax: 60,
    title: '剑借我三天',
    body: '白棠在试剑坪外等你。她那柄剑断成两截，断口新得很。「大比在后天。」她把断剑往身后收了收，「你的剑，借我三天。」她没说不借会怎样。她脚边落着几片试剑坪的碎石，断剑的鞘还挂在腰间，绳结散了一半。她说话时没抬头，手按在断口上，指腹被刃口割出一道白痕。白棠的断剑鞘里塞着一截旧布，布角磨得发白，她一直在用拇指摁着那道裂缝。试剑坪边上的木架上挂着几柄练剑的剑，剑身上都有豁口。她腰间挂着一块比试的号牌，木牌上的漆掉了一半。断剑往袖子里塞时，袖口被断口划开一道细口子。',
    opts: [
      {
        t: '解下来给她',
        ledger: 1,
        res: '她接过去，掂了掂，说：比我的轻。转身就上了坪，没回头。',
        fx: (s) => {
          addFavor(s, 'baitang', 8);
          ledgerAdd(s, {
            id: 'lg_swordlend_baitang', chain: 'swordlend', kind: 'favor', who: 'baitang', name: '白棠',
            amount: 1, due: y(s) + 4, scene: 'sword', branch: 'lend',
            note: '大比前你把剑借给了白棠',
          });
          log(s, 'deed', '你把剑解下来给白棠，让她带上了试剑坪。', 'baitang');
        },
      },
      {
        t: '不借，陪她下山铸一柄（−1 年）',
        ledger: 1,
        res: '她愣了一下，把断剑收进袖子：「那就走。」',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'baitang', 10);
          ledgerAdd(s, {
            id: 'lg_swordlend_baitang', chain: 'swordlend', kind: 'favor', who: 'baitang', name: '白棠',
            amount: 2, due: y(s) + 6, scene: 'map', branch: 'forge',
            note: '你陪白棠下山，铸了一柄新剑',
          });
          log(s, 'deed', '你陪白棠下山，在铁匠铺里守了三天。', 'baitang');
        },
      },
      {
        t: '借，但大比后她得替你做一件事',
        ledger: 1,
        res: '她盯了你一会儿，说：「行。说好的事，我认。」',
        fx: (s) => {
          addFavor(s, 'baitang', 4);
          ledgerAdd(s, {
            id: 'lg_swordlend_baitang', chain: 'swordlend', kind: 'pact', who: 'baitang', name: '白棠',
            amount: 1, due: y(s) + 7, scene: 'sword', branch: 'deal',
            note: '你借剑给白棠，说好大比后她替你做一件事',
          });
          log(s, 'deed', '你把剑借给白棠，说好大比后她替你做一件事。', 'baitang');
        },
      },
    ],
  },

  /* ---------- 人情：溪边那只空篮子 ---------- */
  {
    id: 'lg_herbhelp_open', once: true, sig: true,
    scenes: ['map', 'forest', 'gate', 'alchemy'],
    ageMin: 20, ageMax: 55,
    title: '溪边那只空篮子',
    body: '青梧蹲在溪里洗药，篮子空着。她说妹妹在山下发热，丹房的丹要灵石，她拿不出。「你有丹吗？」她问得很轻，「没有就算了。」溪水把她膝前的石头打湿了，篮底的草绳散着，她的手指冻得发红。她问完，把空篮子往怀里收了收，眼睛看着水面，没再抬头。篮子底的草绳从洞里垂出来，在水面上漂着，她伸手拨了拨。',
    opts: [
      {
        t: '把身上的丹给她（−1 丹）',
        ledger: 1,
        cond: (s) => (ensure(s).bag.pill || 0) >= 1,
        res: '她接丹的时候手是湿的，怕把丹弄潮，先在衣襟上擦了两遍。',
        fx: (s) => {
          addItem(s, 'pill', -1);
          addFavor(s, 'qingwu', 12);
          gainMerit(s, 6);
          ledgerAdd(s, {
            id: 'lg_herbhelp_qingwu', chain: 'herbhelp', kind: 'favor', who: 'qingwu', name: '青梧',
            amount: 1, due: y(s) + 6, scene: 'map', branch: 'pill',
            note: '你给了青梧一颗丹，救她妹妹',
          });
        },
      },
      {
        t: '没有丹，把药给她（−2 药）',
        ledger: 1,
        cond: (s) => (ensure(s).bag.herb || 0) >= 2,
        res: '她把两株药裹进帕子里，说三副够煎，第三副她留着。',
        fx: (s) => {
          addItem(s, 'herb', -2);
          addFavor(s, 'qingwu', 6);
          gainMerit(s, 3);
          ledgerAdd(s, {
            id: 'lg_herbhelp_qingwu', chain: 'herbhelp', kind: 'favor', who: 'qingwu', name: '青梧',
            amount: 1, due: y(s) + 6, scene: 'map', branch: 'herb',
            note: '你没有丹，给了青梧两株药',
          });
        },
      },
      {
        t: '说下回带丹来',
        ledger: 1,
        res: '她笑了一下，说好。篮子还是空的。',
        fx: (s) => {
          addFavor(s, 'qingwu', 2);
          ledgerAdd(s, {
            id: 'lg_herbhelp_qingwu', chain: 'herbhelp', kind: 'pact', who: 'qingwu', name: '青梧',
            amount: 1, due: y(s) + 4, scene: 'map', branch: 'promise',
            note: '你答应下回给青梧带一颗丹',
          });
        },
      },
    ],
  },

  /* ---------- 因果：门边那颗丹 ---------- */
  {
    id: 'lg_jiangdan_open', once: true, sig: true,
    scenes: ['realm', 'map', 'forest', 'tribulation'],
    ageMin: 24, ageMax: 65,
    title: '门边那颗丹',
    body: '绛衣倚在秘境门口，从袖子里摸出一颗丹，托在掌心。「吃下去，这一关你能多撑几年。」她看着你，「不要灵石。你只要记着，欠我一条命。」她的指甲修得很短，掌心那道旧疤垂在丹丸旁边，鞋尖点了点门槛。秘境里吹出来的风带着湿气，她的袖口往后滑了一寸，露出腕上的红绳。她另一只手一直背在身后，这时露出来，攥着一只小瓷瓶，瓶口塞着旧布，晃了晃，里头有轻微的响声。石门边有一盏壁灯，灯油快见底，火苗贴着灯芯，把她的影子拉长在石壁上。',
    opts: [
      {
        t: '接过来，吃下去',
        ledger: 1,
        res: '丹化得很快，喉咙里只剩一点凉。她点点头，把这件事记下了。',
        fx: (s) => {
          addSpanYears(s, 4);
          addTribBoost(s, 0.03);
          addFavor(s, 'jiangyi', 8);
          ledgerAdd(s, {
            id: 'lg_jiangdan_jiangyi', chain: 'jiangdan', kind: 'pact', who: 'jiangyi', name: '绛衣',
            amount: 1, due: y(s) + 8, scene: 'realm', branch: 'eat',
            note: '你吃了绛衣一颗丹，欠她一条命',
          });
          log(s, 'deed', '你吃了绛衣给的丹。她说，你欠她一条命。', 'jiangyi');
        },
      },
      {
        t: '不吃，还给她',
        ledger: 1,
        res: '她把丹收回袖子里，笑意没变：「行。你记着今天。」',
        fx: (s) => {
          ensure(s).wu += 1;
          addFavor(s, 'jiangyi', -4);
          ledgerAdd(s, {
            id: 'lg_jiangdan_jiangyi', chain: 'jiangdan', kind: 'grudge', who: 'jiangyi', name: '绛衣',
            amount: 1, due: y(s) + 7, scene: 'tribulation', branch: 'refuse',
            note: '你当面把绛衣的丹还了回去',
          });
          log(s, 'omen', '你把绛衣的丹还了回去。她没恼。', 'jiangyi');
        },
      },
      {
        t: '收下，先不吃',
        ledger: 1,
        res: '丹揣进怀里，隔着衣服也是温的。她看了你一会儿，说：随你。',
        fx: (s) => {
          addItem(s, 'pill', 1);
          ensure(s).wu += 1;
          addFavor(s, 'jiangyi', 2);
          ledgerAdd(s, {
            id: 'lg_jiangdan_jiangyi', chain: 'jiangdan', kind: 'pact', who: 'jiangyi', name: '绛衣',
            amount: 1, due: y(s) + 7, scene: 'realm', branch: 'keep',
            note: '你收了绛衣的丹，一直没吃',
          });
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS = {
  /* ---------- 炉边那碗药：一碗药钱，两次回响 ---------- */
  med: [
    {
      title: '陈执事把账本翻到那一页',
      body: (s, e) => `八年前那碗药的账，还在。陈执事把账本推到你面前，指了指那一行：「说好炼出一炉丹再还。」他自己没催，炉火替他催了。账本页角卷起，炉台边搁着那只缺口的药碗，碗底还留着一圈黑，陈执事的指头在纸面上按了按。`,
      opts: [
        {
          t: '递上一炉自己炼的丹（−1 丹）',
          res: '陈执事掰开丹，看了断面，点了点头：「火候还差一点，但这是你自己炼的。」他把那页账折起来。',
          cond: (s) => (ensure(s).bag?.pill || 0) >= 1,
          fx: (s, e) => {
            addItem(s, 'pill', -1);
            addFavor(s, 'chen', 16);
            gainMerit(s, 10);
            log(s, 'deed', '你把一炉自己炼的丹递给陈执事，药钱两清。', 'chen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '陈执事记着你那炉药', stage: 1 });
          },
        },
        {
          t: '再欠几年（−1 年）',
          res: '你低头看那行字，说再宽限几年。陈执事把笔搁下：「随你。炉火不等人，账本也不等。」',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'chen', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '陈执事的药钱，你又欠了几年。', 'chen');
          },
        },
        {
          t: '装作不记得',
          res: '你说不记得有这回事。陈执事看了你很久，把账本合上。后来炉火很旺，他没再抬头。',
          fx: (s, e) => {
            addFavor(s, 'chen', -12);
            log(s, 'evil', '陈执事拿着旧账找来，你说不记得。', 'chen');
            ledgerSettle(s, e.id, 'lapsed');
          },
        },
      ],
    },
    {
      title: '陈执事留下一只旧药盒',
      body: (s, e) => `陈执事没再提账。他从炉边摸出一只旧药盒，推到你面前：「上回那炉丹，火候太急。这个给你。」盒盖上有一道旧烫疤，和他手上的那几道一样。他把盒子往你这边推了推，炉膛里的火映在盒盖上，亮了一下，窗外的药碾响了两声。陈执事没再看你，低头去拨炉灰。`,
      opts: [
        {
          t: '收下（丹 +1）',
          res: '你收下药盒。打开时里面躺着一颗丹，气味很苦，和你当年喝的那碗一样。',
          fx: (s, e) => {
            addItem(s, 'pill', 1);
            addFavor(s, 'chen', 10);
            log(s, 'bond', '陈执事留下一只旧药盒。', 'chen');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把药盒放回炉边',
          res: '你把药盒放回原处。陈执事没说话，只是添了一根柴。炉里亮了一下。',
          fx: (s, e) => {
            gainMerit(s, 12);
            log(s, 'deed', '陈执事留下的药盒，你放回炉边。', 'chen');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
  /* ---------- 替他守一夜：那夜的火，后来有人替你守回来 ---------- */
  night: [
    {
      title: '裴七来还那一夜',
      body: (s, e) => `裴七真的来了。他站在林子口，手里拎着一盏快灭的灯：「上回你替我守了一夜。今晚换我。」他笑得很不自在，眼睛没看你。灯罩破了一角，火苗被风压得贴着灯芯，他把灯往身后藏了半尺，鞋尖在泥里蹭了蹭。林子里有露水落下来。`,
      opts: [
        {
          t: '让他守（寿元 +1）',
          res: '你靠在树下睡了一觉。醒来时天刚亮，裴七坐在旁边，灯已经熄了。你睡到天亮，醒来时亏的那一觉补回来了。',
          fx: (s, e) => {
            addSpanYears(s, 1);
            addFavor(s, 'peiqi', 16);
            gainMerit(s, 8);
            log(s, 'bond', '裴七守了你一夜，把你替他守的还了回来。', 'peiqi');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '裴七记着你替他守过那一夜', stage: 1 });
          },
        },
        {
          t: '说不必了',
          res: '你说那早忘了。裴七把灯放下，想了想，还是吹灭了。他说：那我记着。',
          fx: (s, e) => {
            addFavor(s, 'peiqi', 12);
            gainMerit(s, 10);
            log(s, 'deed', '裴七来还一夜，你说不必。', 'peiqi');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '裴七记着你说不必', stage: 1 });
          },
        },
        {
          t: '让他再欠着',
          res: '你半开玩笑说，再欠几年。裴七认真起来，把灯往你手里一塞：「那这个先押这儿。」',
          fx: (s, e) => {
            addFavor(s, 'peiqi', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '裴七来还一夜，你让他先欠着。', 'peiqi');
          },
        },
      ],
    },
    {
      title: '裴七的一枚旧铜钱',
      body: (s, e) => `裴七从怀里摸出一枚磨平的铜钱，说这是他下山那年带的，一直没花。他把它按在你手心里：「这回真还了。你不收，我就还欠着。」铜钱边上磨得发亮，钱孔里还穿着半截旧线，他递完手没收回去。你接过时，铜钱还带着他掌心的温度。`,
      opts: [
        {
          t: '收下（灵石 +2）',
          res: '铜钱底下压着两枚灵石。裴七说不是利钱，是他这些年攒下的。',
          fx: (s, e) => {
            addLingshi(s, 2);
            addFavor(s, 'peiqi', 10);
            log(s, 'bond', '裴七留下一枚旧铜钱。', 'peiqi');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把铜钱推回去',
          res: '你把铜钱推回去。裴七没再坚持，只说：那你记着我就行。',
          fx: (s, e) => {
            gainMerit(s, 12);
            addFavor(s, 'peiqi', 8);
            log(s, 'deed', '裴七的旧铜钱，你没收。', 'peiqi');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
  /* ---------- 借出去的那六块 ---------- */
  lend: [
    {
      title: '沈三来还账',
      body: (s, e) => `沈三在广场上等你，手里捧着一个旧布包。他比六年前瘦，眼睛还是那样。「那年你借我的，我一直记着。」布包里是灵石，数得整整齐齐。布包的角磨破了，露出里头一小截麻绳，他鞋底沾着山下的黄泥。他把包往你手里塞，眼睛却看着别处。`,
      opts: [
        {
          t: '收下本息',
          res: '他多给了三块。你说多了，他说：利息。说完自己先笑了。',
          fx: (s, e) => {
            addLingshi(s, (e.amount || 6) + 3);
            addFavor(s, 'shen', 8);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 8, note: '沈三欠你一份人情' });
          },
        },
        {
          t: '只收本金',
          res: '你数出六块，把多的推回去。他愣了一会儿，把多的收了，没再说话。',
          fx: (s, e) => {
            addLingshi(s, e.amount || 6);
            addFavor(s, 'shen', 12);
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 3, years: 8, note: '沈三记着你不肯收他的利息' });
          },
        },
        {
          t: '免了',
          res: '你把布包推回去。他站着没动，很久才说：那我记着。',
          fx: (s, e) => {
            addFavor(s, 'shen', 18);
            gainMerit(s, 15);
            log(s, 'deed', '沈三来还灵石，你没要。', 'shen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 4, years: 8, note: '沈三记着你免了他的债' });
          },
        },
      ],
    },
    {
      title: '沈三捎来的东西',
      body: (s, e) => `有人从山下捎来一个包袱，说是沈三让带的。里面是一小袋灵石，还有一张字条：听说你要上渡劫台，我不懂那些，只能凑这些。字条背面还有一行小字，墨很淡：路上小心。包袱角上落着一点干了的泥。捎话的人站在门外，手里攥着一根空扁担。`,
      opts: [
        {
          t: '收下',
          res: '你把灵石收进袖子里。包袱底下还有一小包糖，已经化了一半。',
          fx: (s, e) => {
            addLingshi(s, 8 + (e.amount || 1) * 2);
            addFavor(s, 'shen', 6);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '退回去，人情记着',
          res: '你让捎东西的人原样带回去。话只有一句：我用不着，他留着。',
          fx: (s, e) => {
            gainMerit(s, 12);
            addFavor(s, 'shen', 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '托人问他缺什么（−1 年）',
          res: '你让人带话回去。隔了半年才有回信，说沈三什么也不缺，就是想知道你还在不在山上。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'shen', 14);
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 雾林里那条命 ---------- */
  save: [
    {
      title: '小满来还命',
      body: (s, e) => `小满的腿好利索了。她站在丹房门口，手里攥着一把刚采的草药，不知道往哪儿放。「那条命，我不知道怎么还。」她脚边的石阶上放着一只沾泥的竹篮，草药的露水顺着篮底往下滴。她说话时眼睛看着自己的鞋尖。`,
      opts: [
        {
          t: '让她替你尝药（+2 药）',
          res: '她把药嚼了，皱着眉说苦。你告诉她，以后替人尝药，要先看是谁给的。',
          fx: (s, e) => {
            addItem(s, 'herb', 2);
            addFavor(s, 'xiao', 6);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '小满记着雾林里那条命' });
          },
        },
        {
          t: '让她记着',
          res: '你说：不用还。以后看见有人压在树底下，你伸手就行。她点头，点得很用力。',
          fx: (s, e) => {
            gainMerit(s, 10);
            addFavor(s, 'xiao', 8);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 3, years: 10, note: '小满记着雾林里那条命' });
          },
        },
        {
          t: '不用还',
          res: '你摆摆手。她站了一会儿，把草药放在你脚边，走了。',
          fx: (s, e) => {
            addFavor(s, 'xiao', 12);
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 4, years: 10, note: '小满记着雾林里那条命' });
          },
        },
      ],
    },
    {
      title: '小满送来一炉丹',
      body: (s, e) => `小满长高了一头，站在丹房外，捧着一只小瓷瓶。「我炼的。第一炉没炸。」她把瓶子往你手里塞，手心里全是汗。瓷瓶口用木塞堵着，塞子上缠着一圈麻线，瓶身还带着炉灰。她退后半步，手在围裙上擦了擦。石阶上落着一点丹灰。`,
      opts: [
        {
          t: '收下（+1 丹）',
          res: '你收下了。她松了一口气，转身跑回丹房，跑到门口又回头看了一眼。',
          fx: (s, e) => {
            addItem(s, 'pill', 1);
            addFavor(s, 'xiao', 6);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让她留着',
          res: '你说这炉丹该她自己留着。她捏着瓶子，想了很久，最后揣进了怀里。',
          fx: (s, e) => {
            gainMerit(s, 12);
            addFavor(s, 'xiao', 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '教她一件事（悟 +1）',
          res: '你让她把炉子重新点起来，从头看一遍火。那天下午，丹房里的烟一直没断。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'xiao', 8);
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 剑冢外那口气 ---------- */
  grudge: [
    {
      title: '裴七还记着',
      body: (s, e) => `裴七在广场上拦住你，声音不大，够旁边的人听见：「有些人，踩着别人往上走，还当自己走得正。」他没看你，但话是说给你听的。他手插在袖子里，肩头蹭着路过的人，说完往剑冢那头走了。广场上有人停了脚，又慢慢散开。裴七腰间的剑鞘换了一根新绳，绳头还散着。广场边的石栏上搁着一只半空的酒壶，壶身刻着一个「七」字。剑鞘上的新绳还没系紧，绳头随他走路一摆一摆。`,
      opts: [
        {
          t: '把话说开（−1 年）',
          res: '你把他拉到一边，把那天的事从头说了一遍。他听完，没认错，也没再骂。他把袖口往上撸了撸，露出手腕上一道旧伤。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'peiqi', 6);
            gainMerit(s, 10);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 1, years: 6, note: '你和裴七说好各退一步' });
          },
        },
        {
          t: '请人调停（−10 灵石）',
          res: '你托执事房的人说了句话。裴七没再来找你，只是在剑冢碰见时，不再让路。执事房收了灵石，在那张纸角上盖了个小印。',
          cond: (s) => (ensure(s).lingshi || 0) >= 10,
          fx: (s, e) => {
            addLingshi(s, -10);
            addFavor(s, 'peiqi', 2);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 2, years: 6, note: '你和裴七请人调停，面上过去了' });
          },
        },
        {
          t: '动手（−2 年）',
          res: '剑冢外那一场没分生死。你们都被执事房罚了，谁也没占到便宜。罚下的差事是扫剑冢，各扫了三天。',
          fx: (s, e) => {
            spend(s, 2);
            addFavor(s, 'peiqi', -8);
            log(s, 'evil', '剑冢外，你和裴七动了手。', 'peiqi');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'grudge', amount: 3, years: 5, note: '裴七在剑冢和你动了手，这口气还没出' });
          },
        },
      ],
    },
    {
      title: '最后一回',
      body: (s, e) => (e.kind === 'pact'
        ? `你和裴七说好各退一步。几年过去，他守住了一半：不再当众挤兑你，但也没再和你说过一句话。他站在广场那头，隔着人群点了点头，手里拎着一只旧酒壶，壶口塞着布。风把地上的纸角吹起来。壶身磕掉了一块瓷。广场边的石栏上落着几片黄叶。`
        : `裴七在剑冢等你。这次他没带人，剑横在膝上，脚边被鞋跟蹭出一个小坑。剑鞘上缠的布换过，颜色深了一块，他脚边放着一只空水囊。山道的风把他的衣角吹起来。水囊瘪着，囊口用麻绳系了两圈。剑横放的位置比上回近了半尺。`),
      opts: [
        {
          t: '各退一步',
          res: '你们把当年的事说了一遍，谁也没认错。走的时候，他把剑收了。他把剑鞘往肩上一搭，脚步比来时慢。',
          fx: (s, e) => {
            addFavor(s, 'peiqi', 10);
            gainMerit(s, 12);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '各凭本事（−1 年）',
          res: '你们在剑冢外又过了一招。这次分出了高下，也把话说尽了。他退到时脚后跟蹭起一撮土，没再上前。',
          fx: (s, e) => {
            spend(s, 1);
            gainMerit(s, 6);
            addFavor(s, 'peiqi', -2);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把旧账翻篇',
          res: '你说：这件事到此为止。裴七看了你很久，最后说：行。他拎起水囊，转身往山道下走。',
          fx: (s, e) => {
            gainMerit(s, 15);
            addFavor(s, 'peiqi', 15);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 第一章：炭房最后一块炭 ---------- */
  coal: [
    {
      title: '一包炭',
      body: (s, e) => (e.id === 'lg_coal_sun_give'
        ? `十二年过去，炭房的老孙让人捎来一包炭，旧布裹着。「他说那年冬至，您把最后一块让给了他。」捎话的人顿了顿，「他说自己烧不动了，这包给您。」旧布包上沾着炭灰，隔着布能摸出里头一块一块的硬，捎话的人手冻得发红。堂屋里没生火。炭包放在门槛内，布角渗出几粒黑灰，那味道你在炭房闻了十几年。来人把手揣进袖里，站在风口等回话。门槛外堆着半筐没烧透的炭渣，筐沿被雪水泡黑了。`
        : e.id === 'lg_coal_sun_promise'
          ? `十二年过去，炭房的炉子早凉了。有人从山下捎来话：老孙临走前还念叨，说那年有人答应替他烧一炉炭，说话时呵着白气。捎话的汉子脚上全是泥，把话说完，手在衣角上蹭了两下，炉膛里只剩冷灰。外头风很大。捎话的汉子从怀里摸出一块烤过的红薯，还温着，放在你手边。他说老孙最后那几日一直盯着炭房门。红薯皮被炭火烤得发皱，他把它往你手边又推了推。`
          : `十二年过去，炭房换了人。新来的杂役把一只旧炭篓递给你：「老孙走前说，这东西该还给您。那年冬至，是您把最后一块炭抱走的。」炭篓底沾着旧灰，提手磨得发亮，杂役把篓子放在门槛边，没往里走。院里有人添了炉火。他把炭篓往你脚边又推了推，篓底磕着石阶，漏出一点碎炭末。他低头把渣扫到墙角，才转身。炭篓里最上面一块炭还带着体温，篓绳系得很松。`),
      opts: [
        {
          t: '替他烧一炉（−4 灵石）',
          res: '你在他那间空屋里生了火。烟从屋顶散出去，很久才断。你添了三趟柴，直到灶膛里的火自己站稳。灶膛里的火稳下来，你又添了一把碎炭，听它噼啪响。',
          cond: (s) => (ensure(s).lingshi || 0) >= 4,
          fx: (s, e) => {
            addLingshi(s, -4);
            gainMerit(s, 12);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '收下，什么也没说',
          res: '你把炭放在炉边，没有点。那块焦黑的炭头压在炉脚，一直搁到开春。那块炭头搁在炉脚，到开春时边上落了一层灰。',
          fx: (s, e) => {
            gainMerit(s, 4);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说这炭我用不着',
          res: '你让来人把东西带回去。话传回来的时候，已经没人能应了。空落落的炭房门口，只有风把旧草帘掀起来。你关上门，门外风把草帘掀起来，又落回去。',
          fx: (s, e) => {
            gainMerit(s, -4);
            log(s, 'omen', '炭房那包炭，你没要。', null);
            ledgerSettle(s, e.id, 'refused');
          },
        },
      ],
    },
  ],

  /* ---------- 第二章：断碑上的名字 ---------- */
  rub: [
    {
      title: '寻碑的人',
      body: (s, e) => (e.id === 'lg_rub_old_rub'
        ? `十五年后，一个背着拓包的年轻人在剑冢外等你。他手里那张旧拓纸，正是当年你和守冢老人拓下来的。「山下的碑谱断了，我一路问上来，只剩您还见过全的。」他解开背上的拓包，里头纸卷用油布裹着，边角被雨水泡得发软。剑冢的风把纸角掀起来。年轻人把拓包往肩上提了提，脚边放着一只装干粮的布袋，袋口没扎。他说山下已经没有人拓碑了。他的手指甲缝里全是墨，虎口上贴着一小块旧布。`
        : e.id === 'lg_rub_old_name'
          ? `十五年后，一个背着拓包的人在剑冢外拦住你。他手里的拓片最下面，刻着你的名字。「我师父说，这碑上的人，总得有人认得。」他把拓片翻到最下头，指尖停在你的名字旁边，纸上沾着一点新墨。石缝里落着几片干草。他把拓片卷好，用一根细麻绳系紧，绳结打了两道。碑上的字被雨水冲得发黑。他说师父腿脚不好，这趟是替他走完最后一程。他把拓包往身后藏了藏，没再多说。`
          : `十五年后，一个背着拓包的人在剑冢外等你。「那截断碑前些日子塌了。」他说，「我打听到，当年最后一个见过它的人，是您。」他脚边的背篓里塞着旧纸和半截拓包，石头上的灰被风一层层吹走。他往碑的方向看了一眼。背篓上挂着一只水葫芦，晃起来有半壶响。他说上次来的时候，断碑还立着，这回只剩半截埋在土里。他说完把水葫芦摘下，放在脚边，等你回话。`),
      opts: [
        {
          t: '把记得的名字都讲给他（−1 年）',
          res: '你说了半日。名字一个一个从你嘴里出来，像从土里把它们又捡了一遍。他低头在纸上记，笔尖钝了，字写得很粗。他记满一页，把纸翻过来，背面还留着旧墨印。',
          fx: (s, e) => {
            spend(s, 1);
            gainMerit(s, 15);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '带他去断碑前（−2 年）',
          res: '你们在碑前站到天黑。他把拓纸铺开，压上石头，说：这回能留下了。临走他把压在纸角的石头翻过来，在背面画了个记号。那块画了记号的石头被放回原处，压在纸角上。',
          fx: (s, e) => {
            spend(s, 2);
            gainMerit(s, 18);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说那碑上没什么值得记的',
          res: '他看了你很久，把拓包背好，下山去了。拓包的带子磨过门槛，拖出一道白印。拓包带子上的灰蹭在门槛上，留了一道白印。',
          fx: (s, e) => {
            gainMerit(s, -4);
            log(s, 'omen', '寻碑的人找上门，你说那碑上没什么值得记的。', null);
            ledgerSettle(s, e.id, 'refused');
          },
        },
      ],
    },
  ],

  /* ---------- 第三章：石阶上的少年 ---------- */
  boy: [
    {
      title: '山下的药铺',
      body: (s, e) => (e.id === 'lg_boy_step_carry'
        ? `十年后，山下的镇子口多了一间小药铺。掌柜的年轻，见你从门口过，放下手里的活追出来：「您还认得我吗？那年石阶上，是您把我背上去的。」他袖口沾着药灰，柜台上摆着半包没包完的药纸，门口的幌子被风吹得响。他搓了搓手。柜台后头摆着一排小药瓶，瓶口用红布塞着，木牌上写着价钱，最便宜的一味也要五文。他把你往凳子上让，袖口药灰落在桌面。他把袖口挽了两圈，手腕上有一道被药汁染黄的痕。`
        : e.id === 'lg_boy_step_coin'
          ? `十年后，山下的镇子口多了一间小药铺。掌柜的年轻，看见你，先是一愣，然后从柜底翻出一只旧药囊：「那几块灵石，我一直收着。铺子是用它开起来的。」他把旧药囊放在柜台上，囊口磨得发白，手指在袋沿上按了按。柜台上的算盘响了一声。他把旧药囊推到你手边，囊里还装着几枚磨亮的铜钱。门口晒着一排切好的药片，簸箕边沿缺了一角。他弯腰把簸箕往里挪了挪，怕门口的风吹进药片里。`
          : `十年后，山下的镇子口多了一间小药铺。掌柜的年轻，看见你，没有笑。「那年石阶上，」他说，「我从白天躺到天黑。后来是别人把我抬走的。」他把柜台上的药戥子挪开，手背上的旧疤露出来，眼睛没看你。门外有人咳嗽着走过。他把药戥子放回柜上，秤杆碰了秤盘，响了一下。铺子里只剩药柜一格一格的小抽屉，抽屉上贴着红纸写的药名。他把其中一个抽屉拉开一条缝，又合上了。`),
      opts: [
        {
          t: '进去，坐下说几句',
          res: '你在药铺里坐了一会儿。他给你倒了碗药茶，苦的。桌上还摆着半碟晒干的山楂片，他没让人收。他把药茶往你手边推了推，自己坐在柜台后的小凳上。',
          fx: (s, e) => {
            gainMerit(s, e.id === 'lg_boy_step_pass' ? 6 : 12);
            addItem(s, 'herb', 2);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问他：当年那个名字，后来找到了吗',
          res: '他低头想了想，说：找到了。是山下一个人家的地名。他娘埋在那儿。他说完把柜上的药方往里推了推，纸角压在一块镇石下。他把药方推回去，纸角压在镇石下，没再动。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说认错了，没这回事',
          res: '他站在铺子门口看着你走远，没再追。门口的幌子被风翻过来，又翻回去。他站在门口，手扶在门框上，直到看不见你的背影。',
          fx: (s, e) => {
            log(s, 'omen', '药铺掌柜认出了你，你说认错了。', null);
            ledgerSettle(s, e.id, 'refused');
          },
        },
      ],
    },
  ],

  /* ---------- 第四章：台边的一碗茶 ---------- */
  tea: [
    {
      title: '一只粗陶碗',
      body: (s, e) => (e.id === 'lg_tea_granny_drink'
        ? `那只粗陶碗不知怎么到了你手里，碗沿缺一块，是渡劫台底下茶棚的样式。碗底压着一小撮茶叶，还是温的。碗底还沾着一点茶渍，手一碰就沾上，碗沿缺口处被磨得发亮。台下的风把茶香吹散了。你把碗往袖里收了收，碗底还粘着一片湿茶叶。茶棚方向传来收摊的竹竿声，有人喊了一声收工。你把碗口朝下扣在膝上，碗底那点茶渍蹭了满手。`
        : e.id === 'lg_tea_granny_ask'
          ? `那只粗陶碗不知怎么到了你手里，碗沿缺一块，是渡劫台底下茶棚的样式。你想起她说过，前两个上台的人，都没下来。碗底的茶叶已经干了，贴在碗壁上，缺口那处对着光，能看见里头的裂纹。你把碗翻过来。碗底没有款识，只有一道被火烤过的黑印。远处茶棚的布帘卷了一半，风一过，露出空着的条凳。碗沿的缺口刮过你的指腹，留下一道白痕。`
          : `那只粗陶碗不知怎么到了你手里，碗沿缺一块，是渡劫台底下茶棚的样式。你记得那天没喝，她说：碗给你留着。碗底压着一片干了的茶叶，缺口朝上，碗身上沾着一点炉灰。你把碗端起来掂了掂。碗里没有茶，只有一点潮气。茶棚那边很安静，炉子上的壶没响。你把碗放回原处，碗底在石面上磕了一声。`),
      opts: [
        {
          t: '把碗送回茶棚（−1 年）',
          res: '你走了这一趟。茶棚还在，人换了。新来的婆婆把碗收下，说了声谢。她顺手把碗摆回缺了一只的那套里，缺口正好对着。新婆婆把碗摆好，缺口朝着外面，还是早先那样。',
          fx: (s, e) => {
            spend(s, 1);
            gainMerit(s, 15);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '留着',
          res: '你把碗收进包袱里。碗不重，带着走了一路。包袱底垫了两层旧布，怕把它磕了。包袱里的碗和别的东西磕了一下，声音发闷。',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.tea_bowl) {
              l.keepsakes.tea_bowl = {
                name: '一只粗陶碗', desc: '渡劫台底下茶棚的碗，碗沿缺了一块。',
                year: l.year, from: '茶棚的老婆婆',
              };
            }
            gainMerit(s, 4);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把碗放下，走了',
          res: '你把碗放在路边。走出一段，回头看，碗还在那儿。碗沿里积了一点露水，反着天光。碗里的露水积了半圈，风一吹，晃出一点光。',
          fx: (s, e) => {
            log(s, 'omen', '那只粗陶碗，你放下了。', null);
            ledgerSettle(s, e.id, 'refused');
          },
        },
      ],
    },
  ],

  /* ---------- 剑：白棠借剑 ---------- */
  swordlend: [
    {
      branch: 'lend',
      title: '剑还回来了',
      body: () => '白棠把剑还回来。剑身上多了一道细口子，她用指腹蹭了蹭：「第三场挡的。没断。」她把剑递过来，剑鞘上的绳结松了一截，手上还留着磨剑的灰。试剑坪的风把她的袖口吹起来。她另一只手里攥着半截断剑穗，穗子被磨得发亮。试剑坪上还有人在练剑，剑风隔着石栏传过来。',
      opts: [
        {
          t: '收下，什么也不说',
          res: '你接过来，试了试重心。还是轻的那一柄。剑鞘上的绳结你没系，顺手塞进袖袋。',
          fx: (s, e) => {
            addIntent(s, 1);
            addFavor(s, 'baitang', 6);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问她第三场跟谁打',
          res: '她报了个名字。你想了想，那个人使剑喜欢先抢左边。她听完嗯了一声，把剑鞘上的灰拍掉。',
          fx: (s, e) => {
            addIntent(s, 1);
            ensure(s).wu += 1;
            addFavor(s, 'baitang', 8);
            ledgerSettle(s, e.id);
            next(s, e, { years: 8, note: '白棠记着你在剑冢替她看过那一招' });
          },
        },
        {
          t: '让她留着用',
          res: '她看了你一会儿，把剑收了：「大比完还你。」这一还，还了很多年。她走回坪上时，脚步比来时快。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 14);
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
            next(s, e, { years: 8, note: '白棠那柄剑一直在她手上' });
          },
        },
      ],
    },
    {
      branch: 'lend',
      title: '她先拔剑',
      body: () => '剑冢外有人堵你。白棠从后面走过来，剑先出了鞘半寸，没看你，也没看那个人。她右手按在剑柄上，指节还有旧伤，脚边的碎石被风刮得滚了两下。堵你的人往后退了半步。',
      opts: [
        {
          t: '和她一起上（−1 年）',
          res: '你们从两侧过去。那人退了两步，把路让开了。',
          fx: (s, e) => {
            spend(s, 1);
            addIntent(s, 2);
            addFavor(s, 'baitang', 8);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把她拦到身后',
          res: '你伸手把她挡了一下。她没说话，剑收回去半寸，人也没走。',
          fx: (s, e) => {
            gainMerit(s, 8);
            addFavor(s, 'baitang', 10);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
    {
      branch: 'forge',
      title: '铺子里的三天',
      body: () => '山下铁匠铺，炉子三天没灭。新剑出火那天，白棠把剑递到你面前：「你先握。」剑柄上缠的布还是旧的那块，剑刃映出炉火，红了一道。铁匠蹲在炉边，用钳子拨了拨炭。',
      opts: [
        {
          t: '握住',
          res: '剑柄是热的，缠布还没压平。她看着你的手，过了会儿才说：行。',
          fx: (s, e) => {
            addIntent(s, 2);
            addFavor(s, 'baitang', 10);
            ledgerSettle(s, e.id);
            next(s, e, { years: 8, note: '白棠那柄剑，剑柄上的布是你挑的' });
          },
        },
        {
          t: '让她自己握',
          res: '她握了握，把剑竖起来看了看，说：成了。',
          fx: (s, e) => {
            gainMerit(s, 8);
            addFavor(s, 'baitang', 8);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
    {
      branch: 'forge',
      title: '她用那柄剑赢了一场',
      body: () => '广场上她把剑横在膝上。剑柄缠的布褪了色，还是当年你挑的那一块。她把剑往膝上摆了摆，剑鞘口磨出一道白痕，台下的风把衣摆吹起来。她没说话，眼睛看着坪对面的石阶。',
      opts: [
        {
          t: '坐下来',
          res: '她在你旁边让了半个位置。你们看台上的人打，一直看到散场。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 12);
            gainMerit(s, 4);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '站一会儿就走',
          res: '你走到广场边回头，她还坐在那儿，剑没动。',
          fx: (s, e) => {
            ensure(s).wu += 2;
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
    {
      branch: 'deal',
      title: '她来还那件事',
      body: () => '白棠在剑冢等你。「说好大比后替你做一件事。」她把手按在剑上，「说吧。」她站在剑冢风口，袖口沾着露水，剑鞘上的旧布被风吹得贴在腿上。远处传来磨剑的声音。',
      opts: [
        {
          t: '让她替你守一年剑冢',
          res: '她在剑冢门口坐了一年。你回来时，剑还在，人瘦了些。',
          fx: (s, e) => {
            addIntent(s, 3);
            gainMerit(s, 4);
            addFavor(s, 'baitang', -2);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说算了，不用还',
          res: '她看了你很久，把剑横回膝上：「那我记着。」',
          fx: (s, e) => {
            gainMerit(s, 10);
            addFavor(s, 'baitang', 12);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让她教你一招',
          res: '她教了一遍，让你自己走。你走到第三遍，她伸手把你的手腕压低了一寸。',
          fx: (s, e) => {
            addIntent(s, 3);
            addFavor(s, 'baitang', 4);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 人情：青梧 ---------- */
  herbhelp: [
    {
      branch: 'pill',
      title: '她能下地了',
      body: () => '青梧牵着妹妹来溪边。妹妹退过烧，人瘦了一圈，手里攥着一把野花，塞给你就躲到姐姐身后。野花的根上还带着泥，花瓣被攥得皱了一角，姐姐低头替她理了理袖口。溪水从石头边流过去。',
      opts: [
        {
          t: '收下花',
          res: '花上有水。你捏着走了一路，回去插在窗台上的旧罐子里。',
          fx: (s, e) => {
            gainMerit(s, 8);
            addFavor(s, 'qingwu', 8);
            ledgerSettle(s, e.id);
            next(s, e, { years: 8, note: '青梧的妹妹一直记着那颗丹' });
          },
        },
        {
          t: '教她认一种药',
          res: '你摘了一片叶子给她闻。她学得慢，青梧在旁边看着，没催。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'qingwu', 10);
            ledgerSettle(s, e.id);
            next(s, e, { years: 8, note: '青梧的妹妹认得你教的那味药' });
          },
        },
        {
          t: '问往后怎么养',
          res: '青梧说药她认得，慢慢来。她把妹妹的袖子往上提了提，手腕细得能看见骨。',
          fx: (s, e) => {
            ensure(s).wu += 2;
            addFavor(s, 'qingwu', 6);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
    {
      branch: 'pill',
      title: '山门口那个姑娘',
      body: () => '一个瘦高的姑娘在山门排队，手里捏着一株药。轮到她时，她先回头找你。她手里那株药的根用湿布裹着，鞋上沾着山路上的泥，手里的号牌捏得很紧。队后头有人催了一声。',
      opts: [
        {
          t: '替她说一句',
          res: '执事看了看那株药，把名字写在了第二行。',
          fx: (s, e) => {
            gainMerit(s, 10);
            addFavor(s, 'qingwu', 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让她自己考',
          res: '她自己把药名说全了，还说了该在什么坡上采。执事点了头。',
          fx: (s, e) => {
            ensure(s).wu += 2;
            addFavor(s, 'qingwu', 4);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
    {
      branch: 'herb',
      title: '药煎了三副',
      body: () => '青梧说妹妹的烧退在第二副，第三副她没舍得煎，收在罐子里。罐子放在溪边的石头上。罐口用布扎着，布角露出一截麻绳，石头边还压着一片洗干净的大叶子。水汽从布缝里冒出来。溪水绕过石头，把罐底泡湿了一圈。岸边的草药摊在石头上晾着，叶尖还滴着水。',
      opts: [
        {
          t: '再去看看（−1 年）',
          res: '你蹲在溪边看了看那个罐子。药早干成了渣，她没扔。罐底压着一片洗干净的石头，上头的泥还没干。',
          fx: (s, e) => {
            spend(s, 1);
            gainMerit(s, 6);
            addFavor(s, 'qingwu', 8);
            ledgerSettle(s, e.id);
            next(s, e, { years: 7, note: '青梧的妹妹后来进山采药，认得路' });
          },
        },
        {
          t: '说够了就好',
          res: '她点点头，把罐子往石头里侧挪了挪，又搬了块小石头压住罐口。压好之后，她在溪边洗了洗手。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'qingwu', 6);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
    {
      branch: 'herb',
      title: '溪边的篮子',
      body: () => '冬天，青梧的篮子放在石头上，人不在。有人说她妹妹进山采药，三天没回来，她去找了。石头上还留着她的篮子，篮底压着半块干饼，溪水把饼边泡得发白。风从林子里吹出来。',
      opts: [
        {
          t: '进山找（−2 年）',
          res: '你沿溪往上游走了两天。第三天在背阴的坡下找到她们，两个人靠在一棵倒树边，还活着。',
          fx: (s, e) => {
            spend(s, 2);
            gainMerit(s, 12);
            addFavor(s, 'qingwu', 6);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说山里有山里的规矩',
          res: '你没去。篮子在那里放了整个冬天，开春才被人收走。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'qingwu', -6);
            log(s, 'omen', '青梧的妹妹进山没回来，你没去找。', 'qingwu');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
    {
      branch: 'promise',
      title: '你答应的那颗丹',
      body: () => '青梧还是在溪边洗药。她没提丹，只问你最近忙不忙。篮子比上回满一些。她手背上的裂口结了一层薄痂，溪水把她的指节泡得发红，药根上还滴着水。她把篮子往你这边挪了挪。',
      opts: [
        {
          t: '想起来，把丹补给她（−1 丹）',
          res: '她接过去，说了声谢，声音很轻。你才想起这声谢欠了几年。',
          cond: (s) => (ensure(s).bag.pill || 0) >= 1,
          fx: (s, e) => {
            addItem(s, 'pill', -1);
            addFavor(s, 'qingwu', 10);
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说改天',
          res: '她笑了一下，说好。你走的时候，她还在洗那半篮药。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', -6);
            log(s, 'omen', '你答应给青梧带的丹，一直没带。', 'qingwu');
            ledgerSettle(s, e.id, 'refused');
          },
        },
        {
          t: '说丹房改了规矩',
          res: '她点点头，没再问。那之后你路过溪边，她还是会笑，只是先站起来。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', -10);
            log(s, 'omen', '你用丹房的规矩打发了青梧。', 'qingwu');
            ledgerSettle(s, e.id, 'refused');
          },
        },
      ],
    },
  ],

  /* ---------- 因果：绛衣 ---------- */
  jiangdan: [
    {
      branch: 'eat',
      title: '她来讨那条命',
      body: () => '绛衣在你回山的路上等你。「当年那颗丹，」她说，「现在用得上你了。」她要你去山下取一件东西。守着那件东西的人，不会让。她袖口滑下去，露出腕上一圈旧绳印，说完把一颗石子踢进路边草里。回山的路很静，远处有狗叫了一声。',
      opts: [
        {
          t: '去（−2 年）',
          res: '东西取回来了，装在一个旧木匣里。你没打开看过。',
          fx: (s, e) => {
            spend(s, 2);
            addLingshi(s, 30);
            addIntent(s, 1);
            log(s, 'evil', '你替绛衣取了一件东西，守东西的人没能让开。', 'jiangyi');
            ledgerSettle(s, e.id);
            next(s, e, { years: 6, note: '你替绛衣取的那件东西，一直没打开过' });
          },
        },
        {
          t: '把寿元还她（寿元 −3）',
          res: '她抬手在你眉心点了一下。你退后半步，胸口空了一块。她说了声：够数了。',
          fx: (s, e) => {
            addSpanYears(s, -3);
            addFavor(s, 'jiangyi', -6);
            log(s, 'omen', '你拿三年寿元，还了绛衣那条命。', 'jiangyi');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '折成灵石还她（−20 灵石）',
          res: '她把灵石收进袖子，没数。「也行。」她说，「就是便宜你了。」',
          cond: (s) => (ensure(s).lingshi || 0) >= 20,
          fx: (s, e) => {
            addLingshi(s, -20);
            addFavor(s, 'jiangyi', 4);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
    {
      branch: 'eat',
      title: '守东西的人',
      body: () => '东西取回来了。绛衣没看它，先看你：「你手抖了。」她接过东西，翻过来看了看底，指腹在棱角上抹了一下，又递回到你手里。屋里很静，檐下滴着水，一声一声。',
      opts: [
        {
          t: '说没有',
          res: '她笑了一下，把木匣收走。你的手还在抖，过了一会儿才好。',
          fx: (s, e) => {
            ensure(s).wu += 2;
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '承认',
          res: '她点点头：「记得就好。」',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'jiangyi', 6);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把东西放下就走',
          res: '你走了几步，身后没有声音。回头看，人和匣子都不在了。',
          fx: (s, e) => {
            gainMerit(s, 4);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
    {
      branch: 'refuse',
      title: '她在台下坐着',
      body: () => '渡劫台底下，绛衣坐在石阶上，鞋尖朝着台口。「你那天还我丹，还得很干脆。」她说，「我这儿有条消息，你要不要听。」她脚边搁着一只缺口的陶碗，碗底剩一点冷茶，手指在碗沿上敲了敲。台顶的风把她的衣角吹向一边。',
      opts: [
        {
          t: '听',
          res: '她说了三句话，都是台上不能错的次序。说完站起来走了。',
          fx: (s, e) => {
            addTribBoost(s, 0.05);
            addFavor(s, 'jiangyi', 6);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '不听',
          res: '你从她旁边走过去。她在身后说：那就自己扛。',
          fx: (s, e) => {
            ensure(s).wu += 2;
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问她为什么还来',
          res: '她想了一会儿：「看看你还敢不敢拒第二次。」',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'jiangyi', 4);
            ledgerSettle(s, e.id);
            next(s, e, { years: 5, note: '绛衣说，她只是想看你还敢不敢拒第二次' });
          },
        },
      ],
    },
    {
      branch: 'refuse',
      title: '第二次',
      body: () => '她真的又来了，手里这次没有丹。「再问你一次，」她说，「这回没有东西给你。」她站的位置比上回近，袖口上沾着一点泥，眼睛没有离开你的手。路边的草叶上挂着露水。',
      opts: [
        {
          t: '还是不',
          res: '她看了你一会儿，转身走了。这回没留话。',
          fx: (s, e) => {
            ensure(s).wu += 2;
            addFavor(s, 'jiangyi', 2);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '这次接了',
          res: '她把袖子里的东西递过来，还是温的。',
          fx: (s, e) => {
            addSpanYears(s, 2);
            addFavor(s, 'jiangyi', 8);
            log(s, 'deed', '你第二次没有拒绛衣。', 'jiangyi');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
    {
      branch: 'keep',
      title: '那颗丹还在',
      body: () => '丹在怀里放了七年，香气一点没散。有同门从你身边过，忽然回头看了一眼。你把丹摸出来，丹衣上有一道细纹，香气顺着指缝散开，那个人已经走远了。窗外的风把门吹开一条缝。',
      opts: [
        {
          t: '吃了',
          res: '你把它咽下去。那天夜里你睡得很沉，醒来时窗外已经换了季。',
          fx: (s, e) => {
            addSpanYears(s, 2);
            log(s, 'evil', '你把那颗一直没吃的丹吃了。', 'jiangyi');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '埋进后山',
          res: '你在后山找了块湿土，把它埋了。上面压了一块石头。',
          fx: (s, e) => {
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '还给绛衣',
          res: '她接过去，放在鼻子底下闻了闻。「你还真是，一口没动。」',
          fx: (s, e) => {
            addFavor(s, 'jiangyi', 10);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};