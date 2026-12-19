/* ===== 因果账 · 扩展包 22（协作者内容区：C-22 抄书人 lib_scribe「抄书/代笔/偷书」）；lead 只做接线，勿动 data_ledger.js 里已有的链 =====
 *
 * 写法照搬 src/data_ledger_ext15.js / src/data_ledger_ext9.js 与 src/data_ledger.js：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT22）+ 两幕回响（LEDGER_RETURNS_EXT22[chain]）。
 * 本包链名：libscribe（lg_libscribe_open）
 *   开头「抄书」：藏经阁里抄《百草方》的三十页活，原书末尾缺两页，赔一页五十文
 *   → 第一幕「代笔」：六年后山下药铺来信，问底本上是「先煎」还是「同煎」
 *   → 第二幕「偷书」：清架前夜，她把底本包进蓝布，想换掉抄错的那一页
 * 与既有内容错开：
 *   - a2e5_lib_scribe_name 写抄本末页署不署名；本链不碰署名，只写抄错与赔书。
 *   - a2e5_lib_margin_note / a2e_book_return 写书页边上的字、还书；本链不写页边，也不写借还手续。
 *   - C-19 lib_clerk 的「抄经/借书/还书」未合入；本链不写借书牌、不写还书期限。
 * 人物：who / addFavor / log 用正式 id `lib_scribe`；词条正式称谓是「抄书人」（N-07），正文用「她」，
 *   不按卡面「抄书少年」写。账本 name 与正文一致，写「抄书人」。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext22.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
import { ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor, spend, addSpanYears, addTribBoost, addIntent } from './life.js';

const y = (s) => ensure(s).year;
const nm = (e) => (e && (e.name || (e.who ? e.who : '那个人'))) || '那个人';
const next = (s, e, patch) => ledgerAdd(s, {
  id: `lg_${e.chain}_${e.who || 'x'}_${(patch.stage || 1) + 1}`,
  chain: e.chain, kind: patch.kind || 'favor', who: e.who, name: e.name,
  amount: patch.amount || 1, due: y(s) + (patch.years || 8), scene: e.scene || 'any',
  note: patch.note, stage: patch.stage || 1,
  branch: patch.branch !== undefined ? patch.branch : e.branch,
});

/* =============================== 开头 =============================== */

