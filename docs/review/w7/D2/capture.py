#!/usr/bin/env python3
"""W7-D2 云游斗法点 · 证据采集（真实 Chromium + 截图 + 录屏 + 实测 JSON）

用法（需先 `npm run build:all` 生成 dist）：
    python3 docs/review/w7/D2/capture.py
    python3 docs/review/w7/D2/capture.py --video

说明：
- 无头 SwiftShader 下 3D 场景只有约 0.3–1.6 fps；时间轴用页面内置调试口
  `__yujian.sim(dt)` 以固定 1/30 步长推进，输入仍走真实键盘/鼠标事件
  （page.keyboard.press('Space') / page.mouse.click）。
- 产出：
    docs/review/w7/D2/*.png
    docs/review/w7/D2/videos/*.mp4（--video）
    docs/review/w7/D2/browser-evidence.json
"""
import os
import sys
import json
import time
import shutil
import threading
import functools
import http.server
import socketserver
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
DIST = ROOT / 'dist'
VIDEOS = HERE / 'videos'
VIDEOS.mkdir(parents=True, exist_ok=True)
TMP_VIDEO = HERE / 'videos' / '_raw'
TMP_VIDEO.mkdir(parents=True, exist_ok=True)

PORT = int(os.environ.get('D2_PORT', '4182'))
BASE = f'http://127.0.0.1:{PORT}'
CHROME = '/opt/google/chrome/chrome'
VIDEO_ONLY = '--video-only' in sys.argv
DO_VIDEO = '--video' in sys.argv or VIDEO_ONLY
DO_STILLS = not VIDEO_ONLY

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

class ReuseServer(socketserver.TCPServer):
    allow_reuse_address = True

httpd = ReuseServer(('127.0.0.1', PORT), functools.partial(QuietHandler, directory=str(DIST)))
threading.Thread(target=httpd.serve_forever, daemon=True).start()

EVIDENCE = {
    'target': 'W7-D2 云游斗法点',
    'baseUrl': BASE,
    'note': '无头 SwiftShader 3D 帧率低；时间轴用 __yujian.sim(1/30 固定步长) 推进，输入用真实键盘/鼠标事件。',
    'scenarios': [],
    'degrade': {},
    'video': {},
}


def log(*a):
    print(*a, flush=True)


def save_evidence():
    (HERE / 'browser-evidence.json').write_text(json.dumps(EVIDENCE, ensure_ascii=False, indent=2), encoding='utf-8')


def open_page(browser, w, h, prefs=None, record_dir=None):
    ctx_kwargs = {'viewport': {'width': w, 'height': h}}
    if record_dir:
        ctx_kwargs['record_video_dir'] = str(record_dir)
        ctx_kwargs['record_video_size'] = {'width': w, 'height': h}
    ctx = browser.new_context(**ctx_kwargs)
    ctx.set_default_timeout(30000)
    if prefs is not None:
        script = "(() => { try { localStorage.setItem('lingxu.settings.v1', %s); } catch {} })();" % json.dumps(json.dumps(prefs, ensure_ascii=False))
        ctx.add_init_script(script)
    page = ctx.new_page()
    rec = {'pageerrors': [], 'consoleErrors': [], 'failed': []}
    page.on('pageerror', lambda e: rec['pageerrors'].append(str(e)))
    page.on('console', lambda m: rec['consoleErrors'].append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: rec['failed'].append({'status': r.status, 'url': r.url}) if r.status >= 400 else None)
    page.goto(f'{BASE}/yujian.html', wait_until='domcontentloaded')
    page.wait_for_function('window.__yujian && window.__yujian.ready', timeout=60000)
    page.wait_for_timeout(150)
    return ctx, page, rec


