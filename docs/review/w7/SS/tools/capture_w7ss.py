#!/usr/bin/env python3
"""W7-SS 商店图重拍脚本（本地 1.0.0-rc.1 构建 dist，1920×1080 / 390×844）。

用法：
  python3 docs/review/w7/SS/tools/capture_w7ss.py                 # 重拍 12 个画面 + 补拍 4 个 W7 新增画面
  python3 docs/review/w7/SS/tools/capture_w7ss.py --only map,fateflip
  python3 docs/review/w7/SS/tools/capture_w7ss.py --viewports 390
  python3 docs/review/w7/SS/tools/capture_w7ss.py --verify

说明：
  - 只读本地 dist（npm run build:all 产物，package.json = 1.0.0-rc.1）；不改 src / 路由 / 存档 key。
  - 演示存档由 docs/packaging/store-assets/tools/make-states.mjs 生成；新增画面使用生产页面 API
    （window.__scene.open / state / death）与真实点击流程，不合成界面、不烧字、不加数字标注。
  - 输出：docs/packaging/store-assets/screenshots/*.png、capture-manifest.json、docs/review/w7/SS/。
"""
import argparse, functools, hashlib, http.server, json, pathlib, re, socketserver, subprocess, sys, tempfile, threading, time
from datetime import datetime, timezone, timedelta
from struct import unpack

ROOT = pathlib.Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs' / 'packaging' / 'store-assets' / 'screenshots'
MANIFEST = ROOT / 'docs' / 'packaging' / 'store-assets' / 'capture-manifest.json'
EVID = ROOT / 'docs' / 'review' / 'w7' / 'SS'
TOOLS = ROOT / 'docs' / 'packaging' / 'store-assets' / 'tools'
TZ = timezone(timedelta(hours=8))
VERSION = 'v1.0.0-rc.1'
LEGACY_VERSION = 'v0.4.0'
PORT = 8765
BASE = f'http://127.0.0.1:{PORT}'
CHROME = '/usr/bin/google-chrome'
if not pathlib.Path(CHROME).exists():
    CHROME = '/usr/local/bin/google-chrome'

