#!/usr/bin/env python3
"""R-23 E1 试玩包离线 file:// 冒烟 + 零帮助全流程自测。

用法：python3 selftest.py <解压后的包目录> [输出目录]
验证：Chrome（无网、1440×900、file:// 双击同一路径）：
  标题页 → 新开一世（跳过开场）→ 山门全景（真实点选：选人→就此入墟→山门·叩门入宗）
  → 定身份/起名 → 首卡 → 逐卡选择 + N 静修推进一局 → 大限结算
输出：selftest-result.json + 截图；不改游戏，不联网，不上传。
"""
import asyncio, json, sys, time
from pathlib import Path
from playwright.async_api import async_playwright

STAGE = Path(sys.argv[1]).resolve()
OUT = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else Path('/tmp/r23-selftest')
OUT.mkdir(parents=True, exist_ok=True)
BASE = STAGE.as_uri() + '/'

async def jsclick(page, sel):
    return await page.evaluate("""(sel) => {
      const el = document.querySelector(sel);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r.width <= 0 || r.height <= 0 || cs.display === 'none' || cs.visibility === 'hidden') return false;
      if (el.disabled) return false;
      el.click();
      return true;
    }""", sel)

async def main():
    rep = {
        'candidate': 'fb2852f', 'protocol': 'file://', 'offline': True, 'viewport': '1440x900',
        'browser': 'Google Chrome 157 (headless; /opt/google/chrome/chrome)', 'packageDir': str(STAGE),
    }
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path='/opt/google/chrome/chrome', headless=True,
                                          args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await browser.new_context(viewport={'width': 1440, 'height': 900})
        await ctx.set_offline(True)
        page = await ctx.new_page()
        console_errors, page_errors, requests, failed = [], [], [], []
        page.on('console', lambda m: console_errors.append(f"{m.type}: {m.text}") if m.type == 'error' else None)
        page.on('pageerror', lambda e: page_errors.append(str(e)))
        page.on('request', lambda r: requests.append(r.url))
        page.on('requestfailed', lambda r: failed.append({'url': r.url, 'err': str(r.failure)}))
        t0 = time.time()
        await page.goto(BASE + 'index.html', wait_until='load')
        await page.wait_for_selector('#menu-new', timeout=10000)
        await page.wait_for_timeout(700)
        rep['title'] = {
            'pageTitle': await page.title(),
            'version': await page.locator('#title-version').inner_text(),
            'menuNewVisible': await page.locator('#menu-new').is_visible(),
            'fontMaShanZheng': await page.evaluate("document.fonts.check('20px \\\"MaShanZheng\\\"')"),
            'fontLingxuSerif': await page.evaluate("document.fonts.check('20px \\\"Lingxu Serif\\\"')"),
        }
        await page.screenshot(path=str(OUT / '01-title-1440x900.png'))
        t_new = time.time()
        await jsclick(page, '#menu-new')
        # 标题开场 CG 跳过（如出现）→ 等 panorama
        for _ in range(120):
            await page.wait_for_timeout(80)
            try:
                if 'panorama.html' in page.url and await page.evaluate("!!(window.__pano && window.__pano.spots)"):
                    break
                await page.evaluate("""() => {
                  const s = document.getElementById('opening-skip');
                  if (s && s.getBoundingClientRect().width > 0 && getComputedStyle(s).display !== 'none') s.click();
                }""")
            except Exception:
                pass
        await page.wait_for_function("!!(window.__pano && window.__pano.spots)", timeout=12000)
        # 山门全景：真实点选流程（点屏跳过→选人→就此入墟→点山门热点）
        await page.wait_for_timeout(400)
        try:
            if await page.locator('#intro-tap-skip').count() and await page.locator('#intro-tap-skip').is_visible():
                await page.locator('#intro-tap-skip').click()
        except Exception:
            pass
        await page.wait_for_timeout(600)
        # ?first=1 入口跳过开场后直接是山门全景；普通 panorama.html 会先出选人闸门
        if await page.locator('[data-gender="女"]').count() and await page.locator('[data-gender="女"]').is_visible():
            await page.locator('[data-gender="女"]').click()
            await page.locator('#gg-go').click()
        await page.wait_for_timeout(1200)
        rep['panorama'] = {
            'url': page.url.split('/')[-1],
            'spots': await page.evaluate("[...document.querySelectorAll('.spot')].map(e=>e.innerText.replace(/\\\\s+/g,' ').trim())"),
        }
        await page.screenshot(path=str(OUT / '02-panorama-1440x900.png'))
        # 真实鼠标点山门热点（.spot 是 pointer-events:none，监听在画布层）
        gate_xy = await page.evaluate("""() => {
          const s = [...document.querySelectorAll('.spot')].find(e => /山门/.test(e.innerText || ''));
          if (!s) return null;
          const r = s.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }""")
        if gate_xy:
            await page.mouse.click(gate_xy['x'], gate_xy['y'])
            await page.wait_for_timeout(600)
        else:
            await page.evaluate("(() => { const p=window.__pano; const s=p.spots.find(x=>x.id==='gate'); p.observe(s); })()")
        await page.wait_for_selector('#first-run:not([hidden])', timeout=10000)
        rep['identity'] = {'visible': True, 'text': (await page.locator('#first-run').inner_text()).replace('\n', ' ')[:120]}
        await jsclick(page, '[data-fr-gender]')
        await page.evaluate("""() => { const el=document.getElementById('fr-name'); if(el){ el.value='阿青'; el.dispatchEvent(new Event('input',{bubbles:true})); } }""")
        await jsclick(page, '#first-run-go')
        await page.wait_for_timeout(300)
        if await page.locator('#fate-pick').is_visible():
            await jsclick(page, '[data-fp-confirm]')
        await page.wait_for_selector('#panel-root .ev-panel', timeout=10000)
        card_title = await page.locator('#panel-root .ev-title').inner_text()
        card_id = await page.evaluate("(() => { try { return JSON.parse(localStorage.getItem('lingxu.session.v1')||'{}').card||''; } catch(e){ return ''; } })()")
        rep['firstCard'] = {
            'title': card_title, 'id': card_id,
            'sinceTitleLoadSeconds': round(time.time() - t0, 2),
            'sinceNewLifeClickSeconds': round(time.time() - t_new, 2),
            'url': page.url.split('/')[-1],
        }
        await page.wait_for_timeout(900)
        await page.screenshot(path=str(OUT / '03-first-card-1440x900.png'))
        cards_done = 0
        years = []
        last_year = None
        final = False
        last_action = None
        stuck = 0
        for step in range(1200):
            await page.wait_for_timeout(45)
            if await page.locator('.lx-final').count() and await page.locator('.lx-final').first.is_visible():
                final = True
                break
            act = 'noop'
            if await page.locator('#fate-pick').count() and await page.locator('#fate-pick').is_visible():
                if await jsclick(page, '[data-fp-confirm]'):
                    act = 'fate'; await page.wait_for_timeout(180)
            elif await page.locator('#first-run-next').count() and await page.locator('#first-run-next').is_visible():
                if await jsclick(page, '#first-run-next-go'):
                    act = 'first-next'; await page.wait_for_timeout(700)
            elif await page.locator('#panel-root .ev-panel').count() and await page.locator('#panel-root .ev-panel').is_visible():
                if await page.locator('#ev-next').count() and await page.locator('#ev-next').is_visible():
                    if await jsclick(page, '#ev-next'):
                        act = 'ev-next'; await page.wait_for_timeout(250)
                elif await page.locator('#panel-root [data-ev]').count():
                    if await jsclick(page, '#panel-root [data-ev]'):
                        act = 'ev-opt'; cards_done += 1; await page.wait_for_timeout(260)
                elif await page.locator('#roll').count() and await page.locator('#roll').is_visible():
                    if await jsclick(page, '#roll'):
                        act = 'roll'; await page.wait_for_timeout(250)
                else:
                    if await jsclick(page, '#panel-root button'):
                        act = 'ev-other'
            elif await page.evaluate("document.getElementById('panel-root').classList.contains('open')"):
                if await page.locator('[data-hq-opt]').count():
                    if await jsclick(page, '[data-hq-opt]'):
                        act = 'hq'; await page.wait_for_timeout(220)
                elif await page.locator('#sec-out').count() and await page.locator('#sec-out').is_visible():
                    if await jsclick(page, '#sec-out'):
                        act = 'sec-out'
                elif await jsclick(page, '#panel-root [data-close]'):
                    act = 'pclose'
                elif await jsclick(page, '#panel-root button'):
                    act = 'pbtn'
                else:
                    await page.keyboard.press('Escape'); act = 'esc'
            elif await page.locator('#hour-guide').count() and await page.locator('#hour-guide').is_visible():
                if await jsclick(page, '#hg-ok'):
                    act = 'hg-ok'
                elif await jsclick(page, '#hg-cta'):
                    act = 'hg-cta'; await page.wait_for_timeout(450)
            elif await page.locator('#mind-call.show').count():
                if await page.evaluate("(() => { const b=document.querySelectorAll('#mind-call [data-mc]'); if(b.length){ b[b.length-1].click(); return true;} return false; })()"):
                    act = 'mind'
            elif await page.locator('#dock-actions [data-action=\"seclude\"]').count() and await page.locator('#dock-actions [data-action=\"seclude\"]').is_visible():
                year = await page.evaluate("(() => { try { return JSON.parse(localStorage.getItem('lingxu.save.v1')||'{}')?.life?.year ?? null; } catch(e){ return null; } })()")
                if year != last_year:
                    last_year = year; years.append(year)
                await page.keyboard.press('n'); act = 'N'; await page.wait_for_timeout(120)
            else:
                await page.keyboard.press('Escape'); act = 'esc?'
            if act in ('noop', 'esc?') and last_action == act:
                stuck += 1
            else:
                stuck = 0
            last_action = act
            if stuck > 25:
                rep['stuck'] = {'step': step, 'body': await page.evaluate("document.body.className"),
                                'panel': (await page.locator('#panel-root').inner_text())[:300].replace('\n', ' | '),
                                'buttons': (await page.locator('button:visible').all_inner_texts())[:20]}
                break
        rep['play'] = {'steps': step + 1, 'cardsResolved': cards_done, 'yearsSeen': years,
                       'finalReached': final, 'elapsedSeconds': round(time.time() - t0, 1)}
        if final:
            await page.wait_for_timeout(500)
            rep['ending'] = {
                'title': await page.locator('.lx-sheet-title').first.inner_text(),
                'sub': await page.locator('.lx-sheet-sub').first.inner_text(),
                'seal': await page.locator('.lx-seal').first.inner_text(),
                'panelText': (await page.locator('.lx-final').first.inner_text())[:800],
            }
            await page.screenshot(path=str(OUT / '04-ending-1440x900.png'))
        rep['save'] = await page.evaluate("(() => { try { const s=JSON.parse(localStorage.getItem('lingxu.save.v1')||'{}'); return {year:s?.life?.year, span:s?.life?.span, name:s?.life?.name, gender:s?.life?.gender}; } catch(e){ return String(e); } })()")
        rep['network'] = {
            'requestCount': len(requests),
            'requestSchemes': sorted(set(u.split(':')[0] for u in requests)),
            'externalRequests': sorted(set(u for u in requests if u.startswith('http://') or u.startswith('https://'))),
            'nonFileRequests': sorted(set(u for u in requests if not u.startswith('file://'))),
            'failedLocal': failed[:20],
        }
        rep['consoleErrors'] = console_errors[:30]
        rep['pageErrors'] = page_errors[:20]
        rep['consoleErrorCount'] = len(console_errors)
        await browser.close()
    (OUT / 'selftest-result.json').write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(rep, ensure_ascii=False, indent=2)[:5000])

asyncio.run(main())
