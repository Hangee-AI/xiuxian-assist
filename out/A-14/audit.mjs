#!/usr/bin/env node
/* A-14 一致性审计（只读） · 2026-12-15
 *
 * 做法：把 main 的 src/ 导出到临时目录，再用各 deliver 分支的内容文件覆盖，
 *       导入 life.js 拿到「合并后世界」的 PEOPLE / MINDS / LEDGER_*，跑计数与结构检查；
 *       人工读出的跨层问题写在 CURATED 里，每条都带 branch:file:line + 该行必须出现的原文，
 *       由 --verify 逐条回读分支文件核对，保证「每条问题都能定位」。
 *
 * 用法：
 *   node out/A-14/audit.mjs            # 统计 + 矩阵 + 问题表
 *   node out/A-14/audit.mjs --json     # 机器可读
 *   node out/A-14/audit.mjs --verify   # 只做证据回读（n/n 命中）
 * 依赖：git 只读 origin/main 与 origin/deliver/*；Node >= 20。不改任何 src/。
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = process.env.A14_REPO || path.resolve(HERE, '..', '..');
const sh = (args) => execFileSync('git', args, { cwd: REPO, maxBuffer: 64 * 1024 * 1024 });

/* 本轮并入的分支文件（branch -> 仓库内路径） */
const BRANCH_FILES = [
  ['deliver/N-06', 'src/data_people_ext.js'],
  ['deliver/N-07', 'src/data_people_ext2.js'],
  ['deliver/M-04', 'src/data_mind_ext3.js'],
  ['deliver/M-05', 'src/data_mind_ext4.js'],
  ['deliver/C-10', 'src/data_ledger_ext10.js'],
  ['deliver/C-11', 'src/data_ledger_ext11.js'],
  ['deliver/C-12', 'src/data_ledger_ext12.js'],
  ['deliver/C-13', 'src/data_ledger_ext13.js'],
  ['deliver/C-14', 'src/data_ledger_ext14.js'],
  ['deliver/C-15', 'src/data_ledger_ext15.js'],
  ['deliver/S-06', 'docs/lore/endings-2-final.md'],
];

function buildWorkTree() {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'a14-'));
  fs.writeFileSync(path.join(work, 'src.tar'), sh(['archive', 'origin/main', 'src']));
  execFileSync('tar', ['-xf', path.join(work, 'src.tar'), '-C', work]);
  fs.rmSync(path.join(work, 'src.tar'));
  for (const [b, p] of BRANCH_FILES) {
    const dest = path.join(work, p);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, sh(['show', `origin/${b}:${p}`]));
  }
  return work;
}

const cache = new Map();
function linesOfRef(ref) { // ref = 'deliver/N-06:src/x.js' | 'main:src/x.js'
  if (cache.has(ref)) return cache.get(ref);
  const i = ref.lastIndexOf(':');
  const branch = ref.slice(0, i), file = ref.slice(i + 1);
  const spec = branch === 'main' ? `origin/main:${file}` : `origin/${branch}:${file}`;
  let lines;
  try { lines = sh(['show', spec]).toString('utf8').split('\n'); }
  catch { lines = null; }
  cache.set(ref, lines);
  return lines;
}

/* ---------- 人工读稿得到的跨层问题（每条带证据行 + 该行原文） ---------- */
const N6 = 'deliver/N-06:src/data_people_ext.js';
const N7 = 'deliver/N-07:src/data_people_ext2.js';
const M4 = 'deliver/M-04:src/data_mind_ext3.js';
const S6 = 'deliver/S-06:docs/lore/endings-2-final.md';
const S9 = 'deliver/S-09:docs/lore/new-people-2.md';
const PPL = 'main:src/data_people.js';
const LIFE = 'main:src/life.js';