# 必须重拍：画面含 W7 后的 HUD 头像 / 图标 / 立绘 / 版式 / 后山光照 / 终章页
# 补拍：A4 命格翻牌 / D4 年度行动卡 / D5 破境演出 / E2 结局终章页
# 保留：S01（W7-V1 已重拍）、S09（云游页无 W7 改动）
TARGETS = [
    dict(id='S02', slug='map', caption='一年一格，六种行动花同一份寿元',
         page='舆图 · 六行动（scenes.html?scene=map）', url='/scenes.html?scene=map',
         state='mid', kind='scene', prepare=None, mode='reshoot'),
    dict(id='S03', slug='event', caption='每个选择都写进命簿',
         page='事件卡 · lg_med_open（scenes.html?scene=alchemy）', url='/scenes.html?scene=alchemy',
         state='mid', kind='panel',
         prepare="()=>{const c=window.__scene.events().find(x=>x.id==='lg_med_open'); if(!c) throw new Error('missing event lg_med_open'); window.__scene.card(c); return c.id;}",
         mode='reshoot'),
    dict(id='S04', slug='ledger', caption='欠恩仇约都记到期年',
         page='因果账（scenes.html?panel=ledger）', url='/scenes.html?panel=ledger',
         state='mid', kind='panel', prepare=None, mode='reshoot'),
    dict(id='S05', slug='echo', caption='到期的账会自己找上门',
         page='到期回响 · 裴七（scenes.html?scene=map → 到期账抽卡）', url='/scenes.html?scene=map',
         state='echo', kind='panel',
         prepare="()=>{const l=window.__scene.state().life; l.seen=l.seen||{}; l.seenYear=l.seenYear||{}; l.seenCount=l.seenCount||{}; for(const e of window.__scene.events()){ if(!String(e.id).startsWith('lg_')){ l.seen[e.id]=1; l.seenYear[e.id]=l.year; l.seenCount[e.id]=2; } } const c=window.__scene.draw('map', true); if(!c || c.id!=='lg_night_due_1') throw new Error('unexpected draw card '+(c&&c.id)); window.__scene.card(c); return {id:c.id,title:c.title};}",
         mode='reshoot'),
    dict(id='S06', slug='fate', caption='命格三选一，一长一短',
         page='命格三选一（scenes.html?panel=fate）', url='/scenes.html?panel=fate',
         state='fatefresh', kind='panel', prepare=None, mode='reshoot'),
    dict(id='S07', slug='duel', caption='试炼斗法，招式与气血压上',
         page='试炼斗法（scenes.html?scene=map → 斗法 UI）', url='/scenes.html?scene=map',
         state='mid', kind='duel',
         prepare="()=>{window.__scene.cardDuel({opponentId:'sect_mate', title:'试炼 · 斗法', text:'演武场上，同门递来一柄木剑。'}); return true;}",
         mode='reshoot'),
    dict(id='S08', slug='craft', caption='丹道制符，开炉前先看火候',
         page='丹房 · 丹道（scenes.html?panel=alchemy）', url='/scenes.html?panel=alchemy',
         state='mid', kind='panel', prepare=None, mode='reshoot'),
    dict(id='S10', slug='backhill', caption='后山五景，入山寻物',
         page='后山秘境（shijing.html）', url='/shijing.html',
         state='mid', kind='webgl', prepare=None, mode='reshoot'),
    dict(id='S11', slug='ending', caption='大限判词，从账本里长出来',
         page='结局 CG / 大限（scenes.html?scene=map → 大限）', url='/scenes.html?scene=map',
         state='ending', kind='ending',
         prepare="()=>{window.__scene.death(); return true;}", mode='reshoot'),
    dict(id='S12', slug='codex', caption='跨世图鉴，见过就不再丢',
         page='百册 · 跨世图鉴（scenes.html?panel=codex）', url='/scenes.html?panel=codex',
         state='mid', kind='panel', codex=True, prepare=None, scroll_to='.cx-group-title', mode='reshoot'),
    dict(id='S13', slug='people', caption='人物命簿，谁在山上记着你',
         page='人物 · 命簿（scenes.html?panel=bio）', url='/scenes.html?panel=bio',
         state='mid', kind='panel', prepare=None, mode='reshoot'),
    dict(id='S14', slug='trib', caption='渡劫三问，问的是你自己',
         page='渡劫台 · 第一问（scenes.html?panel=tribulation）', url='/scenes.html?panel=tribulation',
         state='trib', kind='panel', prepare=None, mode='reshoot'),
    dict(id='S15', slug='fateflip', caption='命格翻牌，三张各一长一短',
         page='命格翻牌（A4，index.html → 首卡 → 命格）', url='/index.html',
         state='firstrun', kind='fateflip', prepare=None, mode='new'),
    dict(id='S16', slug='annualcards', caption='年度行动卡，先看失去什么',
         page='年度行动卡（D4，scenes.html?scene=map → 底栏行动卡）', url='/scenes.html?scene=map',
         state='mid', kind='annualcards', prepare=None, mode='new'),
    dict(id='S17', slug='breakcine', caption='破境一屏三选一，云开见山',
         page='破境演出（D5，scenes.html?scene=map → 破境）', url='/scenes.html?scene=map',
         state='mid', kind='breakcine', prepare=None, mode='new'),
    dict(id='S18', slug='endingchapter', caption='终章页：这一世留下了什么',
         page='结局终章页（E2，scenes.html?scene=map → 大限）', url='/scenes.html?scene=map',
         state='ending', kind='endingchapter', prepare=None, mode='new'),
]

CLOSE_JS = """()=>{
  let n=0;
  const ac=document.getElementById('act-card');
  if(ac && !ac.hidden){const ok=document.getElementById('ac-ok'); if(ok){ok.click(); n++;}}
  for(const x of document.querySelectorAll('[data-hour-tip-close],#hg-x')){ if(x.offsetParent!==null){x.click(); n++;} }
  const mc=document.getElementById('mind-call');
  if(mc && mc.classList.contains('show')){const b=mc.querySelector('[data-mc="later"]'); if(b){b.click(); n++;}}
  return n;
}"""