def measure_ui(page):
    return page.evaluate("""() => {
      const panel = document.querySelector('.duel-panel');
      const r = panel ? panel.getBoundingClientRect() : null;
      const vw = innerWidth, vh = innerHeight;
      const cs = (sel) => {
        const e = document.querySelector(sel);
        if (!e) return null;
        const s = getComputedStyle(e);
        return { animation: s.animationName, transform: s.transform, transition: s.transitionDuration, opacity: s.opacity };
      };
      const duel = document.getElementById('duel');
      return {
        viewport: [vw, vh],
        scrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
        overflowX: document.documentElement.scrollWidth > innerWidth,
        panelRect: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null,
        panelAreaPct: r ? +((r.width * r.height) / (vw * vh) * 100).toFixed(2) : null,
        panelPointerEvents: panel ? getComputedStyle(panel).pointerEvents : null,
        duelClass: duel ? duel.className : null,
        reduced: duel ? duel.dataset.reduced : null,
        phase: duel ? duel.dataset.phase : null,
        zone: duel ? duel.dataset.zone : null,
        roundText: document.getElementById('duel-round')?.textContent || '',
        cueText: document.getElementById('duel-cue')?.textContent || '',
        lineText: document.getElementById('duel-line')?.textContent || '',
        resTitle: document.getElementById('duel-res-title')?.textContent || '',
        resText: document.getElementById('duel-res-text')?.textContent || '',
        reward: document.getElementById('duel-res-reward')?.textContent || '',
        aim: cs('#duel-ring .duel-aim'),
        core: cs('#duel-ring .duel-core'),
        keysHidden: document.getElementById('duel-keys')?.hidden ?? null,
        resultHidden: document.getElementById('duel-result')?.hidden ?? null,
        actionsHidden: document.getElementById('duel-actions')?.hidden ?? null,
        retryText: document.getElementById('duel-retry')?.textContent || '',
      };
    }""")


def advance_to_hittable(page):
    return page.evaluate("""() => {
      for (let i = 0; i < 500; i++) {
        const info = window.__yujian.duelInfo();
        if (!info) return null;
        if (info.phase === 'result') return info;
        const r = info.round - 1;
        if (info.inWindow && !info.hitRounds[r]) return info;
        window.__yujian.sim(0.05);
      }
      return window.__yujian.duelInfo();
    }""")


def advance_to_result(page):
    return page.evaluate("""() => {
      for (let i = 0; i < 700; i++) {
        const info = window.__yujian.duelInfo();
        if (!info) return null;
        if (info.phase === 'result') return info;
        window.__yujian.sim(0.05);
      }
      return window.__yujian.duelInfo();
    }""")


def hit_input(page, w, h, mode):
    if mode == 'click':
        page.mouse.click(int(w * 0.5), int(h * 0.34))
    elif mode == 'mixed':
        page.mouse.click(int(w * 0.5), int(h * 0.34))
    else:
        page.keyboard.press('Space')
    return page.evaluate('window.__yujian.duelInfo()')


def start_duel_at(page, duel_id):
    at = page.evaluate('(id) => window.__yujian.gotoDuel(id)', duel_id)
    page.wait_for_timeout(120)
    prompt = page.evaluate("() => ({ text: document.getElementById('prompt').textContent, shown: document.getElementById('prompt').classList.contains('show') })")
    return at, prompt


def play_win(page, w, h, input_mode='space', shot_window=None, shot_win=None, on_window=None):
    hits = []
    for n in range(3):
        info = advance_to_hittable(page)
        if on_window:
            on_window(n, info)
        if shot_window and n == 0:
            page.screenshot(path=str(shot_window))
        mode = input_mode
        if input_mode == 'mixed':
            mode = 'space' if n == 1 else 'click'
        st = hit_input(page, w, h, mode)
        hits.append({
            'n': n + 1,
            'input': mode,
            'elapsedMs': st['elapsedMs'],
            'round': st['round'],
            'phase': st['phase'],
            'hits': st['hits'],
            'hitRounds': st['hitRounds'],
        })
        page.wait_for_timeout(60)
    res = advance_to_result(page)
    if shot_win:
        page.wait_for_timeout(120)
        page.screenshot(path=str(shot_win))
    return hits, res


def click_selector(page, sel):
    """真实鼠标点击：避开 Playwright 稳定性轮询在慢帧率下超时。"""
    box = page.evaluate("""(sel) => {
      const e = document.querySelector(sel);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height };
    }""", sel)
    if not box:
        return None
    page.mouse.click(box['x'], box['y'])
    return box


def close_duel(page):
    page.evaluate("() => window.__yujian.closeDuel && window.__yujian.closeDuel()")
    page.wait_for_timeout(80)


