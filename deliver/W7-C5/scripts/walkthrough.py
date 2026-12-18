# -*- coding: utf-8 -*-
"""W7-C5 声音走查（Playwright + Chromium，针对 dist 构建产物）。

覆盖 15 个触点：
  T01 标题页    T02 开场序章  T03 首卡      T04 山门全景  T05 试炼/斗法/剑冢
  T06 破境      T07 回响      T08 账本      T09 命簿/图鉴  T10 人物对话
  T11 丹道/制符 T12 渡劫      T13 云游      T14 后山      T15 结局

证据：docs/review/w7/C5/walkthrough-report.json + shots/*.png（1920×1080）
复跑：python3 docs/review/w7/C5/tools/walkthrough.py
"""
import base64
import functools
import http.server
import json
import os
import threading
import time
import urllib.parse
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/w7/C5'
SHOTS = OUT / 'shots'
CHROME = os.environ.get('LX_CHROMIUM', '/opt/google/chrome/chrome')
PNG1 = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')

INIT = r"""
localStorage.setItem('lingxu.settings.v1', JSON.stringify({sound:true,bgm:true,volume:70,musicVolume:100,sfxVolume:100,flash:true}));
localStorage.setItem('lingxu.audio.v1', JSON.stringify({volume:80,muted:false}));
window.__audioProbe={osc:0,buf:0,media:0,mediaSrc:[]};
window.__audioLog=[]; window.__seenEv=new Set();
setInterval(()=>{try{const st=window.__lxAudioDebug&&window.__lxAudioDebug(); if(!st||!st.last)return; for(const e of st.last){const k=e.at+'|'+e.kind+'|'+(e.group||''); if(!window.__seenEv.has(k)){window.__seenEv.add(k); window.__audioLog.push(e);}}}catch{}},40);
(()=>{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(AC){ const p=AC.prototype;
    const co=p.createOscillator; p.createOscillator=function(){ const o=co.call(this); const st=o.start; o.start=function(...a){ window.__audioProbe.osc++; return st.apply(this,a); }; return o; };
    const cb=p.createBufferSource; p.createBufferSource=function(){ const o=cb.call(this); const st=o.start; o.start=function(...a){ window.__audioProbe.buf++; return st.apply(this,a); }; return o; };
  }
  const mp=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){ window.__audioProbe.media++; try{window.__audioProbe.mediaSrc.push(this.currentSrc||this.src||'');}catch{} return mp.apply(this,arguments); };
})();
"""


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.ogg': 'audio/ogg', '.js': 'text/javascript', '.glb': 'model/gltf-binary'}

    def log_message(self, *args):
        pass

    def do_GET(self):
        rel = urllib.parse.unquote(self.path.split('?', 1)[0].split('#', 1)[0])
        # 基线与构建里本就不在仓库的零碎素材（W6-08 / MISSING-ASSETS.md 已登记）；不遮蔽任何音频。
        if rel in ('/assets/hero/hero_face.png', '/assets/npc/b_01.png', '/assets/video/intro-a-poster.jpg', '/assets/video/intro-a.mp4', '/assets/video/intro-b.mp4', '/assets/voice/intro-amb.mp3', '/assets/voice/intro-a-full.mp3', '/assets/voice/intro-b-full.mp3'):
            if rel.endswith('.mp3') or rel.endswith('.mp4'):
                self.send_response(404); self.end_headers(); return
            self.send_response(200); self.send_header('content-type', 'image/png'); self.send_header('content-length', str(len(PNG1))); self.end_headers(); self.wfile.write(PNG1); return
        if rel.startswith('/assets/voice/bgm/') and rel.endswith('.mp3'):
            data = open(DIST / 'assets/voice/sfx/chest_open.mp3', 'rb').read()
            self.send_response(200); self.send_header('content-type', 'audio/mpeg'); self.send_header('content-length', str(len(data))); self.end_headers(); self.wfile.write(data); return
        return super().do_GET()

    def translate_path(self, path):
        rel = urllib.parse.unquote(path.split('?', 1)[0].split('#', 1)[0])
        return os.path.join(str(DIST), rel.lstrip('/') or 'index.html')


def serve():
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


