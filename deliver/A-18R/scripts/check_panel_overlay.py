#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""检查面板打开时底栏「去」按钮是否仍在上层接收点击（只读）。"""
import argparse, json
from pathlib import Path
from playwright.sync_api import sync_playwright

CLEAN = """() => {
  document.body.classList.remove('opening','first-run');
  for (const id of ['opening','fate-pick','first-run','first-run-next']) {
    const e = document.getElementById(id); if (e) { e.hidden = true; e.style.display = 'none'; }
  }
}"""

JS = """() => {
  const go = document.getElementById('dock-next-go');
  const dock = document.getElementById('map-dock');
  const root = document.getElementById('panel-root');
  if (!go || !dock || !root) return {missing:true};
  const r = go.getBoundingClientRect();
  const cx = r.left + r.width/2, cy = r.top + r.height/2;
  const top = document.elementFromPoint(cx, cy);
  const cs = getComputedStyle(go), ds = getComputedStyle(dock), rs = getComputedStyle(root);
  const hits = [...root.querySelectorAll('button,a[href],input,select,textarea,label,summary,[role=button]')].map(e => {
    const q = e.getBoundingClientRect(); if (!(q.width&&q.height)) return null;
    const same = !(q.right < r.left || q.left > r.right || q.bottom < r.top || q.top > r.bottom);
    if (!same) return null;
    const mid = document.elementFromPoint(q.left+q.width/2, q.top+q.height/2);
    return {text:(e.innerText||e.value||e.getAttribute('aria-label')||'').trim().slice(0,20), rect:{l:+q.left.toFixed(1),t:+q.top.toFixed(1),w:+q.width.toFixed(1),h:+q.height.toFixed(1)}, centerTop: mid ? (mid.id ? '#'+mid.id : mid.tagName+'.'+(typeof mid.className==='string'?mid.className.trim().split(/\\s+/)[0]:'')) : null};
  }).filter(Boolean);
  return {
    panelPid: root.dataset.pid || null,
    dock: {opacity: ds.opacity, pointerEvents: ds.pointerEvents, zIndex: ds.zIndex},
    panelRoot: {zIndex: rs.zIndex, display: rs.display},
    go: {hidden: go.hidden, opacity: cs.opacity, pointerEvents: cs.pointerEvents, rect: {l:+r.left.toFixed(1), t:+r.top.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)}},
    topAtGoCenter: top ? (top.id ? '#'+top.id : top.tagName+'.'+(typeof top.className==='string'?top.className.trim().split(/\\s+/)[0]:'')) : null,
    goSteals: top === go || go.contains(top),
    intersectingPanelControls: hits
  };
}"""

PANELS = [('bio','self'),('bio','bag'),('mind',None),('ledger',None),('guide',None),('codex',None),
          ('achievements',None),('archive',None),('world',None),('folk',None),('sect',None),('mount',None),
          ('alchemy',None),('fu',None),('zhen',None),('library',None),('shop',None),('saves',None)]

def run(browser, base, label):
    out = {'label':label,'base':base,'viewport':{'width':390,'height':844},'panels':[]}
    for pid, arg in PANELS:
        ctx = browser.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        pg = ctx.new_page()
        try:
            pg.goto(base + '/scenes.html?scene=map&nointro=1', wait_until='load', timeout=30000)
            pg.wait_for_timeout(900)
            pg.evaluate(CLEAN); pg.wait_for_timeout(200)
            pg.evaluate("(a)=>{const s=window.__scene; if(!s)return; if(a.arg) s.open(a.pid,a.arg); else s.open(a.pid);}", {'pid':pid,'arg':arg})
            pg.wait_for_timeout(500)
            r = pg.evaluate(JS)
            r['state'] = 'panel-'+pid+('-'+arg if arg else '')
            out['panels'].append(r)
            print(label, r['state'], 'steals=',r.get('goSteals'), 'go=',r.get('go',{}).get('rect'), 'inter=',len(r.get('intersectingPanelControls',[])))
        except Exception as e:
            out['panels'].append({'state':pid,'error':str(e)[:200]})
        finally:
            ctx.close()
    return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--after', required=True); ap.add_argument('--before', required=True)
    ap.add_argument('--out', default=str(Path(__file__).resolve().parents[1] / 'results'))
    a = ap.parse_args()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/google/chrome/chrome', args=['--no-sandbox','--disable-dev-shm-usage'])
        for lbl, base in [('after',a.after),('before',a.before)]:
            r = run(b, base.rstrip('/'), lbl)
            Path(a.out).mkdir(parents=True, exist_ok=True)
            Path(a.out, f'panel-overlay-{lbl}.json').write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding='utf-8')
        b.close()
