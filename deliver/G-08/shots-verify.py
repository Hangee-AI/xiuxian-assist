import json, os, subprocess, time, sys, threading, http.server, socketserver
from playwright.sync_api import sync_playwright

ROOT = '/workspace'
DIST = os.path.join(ROOT, 'dist')
OUT = os.path.join(ROOT, 'deliver/G-08/shots')
os.makedirs(OUT, exist_ok=True)
EXE = '/opt/google/chrome/chrome'
PORT = 8769

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=DIST, **kw)
    def log_message(self, *a):
        pass

srv = socketserver.TCPServer(('127.0.0.1', PORT), Handler)
srv.allow_reuse_address = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{PORT}'

BASE_LIFE = {
    'year': 30, 'span': 120, 'wu': 5, 'karma': 1, 'lingshi': 40, 'realm': 2,
    'heartDemon': 1, 'realmAt': 22,
    'bag': {'herb': 3, 'pill': 1, 'charm': 2, 'tally': 2, 'jade': 1, 'blood': 1, 'hide': 1, 'bone': 1, 'sword': 'duanshui'},
    'people': {
        'shen': {'favor': 55, 'gifts': 0, 'giftYear': -1, 'talkYear': -1, 'joinYear': -1, 'met': True, 'lastLine': ''},
        'chen': {'favor': 42, 'gifts': 0, 'giftYear': -1, 'talkYear': -1, 'joinYear': -1, 'met': True, 'lastLine': ''},
    },
    'met': {'shen': 1, 'chen': 1},
    'ledger': [
        {'id': 'g08_demo_debt', 'chain': 'plain', 'kind': 'debt', 'who': 'shen', 'name': '沈三',
         'amount': 2, 'opened': 24, 'due': 36, 'scene': 'any', 'note': '第 24 年借出去的两块灵石，说好第 36 年还', 'stage': 0, 'shown': -99}
    ],
    'story': {'seen': {}, 'flags': {}},
    'dsl': {'last': 30, 'due': 0, 'dueYear': 0, 'best': 0, 'done': 1},
    'way': 'sword', 'wayAt': 18,
    'origin': 'mountain', 'fateSkipped': 1,
    'run': {'key': 'jindan', 'stage': 0, 'resolved': False, 'at': 18},
    'folk': [], 'worldReady': 0,
    'duel': {'runs': 1, 'wins': 1, 'losses': 0, 'fled': 0, 'lastAt': 30, 'lastFoe': '', 'seen': {}},
}
SAVE = {
    'merit': 165, 'done': {'realm': True, 'sword': True, 'gate': True},
    'spirit': {'element': 'fire', 'purity': 70, 'gradeKey': 'high', 'gradeName': '上品', 'traits': []},
    'tribulation': None,
    'life': BASE_LIFE,
    'saveVersion': 2,
}

CLEAN = """() => {
  document.body.classList.remove('opening','first-run');
  for (const id of ['opening','fate-pick','first-run','first-run-next','mind-call','act-card','life-goal','toast']) {
    const e = document.getElementById(id); if (e) { e.hidden = true; e.style.display = 'none'; e.style.pointerEvents = 'none'; }
  }
  document.querySelectorAll('.act-card.on, #act-card.on').forEach(e => { e.style.display = 'none'; e.style.pointerEvents = 'none'; });
  try { document.getAnimations().forEach(a => { try { a.finish(); } catch(e) {} }); } catch(e) {}
}"""

def new_page(browser, w, h):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, locale='zh-CN')
    ctx.add_init_script(f"""
      localStorage.setItem('lingxu.save.v1', {json.dumps(json.dumps(SAVE, ensure_ascii=False))});
      localStorage.setItem('lingxu.settings.v1', JSON.stringify({{textScale:'standard',highContrast:false,reduceMotion:true}}));
      localStorage.setItem('lingxu.guide.v2', JSON.stringify({{v:2,skipped:true,done:true,seen:true,step:'',at:1}}));
      localStorage.setItem('lingxu.guide.seen', '1');
    """)
    page = ctx.new_page()
    page.goto(BASE + '/scenes.html?scene=map&nointro=1', wait_until='load')
    page.wait_for_timeout(1300)
    page.evaluate(CLEAN)
    page.wait_for_timeout(300)
    return ctx, page

def shot(page, name):
    page.evaluate(CLEAN)
    page.wait_for_timeout(120)
    path = os.path.join(OUT, name)
    page.screenshot(path=path)
    print('shot', name, os.path.getsize(path))