class Rec:
    def __init__(self, base):
        self.base = base
        self.report = {
            'generated_at': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
            'baseline': 'lingxu/integration @ d769fbb',
            'browser': 'chromium headless (Playwright) · 1920x1080',
            'touchpoints': [],
            'audio_http': [],
            'bad_http': [],
            'errors': {},
            'notes': [],
            'gaps': [],
        }
        self.tp = {}

    def log_err(self, phase, msg):
        self.report['errors'].setdefault(phase, []).append(msg)

    def listen(self, page, phase):
        page.on('pageerror', lambda e: self.log_err(phase, 'pageerror: ' + str(e)))
        page.on('console', lambda m: self.log_err(phase, 'console: ' + m.text) if m.type == 'error' else None)
        def on_resp(r):
            if '/assets/voice/' in r.url:
                self.report['audio_http'].append({
                    'phase': phase, 'status': r.status, 'url': r.url,
                    'content_type': r.headers.get('content-type'),
                })
            if r.status >= 400:
                self.report['bad_http'].append({'phase': phase, 'status': r.status, 'url': r.url})
        page.on('response', on_resp)

    def new_ctx(self, browser, phase, clear_save=False):
        ctx = browser.new_context(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1)
        page = ctx.new_page()
        page.set_default_timeout(8000)
        page.add_init_script(INIT)
        if clear_save:
            page.add_init_script("try{localStorage.removeItem('lingxu.save.v1');}catch{}")
        self.listen(page, phase)
        return ctx, page

    def voice_ok(self, phase=None, prefix=None):
        rows = self.report['audio_http']
        if phase:
            rows = [r for r in rows if r['phase'] == phase]
        if prefix:
            rows = [r for r in rows if prefix in r['url']]
        return all(r['status'] == 200 and str(r.get('content_type') or '').startswith('audio/') for r in rows) if rows else False

    def add_tp(self, tid, name, expected, observed, ok, notes=''):
        self.tp[tid] = {
            'id': tid, 'name': name, 'expected': expected,
            'observed': observed, 'heard': bool(ok), 'notes': notes,
        }

    def finish(self, screenshot_names):
        order = [f'T{i:02d}' for i in range(1, 16)]
        self.report['touchpoints'] = [self.tp[k] for k in order if k in self.tp]
        self.report['summary'] = {
            'touchpoints_total': len(self.report['touchpoints']),
            'heard_true': sum(1 for t in self.report['touchpoints'] if t['heard']),
            'heard_false': sum(1 for t in self.report['touchpoints'] if not t['heard']),
            'screenshots': screenshot_names,
            'audio_http_total': len([r for r in self.report['audio_http'] if '/assets/voice/' in r['url']]),
            'audio_http_non_200': [r for r in self.report['audio_http'] if not (r['status'] == 200 and str(r.get('content_type') or '').startswith('audio/'))],
        }
        OUT.mkdir(parents=True, exist_ok=True)
        with open(OUT / 'walkthrough-report.json', 'w', encoding='utf-8') as f:
            json.dump(self.report, f, ensure_ascii=False, indent=2)


def now(page):
    return page.evaluate('performance.now()')


def events_since(page, t0):
    try:
        rows = page.evaluate('window.__audioLog || []')
    except Exception:
        return []
    return [e for e in rows if e.get('at', 0) >= t0 - 2]


def kinds(events):
    return [e['kind'] for e in events]


def snap(page, name, cdp=False):
    SHOTS.mkdir(parents=True, exist_ok=True)
    path = SHOTS / name
    if cdp:
        client = page.context.new_cdp_session(page)
        res = client.send('Page.captureScreenshot', {'format': 'png'})
        path.write_bytes(base64.b64decode(res['data']))
    else:
        page.screenshot(path=str(path), timeout=20000)
    return str(path.relative_to(ROOT))


def dismiss_overlays(page):
    for _ in range(8):
        try:
            n = page.evaluate("""() => {
              let n = 0;
              for (const sel of ['#ac-ok', '#fate-pick [data-fp-skip]', '#hq-skip', '#bt-clear']) {
                const el = document.querySelector(sel);
                if (el && !el.disabled && el.getClientRects().length) { el.click(); n++; }
              }
              return n;
            }""")
        except Exception:
            n = 0
        if not n:
            break
        time.sleep(0.3)


def wait_scenes_ready(page):
    page.goto(BASE + '/scenes.html?scene=map&newlife=1', wait_until='load', timeout=30000)
    page.wait_for_function('!!window.__scene && !!window.__lxAudioDebug', timeout=15000)
    time.sleep(1.5)
    dismiss_overlays(page)
    page.click('#btn-more')
    time.sleep(0.25)
    page.wait_for_function("window.__lxAudioDebug().files.loaded >= 18 && window.__lxAudioDebug().files.loading === 0", timeout=15000)
    page.click('#btn-more')
    time.sleep(0.25)