def run_viewport(browser, w, h, label):
    ctx, page, rec = open_page(browser, w, h)
    data = {'viewport': [w, h], 'zones': [], 'rec': rec}
    # gate: prompt → fail → retry → win (Space)
    at, prompt = start_duel_at(page, 'gate')
    page.screenshot(path=str(HERE / f'{label}-01-gate-approach.png'))
    ui_prompt = measure_ui(page)
    page.keyboard.press('Space')
    page.wait_for_timeout(80)
    info0 = page.evaluate('window.__yujian.duelInfo()')
    w_info = advance_to_hittable(page)
    page.wait_for_timeout(100)
    page.screenshot(path=str(HERE / f'{label}-02-gate-window.png'))
    ui_window = measure_ui(page)
    fail_res = advance_to_result(page)
    page.wait_for_timeout(120)
    page.screenshot(path=str(HERE / f'{label}-03-gate-fail.png'))
    ui_fail = measure_ui(page)
    # 真实鼠标点击「再战一场」
    retry_box = click_selector(page, '#duel-retry')
    page.wait_for_timeout(120)
    retry_info = page.evaluate('window.__yujian.duelInfo()')
    if retry_info and retry_info.get('phase') == 'result':
        page.evaluate("document.getElementById('duel-retry').click()")
        page.wait_for_timeout(120)
        retry_info = page.evaluate('window.__yujian.duelInfo()')
    hits, win_res = play_win(page, w, h, 'space', shot_win=HERE / f'{label}-04-gate-win.png')
    page.wait_for_timeout(100)
    ui_win = measure_ui(page)
    save1 = page.evaluate("() => JSON.parse(localStorage.getItem('lingxu.yujian.v1') || 'null')")
    close_duel(page)
    data['zones'].append({
        'zone': 'gate', 'duelId': at['id'], 'prompt': prompt, 'start': info0,
        'firstWindow': w_info, 'fail': {k: fail_res.get(k) for k in ('outcome', 'hits', 'misses', 'elapsedMs')},
        'failUi': ui_fail, 'retry': {'phase': retry_info['phase'], 'attempts': retry_info['attempts'], 'box': retry_box},
        'hits': hits, 'win': {k: win_res.get(k) for k in ('outcome', 'hits', 'misses', 'elapsedMs', 'firstWin')},
        'uiPrompt': ui_prompt, 'uiWindow': ui_window, 'uiWin': ui_win,
    })

    # sword: 左键命中（指向要求：空格/左键）
    at2, prompt2 = start_duel_at(page, 'sword')
    page.keyboard.press('Space')
    w2 = advance_to_hittable(page)
    page.wait_for_timeout(100)
    page.screenshot(path=str(HERE / f'{label}-05-sword-window.png'))
    hits2, win2 = play_win(page, w, h, 'click', shot_win=HERE / f'{label}-06-sword-win.png')
    close_duel(page)
    data['zones'].append({
        'zone': 'sword', 'duelId': at2['id'], 'prompt': prompt2,
        'window': w2, 'hits': hits2,
        'win': {k: win2.get(k) for k in ('outcome', 'hits', 'misses', 'elapsedMs', 'firstWin')},
    })

    # backhill: 空格/左键混合
    at3, prompt3 = start_duel_at(page, 'backhill')
    page.keyboard.press('Space')
    w3 = advance_to_hittable(page)
    page.wait_for_timeout(100)
    page.screenshot(path=str(HERE / f'{label}-07-backhill-window.png'))
    hits3, win3 = play_win(page, w, h, 'mixed', shot_win=HERE / f'{label}-08-backhill-win.png')
    close_duel(page)
    data['zones'].append({
        'zone': 'backhill', 'duelId': at3['id'], 'prompt': prompt3,
        'window': w3, 'hits': hits3,
        'win': {k: win3.get(k) for k in ('outcome', 'hits', 'misses', 'elapsedMs', 'firstWin')},
    })

    data['wins'] = page.evaluate('window.__yujian.duelWins()')
    data['save'] = page.evaluate("() => JSON.parse(localStorage.getItem('lingxu.yujian.v1') || 'null')")
    data['saveKeysTouched'] = page.evaluate("() => Object.keys(localStorage).sort()")
    data['mainSavePresent'] = page.evaluate("() => localStorage.getItem('lingxu.save.v1')")
    ctx.close()
    return data


def run_degrade(browser, w, h, label, prefs):
    ctx, page, rec = open_page(browser, w, h, prefs=prefs)
    _, prompt = start_duel_at(page, 'gate')
    page.keyboard.press('Space')
    advance_to_hittable(page)
    page.wait_for_timeout(100)
    shot = HERE / f'{label}-{ "reduced" if prefs.get("reduceMotion") else "low" }-window.png'
    page.screenshot(path=str(shot))
    ui = measure_ui(page)
    hits, res = play_win(page, w, h, 'space')
    renderer = page.evaluate("() => ({ pixelRatio: window.__yujian._renderer.getPixelRatio(), shadow: window.__yujian.state.shadow })")
    out = {
        'viewport': [w, h], 'prefs': prefs,
        'info': hits[-1] if hits else None,
        'final': {k: res.get(k) for k in ('outcome', 'hits', 'misses', 'elapsedMs', 'reduced')},
        'ui': ui, 'renderer': renderer,
        'rec': rec,
    }
    ctx.close()
    return out