const CURATED = [
  { pri: 'P0', person: 'dan_granny / chen', carrier: '人物', type: '撞桥段',
    problem: '丹房婆婆与陈执事的招牌本事是同一件「听火声判火候」：一个「添柴不用眼睛看，听火声就知道该添几根」，一个「看火不用眼，用耳朵」。同场景（alchemy）两位守炉人，玩家分不出谁是谁；婆婆 bio 35 还把两人写在同一口炉边。',
    fix: '把婆婆的本事改成「闻味/摸炉壁/听丹滚」中只留一样，且与陈执事的「听柴火」错开；bio 35 保留同处一室，但别再重复他的判断方式。',
    refs: [{ ref: N6, line: 127, must: '她看火不用眼' }, { ref: PPL, line: 37, must: '听火声就知道该添几根' }, { ref: N6, line: 129, must: '陈执事守炉那几年' }] },

  { pri: 'P0', person: 'swordmaid / nvzi', carrier: '人物×账本×心事', type: '撞桥段+称谓错',
    problem: '守剑婢（剑冢守婢）与旧的守剑人（那个女子）同场景同职务；「剑+名字」这个剑冢核心意象被三层重复：新人「有人来取剑，先问插剑的人叫什么」、旧账本 swordkeep「底下压着一个名字，拔了风就把名字吹散」、M-04 心事「碑上要是有名字，我就还」。三个来源都在讲「名字寄在剑/碑上」。',
    fix: '守剑婢只留「认剑不认人」的动作，不再碰碑上名字与取剑问答；把「碑上名字」整条线还给 nvzi 与 swordkeep。称谓统一：她叫「守剑婢」，nvzi 一律「守剑人/那个女子」。',
    refs: [{ ref: N7, line: 20, must: "name: '守剑婢'" }, { ref: PPL, line: 93, must: "role: '守剑人'" }, { ref: N7, line: 26, must: '有人来取剑' }, { ref: 'main:src/data_ledger_ext.js', line: 41, must: '底下压着一个名字' }, { ref: M4, line: 54, must: '碑上要是有名字' }] },

  { pri: 'P0', person: 'lib_clerk / lib_scribe', carrier: '人物', type: '撞桥段',
    problem: '藏经阁两位新人的记忆点是同一句：老执事「手指是黑的，洗不净，墨早吃进肉里」，抄书人「指尖常年有墨，洗不净」。同场景、同手艺、同狼狈相，立绘之外没有区分度。',
    fix: '抄书人换成「纸/裁/订」的手上痕迹（纸边割口、浆糊、线头），把「墨吃进肉」只留给抄了六十年的老执事；两人的话也别都用「洗不净」。',
    refs: [{ ref: N6, line: 55, must: '他的手指是黑的' }, { ref: N7, line: 54, must: '指尖常年有墨' }] },

  { pri: 'P0', person: 'fu_shopgirl / fu', carrier: '人物（立绘）', type: '称谓错（同图不同人）',
    problem: '符摊小妹用 b_02.png，而旧事件卡 n_fu 早把同一张图给了「卖符的人」（PEOPLE.fu 自己用的是 b_07.png）；两人又都支符摊（一个广场、一个藏经阁阶下）。同一张脸先当旧符贩、再当新符摊小妹，玩家会认成同一人。S-09 §3.3-2 已预警；N-07 报告「无人占用」只对了 PEOPLE，漏了事件卡。',
    fix: '换一张未占用立绘；若 lead 不批换图，就在两人 lines 里明写「两摊相邻、眉眼有几分像」，并在图鉴里标「同图不同人」。',
    refs: [{ ref: N7, line: 85, must: "art: 'b_02.png'" }, { ref: LIFE, line: 5730, must: "art: 'b_02.png', who: '卖符的人'" }, { ref: PPL, line: 184, must: "name: '卖符的人'" }, { ref: S9, line: 363, must: '同图不同人' }] },

  { pri: 'P0', person: 'zongzhu', carrier: '人物×主线', type: '年龄窗冲突（离场后仍被点名）',
    problem: '新人物「掌门」是一条从 0 到 85 档的常驻词条，但主线 mid_new_head（70 岁起）已经写「掌门换了。旧的那个坐化在冬天，新的是你看着长大的那一辈」。70 岁后老掌门已死，人物栏仍可邀约、bio 85 还在「把名册推给你」；NPC_GONE 也没接 zongzhu，`isGone` 拦不住。',
    fix: '二选一：① 把 zongzhu 接进 NPC_GONE（gate 用 mid_new_head 的旗标），bio 85 改在 70 岁前；② 改 mid_new_head 的措辞为「换了掌门，旧的那个还在后殿」并补换代后的人物状态。需动 life.js，待 lead 定。',
    refs: [{ ref: N6, line: 23, must: '他把名册推到你面前' }, { ref: 'main:src/data_mid.js', line: 143, must: 'ageMin: 70' }, { ref: 'main:src/data_mid.js', line: 147, must: '旧的那个坐化在冬天' }, { ref: LIFE, line: 539, must: 'NPC_GONE' }] },

  { pri: 'P0', person: 'laozu', carrier: '结局', type: '离场后仍被点名',
    problem: '结局「灯 lamp」的入口与判词都落在守台老人身上（74 岁 q2_35「给守台老人」、judgment「守台老人走的那年，把火钳留给了你」），但 WORLD_BEATS 里守台老人 49 岁就死了（laozu_dead），且 NPC_GONE 会把他从后续卡里滤掉。74 岁这一档没有人可以「给」。',
    fix: '把「灯」的落点从守台老人改成「台边的空位/他自己的火钳」，或把 lamp 入口前移到 49 岁前；判词改回忆口气。属 S-06 条件表，待 lead 定。',
    refs: [{ ref: S6, line: 105, must: 'q2_35' }, { ref: S6, line: 167, must: '守台老人走的那年' }, { ref: LIFE, line: 522, must: 'at: 49' }, { ref: LIFE, line: 523, must: 'laozu_dead' }] },

  { pri: 'P0', person: 'zhao', carrier: '结局', type: '离场后仍被点名', note: 'S-06 新稿 × life.js 旧设定',
    problem: '结局「推 push」判词写「台上站着赵阈」，落点在 52 岁的渡劫台；但赵阈 33 岁就下山（zhao_leave，NPC_GONE）。玩家 33 岁后再也遇不到他，结局却把他放上台，还是「换一个人上去」那条线的主角。',
    fix: '判词改成「台上站着的那个人，像赵阈」或换成无名弟子；若坚持是赵阈，push 的条件要改成「33 岁前已 met.zhao」并在正文里交代他为何回来。',
    refs: [{ ref: S6, line: 132, must: '台上站着赵阈' }, { ref: S6, line: 98, must: 'met.zhao' }, { ref: LIFE, line: 512, must: 'at: 33' }, { ref: LIFE, line: 513, must: 'zhao_leave' }] },

  { pri: 'P0', person: 'measure_elder / elder_03', carrier: '人物', type: '称谓错+撞桥段',
    problem: '「执尺长老」与既有「执法长老」只差一字，同场景（plaza）、同为长老、同样拿尺：一个乌木尺量灵根，一个戒尺镇门规（M-03 还有一条「裂了的戒尺」）。名字＋道具双重撞车，玩家会读混。',
    fix: '二选一：① 新人改名「测灵执事/量尺执事」（降一级，避开「长老」）；② 保留名字但把道具换成「测灵石/灵根簿」，不再用尺。称谓表里两条必须能一眼分开。',
    refs: [{ ref: N6, line: 86, must: "name: '执尺长老'" }, { ref: PPL, line: 401, must: "name: '执法长老'" }, { ref: PPL, line: 403, must: '持戒尺四十年' }, { ref: 'main:src/data_mind_ext2.js', line: 64, must: '裂了的戒尺' }] },

  { pri: 'P1', person: '8 位新人物', carrier: '人物×心事×账本×结局', type: '漏钩子',
    problem: '8 位新人在合并后的世界里命中数全是 0：MINDS 183 条里 npc 指向他们的 0 条、正文点名 0 条；32 张账本开头卡里 who 是他们的 0 条；S-06 的 12 类结局一处未提。人物栏能加好感、能邀约，但往下的三层全是空的。N-08 未合入前不建议先把 8 人放进 PEOPLE_ORDER。',
    fix: '按 S-09 §4 的交叉表给每人挂 1–2 句 lines 钩子（不改判定），等 N-08 补 invite/join 与 PAIR_BONDS；账本只挂现有链，不新增链。',
    refs: [{ ref: N6, line: 12, must: 'PEOPLE_EXT' }, { ref: N7, line: 18, must: 'PEOPLE_EXT2' }] },

  { pri: 'P1', person: 'measure_elder', carrier: '人物', type: '称谓错（地点）',
    problem: '执尺长老的 meet 写「山门测灵石前排队」，但测灵石在广场（scenes.js 两处写「广场正中一方测灵石」），新人词条自己的 scene 也是 plaza；旧心事 newbie_start 的 key 是 visit_gate、文案却写「宗门广场」。同一块石头三个口径。',
    fix: '统一成「广场测灵石」：新人 meet 改「广场测灵石前」，newbie_start 的 key 若要改 visit_plaza 属旧文件，报 lead。',
    refs: [{ ref: N6, line: 89, must: '山门测灵石前排队' }, { ref: 'main:src/scenes.js', line: 1062, must: '测灵石静静卧在正中' }, { ref: 'main:src/data_mind.js', line: 74, must: '去宗门广场测一次灵根' }] },

  { pri: 'P1', person: 'zhao', carrier: '心事（旧稿）', type: '离场后仍被点名', note: '既有，不属本轮新稿',
    problem: '旧稿 M-02 的 mx_zhao_night（40 岁）与 mx_zhao_erase（45 岁）都挂在赵阈身上，而他 33 岁离场；pickMind 的 `!isGone` 会整条滤掉，这两条一世都开不了口。不是本轮新稿造成，但 W3 把 zhao 的账本链收在 33 岁前，更显得这两条是死卡。',
    fix: '把两条的 npc 换成 zhao 的替代者（如 w_01/师叔），或把 when 收到 33 岁前；若保留，就在报告里标「随赵阈离场，永久不可达」。',
    refs: [{ ref: 'main:src/data_mind_ext.js', line: 255, must: 'mx_zhao_night' }, { ref: 'main:src/data_mind_ext.js', line: 270, must: 'mx_zhao_erase' }, { ref: LIFE, line: 513, must: 'zhao_leave' }] },

  { pri: 'P1', person: 'chen / laozu / zhao', carrier: '账本（旧稿）', type: '年龄窗冲突', note: '既有，不属本轮新稿',
    problem: '旧账本有 4 张开头卡的 ageMax 越过 NPC_GONE：med（chen，18–60）、taikeep（laozu，20–60）、shicheng（zhao，22–55）、fuxu（chen，26–62）。人走后到期账会被 shelved，开头卡却在人走后才抽得到，等于开局即搁下。C-10/C-11 的新链已按离场年收紧（22–26 / 18–28），旧链没跟着改。',
    fix: '把这 4 张的 ageMax 收到离场年前（chen 41 / laozu 49 / zhao 33），或给它们 goneOk 的「人走了账还在」写法。',
    refs: [{ ref: 'main:src/data_ledger.js', line: 94, must: 'ageMin: 18, ageMax: 60' }, { ref: 'main:src/data_ledger_ext.js', line: 81, must: 'ageMin: 20, ageMax: 60' }, { ref: 'main:src/data_ledger_ext4.js', line: 44, must: 'ageMin: 22, ageMax: 55' }, { ref: 'main:src/data_ledger_ext9.js', line: 45, must: 'ageMin: 26, ageMax: 62' }] },

  { pri: 'P2', person: 'swordmaid', carrier: '人物', type: '称谓错',
    problem: '守剑婢的 title 写「守冢」，而旧内容里「守冢老人」是另一条链的人（rub 链 lg_rub_old_rub 的 name），world-bible 也把守剑人/守冢老人/守碑人分开。title 用「守冢」会把她和守冢老人并成一人。',
    fix: 'title 改成「剑冢 · 守剑婢」或「剑冢」，把「守冢」留给守冢老人。',
    refs: [{ ref: N7, line: 20, must: "title: '守冢'" }, { ref: 'main:src/data_chapters.js', line: 223, must: '守冢老人' }] },

  { pri: 'P2', person: 'lib_scribe / fu_shopgirl / steward', carrier: '人物', type: '称谓错（数值口径）',
    problem: '新人的 invite.need 用了 30 / 30 / 45，旧 28 人只用 15 / 35 / 60 三档（15×3、35×17、60×8）。邀约在非亲疏档位开口，人物页的档位提示对不上。',
    fix: '把 30/45 归到 35/60 两档，或在 FAVOR_TIERS 之外明确「30/45 是邀约专用阈值」。',
    refs: [{ ref: N7, line: 77, must: 'need: 30' }, { ref: N7, line: 141, must: 'need: 45' }] },

  { pri: 'P2', person: 'zongzhu / dan_granny / measure_elder', carrier: '人物（图鉴）', type: '称谓错（同图不同名）',
    problem: '三张新立绘在 npc_pool 里已有别的名字：zongzhu.png=宗主、dan_old_woman.png=柳婆婆、elder_measure.png=测灵长老。同一张脸在路人卡与人物志里叫两个名，图鉴会串。',
    fix: '图鉴口径统一按人物志（掌门/丹房婆婆/执尺长老），并在 npc_pool 的这三条上加注释「人物志同图」；不改 art。',
    refs: [{ ref: 'main:src/npc_pool.js', line: 33, must: 'name: \'宗主\'' }, { ref: 'main:src/npc_pool.js', line: 21, must: 'name: \'柳婆婆\'' }, { ref: 'main:src/npc_pool.js', line: 34, must: 'name: \'测灵长老\'' }] },

  { pri: 'P2', person: '掌门', carrier: '人物（旧稿）', type: '称谓错',
    problem: '旧事件 data_early「问路的老人」写「哪条路能上宗主殿」，新人词条与 S-09 都定「掌门 / 主殿」，world-bible 已禁「宗主」。一处旧稿没跟上。',
    fix: '把「宗主殿」改成「主殿」；同一句不用改别的。',
    refs: [{ ref: 'main:src/data_early.js', line: 545, must: '宗主殿' }, { ref: N6, line: 14, must: "title: '掌门 · 主殿'" }] },

  { pri: 'P2', person: 'w_03 / 茶棚的老婆婆', carrier: '账本（旧稿）', type: '称谓错+漏接', note: '既有，不属本轮新稿',
    problem: '主线 ch4_tea 的茶棚老婆婆与 w_03 山脚阿婆是同一个意象：都用「豁口/缺口」的碗、都守茶摊；但 ch4_tea 的三条 ledgerAdd 只写 name 不写 who，这条链不挂好感、也不进 NPC_GONE，玩家在账本里看到的是一个没有人物页的「茶棚的老婆婆」。',
    fix: '给三条 ledgerAdd 补 `who: \'w_03\'`（若确认是同一人），并把 name 统一成「山脚阿婆」；若刻意是两个人，就把碗的细节改成两样。',
    refs: [{ ref: 'main:src/data_chapters.js', line: 313, must: "name: '茶棚的老婆婆'" }, { ref: PPL, line: 493, must: 'w_03:' }, { ref: PPL, line: 496, must: '豁口碗' }] },

  { pri: 'P2', person: 'S-09 设计稿', carrier: '文档', type: '漏钩子（口径落后）',
    problem: 'S-09 §0 与 §4.1 按「账本 26 链 / 心事 135 条」写交叉表；本轮并入后实际是 32 张开头卡 + 4 条主线链（36 链）/ 183 条心事。C-10..C-15 的 6 条新链不在 S-09 的交叉表里，N-08 照着写会漏挂。',
    fix: 'S-09 表格补 C-10..C-15 六条链与 M-04/M-05 的 48 条心事，或由 N-08 以本报告 §2 的实测数为准。',
    refs: [{ ref: S9, line: 13, must: '现有 26 条' }, { ref: S9, line: 373, must: '现有 26 链' }] },
];

