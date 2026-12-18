#!/usr/bin/env python3
"""W7-V1：从本地 1.0.0-rc.1 构建重拍 S01 标题页（1920×1080 / 390×844），并核对页面版本口径。"""
import hashlib, json, pathlib, shutil, subprocess, sys, time
from datetime import datetime, timezone, timedelta

ROOT = pathlib.Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs' / 'packaging' / 'store-assets' / 'screenshots'
EVID = ROOT / 'docs' / 'review' / 'w7' / 'V1' / 'screenshots'
EVID.mkdir(parents=True, exist_ok=True)
TZ = timezone(timedelta(hours=8))
VERSION = 'v1.0.0-rc.1'
FILES = {
    '1920': ('p20-s01-title-v1.0.0-rc.1-1920x1080.png', 1920, 1080),
    '390': ('p20-s01-title-v1.0.0-rc.1-390x844.png', 390, 844),
}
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
  return imgs.length;
}"""

def sha256(p):
    h = hashlib.sha256()
    with p.open('rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()

def png_size(p):
    b = p.read_bytes()[:24]
    assert b[:8] == b'\x89PNG\r\n\x1a\n', 'not png'
    return int.from_bytes(b[16:20], 'big'), int.from_bytes(b[20:24], 'big')

def main():
    from playwright.sync_api import sync_playwright
    port = 8765
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'],
                           cwd=str(DIST), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    base = f'http://127.0.0.1:{port}'
    entries = []
    checks = {}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome',
                args=['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle',
                      '--use-angle=swiftshader', '--force-color-profile=srgb'])
            for vp, (name, w, h) in FILES.items():
                ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1,
                                          locale='zh-CN', color_scheme='dark')
                ctx.add_init_script("""(()=>{
                  localStorage.clear();
                  localStorage.setItem('lingxu.opened','1');
                  localStorage.setItem('lingxu.rail.closed','1');
                  localStorage.setItem('lingxu.legal.health.v1','1');
                  localStorage.setItem('lingxu.hint.yujian.v1','1');
                })()""")
                pg = ctx.new_page()
                errs = []
                pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
                pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
                pg.goto(base + '/index.html', wait_until='load', timeout=120000)
                pg.wait_for_timeout(2600)
                for _ in range(10):
                    if not pg.evaluate(CLOSE_JS):
                        break
                    pg.wait_for_timeout(300)
                pg.wait_for_timeout(200)
                pg.evaluate(IMG_WAIT_JS)
                pg.wait_for_timeout(700)
                pg.evaluate(CLOSE_JS)
                pg.mouse.move(1, 1)
                pg.wait_for_timeout(250)
                pg.evaluate("()=>{for(const a of document.getAnimations()){try{a.finish();}catch(e){}}}")
                pg.wait_for_timeout(120)
                footer = pg.evaluate("()=>document.getElementById('title-version')?.textContent?.trim() || ''")
                scroll = pg.evaluate("()=>[document.documentElement.scrollWidth, innerWidth]")
                out = OUT / name
                pg.screenshot(path=str(out), animations='disabled')
                sz = png_size(out)
                assert sz == (w, h), f'{name} size {sz}'
                shutil.copy2(out, EVID / name)
                entry = {
                    'id': 'S01', 'slug': 'title', 'viewport': vp, 'width': w, 'height': h,
                    'file': name, 'bytes': out.stat().st_size, 'sha256': sha256(out),
                    'version': VERSION, 'source_url': base + '/index.html',
                    'page': '标题页（index.html）', 'state': 'none',
                    'repro_path': '本地 1.0.0-rc.1 构建 dist/index.html → 空存档 → 关闭目标/首小时提示 → 截图',
                    'console_errors': len(errs), 'errors': errs[:5],
                    'warnings': [] if scroll[0] <= scroll[1] else [f'horizontal overflow: {scroll}'],
                    'captured_at': datetime.now(TZ).isoformat(timespec='seconds'),
                }
                entries.append(entry)
                checks[vp] = {'footer': footer, 'scroll': scroll, 'errors': len(errs)}
                print(name, f'{w}x{h}', out.stat().st_size, 'footer=', footer, 'scroll=', scroll, 'errs=', len(errs))
                # 1920 上下文额外核对设置/说明面板
                if vp == '1920':
                    pg.evaluate("document.getElementById('menu-settings').click()")
                    pg.wait_for_timeout(500)
                    checks['settings_text'] = pg.evaluate("document.querySelector('#panel-root')?.innerText || ''")
                    pg.screenshot(path=str(EVID / 'panel-settings-1440x900.png'))
                    pg.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))")
                    pg.wait_for_timeout(500)
                    pg.evaluate("document.getElementById('menu-about')?.click()")
                    try:
                        pg.wait_for_function("()=>document.querySelector('#panel-root.open .panel-title')?.textContent.trim()==='说明'", timeout=4000)
                    except Exception as e:
                        print('about wait failed:', e)
                    pg.wait_for_timeout(400)
                    checks['about_text'] = pg.evaluate("document.querySelector('#panel-root')?.innerText || ''")
                    pg.screenshot(path=str(EVID / 'panel-about-1440x900.png'))
                ctx.close()
            browser.close()
    finally:
        srv.terminate()
        try: srv.wait(timeout=3)
        except Exception: srv.kill()

    (ROOT / 'docs/review/w7/V1/evidence/capture-result.json').write_text(
        json.dumps({'generated_at': datetime.now(TZ).isoformat(timespec='seconds'),
                    'base': base, 'version': VERSION, 'entries': entries,
                    'page_checks': checks}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    ok_footer = all(v.get('footer') == 'v1.0.0-rc.1 · 存档只留本机' for k, v in checks.items() if k in FILES)
    ok_scroll = all(v['scroll'][0] <= v['scroll'][1] for v in checks.values() if isinstance(v, dict) and 'scroll' in v)
    ok_panels = ('v1.0.0-rc.1' in checks.get('settings_text', '')
                 and 'v1.0.0-rc.1' in checks.get('about_text', '')
                 and 'v0.4.0' not in checks.get('settings_text', '')
                 and 'v0.4.0' not in checks.get('about_text', ''))
    ok_errors = all(e['console_errors'] == 0 for e in entries)
    print('checks:', json.dumps({'footer': ok_footer, 'no_overflow': ok_scroll,
                                 'panels': ok_panels, 'console0': ok_errors}, ensure_ascii=False))
    return 0 if (ok_footer and ok_scroll and ok_panels and ok_errors) else 1

if __name__ == '__main__':
    sys.exit(main())
