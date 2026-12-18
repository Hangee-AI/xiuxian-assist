#!/usr/bin/env python3
"""W7-GATE · 包内实机验收（真实 Chromium，经解压后的试玩包 start.py 启动）。

覆盖：
  A. 包内三件：标题页页脚 v1.0.0-rc.1 / 首卡时间（真实点击计时 + 模型 19.5s 另附）/ 图鉴数字 244·190·73 且无 317/263
  B. 390×844 与 1440×900 关键路径：启航→首卡→命格翻牌→测灵根→年度行动卡→首笔账（因果账）→结局终章页
  C. 4 项 W7 新增内容截图：命格翻牌 / 年度行动卡 / 破境演出 / 结局终章页（两视口各一张）
  D. 全程记录 console error / pageError / 4xx / 横向溢出

用法：
  python3 docs/review/w7/GATE/tools/gate_browser.py \
      --pkg /tmp/gate-pkg/lingxu-1.0.0-rc2-playable --out docs/review/w7/GATE --port 4177
"""
import argparse
import json
import os
import signal
import socket
import subprocess
import sys
import time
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


def new_ctx(browser, width, height, init=None):
    ctx = browser.new_context(
        viewport={'width': width, 'height': height}, device_scale_factor=1,
        locale='zh-CN', is_mobile=width <= 500, has_touch=width <= 500,
    )
    if init:
        ctx.add_init_script(init)
    page = ctx.new_page()
    info = {'pageErrors': [], 'consoleErrors': [], 'consoleErrorsAll': [], 'badResponses': [], 'externalRequests': []}

    def on_request(req):
        u = req.url
        if u.startswith('http://127.0.0.1:') or u.startswith('data:') or u.startswith('blob:'):
            return
        info['externalRequests'].append(u)

    def on_response(resp):
        if resp.status >= 400:
            info['badResponses'].append({'status': resp.status, 'url': resp.url})

    def on_console(m):
        if m.type == 'error':
            info['consoleErrorsAll'].append(m.text[:300])
            if 'Failed to load resource' not in m.text:
                info['consoleErrors'].append(m.text[:300])

    page.on('pageerror', lambda e: info['pageErrors'].append(str(e)[:300]))
    page.on('console', on_console)
    page.on('request', on_request)
    page.on('response', on_response)
    return ctx, page, info


def clear_toast(page):
    try:
        page.evaluate("""() => { const t = document.getElementById('toast'); if (t) { t.classList.remove('show'); t.textContent=''; } document.querySelectorAll('.toast,.achv-toast,.ach-toast').forEach(e => e.remove()); }""")
    except Exception:
        pass


def snap(page, shots, name):
    p = shots / name
    page.screenshot(path=str(p))
    return str(p)


def overflow(page):
    return page.evaluate("() => ({scrollW: document.documentElement.scrollWidth, innerW: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth})")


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


def setup_break_state(page, realm=0, year=30, span=80):
    page.evaluate("""({ realm, year, span }) => {
      const st = window.__scene.state();
      st.life.realm = realm;
      st.life.year = year;
      st.life.span = span;
      st.merit = 3000;
      st.life.dsl = Object.assign({}, st.life.dsl || {}, { done: 1 });
      st.tribulation = { ok: true, tries: 1 };
      st.life.heartDemon = 0;
      st.life.heartDemonQ = { done: { break: { qid: 'x', optionId: 'a', year } }, skipped: {}, history: [] };
      st.life.items = {};
      st.life.bag = Object.assign({}, st.life.bag || {}, { pill: 1, pillGrade: '中品' });
      st.life.flags = st.life.flags || {};
    }""", {'realm': realm, 'year': year, 'span': span})
    page.wait_for_timeout(200)


