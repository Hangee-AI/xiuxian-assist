#!/usr/bin/env python3
"""W6-12 商店实机图重拍脚本（线上 0.4.0 实机）。

默认目标：https://xiuxian1-a10.pages.dev（v0.4.0）。
用法：
  python3 docs/packaging/store-assets/tools/capture-live-shots.py            # 拍全套 14x2=28 张
  python3 docs/packaging/store-assets/tools/capture-live-shots.py --verify   # 只校验已拍文件
  python3 docs/packaging/store-assets/tools/capture-live-shots.py --only map,event --viewports 1440
说明：
  - 只读线上页面；不改游戏代码、不跑 build/vite/release-check/publish、不部署。
  - 用 src/life.js 生成合法演示存档（写入 lingxu.save.v1），经真实 UI 入口/生产页面 API 截图；
    不使用旧版画面、美术验收页或调试页。
  - 产物写入 docs/packaging/store-assets/screenshots/ 与 capture-manifest.json。
"""
import argparse, hashlib, json, pathlib, re, socket, subprocess, sys, tempfile, time, urllib.request
from datetime import datetime, timezone, timedelta
from struct import unpack

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / 'docs' / 'packaging' / 'store-assets' / 'screenshots'
TOOLS = pathlib.Path(__file__).resolve().parent
MANIFEST = ROOT / 'docs' / 'packaging' / 'store-assets' / 'capture-manifest.json'
DEFAULT_BASE = 'https://xiuxian1-a10.pages.dev'
VERSION = 'v0.4.0'
TZ = timezone(timedelta(hours=8))

TARGETS = [
    dict(id='S01', slug='title',  caption='十六岁上山，一世的账本',     page='标题页（index.html）', url='/index.html', state='none',
         prepare=None, kind='page'),
    dict(id='S02', slug='map',    caption='一年一格，六种行动花同一份寿元', page='舆图 · 六行动（scenes.html?scene=map）', url='/scenes.html?scene=map', state='mid',
         prepare=None, kind='scene'),
    dict(id='S03', slug='event',  caption='每个选择都写进命簿',         page='事件卡 · lg_med_open（scenes.html?scene=alchemy）', url='/scenes.html?scene=alchemy', state='mid',
         prepare="()=>{const c=window.__scene.events().find(x=>x.id==='lg_med_open'); if(!c) throw new Error('missing event lg_med_open'); window.__scene.card(c); return c.id;}", kind='panel'),
    dict(id='S04', slug='ledger', caption='欠恩仇约都记到期年',         page='因果账（scenes.html?panel=ledger）', url='/scenes.html?panel=ledger', state='mid',
         prepare=None, kind='panel'),
    dict(id='S05', slug='echo',   caption='到期的账会自己找上门',       page='到期回响 · 裴七（scenes.html?scene=map → 到期账抽卡）', url='/scenes.html?scene=map', state='echo',
         prepare="()=>{const c=window.__scene.draw('map', true); if(!c || c.id!=='lg_night_due_1') throw new Error('unexpected draw card '+(c&&c.id)); window.__scene.card(c); return {id:c.id,title:c.title};}", kind='panel'),
    dict(id='S06', slug='fate',   caption='命格三选一，一长一短',       page='命格三选一（scenes.html?panel=fate）', url='/scenes.html?panel=fate', state='fatefresh',
         prepare=None, kind='panel'),
    dict(id='S07', slug='duel',   caption='试炼斗法，招式与气血压上',   page='试炼斗法（scenes.html?scene=map → 斗法 UI）', url='/scenes.html?scene=map', state='mid',
         prepare="()=>{window.__scene.cardDuel({opponentId:'sect_mate', title:'试炼 · 斗法', text:'演武场上，同门递来一柄木剑。'}); return true;}", kind='duel'),
    dict(id='S08', slug='craft',  caption='丹道制符，开炉前先看火候',   page='丹房 · 丹道（scenes.html?panel=alchemy）', url='/scenes.html?panel=alchemy', state='mid',
         prepare=None, kind='panel'),
    dict(id='S09', slug='yujian', caption='御剑云游，一张山水三段路',   page='云游 · 御剑（yujian.html）', url='/yujian.html', state='mid',
         prepare=None, kind='webgl'),
    dict(id='S10', slug='backhill', caption='后山五景，入山寻物',       page='后山秘境（shijing.html）', url='/shijing.html', state='mid',
         prepare=None, kind='webgl'),
    dict(id='S11', slug='ending', caption='大限判词，从账本里长出来',   page='结局 CG / 大限（scenes.html?scene=map → 大限）', url='/scenes.html?scene=map', state='ending',
         prepare="()=>{window.__scene.death(); return true;}", kind='ending'),
    dict(id='S12', slug='codex',  caption='跨世图鉴，见过就不再丢',     page='百册 · 跨世图鉴（scenes.html?panel=codex）', url='/scenes.html?panel=codex', state='mid', codex=True,
         prepare=None, kind='panel', scroll_to='.cx-group-title'),
    dict(id='S13', slug='people', caption='人物命簿，谁在山上记着你',   page='人物 · 命簿（scenes.html?panel=bio）', url='/scenes.html?panel=bio', state='mid',
         prepare=None, kind='panel'),
    dict(id='S14', slug='trib',   caption='渡劫三问，问的是你自己',     page='渡劫台 · 第一问（scenes.html?panel=tribulation）', url='/scenes.html?panel=tribulation', state='trib',
         prepare=None, kind='panel'),
]