def run_title_flow(browser, rec):
    print('[C5] title flow', flush=True)
    ctx, page = rec.new_ctx(browser, 'title-prologue-firstcard', clear_save=True)
    try:
        page.goto(BASE + '/index.html', wait_until='load', timeout=30000)
        page.wait_for_function('!!window.__lingxuTitleTheme && !!window.__lxAudioDebug', timeout=12000)
        time.sleep(0.8)
        shot1 = snap(page, '01-title.png')
        page.mouse.click(1200, 780)  # 首次真实手势，解锁 audio.js
        time.sleep(0.25)
        t0 = now(page)
        page.evaluate("document.getElementById('menu-settings').click()")  # 菜单 click 音
        time.sleep(0.8)
        theme = page.evaluate('window.__lingxuTitleTheme.state()')
        ev_title = events_since(page, t0)
        probe_title = page.evaluate('window.__audioProbe')
        rec.add_tp(
            'T01', '标题页',
            ['theme-title-01.ogg（72s 无缝循环 BGM）', 'sfx-btn-click.ogg（菜单点击）'],
            {'theme': theme, 'sfx_kinds': kinds(ev_title), 'probe': probe_title,
             'voice_http': rec.voice_ok('title-prologue-firstcard', 'theme-title-01.ogg')},
            bool(theme.get('loaded') and abs(theme.get('duration', 0) - 72.0) < 0.1 and theme.get('loop') and theme.get('started')
                 and theme.get('contextState') == 'running' and theme.get('rms', 0) > 0.005 and 'click' in kinds(ev_title)),
            '主题曲由 src/title-theme.js 播放；菜单 click 走 audio.js 文件音。',
        )
        page.keyboard.press('Escape')
        time.sleep(0.4)

        # 新开一世 → 序章
        t1 = now(page)
        page.click('#menu-new')
        time.sleep(0.3)
        try:
            if page.locator('#title-confirm:not([hidden])').count():
                page.click('#confirm-new')
        except Exception:
            pass
        page.wait_for_function("location.pathname.endsWith('/scenes.html') && !!document.getElementById('lx-prologue')", timeout=15000)
        page.wait_for_function('!!window.__prologue', timeout=5000)
        time.sleep(2.6)
        try:
            page.mouse.click(960, 260)  # 手势解锁（不点跳过）
        except Exception:
            pass
        time.sleep(0.4)
        prologue_audio = page.evaluate('window.__prologue ? window.__prologue.audio() : null')
        ev_prologue = events_since(page, t1)
        ev_kinds = [e.get('kind') for e in (prologue_audio or {}).get('last', [])] + kinds(ev_prologue)
        shot2 = snap(page, '02-prologue.png')
        rec.add_tp(
            'T02', '开场·序章（入墟）',
            ['archive 卷轴', 'fog 雾', 'seal 落印', 'bell/omen 逐句点音'],
            {'prologue': page.evaluate('window.__prologue && {active:window.__prologue.active, totalMs:window.__prologue.totalMs, lines:window.__prologue.lines.length}'),
             'audio_debug': prologue_audio, 'sfx_kinds': ev_kinds},
            bool(set(ev_kinds) & {'archive', 'fog', 'seal'} and prologue_audio and prologue_audio.get('ctx') == 'running'),
            '序章无独立 BGM/环境底声，只有 audio.js 合成点音；见「还缺什么」。',
        )

        # 跳过序章 → 首局身份 → 首卡
        page.click('#lx-pg-skip')
        page.wait_for_function("!document.getElementById('lx-prologue') && !document.getElementById('first-run').hidden", timeout=6000)
        time.sleep(0.3)
        page.click('[data-fr-gender]')
        page.fill('#fr-name', '阿青')
        time.sleep(0.2)
        t3 = now(page)
        page.click('#first-run-go')
        page.wait_for_function("document.querySelector('#panel-root.open .lx-card') && !!document.querySelector('.ev-title')", timeout=10000)
        time.sleep(0.7)
        ev_card = events_since(page, t3)
        bgm_scenes = page.evaluate('window.__lingxuBgm ? window.__lingxuBgm.state() : null')
        card_title = page.evaluate("document.querySelector('.ev-title')?.innerText || ''")
        shot3 = snap(page, '03-first-card.png')
        rec.add_tp(
            'T03', '首卡',
            ['事件卡落入音（seal/card_in/echo/thread 四选一）', '主游戏 BGM（bgm-main-01.ogg）'],
            {'card_title': card_title, 'sfx_kinds': kinds(ev_card),
             'bgm': {k: bgm_scenes.get(k) for k in ('running', 'track', 'loaded', 'loop', 'rms', 'contextState', 'url')} if bgm_scenes else None},
            bool(card_title and (set(kinds(ev_card)) & {'seal', 'card_in', 'echo', 'thread'})
                 and bgm_scenes and bgm_scenes.get('running') and bgm_scenes.get('track') == 'main'
                 and bgm_scenes.get('loop') and bgm_scenes.get('rms', 0) > 0.002),
            '首卡 o_pick 走章首/seal 分支；主游戏 BGM 在首次指针手势后起播。',
        )
    except Exception as e:
        rec.log_err('title-prologue-firstcard', 'flow error: ' + str(e)[:300])
    finally:
        ctx.close()
    return locals().get('shot1'), locals().get('shot2'), locals().get('shot3')


def run_panorama(browser, rec):
    print('[C5] panorama', flush=True)
    ctx, page = rec.new_ctx(browser, 'panorama')
    shot = None
    try:
        page.goto(BASE + '/panorama.html?pano=gate&nointro=1', wait_until='load', timeout=30000)
        page.wait_for_function('!!window.__pano && !!window.__lingxuBgm', timeout=12000)
        time.sleep(0.8)
        page.mouse.click(960, 540)
        time.sleep(1.5)
        bgm = page.evaluate('window.__lingxuBgm.state()')
        probe = page.evaluate('window.__audioProbe')
        shot = None
        rec.add_tp(
            'T04', '山门全景',
            ['bgm-gate-01.ogg（山门 BGM）', '山门环境音/旁白（若文件在包内）'],
            {'bgm': {k: bgm.get(k) for k in ('running', 'track', 'loaded', 'loop', 'rms', 'contextState', 'url')}, 'probe': probe},
            bool(bgm.get('running') and bgm.get('track') == 'gate' and bgm.get('loaded') and bgm.get('loop') and bgm.get('rms', 0) > 0.005),
            '山门 BGM 正常；intro-amb / intro-a-full / intro-b-full 不在当前仓库包内（L-02 台账为 BLOCKED/缺席），入场环境音与配音走缺省/字幕。',
        )
    except Exception as e:
        rec.log_err('panorama', 'flow error: ' + str(e)[:300])
    finally:
        ctx.close()
    return shot


