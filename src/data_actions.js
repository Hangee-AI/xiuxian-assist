/* 灵墟 · 年度行动（G-01）
 * 底栏六种真行动：静修 / 游历 / 访友 / 营生 / 探秘境 / 休养。
 * 每种行动最多三个选项，每个选项都写清「消耗 / 收益 / 风险」；
 * 选项的 run 只改 life 的账，不碰 DOM / 存档；结果由 life.js 统一按前后差值
 * 汇总成「做了什么 / 得到什么 / 付了什么」。失败只损资源、伤、光阴，
 * 不清空进度、不重置这一世。
 *
 * run 收到 ctx = { state, flow, api }，返回：
 *   { did, lines?, gain?, cost?, heal?, eventPool?, entry? }
 * 其中 gain/cost 只用来补「账本上看不出来的东西」（如气血回满）。
 * 入口类选项（entry）不耗本年，返回 { entry: { panel, label } } 交给 UI 打开小玩法。
 */

export const ANNUAL_ACTION_ORDER = ['seclude', 'travel', 'visit', 'work', 'explore', 'rest'];

const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* G-08：高风险行动也走同一套检定——牌面先在 preview 写清成算与败果，
   结算时用 api.riskCheck 真掷；旧行动的结果语义（失败损什么）不改，只把暗骰搬到台面上。 */
const riskPct = (api, state, bias = 0) => {
  try { return api.riskRate(state, 'action', { bias }).pct; } catch { return Math.round((0.80 + bias) * 100); }
};
const riskRun = (api, state, bias, label) => api.riskCheck(state, 'action', { bias, label });
const riskLine = (chk) => `【检定·${chk.ok ? '成' : '败'}】成算 ${chk.pct}%（${chk.factorText}）· 掷 ${Math.round(chk.roll * 100)}`;

