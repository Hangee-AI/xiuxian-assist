#!/usr/bin/env python3
"""W7-D4 年度行动 2.0 · 证据采集（真实 Chromium 点击 + 截图 + 录屏 + 耗时/遮挡/降级实测）

用法（需先构建 dist/scenes.html + dist/scenes.js + dist/assets）：
    python3 docs/review/w7/D4/capture.py

产出：
    docs/review/w7/D4/shots/*.png
    docs/review/w7/D4/videos/1440-annual-cards-flow.mp4 / 390-annual-cards-flow.mp4
    docs/review/w7/D4/browser-evidence.json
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
SHOTS = HERE / 'shots'
VIDEOS = HERE / 'videos'
SHOTS.mkdir(parents=True, exist_ok=True)
VIDEOS.mkdir(parents=True, exist_ok=True)

PORT = 4194
BASE = f'http://127.0.0.1:{PORT}'
CHROME = '/opt/google/chrome/chrome'


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class ReuseServer(socketserver.TCPServer):
    allow_reuse_address = True


httpd = ReuseServer(('127.0.0.1', PORT), functools.partial(QuietHandler, directory=str(DIST)))
threading.Thread(target=httpd.serve_forever, daemon=True).start()


def hide_onboarding(page):
    page.evaluate("""() => {
      for (const id of ['fate-pick', 'first-run', 'first-run-next', 'act-card', 'opening']) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('on'); el.hidden = true; el.style.display = 'none'; }
      }
      document.body.classList.remove('first-run', 'opening');
      const t = document.getElementById('toast');
      if (t) { t.classList.remove('show'); t.textContent = ''; }
    }""")


def setup_map(page, opts=None):
    opts = opts or {}
    page.evaluate("""(opts) => {
      for (const id of ['fate-pick', 'first-run', 'first-run-next', 'act-card', 'opening']) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('on'); el.hidden = true; el.style.display = 'none'; }
      }
      document.body.classList.remove('first-run', 'opening');
      const st = window.__scene.state();
      const l = st.life;
      l.year = opts.year ?? 22;
      l.span = opts.span ?? 80;
      l.realm = opts.realm ?? 0;
      l.lingshi = opts.lingshi ?? 8;
      l.wounds = opts.wounds === false ? [] : [{ name: '旧伤', until: (opts.year ?? 22) + 18, pen: 0.12 }];
      l.mind = opts.mind === false ? [] : [{ id: 'xiaoman_map', got: 16, due: (opts.year ?? 22) + 8 }];
      l.fateCardSkipped = true;
      l.way = 'sword';
      if (opts.sword) l.bag.sword = 'duanshui';
      st.merit = opts.merit ?? 20;
      window.__scene.render('map');
      const t = document.getElementById('toast');
      if (t) { t.classList.remove('show'); t.textContent = ''; }
    }""", opts)
    page.wait_for_timeout(500)
    page.evaluate("""() => {
      const t = document.getElementById('toast');
      if (t) { t.classList.remove('show'); t.textContent = ''; }
    }""")


def install_measure(page):
    page.evaluate("""() => {
      const m = {
        clickAt: null, handPanelAt: null, cardsReadyAt: null,
        cardClickAt: null, confirmPanelAt: null, confirmReadyAt: null,
        cardAnims: null, confirmAnims: null,
      };
      window.__d4m = m;
      document.addEventListener('click', (e) => {
        if (!e.target || !e.target.closest) return;
        if (e.target.closest('#dock-cards')) m.clickAt = performance.now();
        if (e.target.closest('.d4-card')) m.cardClickAt = performance.now();
      }, true);
      const animInfo = (el) => (el.getAnimations ? el.getAnimations() : []).map((a) => ({
        name: a.animationName || null,
        duration: a.effect && a.effect.getTiming ? a.effect.getTiming().duration : null,
        delay: a.effect && a.effect.getTiming ? a.effect.getTiming().delay : null,
        playState: a.playState,
      }));
      const check = () => {
        const panel = document.querySelector('#panel-root.open .d4-panel');
        if (!panel) return;
        if (panel.dataset.d4Mode === 'hand') {
          if (m.handPanelAt === null) m.handPanelAt = performance.now();
          const cards = [...panel.querySelectorAll('.d4-card')];
          if (cards.length === 3 && m.cardsReadyAt === null) {
            const ready = cards.every((c) => {
              const cs = getComputedStyle(c);
              const anims = c.getAnimations ? c.getAnimations() : [];
              return parseFloat(cs.opacity) >= 0.99 && anims.every((a) => a.playState === 'finished');
            });
            if (ready) {
              m.cardsReadyAt = performance.now();
              m.cardAnims = cards.map(animInfo);
            }
          }
        }
        if (panel.dataset.d4Mode === 'confirm') {
          if (m.confirmPanelAt === null) m.confirmPanelAt = performance.now();
          if (m.confirmReadyAt === null) {
            const cs = getComputedStyle(panel);
            const anims = panel.getAnimations ? panel.getAnimations() : [];
            if (parseFloat(cs.opacity) >= 0.99 && anims.every((a) => a.playState === 'finished')) {
              m.confirmReadyAt = performance.now();
              m.confirmAnims = animInfo(panel);
            }
          }
        }
      };
      const tick = () => { check(); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      window.__d4geom = () => {
        const panel = document.querySelector('#panel-root.open .d4-panel');
        if (!panel) return null;
        const r = panel.getBoundingClientRect();
        const cards = [...panel.querySelectorAll('.d4-card')];
        return {
          panelRect: [Math.round(r.width), Math.round(r.height)],
          panelCoveragePct: +(((r.width * r.height) / (innerWidth * innerHeight)) * 100).toFixed(1),
          scrollW: document.documentElement.scrollWidth,
          innerW: innerWidth,
          innerH: innerHeight,
          overflowX: document.documentElement.scrollWidth > innerWidth,
          degradedAttr: panel.dataset.d4Degrade,
          readyMsAttr: panel.dataset.d4ReadyMs,
          mode: panel.dataset.d4Mode,
          cards: cards.length,
          cardsText: cards.map((c) => c.innerText.replace(/\\s+/g, ' ').trim()),
          title: panel.querySelector('.ev-title')?.textContent.trim() || '',
          confirmVisible: !!panel.querySelector('.d4-conf-acts'),
          lossTexts: [...panel.querySelectorAll('.d4-loss-list li')].map((li) => li.innerText.replace(/\\s+/g, ' ').trim()),
          buttons: [...panel.querySelectorAll('.d4-conf-acts button')].map((b) => b.innerText.trim()),
          tagTexts: [...panel.querySelectorAll('.d4-tag')].map((t) => t.innerText.trim()),
          miniLabels: [...panel.querySelectorAll('.d4-row i')].map((i) => i.innerText.trim()),
        };
      };
    }""")


def read_metrics(page):
    m = page.evaluate("window.__d4m")
    geom = page.evaluate("window.__d4geom()")
    out = dict(geom or {})
    click_at = m.get('clickAt')
    cards_ready = m.get('cardsReadyAt')
    card_click = m.get('cardClickAt')
    confirm_ready = m.get('confirmReadyAt')
    panel_at = m.get('handPanelAt')
    confirm_panel_at = m.get('confirmPanelAt')
    out['handOpenToReadyMs'] = round(cards_ready - click_at, 1) if click_at is not None and cards_ready is not None else None
    out['handRevealMs'] = round(cards_ready - panel_at, 1) if panel_at is not None and cards_ready is not None else None
    out['confirmSwapToReadyMs'] = round(confirm_ready - card_click, 1) if card_click is not None and confirm_ready is not None else None
    out['confirmRevealMs'] = round(confirm_ready - confirm_panel_at, 1) if confirm_panel_at is not None and confirm_ready is not None else None
    out['cardAnims'] = m.get('cardAnims')
    out['confirmAnims'] = m.get('confirmAnims')
    return out


def new_page(browser, width, height, settings, video_dir=None):
    ctx_kwargs = {
        'viewport': {'width': width, 'height': height},
        'device_scale_factor': 1,
        'is_mobile': width <= 500,
        'has_touch': width <= 500,
    }
    if video_dir:
        ctx_kwargs['record_video_dir'] = str(video_dir)
        ctx_kwargs['record_video_size'] = {'width': width, 'height': height}
    ctx = browser.new_context(**ctx_kwargs)
    ctx.add_init_script(
        "try { localStorage.setItem('lingxu.settings.v1', JSON.stringify("
        + json.dumps(settings)
        + ")); } catch (e) {}"
    )
    page = ctx.new_page()
    errors = {'page': [], 'console': []}
    page.on('pageerror', lambda e: errors['page'].append(str(e)))
    page.on('console', lambda m: errors['console'].append(m.text)
            if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    page.goto(BASE + '/scenes.html', wait_until='domcontentloaded')
    page.wait_for_function('!!window.__scene', timeout=15000)
    page.wait_for_timeout(1200)
    hide_onboarding(page)
    return ctx, page, errors


def run_scenario(browser, width, height, name, settings=None, opts=None, shot=True,
                 open_action=None, execute=False, degrade_expected=False, chip=None):
    settings = settings or {'reduceMotion': False, 'quality': 'high'}
    ctx, page, errors = new_page(browser, width, height, settings)
    try:
        setup_map(page, opts or {})
        install_measure(page)
        page.wait_for_timeout(160)
        if shot and chip == 'dock':
            page.screenshot(path=str(SHOTS / f'{width}-{name}.png'))
        if open_action:
            page.click(f'#dock-actions [data-action="{open_action}"]')
            page.wait_for_selector('#panel-root.open .d4-opt-card', timeout=3000)
            page.wait_for_timeout(260)
            if shot:
                page.screenshot(path=str(SHOTS / f'{width}-{name}-options.png'))
            page.click('#panel-root.open [data-aopt]')
            page.wait_for_selector('#panel-root.open .d4-confirm-panel', timeout=3000)
            page.wait_for_function('window.__d4m.confirmReadyAt !== null', timeout=3000)
            metrics = read_metrics(page)
            if shot:
                page.screenshot(path=str(SHOTS / f'{width}-{name}-confirm.png'))
            return {
                'viewport': [width, height], 'scenario': name, 'settings': settings,
                'metrics': metrics, 'pageErrors': errors['page'], 'consoleErrors': errors['console'],
            }
        page.click('#dock-cards')
        page.wait_for_selector('#panel-root.open .d4-panel[data-d4-mode="hand"]', timeout=3000)
        page.wait_for_function('window.__d4m.cardsReadyAt !== null', timeout=3000)
        page.wait_for_timeout(60)
        hand_metrics = read_metrics(page)
        if shot:
            page.screenshot(path=str(SHOTS / f'{width}-{name}-hand.png'))
        # 点第一张卡 → 确认页（这一年会失去什么）
        page.click('#panel-root.open .d4-card')
        page.wait_for_selector('#panel-root.open .d4-confirm-panel', timeout=3000)
        page.wait_for_function('window.__d4m.confirmReadyAt !== null', timeout=3000)
        page.wait_for_timeout(60)
        confirm_metrics = read_metrics(page)
        if shot:
            page.screenshot(path=str(SHOTS / f'{width}-{name}-confirm.png'))
        result = {
            'viewport': [width, height], 'scenario': name, 'settings': settings,
            'hand': hand_metrics, 'confirm': confirm_metrics,
            'degradedExpected': degrade_expected,
            'pageErrors': errors['page'], 'consoleErrors': errors['console'],
        }
        if execute:
            before = page.evaluate("window.__scene.state().life.year")
            page.click('#panel-root.open [data-d4-confirm]')
            page.wait_for_function("!document.querySelector('#panel-root.open .d4-panel')", timeout=3000)
            page.wait_for_timeout(650)
            after = page.evaluate("window.__scene.state().life.year")
            result['execute'] = {
                'yearBefore': before,
                'yearAfter': after,
                'delta': after - before,
                'panelClosed': True,
                'yearResultShown': page.evaluate("!!document.querySelector('#year-result.show')"),
                'eventCardShown': page.evaluate("!!document.querySelector('.moment, #panel-root.open .ev-panel')"),
            }
            if shot:
                page.screenshot(path=str(SHOTS / f'{width}-{name}-executed.png'))
        return result
    finally:
        ctx.close()


def record_video(browser, width, height, filename):
    settings = {'reduceMotion': False, 'quality': 'high'}
    raw_dir = VIDEOS / f'_raw_{width}'
    if raw_dir.exists():
        shutil.rmtree(raw_dir)
    raw_dir.mkdir(parents=True, exist_ok=True)
    ctx, page, errors = new_page(browser, width, height, settings, video_dir=raw_dir)
    steps = []
    try:
        setup_map(page, {'year': 22, 'lingshi': 8, 'realm': 0})
        page.wait_for_timeout(500)
        page.click('#dock-cards')
        page.wait_for_selector('#panel-root.open .d4-panel[data-d4-mode="hand"]', timeout=3000)
        page.wait_for_timeout(1100)
        # 第二张卡（休养）→ 确认页 → 返回
        page.click('#panel-root.open .d4-card >> nth=1')
        page.wait_for_selector('#panel-root.open .d4-confirm-panel', timeout=3000)
        page.wait_for_timeout(1300)
        page.click('#panel-root.open [data-d4-back]')
        page.wait_for_selector('#panel-root.open .d4-panel[data-d4-mode="hand"]', timeout=3000)
        page.wait_for_timeout(700)
        # 第一张卡（历练）→ 换一种做法 → 返回？直接确认执行
        page.click('#panel-root.open .d4-card >> nth=0')
        page.wait_for_selector('#panel-root.open .d4-confirm-panel', timeout=3000)
        page.wait_for_timeout(900)
        page.click('#panel-root.open [data-d4-back]')
        page.wait_for_selector('#panel-root.open .d4-panel[data-d4-mode="hand"]', timeout=3000)
        page.wait_for_timeout(500)
        page.click('#panel-root.open .d4-card >> nth=0')
        page.wait_for_selector('#panel-root.open .d4-confirm-panel', timeout=3000)
        page.wait_for_timeout(900)
        page.click('#panel-root.open [data-d4-confirm]')
        page.wait_for_function("!document.querySelector('#panel-root.open .d4-panel')", timeout=3000)
        page.wait_for_timeout(1200)
        # 关掉可能出现的年结/事件卡，再回舆图
        page.evaluate("""() => {
          const yr = document.getElementById('year-result'); if (yr) yr.classList.remove('show');
          const close = document.querySelector('#panel-root.open [data-close]');
          if (close) close.click();
          else window.__scene.close();
        }""")
        page.wait_for_timeout(800)
        page.keyboard.press('Escape')
        page.wait_for_timeout(300)
        steps.append({'yearAfter': page.evaluate("window.__scene.state().life.year")})
        video = page.video
    finally:
        ctx.close()
    raw_path = Path(video.path())
    webm = VIDEOS / f'{filename}.webm'
    mp4 = VIDEOS / f'{filename}.mp4'
    shutil.copyfile(raw_path, webm)
    shutil.rmtree(raw_dir, ignore_errors=True)
    ff = shutil.which('ffmpeg')
    if ff:
        subprocess.run(
            [ff, '-y', '-i', str(webm), '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
             '-preset', 'veryfast', '-crf', '28', '-movflags', '+faststart', str(mp4)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
    try:
        webm.unlink()
    except OSError:
        pass
    return {
        'viewport': [width, height],
        'file': f'videos/{filename}.mp4' if mp4.exists() else f'videos/{filename}.webm',
        'steps': steps,
        'pageErrors': errors['page'],
        'consoleErrors': errors['console'],
    }


def main():
    results = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=CHROME, args=['--no-sandbox'])
        try:
            # 1440：舆图入口 + 三张行动卡 + 确认页 + 执行 + 高境 + 既有行动入口 + 降级
            # 1) 入口截图（舆图底栏出现「行动卡 · 三张」）
            results.append(run_scenario(
                browser, 1440, 900, '01-dock',
                chip='dock', shot=True, opts={'year': 22, 'lingshi': 8},
            ))
            # 该场景无需打开面板，补一张纯舆图入口
            # 2) 三张行动卡 + 确认页 + 执行
            results.append(run_scenario(
                browser, 1440, 900, '02-hand-confirm', execute=True,
                opts={'year': 22, 'lingshi': 8},
            ))
            # 3) 高境：修炼/历练/探后山等按境界挑牌；耗时 3 年
            results.append(run_scenario(
                browser, 1440, 900, '03-high-realm',
                opts={'year': 60, 'span': 320, 'realm': 2, 'lingshi': 50, 'wounds': False, 'mind': False, 'sword': True, 'merit': 3000},
            ))
            # 4) 既有六种行动入口：选项卡也写 收益/风险/耗时，点选后进入确认页
            results.append(run_scenario(
                browser, 1440, 900, '04-action-confirm',
                open_action='seclude',
                opts={'year': 30, 'lingshi': 50, 'wounds': False, 'mind': False},
            ))
            # 5) reduceMotion 降级
            results.append(run_scenario(
                browser, 1440, 900, '05-reduced',
                settings={'reduceMotion': True, 'quality': 'high'},
                degrade_expected=True, opts={'year': 22, 'lingshi': 8},
            ))
            # 6) 低画质降级
            results.append(run_scenario(
                browser, 1440, 900, '06-low-quality',
                settings={'reduceMotion': False, 'quality': 'low'},
                degrade_expected=True, opts={'year': 22, 'lingshi': 8},
            ))
            # 7) 390 移动视口：三张行动卡 + 确认页 + 降级
            results.append(run_scenario(
                browser, 390, 844, '01-hand-confirm', execute=True,
                opts={'year': 22, 'lingshi': 8},
            ))
            results.append(run_scenario(
                browser, 390, 844, '02-reduced',
                settings={'reduceMotion': True, 'quality': 'high'},
                degrade_expected=True, opts={'year': 22, 'lingshi': 8},
            ))
            results.append(run_scenario(
                browser, 390, 844, '03-low-quality',
                settings={'reduceMotion': False, 'quality': 'low'},
                degrade_expected=True, opts={'year': 22, 'lingshi': 8},
            ))
            # 8) 两视口录屏
            videos = [
                record_video(browser, 1440, 900, '1440-annual-cards-flow'),
                record_video(browser, 390, 844, '390-annual-cards-flow'),
            ]
        finally:
            browser.close()
    payload = {'capturedAt': time.strftime('%Y-%m-%d %H:%M:%S'), 'results': results, 'videos': videos}
    out = HERE / 'browser-evidence.json'
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({
        'scenarios': len(results),
        'pageErrors': sum(len(r.get('pageErrors', [])) for r in results) + sum(len(v.get('pageErrors', [])) for v in videos),
        'consoleErrors': sum(len(r.get('consoleErrors', [])) for r in results) + sum(len(v.get('consoleErrors', [])) for v in videos),
        'out': str(out),
    }, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
