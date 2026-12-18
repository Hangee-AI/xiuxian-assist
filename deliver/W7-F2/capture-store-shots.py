#!/usr/bin/env python3
"""W7-F2 商店页实机截图（10 张 1920×1080 + 3 张 390×844 竖图）。

基线：lingxu/integration@2d1fa4f；线上目标：https://xiuxian1-a10.pages.dev（1.0-rc）。
只读线上页面；合法演示存档由基线 src/life.js 生成；不跑 build/vite/release-check/publish。
产物：docs/review/w7/F2/screenshots/ 与 deliver/W7-F2/screenshots/，清单 screenshot-manifest.json。
"""
import argparse, hashlib, json, pathlib, re, shutil, subprocess, sys, tempfile, time, urllib.request
from datetime import datetime, timezone, timedelta
from struct import unpack

ROOT = pathlib.Path(__file__).resolve().parents[2]
EVID = ROOT / 'docs' / 'review' / 'w7' / 'F2'
OUT = EVID / 'screenshots'
DELIVER_OUT = ROOT / 'deliver' / 'W7-F2' / 'screenshots'
MANIFEST = EVID / 'screenshot-manifest.json'
TOOLS = ROOT / 'docs' / 'packaging' / 'store-assets' / 'tools'
DEFAULT_BASE = 'https://xiuxian1-a10.pages.dev'
TZ = timezone(timedelta(hours=8))

# 10 张 1920×1080 主图（顺序按 P-27 卖点顺位；S01 标题收尾）
TARGETS = [
    dict(id='S03', slug='event',  caption='选择落账（事件卡 · 炉边那碗药）', page='事件卡（scenes.html?scene=alchemy）', url='/scenes.html?scene=alchemy', state='mid',
         prepare="()=>{const c=window.__scene.events().find(x=>x.id==='lg_med_open'); if(!c) throw new Error('missing event lg_med_open'); window.__scene.card(c); return c.id;}", kind='panel'),
    dict(id='S02', slug='map',    caption='一年一格（舆图 + 六行动）', page='舆图 · 六行动（scenes.html?scene=map）', url='/scenes.html?scene=map', state='mid',
         prepare=None, kind='scene'),
    dict(id='S05', slug='echo',   caption='到期回响（裴七的一枚旧铜钱）', page='到期回响（scenes.html?scene=map）', url='/scenes.html?scene=map', state='echo',
         prepare="()=>{const c=window.__scene.draw('map', true); if(!c || c.id!=='lg_night_due_1') throw new Error('unexpected draw card '+(c&&c.id)); window.__scene.card(c); return {id:c.id,title:c.title};}", kind='panel'),
    dict(id='S04', slug='ledger', caption='因果账可处置（欠恩仇约到期年）', page='因果账（scenes.html?panel=ledger）', url='/scenes.html?panel=ledger', state='mid',
         prepare=None, kind='panel'),
    dict(id='S14', slug='trib',   caption='渡劫三问（从账本长出来）', page='渡劫台 · 第一问（scenes.html?panel=tribulation）', url='/scenes.html?panel=tribulation', state='trib',
         prepare=None, kind='panel'),
    dict(id='S06', slug='fate',   caption='命格三选一（一长一短）', page='命格三选一（scenes.html?panel=fate）', url='/scenes.html?panel=fate', state='fatefresh',
         prepare=None, kind='panel'),
    dict(id='S07', slug='duel',   caption='试炼斗法（招式与气血压上）', page='试炼斗法（scenes.html?scene=map → 斗法 UI）', url='/scenes.html?scene=map', state='mid',
         prepare="()=>{window.__scene.cardDuel({opponentId:'sect_mate', title:'试炼 · 斗法', text:'演武场上，同门递来一柄木剑。'}); return true;}", kind='duel'),
    dict(id='S08', slug='craft',  caption='丹道制符（开炉前先看火候）', page='丹房 · 丹道（scenes.html?panel=alchemy）', url='/scenes.html?panel=alchemy', state='mid',
         prepare=None, kind='panel'),
    dict(id='S09', slug='yujian', caption='云游 · 御剑（一张山水三段路）', page='云游 · 御剑（yujian.html）', url='/yujian.html', state='mid',
         prepare=None, kind='webgl'),
    dict(id='S01', slug='title',  caption='标题首屏（十六岁上山，一世的账本）', page='标题页（index.html）', url='/index.html', state='none',
         prepare=None, kind='page'),
]

# 其中 3 张补 390×844 竖图
VERTICAL = {'S03', 'S14', 'S01'}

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