export const ANNUAL_ACTIONS = {
  /* ------------------------------- 静修 ------------------------------- */
  seclude: {
    id: 'seclude',
    name: '静修',
    glyph: '静',
    sub: '道行 · 闭关',
    desc: '关起门来，把这一年坐成道行。',
    cost: '1 年寿元',
    reward: '道行 / 悟 / 残章',
    risk: '抄岔折悟；不伤身、不致死',
    pool: '静修池（闭关 / 抄经 / 修器）',
    options: [
      {
        id: 'seclude', label: '闭关打坐', order: 1,
        preview: ({ flow }) => `耗 ${flow} 年 · 悟 +${flow} · ${Math.round((1 - Math.pow(0.94, flow)) * 100)}% 得残章`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const chance = 1 - Math.pow(0.94, flow);
          if (Math.random() < chance && (l.relicAtk || 0) < 0.30) {
            l.relicAtk = (l.relicAtk || 0) + 0.12;
            l.relicHp = (l.relicHp || 0) + 6;
            l.wu += 2;
            api.log(state, 'omen', '你在蒲团底下摸到半卷残章。上面只有三行字，看了好些年。');
            return {
              did: `你在洞里坐了一年，蒲团底下硌着一卷旧纸。`,
              lines: ['残章只剩三行。你把它记住了，纸就散了。'],
              gain: ['得残章 · 攻 +12% · 气血上限 +6'],
              tone: 'good',
            };
          }
          l.wu += 1 * flow;
          api.log(state, 'deed', `你在洞里坐了${flow > 1 ? `${flow} 年` : '一年'}。出来时，鞋底长的青苔蹭在门槛上。`);
          return {
            did: `你在洞里坐了${flow > 1 ? `${flow} 年` : '一年'}。`,
            lines: ['什么都没发生。这是最好的一年。'],
          };
        },
      },
      {
        id: 'copy', label: '抄一夜经', order: 2,
        preview: ({ flow }) => `耗 ${flow} 年 · 悟 +${2 * flow} · 22% 抄岔（悟 -1）`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          if (Math.random() < 0.22) {
            const before = l.wu || 0;
            l.wu = Math.max(0, before - 1);
            api.log(state, 'omen', '你抄岔了一卷经。夜里做梦，梦里那个字一直在走。');
            return {
              did: '你抄了一夜经，把一整卷都抄反了。',
              lines: [before > l.wu ? '心浮了半寸，白抄一夜。' : '悟已见底，这一夜只算白抄。'],
              tone: 'bad',
            };
          }
          l.wu += 2 * flow;
          api.log(state, 'deed', '你抄了一夜经。灯芯短了一寸。');
          return {
            did: '你抄了一夜经，天亮前把最后一卷压好了。',
            lines: ['手是酸的，心是静的。'],
          };
        },
      },
      {
        id: 'mend', label: '修自己的家伙', order: 3,
        preview: ({ flow }) => `耗 ${flow} 年 · 灵石 -${6 * flow} · 悟 +${2 * flow} · 12% 只悟 +${flow}`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const cost = 6 * flow;
          const paid = Math.min(cost, l.lingshi || 0);
          api.addLingshi(state, -paid);
          if (Math.random() < 0.12) {
            l.wu += 1 * flow;
            api.log(state, 'omen', '你磨了一夜自己的家伙，力道没拿稳，刃口卷了一线。');
            return {
              did: '你修了一年的家伙，最后只磨顺了一半。',
              lines: ['东西没修完，倒把手上那点急躁磨掉了些。'],
              tone: 'bad',
            };
          }
          l.wu += 2 * flow;
          api.log(state, 'deed', '你磨了一夜自己的家伙。');
          return {
            did: '你修了一年的家伙，指节磨出了新茧。',
            lines: [paid < cost ? '材料只够一半，剩下那一半你用别的顶上了。' : '磨了一夜。手上的茧厚了一层，家伙也顺手了。'],
          };
        },
      },
    ],
  },

  /* ------------------------------- 游历 ------------------------------- */
  travel: {
    id: 'travel',
    name: '游历',
    glyph: '游',
    sub: '事件 · 机缘 · 见闻',
    desc: '走出山门，路上自有机缘。',
    cost: '1 年寿元',
    reward: '灵石 / 材料 / 见闻 / 路上事件',
    risk: '路活少给；不伤身、不致死',
    pool: '游历池（山道见闻 / 坊市 / 路上事件）',
    eventPool: 'map',
    options: [
      {
        id: 'wander', label: '四处走走 · 见闻', order: 1,
        preview: ({ flow }) => `耗 ${flow} 年 · 灵石 +${2 * flow}~${6 * flow} 或 药 +${flow}/悟 +${flow} · 触发路上事件`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const roll = Math.random();
          if (roll < 0.40) {
            api.addLingshi(state, (2 + Math.floor(Math.random() * 5)) * flow);
            api.log(state, 'deed', '你在山门外走了一圈，替人捎了两趟东西。');
            return {
              did: '你在山门外走了一圈，脚上沾了泥。',
              lines: ['路上遇见的人，你记不全名字，倒记住了几处岔口。'],
            };
          }
          if (roll < 0.65) {
            api.addItem(state, 'herb', 1 * flow);
            l.wu += 1 * flow;
            api.log(state, 'deed', '你在山道边坐了半天，看见几株药。');
            return {
              did: '你在山道边坐了半天，顺手采了药。',
              lines: ['雾散的时候，你才想起该回去了。'],
            };
          }
          if (roll < 0.85) {
            l.wu += 1 * flow;
            api.log(state, 'deed', '你走到半山腰，听人讲了一下午旧事。');
            return {
              did: '你走到半山腰，听一个过路人讲了一下午旧事。',
              lines: ['故事没有结尾。讲故事的人先睡着了。'],
            };
          }
          api.addLingshi(state, 1 * flow);
          api.log(state, 'deed', '你空着手走了一圈，只带回一身山气。');
          return {
            did: '你空着手走了一圈，什么也没遇上。',
            lines: ['可心里松了一块。'],
          };
        },
      },
      {
        id: 'trade', label: '下山换些东西', order: 2,
        preview: ({ flow }) => `耗 ${flow} 年 · 灵石 +${8 * flow}~${18 * flow} · 25% 丹 +1 · 25% 药 +2`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          api.addLingshi(state, (8 + Math.floor(Math.random() * 11)) * flow);
          const roll = Math.random();
          if (roll < 0.25) {
            api.addItem(state, 'pill', 1);
            api.log(state, 'deed', '你下山换东西，摊主多塞了一颗丹。');
            return {
              did: '你下山换了一趟东西，在摊前站了一个下午。',
              lines: ['摊主把丹用布包了两层，怕路上颠坏。'],
            };
          }
          if (roll < 0.50) {
            api.addItem(state, 'herb', 2);
            api.log(state, 'deed', '你下山换东西，顺手买了两株药。');
            return {
              did: '你下山换了一趟东西，捎回两株药。',
              lines: ['换完东西还有余钱，你在摊前又站了一会儿，什么也没买。'],
            };
          }
          api.log(state, 'deed', '你下山换东西，在摊上站了一个下午。');
          return {
            did: '你下山换了一趟东西。',
            lines: ['摊主认得你了，报了个实价。'],
          };
        },
      },
      {
        id: 'courier', label: '替人捎信 · 路活', order: 3,
        preview: ({ state, flow, api }) => `耗 ${flow} 年 · 灵石 +${3 * flow}~${8 * flow} · 20% 亲疏 +2 · 检定 成算 ${riskPct(api, state, 0.05)}% · 败：只拿一半脚钱 · 再折 ${flow} 年`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const pay = (3 + Math.floor(Math.random() * 6)) * flow;
          const chk = riskRun(api, state, 0.05, '替人捎信');
          if (!chk.ok) {
            const half = Math.max(1, Math.floor(pay / 2));
            api.addLingshi(state, half);
            api.spend(state, flow, true);
            api.log(state, 'omen', '你替人捎信，半路遇雨，信角湿了一截，只讨回一半脚钱，路上又耽搁了一年。');
            return {
              did: '你替人捎了一趟信，半路被雨截住。',
              lines: ['信送到了，脚钱只讨回一半。', riskLine(chk)],
              tone: 'bad',
            };
          }
          api.addLingshi(state, pay);
          if (Math.random() < 0.20) {
            const id = api.knownPerson(state) || api.anyPerson(state);
            if (id) {
              const d = api.personDefOf(state, id);
              api.addFavor(state, id, 2 * flow);
              l.met[id] = 1;
              api.log(state, 'bond', `你替${d.name}捎了一封信，顺路说了几句话。`, id);
              return {
                did: `你替${d.name}捎了一趟信，顺路说了几句话。`,
                lines: ['信不重，情分倒记下了。', riskLine(chk)],
              };
            }
          }
          api.log(state, 'deed', '你替人捎了一趟信，脚钱结得很利落。');
          return {
            did: '你替人捎了一趟信。',
            lines: ['脚钱结得很利落。', riskLine(chk)],
          };
        },
      },
    ],
  },

  /* ------------------------------- 访友 ------------------------------- */
  visit: {
    id: 'visit',
    name: '访友',
    glyph: '访',
    sub: '人物 · 心事 · 好感',
    desc: '山门里的人都认得你，走一趟，关系就近一点。',
    cost: '1 年寿元',
    reward: '亲疏 / 心事推进 / 同伴默契',
    risk: '无人可访时只带回一点小东西',
    pool: '访友池（人物走访 / 心事同行 / 巡山）',
    options: [
      {
        id: 'visit', label: '去访一个人', order: 1,
        preview: ({ flow }) => `耗 ${flow} 年 · 亲疏 +${2 * flow} · 有牵挂时优先去看他`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const t = api.mindTarget(state);
          const id = t ? t.id : api.knownPerson(state);
          if (id) {
            const d = api.personDefOf(state, id);
            const line = api.visitLine(state, id);
            api.addFavor(state, id, 2 * flow);
            api.log(state, 'bond', `你去看了一次${d.name}。`, id);
            return {
              did: `你去看了一次${d.name}。`,
              lines: [line || '他说了句什么，风把它吹散了。'],
            };
          }
          const folk = (l.folk || []).filter((f) => f.state === '在山里');
          if (folk.length) {
            const f = pickOne(folk);
            const before = f.bond || 0;
            f.bond = Math.min(8, before + 2 * flow);
            api.log(state, 'bond', `你去看了一次${f.name}。`, f.id);
            return {
              did: `你去看了一次${f.name}。`,
              lines: ['话不多。走的时候他送了你两步。'],
            };
          }
          api.addItem(state, 'pill', 1);
          api.log(state, 'deed', '你想去访一个人，走了一圈，门都关着。回来时买到了一颗丹。');
          return {
            did: '你想去访一个人，走了一圈，门都关着。',
            lines: ['倒是下山时在摊上捡了颗便宜的丹。'],
          };
        },
      },
      {
        id: 'together', label: '同某人了结心事', order: 2,
        when: ({ state, api }) => {
          const t = api.mindTarget(state);
          if (!t) return false;
          const l = api.ensure(state);
          return api.personOf(state, t.id).joinYear !== l.year && !api.mindReady(state, t.mind);
        },
        preview: ({ state, flow, api }) => {
          const t = api.mindTarget(state);
          return t ? `耗 ${flow} 年 · 「${t.def.title}」往前一步 · 亲疏 +6 左右` : `耗 ${flow} 年 · 把一件牵挂往前推一步`;
        },
        run: ({ state, api }) => {
          const t = api.mindTarget(state);
          if (!t) {
            return { did: '这一年山里静得很，没找着人。', lines: ['心上那件事还挂着。'] };
          }
          const r = api.doTogether(state, t.id);
          if (!r.ok) return { did: '你想去办那件事，却没找着人。', lines: [r.text] };
          const name = api.personDefOf(state, t.id).name;
          const lines = [r.text];
          if (r.party) lines.push(r.party);
          if (r.ready) lines.push('东西齐了，回去可以交差。');
          return {
            did: `你同${name}去办「${r.mindTitle}」。`,
            lines,
          };
        },
      },
      {
        id: 'patrol', label: '与同行的人巡山', order: 3,
        when: ({ state, api }) => api.partyOf(state).length > 0,
        preview: ({ state, flow, api }) => `耗 ${flow} 年 · 同行每人亲疏 +${2 * flow} · 可能带回材料`,
        run: ({ state, flow, api }) => {
          const ids = api.partyOf(state);
          const mood = api.partyMood(state);
          const power = api.partyPower(state);
          for (const id of ids) api.addFavor(state, id, 2 * flow);
          if (Math.random() < Math.min(0.7, (0.3 + power * 0.02) * (mood.gain || 1))) {
            const key = pickOne(['herb', 'blood', 'bone']);
            api.addItem(state, key, 1);
          }
          const names = ids.map((id) => api.personDefOf(state, id).name).join('、');
          api.log(state, 'bond', `${names}同你巡了一趟山。（${mood.name}）`, ids[0] || null);
          return {
            did: `你与${names}巡了一趟山。`,
            lines: [mood.lines.patrol || '一路无话，倒也不闷。'],
          };
        },
      },
      {
        id: 'chat', label: '去广场听人说话', order: 4,
        preview: ({ flow }) => `耗 ${flow} 年 · 亲疏 +${2 * flow} · 认识或走近一个人`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const id = api.knownPerson(state) || api.anyPerson(state);
          if (!id) {
            api.addLingshi(state, 2 * flow);
            api.log(state, 'deed', '广场上一个人也没有，你坐了一会儿就回去了。');
            return { did: '广场上一个人也没有。', lines: ['你坐了一会儿，听风把旗子吹响。'] };
          }
          const d = api.personDefOf(state, id);
          api.addFavor(state, id, 2 * flow);
          l.met[id] = 1;
          const line = api.visitLine(state, id);
          api.log(state, 'bond', `你在广场听${d.name}说了半晌话。`, id);
          return {
            did: `你在广场听${d.name}说了半晌话。`,
            lines: [line || '人声很杂，你只听清了他那一句。'],
          };
        },
      },
      {
        id: 'letter', label: '替人递句话', order: 5,
        preview: ({ flow }) => `耗 ${flow} 年 · 灵石 +${3 * flow} · 20% 亲疏 +1`,
        run: ({ state, flow, api }) => {
          api.addLingshi(state, 3 * flow);
          if (Math.random() < 0.20) {
            const id = api.knownPerson(state) || api.anyPerson(state);
            if (id) {
              const d = api.personDefOf(state, id);
              api.addFavor(state, id, 1 * flow);
              api.log(state, 'bond', `你替人给${d.name}递了句话。`, id);
              return {
                did: `你替人给${d.name}递了句话。`,
                lines: ['话递到了，你也顺手赚了脚钱。'],
              };
            }
          }
          api.log(state, 'deed', '你替人递了一趟话，收了几个脚钱。');
          return {
            did: '你替人递了一趟话。',
            lines: ['字条很旧，封口却没拆过。'],
          };
        },
      },
    ],
  },

  /* ------------------------------- 营生 ------------------------------- */
  work: {
    id: 'work',
    name: '营生',
    glyph: '营',
    sub: '灵石 · 材料 · 丹符',
    desc: '替宗门做事、接些差事，换灵石与材料。',
    cost: '1 年寿元',
    reward: '灵石 / 道行 / 材料 / 丹符换钱',
    risk: '守夜出事空手再折一年；跑腿封顶只算空忙',
    pool: '营生池（宗门差事 / 教课 / 坊市 / 守夜 / 卖丹）',
    options: [
      {
        id: 'errand', label: '替宗门跑腿', order: 1,
        preview: ({ flow }) => `耗 ${flow} 年 · 道行 +${8 * flow} · 灵石 +${6 * flow}`,
        run: ({ state, flow, api }) => {
          const got = api.gainMerit(state, 8 * flow);
          if (got <= 0) {
            api.log(state, 'deed', '你替宗门跑了一年腿。名册上没有你的空位了。');
            return {
              did: '你替宗门跑了一年腿。',
              lines: ['功德已到这一境的顶。再往上记，得先破了这一境。'],
            };
          }
          api.addLingshi(state, 6 * flow);
          api.log(state, 'deed', '你替宗门跑了一年腿。没人记得你跑过哪儿。');
          return {
            did: '你替宗门跑了一年腿。',
            lines: ['事很杂，也很琐碎。做完没有人说谢。'],
          };
        },
      },
      {
        id: 'teach', label: '教一年课', order: 2,
        when: ({ state, api }) => {
          const l = api.ensure(state);
          return !!(state.spirit && state.spirit.purity) && l.year >= 19;
        },
        preview: ({ flow }) => `耗 ${flow} 年 · 道行 +${6 * flow} · 灵石 +${5 * flow}`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const old = api.realmIndex(state) >= 2;
          api.gainMerit(state, 6 * flow);
          api.addLingshi(state, 5 * flow);
          api.log(state, 'deed', old
            ? `你讲了一${flow > 1 ? `${flow} 场` : '年'}道。山下来了十几个人，没人敢出声。`
            : `你在山脚教了${flow > 1 ? `${flow} 年` : '一年'}书。孩子们只记得住你的姓。`);
          return {
            did: old ? '你开了一场讲道。' : '你在山脚教了一年书。',
            lines: [old ? '讲完没有人鼓掌。散场以后，有人在后面跟着你走了半里地。' : '孩子们只记得住你的姓。记得也挺好。'],
          };
        },
      },
      {
        id: 'sell_dan', label: '去山下卖丹', order: 2.5,
        when: ({ state, api }) => api.hasDanAccess(state) && api.pillStock(state) > 0,
        preview: ({ state, api }) => {
          const n = api.sellPillCount(state);
          return `耗 1 年 · 卖 ${n} 颗丹 · 灵石 +${n * 6} 左右 · 成色 ${api.bestPillQuality(state)}`;
        },
        run: ({ state, api }) => {
          const r = api.sellPills(state);
          if (!r.ok) {
            return { did: '你下山卖丹。', lines: [r.why || '贩子今天没开张。'] };
          }
          return {
            did: `你把 ${r.n} 颗丹卖给了山下贩子。`,
            lines: [r.haggled
              ? '贩子把丹举到光底下看了很久，说成色不匀。你知道他在压价，还是卖了。'
              : '贩子数完灵石，多看了你一眼：「下回有好的，先给我留着。」'],
          };
        },
      },
      {
        id: 'oddjob', label: '坊市打杂', order: 4,
        preview: ({ state, flow, api }) => `耗 ${flow} 年 · 灵石 +${2 * flow}~${5 * flow} · 检定 成算 ${riskPct(api, state, 0.05)}% · 败：只拿一半工钱 · 添旧伤 · 悟 −1`,
        run: ({ state, flow, api }) => {
          const pay = (2 + Math.floor(Math.random() * 4)) * flow;
          const chk = riskRun(api, state, 0.05, '坊市打杂');
          if (!chk.ok) {
            const l = api.ensure(state);
            const half = Math.max(1, Math.floor(pay / 2));
            api.addLingshi(state, half);
            api.addWound(state, { name: '坊市砸伤', years: 1, pen: 0.08, note: '搬货时压了手。' });
            l.wu = Math.max(0, (Number(l.wu) || 0) - 1);
            api.log(state, 'omen', '你在坊市打了一年杂，掌柜说活没干利索，扣了一半工钱，手上还压出一道伤。');
            return {
              did: '你在坊市打了一年杂。',
              lines: ['掌柜挑了半天刺，只给了一半工钱。', riskLine(chk)],
              tone: 'bad',
            };
          }
          api.addLingshi(state, pay);
          api.log(state, 'deed', '你在坊市打了一年杂，工钱结得很实在。');
          return {
            did: '你在坊市打了一年杂。',
            lines: ['搬了一年的货，手上多了几道口子，钱倒是实在。', riskLine(chk)],
          };
        },
      },
      {
        id: 'watch', label: '替人守一夜', order: 3,
        preview: ({ state, flow, api }) => `耗 ${flow} 年 · 灵石 +${12 * flow} · 悟 +1 · 检定 成算 ${riskPct(api, state, 0.08)}% · 败：空手 · 再折 ${flow} 年`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const chk = riskRun(api, state, 0.08, '替人守夜');
          if (!chk.ok) {
            api.spend(state, flow, true);
            api.log(state, 'omen', '守夜出了事。你在天亮前才回到屋里，什么也没剩下。');
            return {
              did: '你替人守了一夜，夜里有人来过。',
              lines: ['你追出去，没追上。回来时天已经亮了，手里什么也没剩下。', riskLine(chk)],
              tone: 'bad',
            };
          }
          api.addLingshi(state, 12 * flow);
          l.wu += 1 * flow;
          api.log(state, 'deed', '你替人守了一夜。天亮时对方给了你报酬。');
          return {
            did: '你替人守了一夜。',
            lines: ['天亮的时候你手里还是热的。', riskLine(chk)],
          };
        },
      },
    ],
  },

  /* ------------------------------- 探秘境 ------------------------------- */
  explore: {
    id: 'explore',
    name: '探秘境',
    glyph: '探',
    sub: '后山 · 剑冢 · 后山秘境',
    desc: '险处才有真东西：后山采药、剑冢练剑、秘境探门。',
    cost: '1 年寿元（小玩法入口另计）',
    reward: '药材 / 剑意 / 秘境机缘',
    risk: '后山遇袭受伤折寿；剑冢练剑会磨伤',
    pool: '秘境池（后山 / 剑冢 / 后山秘境）',
    options: [
      {
        id: 'herb', label: '后山采药', order: 1,
        preview: ({ state, flow, api }) => `耗 ${flow} 年 · 药 +${flow}~${2 * flow} · 检定 成算 ${riskPct(api, state, 0)}% · 败：药 +${flow} · 受伤 · 再折 ${2 * flow} 年`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const chk = riskRun(api, state, 0, '后山采药');
          if (!chk.ok) {
            api.addItem(state, 'herb', 1 * flow);
            api.spend(state, 2 * flow, true);
            api.addWound(state, { name: '后山擦伤', years: 2, pen: 0.12, note: '石缝里挂的。' });
            api.log(state, 'omen', '后山采药时撞上了东西。你丢了两年，手里还攥着药。');
            return {
              did: '你在后山石缝里撞见一双眼睛，连滚带爬下了山。',
              lines: ['药没白采，伤也没白受。', riskLine(chk)],
              tone: 'bad',
            };
          }
          const roll = Math.random();
          if (roll < 0.20) {
            api.addItem(state, 'herb', 1 * flow);
            l.wu += 1;
            api.log(state, 'deed', '你在后山转了半日，只找到一株药。');
            return {
              did: '你在后山转了半日，只找到一株药。',
              lines: ['雾很重，石缝里的草比去年少。', riskLine(chk)],
            };
          }
          api.addItem(state, 'herb', 2 * flow);
          api.log(state, 'deed', '你在后山采了两株药。石缝里的草比去年少。');
          return {
            did: '你在后山采了两株药。',
            lines: ['雾很重，你只采到两株。够一回炉了。', riskLine(chk)],
          };
        },
      },
      {
        id: 'sword_drill', label: '在剑冢练一年剑', order: 2,
        when: ({ state, api }) => !!api.ensure(state).bag.sword,
        preview: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const full = (l.swordIntent || 0) >= 30;
          const rank = api.swordRankOf(state);
          return `耗 ${flow} 年 · ${full ? '剑意已满' : `剑意 +${2 * flow}`} · 检定 成算 ${riskPct(api, state, 0.08)}% · 败：受伤 · 再折 1 年（剑意仍涨） · 剑阶「${rank.name}」`;
        },
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const before = l.swordIntent || 0;
          l.swordIntent = Math.min(30, before + 2 * flow);
          const chk = riskRun(api, state, 0.08, '剑冢练剑');
          if (!chk.ok) {
            api.addWound(state, { name: '剑冢磨出来的伤', years: 1, pen: 0.12, note: '虎口裂了，握剑时疼。' });
            api.spend(state, 1, true);
            api.log(state, 'omen', '你在剑冢练得太狠，虎口裂了，养伤又耽搁了一年。');
            return {
              did: '你在剑冢练了一年剑，练到天黑。',
              lines: ['收剑的时候，虎口又开了。', riskLine(chk)],
              tone: 'bad',
            };
          }
          api.log(state, 'deed', '你在剑冢练了一年剑。石头上多了几道新印子。');
          return {
            did: '你在剑冢练了一年剑。',
            lines: [(l.swordIntent || 0) > before
              ? '剑比去年顺手了。风从剑脊上过去，声音不一样。'
              : '剑意到了顶。这一年练的，只是让自己别忘了怎么握剑。', riskLine(chk)],
          };
        },
      },
      {
        id: 'sword_pick', label: '去剑冢寻一柄剑', order: 2,
        when: ({ state, api }) => !api.ensure(state).bag.sword,
        preview: () => '进入剑冢小玩法 · 耗时按玩法结算（不占本年）',
        entry: { panel: 'sword', label: '剑冢' },
      },
      {
        id: 'realm_gate', label: '探后山秘境', order: 3,
        preview: () => '进入后山秘境小玩法 · 耗时按玩法结算（不占本年）',
        entry: { panel: 'realm', label: '后山秘境' },
      },
    ],
  },

  /* ------------------------------- 休养 ------------------------------- */
  rest: {
    id: 'rest',
    name: '休养',
    glyph: '养',
    sub: '气血 · 旧伤 · 寿元',
    desc: '这一年什么也不争，把身子和心养回来。',
    cost: '1 年寿元',
    reward: '气血 / 养好旧伤 / 悟 / 寿元上限（服丹）',
    risk: '无伤身之险；只是少了一年',
    pool: '休养池（睡眠 / 养伤 / 服丹 / 调息）',
    options: [
      {
        id: 'sleep', label: '睡一年', order: 1,
        preview: ({ flow }) => `耗 ${flow} 年 · 气血回满`,
        run: ({ state, flow, api }) => {
          api.log(state, 'deed', `你睡了${flow > 1 ? `${flow} 年` : '一年'}。醒来的时候，窗纸换过了。`);
          return {
            did: `你睡了${flow > 1 ? `${flow} 年` : '一年'}。`,
            lines: [flow > 1 ? `这一格过去 ${flow} 年，你什么都没做。` : '这一年你什么都没做。也算一种过法。'],
            heal: true,
            gain: ['气血回满'],
          };
        },
      },
      {
        id: 'recover', label: '养伤调息', order: 2,
        preview: ({ flow }) => `耗 ${flow} 年 · 气血回半 · 养好一处旧伤（有伤时） · 悟 +${flow}`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          const w = api.healWound(state);
          l.wu += 1 * flow;
          if (!w) api.log(state, 'deed', '你静坐调息了一年，把气息理顺了。');
          return {
            did: w ? `你静养了一年，${w.name}总算好了。` : '你静坐调息了一年。',
            lines: [w ? '身上的旧伤松开了。' : '没有旧伤，也把气息理顺了。'],
            heal: 'half',
          };
        },
      },
      {
        id: 'pill', label: '服丹养身', order: 3,
        when: ({ state, api }) => {
          const l = api.ensure(state);
          return (l.bag.pill || 0) > 0 || Object.keys(l.items || {}).some((k) => /^p_/.test(k));
        },
        preview: ({ flow }) => `耗 ${flow} 年 · 服 1 颗丹 · 寿元上限 +N 年 · 气血回半`,
        run: ({ state, api }) => {
          const got = api.eatPill(state);
          if (!got) {
            return {
              did: '你找出丹来，却发现瓶子空了。',
              lines: ['只好把空瓶放回去。'],
              heal: 'half',
            };
          }
          api.log(state, 'deed', `你服下一颗丹，寿元续了 ${got} 年。`);
          return {
            did: '你取出一颗丹，就着温水服下。',
            lines: ['药力散开，身上暖了一阵。'],
            heal: 'half',
            gain: [`寿元上限 +${got} 年`],
          };
        },
      },
      {
        id: 'breathe', label: '静坐养气', order: 4,
        preview: ({ flow }) => `耗 ${flow} 年 · 悟 +${flow} · 气血回半`,
        run: ({ state, flow, api }) => {
          const l = api.ensure(state);
          l.wu += 1 * flow;
          api.log(state, 'deed', '你在窗前静坐了一年，气顺了。');
          return {
            did: '你在窗前静坐了一年。',
            lines: ['没做什么，气顺了。'],
            heal: 'half',
          };
        },
      },
    ],
  },
};