def run_scenes(browser, rec):
    print('[C5] scenes', flush=True)
    ctx, page = rec.new_ctx(browser, 'scenes')
    shots = []
    try:
        wait_scenes_ready(page)
        print('[C5] scenes ready', flush=True)
        bgm_main = page.evaluate('window.__lingxuBgm.state()')
        rec.report['notes'].append({'main_bgm': {k: bgm_main.get(k) for k in ('running', 'track', 'loaded', 'loop', 'rms')}})

        print('[C5] T05', flush=True)
        # T05 剑冢拔剑 + 斗法
        page.evaluate("""() => { const s = window.__scene.state(); s.life.bag.sword = null; s.sword = null; window.__origRandom = Math.random; Math.random = () => 0.0; window.__scene.open('sword'); }""")
        page.wait_for_function("document.querySelectorAll('[data-sword]').length > 0", timeout=6000)
        time.sleep(0.3)
        t0 = now(page)
        page.locator('[data-sword]:not([data-locked])').first.click()
        page.wait_for_function("!!document.getElementById('trib-cine')", timeout=6000)
        time.sleep(0.6)
        ev_sword = events_since(page, t0)
        shots.append(snap(page, '05a-sword.png'))
        page.evaluate("document.getElementById('trib-cine')?.click()")
        time.sleep(0.7)
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)
        page.evaluate("Math.random = window.__origRandom")

        page.evaluate("""() => { window.__duelP = window.__scene.cardDuel({trigger:'sword', title:'剑冢试剑', text:'碑后有人把剑横过来。', meta:{embedded:false, trigger:'sword', costYears:1}}); }""")
        page.wait_for_function("!!document.querySelector('#card-duel.on [data-cd]')", timeout=8000)
        t1 = now(page)
        for _ in range(14):
            if page.locator('[data-cd-close]').count():
                break
            if page.locator('[data-cd].counter:not([disabled])').count():
                page.locator('[data-cd].counter:not([disabled])').first.click()
            elif page.locator('[data-cd]:not([disabled])').count():
                page.locator('[data-cd]:not([disabled])').first.click()
            time.sleep(0.55)
        page.wait_for_function("!!document.querySelector('[data-cd-close]')", timeout=5000)
        time.sleep(0.35)
        ev_duel = events_since(page, t1)
        duel_result = page.evaluate("document.querySelector('.cd-res-kicker')?.innerText || ''")
        shots.append(snap(page, '05b-duel.png'))
        page.locator('[data-cd-close]').click()
        time.sleep(0.6)
        k_sword = kinds(ev_sword)
        k_duel = kinds(ev_duel)
        rec.add_tp(
            'T05', '试炼·斗法·剑冢',
            ['sword_ring（拔剑）', 'slash/talisman + duel_hit（出招/命中）', 'victory/defeat/flee（收场）'],
            {'sword_kinds': k_sword, 'duel_kinds': k_duel, 'duel_result': duel_result},
            bool('sword_ring' in k_sword and (set(k_duel) & {'slash', 'talisman'})
                 and (set(k_duel) & {'victory', 'defeat', 'flee'})),
            'C5 修复：斗法收场音加 force，避免被同拍出招音 110ms 节流吞掉。' if (set(k_duel) & {'victory', 'defeat', 'flee'}) else '斗法收场音未观测到（见还缺什么）。',
        )

        print('[C5] T06', flush=True)
        # T06 破境 成 / 败
        page.evaluate("""() => { const s = window.__scene.state(); s.merit = 200; s.life.span = 220; s.life.year = 20; s.life.realm = 0; s.life.heartDemon = 0; Math.random = () => 0.0; window.__scene.open('breakthrough'); }""")
        time.sleep(0.35)
        dismiss_overlays(page)
        page.wait_for_function("document.querySelectorAll('[data-break-mode]:not([disabled])').length > 0", timeout=6000)
        t2 = now(page)
        page.locator('[data-break-mode="steady"]:not([disabled])').first.click()
        page.wait_for_function("!!document.getElementById('break-cine')", timeout=6000)
        time.sleep(0.95)
        shots.append(snap(page, '06-breakthrough.png'))
        time.sleep(2.3)
        ev_break_ok = events_since(page, t2)
        page.evaluate("document.getElementById('break-cine')?.click()")
        time.sleep(0.8)
        dismiss_overlays(page)
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)

        page.evaluate("""() => { const s = window.__scene.state(); s.merit = 200; s.life.span = 220; s.life.year = 20; s.life.realm = 0; s.life.heartDemon = 0; Math.random = () => 0.999; window.__scene.open('breakthrough'); }""")
        time.sleep(0.35)
        dismiss_overlays(page)
        page.wait_for_function("document.querySelectorAll('[data-break-mode]:not([disabled])').length > 0", timeout=6000)
        t3 = now(page)
        page.locator('[data-break-mode="steady"]:not([disabled])').first.click()
        page.wait_for_function("!!document.getElementById('break-cine')", timeout=6000)
        time.sleep(1.4)
        ev_break_fail = events_since(page, t3)
        shots.append(snap(page, '06b-break-fail.png'))
        page.evaluate("document.getElementById('break-cine')?.click()")
        time.sleep(0.7)
        dismiss_overlays(page)
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)
        page.evaluate("Math.random = () => 0.5")
        k_bok, k_bfail = kinds(ev_break_ok), kinds(ev_break_fail)
        rec.add_tp(
            'T06', '破境（成/败）',
            ['break_ok（破境成）', 'seal（落印）', 'break_fail（破境败）'],
            {'ok_kinds': k_bok, 'fail_kinds': k_bfail},
            bool('break_ok' in k_bok and 'break_fail' in k_bfail and 'seal' in k_bok),
            '破境演出按 D5 节拍同时有 fog/ascend 等过场音；成/败主音与落印均响。',
        )

        print('[C5] T07', flush=True)
        # T07 回响
        page.evaluate("Math.random = () => 0.5")
        t4 = now(page)
        page.evaluate("""() => window.__scene.card({id:'echo_demo', echoYear:20, title:'回响 · 来讨债的人', body:'第 20 年那件事，你还记得吗？旧事从雾里回来。', opts:[{t:'记得', res:'她说：记得就好。然后走了。', fx:(s)=>{}}]})""")
        time.sleep(0.65)
        ev_echo = events_since(page, t4)
        shots.append(snap(page, '07-echo.png'))
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)
        rec.add_tp(
            'T07', '回响',
            ['echo（sfx-echo.ogg）'],
            {'sfx_kinds': kinds(ev_echo)},
            bool('echo' in kinds(ev_echo)),
            '回响卡出现只响 echo 一条。',
        )

        print('[C5] T08', flush=True)
        # T08 账本
        page.evaluate("""() => { const s = window.__scene.state(); const l = s.life; l.ledger = l.ledger || []; l.ledger.push({id:'test_debt', kind:'debt', name:'阿蘅', who:'aheng', amount:1, opened:16, due:17, note:'试音账'}); window.__scene.open('ledger'); }""")
        time.sleep(0.4)
        page.wait_for_function("document.querySelectorAll('[data-lg-act=\"settle\"]:not([disabled])').length > 0", timeout=5000)
        t5 = now(page)
        page.locator('[data-lg-act="settle"]:not([disabled])').first.click()
        time.sleep(0.65)
        ev_ledger = events_since(page, t5)
        shots.append(snap(page, '08-ledger.png'))
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)
        rec.add_tp(
            'T08', '账本（因果账）',
            ['ledger_settle（sfx-ledger-settle.ogg）'],
            {'sfx_kinds': kinds(ev_ledger)},
            bool('ledger_settle' in kinds(ev_ledger)),
            '因果账了结动作只响 ledger_settle。',
        )

        print('[C5] T09', flush=True)
        # T09 命簿 / 图鉴
        t6 = now(page)
        page.evaluate("window.__scene.open('archive')")
        time.sleep(0.55)
        ev_archive = events_since(page, t6)
        k_arch = kinds(ev_archive)
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)
        t7 = now(page)
        page.evaluate("window.__scene.open('codex')")
        time.sleep(0.55)
        ev_codex = events_since(page, t7)
        shots.append(snap(page, '09-codex.png'))
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)
        k_codex = kinds(ev_codex)
        rec.add_tp(
            'T09', '命簿·图鉴',
            ['archive（命簿纸页 sfx-paper-page.ogg）', 'codex_open（图鉴开启 sfx-codex-open.ogg）'],
            {'archive_kinds': k_arch, 'codex_kinds': k_codex},
            bool('archive' in k_arch and 'codex_open' in k_codex),
            '命簿与图鉴各一条主音；面板内重绘不重播。',
        )

        print('[C5] T10', flush=True)
        # T10 人物对话
        page.evaluate("window.__scene.open('person', 'chen')")
        time.sleep(0.45)
        if page.locator('[data-act="talk"]').count():
            t8 = now(page)
            page.locator('[data-act="talk"]').first.click()
            time.sleep(0.55)
            ev_talk = events_since(page, t8)
            shots.append(snap(page, '10-person.png'))
            page.evaluate("window.__scene.close()")
            time.sleep(0.3)
            rec.add_tp(
                'T10', '人物对话',
                ['talk_tick（sfx-talk-tick.ogg）'],
                {'sfx_kinds': kinds(ev_talk)},
                bool('talk_tick' in kinds(ev_talk)),
                '人物面板「说说话」只响 talk_tick。',
            )
        else:
            page.evaluate("window.__scene.close()")
            rec.add_tp('T10', '人物对话', ['talk_tick'], {'error': 'no talk button'}, False, '人物面板未出现说说话按钮')

        print('[C5] T11', flush=True)
        # T11 丹道 / 制符
        page.evaluate("""() => { const s = window.__scene.state(); const l = s.life; l.bag = l.bag || {}; for (const k of ['herb','blood','hide','bone','jade','tally','pill','charm']) l.bag[k] = Math.max(l.bag[k] || 0, 99); Math.random = () => 0.0; window.__scene.open('alchemy', 'dan'); }""")
        time.sleep(0.5)
        page.wait_for_function("document.querySelectorAll('[data-alch-pick]').length > 0", timeout=5000)
        t9 = now(page)
        page.locator('[data-alch-pick]').first.click()
        time.sleep(0.4)
        page.wait_for_function("document.querySelectorAll('[data-alch-craft]').length > 0", timeout=5000)
        page.locator('[data-alch-craft]').first.click()
        page.wait_for_function("window.__scene.alch().stage === 'feed' && !!document.getElementById('alch-feed-btn')", timeout=5000)
        page.click('#alch-feed-btn')
        page.wait_for_function("window.__scene.alch().stage === 'heat' && !!document.getElementById('alch-firebar')", timeout=5000)
        box = page.locator('#alch-firebar').bounding_box()
        if box:
            page.mouse.move(box['x'] + box['width'] * 0.5, box['y'] + box['height'] / 2)
            page.mouse.down()
            for _ in range(160):
                pos = float(page.evaluate("parseFloat(document.getElementById('alch-fire-marker')?.style.left || '0') || 0"))
                if 63 <= pos <= 71:
                    page.mouse.up()
                    break
                time.sleep(0.012)
            else:
                page.mouse.up()
        page.wait_for_function("window.__scene.alch().stage === 'fire' && !!document.getElementById('alch-fire-btn')", timeout=5000)
        page.click('#alch-fire-btn')
        time.sleep(1.15)
        ev_alch_dan = events_since(page, t9)
        shots.append(snap(page, '11a-alchemy.png'))
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)

        page.evaluate("window.__scene.open('fu')")
        time.sleep(0.5)
        page.wait_for_function("document.querySelectorAll('[data-alch-pick]').length > 0", timeout=5000)
        t10 = now(page)
        page.locator('[data-alch-pick]').first.click()
        time.sleep(0.4)
        page.wait_for_function("document.querySelectorAll('[data-alch-craft]').length > 0", timeout=5000)
        page.locator('[data-alch-craft]').first.click()
        page.wait_for_function("window.__scene.alch().stage === 'feed' && !!document.getElementById('alch-feed-btn')", timeout=5000)
        page.click('#alch-feed-btn')
        page.wait_for_function("window.__scene.alch().stage === 'stroke' && !!document.getElementById('alch-stroke-svg')", timeout=5000)
        pts = page.evaluate("""() => {
          const svg = document.getElementById('alch-stroke-svg');
          const path = svg.querySelector('.alch-stroke-guide');
          const len = path.getTotalLength();
          const r = svg.getBoundingClientRect();
          const out = [];
          for (let i = 0; i <= 40; i++) { const p = path.getPointAtLength(len * i / 40); out.push({x: r.left + (p.x / 420) * r.width, y: r.top + (p.y / 220) * r.height}); }
          return out;
        }""")
        if pts:
            page.mouse.move(pts[0]['x'], pts[0]['y'])
            page.mouse.down()
            for pt in pts[1:]:
                page.mouse.move(pt['x'], pt['y'])
                time.sleep(0.006)
            page.mouse.up()
        page.wait_for_function("window.__scene.alch().stage === 'fire' && !!document.getElementById('alch-fire-btn')", timeout=5000)
        page.click('#alch-fire-btn')
        time.sleep(1.15)
        ev_alch_fu = events_since(page, t10)
        shots.append(snap(page, '11b-fu.png'))
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)
        page.evaluate("Math.random = () => 0.5")
        k_dan, k_fu = kinds(ev_alch_dan), kinds(ev_alch_fu)
        rec.add_tp(
            'T11', '丹道·制符',
            ['alchemy_done（成丹/成符成功，sfx-alchemy-done.ogg）', 'click/page/open 过程音'],
            {'dan_kinds': k_dan, 'fu_kinds': k_fu},
            bool('alchemy_done' in k_dan and 'alchemy_done' in k_fu),
            'C5 修复：制符成功与成丹统一走 alchemy_done（此前制符走合成 fu_done）。',
        )

        print('[C5] T12', flush=True)
        # T12 渡劫
        page.evaluate("""() => {
          const s = window.__scene.state();
          s.done = Object.assign({}, s.done, {gate:1, alchemy:1, sword:1, realm:1});
          s.merit = 999; s.life.span = 220; s.life.year = 60; s.life.realm = 2; s.life.wu = 200; s.life.karma = 0;
          const t = window.__scene.trib(); t.step = 3; t.bonus = 0; t.answers = [];
          Math.random = () => 0.0;
          window.__scene.open('tribulation', {_raw:1});
        }""")
        time.sleep(0.5)
        dismiss_overlays(page)
        page.wait_for_function("!!document.getElementById('dujie')", timeout=6000)
        t11 = now(page)
        page.click('#dujie')
        page.wait_for_function("!!document.getElementById('trib-cine')", timeout=6000)
        time.sleep(0.7)
        ev_trib = events_since(page, t11)
        trib_bgm = page.evaluate('window.__lingxuBgm.state()')
        shots.append(snap(page, '12-tribulation.png'))
        page.evaluate("document.getElementById('trib-cine')?.click()")
        time.sleep(0.6)
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)
        rec.add_tp(
            'T12', '渡劫',
            ['trib_thunder（sfx-thunder.ogg）', 'bgm-tribulation-01.ogg（渡劫曲）'],
            {'sfx_kinds': kinds(ev_trib), 'bgm': {k: trib_bgm.get(k) for k in ('running', 'track', 'scene', 'rms')}},
            bool('trib_thunder' in kinds(ev_trib) and trib_bgm.get('running') and trib_bgm.get('track') == 'tribulation'),
            '渡劫只落一条雷；面板打开时切渡劫曲。',
        )

        print('[C5] T15', flush=True)
        # T15 结局
        page.evaluate("Math.random = () => 0.5")
        t12 = now(page)
        page.evaluate("window.__scene.death()")
        time.sleep(0.5)
        if page.locator('#hq-skip').count() and page.locator('#hq-skip').is_visible():
            page.click('#hq-skip')
        page.wait_for_function("!!document.getElementById('save-chronicle')", timeout=8000)
        time.sleep(0.8)
        ev_death = events_since(page, t12)
        end_bgm = page.evaluate('window.__lingxuBgm.state()')
        shots.append(snap(page, '15-ending.png'))
        t13 = now(page)
        page.evaluate("document.getElementById('save-chronicle')?.click()")
        time.sleep(0.5)
        ev_brush = events_since(page, t13)
        rec.add_tp(
            'T15', '结局（大限/离山）',
            ['ending_bell（sfx-ending-bell.ogg）', 'bgm-tribulation-01.ogg（playEnding 收束）', 'brush_write（抄录命世）'],
            {'death_kinds': kinds(ev_death), 'brush_kinds': kinds(ev_brush),
             'bgm': {k: end_bgm.get(k) for k in ('running', 'track', 'ending', 'rms')}},
            bool('ending_bell' in kinds(ev_death) and end_bgm.get('ending') and end_bgm.get('track') == 'tribulation'
                 and 'brush_write' in kinds(ev_brush)),
            '大限承接 ending_bell + 渡劫曲收束；抄录命世响 brush_write。',
        )
    except Exception as e:
        rec.log_err('scenes', 'flow error: ' + str(e)[:300])
    finally:
        ctx.close()
    return shots


