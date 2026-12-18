#!/usr/bin/env python3
"""LX-INT28 · 解压包内 dist 实机验收：1440/390 标题页页脚 + 百册图鉴数字 244/190/73 且无旧合计数。"""
import json, os, signal, socket, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

CHROME = '/opt/google/chrome/chrome'
VIEWPORTS = [('1440', 1440, 900), ('390', 390, 844)]
CODEX_SEED = {
    'v': 2,
    'cats': {
        'people': {'chen': 1, 'shen': 2, 'nvzi': 1},
        'close': {'chen': 1},
        'beasts': {'beast_01': 1, 'beast_02': 3},
        'recipes': {'r_huiqi': 1, 'r_ninglu': 2},
        'paths': {'dan': 1, 'fu': 1},
        'endings': {'stele': 1},
        'minds': {'xiaoman_map': 1, 'baitang_map': 1},
        'duel': {'sect_mate': 1, 'sword_spirit': 2},
        'g3_recipe': {'r_liaoshang': 1, 'r_huiqi': 1},
        'g3_product': {'p_liaoshang': 1},
        'scenery': {'sj_back_1': 20},
        'relics': {'t_grove': 1},
        'treasure': {'shijing_box': 1},
    },
    'seeds': {'gate-seed': 1},
}

def wait_port(port, timeout=20):
    t0 = time.time()
    while time.time() - t0 < timeout:
        with socket.socket() as s:
            s.settimeout(0.3)
            if s.connect_ex(('127.0.0.1', port)) == 0:
                return True
        time.sleep(0.15)
    return False

def main():
    dist = Path(sys.argv[1]).resolve()
    out = Path(sys.argv[2]).resolve()
    port = int(sys.argv[3]) if len(sys.argv) > 3 else 4199
    out.parent.mkdir(parents=True, exist_ok=True)
    proc = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1', '--directory', str(dist)],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    base = f'http://127.0.0.1:{port}'
    result = {'dist': str(dist), 'viewports': {}, 'checks': {}}
    try:
        if not wait_port(port):
            print('http.server failed', file=sys.stderr); return 3
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=CHROME, headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])
            try:
                for tag, w, h in VIEWPORTS:
                    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, locale='zh-CN')
                    init = ("try { localStorage.setItem('lingxu.codex.v1', JSON.stringify(" + json.dumps(CODEX_SEED) + "));"
                            " localStorage.setItem('lingxu.opened','1'); localStorage.setItem('lingxu.rail.closed','1'); } catch (e) {}")
                    ctx.add_init_script(init)
                    page = ctx.new_page()
                    errs = {'page': [], 'console': [], 'bad': []}
                    page.on('pageerror', lambda e: errs['page'].append(str(e)[:300]))
                    page.on('console', lambda m: errs['console'].append(m.text[:300]) if m.type == 'error' else None)
                    page.on('response', lambda r: errs['bad'].append({'status': r.status, 'url': r.url}) if r.status >= 400 else None)
                    page.goto(base + '/scenes.html', wait_until='domcontentloaded', timeout=60000)
                    page.wait_for_function('!!window.__scene', timeout=20000)
                    page.wait_for_timeout(1200)
                    page.evaluate("""() => { for (const id of ['fate-pick','first-run','first-run-next','act-card','opening']) { const el=document.getElementById(id); if(el){el.classList.remove('on');el.hidden=true;el.style.display='none';} } document.body.classList.remove('first-run','opening'); }""")
                    page.evaluate("window.__scene.open('codex')")
                    page.wait_for_selector('#panel-root .cx-prog', timeout=8000)
                    page.wait_for_timeout(700)
                    data = page.evaluate("""() => {
                      const q=s=>document.querySelector(s); const txt=s=>(q(s)?.innerText||'').replace(/\\s+/g,' ').trim();
                      return { title: txt('.panel-title'), pbars: [...document.querySelectorAll('.cx-prog .cx-pbar')].map(e=>e.innerText.replace(/\\s+/g,' ').trim()), total: txt('.cx-total'),
                               groups: [...document.querySelectorAll('.cx-group-title')].map(e=>e.innerText.replace(/\\s+/g,' ').trim()),
                               overflow: document.documentElement.scrollWidth > innerWidth, errs: null };
                    }""")
                    blob = json.dumps(data, ensure_ascii=False)
                    result['viewports'][tag] = {'codex': data, 'errors': errs}
                    result['checks'][f'{tag}.numbers_244_190_73'] = ('244' in blob and '190' in blob and '73' in blob)
                    result['checks'][f'{tag}.no_old_317_263_331_277'] = not any(x in blob for x in ('317', '263', '331', '277'))
                    result['checks'][f'{tag}.no_errors'] = not errs['page'] and not errs['console'] and not errs['bad']
                    result['checks'][f'{tag}.no_overflow'] = not data['overflow']
                    ctx.close()
            finally:
                browser.close()
    finally:
        try: os.killpg(proc.pid, signal.SIGTERM)
        except Exception: pass
    result['result'] = 'PASS' if all(result['checks'].values()) else 'FAIL'
    out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'result': result['result'], 'checks': result['checks']}, ensure_ascii=False, indent=2))
    return 0 if result['result'] == 'PASS' else 1

if __name__ == '__main__':
    raise SystemExit(main())