IMG_WAIT_JS = """async ()=>{
  const imgs=[...document.querySelectorAll('img')];
  for(const i of imgs){ if(i.loading==='lazy') i.loading='eager'; }
  await Promise.all(imgs.map(i=> i.complete ? Promise.resolve() : new Promise(r=>{
    i.addEventListener('load', r, {once:true}); i.addEventListener('error', r, {once:true});
    setTimeout(r, 4000);
  })));
  await Promise.all(imgs.map(i=> i.decode ? i.decode().catch(()=>{}) : Promise.resolve()));
  for(const i of imgs){
    if(i.complete && i.naturalWidth>0 && i.getAttribute('onload') && getComputedStyle(i).opacity==='0'){
      try{ i.dispatchEvent(new Event('load')); }catch(e){}
    }
  }
  return imgs.length;
}"""

E2_SETUP = r"""
(key) => {
  const sc = window.__scene;
  const st = sc.state();
  const l = st.life;
  l.year = 84; l.span = 84; l.realm = 0; l.way = 'sword'; l.wayAt = 18; l.karma = 1;
  l.wu = 14; st.merit = 36;
  l.chronicle = [
    { year: 20, kind: 'deed', text: '你在山门口跪了一年，换了一个名字。' },
    { year: 33, kind: 'bond', text: '沈三把半块冷饼掰给你，说山上人多，别饿着。' },
    { year: 52, kind: 'deed', text: '你说：我上去。' },
    { year: 69, kind: 'omen', text: '你在井口站了很久，风从下面吹上来。' }
  ];
  l.choices = [
    { y: 20, id: 's02_broom', title: '扫地', t: '把那段路扫完' },
    { y: 52, id: 's13_truth', title: '山底下有东西', t: '我上去', key: 1 }
  ];
  l.mind = [];
  l.mindDone = { m_01: 1, m_02: 1, m_03: 1 };
  l.ledger = [];
  l.ledgerDone = { lg_a: 1, lg_b: 1, lg_c: 1, lg_d: 1 };
  l.ledgerLost = {};
  l.keepsakes = {
    zy_sword: { name: '周砚的剑', year: 60, from: '周砚' },
    hc_rub: { name: '无名经拓片', year: 43, from: '石室前辈' }
  };
  l.heartDemonQ = { done: { death: { qid: 'x', year: 0 }, leave: { qid: 'x', year: 0 }, break: { qid: 'x', year: 0 } }, skipped: {}, history: [] };
  l.heartDemon = 0;
  l.flags = { tribStarted: 1 };
  l.story = { seen: { s13_truth: 1 }, flags: { resolve: 'up' } };
  st.tribulation = { ok: true, rate: 0.75 };
  l.craft = l.craft || { paths: {} };
  l.craft.paths = l.craft.paths || {};
  if (key === 'stele') {
    l.story.flags = { resolve: 'up' };
  }
  try { sc.close(); } catch (e) {}
  l.story.flags = { ...l.story.flags, kneel: 1 };
  l.flags.endingRecorded = 0;
  sc.death();
  return true;
}
"""