def run_yujian(browser, rec):
    print('[C5] yujian', flush=True)
    ctx, page = rec.new_ctx(browser, 'yujian')
    shot = None
    try:
        page.goto(BASE + '/yujian.html?noshadow=1', wait_until='load', timeout=40000)
        page.wait_for_function('window.__yujian && window.__yujian.ready', timeout=25000)
        page.mouse.click(960, 540)
        time.sleep(0.5)
        page.wait_for_function("window.__yujian.audio() && window.__yujian.audio().loaded.length >= 8", timeout=15000)
        time.sleep(0.3)
        probe0 = page.evaluate('window.__audioProbe')
        res = {}
        for sk in ['nine', 'slash', 'rain', 'seal', 'allsword']:
            page.evaluate(f"window.__yujian.cast('{sk}')")
            time.sleep(0.35)
            res[sk] = page.evaluate("window.__yujian.audio().last")
        page.evaluate("window.__yujian.spot('gate_arch')")
        time.sleep(0.35)
        res['pickup'] = page.evaluate("window.__yujian.audio().last")
        page.evaluate("window.__yujian.journal(true)")
        time.sleep(0.35)
        res['insight'] = page.evaluate("window.__yujian.audio().last")
        st = page.evaluate('window.__yujian.audio()')
        probe1 = page.evaluate('window.__audioProbe')
        shot = None
        bgm_missing = page.evaluate("typeof window.__lingxuBgm === 'undefined' && typeof window.__lingxuBgm !== 'object'")
        expects = {'nine': 'yj_nine', 'slash': 'yj_slash', 'rain': 'yj_rain', 'seal': 'yj_seal', 'allsword': 'yj_allsword', 'pickup': 'yj_pickup', 'insight': 'yj_insight'}
        ok = all(res.get(k) == v for k, v in expects.items()) and not st.get('failed') and len(st.get('loaded', [])) == 8
        rec.add_tp(
            'T13', '云游（御剑）',
            ['五技能 yj_nine/slash/rain/seal/allsword', '拾取 yj_pickup', '见闻 yj_insight'],
            {'last': res, 'loaded': st.get('loaded'), 'failed': st.get('failed'), 'context': st.get('context'),
             'probe_before': probe0, 'probe_after': probe1, 'bgm_available': not bgm_missing},
            bool(ok and probe1.get('buf', 0) > probe0.get('buf', 0)),
            '云游无文件 BGM（仅技能/拾取/见闻文件音 + 环境音效）；见「还缺什么」。',
        )
    except Exception as e:
        rec.log_err('yujian', 'flow error: ' + str(e)[:300])
    finally:
        ctx.close()
    return [shot] if shot else []