const SCENES = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'forest', 'realm', 'tribulation'];
const NEED_KEYS = ['visit_gate', 'visit_map', 'visit_plaza', 'visit_library', 'visit_alchemy', 'visit_sword',
  'visit_realm', 'visit_tribulation', 'visit_forest', 'copy', 'herb', 'brew', 'craft_fu', 'battle'];
const NEW_PEOPLE = ['zongzhu', 'lib_clerk', 'measure_elder', 'dan_granny', 'swordmaid', 'lib_scribe', 'fu_shopgirl', 'steward'];
const EXIT = { zhao: 33, chen: 41, laozu: 49 }; // life.js WORLD_BEATS

const yearWindow = (fn) => {
  if (typeof fn !== 'function') return { min: null, max: null };
  const s = fn.toString();
  const g = (re, d) => { let v = null; for (const m of s.matchAll(re)) v = d(v, +m[1]); return v; };
  const min = g(/l\.year\s*>=\s*(\d+)/g, (v, x) => Math.max(v ?? -1e9, x)) ?? null;
  const min2 = g(/l\.year\s*>\s*(\d+)/g, (v, x) => Math.max(v ?? -1e9, x + 1));
  const max = g(/l\.year\s*<=\s*(\d+)/g, (v, x) => Math.min(v ?? 1e9, x)) ?? null;
  const max2 = g(/l\.year\s*<\s*(\d+)/g, (v, x) => Math.min(v ?? 1e9, x - 1));
  return { min: Math.max(min ?? -Infinity, min2 ?? -Infinity) === -Infinity ? null : Math.max(min ?? -Infinity, min2 ?? -Infinity), max: Math.min(max ?? Infinity, max2 ?? Infinity) === Infinity ? null : Math.min(max ?? Infinity, max2 ?? Infinity) };
};