export const LEDGER_OPENERS_EXT22 = [
  /* ---------- 抄书人：抄书 ---------- */
  {
    id: 'lg_libscribe_open', once: true, sig: true,
    scenes: ['library', 'map'],
    ageMin: 20, ageMax: 46,
    title: '抄书',
    body: '藏经阁最里头那张桌子，她坐在窗照不到的一边，背挺得直，手腕悬着。她袖口有一圈洗不掉的墨，手指关节冻得发红。桌上摊着一本《百草方》，旁边码着三十张裁好的纸，纸角压一块青石。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">她抄一页两文，这单抄完六十文，比她一个月月钱多二十。墨是隔夜研的，稠，写一笔要蘸一下。抄到第二十八页，笔停了：原书末尾缺两页，茬口齐得像刀裁的，不是虫咬。她把残边对着光看了看，又翻回前头，数了一遍页码。按阁里的规矩，抄本缺页要赔原书，一页五十文；她一个月月钱才四十文。这单活是山下书铺转来的，交书时执事房要验页、盖印，缺一页都过不了手。这单要是退回去，书铺下回就不找她了；阁里抄书的活一个月轮不到两回，她靠这个买纸。她抄坏的页从不扔，裁成小条，用线订成半本，条上还留着别人的句子。她把残页按回书里，指腹在茬口上抹了两下，像能把那两页抹出来。她没抬头，只把砚台往你这边推了推，问能不能在领书单上添一句「领时已缺」。笔递过来，笔杆上有一圈牙印。廊下有人抖雨伞，水珠甩在窗纸上。她把笔往你手边推了推，笔尖在纸上停了一下。</div></details>',
    opts: [
      {
        t: '在领书单上添一句「领时已缺」（−1 年）',
        ledger: 1,
        res: '你在单子末尾添了那五个字，按了指印。往后一年阁里领书都要你画押；她抄完三十页，把单子压在最底下，交书时没敢看执事。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'lib_scribe', 12);
          log(s, 'deed', '你在抄书人的领书单上添了「领时已缺」，替她担了缺页的事。', 'lib_scribe');
          ledgerAdd(s, {
            id: 'lg_libscribe_lib_scribe', chain: 'libscribe', kind: 'pact', who: 'lib_scribe', name: '抄书人',
            amount: 1, due: y(s) + 6, scene: 'library',
            note: '你在领书单上替抄书人写了「领时已缺」，往后一年阁里领书都要你画押',
          });
        },
      },
      {
        t: '陪她去执事房，把缺页先报上去',
        ledger: 1,
        res: '老执事把原书翻了两遍，扣她三个月月钱，说下回领书先验页。她出来时手一直揣在袖子里，走到阶下才说：这样也好，夜里睡得着。',
        fx: (s) => {
          addFavor(s, 'lib_scribe', 8);
          gainMerit(s, 4);
          log(s, 'bond', '你陪抄书人去执事房报了缺页，老执事扣了她三个月月钱。', 'lib_scribe');
          ledgerAdd(s, {
            id: 'lg_libscribe_lib_scribe', chain: 'libscribe', kind: 'favor', who: 'lib_scribe', name: '抄书人',
            amount: 1, due: y(s) + 6, scene: 'library',
            note: '你陪抄书人去执事房报了缺页，她记着这笔，说往后有事先找你',
          });
        },
      },
      {
        t: '说这是阁里的规矩，你插不了手',
        res: '她把笔收回笔筒，没再求。第二天自己去执事房报了缺页，赔了三个月月钱，桌子从窗里挪到窗下，正对着门缝的风。',
        fx: (s) => {
          addFavor(s, 'lib_scribe', -6);
          log(s, 'omen', '抄书人的原书缺了两页，你说阁里的规矩你插不了手。', 'lib_scribe');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT22 = {
  /* ---------- 抄书人：代笔 → 偷书 ---------- */
  libscribe: [
    {
      title: '代笔',
      body: (s, e) => `六年后入冬，山下药铺托人捎来一张字条。字条是伙计写的，字歪，只有半页，边角被手心汗浸软了，说有个老人照抄本抓药，喝下去上吐下泻，躺了半个月；问底本上写的是「先煎」还是「同煎」。她认得那个字——原书是「附子一枚，先煎」，她抄成了「同煎」，抄的时候还把「一枚」看成了「二枚」，后来用刀刮掉，纸都刮薄了。她把字条翻过来，背面是药铺的戳，红印糊了一半。抄本是三个月前交的，书铺抽了十文，剩下的五十文她分两回领，最后一回的钱还压在执事房的账上。砚台边搁着半块干墨，墨面裂了。药铺要一封回信，写清是谁抄的、怎么赔，还要把抄本一并寄回去对字。她面前铺着一张新纸，只写了一行「药铺掌柜台鉴」，就写不下去了。她说自己只会照抄，抄别人的话顺手，写自己的话，笔就重。她把手在衣襟上擦了两下，指尖还是黑的；窗外有人挑水经过，木桶沿磕在井台上。墨在砚里冻了一层，她用指甲刮开，过一会儿又冻上。廊下有风，吹得纸角一下一下掀起来。她把笔提起来，笔尖在纸边停了停，墨滴在「同煎」两个字旁边，洇成一小团。砚台边的干墨裂了一道口。`,
      opts: [
        {
          t: '照实回：抄错了，药钱由她赔',
          res: '你写是她抄错，药钱二百文由她赔，署了她的名。信寄出那天，她把二百文数了三遍，铜钱用麻绳串好，绳头打了个死结。',
          fx: (s, e) => {
            addFavor(s, 'lib_scribe', 12);
            gainMerit(s, 8);
            log(s, 'deed', '你替抄书人写了回信，认下抄错的字，二百文药钱由她赔。', 'lib_scribe');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 2, years: 6, note: '你替抄书人代笔写了认错的回信，她说往后有事一定先找你', stage: 1 });
          },
        },
        {
          t: '只写煎法有别，不提抄错',
          res: '你写底本字迹模糊，煎法各家不同，与抄书的人无干。信寄出后，药铺没再回音，那张字条却被她收进了抽屉最里头。',
          fx: (s, e) => {
            addFavor(s, 'lib_scribe', 8);
            log(s, 'evil', '你替抄书人回信，只说煎法有别，没提她抄错的那个字。', 'lib_scribe');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 2, years: 5, note: '你替抄书人把抄错的事按了下去，药铺的信她一直留着', stage: 1 });
          },
        },
        {
          t: '把字条退回去，一个字不回',
          res: '你把字条推回她手边。她捏着纸坐了很久，最后夹进那本裁剩的纸条本里。药铺等了两个月，把抄本和一封短信一并送到了山门。',
          fx: (s, e) => {
            addFavor(s, 'lib_scribe', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '药铺来信问抄错的字，你把字条推了回去，没有回信。', 'lib_scribe');
          },
        },
      ],
    },
    {
      title: '偷书',
      body: (s, e) => `清架定在冬至前。执事房把架上书目抄成长单，缺页、缺封、虫蛀都要画圈，画了圈的书抱到院子里晒，晒完再一本本对。那几夜她走得最晚，说是替老执事理单子，其实留着一盏灯。灯芯剪得短，火苗贴着油面，照得书脊上的字一半亮一半暗。你折回来取伞，看见阁里还亮着：她已经把《百草方》从架上取下来，用一块蓝布包好，布角打了个结，挎在臂上。蓝布是包书用的，边角磨得发白，结打得很紧。桌上摊着一张新抄的纸，纸色比原书白，上头写的是「同煎」——跟她那本抄错的一样，连那个「煎」字底下多一点的习惯都照着描了。她把原页压在纸下，怕风掀起来。她要把底本带回去换掉那一页，再趁清架前放回来，让人查起来，只当原书抄错了字。裁纸刀和浆糊都收在布包里，浆糊碗没盖，结了一层皮。书脊上的借书签还没摘，签角翘着。她把布包换了个手挎，蓝布在臂上勒出一道褶。清架的人只数页数，不认字，可对单子的老执事认字。窗外有雪粒打在瓦上，沙沙的。值夜的脚步从东头走到西头，又走回来。她压低声音：就一晚上。她指尖沾着浆糊，指甲缝里全是墨。她把蓝布包往臂弯里紧了紧，回头看了一眼架上空出来的位置，灯芯短了一截。门外传来脚步声。`,
      opts: [
        {
          t: '替她把书带出阁，明早再送回来',
          res: '你把布包接过来，夹在外衣底下。值夜的问了一句，你说是替人还的书。她在阁里等了一夜，天亮前你把书放回架上，那一页已经换好了。',
          fx: (s, e) => {
            addFavor(s, 'lib_scribe', 12);
            ensure(s).karma += 1;
            log(s, 'omen', '你替抄书人把《百草方》带出了藏经阁，换掉了抄错的那一页。', 'lib_scribe');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把布包放回桌上，让她自己还回去',
          res: '你把布包放回桌上，结没解。她抱在怀里坐了很久，最后把书放回架上，一页也没换。第二天清架，缺页和错字一起被圈了出来。',
          fx: (s, e) => {
            addFavor(s, 'lib_scribe', -6);
            gainMerit(s, 4);
            log(s, 'omen', '抄书人要把底本带出阁换页，你把布包放回了桌上。', 'lib_scribe');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把底本抱去执事房，连今晚的事一起说了（−1 年）',
          res: '老执事解开布包，翻到第二十六页，又看了看那张新纸。罚她抄三个月书目，月钱照扣；你替她分了一半，抄到手指发僵。书还回架上。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'lib_scribe', 8);
            gainMerit(s, 10);
            log(s, 'deed', '你把抄书人抱着的底本送到执事房，把抄错和换页的事一起说了。', 'lib_scribe');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
