#!/usr/bin/env node
/* 灵墟 · 试玩汇总脚本（W8-C3）
 * ----------------------------------------------------------------------------
 * 只读 CSV，不依赖任何外部包（Node 内置即可）。
 * 输入字段对齐 `docs/packaging/P-21-playtest-kit.md` 的观察表 / 汇总 CSV 口径
 * （P-21-v3 `04-summary-template.csv`；同时兼容 P-21-v2 的若干列名别名）。
 *
 * 用法：
 *   node scripts/summarize-playtest.mjs --demo
 *   node scripts/summarize-playtest.mjs --csv=docs/review/w8/playtest/summary-template.csv
 *   node scripts/summarize-playtest.mjs --csv=path/to/summary.csv --out=docs/review/w8/playtest/report.md
 *
 * 说明：
 *   - 本脚本只做汇总，不造假、不替玩家补数据；缺少/未触发/未问不计入数值分母。
 *   - --demo 读取 `docs/review/w8/playtest/demo.csv`（明确标注为合成示例，非真人数据）。
 *   - 全为 BLOCKED / 无有效样本时输出 BLOCKED 声明，不计算任何指标。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const has = (k) => argv.includes(`--${k}`);
const valOf = (k) => {
  const hit = argv.find((a) => a.startsWith(`--${k}=`));
  return hit ? hit.slice(k.length + 3) : null;
};

if (has('help') || argv.includes('-h')) {
  console.log('用法：node scripts/summarize-playtest.mjs --demo | --csv=<path> [--out=<path>]');
  process.exit(0);
}

const DEMO_CSV = path.join(ROOT, 'docs/review/w8/playtest/demo.csv');
const demo = has('demo');
const csvArg = valOf('csv');
if (!demo && !csvArg) {
  console.error('缺少输入：请用 --demo 或 --csv=<path>（--help 看用法）');
  process.exit(2);
}
const csvPath = demo ? DEMO_CSV : path.resolve(process.cwd(), csvArg);
if (!fs.existsSync(csvPath)) {
  console.error(`CSV 不存在：${csvPath}`);
  process.exit(2);
}

/* ------------------------------ CSV 解析 ------------------------------ */
function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += c;
      continue;
    }
    if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field); field = ''; rows.push(row); row = [];
    } else if (c === '\n') {
      row.push(field); field = ''; rows.push(row); row = [];
    } else field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

const rawRows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
if (!rawRows.length) {
  console.error(`CSV 为空：${csvPath}`);
  process.exit(1);
}
const headers = rawRows[0].map((h) => h.trim());
const records = rawRows.slice(1).map((r) => {
  const o = {};
  headers.forEach((h, i) => { o[h] = (r[i] ?? '').trim(); });
  return o;
});

/* 字段别名：v3 为主，兼容 v2 */
const ALIASES = {
  id: ['编号'],
  status: ['状态'],
  session: ['日期/场次'],
  mode: ['运行方式'],
  version: ['页面显示版本号', '版本号'],
  browser: ['浏览器'],
  viewport: ['视口'],
  device: ['设备'],
  firstCard: ['首卡时间', '首卡时间(分:秒)'],
  stuck1: ['卡点1'],
  stuck2: ['卡点2'],
  stuck3: ['卡点3'],
  stuckTotal: ['卡点总数'],
  l2: ['L2'],
  l3: ['L3'],
  quote: ['原话', '放弃原因/原话'],
  abandon: ['放弃点'],
  ending: ['结局'],
  stoppedAt: ['停在哪', '未达停在哪'],
  replay: ['再玩意愿', '愿再来一局'],
  recommend: ['推荐意愿'],
  nps: ['NPS'],
  uiScore: ['界面分', '界面主观分'],
  textScore: ['文本分', '文本主观分'],
  improve: ['最想改的一件事'],
  validReason: ['有效/无效原因'],
  missing: ['缺失项'],
  note: ['备注'],
  playDuration: ['试玩时长(分:秒)', '试玩时长'],
  t0: ['T0'],
};
const pick = (o, names) => {
  for (const n of names) if (Object.prototype.hasOwnProperty.call(o, n)) return String(o[n] ?? '').trim();
  return '';
};
const v = (rec, key) => pick(rec, ALIASES[key] || [key]);

