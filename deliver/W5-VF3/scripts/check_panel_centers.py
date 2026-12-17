#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W5-VF3：验证 18 个面板打开时，面板中心与 #dock-next-go 中心都命中面板自身。"""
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
  const goR = go.getBoundingClientRect();
  const panel = document.querySelector('#panel-root .panel');
  const pR = panel.getBoundingClientRect();
  const desc = (e) => e ? (e.id ? '#' + e.id : e.tagName + '.' + (typeof e.className === 'string' ? e.className.trim().split(/\\s+/)[0] : '')) : null;
  const topAtPanelCenter = document.elementFromPoint(pR.left + pR.width / 2, pR.top + pR.height / 2);
  const topAtGoCenter = document.elementFromPoint(goR.left + goR.width / 2, goR.top + goR.height / 2);
  return {
    goPointerEvents: getComputedStyle(go).pointerEvents,
    goRect: { l:+goR.left.toFixed(1), t:+goR.top.toFixed(1), w:+goR.width.toFixed(1), h:+goR.height.toFixed(1) },
    panelRect: { l:+pR.left.toFixed(1), t:+pR.top.toFixed(1), w:+pR.width.toFixed(1), h:+pR.height.toFixed(1) },
    panelCenterTop: desc(topAtPanelCenter),
    panelCenterInsidePanel: !!topAtPanelCenter && (topAtPanelCenter === panel || panel.contains(topAtPanelCenter)),
    goCenterTop: desc(topAtGoCenter),
    goCenterInsidePanelRoot: !!topAtGoCenter && (topAtGoCenter.id === 'panel-root' || (topAtGoCenter.closest && !!topAtGoCenter.closest('#panel-root'))),
    goSteals: topAtGoCenter === go || go.contains(topAtGoCenter)
  };
}"""

PANELS = [('bio','self'),('bio','bag'),('mind',None),('ledger',None),('guide',None),('codex',None),
          ('achievements',None),('archive',None),('world',None),('folk',None),('sect',None),('mount',None),
          ('alchemy',None),('fu',None),('zhen',None),('library',None),('shop',None),('saves',None)]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', required=True)
    ap.add_argument('--out', default=str(Path(__file__).resolve().parents[1] / 'results' / 'panel-centers-after.json'))
    args = ap.parse_args()
    out = {'viewport': {'width': 390, 'height': 844}, 'base': args.base, 'panels': []}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/google/chrome/chrome', args=['--no-sandbox','--disable-dev-shm-usage'])
        for pid, arg in PANELS:
            ctx = b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, device_scale_factor=1)
            pg = ctx.new_page()
            try:
                pg.goto(args.base.rstrip('/') + '/scenes.html?scene=map&nointro=1', wait_until='load', timeout=30000)
                pg.wait_for_timeout(900)
                pg.evaluate(CLEAN); pg.wait_for_timeout(200)
                pg.evaluate("(a)=>{const s=window.__scene; if(!s)return; if(a.arg) s.open(a.pid,a.arg); else s.open(a.pid);}", {'pid':pid,'arg':arg})
                pg.wait_for_timeout(400)
                r = pg.evaluate(JS)
                r['state'] = 'panel-' + pid + ('-' + arg if arg else '')
                r['ok'] = (not r['goSteals']) and r['panelCenterInsidePanel'] and r['goCenterInsidePanelRoot']
                out['panels'].append(r)
            finally:
                ctx.close()
        b.close()
    out['passed'] = sum(1 for r in out['panels'] if r.get('ok'))
    out['total'] = len(out['panels'])
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f"panel centers: {out['passed']}/{out['total']} OK -> {args.out}")
    for r in out['panels']:
        print(r['state'], 'OK' if r['ok'] else 'FAIL', 'panelCenter=', r['panelCenterTop'], 'goCenter=', r['goCenterTop'], 'goPE=', r['goPointerEvents'])

if __name__ == '__main__':
    main()