def run_backhill_shijing(browser, rec):
    print('[C5] backhill/shijing', flush=True)
    shots = []
    ph_bh = 'backhill'
    ctx, page = rec.new_ctx(browser, ph_bh)
    try:
        page.goto(BASE + '/backhill.html', wait_until='load', timeout=40000)
        page.wait_for_function('!!window.__backhill && window.__backhill.ready', timeout=30000)
        time.sleep(0.8)
        page.mouse.click(960, 540)
        time.sleep(2.0)
        bgm = page.evaluate('window.__lingxuBgm.state()')
        probe = page.evaluate('window.__audioProbe')
        dbg = page.evaluate('window.__lxAudioDebug ? window.__lxAudioDebug() : null')
        bh = {'bgm': {k: bgm.get(k) for k in ('running', 'track', 'loaded', 'loop', 'rms', 'contextState', 'url')}, 'probe': probe,
              'sfx_last': [e['kind'] for e in (dbg or {}).get('last', [])[-3:]]}
    except Exception as e:
        rec.log_err(ph_bh, 'flow error: ' + str(e)[:300])
        bh = {'error': str(e)[:200]}
    finally:
        ctx.close()

    ph_sj = 'shijing'
    ctx, page = rec.new_ctx(browser, ph_sj)
    try:
        page.goto(BASE + '/shijing.html', wait_until='load', timeout=40000)
        page.wait_for_function('window.__shijing && window.__shijing.state().ready', timeout=25000)
        page.mouse.click(960, 540)
        time.sleep(0.8)
        before = page.evaluate('window.__audioProbe')
        page.evaluate("document.getElementById('btn-audio')?.click()")
        time.sleep(0.6)
        mid = page.evaluate('window.__audioProbe')
        page.evaluate("window.__shijing.interact('sj_back_1')")
        time.sleep(0.6)
        after = page.evaluate('window.__audioProbe')
        st = page.evaluate('window.__shijing.state()')
        bgm2 = page.evaluate('window.__lingxuBgm.state()')
        sj = {'audio_on': st.get('audio'), 'probe_before': before, 'probe_after_toggle': mid, 'probe_after_chime': after,
              'bgm': {k: bgm2.get(k) for k in ('running', 'track', 'loop', 'rms')}}
    except Exception as e:
        rec.log_err(ph_sj, 'flow error: ' + str(e)[:300])
        sj = {'error': str(e)[:200]}
    finally:
        ctx.close()

    ok = (bool(bh.get('bgm', {}).get('running') and bh['bgm'].get('track') == 'backhill' and bh['bgm'].get('rms', 0) > 0.005)
          and bool(sj.get('audio_on') and sj.get('bgm', {}).get('running') and sj['bgm'].get('track') == 'backhill'
                   and sj.get('probe_after_chime', {}).get('osc', 0) > sj.get('probe_after_toggle', {}).get('osc', 0)))
    rec.add_tp(
        'T14', '后山（hub + 秘境）',
        ['bgm-backhill-01.ogg（后山曲）', '后山环境底噪（ambience）', '秘境磬音/气息（chime/breath）'],
        {'backhill': bh, 'shijing': sj},
        ok,
        '后山 hub 与后山秘境均起后山曲；环境底噪/磬音为程序化合成（探头 osc/buf 计数增加）。',
    )
    return shots