async function audit() {
  const work = buildWorkTree();
  const life = await import(pathToFileURL(path.join(work, 'src', 'life.js')).href);
  const { PEOPLE, PEOPLE_ORDER, MINDS, LEDGER_OPENERS: OPENERS, LEDGER_RETURNS: RETURNS } = life;
  const OLD = Object.keys(PEOPLE).filter((k) => !NEW_PEOPLE.includes(k));

  const fxText = (o) => [o.fx, ...(o.opts || []).map((x) => x.fx)].filter((f) => typeof f === 'function').map((f) => f.toString()).join('\n');
  const chainOf = (o) => o.chain || (fxText(o).match(/chain:\s*'([^']+)'/) || [])[1] || null;
  const whoOf = (o) => o.who || (fxText(o).match(/who:\s*'([^']+)'/) || [])[1] || null;
  for (const o of OPENERS) { o._chain = chainOf(o); o._who = whoOf(o); }

  const counts = {
    people: Object.keys(PEOPLE).length, old: OLD.length, new: NEW_PEOPLE.length,
    order: PEOPLE_ORDER.length,
    minds: MINDS.length, mindsM4: MINDS.filter((m) => String(m.id).startsWith('mx3_')).length,
    mindsM5: MINDS.filter((m) => String(m.id).startsWith('mx4_')).length,
    openers: OPENERS.length, chains: Object.keys(RETURNS).length,
    chainsNew: ['dingming', 'yazhang', 'pojie', 'gaikou', 'liuhua', 'wailu'].filter((c) => RETURNS[c]).length,
    endings: 12,
  };

  /* 结构检查 */
  const dup = (a) => Object.entries(a.reduce((o, x) => ((o[x] = (o[x] || 0) + 1), o), {})).filter(([, n]) => n > 1).map(([k]) => k);
  const problems = [];
  const add = (pri, person, carrier, type, evidence, problem, fix) => problems.push({ pri, person, carrier, type, evidence, problem, fix });
  for (const id of dup(MINDS.map((m) => m.id))) add('P0', null, '心事', '重复 id', `MINDS:${id}`, `id 重复`, '改新加那条的 id');
  for (const id of dup(OPENERS.map((o) => o.id))) add('P0', null, '账本', '重复 id', `OPENERS:${id}`, '开头卡 id 重复', '改 id');
  for (const c of dup(OPENERS.map((o) => o._chain).filter(Boolean))) add('P0', null, '账本', '重复链名', `chain:${c}`, '新链与旧链同名', '换链名');
  for (const id of dup(MINDS.filter((m) => m.keepsake).map((m) => m.keepsake.id))) add('P1', null, '心事', 'keepsake 重复', `keepsake:${id}`, '信物 id 重复', '加前缀');
  const mindIds = new Set(MINDS.map((m) => m.id));
  for (const m of MINDS) {
    if (m.after && !mindIds.has(m.after)) add('P0', m.npc, '心事', '漏钩子', `${m.id} after ${m.after}`, 'after 指向不存在', '改成正确 id');
    if (m.next && !mindIds.has(m.next)) add('P0', m.npc, '心事', '漏钩子', `${m.id} next ${m.next}`, 'next 指向不存在', '补卡或改 id');
    if (m.npc && !PEOPLE[m.npc]) add('P0', m.npc, '心事', '人物不存在', `${m.id}`, 'npc 不在 PEOPLE', '改 id');
    if (m.scene && !SCENES.includes(m.scene)) add('P2', m.npc, '心事', '场景非法', `${m.id} ${m.scene}`, '不是 9 场景之一', '改场景');
    for (const n of m.need || []) if (!NEED_KEYS.includes(n.key)) add('P0', m.npc, '心事', 'need 键非法', `${m.id} ${n.key}`, '不在白名单', '改键');
  }
  for (const o of OPENERS) {
    if (o._chain && !RETURNS[o._chain]) add('P0', o._who, '账本', '漏钩子', o.id, `链 ${o._chain} 无回响`, '补两幕');
    if (o._who && !PEOPLE[o._who]) add('P0', o._who, '账本', '人物不存在', o.id, 'who 不在 PEOPLE', '改 id');
  }
  /* 离场判断（自动）；CURATED 已合并报告的条目不再重复计 */
  const CURATED_LEDGER = new Set(['lg_med_open', 'lg_taikeep_open', 'lg_shicheng_open', 'lg_fuxu_open']);
  const CURATED_MIND = new Set(['mx_zhao_night', 'mx_zhao_erase']);
  for (const m of MINDS) {
    if (CURATED_MIND.has(m.id)) continue;
    const w = yearWindow(m.when);
    if (m.npc && EXIT[m.npc] && (w.min ?? 16) >= EXIT[m.npc]) add('P0', m.npc, '心事', '离场后仍被点名', `${m.id} min=${w.min} exit=${EXIT[m.npc]}`, '整条不可达', '提前门槛或换人');
    if (m.npc && EXIT[m.npc] && w.max != null && w.max > EXIT[m.npc] && (w.min ?? 16) < EXIT[m.npc]) add('P1', m.npc, '心事', '年龄窗冲突', `${m.id} max=${w.max} exit=${EXIT[m.npc]}`, '窗口跨过离场年', 'max 收到离场前');
  }
  for (const o of OPENERS) {
    if (CURATED_LEDGER.has(o.id)) continue;
    const ex = o._who ? EXIT[o._who] : null;
    if (ex && o.ageMin >= ex) add('P0', o._who, '账本', '离场后仍被点名', `${o.id} min=${o.ageMin} exit=${ex}`, '开头卡永远抽不到', '前移');
    else if (ex && o.ageMax > ex) add('P1', o._who, '账本', '年龄窗冲突', `${o.id} ${o.ageMin}-${o.ageMax} exit=${ex}`, '开头卡跨过离场年', '收到离场前');
  }

  /* 覆盖矩阵 */
  const coverage = {};
  for (const [id, p] of Object.entries(PEOPLE)) {
    const minds = MINDS.filter((m) => m.npc === id).map((m) => m.id);
    const chains = OPENERS.filter((o) => o._who === id).map((o) => o._chain);
    const mentioned = MINDS.filter((m) => m.npc !== id && [m.say, m.call, m.pay?.log].filter(Boolean).join(' ').includes(p.name)).map((m) => m.id);
    coverage[id] = { name: p.name, scene: p.scene, isNew: NEW_PEOPLE.includes(id), minds: minds.length, chains: chains.length, mentioned: mentioned.length };
  }
  const sceneLoad = {};
  for (const [id, p] of Object.entries(PEOPLE)) (sceneLoad[p.scene] ||= []).push(id);

  const findings = [
    ...CURATED.map((c) => ({ ...c, evidence: c.refs.map((r) => `${r.ref}:${r.line}`).join(' | ') })),
    ...problems.map((p) => ({ ...p, refs: [] })),
  ];
  return { counts, coverage, sceneLoad, problems, findings, work };
}

