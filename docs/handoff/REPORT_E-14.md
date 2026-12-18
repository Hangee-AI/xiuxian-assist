# REPORT_E-14 · 回响 / 前世账 / 传承 16 张（W5）

- 结论：**PASS**
- 分支：`deliver/E-14` ｜ 基线：`5e6c969`（`main` = 5e6c969）
- 改动文件：`src/data_events_ext12.js`（19 → 667 行；+654 / −6）、`docs/handoff/REPORT_E-14.md`
- 未改：`src/life.js` / `src/scenes.js` / `scenes.html` / 其它事件文件 / 校验器

## 1. 张数与内容

**16 张 / 48 个选项**，全部 `a2e12_` 前缀、`once: true`、`scenes: ['any']`、`ageMin 26`、`ageMax 75`，每张至少一条真实代价（耗年 / 灵石 / 好感 / 业力）和一条轻选项（不耗年、不藏 `spend()`），全部 `fx` 只用既有 helper 与 `log`（`deed/omen/bond/evil`）。

| # | id | 标题 | who | 接的回响/账/传承点 |
|---|---|---|---|---|
| 1 | `a2e12_yaopu_seed` | 墙根那把籽 | herb_keeper | 药圃旧账清后的留种 |
| 2 | `a2e12_lib_erratum` | 夹在卷里的勘误 | lib_clerk | 抄书旧账后的勘误纸 |
| 3 | `a2e12_teastall_slab` | 带脚印的石板 | w_03 | 茶摊旧账 / 四个炉脚印 |
| 4 | `a2e12_sword_slip` | 木牌上的回条 | swordmaid | 借剑回条（剑冢旧账） |
| 5 | `a2e12_relic_cloth` | 旧布上的折痕 | — | 上世旧物 / `relicMemo` 主题 |
| 6 | `a2e12_prior_account` | 前页的三行数 | lib_clerk | 前世账（还 / 欠 / 未） |
| 7 | `a2e12_marks_hot_water` | 热水一烫就红 | swordmaid | 前世剑狱旧印主题 |
| 8 | `a2e12_fate_backside` | 批文背面的话 | zongzhu | 命格批文回响 |
| 9 | `a2e12_mind_margin` | 册边那个名字 | steward | 心事簿搁置项回响 |
| 10 | `a2e12_heir_hammer` | 锤柄换了三回 | smith | 铁棚旧锤 / 徒弟传承 |
| 11 | `a2e12_scattered_slip` | 最后一页划掉的名字 | steward | 散账 / `ledgerLost` 主题 |
| 12 | `a2e12_crossroad_arrow` | 石上的旧箭头 | — | 旧选择 / 旧路回响 |
| 13 | `a2e12_fate_ledger` | 缺页的传承簿 | lib_clerk | 命格传承簿 |
| 14 | `a2e12_relic_bowl` | 碗底一个字 | — | 旧物 / 缺口碗 |
| 15 | `a2e12_unspoken_debt` | 欠着的一句话 | shen | 非钱的旧账回响 |
| 16 | `a2e12_kitchen_step` | 灶边第三步 | w_09 | 斋堂灶位传承 |

- 关键修正（针对上一轮 0 命中）：**不用 `chain: true`**，改用既有 `a2e12_` 前缀进入 `life.js` 中段池（`midPool` 26–75 岁）与 `drawSideEvent` 的中段口；不改抽卡代码、不改其它文件。`who` 全部为现有 `PEOPLE` id。

## 2. 玩家可见

玩家在 26–75 岁的普通事件卡 / 年拍余事里会抽到这 16 张：账本清后、命格批文、上世旧物、心事搁置项与师徒旧物都会在多年后以具体物件和动作回来；选完会写进编年史并改变灵石 / 功德 / 好感 / 业力或寿元。对应 DISPATCH §2 内容厚度与「因果/回响」可见面（V2/V3 内容线）。

## 3. 自然命中率（≥200 世样本）

口径：与 `scripts/sim-pace.mjs` 相同的逐年实玩循环（`newLife` + `rollSpirit` + `initWorld` + 固定随机种子；主拍 `drawEvent` + 余拍 `drawSideEvent`，按最省年选项执行 `applyOption`，80 岁大限；场景轮换 map/其余八景；200 世种子 `20261216 + i*2654435761`）。