/* ------------------------------ 工具 ------------------------------ */
const PLACEHOLDER = /^(未触发|未达|未问|未走完|缺失(?:（.*）|\(.*\))?|不适用|无|—|-|""|)$/;
const isPlaceholder = (s) => {
  const t = String(s ?? '').trim();
  return PLACEHOLDER.test(t) || /^未放弃/.test(t);
};
const parseNumber = (s) => {
  const t = String(s ?? '').trim();
  if (!t || PLACEHOLDER.test(t)) return null;
  const m = /-?\d+(?:\.\d+)?/.exec(t);
  return m ? Number(m[0]) : null;
};
const parseTimeSeconds = (s) => {
  const t = String(s ?? '').trim();
  if (!t || PLACEHOLDER.test(t)) return null;
  let m = /^(\d+):(\d{1,2})$/.exec(t);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  m = /(\d+)\s*分\s*(\d+)\s*秒/.exec(t);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  m = /^(\d+(?:\.\d+)?)\s*秒$/.exec(t);
  if (m) return Number(m[1]);
  m = /^(\d+(?:\.\d+)?)$/.exec(t);
  if (m) return Number(m[1]); // 纯数字按秒
  return null;
};
const fmtSec = (n) => {
  if (!Number.isFinite(n)) return '—';
  const s = Math.round(n);
  return `${Math.floor(s / 60)} 分 ${String(s % 60).padStart(2, '0')} 秒（${s}s）`;
};
const fmtNum = (n, digits = 1) => (Number.isFinite(n) ? String(Math.round(n * 10 ** digits) / 10 ** digits) : '—');
const median = (arr) => {
  if (!arr.length) return NaN;
  const a = [...arr].sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : NaN);
const pct = (n, d) => (d ? `${n}/${d} = ${fmtNum((n / d) * 100)}%` : '—');
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
const uniq = (arr) => [...new Set(arr)];