ENDING_SETUP = r"""
(key) => {
  const sc = window.__scene;
  const st = sc.state();
  const l = st.life;
  l.year = 84; l.span = 84; l.realm = 0; l.way = 'sword'; l.wayAt = 18; l.karma = 1;
  l.wu = 14; st.merit = 36;
  l.chronicle = [
    { year: 20, kind: 'deed', text: '你在山门口跪了一年，换了一个名字。' },
    { year: 33, kind: 'bond', text: '沈三把半块冷饼掰给你，说山上人多，别饿着。' },
    { year: 52, kind: 'deed', text: '你说：我上去。' },
    { year: 69, kind: 'omen', text: '你在井口站了很久，风从下面吹上来。' }
  ];
  l.choices = [
    { y: 20, id: 's02_broom', title: '扫地', t: '把那段路扫完' },
    { y: 52, id: 's13_truth', title: '山底下有东西', t: '我上去', key: 1 }
  ];
  l.mind = [];
  l.mindDone = { m_01: 1, m_02: 1, m_03: 1 };
  l.ledger = [];
  l.ledgerDone = { lg_a: 1, lg_b: 1, lg_c: 1, lg_d: 1 };
  l.ledgerLost = {};
  l.keepsakes = {
    zy_sword: { name: '周砚的剑', year: 60, from: '周砚' },
    hc_rub: { name: '无名经拓片', year: 43, from: '石室前辈' }
  };
  l.heartDemonQ = { done: { death: { qid: 'x', year: 0 }, leave: { qid: 'x', year: 0 }, break: { qid: 'x', year: 0 } }, skipped: {}, history: [] };
  l.heartDemon = 0;
  l.flags = { tribStarted: 1 };
  l.story = { seen: { s13_truth: 1 }, flags: { resolve: 'up' } };
  st.tribulation = { ok: true, rate: 0.75 };
  l.craft = l.craft || { paths: {} };
  l.craft.paths = l.craft.paths || {};
  if (key === 'stele') l.story.flags = { resolve: 'up' };
  try { sc.close(); } catch (e) {}
  l.story.flags = { ...l.story.flags, kneel: 1 };
  l.flags.endingRecorded = 0;
  sc.death();
  return true;
}
"""

CODEX_EXTRACT = """() => {
  const q = (s) => document.querySelector(s);
  const txt = (s) => (q(s)?.innerText || '').replace(/\\s+/g, ' ').trim();
  const secs = [...document.querySelectorAll('.cx-sec')].map(d => ({
    sec: d.dataset.cxSec,
    label: (d.querySelector('summary b')?.innerText || '').trim(),
    count: (d.querySelector('summary em')?.innerText || '').replace(/\\s+/g, ' ').trim(),
  }));
  return {
    title: txt('.panel-title'),
    pbars: [...document.querySelectorAll('.cx-prog .cx-pbar')].map(el => el.innerText.replace(/\\s+/g, ' ').trim()),
    total: txt('.cx-total'),
    groups: [...document.querySelectorAll('.cx-group-title')].map(el => el.innerText.replace(/\\s+/g, ' ').trim()),
    sections: secs,
    overflowX: document.documentElement.scrollWidth > innerWidth,
    scrollW: document.documentElement.scrollWidth,
    innerW: innerWidth,
  };
}"""