```text
RUNS=200 PREFIX=a2e12 totalCards=16
livesWithAny=200/200 (100.0%) perLife median=10 max=16
top: a2e12_fate_ledger:139/200(70%) a2e12_yaopu_seed:136/200(68%) a2e12_marks_hot_water:136/200(68%) a2e12_relic_cloth:134/200(67%) a2e12_lib_erratum:129/200(65%) a2e12_sword_slip:129/200(65%) a2e12_relic_bowl:129/200(65%) a2e12_teastall_slab:127/200(64%) a2e12_crossroad_arrow:124/200(62%) a2e12_kitchen_step:124/200(62%)
bottom: a2e12_relic_bowl:129(65%) a2e12_teastall_slab:127(64%) a2e12_crossroad_arrow:124(62%) a2e12_kitchen_step:124(62%) a2e12_scattered_slip:123(62%) a2e12_mind_margin:122(61%) a2e12_fate_backside:119(60%) a2e12_unspoken_debt:114(57%) a2e12_heir_hammer:112(56%) a2e12_prior_account:111(56%)
cards >=60%: 12/16; >=50%: 16/16; >=15%: 16/16; >=1: 16/16
```

**40 世样本（与验收线对照）**：`livesWithAny=40/40`，**每世出现这 16 张的中位数 = 10 ≥ 6**；16/16 张均出现（最少 `a2e12_kitchen_step` 21/40 = 53%）；平均单卡命中率约 63%。

```text
RUNS=40 PREFIX=a2e12 totalCards=16
livesWithAny=40/40 (100.0%) perLife median=10 max=16
cards >=60%: 12/16; >=50%: 16/16; >=1: 16/16
```

## 4. 门禁与自检

```text
$ node --check src/data_events_ext12.js
CHECK_OK

$ node scripts/validate-content.mjs
事件 653 · 心事 265 · 账本开头 42 · 回响链 46 · 人物 44
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
（WARN 2 为基线旧账：标题重复「丹房起火」、med 第一幕仅 1 个第二笔选项）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 … 64

$ node scripts/audit-gated-cards.mjs
16/16 PASS

$ node scripts/audit-gated-cards.mjs <本卡 16 个 id>
16/16 PASS
```

- 全库标题重复：只有基线 1 处「丹房起火」，本卡 16 个标题无重复；id 唯一。
- 去 AI 味扫词（`仿佛/似乎/这一刻/命运/齿轮/救赎/绽放/璀璨/某种意义/说不出/莫名`）命中 0。

## 5. 复跑命令

```bash
# 标准门禁
node --check src/data_events_ext12.js
node scripts/validate-content.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node scripts/sim-events.mjs 40
node scripts/audit-gated-cards.mjs
# 自然命中（探针脚本见文末附录，保存为 /tmp/probe.mjs）
node /tmp/probe.mjs 200 a2e12
node /tmp/probe.mjs 40 a2e12
```

## 6. 残留 / 限制

- 本卡只交数据与模拟命中；**实机 3 张事件卡截图未出**（本执行单元未启动浏览器/构建），需 lead 或在有素材的完整工作区补走查截图。
- `sim-events.mjs 40` 是原样逐年抛卡脚本（不选选项），只作不崩门禁；自然命中率以同报告第 3 节（`sim-pace` 同口径探针）为准。
- 探针脚本未入库（遵守只新增事件卡数据文件）；附录可直接复跑。
- 远端同名旧 W4 分支已被本次 W5 提交 `--force-with-lease` 覆盖；若 lead 需要保留旧 W4 历史，可从 `origin` reflog/旧 bundle 取回。

## 7. 远端证据

```text
$ git ls-remote https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/deliver/E-14
ce45f9546169a65f13eafba811a2075aa85bcf2b	refs/heads/deliver/E-14

$ git rev-parse HEAD   # 本次采集时（内容提交；其后仅追加本报告 docs 提交）
ce45f9546169a65f13eafba811a2075aa85bcf2b
```

---

## 附录：自然命中探针（保存为 /tmp/probe.mjs）

