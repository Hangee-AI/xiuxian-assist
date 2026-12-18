#!/usr/bin/env python3
"""W7-F1 60s trailer raw gameplay recorder (online 0.4.0).

Records real UI from https://xiuxian1-a10.pages.dev (verified v0.4.0) with
Playwright + Chrome.  Initial save state is injected through localStorage
templates (same approach as W6-13); every pixel is rendered by the live app.

Usage: python3 record_f1.py [h|v|all]
Output: /workspace/rec_raw/<clip>.webm + /workspace/rec_raw/log.json
"""
from playwright.sync_api import sync_playwright
import time, json, os, glob, shutil, sys
from pathlib import Path

BASE = 'https://xiuxian1-a10.pages.dev'
OUT = os.environ.get('REC_OUT', '/workspace/rec_raw')
CHROME = os.environ.get('CHROME_BIN', '/opt/google/chrome/chrome')
T = json.load(open('/workspace/template_save.json', encoding='utf-8'))
TL = json.load(open('/workspace/template_ledger.json', encoding='utf-8'))

HOUR = json.dumps({"v":1,"done":{"actions":1,"ledger":1,"gift":1,"break":1,"alchemy":1,"yujian":1},"introDone":True,"earlyClosed":True})
GUIDE = json.dumps({"v":2,"skipped":True,"done":True,"seen":True,"step":"","at":1})


def _base(tpl, year=18):
    s = json.loads(json.dumps(tpl))
    s['life']['year'] = year
    s['life']['lastEv'] = year
    s['life']['way'] = 'sword'
    s['life']['story']['lastBeatAt'] = 9999
    s['life']['heartDemonQ'] = {'done': {}, 'skipped': {'death': {'qid': 'x', 'year': 1}, 'leave': {'qid': 'x', 'year': 1}, 'break': {'qid': 'x', 'year': 1}}, 'history': []}
    return s


def base_save(year=18):
    return _base(T, year)


def ledger_save(year=18):
    return _base(TL, year)


def trib_save():
    s = ledger_save(58)
    s['done'] = {'gate': 1, 'alchemy': 1, 'sword': 1, 'realm': 1}
    s['merit'] = 160
    s['life']['span'] = 64
    s['life']['story']['lastBeatAt'] = 9999
    return s


def death_save():
    s = trib_save()
    s['life']['year'] = 64
    s['life']['span'] = 64
    s['tribulation'] = {'ok': False, 'rate': 0.55}
    return s


def break_save(year=18):
    s = base_save(year)
    s['merit'] = 100
    s['life']['span'] = 84
    s['life']['heartDemon'] = 0
    return s


def state_for(save):
    return {'cookies': [], 'origins': [{'origin': BASE, 'localStorage': [
        {'name': 'lingxu.save.v1', 'value': json.dumps(save, ensure_ascii=False)},
        {'name': 'lingxu.hour.v1', 'value': HOUR},
        {'name': 'lingxu.guide.v2', 'value': GUIDE},
        {'name': 'lingxu.opened', 'value': '1'},
    ]}]}


def dismiss_mind(page):
    try:
        if page.query_selector('#mind-call.show'):
            page.click('[data-mc="later"]', timeout=1500)
            time.sleep(0.3)
    except Exception:
        pass


def dismiss_way(page, tries=3):
    for _ in range(tries):
        evs = page.query_selector_all('[data-ev]')
        if not evs:
            return
        try:
            evs[-1].click(timeout=1500)
        except Exception:
            try:
                page.evaluate("document.querySelectorAll('[data-ev]')[document.querySelectorAll('[data-ev]').length-1]?.click()")
            except Exception:
                pass
        time.sleep(0.9)


def act_duel(page):
    dismiss_mind(page)
    dismiss_way(page)
    page.evaluate("() => { window.__scene.cardDuel({trigger:'tribulation', title:'渡劫试炼 · 劫云', text:'云压得很低。雷还没落，先在云里站着。'}); }")
    time.sleep(1.5)
    for _ in range(2):
        page.evaluate("document.querySelector('[data-cd=\"attack\"]')?.click()")
        time.sleep(1.35)


def act_event(page):
    dismiss_mind(page)
    dismiss_way(page)
    page.evaluate("() => { const ev = window.__scene.events().find(e => e.id === 'lg_med_open'); window.__scene.card(ev); }")
    time.sleep(1.6)
    page.evaluate("document.querySelector('[data-ev=\"0\"]')?.click()")
    time.sleep(2.8)


def act_ledger(page):
    dismiss_mind(page)
    dismiss_way(page)
    page.evaluate("window.__scene.open('ledger')")
    time.sleep(4.6)


def act_break(page):
    dismiss_mind(page)
    dismiss_way(page)
    page.evaluate("window.__scene.open('breakthrough', {_raw:1})")
    time.sleep(1.6)
    page.evaluate("Math.random = () => 0.0")
    page.evaluate("document.querySelector('[data-break-mode=steady]')?.click()")
    time.sleep(4.6)


def act_trib(page):
    dismiss_mind(page)
    dismiss_way(page)
    page.evaluate("window.__scene.open('tribulation', {_raw:1})")
    time.sleep(1.6)
    for i in range(3):
        page.evaluate("document.querySelector('[data-ans=\"0\"]')?.click()")
        time.sleep(1.5)


def act_death(page):
    dismiss_mind(page)
    dismiss_way(page)
    page.evaluate("window.__scene.death()")
    time.sleep(2.2)
    try:
        page.mouse.wheel(0, 160)
    except Exception:
        pass
    time.sleep(2.6)


