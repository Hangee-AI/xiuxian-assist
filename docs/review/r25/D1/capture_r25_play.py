#!/usr/bin/env python3
"""R25-D-1 · 七载命簿原型实机冒烟 + 截图
用法（先起本地静态服务）：
  python3 -m http.server 8795 --bind 127.0.0.1
  python3 docs/review/r25/D1/capture_r25_play.py
输出：docs/review/r25/D1/*.png + capture-report.json
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8795/r25-play.html'
CHROME = '/opt/google/chrome/chrome'
OUT = Path(__file__).resolve().parent


def play_through(page, shot_prefix, max_steps=60):
    """真实点击打完一局：优先点带债的牌以覆盖到期回响；能还就还，不能还就赖。"""
    debt_shot = False
    for _ in range(max_steps):
        if page.locator('#btnAgain').count() > 0:
            return True
        if page.locator('#btnPay').count() > 0 or page.locator('#btnRefuse').count() > 0:
            if not debt_shot:
                page.wait_for_timeout(250)
                page.screenshot(path=str(OUT / f'debt-{shot_prefix}.png'))
                debt_shot = True
            pay = page.locator('#btnPay')
            if pay.count() > 0 and pay.is_enabled():
                pay.click()
            else:
                page.locator('#btnRefuse').click()
            page.wait_for_timeout(120)
            continue
        cards = page.locator('#hand .card')
        if cards.count() == 0:
            page.wait_for_timeout(100)
            continue
        # 优先点有债的牌，保证回响界面被走到
        debt_cards = page.locator('#hand .card:has(.debt)')
        if debt_cards.count() > 0:
            debt_cards.first.click()
        else:
            cards.first.click()
        page.wait_for_timeout(140)
    return page.locator('#btnAgain').count() > 0


def metrics(page):
    return page.evaluate('''() => ({
      cards: document.querySelectorAll('#hand .card').length,
      scrollW: document.documentElement.scrollWidth,
      innerW: innerWidth,
      scrollH: document.documentElement.scrollHeight,
      innerH: innerHeight,
      lastCardBottom: [...document.querySelectorAll('.card')].length
        ? Math.round([...document.querySelectorAll('.card')].pop().getBoundingClientRect().bottom) : null,
      footBottom: Math.round(document.querySelector('.table-foot').getBoundingClientRect().bottom),
      shellTop: Math.round(document.querySelector('.shell').getBoundingClientRect().top),
      shellBottom: Math.round(document.querySelector('.shell').getBoundingClientRect().bottom),
      title: document.querySelector('#pTitle').textContent,
      destiny: document.querySelector('#destinyName').textContent,
      year: document.querySelector('#pEyebrow').textContent,
      cardsText: [...document.querySelectorAll('#hand .card h3')].map(e => e.textContent),
      overlay: document.querySelector('#overlay').className,
      endingTitle: document.querySelector('.ending h2') ? document.querySelector('.ending h2').textContent : null
    })''')


def main():
    report = {'viewport': {}, 'runs': [], 'storage': {}, 'errors': []}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--disable-dev-shm-usage'])

        # ---- 桌面 1920x1080 ----
        page = browser.new_page(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1)
        errs = []
        page.on('pageerror', lambda e: errs.append('page:' + str(e)))
        page.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
        page.on('requestfailed', lambda r: errs.append('requestfailed:' + r.url))
        page.goto(BASE, wait_until='networkidle')
        page.evaluate("() => { try { localStorage.clear(); } catch(e) {} }")
        page.reload(wait_until='networkidle')
        page.wait_for_timeout(350)
        report['viewport']['1920x1080'] = metrics(page)
        page.screenshot(path=str(OUT / 'start-1920x1080.png'))

        # 换一批测试
        reroll_before = page.evaluate("() => ({ stone: +document.querySelector('#vStone').textContent, cards: [...document.querySelectorAll('#hand h3')].map(e=>e.textContent) })")
        if page.locator('#btnReroll').is_enabled():
            page.locator('#btnReroll').click()
            page.wait_for_timeout(250)
        reroll_after = page.evaluate("() => ({ stone: +document.querySelector('#vStone').textContent, cards: [...document.querySelectorAll('#hand h3')].map(e=>e.textContent), btn: document.querySelector('#btnReroll').textContent.trim() })")
        report['reroll'] = {'before': reroll_before, 'after': reroll_after}

        # 第一局
        ok = play_through(page, '1920x1080')
        report['runs'].append({'viewport': '1920x1080', 'reachedEnding': ok, 'state': metrics(page)})
        page.wait_for_timeout(800)
        page.screenshot(path=str(OUT / 'ending-1920x1080.png'))

        # 再开一世
        page.locator('#btnAgain').click()
        page.wait_for_timeout(300)
        report['runs'].append({'viewport': '1920x1080', 'restarted': metrics(page)})
        page.screenshot(path=str(OUT / 'restart-1920x1080.png'))
        meta_after_restart = page.evaluate("() => { try { return JSON.parse(localStorage.getItem('lingxu.r25.play.v1') || '{}'); } catch(e) { return { error: String(e) }; } }")
        report['metaAfterRestart'] = meta_after_restart
        report['storage'] = page.evaluate("() => Object.keys(localStorage).sort()")
        report['errors'] = errs
        page.close()

        # ---- 手机 390x844 ----
        page2 = browser.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs2 = []
        page2.on('pageerror', lambda e: errs2.append('page:' + str(e)))
        page2.on('console', lambda m: errs2.append('console:' + m.text) if m.type == 'error' else None)
        page2.goto(BASE, wait_until='networkidle')
        page2.evaluate("() => { try { localStorage.clear(); } catch(e) {} }")
        page2.reload(wait_until='networkidle')
        page2.wait_for_timeout(350)
        report['viewport']['390x844'] = metrics(page2)
        page2.screenshot(path=str(OUT / 'start-390x844.png'))
        ok2 = play_through(page2, '390x844')
        report['runs'].append({'viewport': '390x844', 'reachedEnding': ok2, 'state': metrics(page2)})
        page2.wait_for_timeout(800)
        page2.screenshot(path=str(OUT / 'ending-390x844.png'))
        report['errorsMobile'] = errs2
        page2.close()

        # ---- 1366x768 ----
        page3 = browser.new_page(viewport={'width': 1366, 'height': 768}, device_scale_factor=1)
        page3.goto(BASE, wait_until='networkidle')
        page3.wait_for_timeout(300)
        report['viewport']['1366x768'] = metrics(page3)
        page3.screenshot(path=str(OUT / 'start-1366x768.png'))
        page3.close()

        browser.close()

    (OUT / 'capture-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