def set_roll(page, v):
    page.evaluate(f"() => {{ Math.random = () => {v}; }}")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=EXE, args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    for vname, (w, h) in [('1440', (1440, 900)), ('390', (390, 844))]:
        # 1. 事件卡：秘境·镜 -- 三选一 + 风险选项牌面
        ctx, page = new_page(browser, w, h)
        page.evaluate("""() => { const c = window.__scene.events().find(e => e.id === 'e_mirror'); window.__scene.card(c); }""")
        page.wait_for_timeout(700)
        page.evaluate(CLEAN)
        shot(page, f'{vname}-01-event-risk-choice.png')
        # 2. 事件卡：检定成
        page.evaluate(CLEAN)
        set_roll(page, 0.01)
        page.click('[data-ev="2"]')
        page.wait_for_timeout(900)
        shot(page, f'{vname}-02-event-risk-success.png')
        ctx.close()

        # 3. 事件卡：检定败（人情豪赌）
        ctx, page = new_page(browser, w, h)
        page.evaluate("""() => { const c = window.__scene.events().find(e => e.id === 'e_wager'); window.__scene.card(c); }""")
        page.wait_for_timeout(700)
        page.evaluate(CLEAN)
        set_roll(page, 0.99)
        page.click('[data-ev="2"]')
        page.wait_for_timeout(900)
        page.evaluate(CLEAN)
        shot(page, f'{vname}-03-event-risk-fail.png')
        ctx.close()

        # 4. 年度行动：探秘境 -- 高风险选项牌面写成算/败果
        ctx, page = new_page(browser, w, h)
        page.evaluate(CLEAN)
        page.click('#dock-actions [data-action="explore"]')
        page.wait_for_timeout(700)
        page.evaluate(CLEAN)
        shot(page, f'{vname}-04-action-risk-choice.png')
        ctx.close()

        # 5. 年度行动：后山采药 检定败的年结反馈
        ctx, page = new_page(browser, w, h)
        page.evaluate(CLEAN)
        page.click('#dock-actions [data-action="explore"]')
        page.wait_for_timeout(500)
        page.evaluate(CLEAN)
        set_roll(page, 0.99)
        page.click('[data-aopt="herb"]')
        page.wait_for_timeout(900)
        for _ in range(10):
            if page.evaluate("() => !!document.querySelector('#year-result.show')"):
                break
            nxt = page.query_selector('#ev-next')
            if nxt and nxt.is_visible():
                nxt.click()
                page.wait_for_timeout(700)
                continue
            opt = page.query_selector('[data-ev="0"]')
            if opt and opt.is_visible():
                opt.click()
                page.wait_for_timeout(800)
                continue
            break
        page.wait_for_timeout(500)
        shot(page, f'{vname}-05-action-risk-result.png')
        ctx.close()

        # 6. 秘境面板：探路检定成
        ctx, page = new_page(browser, w, h)
        page.evaluate("() => window.__scene.open('realm')")
        page.wait_for_timeout(700)
        page.evaluate(CLEAN)
        shot(page, f'{vname}-06-realm-risk-choice.png')
        page.evaluate(CLEAN)
        set_roll(page, 0.01)
        page.click('#realm-check')
        page.wait_for_timeout(800)
        page.evaluate(CLEAN)
        shot(page, f'{vname}-07-realm-risk-success.png')
        ctx.close()

        # 7. 秘境面板：探路检定败
        ctx, page = new_page(browser, w, h)
        page.evaluate("() => window.__scene.open('realm')")
        page.wait_for_timeout(500)
        page.evaluate(CLEAN)
        set_roll(page, 0.99)
        page.click('#realm-check')
        page.wait_for_timeout(800)
        page.evaluate(CLEAN)
        shot(page, f'{vname}-08-realm-risk-fail.png')
        ctx.close()

        # 8. 账本：抵偿检定牌面 + 败的结果
        ctx, page = new_page(browser, w, h)
        page.evaluate("() => window.__scene.open('ledger')")
        page.wait_for_timeout(700)
        page.evaluate(CLEAN)
        try:
            page.locator('[data-lg-act="risk"]').scroll_into_view_if_needed()
            page.wait_for_timeout(250)
        except Exception:
            pass
        shot(page, f'{vname}-09-ledger-risk-choice.png')
        page.evaluate(CLEAN)
        set_roll(page, 0.99)
        page.click('[data-lg-act="risk"]')
        page.wait_for_timeout(900)
        page.evaluate(CLEAN)
        shot(page, f'{vname}-10-ledger-risk-fail.png')
        ctx.close()

        # 9. 人物：押人情豪赌 -- 成与败
        ctx, page = new_page(browser, w, h)
        page.evaluate("() => window.__scene.open('person', 'shen')")
        page.wait_for_timeout(700)
        page.evaluate(CLEAN)
        try:
            page.locator('[data-act="gamble"]').scroll_into_view_if_needed()
            page.wait_for_timeout(250)
        except Exception:
            pass
        shot(page, f'{vname}-11-person-gamble-choice.png')
        page.evaluate(CLEAN)
        set_roll(page, 0.01)
        page.click('[data-act="gamble"]')
        page.wait_for_timeout(800)
        page.evaluate(CLEAN)
        shot(page, f'{vname}-12-person-gamble-success.png')
        ctx.close()

        ctx, page = new_page(browser, w, h)
        page.evaluate("() => window.__scene.open('person', 'shen')")
        page.wait_for_timeout(500)
        page.evaluate(CLEAN)
        set_roll(page, 0.99)
        page.click('[data-act="gamble"]')
        page.wait_for_timeout(800)
        page.evaluate(CLEAN)
        shot(page, f'{vname}-13-person-gamble-fail.png')
        ctx.close()

    browser.close()
srv.shutdown()
print('done')