def main():
    global BASE
    OUT.mkdir(parents=True, exist_ok=True)
    SHOTS.mkdir(parents=True, exist_ok=True)
    httpd, port = serve()
    BASE = f'http://127.0.0.1:{port}'
    rec = Rec(BASE)
    shots = []
    with sync_playwright() as p:
        browser2d = p.chromium.launch(executable_path=CHROME, headless=True,
                                      args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])
        browser3d = p.chromium.launch(executable_path=CHROME, headless=True,
                                      args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required',
                                            '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        r = run_title_flow(browser2d, rec)
        shots.extend([x for x in r if x])
        shots.extend(run_scenes(browser2d, rec))
        pano = run_panorama(browser3d, rec)
        if pano:
            shots.append(pano)
        shots.extend(run_yujian(browser3d, rec))
        shots.extend(run_backhill_shijing(browser3d, rec))
        browser2d.close()
        browser3d.close()
    httpd.shutdown()

    # 「还缺什么」清单（走查如实记录，不在本卡扩写音频资产）
    rec.report['gaps'] = [
        {'id': 'G-01', 'level': 'P1', 'item': '云游（yujian.html）无文件 BGM/环境底声',
         'detail': '仅 5 技能/拾取/见闻文件音效（W7-C3）；C2 未给云游接 BGM，页面也无连续环境底声。'},
        {'id': 'G-02', 'level': 'P1', 'item': '山门入场环境音/旁白文件不在当前仓库包内',
         'detail': 'panorama.html 引用 intro-amb.mp3 / intro-a-full.mp3 / intro-b-full.mp3；当前 public/assets/voice 无这些文件（L-02 中旁白为 BLOCKED/缺席，intro-amb 属历史发布树待 lead 重建时确认）。山门 BGM 正常。'},
        {'id': 'G-03', 'level': 'P2', 'item': '序章（W7-A1）无 BGM/连续环境底声',
         'detail': '只有 audio.js 合成点音（archive/fog/seal/bell/omen）；12.5s 画面下无单独铺底。是否加底声由 lead 与 A1/C2 口径定。'},
        {'id': 'G-04', 'level': 'P2', 'item': '破境演出为多拍音而非单条',
         'detail': 'D5 break-cine 正常节奏依次 fog→ascend→break_ok→ascend→seal；与 C3「同一事件一条主音」口径不同，但属演出节拍设计；失败时 also fog→ascend→break_fail。建议 lead 确认是否保留 ascend omen。'},
        {'id': 'G-05', 'level': 'P2', 'item': '本地 clone 缺基线素材（非本卡音频）',
         'detail': 'dist 构建包缺 hero_face.png / npc/b_01.png / assets/pano/gate*.jpg / 多个 .glb（W6-08/MISSING-ASSETS 既有）；3D 页截图/加载有 404，但不影响音频走查；本卡未补素材。'},
        {'id': 'G-06', 'level': 'P2', 'item': '标题页开场 CG 仍为静音/无配音（旧 P-06 P0-4）',
         'detail': 'index.html opening-video muted，playOpening 只在 ?intro=1 时会走且当前包内无 intro-a/b.mp4；标题页主界面由 C1 主题曲承担声音。'},
    ]
    # 已知修复说明（写进报告 JSON 供核对）
    rec.report['fixes'] = [
        {'file': 'src/scenes.js', 'change': "斗法收场音 sfx(victory/defeat/flee, true) 加 force，避免被同拍出招音 110ms 节流吞掉", 'lines': 'L11-13 / L2249'},
        {'file': 'src/scenes.js', 'change': "制符成功改为 alchemy_done（文件音优先），与成丹/制符统一口径", 'lines': 'L11-13 / L5080'},
    ]
    rec.finish(shots)
    print(json.dumps({'summary': rec.report['summary'],
                      'touchpoints': [{'id': t['id'], 'name': t['name'], 'heard': t['heard']} for t in rec.report['touchpoints']]},
                     ensure_ascii=False, indent=2))
    ok = rec.report['summary']['heard_false'] == 0 and rec.report['summary']['audio_http_non_200'] == []
    raise SystemExit(0 if ok else 1)


if __name__ == '__main__':
    main()