function verify() {
  let ok = 0, bad = 0; const miss = [];
  for (const c of CURATED) for (const r of c.refs) {
    const lines = linesOfRef(r.ref);
    const line = lines ? lines[r.line - 1] : null;
    if (line && line.includes(r.must)) ok++; else { bad++; miss.push(`${r.ref}:${r.line} 缺「${r.must}」`); }
  }
  return { ok, bad, miss };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const v = verify();
  if (process.argv.includes('--verify')) {
    console.log(`证据回读：${v.ok}/${v.ok + v.bad} 命中`);
    for (const m of v.miss) console.log('  MISS ' + m);
  } else {
    const { counts, coverage, sceneLoad, findings } = await audit();
    const mdCov = process.argv.includes('--md=coverage');
    const mdFind = process.argv.includes('--md=findings');
    if (mdCov) {
      console.log('| # | id | 名 | 场景 | 心事(npc) | 账本链(who) | 心事里被点名 |');
      console.log('|---|---|---|---|---|---|---|');
      let i = 1;
      for (const [id, c] of Object.entries(coverage)) console.log(`| ${i++} | \`${id}\`${c.isNew ? '（新）' : ''} | ${c.name} | \`${c.scene}\` | ${c.minds} | ${c.chains} | ${c.mentioned} |`);
    } else if (mdFind) {
      const seq = { P0: 0, P1: 0, P2: 0 };
      for (const f of findings.sort((a, b) => a.pri.localeCompare(b.pri))) {
        const no = `${f.pri}-${String(++seq[f.pri]).padStart(2, '0')}`;
        console.log(`### ${no} · ${f.type} · ${f.person ?? '—'} · ${f.carrier}${f.note ? `（${f.note}）` : ''}`);
        console.log('');
        console.log(`- 证据：${f.evidence.replace(/\|/g, '、')}`);
        console.log(`- 问题：${f.problem}`);
        console.log(`- 改法：${f.fix}`);
        console.log('');
      }
    } else if (process.argv.includes('--md=summary')) {
      const seq = { P0: 0, P1: 0, P2: 0 };
      console.log('| 编号 | 人物 | 载体 | 类型 |');
      console.log('|---|---|---|---|');
      for (const f of findings.sort((a, b) => a.pri.localeCompare(b.pri))) console.log(`| ${f.pri}-${String(++seq[f.pri]).padStart(2, '0')} | ${f.person ?? '—'} | ${f.carrier} | ${f.type} |`);
    } else {
    const byPri = { P0: 0, P1: 0, P2: 0 };
    for (const f of findings) byPri[f.pri] = (byPri[f.pri] || 0) + 1;
    if (process.argv.includes('--json')) {
      console.log(JSON.stringify({ counts, coverage, sceneLoad, findings, verify: v }, null, 2));
    } else {
      console.log('== 计数 ==');
      console.log(JSON.stringify(counts));
      console.log(`== 证据回读 == ${v.ok}/${v.ok + v.bad}`);
      for (const m of v.miss) console.log('  MISS ' + m);
      console.log('== 覆盖矩阵（36 人） ==');
      for (const [id, c] of Object.entries(coverage)) {
        console.log(`${c.isNew ? '新' : '旧'} ${id.padEnd(14)} ${c.name.padEnd(6)} scene=${String(c.scene).padEnd(11)} 心事 ${String(c.minds).padStart(2)} | 链 ${c.chains} | 被点名 ${c.mentioned}`);
      }
      console.log('== 场景负载 ==');
      for (const [s, v2] of Object.entries(sceneLoad)) console.log(`${s.padEnd(11)} ${String(v2.length).padStart(2)}  ${v2.join(' ')}`);
      console.log(`== 问题 ${JSON.stringify(byPri)} ==`);
      for (const f of findings.sort((a, b) => a.pri.localeCompare(b.pri))) {
        console.log(`[${f.pri}] ${f.type} | ${f.person ?? '-'} | ${f.carrier} | ${f.evidence}`);
        console.log(`   ${f.problem}`);
        console.log(`   改法：${f.fix}`);
      }
    }
    }
  }
}

export { audit, verify, CURATED };
