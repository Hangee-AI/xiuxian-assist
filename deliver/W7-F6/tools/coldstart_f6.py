#!/usr/bin/env python3
"""W7-F6 · 冷启动 10 分钟自测（真实 Chromium，默认 60s/年，不加速）。

用法（先准备临时预览站，见 REPORT_W7-F6.md §复跑）：
    python3 docs/review/w7/F6/tools/coldstart_f6.py --root /tmp/f6-serve --out docs/review/w7/F6 --duration 600

产出：
    docs/review/w7/F6/coldstart-10min.json   完整事件日志 + 里程碑 + 汇总
    docs/review/w7/F6/coldstart-10min.log    逐行文本日志
    docs/review/w7/F6/coldstart/shots/*.png  里程碑与每 60s 截图
"""
import argparse, functools, http.server, json, socketserver, threading, time, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright

SNAP = """() => {
  const q=(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); const st=getComputedStyle(e); const vis=r.width>0&&r.height>0&&st.display!=='none'&&st.visibility!=='hidden'&&Number(st.opacity)>0; return {vis, hidden:e.hidden, txt:(e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,400)};};
  const s = window.__scene ? window.__scene.state() : null;
  const l = s && s.life ? s.life : null;
  const panel = document.getElementById('panel-root');
  return {
    url: location.href,
    bodyClass: document.body.className,
    cur: document.body.classList.contains('on-map') ? 'map' : 'scene',
    panelOpen: !!(panel && panel.classList.contains('open')),
    panelPid: panel ? (panel.dataset.pid||'') : '',
    panelText: panel && panel.classList.contains('open') ? (panel.innerText||'').replace(/\\s+/g,' ').trim().slice(0,900) : '',
    hasEv: !!document.querySelector('#panel-root [data-ev]'),
    evNext: !!document.getElementById('ev-next'),
    roll: !!document.getElementById('roll'),
    breakMode: document.querySelectorAll('#panel-root [data-break-mode]').length,
    aopt: document.querySelectorAll('#panel-root [data-aopt]').length,
    yopt: document.querySelectorAll('#panel-root [data-y]').length,
    lgAct: document.querySelectorAll('#panel-root [data-lg-act]').length,
    hqOpt: document.querySelectorAll('#panel-root [data-hq-opt]').length,
    hqContinue: !!document.getElementById('hq-continue'),
    hqSkip: !!document.getElementById('hq-skip'),
    cdAct: document.querySelectorAll('#card-duel [data-cd-act], #card-duel .cd-act').length,
    cdClose: !!document.querySelector('#card-duel [data-cd-close]'),
    breakCine: !!document.getElementById('break-cine'),
    fate: q('#fate-pick:not([hidden])'),
    firstRun: q('#first-run:not([hidden])'),
    firstRunNext: q('#first-run-next:not([hidden])'),
    prologue: q('#lx-prologue'),
    hour: q('#hour-guide:not([hidden])'),
    hgCta: q('#hg-cta'),
    final: q('.lx-final'),
    reborn: !!document.getElementById('reborn'),
    state: s ? {
      year: l.year, span: l.span, realm: l.realm, merit: s.merit,
      wu: l.wu||0, karma: l.karma||0,
      dao: Math.max(0, Math.round((s.merit||0)+(l.wu||0)*4-(l.karma||0)*5
        + Math.min(3,(l.bag&&l.bag.pill)||0)*1 + Math.min(2,(l.bag&&l.bag.charm)||0)*2
        + Math.min(3,(l.bag&&l.bag.tally)||0)*4 + Math.min(1,(l.bag&&l.bag.jade)||0)*3
        + Math.min(1,(l.bag&&l.bag.sword)||0)*4)),
      ledger: (l.ledger||[]).length, ledgerIds: (l.ledger||[]).map(x=>x.id),
      chron: (l.chronicle||[]).length, echoAt: l.echoAt||0,
      freshEcho: (l.chronicle||[]).filter(c=>!c.echoed && c.year < l.year-2 && ['evil','bond','omen'].includes(c.kind)).length,
      seen: Object.keys(l.seen||{}).length, origin: l.origin,
      spirit: s.spirit ? s.spirit.element : null,
      fate: l.fateCard||null, way: l.way||null,
    } : null
  };
}"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default='/tmp/f6-serve')
    ap.add_argument('--out', default='docs/review/w7/F6')
    ap.add_argument('--duration', type=float, default=600)
    ap.add_argument('--port', type=int, default=4220)
    args = ap.parse_args()
    out = Path(args.out).resolve()
    shots = out / 'coldstart' / 'shots'
    shots.mkdir(parents=True, exist_ok=True)

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class Reuse(socketserver.TCPServer):
        allow_reuse_address = True
    httpd = Reuse(('127.0.0.1', args.port), functools.partial(Quiet, directory=str(Path(args.root).resolve())))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{args.port}'

    log = []
    T0 = time.time()
    def now(): return round(time.time() - T0, 1)
    def record(kind, data=None):
        rec = {'t': now(), 'kind': kind}
        if data: rec.update(data)
        log.append(rec)
        print(json.dumps(rec, ensure_ascii=False), flush=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/opt/google/chrome/chrome', headless=True,
                                    args=['--no-sandbox', '--disable-dev-shm-usage'])
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
        page = ctx.new_page()
        errs, cons, bad = [], [], []
        page.on('pageerror', lambda e: (errs.append(str(e)), record('pageerror', {'err': str(e)})))
        page.on('console', lambda m: cons.append((m.type, m.text)) if m.type == 'error' else None)
        page.on('response', lambda r: bad.append((r.status, r.url)) if r.status >= 400 else None)
        page.goto(base + '/', wait_until='domcontentloaded'); page.wait_for_timeout(700)
        page.evaluate("localStorage.clear()"); page.reload(wait_until='domcontentloaded'); page.wait_for_timeout(700)
        page.evaluate("document.getElementById('menu-new').click()")
        page.wait_for_url('**/scenes.html?first=1'); page.wait_for_timeout(500)
        T0 = time.time()
        record('start')

        milestone = {
            'firstcard': False, 'firstledger': False, 'firstecho_ledger': False,
            'firstecho_old': False, 'firstbreak': False, 'ending': False,
        }
        shot_names = {
            'firstcard': '01-first-card.png',
            'firstledger': '02-first-ledger.png',
            'firstecho_ledger': '03-first-echo-ledger.png',
            'firstecho_old': '04-old-echo.png',
            'firstbreak': '05-first-breakthrough.png',
            'ending': '06-ending.png',
        }
        def mark(name, st, extra=None):
            if milestone.get(name): return
            milestone[name] = True
            try: page.screenshot(path=str(shots / shot_names[name]))
            except Exception: pass
            rec = {'name': name, 'state': st}
            if extra: rec.update(extra)
            record('milestone', rec)

        last_action = 0.0
        last_sig = ''
        action_count = 0
        last_periodic = 0
        # 玩家节奏：读卡/读面板留一点时间；默认 60s/年，不加速
        PACE = {
            'pick_ev': 1.3, 'ev_next': 0.7, 'annual_opt': 0.9, 'dock_travel': 0.8,
            'dock_work': 0.8, 'dock_seclude': 0.8, 'confirm_fate': 0.4,
        }
        while time.time() - T0 < args.duration:
            time.sleep(0.35)
            try:
                s = page.evaluate(SNAP)
            except Exception as e:
                record('eval_err', {'err': str(e)}); continue
            st = s.get('state') or {}
            if s.get('hasEv'):
                mark('firstcard', st)
            if st.get('ledger', 0) > 0:
                mark('firstledger', st)
            if s.get('panelOpen') and ('债 找 上 门' in s.get('panelText', '') or '因果 ·' in s.get('panelText', '')):
                mark('firstecho_ledger', st, {'panel': s.get('panelText', '')[:240]})
            if st.get('echoAt', 0) > 0:
                mark('firstecho_old', st)
            if st.get('realm', 0) > 0:
                mark('firstbreak', st)
            if (s.get('final') and s['final'].get('vis')) or s.get('reborn'):
                if not milestone['ending']:
                    mark('ending', st)
                # 结局后点「重入轮回」继续把 10 分钟走满（不改结局判定）
                if time.time() - last_action >= 1.2:
                    try:
                        page.evaluate("document.getElementById('reborn')?.click()")
                        record('ending_continue', {'state': st})
                    except Exception as e:
                        record('ending_continue_err', {'err': str(e)})
                    last_action = time.time(); last_sig = 'ending_continue'
                    time.sleep(1.5)
                continue
            # 每 60s 留一张当前画面
            if now() - last_periodic >= 60:
                last_periodic = now()
                try: page.screenshot(path=str(shots / f't{int(last_periodic):03d}.png'))
                except Exception: pass
                record('periodic', {'state': st, 'panel': s.get('panelText', '')[:160]})

            act = None
            if s['prologue'] and s['prologue'].get('vis'):
                act = ('skip_prologue', "document.getElementById('lx-pg-skip')?.click()")
            elif s['firstRun'] and s['firstRun'].get('vis'):
                if not page.evaluate("!!document.querySelector('#first-run [data-fr-gender].on')"):
                    act = ('pick_gender', "document.querySelector('#first-run [data-fr-gender]')?.click()")
                elif page.evaluate("document.getElementById('fr-name').value === ''"):
                    act = ('fill_name', "(()=>{const i=document.getElementById('fr-name'); i.value='青岚'; i.dispatchEvent(new Event('input',{bubbles:true}));})()")
                else:
                    act = ('start_run', "document.getElementById('first-run-go')?.click()")
            elif s['fate'] and s['fate'].get('vis'):
                if page.evaluate("!!document.querySelector('#fate-pick .fp-locking')"):
                    act = ('wait_fate', None)
                else:
                    act = ('confirm_fate', "document.querySelector('#fate-pick [data-fp-confirm]')?.click()")
            elif s['firstRunNext'] and s['firstRunNext'].get('vis'):
                act = ('firstrun_next', "document.getElementById('first-run-next-go')?.click()")
            elif s['hasEv']:
                info = page.evaluate("""() => { const p=document.querySelector('.ev-panel'); return {cls:p?.className||'', kicker:p?.querySelector('.lx-kicker')?.innerText||'', title:p?.querySelector('.lx-title,.ev-title')?.innerText||'', opts:[...p.querySelectorAll('[data-ev]')].map(b=>(b.innerText||'').replace(/\\s+/g,' ').trim().slice(0,80))}; }""")
                record('card', {'info': info, 'state': st})
                act = ('pick_ev', "document.querySelector('#panel-root [data-ev]')?.click()")
            elif s['evNext']:
                act = ('ev_next', "document.getElementById('ev-next')?.click()")
            elif s.get('breakCine'):
                act = ('skip_breakcine', "document.getElementById('break-cine')?.click()")
            elif s['cdClose']:
                act = ('cd_close', "document.querySelector('#card-duel [data-cd-close]')?.click()")
            elif s['cdAct']:
                act = ('cd_act', "document.querySelector('#card-duel [data-cd-act], #card-duel .cd-act')?.click()")
            elif s['panelOpen']:
                if s['roll']:
                    act = ('roll_spirit', "document.getElementById('roll')?.click()")
                elif s['breakMode']:
                    act = ('breakthrough', "document.querySelector('#panel-root [data-break-mode]')?.click()")
                elif s['hqOpt']:
                    act = ('heart_q', "document.querySelector('#panel-root [data-hq-opt]')?.click()")
                elif s['hqContinue']:
                    act = ('heart_continue', "document.querySelector('#panel-root #hq-continue')?.click()")
                elif s['hqSkip']:
                    act = ('heart_skip', "document.querySelector('#panel-root #hq-skip')?.click()")
                elif s['aopt']:
                    act = ('annual_opt', "document.querySelector('#panel-root [data-aopt]')?.click()")
                elif s['yopt']:
                    act = ('year_opt', "document.querySelector('#panel-root [data-y]')?.click()")
                elif s['lgAct']:
                    act = ('ledger_act', "document.querySelector('#panel-root [data-lg-act]')?.click()")
                elif page.evaluate("!!document.querySelector('#panel-root #bt-clear')"):
                    act = ('bt_clear', "document.querySelector('#panel-root #bt-clear')?.click()")
                elif page.evaluate("!!document.querySelector('#panel-root #craft-again')"):
                    act = ('craft_again', "document.querySelector('#panel-root #craft-again')?.click()")
                elif page.evaluate("!!document.querySelector('#panel-root [data-close]')"):
                    act = ('close_panel', "document.querySelector('#panel-root [data-close]')?.click()")
                else:
                    record('panel_unknown', {'text': s.get('panelText', '')[:400]})
                    act = ('escape_panel', "document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))")
            elif s['hour'] and s['hour'].get('vis'):
                if s['hgCta'] and s['hgCta'].get('vis'):
                    act = ('hg_cta', "document.getElementById('hg-cta')?.click()")
                elif page.evaluate("!!document.getElementById('hg-ok')"):
                    act = ('hg_ok', "document.getElementById('hg-ok')?.click()")
                elif page.evaluate("!!document.getElementById('hg-x')"):
                    act = ('hg_x', "document.getElementById('hg-x')?.click()")
            elif s['cur'] == 'map' and page.evaluate("!document.getElementById('map-dock').hidden"):
                yr = st.get('year', 16); ledger = st.get('ledger', 0)
                dao = st.get('dao') or 0; realm = st.get('realm', 0)
                if yr < 18 or ledger == 0:
                    actid = 'travel'
                elif realm == 0 and dao >= 80:
                    act = ('open_break', "document.getElementById('btn-break')?.click()")
                elif realm == 0:
                    # 静修/营生攒道行，穿插游历触发路上事件与旧事回望
                    actid = 'travel' if (action_count % 4 == 0) else 'work'
                else:
                    actid = 'travel' if (action_count % 3 == 0) else 'seclude'
                if act is None:
                    act = (f'dock_{actid}', f"document.querySelector('#dock-actions [data-action=\"{actid}\"]')?.click()")

            if act:
                name, expr = act
                if name == 'wait_fate':
                    time.sleep(0.4); continue
                if time.time() - last_action < max(0.45, PACE.get(name, 0.45)):
                    continue
                if name == last_sig and name not in ('skip_prologue', 'pick_gender', 'fill_name', 'start_run', 'ev_next'):
                    # 避免同一动作在 1.2s 内重复
                    if time.time() - last_action < 1.2:
                        continue
                last_action = time.time(); last_sig = name; action_count += 1
                try:
                    if expr: page.evaluate(expr)
                    if name not in ('skip_prologue', 'wait_fate'):
                        record('action', {'name': name, 'state': st})
                except Exception as e:
                    record('action_err', {'name': name, 'err': str(e)})

        final = page.evaluate(SNAP)
        summary = {
            'duration_sec': round(time.time() - T0, 1),
            'milestones': {k: next((r for r in log if r.get('kind') == 'milestone' and r.get('name') == k), None) for k in milestone},
            'final_state': final.get('state'),
            'actions': action_count,
            'page_errors': errs[:20],
            'bad_responses': bad[:20],
        }
        record('end', summary)
        (out / 'coldstart-10min.json').write_text(json.dumps({'summary': summary, 'events': log}, ensure_ascii=False, indent=1))
        (out / 'coldstart-10min.log').write_text('\n'.join(json.dumps(r, ensure_ascii=False) for r in log) + '\n')
        browser.close()
    httpd.shutdown()


if __name__ == '__main__':
    main()