def act_yujian(page):
    time.sleep(1.2)
    page.keyboard.press('1')
    time.sleep(2.2)


def act_shijing(page):
    time.sleep(1.5)


def record(p, name, vp, save, url, act, wait=1.8, tail=0.8):
    tmp = os.path.join(OUT, name + '_dir')
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp, exist_ok=True)
    args = ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-dev-shm-usage']
    browser = p.chromium.launch(executable_path=CHROME, headless=True, args=args)
    kw = {'viewport': vp, 'record_video_dir': tmp, 'record_video_size': vp, 'service_workers': 'block'}
    if save is not None:
        kw['storage_state'] = state_for(save)
    c = browser.new_context(**kw)
    page = c.new_page()
    page.set_default_timeout(60000)
    errs = []
    page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errs.append('PAGEERR:' + str(e)))
    t0 = time.time()
    try:
        page.goto(url, wait_until='domcontentloaded', timeout=60000)
    except Exception as e:
        print('GOTO ERR', name, repr(e)[:160], flush=True)
    time.sleep(wait)
    try:
        if act:
            act(page)
    except Exception as e:
        print('ACT ERR', name, repr(e)[:240], flush=True)
    time.sleep(tail)
    dur = time.time() - t0
    c.close()
    browser.close()
    webm = glob.glob(tmp + '/*.webm')
    dst = os.path.join(OUT, name + '.webm')
    if webm:
        shutil.move(webm[0], dst)
    print(f'{name}: dur={dur:.1f}s errs={len(errs)} {errs[:2]}', flush=True)
    return {'name': name, 'dur': round(dur, 2), 'errors': errs[:5], 'webm': dst, 'viewport': vp, 'url': url}


if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    os.makedirs(OUT, exist_ok=True)
    logs = []
    specs = []
    with sync_playwright() as p:
        if which in ('all', 'h', 'H_ledger', 'H_break', 'H_trib', 'H_yujian', 'H_shijing', 'H_death'):
            pass
        if which in ('all', 'h') or which == 'H_duel':
            logs.append(record(p, 'H_duel', {'width': 1920, 'height': 1080}, base_save(18), BASE + '/scenes.html?scene=map', act_duel, wait=1.8, tail=0.8))
        if which in ('all', 'h') or which == 'H_event':
            logs.append(record(p, 'H_event', {'width': 1920, 'height': 1080}, base_save(18), BASE + '/scenes.html?scene=map', act_event, wait=1.8, tail=1.0))
        if which in ('all', 'h') or which == 'H_ledger':
            logs.append(record(p, 'H_ledger', {'width': 1920, 'height': 1080}, ledger_save(18), BASE + '/scenes.html?scene=map', act_ledger, wait=1.8, tail=0.5))
        if which in ('all', 'h') or which == 'H_break':
            logs.append(record(p, 'H_break', {'width': 1920, 'height': 1080}, break_save(18), BASE + '/scenes.html?scene=map', act_break, wait=1.8, tail=0.5))
        if which in ('all', 'h') or which == 'H_trib':
            logs.append(record(p, 'H_trib', {'width': 1920, 'height': 1080}, trib_save(), BASE + '/scenes.html?panel=tribulation', act_trib, wait=1.8, tail=0.5))
        if which in ('all', 'h') or which == 'H_yujian':
            logs.append(record(p, 'H_yujian', {'width': 960, 'height': 540}, base_save(18), BASE + '/yujian.html', act_yujian, wait=16, tail=0.8))
        if which in ('all', 'h') or which == 'H_shijing':
            logs.append(record(p, 'H_shijing', {'width': 960, 'height': 540}, base_save(18), BASE + '/shijing.html', act_shijing, wait=16, tail=0.8))
        if which in ('all', 'h') or which == 'H_death':
            logs.append(record(p, 'H_death', {'width': 1920, 'height': 1080}, death_save(), BASE + '/scenes.html?scene=map', act_death, wait=1.8, tail=0.5))
        v_specs = [
            ('V_duel', {'width': 630, 'height': 1120}, base_save(18), '/scenes.html?scene=map', act_duel, 1.8, 0.5),
            ('V_event', {'width': 630, 'height': 1120}, base_save(18), '/scenes.html?scene=map', act_event, 1.8, 2.6),
            ('V_ledger', {'width': 630, 'height': 1120}, ledger_save(18), '/scenes.html?scene=map', act_ledger, 1.8, 1.2),
            ('V_break', {'width': 630, 'height': 1120}, break_save(18), '/scenes.html?scene=map', act_break, 1.8, 2.6),
            ('V_trib', {'width': 630, 'height': 1120}, trib_save(), '/scenes.html?panel=tribulation', act_trib, 1.8, 0.5),
            ('V_yujian', {'width': 630, 'height': 1120}, base_save(18), '/yujian.html', act_yujian, 16, 0.8),
            ('V_shijing', {'width': 630, 'height': 1120}, base_save(18), '/shijing.html', act_shijing, 16, 0.8),
            ('V_death', {'width': 630, 'height': 1120}, death_save(), '/scenes.html?scene=map', act_death, 1.8, 3.2),
        ]
        for nm, vp, sv, path, act, wt, tl in v_specs:
            if which in ('all', 'v') or which == nm:
                logs.append(record(p, nm, vp, sv, BASE + path, act, wait=wt, tail=tl))
    logf = os.path.join(OUT, 'log.json')
    if os.path.exists(logf) and which != 'all':
        try:
            old = json.load(open(logf, encoding='utf-8'))
            names = {x['name'] for x in logs}
            logs = [x for x in old if x['name'] not in names] + logs
        except Exception:
            pass
    json.dump(logs, open(logf, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