```js
import * as life from '/workspace/src/life.js';
import { rollSpirit } from '/workspace/src/spirit.js';
const RUNS=Number(process.argv[2]||200), PREFIX=process.argv[3]||'a2e';
const BASE=20261216>>>0, SCENES=['map','gate','plaza','library','alchemy','sword','realm','forest','tribulation'], REALM_AT=[[30,1],[45,2],[54,3]];
Date.now=()=>1700000000000;
const costOf=o=>{const m=/[−-]\s*(\d+)\s*年/.exec(o.t||'');return m?Number(m[1]):0;};
const yearsCostOf=o=>{const t=o.t||'';if(/[−-]?\s*\d+\s*年/.test(t))return 1;for(let i=0;i<t.length;i++){if(t[i]!=='年')continue;let j=i-1,h=false;while(j>=0&&/[一二两三四五六七八九十百]/.test(t[j])){h=true;j--;}if(!h)continue;const p=j>=0?t[j]:'',n=t[i+1]||'';if('几明今当每这那上下前后半'.includes(p)||n==='的')continue;return 1;}return 0;};
const hiddenSpendOf=o=>/\bspend\s*\(/.test(String(o.fx||''))?1:0;
function oneLife(run){
  const seed=((BASE+run*2654435761)>>>0)||(run+1); let rs=seed;
  const rnd=()=>{rs=(rs*1664525+1013904223)>>>0;return rs/4294967296;}; const saved=Math.random; Math.random=rnd;
  try{
    const st={merit:0,done:{},spirit:rollSpirit(),sword:null,tribulation:null,life:life.newLife()};
    const l=life.ensure(st); l.seed=seed; try{life.initWorld(st);}catch{}
    l.origin='mountain'; l.originAt=16; l.way='sword'; l.wayAt=18; if(l.bag) l.bag.sword=l.bag.sword||'duanshui';
    const ids=new Set();
    const take=(card,tag)=>{ ids.add(card.id);
      let opts=(card.opts||[]).filter(o=>{if(!o.cond)return true;try{return !!o.cond(st);}catch{return false;}});
      if(opts.length){ if(tag==='side') opts.sort((a,b)=>(yearsCostOf(a)+hiddenSpendOf(a))-(yearsCostOf(b)+hiddenSpendOf(b))||costOf(a)-costOf(b)); else opts.sort((a,b)=>costOf(a)-costOf(b));
        try{life.applyOption(st,opts[0],card);}catch{} }
    };
    let step=0,guard=0;
    while(!life.isDead(st)&&guard++<500){
      for(const [y,v] of REALM_AT) if(l.year>=y) l.realm=Math.max(l.realm,v);
      let scene = step%3!==2 ? 'map' : SCENES[(Math.floor(step/3)%(SCENES.length-1))+1];
      const card=life.drawEvent(st,scene); if(card) take(card,'main');
      const side=life.drawSideEvent(st,scene); if(side) take(side,'side');
      if(!life.isDead(st)) life.spend(st,1,true);
      if(!life.isDead(st)) life.gainMerit(st,1);
      step++;
    }
    return {ids:[...ids]};
  } finally { Math.random=saved; }
}
const counts=new Map(), perLife=[]; let livesWithAny=0;
const events=life.EVENTS.filter(e=>e.id.startsWith(PREFIX));
for(let i=0;i<RUNS;i++){ const {ids}=oneLife(i); let n=0;
  for(const id of ids) if(id.startsWith(PREFIX)){ counts.set(id,(counts.get(id)||0)+1); n++; }
  perLife.push(n); if(n>0) livesWithAny++;
}
const all=events.map(e=>e.id);
const arr=all.map(id=>({id,n:counts.get(id)||0,pct:(counts.get(id)||0)/RUNS*100})).sort((a,b)=>b.n-a.n);
const median=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)];};
console.log(`RUNS=${RUNS} PREFIX=${PREFIX} totalCards=${all.length}`);
console.log(`livesWithAny=${livesWithAny}/${RUNS} (${(livesWithAny/RUNS*100).toFixed(1)}%) perLife median=${median(perLife)} max=${Math.max(...perLife)}`);
console.log('top:',arr.slice(0,10).map(x=>`${x.id}:${x.n}/${RUNS}(${x.pct.toFixed(0)}%)`).join(' '));
console.log('bottom:',arr.slice(-10).map(x=>`${x.id}:${x.n}(${x.pct.toFixed(0)}%)`).join(' '));
const t=p=>arr.filter(x=>x.n/RUNS>=p).length;
console.log(`cards >=60%: ${t(0.6)}/${all.length}; >=50%: ${t(0.5)}/${all.length}; >=15%: ${t(0.15)}/${all.length}; >=1: ${arr.filter(x=>x.n>0).length}/${all.length}`);
```