def run_video(browser, w, h, label):
    ctx, page, rec = open_page(browser, w, h, record_dir=TMP_VIDEO)
    start_duel_at(page, 'gate')
    page.wait_for_timeout(300)
    page.keyboard.press('Space')
    page.wait_for_timeout(300)
    hits = []
    for n in range(3):
        advance_to_hittable(page)
        page.wait_for_timeout(700)
        mode = 'click' if n == 1 else 'space'
        hit_input(page, w, h, mode)
        hits.append({'n': n + 1, 'mode': mode})
        page.wait_for_timeout(450)
    advance_to_result(page)
    page.wait_for_timeout(1500)
    page.screenshot(path=str(HERE / f'{label}-09-video-end.png'))
    page.close()
    ctx.close()
    webms = sorted(TMP_VIDEO.glob('*.webm'), key=lambda p: p.stat().st_mtime)
    src = webms[-1] if webms else None
    out = {'viewport': [w, h], 'hits': hits, 'source': str(src) if src else None}
    if src:
        dst = VIDEOS / f'duel-d2-{label}.mp4'
        raw_probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(src)], capture_output=True, text=True)
        try:
            raw_dur = float(raw_probe.stdout.strip())
        except Exception:
            raw_dur = 0.0
        cmd = ['ffmpeg', '-y', '-i', str(src)]
        trim = {'start': 0.0, 'duration': raw_dur}
        if raw_dur > 60:
            # 无头 SwiftShader 帧率低会拉长停顿；保留尾部斗法段（起势→三剑→结果）≤60s
            keep = 59.5
            start = max(0.0, raw_dur - keep)
            trim = {'start': round(start, 2), 'duration': round(keep, 2)}
            cmd = ['ffmpeg', '-y', '-ss', f'{start:.2f}', '-t', f'{keep}', '-i', str(src)]
        cmd += ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(dst)]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', str(dst)], capture_output=True, text=True)
        out['mp4'] = str(dst)
        out['rawDuration'] = round(raw_dur, 2)
        out['trim'] = trim
        try:
            out['probe'] = json.loads(probe.stdout)
        except Exception:
            out['probe'] = None
    return out


def main():
    ev_file = HERE / 'browser-evidence.json'
    if not DO_STILLS and ev_file.exists():
        try:
            old = json.loads(ev_file.read_text(encoding='utf-8'))
            for k in ('scenarios', 'degrade', 'video'):
                if k in old:
                    EVIDENCE[k] = old[k]
        except Exception:
            pass
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=CHROME, args=['--no-sandbox'])
        if DO_STILLS:
            log('scenario 1440 ...')
            EVIDENCE['scenarios'].append(run_viewport(browser, 1440, 900, '1440'))
            save_evidence()
            log('scenario 390 ...')
            EVIDENCE['scenarios'].append(run_viewport(browser, 390, 844, '390'))
            save_evidence()
            for key, w, h, label, prefs in [
                ('1440-reduced', 1440, 900, '1440', {'reduceMotion': True}),
                ('1440-low', 1440, 900, '1440', {'quality': 'low'}),
                ('390-reduced', 390, 844, '390', {'reduceMotion': True}),
                ('390-low', 390, 844, '390', {'quality': 'low'}),
            ]:
                log('degrade', key, '...')
                EVIDENCE['degrade'][key] = run_degrade(browser, w, h, label, prefs)
                save_evidence()
        if DO_VIDEO:
            log('video 1440 ...')
            EVIDENCE['video']['1440'] = run_video(browser, 1440, 900, '1440')
            save_evidence()
            log('video 390 ...')
            EVIDENCE['video']['390'] = run_video(browser, 390, 844, '390')
            save_evidence()
        browser.close()
    print(json.dumps({
        'scenarios': [{'viewport': s['viewport'], 'wins': s.get('wins')} for s in EVIDENCE['scenarios']],
        'degrade': {k: {'final': v.get('final'), 'pct': (v.get('ui') or {}).get('panelAreaPct'), 'renderer': v.get('renderer')} for k, v in EVIDENCE['degrade'].items()},
        'video': EVIDENCE['video'],
    }, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()