def fetch_text(url, timeout=30):
    req = urllib.request.Request(url, headers={'User-Agent': 'lingxu-w7-f2/1.0'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def live_fingerprint(base):
    fp = {'base': base, 'checked_at': datetime.now(TZ).isoformat(timespec='seconds')}
    try:
        html = fetch_text(base + '/').decode('utf-8', 'ignore')
        m = re.search(r'(index-[A-Za-z0-9_-]+\.js)', html)
        c = re.search(r'(index-[A-Za-z0-9_-]+\.css)', html)
        fp['entry_js'] = m.group(1) if m else None
        fp['entry_css'] = c.group(1) if c else None
        sc = fetch_text(base + '/scenes.js')
        fp['scenes_js_sha1'] = hashlib.sha1(sc).hexdigest()
        fp['scenes_js_bytes'] = len(sc)
        fp['title'] = (re.search(r'<title>(.*?)</title>', html, re.S).group(1).strip()
                       if re.search(r'<title>(.*?)</title>', html, re.S) else None)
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


def expected_files():
    out = []
    for t in TARGETS:
        out.append((t, '1920', 1920, 1080, f"w7f2-{t['id'].lower()}-{t['slug']}-1920x1080.png"))
        if t['id'] in VERTICAL:
            out.append((t, '390', 390, 844, f"w7f2-{t['id'].lower()}-{t['slug']}-390x844.png"))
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
    print(f'W7-F2 screenshots verify: {ok}/{len(expected_files())} OK, {bad} bad -> {OUT}')
    return 0 if bad == 0 else 1


def capture(base, only=None):
    from playwright.sync_api import sync_playwright
    OUT.mkdir(parents=True, exist_ok=True)
    DELIVER_OUT.mkdir(parents=True, exist_ok=True)
    tmp = pathlib.Path(tempfile.mkdtemp(prefix='w7f2-states-'))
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
    tlist = TARGETS
    if only:
        want = set(only.split(','))
        tlist = [t for t in TARGETS if t['slug'] in want]

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome',
            args=['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--force-color-profile=srgb'])
        for t in tlist:
            vps = [('1920', 1920, 1080)]
            if t['id'] in VERTICAL:
                vps.append(('390', 390, 844))
            for vp, vw, vh in vps:
                name = f"w7f2-{t['id'].lower()}-{t['slug']}-{vw}x{vh}.png"
                out = OUT / name
                ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1, locale='zh-CN', color_scheme='dark')
                ctx.add_init_script(init_script(store_for(t)))
                pg = ctx.new_page()
                errs = []
                pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
                pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
                warn = []
                try:
                    pg.goto(base + t['url'], wait_until='load', timeout=120000)
                    pg.wait_for_timeout(2600 if t['kind'] != 'webgl' else 4200)
                    close_overlays(pg)
                    if t['prepare']:
                        res = pg.evaluate(t['prepare'])
                        warn.append(f"prepare={json.dumps(res, ensure_ascii=False)[:160]}")
                        pg.wait_for_timeout(900)
                        close_overlays(pg)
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
                    pg.evaluate("()=>{const p=document.querySelector('#panel-root .panel'); if(p) p.scrollTop=0;}")
                    pg.wait_for_timeout(120)
                    pg.mouse.move(1, 1)
                    pg.wait_for_timeout(250)
                    pg.evaluate("()=>{for(const a of document.getAnimations()){try{a.finish();}catch(e){}}}")
                    pg.wait_for_timeout(120)
                    pg.screenshot(path=str(out), animations='disabled')
                    sz = png_size(out)
                    if sz != (vw, vh):
                        raise RuntimeError(f'bad size {sz} want {(vw, vh)}')
                    scroll = pg.evaluate("()=>[document.documentElement.scrollWidth, innerWidth]")
                    if scroll[0] > scroll[1]:
                        warn.append(f'horizontal overflow: {scroll}')
                    shutil.copy2(out, DELIVER_OUT / name)
                    entry = {
                        'id': t['id'], 'slug': t['slug'], 'caption': t['caption'], 'viewport': vp,
                        'width': vw, 'height': vh, 'file': name,
                        'path': f'docs/review/w7/F2/screenshots/{name}',
                        'deliver_path': f'deliver/W7-F2/screenshots/{name}',
                        'bytes': out.stat().st_size, 'sha256': sha256_file(out),
                        'source_url': base + t['url'], 'page': t['page'],
                        'state': t['state'],
                        'repro_path': f"{base}{t['url']} → 写入演示存档 {t['state']} → 关闭目标/首小时提示" + (" → 执行 prepare" if t['prepare'] else '') + " → 截图",
                        'console_errors': len(errs), 'errors': errs[:5], 'warnings': warn,
                        'captured_at': datetime.now(TZ).isoformat(timespec='seconds'),
                        'live_fingerprint': {k: fp.get(k) for k in ('base', 'entry_js', 'entry_css', 'scenes_js_sha1', 'scenes_js_bytes', 'title')},
                    }
                    entries.append(entry)
                    print(f"{t['id']} {vp} OK {name} {vw}x{vh} {out.stat().st_size//1024}KB errs={len(errs)} warn={warn}")
                except Exception as e:
                    print(f"{t['id']} {vp} FAIL {name}: {repr(e)[:220]}")
                finally:
                    ctx.close()
        browser.close()
    MANIFEST.write_text(json.dumps({
        'task': 'W7-F2', 'base': base, 'generated_at': datetime.now(TZ).isoformat(timespec='seconds'),
        'live_fingerprint': fp, 'total': len(entries), 'landscape_1920': sum(1 for e in entries if e['viewport'] == '1920'),
        'vertical_390': sum(1 for e in entries if e['viewport'] == '390'), 'screenshots': entries,
    }, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    shutil.copy2(MANIFEST, ROOT / 'deliver' / 'W7-F2' / 'screenshot-manifest.json')
    print('manifest ->', MANIFEST)
    return verify()


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default=DEFAULT_BASE)
    ap.add_argument('--verify', action='store_true')
    ap.add_argument('--only', default=None)
    a = ap.parse_args()
    if a.verify:
        sys.exit(verify())
    sys.exit(capture(a.base, a.only))