def walk_viewport(browser, base, shots, tag, w, h):
    ctx, page, info = new_ctx(browser, w, h)
    res = {'viewport': f'{w}x{h}', 'steps': {}, 'errors': info}
    try:
        # 1. 标题页 / 页脚
        page.goto(base + '/', wait_until='domcontentloaded', timeout=60000)
        page.wait_for_timeout(800)
        page.evaluate("localStorage.clear()")
        page.reload(wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function("!!document.getElementById('title-version') && document.getElementById('title-version').textContent.trim().length > 0", timeout=20000)
        page.wait_for_timeout(400)
        footer = page.evaluate("document.getElementById('title-version').textContent.trim()")
        res['steps']['title'] = {
            'footer': footer,
            'versionOk': ('v1.0.0-rc.1' in footer) and ('0.4.0' not in footer),
            'overflow': overflow(page),
            'shot': snap(page, shots, f'01-title-footer-{tag}.png'),
            'consoleErrors': list(info['consoleErrorsAll']),
            'badResponses': list(info['badResponses']),
        }

        # 2. 启航 → 首卡（不跳序章，真实计时）
        t0 = time.time()
        page.click('#menu-new')
        page.wait_for_timeout(220)
        page.evaluate("""() => { const m = document.getElementById('title-confirm'); if (m && !m.hidden) document.getElementById('confirm-new')?.click(); }""")
        page.wait_for_function("!!document.querySelector('#first-run:not([hidden]) [data-fr-gender]')", timeout=30000)
        res['steps']['identity'] = {
            'msAfterClick': round((time.time() - t0) * 1000),
            'overflow': overflow(page),
            'shot': snap(page, shots, f'02-first-run-{tag}.png'),
        }
        page.evaluate("""() => {
          document.querySelector('[data-fr-gender]').click();
          const i = document.getElementById('fr-name');
          if (i) { i.value = '阿青'; i.dispatchEvent(new Event('input', { bubbles: true })); }
        }""")
        page.wait_for_timeout(180)
        page.click('#first-run-go')
        page.wait_for_function("!!document.querySelector('#panel-root.open .lx-card')", timeout=15000)
        first_card_ms = round((time.time() - t0) * 1000)
        page.wait_for_timeout(1100)  # 等 0.62s 水墨题字（命数/债至）退完，拍真实卡面
        card_title = page.evaluate("document.querySelector('#panel-root.open .lx-card .lx-card-title, #panel-root.open .lx-card .ev-title')?.innerText?.trim() || ''")
        res['steps']['first_card'] = {
            'msFromTitleClick': first_card_ms,
            'secondsFromTitleClick': round(first_card_ms / 1000, 2),
            'within30s': first_card_ms <= 30000,
            'title': card_title,
            'overflow': overflow(page),
            'shot': (clear_toast(page), snap(page, shots, f'03-first-card-{tag}.png'))[1],
        }

        # 3. 结算首卡 → 命格翻牌
        page.click('#panel-root.open [data-ev]')
        page.wait_for_selector('#panel-root.open .lx-card-done', timeout=8000)
        page.click('#ev-next')
        fate_visible = False
        try:
            page.wait_for_selector('#fate-pick:not([hidden])', timeout=8000)
            fate_visible = True
        except Exception:
            pass
        if fate_visible:
            page.wait_for_timeout(3300)  # 等发牌/翻面/落定完成，拍完整状态
            fate_info = page.evaluate("""() => {
              const el = document.getElementById('fate-pick');
              return {
                hidden: el.hidden,
                cards: [...el.querySelectorAll('[data-fate-pick]')].map(b => b.innerText.replace(/\\s+/g,' ').trim().slice(0, 80)),
                confirmDisabled: el.querySelector('[data-fp-confirm]')?.disabled ?? null,
              };
            }""")
            res['steps']['fate_flip'] = {
                'visible': True,
                'cards': fate_info['cards'],
                'overflow': overflow(page),
                'shot': (clear_toast(page), snap(page, shots, f'04-fate-flip-{tag}.png'))[1],
            }
            page.locator('#fate-pick [data-fate-pick]').nth(1).click()
            page.wait_for_timeout(700)
            page.click('#fate-pick [data-fp-confirm]')
        else:
            res['steps']['fate_flip'] = {'visible': False, 'overflow': overflow(page), 'shot': None}
        page.wait_for_selector('#first-run-next:not([hidden])', timeout=6000)
        res['steps']['first_run_next'] = {
            'overflow': overflow(page),
            'text': page.evaluate("document.getElementById('first-run-next')?.innerText?.replace(/\\s+/g,' ').trim().slice(0,120) || ''"),
        }
        page.click('#first-run-next-go')
        page.wait_for_timeout(1700)
        if page.locator('#roll').count() and page.locator('#roll').is_visible():
            page.click('#roll')
            page.wait_for_timeout(1100)
        # 测灵根后可能接主线第一幕卡（「山门只收三个人」）等；逐张结算/收起，直到面板全关
        for _ in range(6):
            state = page.evaluate("""() => {
              const r = document.getElementById('panel-root');
              const open = !!(r && r.classList.contains('open'));
              return { open, card: !!(r && r.querySelector('.lx-card')), d4: !!(r && r.querySelector('.d4-panel')), yc: !!(r && r.querySelector('.yc-panel')), close: !!(r && r.querySelector('[data-close]')) };
            }""")
            if not state['open']:
                break
            if state['card']:
                try:
                    page.locator('#panel-root.open [data-ev]').first.click()
                    page.wait_for_selector('#panel-root.open .lx-card-done', timeout=4000)
                    page.click('#ev-next')
                except Exception:
                    page.keyboard.press('Escape')
                page.wait_for_timeout(700)
            elif state['d4']:
                page.keyboard.press('Escape')
                page.wait_for_timeout(400)
            elif state['yc']:
                page.locator('#panel-root.open [data-y]').first.click()
                page.wait_for_timeout(300)
            elif state['close']:
                page.evaluate("() => document.querySelector('#panel-root.open [data-close]')?.click()")
                page.wait_for_timeout(400)
            else:
                page.keyboard.press('Escape')
                page.wait_for_timeout(400)
        page.evaluate("() => { try { window.__firstRun && window.__firstRun.release && window.__firstRun.release(); } catch(e) {} }")
        page.wait_for_timeout(500)
        # 测灵根面板收起后回到舆图（底栏 #map-dock 只在 map 场景显示）
        page.evaluate("() => { try { window.__scene.go('map', '宗门 · 舆图'); } catch(e) {} }")
        page.wait_for_timeout(1300)
        # 上舆图后可能弹主线第一幕/首年卡；逐张结算或收起，再找底栏
        for _ in range(8):
            state = page.evaluate("""() => {
              const r = document.getElementById('panel-root');
              const open = !!(r && r.classList.contains('open'));
              return { open, card: !!(r && r.querySelector('.lx-card')), d4: !!(r && r.querySelector('.d4-panel')), yc: !!(r && r.querySelector('.yc-panel')), close: !!(r && r.querySelector('[data-close]')) };
            }""")
            if not state['open']:
                break
            if state['card']:
                try:
                    page.locator('#panel-root.open [data-ev]').first.click()
                    page.wait_for_selector('#panel-root.open .lx-card-done', timeout=4000)
                    page.click('#ev-next')
                except Exception:
                    page.keyboard.press('Escape')
                page.wait_for_timeout(750)
            elif state['d4']:
                page.keyboard.press('Escape')
                page.wait_for_timeout(400)
            elif state['yc']:
                page.locator('#panel-root.open [data-y]').first.click()
                page.wait_for_timeout(300)
            elif state['close']:
                page.evaluate("() => document.querySelector('#panel-root.open [data-close]')?.click()")
                page.wait_for_timeout(400)
            else:
                page.keyboard.press('Escape')
                page.wait_for_timeout(400)
        page.wait_for_timeout(500)
        try:
            page.wait_for_selector('#dock-cards', state='visible', timeout=8000)
            map_ok = True
        except Exception:
            map_ok = False
            page.keyboard.press('Escape')
            page.wait_for_timeout(400)
        res['steps']['map'] = {'reached': map_ok, 'scene': page.evaluate("() => document.querySelector('.scene-title, .fog-title, #cur-scene, .loc-name')?.innerText?.trim() || ''"), 'overflow': overflow(page)}

        # 4. 年度行动卡（W7-D4）截图 + 确认页
        if map_ok:
            page.click('#dock-cards')
            page.wait_for_selector('#panel-root.open .d4-panel[data-d4-mode="hand"]', timeout=5000)
            page.wait_for_timeout(500)
            hand = page.evaluate("""() => {
              const p = document.querySelector('#panel-root.open .d4-panel');
              return {
                title: p?.querySelector('.ev-title')?.innerText?.trim() || '',
                cards: [...(p?.querySelectorAll('.d4-card') || [])].map(c => c.innerText.replace(/\\s+/g,' ').trim().slice(0,120)),
              };
            }""")
            res['steps']['annual_cards'] = {
                'open': True, 'cardCount': len(hand['cards']), 'title': hand['title'],
                'cards': hand['cards'], 'overflow': overflow(page),
                'shot': (clear_toast(page), snap(page, shots, f'05-annual-cards-{tag}.png'))[1],
            }
            page.click('#panel-root.open .d4-card')
            page.wait_for_selector('#panel-root.open .d4-confirm-panel', timeout=5000)
            page.wait_for_timeout(350)
            res['steps']['annual_confirm'] = {
                'open': True,
                'text': page.evaluate("document.querySelector('#panel-root.open .d4-confirm-panel')?.innerText?.replace(/\\s+/g,' ').trim().slice(0,180) || ''"),
                'overflow': overflow(page),
                'shot': snap(page, shots, f'05b-annual-confirm-{tag}.png'),
            }
            page.keyboard.press('Escape')
            page.wait_for_timeout(450)
            page.keyboard.press('Escape')
            page.wait_for_timeout(450)
        else:
            res['steps']['annual_cards'] = {'open': False, 'cardCount': 0, 'shot': None}
            res['steps']['annual_confirm'] = {'open': False, 'shot': None}

        # 5. 按 N 静修过年前进，直到第一张「因果账」卡（首笔账）
        ledger_found = False
        ledger_log = []
        for i in range(45):
            page.keyboard.press('n')
            page.wait_for_timeout(260)
            cur = page.evaluate("""() => {
              const root = document.getElementById('panel-root');
              const open = root && root.classList.contains('open');
              const card = root?.querySelector('.lx-card');
              const yc = root?.querySelector('.yc-panel');
              const d4 = root?.querySelector('.d4-panel');
              const title = card?.querySelector('.lx-card-title, .ev-title')?.innerText?.trim() || '';
              const age = card?.querySelector('.ev-age')?.innerText?.trim() || '';
              return {
                open, hasCard: !!card, hasD4: !!d4, hasYc: !!yc,
                isLedger: !!(card && (card.classList.contains('ledger') || card.querySelector('.ledger-mark'))),
                title, age,
                opts: [...(root?.querySelectorAll('[data-ev]') || [])].map(b => b.innerText.replace(/\\s+/g,' ').trim().slice(0,60)),
              };
            }""")
            if cur.get('hasD4'):
                page.keyboard.press('Escape')
                page.wait_for_timeout(350)
                continue
            if cur['hasYc']:
                page.locator('#panel-root.open [data-y]').first.click()
                page.wait_for_timeout(200)
                continue
            if not cur['hasCard']:
                continue
            ledger_log.append({'step': i, 'title': cur['title'], 'age': cur['age'], 'isLedger': cur['isLedger']})
            if cur['isLedger']:
                page.wait_for_timeout(1100)  # 等 0.62s 水墨题字退完
                # 重新取一次卡面信息（题字退后 DOM 仍为同一张卡）
                res['steps']['first_ledger'] = {
                    'found': True, 'title': cur['title'], 'age': cur['age'], 'opts': cur['opts'],
                    'overflow': overflow(page), 'shot': (clear_toast(page), snap(page, shots, f'06-first-ledger-{tag}.png'))[1],
                }
                # 选带账标记的选项（没有则选第一项），结算并打开因果账面板确认入账
                if page.locator('#panel-root.open .ledger-opt').count():
                    page.locator('#panel-root.open .ledger-opt').first.click()
                else:
                    page.locator('#panel-root.open [data-ev]').first.click()
                page.wait_for_selector('#panel-root.open .lx-card-done', timeout=8000)
                page.click('#ev-next')
                page.wait_for_timeout(900)
                for _ in range(3):
                    if not page.evaluate("() => document.getElementById('panel-root')?.classList.contains('open')"):
                        break
                    page.keyboard.press('Escape')
                    page.wait_for_timeout(300)
                try:
                    page.evaluate("() => document.getElementById('btn-ledger')?.click()")
                    page.wait_for_selector('#panel-root.open', timeout=5000)
                    page.wait_for_timeout(450)
                    res['steps']['ledger_panel'] = {
                        'open': True,
                        'title': page.evaluate("document.querySelector('#panel-root.open .lx-sheet-title, #panel-root.open .panel-title')?.innerText?.trim() || ''"),
                        'text': page.evaluate("document.querySelector('#panel-root.open')?.innerText?.replace(/\\s+/g,' ').trim().slice(0,260) || ''"),
                        'overflow': overflow(page),
                        'shot': snap(page, shots, f'07-ledger-panel-{tag}.png'),
                    }
                    page.keyboard.press('Escape')
                    page.wait_for_timeout(300)
                except Exception as e:
                    res['steps']['ledger_panel'] = {'open': False, 'error': str(e)[:200]}
                ledger_found = True
                break
            else:
                page.locator('#panel-root.open [data-ev]').first.click()
                try:
                    page.wait_for_selector('#panel-root.open .lx-card-done', timeout=5000)
                    page.click('#ev-next')
                except Exception:
                    page.keyboard.press('Escape')
                page.wait_for_timeout(220)
        if not ledger_found:
            res['steps']['first_ledger'] = {'found': False, 'attempts': len(ledger_log), 'log': ledger_log[-8:], 'overflow': overflow(page), 'shot': None}
            res['steps']['ledger_panel'] = {'open': False}
        res['steps']['ledger_probe_log'] = ledger_log[-10:]

        # 6. 结局终章页（W7-E2）——真实渲染
        page.evaluate(ENDING_SETUP, 'stele')
        page.wait_for_timeout(900)
        page.evaluate("""() => {
          const c = document.querySelector('.end-chapter');
          if (c) c.scrollIntoView({ block: 'start' });
          for (const sel of ['#act-card', '#life-goal', '#hour-guide']) {
            const el = document.querySelector(sel);
            if (el) { el.hidden = true; el.style.display = 'none'; }
          }
        }""")
        page.wait_for_timeout(350)
        end_info = page.evaluate("""() => {
          const ch = document.querySelector('.end-chapter');
          const txt = ch ? ch.innerText : '';
          return {
            exists: !!ch,
            chapterKey: ch ? ch.getAttribute('data-ending-chapter') : '',
            hasInscription: !!ch && !!ch.querySelector('.ec-inscription') && ch.querySelector('.ec-inscription').textContent.trim().length > 0,
            hasVerdict: !!ch && !!ch.querySelector('.ec-verdict') && ch.querySelector('.ec-verdict').textContent.trim().length > 0,
            hasScene: !!ch && !!ch.querySelector('.end-scene'),
            hasLegacy: txt.includes('这一世留下了什么'),
            hasEcho: txt.includes('回响摘要'),
            hasShare: !!ch && !!ch.querySelector('#share-card-chapter'),
            title: document.querySelector('.lx-sheet-title')?.textContent?.trim() || '',
            overflowX: document.documentElement.scrollWidth > innerWidth,
            scrollW: document.documentElement.scrollWidth, innerW: innerWidth,
          };
        }""")
        res['steps']['ending'] = {
            **end_info,
            'overflow': overflow(page),
            'shot': snap(page, shots, f'08-ending-page-{tag}.png'),
        }
        if page.locator('.end-chapter').count():
            page.locator('.end-chapter').screenshot(path=str(shots / f'08b-ending-chapter-{tag}.png'))
            res['steps']['ending']['chapterShot'] = str(shots / f'08b-ending-chapter-{tag}.png')
    except Exception as e:
        res['fatal'] = str(e)[:500]
        try:
            res['fatalShot'] = snap(page, shots, f'99-fatal-{tag}.png')
        except Exception:
            pass
    finally:
        ctx.close()
    return res


def break_viewport(browser, base, shots, tag, w, h):
    ctx, page, info = new_ctx(browser, w, h)
    res = {'viewport': f'{w}x{h}', 'errors': info}
    try:
        page.goto(base + '/scenes.html', wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function('!!window.__scene', timeout=20000)
        page.wait_for_timeout(1200)
        hide_onboarding(page)
        setup_break_state(page, 0, 30, 80)
        page.evaluate("window.__scene.open('breakthrough')")
        page.wait_for_timeout(350)
        page.wait_for_selector('[data-break-mode="steady"]', timeout=6000)
        page.evaluate("() => { Math.random = () => 0.01; }")  # 固定成算成功，拍完整破境演出
        page.click('[data-break-mode="steady"]')
        page.wait_for_selector('#break-cine.on', timeout=5000)
        page.wait_for_timeout(2700)
        overlay = page.evaluate("""() => {
          const el = document.getElementById('break-cine');
          if (!el) return null;
          const txt = (sel) => (el.querySelector(sel)?.innerText || '').replace(/\\s+/g, ' ').trim();
          return {
            cls: el.className, realm: el.dataset.realm || null, motif: el.dataset.motif || null,
            mode: el.dataset.mode || null, title: txt('.bc-rank'), omen: txt('.bc-omen-label'),
            line: txt('.bc-line'), inscription: txt('.bc-inscription'), seal: txt('.bc-seal'),
            skipVisible: !!el.querySelector('.bc-skip'),
          };
        }""")
        res['breakthrough'] = {
            'opened': bool(overlay and 'on' in overlay.get('cls', '')),
            'overlay': overlay,
            'overflow': overflow(page),
            'shot': snap(page, shots, f'09-breakthrough-cine-{tag}.png'),
        }
        if page.evaluate("!!document.querySelector('#break-cine .bc-skip')"):
            page.click('#break-cine .bc-skip')
        page.wait_for_function("!document.getElementById('break-cine')", timeout=5000)
        res['breakthrough']['closed'] = True
    except Exception as e:
        res['breakthrough'] = {'opened': False, 'error': str(e)[:300]}
    finally:
        ctx.close()
    return res


def codex_viewport(browser, base, shots, tag, w, h):
    init = (
        "try { localStorage.setItem('lingxu.codex.v1', JSON.stringify(" + json.dumps(CODEX_SEED) + "));"
        " localStorage.setItem('lingxu.opened','1'); localStorage.setItem('lingxu.rail.closed','1'); } catch (e) {}"
    )
    ctx, page, info = new_ctx(browser, w, h, init=init)
    res = {'viewport': f'{w}x{h}', 'errors': info}
    try:
        page.goto(base + '/scenes.html', wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function('!!window.__scene', timeout=20000)
        page.wait_for_timeout(1200)
        hide_onboarding(page)
        page.evaluate("window.__scene.open('codex')")
        page.wait_for_selector('#panel-root .cx-prog', timeout=8000)
        page.wait_for_timeout(600)
        info_data = page.evaluate(CODEX_EXTRACT)
        res['codex'] = {
            **info_data,
            'overflow': overflow(page),
            'shot': snap(page, shots, f'10-codex-{tag}.png'),
        }
        page.evaluate("""() => {
          const g = [...document.querySelectorAll('.cx-group-title')].find(x => x.innerText.includes('新玩法'));
          if (g) g.scrollIntoView({block:'start'});
        }""")
        page.wait_for_timeout(400)
        res['codex']['groupsShot'] = snap(page, shots, f'10b-codex-groups-{tag}.png')
    except Exception as e:
        res['codex'] = {'error': str(e)[:400]}
        res['fatal'] = str(e)[:400]
    finally:
        ctx.close()
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pkg', required=True)
    ap.add_argument('--out', default='docs/review/w7/GATE')
    ap.add_argument('--port', type=int, default=4177)
    args = ap.parse_args()
    pkg = Path(args.pkg).resolve()
    out = Path(args.out).resolve()
    shots = out / 'shots'
    shots.mkdir(parents=True, exist_ok=True)
    if not (pkg / 'start.py').is_file() or not (pkg / 'dist' / 'index.html').is_file():
        print('包目录缺少 start.py 或 dist/index.html: ' + str(pkg), file=sys.stderr)
        return 2

    proc = subprocess.Popen(
        [sys.executable, str(pkg / 'start.py'), '--no-open', '--port', str(args.port)],
        cwd=str(pkg), stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, start_new_session=True,
    )
    base = f'http://127.0.0.1:{args.port}'
    result = {
        'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
        'packageRoot': str(pkg),
        'server': {'cmd': f'python3 start.py --no-open --port {args.port}', 'base': base},
        'viewports': {},
    }
    try:
        if not wait_port(args.port):
            print('start.py 未能监听端口', file=sys.stderr)
            return 3
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=CHROME, headless=True,
                                        args=['--no-sandbox', '--disable-dev-shm-usage'])
            try:
                for tag, w, h in VIEWPORTS:
                    v = {'size': [w, h]}
                    v['walk'] = walk_viewport(browser, base, shots, tag, w, h)
                    v['breakthrough'] = break_viewport(browser, base, shots, tag, w, h)
                    v['codex'] = codex_viewport(browser, base, shots, tag, w, h)
                    result['viewports'][tag] = v
                    print(f'[{tag}] walk fatal={v["walk"].get("fatal")} footer={v["walk"]["steps"].get("title",{}).get("footer")} '
                          f'firstCardMs={v["walk"]["steps"].get("first_card",{}).get("msFromTitleClick")} '
                          f'ledger={v["walk"]["steps"].get("first_ledger",{}).get("found")} '
                          f'codexTitle={v["codex"].get("codex",{}).get("title","")[:60]}')
            finally:
                browser.close()
    finally:
        try:
            os.killpg(proc.pid, signal.SIGTERM)
        except Exception:
            pass
        try:
            proc.wait(timeout=3)
        except Exception:
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except Exception:
                pass

    # 断言汇总
    checks = {}
    for tag, w, h in VIEWPORTS:
        v = result['viewports'][tag]
        st = v['walk']['steps']
        checks[f'{tag}.footer_version'] = bool(st.get('title', {}).get('versionOk'))
        checks[f'{tag}.first_card_30s'] = bool(st.get('first_card', {}).get('within30s'))
        checks[f'{tag}.no_walk_page_errors'] = len(v['walk']['errors']['pageErrors']) == 0
        checks[f'{tag}.no_walk_h_overflow'] = all(not (st.get(k, {}).get('overflow', {}).get('overflow', False)) for k in ('title', 'first_card', 'fate_flip', 'first_ledger', 'ending'))
        checks[f'{tag}.fate_flip'] = bool(st.get('fate_flip', {}).get('visible'))
        checks[f'{tag}.annual_cards'] = st.get('annual_cards', {}).get('cardCount') == 3
        checks[f'{tag}.first_ledger'] = bool(st.get('first_ledger', {}).get('found'))
        checks[f'{tag}.ending_chapter'] = bool(st.get('ending', {}).get('exists') and st.get('ending', {}).get('chapterKey') == 'stele')
        checks[f'{tag}.breakthrough'] = bool(v['breakthrough'].get('breakthrough', {}).get('opened') and v['breakthrough'].get('breakthrough', {}).get('closed'))
        cx = v['codex'].get('codex', {})
        blob = json.dumps(cx, ensure_ascii=False)
        checks[f'{tag}.codex_numbers_244_190_73'] = ('244' in cx.get('title', '') and '190' in cx.get('title', '') and '73' in cx.get('title', ''))
        checks[f'{tag}.codex_no_317_263_331_277'] = not any(x in blob for x in ('317', '263', '331', '277'))
        checks[f'{tag}.codex_no_errors'] = len(v['codex']['errors']['pageErrors']) == 0 and len(v['codex']['errors']['consoleErrors']) == 0
        checks[f'{tag}.codex_no_overflow'] = not cx.get('overflowX', True)
    result['checks'] = checks
    result['result'] = 'PASS' if all(checks.values()) else 'FAIL'
    out_file = out / 'json' / 'browser-gate.json'
    out_file.parent.mkdir(parents=True, exist_ok=True)
    with open(out_file, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(json.dumps({'result': result['result'], 'checks': checks, 'out': str(out_file)}, ensure_ascii=False, indent=2))
    return 0 if result['result'] == 'PASS' else 1


if __name__ == '__main__':
    raise SystemExit(main())