def sha256_file(p: pathlib.Path):
    h = hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def png_size(p: pathlib.Path):
    b = p.read_bytes()[:24]
    if b[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return unpack('>II', b[16:24])


def init_script(store):
    return '(()=>{' + ''.join(
        f'localStorage.setItem({json.dumps(k)},{json.dumps(v if isinstance(v, str) else json.dumps(v, ensure_ascii=False))});'
        for k, v in store.items()) + '})()'


def close_overlays(pg):
    for _ in range(10):
        n = pg.evaluate(CLOSE_JS)
        if not n:
            break
        pg.wait_for_timeout(320)
    pg.wait_for_timeout(200)
    try:
        pg.wait_for_function("()=>{const t=document.getElementById('toast'); return !t || !t.classList.contains('show');}", timeout=4500)
    except Exception:
        pass


def settle_boot(pg):
    """等 B5 加载页退场（#lx-boot 隐藏/移除）。"""
    try:
        pg.wait_for_function("()=>{const b=document.getElementById('lx-boot'); return !b || b.hidden || b.classList.contains('done') || getComputedStyle(b).opacity==='0' || getComputedStyle(b).display==='none';}", timeout=9000)
    except Exception:
        pass
    pg.wait_for_timeout(400)


def finish_anim(pg):
    pg.mouse.move(1, 1)
    pg.wait_for_timeout(250)
    pg.evaluate("()=>{for(const a of document.getAnimations()){try{a.finish();}catch(e){}}}")
    pg.wait_for_timeout(120)


def store_for(t, tmp):
    if t['state'] == 'none':
        return {'lingxu.opened': '1', 'lingxu.rail.closed': '1', 'lingxu.legal.health.v1': '1', 'lingxu.hint.yujian.v1': '1'}
    if t['state'] == 'firstrun':
        return {'lingxu.opened': '1', 'lingxu.rail.closed': '1', 'lingxu.legal.health.v1': '1', 'lingxu.hint.yujian.v1': '1'}
    st = {'lingxu.save.v1': json.loads((tmp / f"{t['state']}.json").read_text(encoding='utf-8'))['save'],
          'lingxu.opened': '1', 'lingxu.rail.closed': '1', 'lingxu.hint.yujian.v1': '1'}
    if t.get('codex'):
        st['lingxu.codex.v1'] = json.loads((tmp / 'codex.json').read_text(encoding='utf-8'))
    return st


def capture_standard(pg, t, vw, vh):
    pg.goto(BASE + t['url'], wait_until='load', timeout=120000)
    pg.wait_for_timeout(2600 if t['kind'] != 'webgl' else 4200)
    settle_boot(pg)
    close_overlays(pg)
    if t['prepare']:
        pg.evaluate(t['prepare'])
        pg.wait_for_timeout(900)
        close_overlays(pg)
    if t['kind'] == 'ending':
        for _ in range(6):
            if not pg.evaluate("()=>!!document.getElementById('hq-skip')"):
                break
            pg.evaluate("()=>document.getElementById('hq-skip').click()")
            pg.wait_for_timeout(500)
        pg.wait_for_timeout(900)
        close_overlays(pg)
        pg.evaluate("()=>{document.querySelectorAll('img').forEach(i=>{i.loading='eager';});}")
        pg.wait_for_timeout(500)
    if t['kind'] in ('scene', 'panel'):
        try:
            pg.wait_for_function("()=>{const b=document.getElementById('bg-img'); return !b || (b.classList.contains('ready') && b.naturalWidth>0);}", timeout=10000)
        except Exception:
            pass
        try:
            pg.wait_for_function("()=>{const pr=document.getElementById('panel-root'); return !pr || pr.classList.contains('open') || document.body.classList.contains('on-map');}", timeout=8000)
        except Exception:
            pass
    if t['kind'] == 'webgl':
        try:
            pg.wait_for_function("()=>!!document.querySelector('canvas')", timeout=30000)
        except Exception:
            pass
        try:
            pg.wait_for_function("()=>window.__shijing && window.__shijing.state && window.__shijing.state().ready", timeout=60000)
        except Exception:
            pass
        pg.wait_for_timeout(3200)
    pg.evaluate(IMG_WAIT_JS)
    pg.wait_for_timeout(700)
    close_overlays(pg)
    if t.get('scroll_to'):
        pg.evaluate("(sel)=>{const p=document.querySelector('#panel-root .panel'); const el=document.querySelector('#panel-root '+sel); if(p&&el){p.scrollTop += el.getBoundingClientRect().top - p.getBoundingClientRect().top - 12;}}", t['scroll_to'])
    else:
        pg.evaluate("()=>{const p=document.querySelector('#panel-root .panel'); if(p) p.scrollTop=0;}")
    pg.wait_for_timeout(120)
    finish_anim(pg)


def capture_fateflip(pg, t, vw, vh):
    pg.goto(BASE + '/index.html', wait_until='load', timeout=120000)
    pg.wait_for_timeout(1600)
    close_overlays(pg)
    pg.wait_for_selector('#menu-new', timeout=20000)
    pg.click('#menu-new')
    pg.wait_for_url('**/scenes.html?first=1', timeout=15000)
    pg.wait_for_timeout(800)
    try:
        pg.wait_for_selector('#lx-prologue', timeout=8000)
        pg.click('#lx-pg-skip', timeout=5000)
    except Exception:
        try:
            pg.evaluate("()=>window.__prologue && window.__prologue.skip && window.__prologue.skip()")
        except Exception:
            pass
    pg.wait_for_selector('#first-run:not([hidden])', timeout=15000)
    pg.wait_for_timeout(500)
    pg.click('[data-fr-gender]')
    pg.fill('#fr-name', '青岚')
    pg.wait_for_timeout(300)
    pg.click('#first-run-go')
    pg.wait_for_selector('#panel-root .ev-panel', timeout=8000)
    pg.wait_for_timeout(900)
    pg.click('#panel-root [data-ev]')
    pg.wait_for_selector('#panel-root .lx-card-done', timeout=8000)
    pg.wait_for_timeout(500)
    pg.click('#ev-next')
    pg.wait_for_selector('#fate-pick:not([hidden])', timeout=8000)
    pg.wait_for_timeout(2800)  # 发牌/翻面/朱砂落定
    pg.wait_for_function("()=>{const e=document.getElementById('fate-pick'); return e && e.dataset.flip==='settled';}", timeout=5000)
    pg.wait_for_timeout(250)
    finish_anim(pg)


def capture_annualcards(pg, t, vw, vh):
    pg.goto(BASE + '/scenes.html?scene=map', wait_until='load', timeout=120000)
    pg.wait_for_timeout(2600)
    settle_boot(pg)
    close_overlays(pg)
    try:
        pg.wait_for_function("()=>{const b=document.getElementById('bg-img'); return !b || (b.classList.contains('ready') && b.naturalWidth>0);}", timeout=10000)
    except Exception:
        pass
    pg.evaluate(IMG_WAIT_JS)
    pg.wait_for_timeout(500)
    close_overlays(pg)
    pg.click('#dock-cards')
    pg.wait_for_selector('#panel-root.open .d4-panel[data-d4-mode="hand"]', timeout=4000)
    pg.wait_for_selector('#panel-root.open .d4-card', timeout=4000)
    pg.wait_for_timeout(700)
    finish_anim(pg)


def capture_breakcine(pg, t, vw, vh):
    pg.goto(BASE + '/scenes.html?scene=map', wait_until='load', timeout=120000)
    pg.wait_for_timeout(2600)
    settle_boot(pg)
    close_overlays(pg)
    pg.wait_for_function("()=>!!window.__scene", timeout=15000)
    pg.evaluate("""() => {
      for (const id of ['fate-pick', 'first-run', 'first-run-next', 'act-card', 'opening']) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('on'); el.hidden = true; el.style.display = 'none'; }
      }
      document.body.classList.remove('first-run', 'opening');
      const st = window.__scene.state();
      const l = st.life;
      l.realm = 0; l.year = 30; l.span = 80; st.merit = 3000;
      l.dsl = Object.assign({}, l.dsl || {}, { done: 1 });
      st.tribulation = { ok: true, tries: 1 };
      l.heartDemon = 0;
      l.heartDemonQ = { done: { break: { qid: 'x', optionId: 'a', year: 30 } }, skipped: {}, history: [] };
      l.items = {};
      l.bag = Object.assign({}, l.bag || {}, { pill: 1, pillGrade: '中品' });
      l.flags = l.flags || {};
      const orig = Math.random;
      Math.random = () => 0.01;
      window.__bcOrigRandom = orig;
    }""")
    pg.evaluate("window.__scene.open('breakthrough')")
    pg.wait_for_timeout(450)
    pg.click('[data-break-mode="steady"]')
    pg.wait_for_selector('#break-cine.on', timeout=4000)
    pg.wait_for_timeout(2850)
    # 破境演出在 4s 自动关闭；此处不额外快进/挪鼠标，直接截当前帧


def capture_endingchapter(pg, t, vw, vh):
    pg.goto(BASE + '/scenes.html?scene=map', wait_until='load', timeout=120000)
    pg.wait_for_timeout(2600)
    settle_boot(pg)
    close_overlays(pg)
    pg.wait_for_function("()=>!!window.__scene && !!window.__scene.death", timeout=15000)
    pg.evaluate(E2_SETUP, 'stele')
    pg.wait_for_timeout(800)
    pg.evaluate("""() => {
      const t = document.getElementById('toast'); if (t) { t.textContent=''; t.classList.remove('show'); }
      for (const sel of ['#act-card', '#life-goal', '#hour-guide']) {
        const el = document.querySelector(sel);
        if (el) { el.hidden = true; el.style.display = 'none'; }
      }
      document.querySelectorAll('.achv-toast,.ach-toast').forEach((e) => e.remove());
      const c = document.querySelector('.end-chapter');
      if (c) c.scrollIntoView({ block: 'start' });
    }""")
    pg.wait_for_timeout(400)
    pg.evaluate(IMG_WAIT_JS)
    pg.wait_for_timeout(300)
    finish_anim(pg)


CAPTURE_FN = {
    'fateflip': capture_fateflip,
    'annualcards': capture_annualcards,
    'breakcine': capture_breakcine,
    'endingchapter': capture_endingchapter,
}


def verify():
    ok = bad = 0
    manifest = json.loads(MANIFEST.read_text(encoding='utf-8'))
    for e in manifest.get('screenshots', []):
        f = OUT / e['file']
        if not f.exists():
            print('MISSING', e['file']); bad += 1; continue
        sz = png_size(f)
        if sz != (e['width'], e['height']):
            print('BADSIZE', e['file'], sz); bad += 1; continue
        if sha256_file(f) != e['sha256']:
            print('BADSHA', e['file']); bad += 1; continue
        ok += 1
    print(f'W7-SS screenshots verify: {ok}/{len(manifest.get("screenshots", []))} OK, {bad} bad')
    return 0 if bad == 0 else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default=None)
    ap.add_argument('--viewports', default=None)
    ap.add_argument('--verify', action='store_true')
    a = ap.parse_args()
    if a.verify:
        sys.exit(verify())

    from playwright.sync_api import sync_playwright
    OUT.mkdir(parents=True, exist_ok=True)
    (EVID / 'screenshots').mkdir(parents=True, exist_ok=True)
    tmp = pathlib.Path(tempfile.mkdtemp(prefix='w7ss-states-'))
    subprocess.check_call(['node', str(TOOLS / 'make-states.mjs'), str(tmp)], cwd=str(ROOT))

    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    class ReuseServer(socketserver.TCPServer):
        allow_reuse_address = True
    httpd = ReuseServer(('127.0.0.1', PORT), functools.partial(QuietHandler, directory=str(DIST)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()

    old = json.loads(MANIFEST.read_text(encoding='utf-8'))
    entries = old.get('screenshots', [])
    by_key = {(e.get('id'), e.get('viewport')): e for e in entries}

    vp_list = [('1920', 1920, 1080), ('390', 390, 844)]
    if a.viewports:
        want = set(a.viewports.split(','))
        vp_list = [x for x in vp_list if x[0] in want]
    tlist = TARGETS
    if a.only:
        want = set(a.only.split(','))
        tlist = [t for t in TARGETS if t['slug'] in want or t['id'] in want]

    # 构建指纹
    entry_js = None
    for p in (DIST / 'assets').glob('index-*.js'):
        entry_js = p.name
    entry_css = None
    for p in (DIST / 'assets').glob('index-*.css'):
        entry_css = p.name
    scenes_js = DIST / 'scenes.js'
    build_fp = {
        'base': f'{BASE} (local dist built from deliver/W7-SS @ integration 1933538)',
        'package_version': json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))['version'],
        'entry_js': entry_js, 'entry_css': entry_css,
        'scenes_js_sha1': hashlib.sha1(scenes_js.read_bytes()).hexdigest() if scenes_js.exists() else None,
        'scenes_js_bytes': scenes_js.stat().st_size if scenes_js.exists() else None,
        'title_version': VERSION,
    }

    results = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path=CHROME,
                args=['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle',
                      '--use-angle=swiftshader', '--force-color-profile=srgb'])
            for t in tlist:
                for vp, vw, vh in vp_list:
                    name = f"p20-{t['id'].lower()}-{t['slug']}-{VERSION}-{vw}x{vh}.png"
                    out = OUT / name
                    ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1,
                                              locale='zh-CN', color_scheme='dark')
                    ctx.add_init_script(init_script(store_for(t, tmp)))
                    pg = ctx.new_page()
                    pg.set_default_timeout(120000)
                    errs = []
                    pg.on('console', lambda m: errs.append(m.text[:240]) if m.type == 'error' else None)
                    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:240]))
                    warn = []
                    status = 'OK'
                    try:
                        fn = CAPTURE_FN.get(t['kind'], capture_standard)
                        fn(pg, t, vw, vh)
                        pg.screenshot(path=str(out), animations='disabled', timeout=180000)
                        sz = png_size(out)
                        if sz != (vw, vh):
                            raise RuntimeError(f'bad size {sz} want {(vw, vh)}')
                        scroll = pg.evaluate("()=>[document.documentElement.scrollWidth, innerWidth]")
                        overflow = scroll[0] > scroll[1]
                        if overflow:
                            warn.append(f'horizontal overflow: {scroll}')
                        size_bytes = out.stat().st_size
                        entry = {
                            'id': t['id'], 'slug': t['slug'], 'caption': t['caption'], 'viewport': vp,
                            'width': vw, 'height': vh, 'file': name,
                            'path': f'docs/packaging/store-assets/screenshots/{name}',
                            'bytes': size_bytes, 'sha256': sha256_file(out),
                            'version': VERSION, 'source_url': BASE + t['url'], 'page': t['page'],
                            'state': t['state'],
                            'repro_path': f"本地 1.0.0-rc.1 构建 dist{t['url']} → 写入演示存档 {t['state']} → 关闭目标/首小时提示" + (" → 执行复拍脚本 prepare" if t['prepare'] else '') + " → 截图",
                            'console_errors': len(errs), 'errors': errs[:5], 'warnings': warn,
                            'overflow_x': overflow, 'scroll_width': scroll[0], 'inner_width': scroll[1],
                            'mode': t['mode'],
                            'captured_at': datetime.now(TZ).isoformat(timespec='seconds'),
                            'build_fingerprint': build_fp,
                        }
                        by_key[(t['id'], vp)] = entry
                        results.append(entry)
                        print(f"{t['id']} {vp} OK {name} {vw}x{vh} {size_bytes//1024}KB errs={len(errs)} overflow={overflow}")
                    except Exception as e:
                        status = 'FAIL'
                        print(f"{t['id']} {vp} FAIL {name}: {repr(e)[:240]}")
                        results.append({'id': t['id'], 'slug': t['slug'], 'viewport': vp, 'status': 'FAIL', 'error': repr(e)[:300]})
                    finally:
                        ctx.close()
            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    # 重排 manifest：S01..S18 × 1920/390 或 1440/390
    order = ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10',
             'S11', 'S12', 'S13', 'S14', 'S15', 'S16', 'S17', 'S18']
    ordered = []
    for sid in order:
        keys = ('1920', '390') if (sid, '1920') in by_key else ('1440', '390')
        for vp in keys:
            if (sid, vp) in by_key:
                ordered.append(by_key[(sid, vp)])
    manifest = {
        'task': 'W7-SS',
        'version': VERSION,
        'legacy_version': LEGACY_VERSION,
        'base': 'https://xiuxian1-a10.pages.dev',
        'build_base': f'{BASE} (local dist)',
        'generated_at': datetime.now(TZ).isoformat(timespec='seconds'),
        'build_fingerprint': build_fp,
        'version_scope': 'S01 + S02–S08 / S10–S14 + S15–S18 为本地 1.0.0-rc.1 构建实拍（1920×1080 / 390×844）；S09 云游页无 W7 改动，保留 W6-12 线上 v0.4.0（1440×900 / 390×844）。',
        'total': len(ordered),
        'screenshots': ordered,
    }
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (EVID / 'capture-result.json').write_text(json.dumps({
        'generated_at': datetime.now(TZ).isoformat(timespec='seconds'),
        'base': BASE, 'version': VERSION, 'build_fingerprint': build_fp,
        'results': results,
    }, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('manifest ->', MANIFEST, 'total', len(ordered))
    return verify()


if __name__ == '__main__':
    sys.exit(main())