/* ------------------------------ 分类与清洗 ------------------------------ */
const rows = records.map((rec) => {
  const status = v(rec, 'status');
  const reason = v(rec, 'validReason');
  const blocked = /BLOCKED/i.test(status);
  const invalid = /无效/.test(status) || /^无效/.test(reason) || /无效[（(:：]/.test(reason);
  const ending = v(rec, 'ending');
  const completed = !isPlaceholder(ending) && !/^未达/.test(ending);
  return {
    rec,
    id: v(rec, 'id') || '?',
    status,
    blocked,
    reason,
    invalid: !blocked && invalid,
    valid: !blocked && !invalid,
    ending,
    completed,
    stoppedAt: v(rec, 'stoppedAt'),
    abandon: v(rec, 'abandon'),
    quote: v(rec, 'quote'),
    improve: v(rec, 'improve'),
    replay: v(rec, 'replay'),
    recommend: v(rec, 'recommend'),
    nps: parseNumber(v(rec, 'nps')),
    uiScore: parseNumber(v(rec, 'uiScore')),
    textScore: parseNumber(v(rec, 'textScore')),
    firstCardSec: parseTimeSeconds(v(rec, 'firstCard')),
    stuckTotal: parseNumber(v(rec, 'stuckTotal')),
    l2: parseNumber(v(rec, 'l2')),
    l3: parseNumber(v(rec, 'l3')),
    stuckRaw: [v(rec, 'stuck1'), v(rec, 'stuck2'), v(rec, 'stuck3')].filter((x) => !isPlaceholder(x)),
  };
});

const blockedRows = rows.filter((r) => r.blocked);
const invalidRows = rows.filter((r) => r.invalid);
const validRows = rows.filter((r) => r.valid);

/* ------------------------------ 统计 ------------------------------ */
function parseStuckToken(tok) {
  let s = String(tok ?? '').trim();
  if (!s || isPlaceholder(s)) return null;
  let level = null;
  let m = /[（(\[]\s*L?([0-3])\s*[）)\]]\s*$/.exec(s);
  if (m) { level = Number(m[1]); s = s.slice(0, m.index).trim(); }
  m = /^L([0-3])\s*[:：]\s*(.+)$/i.exec(s);
  if (m) { level = Number(m[1]); s = m[2].trim(); }
  if (!s) return null;
  return { label: s, level };
}

const ISSUE_CATS = [
  { name: '新手引导 / 不知道下一步', re: /不知道|不懂|下一步|引导|迷茫|该干嘛|点哪|找不到入口|看不懂|无从下手|懵|看不出区别|在哪看|什么意思/ },
  { name: '界面 / 可读性', re: /界面|字体|字小|字号|太暗|看不清|布局|按钮|排版|立绘|CG|画面|配色|刺眼/ },
  { name: '文本 / 剧情', re: /文本|剧情|读不下去|字太多|太长|太慢|对话|故事|文案|错别字/ },
  { name: '音频 / 音效', re: /音乐|音效|声音|音量|旁白|配音|静音/ },
  { name: '性能 / 技术', re: /卡顿|卡住|卡死|闪退|白屏|加载|报错|bug|BUG|Bug|存档|丢档|崩溃/ },
  { name: '玩法 / 数值 / 节奏', re: /太难|太简单|数值|平衡|选项|奖励|惩罚|寿元|节奏|重复|无聊|太快|玩法/ },
];
function categorize(text) {
  const hit = ISSUE_CATS.filter((c) => c.re.test(text)).map((c) => c.name);
  return hit.length ? hit : (text.trim() ? ['其他'] : []);
}

const stuckLabels = new Map();
const stuckSevere = new Map();
let stuckTotalSum = 0;
let stuckPlayers = 0;
let l2Sum = 0;
let l3Sum = 0;
for (const r of validRows) {
  if (Number.isFinite(r.stuckTotal) && r.stuckTotal > 0) stuckTotalSum += r.stuckTotal;
  else if (r.stuckRaw.length) stuckTotalSum += r.stuckRaw.length;
  if (Number.isFinite(r.l2)) l2Sum += r.l2;
  if (Number.isFinite(r.l3)) l3Sum += r.l3;
  if (r.stuckRaw.length) stuckPlayers += 1;
  for (const tok of r.stuckRaw) {
    const p = parseStuckToken(tok);
    if (!p) continue;
    stuckLabels.set(p.label, (stuckLabels.get(p.label) || 0) + 1);
    if (p.level === 2 || p.level === 3) stuckSevere.set(p.label, (stuckSevere.get(p.label) || 0) + 1);
  }
}
const stuckTop = [...stuckLabels.entries()]
  .sort((a, b) => (stuckSevere.get(b[0]) || 0) - (stuckSevere.get(a[0]) || 0) || b[1] - a[1])
  .slice(0, 5)
  .map(([label, count]) => ({ label, count, severe: stuckSevere.get(label) || 0 }));

const issueMap = new Map();
for (const r of validRows) {
  const fields = [
    isPlaceholder(r.improve) ? '' : r.improve,
    isPlaceholder(r.abandon) ? '' : r.abandon,
    isPlaceholder(r.quote) ? '' : r.quote,
  ].filter(Boolean);
  for (const text of fields) {
    for (const cat of categorize(text)) {
      if (!issueMap.has(cat)) issueMap.set(cat, { affected: new Set(), quotes: [], mentions: 0 });
      const entry = issueMap.get(cat);
      entry.affected.add(r.id);
      entry.mentions += 1;
      if (!entry.quotes.includes(text)) entry.quotes.push(text);
    }
  }
}
const topIssues = [...issueMap.entries()]
  .map(([name, e]) => ({ name, affected: e.affected.size, players: [...e.affected], mentions: e.mentions, quotes: e.quotes.slice(0, 4) }))
  .sort((a, b) => b.affected - a.affected || b.mentions - a.mentions);

const firstCardTimes = validRows.map((r) => r.firstCardSec).filter((x) => Number.isFinite(x));
const firstCardNotTriggered = validRows.filter((r) => !Number.isFinite(r.firstCardSec)).length;
const endings = {};
for (const r of validRows) {
  const e = !r.ending ? '缺失' : (/^未达/.test(r.ending) ? '未达' : r.ending);
  endings[e] = (endings[e] || 0) + 1;
}
const completedCount = validRows.filter((r) => r.completed).length;
const stopReasons = {};
for (const r of validRows) {
  if (r.completed) continue;
  const key = !isPlaceholder(r.stoppedAt) ? r.stoppedAt : (!isPlaceholder(r.abandon) ? r.abandon : '未记录');
  stopReasons[key] = (stopReasons[key] || 0) + 1;
}
const uiScores = validRows.map((r) => r.uiScore).filter((x) => Number.isFinite(x));
const textScores = validRows.map((r) => r.textScore).filter((x) => Number.isFinite(x));
const npsScores = validRows.map((r) => r.nps).filter((x) => Number.isFinite(x));
const npsPromoters = npsScores.filter((x) => x >= 9).length;
const npsPassives = npsScores.filter((x) => x >= 7 && x <= 8).length;
const npsDetractors = npsScores.filter((x) => x <= 6).length;
const npsScore = npsScores.length ? Math.round(((npsPromoters - npsDetractors) / npsScores.length) * 100) : null;
const countBy = (key) => {
  const out = {};
  for (const r of validRows) {
    const val = r[key];
    if (isPlaceholder(val)) continue;
    out[val] = (out[val] || 0) + 1;
  }
  return out;
};
const recommendCounts = countBy('recommend');
const replayCounts = countBy('replay');
const recommendYes = recommendCounts['会'] || 0;
const recommendAnswered = Object.values(recommendCounts).reduce((a, b) => a + b, 0);
const replayYes = (replayCounts['会'] || 0) + (replayCounts['已经开了'] || 0);
const replayAnswered = Object.values(replayCounts).reduce((a, b) => a + b, 0);

/* ------------------------------ 报告渲染 ------------------------------ */
function renderReport() {
  const L = [];
  const p = (s = '') => L.push(s);
  p('# 灵墟 · 试玩汇总报告（W8-C3）');
  p();
  if (demo) p('> **DEMO 示例数据（合成）**：以下 6 行由 `docs/review/w8/playtest/demo.csv` 生成，仅用于演示汇总脚本；**不是真人试玩数据**，不得作为结论或对外引用。');
  else p(`> 数据来源：\`${path.relative(ROOT, csvPath).replace(/\\/g, '/')}\``);
  p(`> 口径：CSV 字段对齐 \`docs/packaging/P-21-playtest-kit.md\` 观察表 / P-21-v3 汇总模板（兼容 P-21-v2 列名）；只做汇总，不补不猜。`);
  p();

  if (validRows.length === 0) {
    p('## 状态：BLOCKED（无有效样本，不计算指标）');
    p();
    p(`- 总行数：${rows.length}；BLOCKED / 未回收：${blockedRows.length}；无效：${invalidRows.length}；有效：0`);
    p();
    p('【数据空缺声明】');
    p('收到有效真人试玩记录 0 份，状态：BLOCKED。');
    p('未计算完成率、首卡时间、结局分布、卡点、评分、推荐意愿/NPS、Top 问题等任何指标；');
    p('未生成玩家结论、Go/No-Go 判断或返修优先级。缺失原因：尚未收到真人记录 / 模板仍为 BLOCKED。');
    p('不补、不猜、不生成模拟数据；待用户交回真人原始记录并确认可整理后再汇总。');
    return L.join('\n') + '\n';
  }

  p('## 1. 样本与有效性');
  p();
  p(`- 总行数：${rows.length}`);
  p(`- 有效样本：**${validRows.length}** 人（${validRows.map((r) => r.id).join('、')}）`);
  p(`- 无效：${invalidRows.length} 人${invalidRows.length ? `（${invalidRows.map((r) => `${r.id}：${r.reason || r.status || '未写原因'}`).join('；')}）` : ''}`);
  p(`- BLOCKED / 未回收：${blockedRows.length} 行`);
  p();

  p('## 2. 完成率与结局分布');
  p();
  p(`- 首世完成率（走完一世人数 ÷ 有效样本）：**${pct(completedCount, validRows.length)}**`);
  p('- 结局分布（有效样本）：');
  p();
  p('| 结局 | 人数 | 占比 |');
  p('|---|---:|---:|');
  for (const [k, n] of Object.entries(endings).sort((a, b) => b[1] - a[1])) {
    p(`| ${esc(k)} | ${n} | ${fmtNum((n / validRows.length) * 100)}% |`);
  }
  if (Object.keys(stopReasons).length) {
    p();
    p('- 未完成停在哪 / 原因：');
    for (const [k, n] of Object.entries(stopReasons).sort((a, b) => b[1] - a[1])) p(`  - ${esc(k)}：${n} 人`);
  }
  p();

  p('## 3. 首卡时间');
  p();
  if (firstCardTimes.length) {
    p(`- 首卡时间中位：**${fmtSec(median(firstCardTimes))}**（n=${firstCardTimes.length}）`);
    p(`- 范围：${fmtSec(Math.min(...firstCardTimes))} – ${fmtSec(Math.max(...firstCardTimes))}；均值 ${fmtSec(mean(firstCardTimes))}`);
  } else {
    p('- 首卡时间：无可用数值（全部未触发 / 缺失）');
  }
  p(`- 未触发 / 缺失：${firstCardNotTriggered} 人`);
  p();

  p('## 4. 卡点');
  p();
  p(`- 卡点总次数：${stuckTotalSum} 次；涉及 ${stuckPlayers}/${validRows.length} 人；L2 ${l2Sum} 次 / L3 ${l3Sum} 次`);
  if (stuckTop.length) {
    p('- Top 卡点（按严重度 L2/L3 优先、次数次之）：');
    p();
    p('| # | 卡点位置 / 步骤 | 次数 | 其中 L2/L3 |');
    p('|---:|---|---:|---:|');
    stuckTop.forEach((s, i) => p(`| ${i + 1} | ${esc(s.label)} | ${s.count} | ${s.severe} |`));
  } else {
    p('- 未记录可解析的卡点位置（卡点1–3 为空或仅填总数）。');
  }
  p();

  p('## 5. 评分（0–10）与推荐意愿');
  p();
  p('| 指标 | 结果 |');
  p('|---|---|');
  p(`| 界面分 | 中位 ${fmtNum(median(uiScores))} · 均值 ${fmtNum(mean(uiScores))}（n=${uiScores.length}）${uiScores.length ? `；原始值：${uiScores.join(', ')}` : ''} |`);
  p(`| 文本分 | 中位 ${fmtNum(median(textScores))} · 均值 ${fmtNum(mean(textScores))}（n=${textScores.length}）${textScores.length ? `；原始值：${textScores.join(', ')}` : ''} |`);
  p(`| 推荐意愿（会/可能/不会） | ${Object.keys(recommendCounts).length ? Object.entries(recommendCounts).map(([k, n]) => `${k} ${n}`).join(' / ') : '未测'}；愿推荐率（会）=${pct(recommendYes, recommendAnswered)} |`);
  p(`| NPS（0–10） | 原始分 ${npsScores.length ? npsScores.join(', ') : '未测'}；NPS=${npsScore == null ? '未测' : npsScore}（推荐者 9–10：${npsPromoters} / 被动 7–8：${npsPassives} / 贬损 0–6：${npsDetractors}，n=${npsScores.length}） |`);
  p(`| 再玩意愿（会/已经开了/可能/不会） | ${Object.keys(replayCounts).length ? Object.entries(replayCounts).map(([k, n]) => `${k} ${n}`).join(' / ') : '未测'}；愿再开=${pct(replayYes, replayAnswered)} |`);
  p();

  p('## 6. Top 问题（按影响人数聚类）');
  p();
  if (topIssues.length) {
    p('| # | 问题类别 | 影响人数 | 提及次数 | 玩家 | 原话（节选） |');
    p('|---:|---|---:|---:|---|---|');
    topIssues.slice(0, 6).forEach((it, i) => {
      const quotes = it.quotes.length ? it.quotes.map((q) => `「${esc(q)}」`).join('；') : '—';
      p(`| ${i + 1} | ${esc(it.name)} | ${it.affected} | ${it.mentions} | ${it.players.join('、')} | ${quotes} |`);
    });
    p();
    p('> 分类为关键词启发式归并（仅供 5 人小样本方向判断，不外推、不写“显著/证明”）；逐字原话见各 CSV 行。');
  } else {
    p('- 无可用问题记录。');
  }
  p();

  p('## 7. 数据空缺与局限');
  p();
  p('- 5 人或小样本只做方向判断，不外推销量、留存或整体质量；不写“玩家都喜欢/都不喜欢”。');
  p('- `未触发 / 未达 / 未问 / 缺失` 不计入数值分母；无效场次单列，不计入有效样本。');
  p('- 本脚本只读 CSV，不采集/上传任何玩家数据；原始录屏、同意书与含个人信息材料只留主持人本机。');
  if (demo) p('- **本报告为合成 DEMO 示例，不是真人试玩结果；真人数据收齐前正式汇总保持 BLOCKED。**');
  return L.join('\n') + '\n';
}

const report = renderReport();
const outArg = valOf('out');
if (outArg) {
  const outPath = path.resolve(process.cwd(), outArg);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, report);
  console.log(`已写入：${outPath}`);
} else {
  process.stdout.write(report);
}
