/* 灵墟 · 事件卡扩展包 3（协作者内容区：E-04 第三幕·渡劫前/暮年/回响型 · +30 张；lead 只做接线，勿动 data_act2.js / data_early.js 等已有文件）
 *
 * 写法完全照搬 src/data_act2.js：在数组尾部追加卡，字段只动既有字段。
 * 结构：{ id: 'a2e3_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 ≤8、悟 ≤2、业力 ±1、灵石 ±2~4）；log 用 deed/omen/bond/grudge；不新增 NPC/物品/系统字段。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 自检：node --check src/data_events_ext3.js；node scripts/sim-events.mjs 40；临时脚本校验 id 前缀/唯一性/必填字段。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi, bond } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT3 = [
  {
    id: 'a2e3_name_on_wall',
    once: true,
    scenes: ['tribulation'],
    kicker: '第三幕 · 排期',
    ageMin: 50,
    ageMax: 80,
    title: '你的名字在第三块',
    body: '山壁上挂着木牌，写的是上台的次序。你的名字在第三块，墨是新的。守台老人说，前两块的人都上去了，一个下来过。',
    opts: [
      {
        t: '问他哪个下来了（−1 年）',
        res: '他指了指最上面那块。那块牌子背面朝外，风一吹，绳子磨得吱吱响。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_name_on_wall');
          log(s, 'deed', '你问守台老人，前两块牌子里哪一个下来了。');
        },
      },
      {
        t: '把自己的牌子摘下来',
        res: '摘了之后山壁空出一块，风照样响。第二年那个位置挂上了别人的名字。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2e3_name_on_wallb');
          log(s, 'omen', '你把写着自己名字的木牌从山壁上摘了下来。');
        },
      },
      {
        t: '回去把事办完（−1 年）',
        res: '你算了一下日子，还有一个冬天。你把冬天该做的事列在一张纸上，列了七件。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e3_name_on_wallc');
          log(s, 'deed', '看过排期之后，你把剩下的日子列成一张七件事的纸。');
        },
      },
    ],
  },
  {
    id: 'a2e3_strike_name',
    once: true,
    scenes: ['tribulation'],
    kicker: '第三幕 · 划名',
    ageMin: 52,
    ageMax: 80,
    title: '簿上划掉',
    body: '上台前有一道旧例：把自己的名字从名册上划掉。守台老人把簿子摊在膝上，笔递过来，笔尖是干的，要自己呵开。',
    opts: [
      {
        t: '划掉（−1 年）',
        res: '一笔划下去，墨很浓。他合上簿子，说你的事山上就不记了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          bond(s, 'laozu', 1);
          mark(s, 'a2e3_strike_name');
          log(s, 'deed', '上台前你把自己的名字从名册上划掉了。');
        },
      },
      {
        t: '不划，留着',
        res: '他没劝。簿子合上时，你的名字还在那一页的中间。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e3_strike_nameb');
          log(s, 'omen', '上台前该划名字，你没划。');
        },
      },
      {
        t: '翻一翻前面几页',
        res: '前面几页的名字大半划掉了，有几个划得很轻，还能认出来。你认得其中一个。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_strike_namec');
          log(s, 'deed', '上台前你翻了名册的前几页，认出一个很轻的划痕。');
        },
      },
    ],
  },
  {
    id: 'a2e3_child_watch',
    once: true,
    scenes: ['tribulation'],
    kicker: '第三幕 · 台下',
    ageMin: 48,
    ageMax: 72,
    title: '来看雷的孩子',
    body: '台下站着个孩子，仰着头，手里攥着一块干粮。第一道雷落下来时他没躲，第二道才往后退了半步。他问你：上面的人疼不疼。',
    opts: [
      {
        t: '说疼（−1 年）',
        res: '他哦了一声，把干粮掰了一半给你。你们站在台下，把那一场雷看完。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e3_child_watch');
          log(s, 'deed', '台下的孩子问上面的人疼不疼，你说疼。');
        },
      },
      {
        t: '说不疼',
        res: '他信了，往前站了两步。你伸手把他拉回来，手心全是汗。',
        fx: (s) => {
          gainMerit(s, 2);
          ensure(s).karma += 1;
          mark(s, 'a2e3_child_watchb');
          log(s, 'omen', '台下的孩子问疼不疼，你说不疼，他往前站了两步。');
        },
      },
      {
        t: '带他下台去',
        res: '他一路回头。走到台下拐角，第八道雷落下来，声音比刚才闷。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e3_child_watchc');
          log(s, 'deed', '你把台下看雷的孩子带离了台边。');
        },
      },
    ],
  },
  {
    id: 'a2e3_old_rope',
    once: true,
    scenes: ['tribulation'],
    kicker: '第三幕 · 那根绳',
    ageMin: 52,
    ageMax: 80,
    title: '他手里的绳',
    body: '守台老人手里一直捏着一根绳，绳头磨得发亮。这月他坐在台阶上起不来了，绳还捏着。有人问他这绳做什么用，他没答。',
    opts: [
      {
        t: '替他捏着（−1 年）',
        res: '绳比看着沉，绳芯里像裹了东西。你捏了一夜，他从晚上睡到天亮。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          bond(s, 'laozu', 1);
          mark(s, 'a2e3_old_rope');
          log(s, 'deed', '守台老人起不来了，你替他捏了一夜的绳。');
        },
      },
      {
        t: '把绳解开看看（−1 年）',
        res: '解开一寸就看见里头裹着一根头发，白的。你原样又缠了回去，缠了半年才缠回原样。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'laozu', -1);
          mark(s, 'a2e3_old_ropeb');
          log(s, 'omen', '你把守台老人手里的绳解开一寸，里头裹着一根白头发。');
        },
      },
      {
        t: '问他这绳给谁',
        res: '他说给上去没下来的人。说完把手松了松，绳子在指间滑了半寸。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e3_old_ropec');
          log(s, 'deed', '你问守台老人，那根绳是给谁的。');
        },
      },
    ],
  },
  {
    id: 'a2e3_boots',
    once: true,
    scenes: ['tribulation'],
    kicker: '第三幕 · 脱鞋',
    ageMin: 50,
    ageMax: 80,
    title: '鞋留在台下',
    body: '台上有个规矩：上去前脱鞋，鞋留在台下的石台上。石台上摆着七八双，都有年头了，有一双还是新的，鞋底没沾过泥。',
    opts: [
      {
        t: '把自己的鞋摆上去（−1 年）',
        res: '鞋跟并齐，鞋尖朝台。摆完你看了很久，才转身上台阶。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e3_boots');
          log(s, 'deed', '上台前你把鞋摆在台下的石台上，鞋尖朝台。');
        },
      },
      {
        t: '把那双新的收起来',
        res: '新鞋底下压着一张纸，写着一个名字，纸已经软了。你把它放回原处。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_bootsb');
          log(s, 'deed', '石台上那双新鞋底下压着一张写名字的纸，你放了回去。');
        },
      },
      {
        t: '数一数有几双',
        res: '八双，四双是同一个人的尺码。你数完就下去了，没上台。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e3_bootsc');
          log(s, 'omen', '你在石台上数了八双鞋，发现四双是同一个人的尺码。');
        },
      },
    ],
  },
  {
    id: 'a2e3_peer_ash',
    once: true,
    scenes: ['tribulation'],
    kicker: '第三幕 · 同辈',
    ageMin: 48,
    ageMax: 76,
    title: '同辈没下来',
    body: '一起进山的人上月上了台，没下来。台上扫过一遍，只余下一小堆灰，风一吹就散。守台老人把灰扫进坑里，没让别人碰。',
    opts: [
      {
        t: '讨一把灰（−1 年）',
        res: '他给了你一小撮，用纸包着。你把它带回洞府，放在窗台上，没敢埋。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e3_peer_ash');
          log(s, 'deed', '同辈渡劫没下来，你向守台老人讨了一小撮灰。');
        },
      },
      {
        t: '下去替他收拾屋子',
        res: '屋里的被褥还叠着，桌上有半碗冷粥。你把粥倒了，碗洗了，摆回原处。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e3_peer_ashb');
          log(s, 'deed', '同辈渡劫没下来，你替他收拾了屋子，洗了那半碗粥的碗。');
        },
      },
      {
        t: '在台下站了一年（−1 年）',
        res: '你站在台下看了一会儿，坑边的土是新的，比别处松。这一年你常来站。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e3_peer_ashc');
          log(s, 'omen', '同辈渡劫没下来，你在台下站了一会儿，什么也没做。');
        },
      },
    ],
  },
  {
    id: 'a2e3_cave_handover',
    once: true,
    scenes: ['realm'],
    kicker: '第三幕 · 交屋',
    ageMin: 46,
    ageMax: 76,
    title: '把洞府交出去',
    body: '管事的来问，你这一间洞府打算交给谁。石壁上那道旧裂缝还在，风还从缝里进来。你在这屋里住了四十年，东西不多，一件一件都认得。',
    opts: [
      {
        t: '交给一个新来的（−1 年）',
        res: '那孩子进屋先摸了摸石壁的缝。你把草席留给他，席边的焦痕还在。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          bond(s, 'w_01', 1);
          mark(s, 'a2e3_cave_handover');
          log(s, 'deed', '你把住了四十年的洞府交给一个新来的弟子。');
        },
      },
      {
        t: '谁也不交，空着',
        res: '管事的在册子上写了「空」。此后那间屋子一直空着，缝里的风照旧。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e3_cave_handoverb');
          log(s, 'omen', '管事的问洞府交给谁，你说谁也不交。');
        },
      },
      {
        t: '先把屋里东西烧了（−1 年）',
        res: '烧到那张草席时火顿了一下，焦痕处烧得最快。烧完屋里干净得像没人住过。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_cave_handoverc');
          log(s, 'deed', '搬出洞府前，你把屋里的旧东西烧了。');
        },
      },
    ],
  },
  {
    id: 'a2e3_old_bones',
    once: true,
    scenes: ['realm'],
    kicker: '第三幕 · 阴天',
    ageMin: 45,
    ageMax: 75,
    title: '骨头里的天气',
    body: '阴天还没到，骨头先知道了。旧伤在小臂上，是当年比试留下的，这些年缩成一团硬块。今天它又开始发酸。小臂那段旧伤摸上去硬邦邦的，皮色比旁边深，转腕时里头有一声轻响。你把袖子撸到肘上，对着窗外的阴天看了会儿，天气还没变。',
    opts: [
      {
        t: '照旧忍着（−1 年）',
        res: '忍着的那一年，你把左手练得比右手稳。酸还在，只是不碍事了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_old_bones');
          log(s, 'deed', '旧伤逢阴天发酸，你忍着，把左手练稳了。');
        },
      },
      {
        t: '拿灵石买药敷（灵石 −3）',
        res: '药是黑的，敷上去凉。那一年阴天少了，酸也没全消。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 3);
          mark(s, 'a2e3_old_bonesb');
          log(s, 'deed', '旧伤发酸，你拿灵石买了药敷。');
        },
      },
      {
        t: '去问当年砍你的人还在不在',
        res: '打听了半年，说那人在南边一个镇上教孩子练拳，手也废了一只。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e3_old_bonesc');
          log(s, 'omen', '旧伤发酸，你去打听当年砍伤你的人还在不在。');
        },
      },
    ],
  },
  {
    id: 'a2e3_mirror_old',
    once: true,
    scenes: ['realm'],
    kicker: '第三幕 · 镜',
    ageMin: 50,
    ageMax: 80,
    title: '镜里的人',
    body: '洞府的铜镜擦得很亮。镜里的人比你记得的老，眼下的皮松了，鬓角是灰的。你抬了抬手，镜里的人也抬手，动作慢了半拍。铜镜的边沿起了绿锈，镜面却擦得没有一丝水痕，台面上搁着一把断齿的木梳。你凑近一步，镜子里的人也跟着近，眉毛上沾了一点白灰。',
    opts: [
      {
        t: '把镜面转过去（−1 年）',
        res: '转过去的镜面照墙上那道缝。缝里的风把镜上的灰又吹了一层。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e3_mirror_old');
          log(s, 'deed', '你把洞府的铜镜转过去，镜面朝着墙。');
        },
      },
      {
        t: '对着镜子把头发束好',
        res: '束了三回才束齐。束完你站直了些，肩膀有点响。',
        fx: (s) => {
          gainMerit(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2e3_mirror_oldb');
          log(s, 'deed', '你在铜镜前把头发束了三回才束齐。');
        },
      },
      {
        t: '拿布盖上',
        res: '布是旧的，盖上去之后镜子成了一个方形的鼓包。此后你找东西都得想。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e3_mirror_oldc');
          log(s, 'omen', '你拿一块旧布把洞府的铜镜盖上了。');
        },
      },
    ],
  },
  {
    id: 'a2e3_burn_notes',
    once: true,
    scenes: ['realm'],
    kicker: '第三幕 · 手记',
    ageMin: 48,
    ageMax: 78,
    title: '一箱手记',
    body: '这些年记下的东西装了一箱：丹方、口诀、谁欠谁、哪天出了什么事。纸有的发脆，一翻就掉渣。你蹲在箱前，火盆就在旁边。纸箱的边角被潮气咬软了，里面几本册子的线头发黑，火盆里的炭已经烧到发白。你抽出一张，纸背透出当年的墨迹，手指一捏就碎。',
    opts: [
      {
        t: '全烧了（−1 年）',
        res: '烧了一个时辰。有一页烧到一半飞起来，落在石壁上，自己灭了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e3_burn_notes');
          log(s, 'deed', '你把手记全烧了，有一页飞起来落在石壁上。');
        },
      },
      {
        t: '挑出丹方留下（−1 年）',
        res: '挑出十七张，剩下的烧了。留下的那十七张，你按年份排好，用麻绳捆了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e3_burn_notesb');
          log(s, 'deed', '一箱手记里，你挑出十七张丹方留下，其余烧了。');
        },
      },
      {
        t: '整箱送给管阁的',
        res: '他翻了翻，说这些东西该进档。抬走时箱子底掉了，纸撒了一地。',
        fx: (s) => {
          gainMerit(s, 5);
          mark(s, 'a2e3_burn_notesc');
          log(s, 'deed', '你把一箱手记整箱送给了管阁的。');
        },
      },
    ],
  },
  {
    id: 'a2e3_count_years',
    once: true,
    scenes: ['realm'],
    kicker: '第三幕 · 数',
    ageMin: 52,
    ageMax: 80,
    title: '还剩几年',
    body: '你不算命，但会数。数完还剩的年头，比一炉丹的时间长，比一个闭关短。窗外的树今年又高了一截，你没看清是哪一枝长的。',
    opts: [
      {
        t: '照数着过（−1 年）',
        res: '这一年你把日子分成几段，一段一件事。年底发现有三段空着，也没补。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_count_years');
          log(s, 'deed', '你算过剩下的年头，把日子分成几段过。');
        },
      },
      {
        t: '不数了，就这么过（−1 年）',
        res: '不数之后，日子过得快。有一天你发现树又高了，想不起是什么时候的事。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e3_count_yearsb');
          log(s, 'omen', '你不再数剩下的年头。');
        },
      },
      {
        t: '去问守台老人还剩几年',
        res: '他说问这个的人，往往还剩得比想的多。说完让你把手伸出来，看了掌纹。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'laozu', 1);
          mark(s, 'a2e3_count_yearsc');
          log(s, 'deed', '你去问守台老人自己还剩几年，他看了你的掌纹。');
        },
      },
    ],
  },
  {
    id: 'a2e3_last_walk',
    once: true,
    scenes: ['map'],
    kicker: '第三幕 · 旧路',
    ageMin: 46,
    ageMax: 74,
    title: '走一遍旧路',
    body: '从山门到后山那条路，你走了几十年。今年路边多了两处新坟，少了一棵老树。走到岔口时，你忘了自己本来是去做什么的。石板缝里长出的草比从前高，路边的石凳缺了一条腿，用石头垫着，歪向一边。风从后山下来，带着松针味，你的鞋底踩在碎叶上，声音很轻。',
    opts: [
      {
        t: '走完，走到头（−1 年）',
        res: '路的尽头是一道塌了的石墙。你在墙根坐了一会儿，回去时才想起出门是为打水。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e3_last_walk');
          log(s, 'deed', '你把从山门到后山的旧路走了一遍，走到塌了的石墙。');
        },
      },
      {
        t: '在岔口站一会儿就回',
        res: '站了一会儿，风从两边过。回去的路上你想起出门是为了打水。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e3_last_walkb');
          log(s, 'omen', '你在旧路的岔口站了一会儿就回去了。');
        },
      },
      {
        t: '绕去那两处新坟看看',
        res: '一块碑上有名字，另一块还空着。你把手里的东西放下，站了一会儿。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e3_last_walkc');
          log(s, 'deed', '旧路边多了两处新坟，你绕过去看了看，其中一块碑还空着。');
        },
      },
    ],
  },
  {
    id: 'a2e3_grave_same_year',
    once: true,
    scenes: ['map'],
    kicker: '第三幕 · 上坟',
    ageMin: 46,
    ageMax: 76,
    title: '碑上七个名字',
    body: '碑上刻着和你同一年进山的人的名字，一共七个，这是最后一个。碑前的土是新的，有人刚来过，香灰还没凉。碑面上的刻痕里积着雨水，名字的字口还新，土边压着几张没烧尽的纸钱。你蹲下拨了拨香灰，底下还有一点温热，灰里埋着半截火柴头。',
    opts: [
      {
        t: '把香续上（−1 年）',
        res: '香是从山下买的，粗，烧得慢。你坐到手冷，香还剩半截。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e3_grave_same_year');
          log(s, 'deed', '同一年进山的最后一个人也走了，你在碑前把香续上。');
        },
      },
      {
        t: '把碑上的字描一遍',
        res: '你拿指头蘸了香灰描，描到最后一笔，风把灰吹散了。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e3_grave_same_yearb');
          log(s, 'deed', '你用香灰把同辈碑上的字描了一遍。');
        },
      },
      {
        t: '把自己那份香留着（−1 年）',
        res: '你把香揣回袖子。回屋之后它折成两截，你还是收着。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e3_grave_same_yearc');
          log(s, 'omen', '同辈的碑前，你把自己那份香收了回来。');
        },
      },
    ],
  },
  {
    id: 'a2e3_drawer_letter',
    once: true,
    scenes: ['map'],
    kicker: '第三幕 · 旧信',
    ageMin: 48,
    ageMax: 76,
    title: '没寄出去的信',
    body: '抽屉最底下压着一封信，是你二十几岁写的，没寄出去。封口的浆糊干了，一碰就碎。收信人的名字你认得，人已经不在了。抽屉底上落着一层细灰，信纸边缘泛黄，封口处还粘着半根断线。你把信拿起来，对着窗光，里头那张纸透出淡淡的折痕。',
    opts: [
      {
        t: '拆开看（−1 年）',
        res: '信里写的是一件小事，问对方有没有把借的东西还上。你笑了很久。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          mark(s, 'a2e3_drawer_letter');
          log(s, 'deed', '你拆开了二十几岁没寄出去的那封信，写的是催人还东西。');
        },
      },
      {
        t: '原样压回去',
        res: '压回去之后，抽屉合不严。你用一块布垫了垫。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e3_drawer_letterb');
          log(s, 'omen', '你把二十几岁没寄出去的信原样压回抽屉。');
        },
      },
      {
        t: '烧在窗下',
        res: '纸烧起来卷成筒。烧完窗下的土是黑的，你用手抹平了。',
        fx: (s) => {
          gainMerit(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2e3_drawer_letterc');
          log(s, 'deed', '你把二十几岁没寄出去的信烧在窗下。');
        },
      },
    ],
  },
  {
    id: 'a2e3_empty_stall',
    once: true,
    scenes: ['map'],
    kicker: '第三幕 · 马棚',
    ageMin: 44,
    ageMax: 70,
    title: '马棚空了',
    body: '马棚里只剩一根缰绳，挂在钉子上。当年那匹早被调去拉车，后来听说死在山下。槽底的干秸秆还是你走之前那一层。钉子周围的木头被绳磨出一道凹槽，槽里塞着几根旧草茎，马棚里一股干土味。你伸手拽了拽缰绳，皮子发硬，弯一下就有细屑掉下来。',
    opts: [
      {
        t: '把缰绳收起来（−1 年）',
        res: '绳上有汗渍，硬得像木头。你把它绕成三圈，收在箱底。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_empty_stall');
          log(s, 'deed', '马棚空了，你把挂在钉子上的缰绳收进箱底。');
        },
      },
      {
        t: '把槽底的秸秆清了',
        res: '清到最底下有一小块骨头，不知道是什么的。你把它埋在马棚外。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e3_empty_stallb');
          log(s, 'deed', '你把马槽底的旧秸秆清了，底下有一小块骨头。');
        },
      },
      {
        t: '在棚里坐一会儿',
        res: '棚顶漏，光一条一条落在地上。你坐到日头偏西，缰绳还挂在那儿。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2e3_empty_stallc');
          log(s, 'omen', '空马棚里你坐了一个下午。');
        },
      },
    ],
  },
  {
    id: 'a2e3_road_boy',
    once: true,
    scenes: ['map'],
    kicker: '第三幕 · 少年',
    ageMin: 46,
    ageMax: 72,
    title: '山道上的少年',
    body: '山道上有个少年，背着一柄比胳膊长的木剑，走一段歇一段。他问你山门还有多远。你当年也是这个岁数，也是这条路。少年的木剑柄上缠着布条，布条被手心磨得发黑，他每歇一次就把剑换到另一只肩上。他的鞋比脚大出一指，走起来哒哒响，脚后跟磨红了。',
    opts: [
      {
        t: '带他一段（−1 年）',
        res: '走到山门，他把木剑换了个肩，说了句多谢就跑了。登记簿上多了一个名字。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          bond(s, 'w_01', 1);
          mark(s, 'a2e3_road_boy');
          log(s, 'deed', '山道上有个背木剑的少年，你带他走到了山门。');
        },
      },
      {
        t: '告诉他还有十里',
        res: '他谢了你，往前走了两步又回头问：测不出灵根能不能留下。你没答。',
        fx: (s) => {
          gainMerit(s, 2);
          ensure(s).wu += 1;
          mark(s, 'a2e3_road_boyb');
          log(s, 'deed', '山道上的少年问还有多远，你告诉他还有十里。');
        },
      },
      {
        t: '劝他回去',
        res: '他站了一会儿，说家里已经没人了。说完接着往上走。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e3_road_boyc');
          log(s, 'omen', '山道上的少年要上山，你劝他回去。');
        },
      },
    ],
  },
  {
    id: 'a2e3_old_debtor',
    once: true,
    scenes: ['map'],
    kicker: '第三幕 · 旧账',
    ageMin: 48,
    ageMax: 74,
    title: '来还东西的人',
    body: '山道上有人拦住你，说四十年前欠过你一样东西，今天来还。他从包里取出一个布卷，打开是一只旧水囊，皮都硬了。他说一直记着。布卷的边角磨得发亮，打开时一股旧皮子味，水囊口用木塞堵着，塞子上缠着麻线。他的手背上青筋凸起，站在那儿，鞋底的泥已经干了。',
    opts: [
      {
        t: '收下（−1 年）',
        res: '水囊你带回去了，挂在墙上。它已经不装水了，你还挂着。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e3_old_debtor');
          log(s, 'deed', '四十年前欠你东西的人来还了一只旧水囊，你收下了。');
        },
      },
      {
        t: '说不用还了',
        res: '他把水囊捧在手里，站了很久，最后还是放在你脚边走了。',
        fx: (s) => {
          gainMerit(s, 5);
          mark(s, 'a2e3_old_debtorb');
          log(s, 'deed', '四十年前的旧账有人来还，你说不用还了。');
        },
      },
      {
        t: '问他这四十年怎么过的',
        res: '他说了半个时辰，都是些零碎事。说到最后他忘了自己本来要说什么。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          mark(s, 'a2e3_old_debtorc');
          log(s, 'deed', '来还旧账的人讲了半个时辰这四十年。');
        },
      },
    ],
  },
  {
    id: 'a2e3_register_keeper',
    once: true,
    scenes: ['gate'],
    kicker: '第三幕 · 登记',
    ageMin: 45,
    ageMax: 72,
    title: '这回换你登记',
    body: '门房的登记簿换到你这儿。来往的人写名字、写来意，你只管看。今天来了个不肯报名的，斗笠压得低，说来还东西。',
    opts: [
      {
        t: '按规矩不让进（−1 年）',
        res: '他在门外站到天黑，把布包放在门槛上走了。包很轻，你没打开。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e3_register_keeper');
          log(s, 'deed', '这回换你登记，你把不肯报名的人拦在了门外。');
        },
      },
      {
        t: '让他进，自己记一笔',
        res: '你在簿上写「一人，未名」。写完看了一会儿，想起自己年轻时也写过这四个字。',
        fx: (s) => {
          gainMerit(s, 2);
          ensure(s).karma += 1;
          mark(s, 'a2e3_register_keeperb');
          log(s, 'deed', '你放一个不肯报名的人进山门，簿上写「一人，未名」。');
        },
      },
      {
        t: '摘下他的斗笠',
        res: '是个熟人，比你老。他说路过，顺便看看。你让开路，他进去走了很久才出来。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e3_register_keeperc');
          log(s, 'deed', '你摘下不肯报名那人的斗笠，是个比你老的熟人。');
        },
      },
    ],
  },
  {
    id: 'a2e3_return_thing',
    once: true,
    scenes: ['gate'],
    kicker: '第三幕 · 还物',
    ageMin: 46,
    ageMax: 74,
    title: '还回去',
    body: '你手里有一样不是自己的东西：一把旧鞘，或者是半块灵石，或者一句没说清的话。当年拿的时候不觉得，现在拿着沉。',
    opts: [
      {
        t: '送回原处（−1 年）',
        res: '原处已经变了样，墙重修过。你把东西放在墙根，站了一会儿才走。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2e3_return_thing');
          log(s, 'deed', '你把一样不是自己的旧物送回了原处。');
        },
      },
      {
        t: '交给管事的',
        res: '他问是哪年的事，你说了个年份。他在册子上记了一行，把东西收进柜子。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e3_return_thingb');
          log(s, 'deed', '你把一样不是自己的旧物交给了管事的。');
        },
      },
      {
        t: '留着',
        res: '你把它放回箱底。箱子合上时有一点响，像里面还有别的东西。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e3_return_thingc');
          log(s, 'omen', '手里的旧物该还，你留着了。');
        },
      },
    ],
  },
  {
    id: 'a2e3_wait_gate',
    once: true,
    scenes: ['gate'],
    kicker: '第三幕 · 等人',
    ageMin: 50,
    ageMax: 78,
    title: '在门口等',
    body: '你在山门口站了三天，等一个说会回来的人。第三天守门的小弟子给你搬了条凳子。他知道你等的是谁，但没问。',
    opts: [
      {
        t: '等到第七天（−1 年）',
        res: '第七天落雪，你把凳子还回去，说不再等了。小弟子扫了扫凳上的雪。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e3_wait_gate');
          log(s, 'deed', '你在山门口等了七天，等到落雪才把凳子还回去。');
        },
      },
      {
        t: '托人带信出去（灵石 −2）',
        res: '带信的人去了三个月，回来说那地方没人认得这名字。灵石他没退。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 3);
          mark(s, 'a2e3_wait_gateb');
          log(s, 'deed', '你在山门口等人，托人带信出去，那人说没找到。');
        },
      },
      {
        t: '第二天就不来了',
        res: '凳子还给门房时他说，前年也有个人这样等，等了半个月。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e3_wait_gatec');
          log(s, 'omen', '你在山门口等了两天，就不去了。');
        },
      },
    ],
  },
  {
    id: 'a2e3_market_changed',
    once: true,
    scenes: ['plaza'],
    kicker: '第三幕 · 集市',
    ageMin: 44,
    ageMax: 72,
    title: '摊子换了人',
    body: '剑市还是那条街，摊主换了一茬。你找了半天，那个收旧符的摊子没有了，位置摆着一个卖糖的。糖是红的，插在草把上。街边的木牌换了新漆，漆味还没散，原先挂招牌的铁钩还留在墙里，锈了一圈。卖糖的用竹签在糖稀里转了一下，拉出一根细丝，风一吹就断了。',
    opts: [
      {
        t: '问原来那摊去哪了（−1 年）',
        res: '卖糖的想了想，说那老头去年冬天没来，摊子被人挪走了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_market_changed');
          log(s, 'deed', '剑市上收旧符的摊子没了，你去问了卖糖的。');
        },
      },
      {
        t: '买一根糖（灵石 −1）',
        res: '糖硬，咬了半天。你举着它走完整条街，像举着什么。',
        fx: (s) => {
          spendLingshi(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e3_market_changedb');
          log(s, 'deed', '剑市变了样，你买了一根插在草把上的红糖。');
        },
      },
      {
        t: '转一圈就走（−1 年）',
        res: '走到街口你回头看了一眼。那条街比记忆里短，两边都窄。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e3_market_changedc');
          log(s, 'omen', '剑市换了人，你转了一圈就走。');
        },
      },
    ],
  },
  {
    id: 'a2e3_teach_young',
    once: true,
    scenes: ['plaza'],
    kicker: '第三幕 · 教一手',
    ageMin: 45,
    ageMax: 74,
    title: '他学得快',
    body: '有个后生天天在广场练一个起手，练了三个月不对。你看了一会儿，走过去说手要再低半寸。他试了一次就对了。后生脚边的石板被踩出一小块干印，他手里那根木棍比别人的短一截，握处磨得发亮。他做了两遍，第三遍胳膊发酸，还是把半寸沉下去。',
    opts: [
      {
        t: '教他三天（−1 年）',
        res: '三天后他起手是对的，收势还不行。他说会自己练。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          bond(s, 'w_01', 1);
          mark(s, 'a2e3_teach_young');
          log(s, 'deed', '你在广场教了一个后生三天起手。');
        },
      },
      {
        t: '只说那一句就走',
        res: '他追上来问是谁，你没回头。第二天他起手对了，广场上多了一个人。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e3_teach_youngb');
          log(s, 'deed', '你只指点了广场上那个后生一句就走。');
        },
      },
      {
        t: '问他要不要拜师',
        res: '他愣住，说家里已经给他定了一个师父。说完低头接着练。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2e3_teach_youngc');
          log(s, 'omen', '你问广场上的后生要不要拜师，他说家里定了人。');
        },
      },
    ],
  },
  {
    id: 'a2e3_sell_tools',
    once: true,
    scenes: ['plaza'],
    kicker: '第三幕 · 卖旧物',
    ageMin: 48,
    ageMax: 76,
    title: '铁匠收旧铁',
    body: '你把不用的东西收拾出来：一只缺角的丹炉、两把卷刃的剑、一捆锈了的符钉。铁匠看了看，说按斤称，一共三块灵石。铁匠铺的地上堆着断犁头、旧马掌和半截铁链，砧子边上搁着一只盛水的破陶盆。他拎起那把卷刃的剑，在砧子边敲了一下，铁锈簌簌往下掉。',
    opts: [
      {
        t: '按斤卖了（灵石 +3）',
        res: '他把东西丢进铁堆，声音很闷。你走出两步，又回头看了一眼那捆符钉。',
        fx: (s) => {
          addLingshi(s, 3);
          gainMerit(s, 1);
          mark(s, 'a2e3_sell_tools');
          log(s, 'deed', '你把缺角丹炉、卷刃剑和锈符钉按斤卖给了铁匠。');
        },
      },
      {
        t: '只卖炉，剑留着',
        res: '铁匠说剑留着也是锈。你把剑抱回去，擦了一遍，还是锈。',
        fx: (s) => {
          addLingshi(s, 2);
          ensure(s).wu += 1;
          mark(s, 'a2e3_sell_toolsb');
          log(s, 'deed', '旧物里你只卖了缺角的丹炉，卷刃的剑留了下来。');
        },
      },
      {
        t: '都不卖，原样搬回去',
        res: '搬回去堆在墙角。屋里更挤了，走路要侧身。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e3_sell_toolsc');
          log(s, 'omen', '铁匠按斤收旧物，你一样也没卖，原样搬了回去。');
        },
      },
    ],
  },
  {
    id: 'a2e3_own_page',
    once: true,
    scenes: ['library'],
    kicker: '第三幕 · 旧纸',
    ageMin: 50,
    ageMax: 78,
    title: '自己写的那页',
    body: '翻一本旧册，中间夹着一页自己写的字，是你三十几岁抄的。字比现在硬，最后一行写着一个日期，那天你做了什么已经想不起来。那页纸比册子里其他纸都硬，边角却卷了，墨色发褐，日期的笔画写得尤其重。你用指腹抹了抹那个日期，指头上沾了一点干墨。',
    opts: [
      {
        t: '把这一页抽出来（−1 年）',
        res: '抽出来之后册子薄了一点。你把这一页带回去，放在那箱手记最上面。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_own_page');
          log(s, 'deed', '你在旧册里翻到自己三十几岁抄的一页，抽出来带走了。');
        },
      },
      {
        t: '照那天的日期往前想',
        res: '想了半日，只想起那天下过雨。你把册子合上，放回架。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          mark(s, 'a2e3_own_pageb');
          log(s, 'deed', '你对着自己抄的那页上的日期想了半日，只想起下过雨。');
        },
      },
      {
        t: '原样夹回去',
        res: '夹回去时纸角折了一下。下次再翻，未必还记得在哪一本。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e3_own_pagec');
          log(s, 'omen', '你把自己三十几岁抄的一页原样夹回了旧册。');
        },
      },
    ],
  },
  {
    id: 'a2e3_borrow_young',
    once: true,
    scenes: ['library'],
    kicker: '第三幕 · 管阁',
    ageMin: 50,
    ageMax: 78,
    title: '后生来借书',
    body: '管阁的换了人，是个年轻弟子。他来问你，最高那排的书能不能借给外门。你说当年那排是不借的，他哦了一声，站在原地没走。他袖口还带着新浆洗的硬褶，手里的钥匙串用红绳系着，绳头刚编过。阁里比从前静，架上的灰也薄了，他站在那儿，一直没挪脚。',
    opts: [
      {
        t: '说借吧（−1 年）',
        res: '他抱了一摞下去，脚步很快。第二个月那排书少了两本，他没敢报。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          bond(s, 'w_01', 1);
          mark(s, 'a2e3_borrow_young');
          log(s, 'deed', '年轻弟子问最高那排书能不能借，你说借吧。');
        },
      },
      {
        t: '说不借，规矩是规矩',
        res: '他点头，把梯子搬回墙角。此后那排书再没人动过，灰积得能写字。',
        fx: (s) => {
          gainMerit(s, 2);
          ensure(s).wu += 1;
          mark(s, 'a2e3_borrow_youngb');
          log(s, 'deed', '年轻弟子想借最高那排书，你说规矩是规矩。');
        },
      },
      {
        t: '自己上去给他取一本',
        res: '爬到第四档，横档是新换的。你取了一本，说就这一本，别弄脏。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          ensure(s).wu += 1;
          mark(s, 'a2e3_borrow_youngc');
          log(s, 'deed', '你亲自爬上梯子，给年轻弟子取了一本书。');
        },
      },
    ],
  },
  {
    id: 'a2e3_old_tree',
    once: true,
    scenes: ['forest'],
    kicker: '第三幕 · 老树',
    ageMin: 44,
    ageMax: 72,
    title: '刻的字高了',
    body: '林子里那棵树上刻着一个名字，是你年轻时刻的。刻的时候齐眉，现在齐胸。树长得慢，人缩得快。字迹被树皮撑开了。',
    opts: [
      {
        t: '再刻一遍（−1 年）',
        res: '你按原来的笔画重刻，刻完比原来的深。过后手抖了一夜。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_old_tree');
          log(s, 'deed', '你在老树上把年轻时刻的名字重刻了一遍。');
        },
      },
      {
        t: '拿刀把字削平',
        res: '削掉一层树皮，白茬很新。明年这块地方会长出新的皮，字就没了。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2e3_old_treeb');
          log(s, 'deed', '你把老树上自己刻的名字削平了。');
        },
      },
      {
        t: '摸一摸就走',
        res: '树皮粗，字被撑得看不出笔画。你摸了很久才认出第一个字。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e3_old_treec');
          log(s, 'omen', '你在老树前摸了一会儿自己刻的字，认不出笔画。');
        },
      },
    ],
  },
  {
    id: 'a2e3_last_herb',
    once: true,
    scenes: ['forest'],
    kicker: '第三幕 · 最后一味',
    ageMin: 44,
    ageMax: 70,
    title: '崖边那株',
    body: '那一味药长在崖边，你采了半辈子。今年的这株熟得正好，你伸手的时候手抖了一下，指尖碰掉了一片叶。',
    opts: [
      {
        t: '稳住，慢慢采（−1 年）',
        res: '你在崖边蹲了半个时辰，采下来根是完整的。回去的路上你一直握着它。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          addLingshi(s, 2);
          mark(s, 'a2e3_last_herb');
          log(s, 'deed', '崖边那味药，你稳住手慢慢采了下来，根是完整的。');
        },
      },
      {
        t: '连土一并挖走（−1 年）',
        res: '挖回去种在屋后，第二年没发芽。崖边那处空了，露出石头。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).karma += 1;
          mark(s, 'a2e3_last_herbb');
          log(s, 'omen', '你把崖边那株药连土挖了回去，种在屋后没发芽。');
        },
      },
      {
        t: '不采了，留给它结籽',
        res: '你退了半步，看了一会儿。风把叶子吹得翻过来，背面是白的。',
        fx: (s) => {
          gainMerit(s, 5);
          mark(s, 'a2e3_last_herbc');
          log(s, 'deed', '崖边那株药熟了，你没采，留给它结籽。');
        },
      },
    ],
  },
  {
    id: 'a2e3_sword_on_wall',
    once: true,
    scenes: ['sword'],
    kicker: '第三幕 · 挂剑',
    ageMin: 46,
    ageMax: 75,
    title: '剑挂上去了',
    body: '你把剑挂到墙上，钉子是新的。剑鞘裂了，剑身那道细纹还在。挂好之后你退后两步看，觉得它比你精神。',
    opts: [
      {
        t: '取下来再擦一遍（−1 年）',
        res: '擦到刃口时手停了。你把油布叠好，又挂回去，位置正了一点。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_sword_on_wall');
          log(s, 'deed', '剑挂上墙之后，你又取下来擦了一遍。');
        },
      },
      {
        t: '就让它挂着',
        res: '此后每天进门都看一眼。有一年冬天，鞘口结了一层白霜。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e3_sword_on_wallb');
          log(s, 'omen', '你把剑挂上了墙，此后只是每天看一眼。');
        },
      },
      {
        t: '挂到剑冢去',
        res: '守剑人接过去，把它插回外间那排架子上。架子上的灰你认得。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          bond(s, 'nvzi', 1);
          mark(s, 'a2e3_sword_on_wallc');
          log(s, 'deed', '你把自己的剑送到剑冢，插回了外间那排架子上。');
        },
      },
    ],
  },
  {
    id: 'a2e3_give_sword',
    once: true,
    scenes: ['sword'],
    kicker: '第三幕 · 送剑',
    ageMin: 48,
    ageMax: 76,
    title: '送给谁',
    body: '剑要送人，得挑。一个学得快的后生，一个守了你多年的同门，还有剑冢那排架子。你把剑放在膝上，坐了一下午。',
    opts: [
      {
        t: '送给后生（−1 年）',
        res: '他双手接了，抱在怀里不敢动。你说这剑有缺口，他点头，说知道。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          bond(s, 'w_01', 2);
          mark(s, 'a2e3_give_sword');
          log(s, 'deed', '你把自己的剑送给了一个学得快的后生。');
        },
      },
      {
        t: '送给同门',
        res: '他把剑推回来，说我的剑还没断。说完两个人都不说话。',
        fx: (s) => {
          gainMerit(s, 3);
          bond(s, 'peiqi', 1);
          mark(s, 'a2e3_give_swordb');
          log(s, 'deed', '你要把剑送给同门，他推回来说自己的剑还没断。');
        },
      },
      {
        t: '不送，插回剑冢',
        res: '第三排有个空位，正好。插进去时，架子上落了一层灰。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          bond(s, 'nvzi', 1);
          mark(s, 'a2e3_give_swordc');
          log(s, 'deed', '你把剑插回了剑冢第三排的空位。');
        },
      },
    ],
  },
  {
    id: 'a2e3_last_furnace',
    once: true,
    scenes: ['alchemy'],
    kicker: '第三幕 · 最后一炉',
    ageMin: 48,
    ageMax: 72,
    title: '手不稳了',
    body: '配方你闭着眼都能背。这一炉投料时手抖了一下，多撒了小半撮。炉火照旧，盖边的水汽比往年薄。你守着，没再添柴。',
    opts: [
      {
        t: '守到开炉（−1 年）',
        res: '开炉成了四颗，颜色不匀。你挑了一颗收着，其余三颗收进匣子里。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          addLingshi(s, 2);
          mark(s, 'a2e3_last_furnace');
          log(s, 'deed', '手抖多撒了半撮料，那一炉成了四颗，颜色不匀。');
        },
      },
      {
        t: '倒掉重来（−1 年）',
        res: '第二炉手还是抖。你把炉门关上，坐在炉边，听见里面在响。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          spendLingshi(s, 2);
          mark(s, 'a2e3_last_furnaceb');
          log(s, 'deed', '手抖坏了料，你把那一炉倒掉重来，第二炉还是抖。');
        },
      },
      {
        t: '叫个年轻人来投料',
        res: '他投得很稳，投完退到一边。开炉成了六颗，颗颗是亮的。他说是您教得好。',
        fx: (s) => {
          gainMerit(s, 6);
          bond(s, 'w_01', 1);
          mark(s, 'a2e3_last_furnacec');
          log(s, 'deed', '手抖了，你叫了个年轻人来投料，那一炉成了六颗。');
        },
      },
    ],
  },
];