CLOSE_JS = """()=>{
  let n=0;
  const ac=document.getElementById('act-card');
  if(ac && !ac.hidden){const ok=document.getElementById('ac-ok'); if(ok){ok.click(); n++;}}
  for(const x of document.querySelectorAll('[data-hour-tip-close],#hg-x')){ if(x.offsetParent!==null){x.click(); n++;} }
  const mc=document.getElementById('mind-call');
  if(mc && mc.classList.contains('show')){const b=mc.querySelector('[data-mc=\"later\"]'); if(b){b.click(); n++;}}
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
  // 无头环境里懒加载图可能在挂 onload 前就命中缓存：补派发一次 load，让游戏自己的 onload 淡入生效
  for(const i of imgs){
    if(i.complete && i.naturalWidth>0 && i.getAttribute('onload') && getComputedStyle(i).opacity==='0'){
      try{ i.dispatchEvent(new Event('load')); }catch(e){}
    }
  }
  return imgs.length;
}"""


def png_size(p: pathlib.Path):
    b = p.read_bytes()[:24]
    if b[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return unpack('>II', b[16:24])


def sha256_file(p: pathlib.Path):
    h = hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def expected_files():
    out = []
    for t in TARGETS:
        for vp, w, h in [('1440', 1440, 900), ('390', 390, 844)]:
            out.append((t, vp, w, h, f"p20-{t['id'].lower()}-{t['slug']}-{VERSION}-{w}x{h}.png"))
    return out


def verify():
    ok = 0; bad = 0
    for t, vp, w, h, name in expected_files():
        f = OUT / name
        if not f.exists():
            print('MISSING', name); bad += 1; continue
        sz = png_size(f)
        if sz != (w, h):
            print('BADSIZE', name, sz, 'want', (w, h)); bad += 1; continue
        if f.stat().st_size > 8 * 1024 * 1024:
            print('TOOBIG', name, f.stat().st_size); bad += 1; continue
        ok += 1
    print(f'W6-12 screenshots verify: {ok}/{len(expected_files())} OK, {bad} bad -> {OUT}')
    return 0 if bad == 0 else 1


def fetch_text(url, timeout=30):
    req = urllib.request.Request(url, headers={'User-Agent': 'lingxu-w6-12/1.0'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def live_fingerprint(base):
    fp = {'base': base, 'checked_at': datetime.now(TZ).isoformat(timespec='seconds')}
    try:
        html = fetch_text(base + '/')
        txt = html.decode('utf-8', 'ignore')
        m = re.search(r'(index-[A-Za-z0-9_-]+\.js)', txt)
        c = re.search(r'(index-[A-Za-z0-9_-]+\.css)', txt)
        fp['entry_js'] = m.group(1) if m else None
        fp['entry_css'] = c.group(1) if c else None
        js_txt = fetch_text(base + '/assets/' + m.group(1)).decode('utf-8', 'ignore') if m else ''
        fp['entry_js_has_0.4.0'] = ('0.4.0' in js_txt)
        fp['title_version_v0.4.0'] = fp['entry_js_has_0.4.0']
        sc = fetch_text(base + '/scenes.js')
        fp['scenes_js_sha1'] = hashlib.sha1(sc).hexdigest()
        fp['scenes_js_bytes'] = len(sc)
    except Exception as e:
        fp['error'] = repr(e)[:200]
    return fp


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


def capture(base, only=None, viewports=None):
    from playwright.sync_api import sync_playwright
    OUT.mkdir(parents=True, exist_ok=True)
    tmp = pathlib.Path(tempfile.mkdtemp(prefix='w612-states-'))
    subprocess.check_call(['node', str(TOOLS / 'make-states.mjs'), str(tmp)], cwd=str(ROOT))
    def load_state(n): return json.loads((tmp / f'{n}.json').read_text(encoding='utf-8'))
    codex = json.loads((tmp / 'codex.json').read_text(encoding='utf-8'))
    def store_for(t):
        if t['state'] == 'none':
            return {'lingxu.opened': '1', 'lingxu.rail.closed': '1', 'lingxu.legal.health.v1': '1', 'lingxu.hint.yujian.v1': '1'}
        st = {'lingxu.save.v1': load_state(t['state'])['save'], 'lingxu.opened': '1', 'lingxu.rail.closed': '1', 'lingxu.hint.yujian.v1': '1'}
        if t.get('codex'):
            st['lingxu.codex.v1'] = codex
        return st
    fp = live_fingerprint(base)
    print('live fingerprint:', json.dumps(fp, ensure_ascii=False))
    entries = []
    if MANIFEST.exists():
        try:
            old = json.loads(MANIFEST.read_text(encoding='utf-8'))
            entries = old.get('screenshots', [])
        except Exception:
            entries = []
    by_key = {(e.get('id'), e.get('viewport')): e for e in entries}

    vp_list = [('1440', 1440, 900), ('390', 390, 844)]
    if viewports:
        want = set(viewports.split(','))
        vp_list = [x for x in vp_list if x[0] in want]
    tlist = TARGETS
    if only:
        want = set(only.split(','))
        tlist = [t for t in TARGETS if t['slug'] in want]

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome',
            args=['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--force-color-profile=srgb'])
        for t in tlist:
            for vp, vw, vh in vp_list:
                name = f"p20-{t['id'].lower()}-{t['slug']}-{VERSION}-{vw}x{vh}.png"
                out = OUT / name
                ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1, locale='zh-CN', color_scheme='dark')
                ctx.add_init_script(init_script(store_for(t)))
                pg = ctx.new_page()
                errs = []
                pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
                pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
                t0 = time.time()
                status = 'OK'; warn = []
                try:
                    pg.goto(base + t['url'], wait_until='load', timeout=120000)
                    pg.wait_for_timeout(2600 if t['kind'] != 'webgl' else 4200)
                    close_overlays(pg)
                    if t['prepare']:
                        res = pg.evaluate(t['prepare'])
                        warn.append(f"prepare={json.dumps(res, ensure_ascii=False)[:160]}")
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
                            warn.append('bg-img not ready in 10s')
                        try:
                            pg.wait_for_function("()=>{const pr=document.getElementById('panel-root'); return !pr || pr.classList.contains('open') || document.body.classList.contains('on-map');}", timeout=8000)
                        except Exception:
                            warn.append('panel/map state wait timeout')
                    if t['kind'] == 'webgl':
                        try:
                            pg.wait_for_function("()=>!!document.querySelector('canvas')", timeout=15000)
                        except Exception:
                            warn.append('canvas wait timeout')
                        pg.wait_for_timeout(1200)
                    pg.evaluate(IMG_WAIT_JS)
                    pg.wait_for_timeout(700)
                    close_overlays(pg)
                    if t.get('scroll_to'):
                        pg.evaluate("(sel)=>{const p=document.querySelector('#panel-root .panel'); const el=document.querySelector('#panel-root '+sel); if(p&&el){p.scrollTop += el.getBoundingClientRect().top - p.getBoundingClientRect().top - 12;}}", t['scroll_to'])
                    else:
                        pg.evaluate("()=>{const p=document.querySelector('#panel-root .panel'); if(p) p.scrollTop=0;}")
                    pg.wait_for_timeout(120)
                    pg.mouse.move(1, 1)
                    pg.wait_for_timeout(250)
                    # 无头环境动画时钟会停在第 0 帧；显式快进有限动画/过渡（不改内容），再截图
                    pg.evaluate("()=>{for(const a of document.getAnimations()){try{a.finish();}catch(e){}}}")
                    pg.wait_for_timeout(120)
                    pg.screenshot(path=str(out), animations='disabled')
                    sz = png_size(out)
                    if sz != (vw, vh):
                        raise RuntimeError(f'bad size {sz} want {(vw, vh)}')
                    scroll = pg.evaluate("()=>[document.documentElement.scrollWidth, innerWidth]")
                    if scroll[0] > scroll[1]:
                        warn.append(f'horizontal overflow: {scroll}')
                    size_bytes = out.stat().st_size
                    entry = {
                        'id': t['id'], 'slug': t['slug'], 'caption': t['caption'], 'viewport': vp,
                        'width': vw, 'height': vh, 'file': name, 'path': f'docs/packaging/store-assets/screenshots/{name}',
                        'bytes': size_bytes, 'sha256': sha256_file(out),
                        'version': VERSION, 'source_url': base + t['url'], 'page': t['page'],
                        'state': t['state'], 'repro_path': f"{base}{t['url']} → 写入演示存档 {t['state']} → 关闭目标/首小时提示" + (" → 执行复拍脚本 prepare" if t['prepare'] else '') + " → 截图",
                        'console_errors': len(errs), 'warnings': warn,
                        'captured_at': datetime.now(TZ).isoformat(timespec='seconds'),
                        'live_fingerprint': {k: fp.get(k) for k in ('base', 'entry_js', 'entry_css', 'scenes_js_sha1', 'entry_js_has_0.4.0', 'title_version_v0.4.0')},
                    }
                    by_key[(t['id'], vp)] = entry
                    print(f"{t['id']} {vp} OK {name} {vw}x{vh} {size_bytes//1024}KB errs={len(errs)} warn={warn}")
                except Exception as e:
                    status = 'FAIL'
                    print(f"{t['id']} {vp} FAIL {name}: {repr(e)[:220]}")
                finally:
                    ctx.close()
        browser.close()
    ordered = []
    for t in TARGETS:
        for vp, _, _ in [('1440', 1440, 900), ('390', 390, 844)]:
            if (t['id'], vp) in by_key:
                ordered.append(by_key[(t['id'], vp)])
    MANIFEST.write_text(json.dumps({
        'task': 'W6-12', 'version': VERSION, 'base': base, 'generated_at': datetime.now(TZ).isoformat(timespec='seconds'),
        'live_fingerprint': fp, 'total': len(ordered), 'screenshots': ordered,
    }, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('manifest ->', MANIFEST)
    return verify()


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default=DEFAULT_BASE)
    ap.add_argument('--verify', action='store_true')
    ap.add_argument('--only', default=None)
    ap.add_argument('--viewports', default=None)
    a = ap.parse_args()
    if a.verify:
        sys.exit(verify())
    sys.exit(capture(a.base, a.only, a.viewports))
