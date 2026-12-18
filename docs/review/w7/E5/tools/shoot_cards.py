#!/usr/bin/env python3
"""W7-E5 实机截图（1440×900 / 390×844，48 张卡 × 2 视口 = 96 张）。

用法：
  python3 docs/review/w7/E5/tools/shoot_cards.py --url http://127.0.0.1:8767/scenes.html \
      --ids docs/review/w7/E5/ids.json --out docs/review/w7/E5

走真实 scenes.html + src/scenes.js：
- 初遇/名场面：window.__scene.events() 取真实卡面；
- 共事/了结：先执行开头卡 ledger 选项，再用真实 life.ledgerEventFor() 到期弹出（与 E4 同口径）。
不改仓库构建脚本，不写存档；只隐藏与事件卡无关的浮层。
"""
import argparse, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

SHOW = """
async (task) => {
  const life = await import('./src/life.js');
  const sc = window.__scene;
  const state = sc.state();
  state.life = life.newLife();
  state.merit = 0;
  state.done = {};
  if (!state.spirit) state.spirit = { element: 'water', subElement: 'metal', quality: '中品', grade: 1, traits: [] };
  let l = life.ensure(state);
  try { life.initWorld(state); } catch (e) {}
  l = life.ensure(state);
  l.year = task.age;
  l.span = 95;
  l.lingshi = 20;
  l.origin = 'mountain';
  l.originAt = 16;
  l.way = 'sword';
  l.wayAt = 18;
  if (l.bag) l.bag.sword = l.bag.sword || 'duanshui';
  let card = null;
  if (task.type === 'opener' || task.type === 'name') {
    card = sc.events().find((e) => e.id === task.id);
    if (!card) return { error: 'event not found ' + task.id };
  } else {
    const op = sc.events().find((e) => e.id === `lg_${task.chain}_open`);
    if (!op) return { error: 'chain opener not found ' + task.chain };
    const o = (op.opts || []).find((x) => x.ledger && (!x.cond || x.cond(state))) || (op.opts || [])[0];
    if (!o) return { error: 'opener ledger option not found ' + task.chain };
    try { o.fx(state); } catch (e) { return { error: 'opener fx: ' + e.message }; }
    if (life.takeSpent) { try { life.takeSpent(); } catch (e) {} }
    for (let step = 0; step <= task.stage; step++) {
      const row = (l.ledger || []).find((r) => r.chain === task.chain);
      if (!row) return { error: `ledger row missing at stage ${step} (${task.chain})` };
      l.year = Math.max(l.year, row.due);
      row.shown = -99;
      const c = life.ledgerEventFor(state, task.scene || 'map');
      if (!c) return { error: `ledgerEventFor null at stage ${step} (${task.chain}, year ${l.year})` };
      if (step < task.stage) {
        const opt = (c.opts || []).find((x) => !x.cond || x.cond(state));
        if (!opt) return { error: `no return option at stage ${step}` };
        try { opt.fx(state); } catch (e) { return { error: `return fx stage ${step}: ${e.message}` }; }
        if (life.takeSpent) { try { life.takeSpent(); } catch (e) {} }
      } else {
        card = c;
      }
    }
  }
  if (!card) return { error: 'no card' };
  sc.close();
  sc.card(card, () => {});
  const b = document.querySelector('.ev-body');
  if (b) b.scrollTop = 0;
  return { ok: true, actualId: card.id, title: card.title, kicker: card.kicker || '' };
}
"""

HIDE_FLOATS = """
() => {
  const t = document.getElementById('toast');
  if (t) { t.textContent = ''; t.classList.remove('show'); }
  const ac = document.getElementById('act-card');
  if (ac) { ac.hidden = true; ac.style.display = 'none'; }
  const lg = document.getElementById('life-goal');
  if (lg) { lg.hidden = true; lg.style.display = 'none'; }
  document.querySelectorAll('.achv-toast,.ach-toast').forEach((e) => e.remove());
  const b = document.querySelector('.ev-body');
  if (b) b.scrollTop = 0;
}
"""

READ_INFO = """
() => {
  const title = (document.querySelector('.ev-title')?.textContent || '').trim();
  const kicker = (document.querySelector('.ev-kicker')?.textContent || '').trim();
  const opts = [...document.querySelectorAll('[data-ev]')].map((b) => b.querySelector('.lx-opt-t')?.textContent?.trim() || b.textContent.trim());
  const body = document.querySelector('.ev-body');
  return {
    title, kicker, opts, optCount: opts.length,
    bodyScrollH: body ? body.scrollHeight : 0,
    bodyClientH: body ? body.clientHeight : 0,
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    panelOpen: !!document.querySelector('.panel.ev-panel'),
  };
}
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', default='http://127.0.0.1:8767/scenes.html')
    ap.add_argument('--ids', required=True)
    ap.add_argument('--out', default='docs/review/w7/E5')
    args = ap.parse_args()

    out = Path(args.out)
    shot_dir = out / 'shots'
    shot_dir.mkdir(parents=True, exist_ok=True)
    tasks = json.loads(Path(args.ids).read_text(encoding='utf-8'))
    result = {'url': args.url, 'viewports': {}, 'pass': 0, 'fail': 0, 'issues': []}

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path='/opt/google/chrome/chrome',
            args=['--no-sandbox', '--disable-dev-shm-usage'],
            headless=True,
        )
        for vw, vh, tag in [(1440, 900, '1440'), (390, 844, '390')]:
            ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1)
            page = ctx.new_page()
            page_errors = []
            known = []
            page.on('pageerror', lambda e, bag=page_errors: bag.append(str(e)))
            page.on('response', lambda r, bag=known: bag.append((r.status, r.url)) if r.status >= 400 else None)
            page.goto(args.url, wait_until='domcontentloaded', timeout=90000)
            page.wait_for_function('window.__scene && window.__scene.events && window.__scene.events().length > 700', timeout=90000)
            rows = []
            for task in tasks:
                trig = page.evaluate(SHOW, task)
                if not trig.get('ok'):
                    result['fail'] += 1
                    result['issues'].append({'tag': tag, 'seq': task['seq'], 'slug': task['slug'], 'error': trig.get('error')})
                    rows.append({'seq': task['seq'], 'slug': task['slug'], 'ok': False, 'error': trig.get('error')})
                    continue
                page.wait_for_timeout(750)
                page.evaluate(HIDE_FLOATS)
                info = page.evaluate(READ_INFO)
                fname = f"{task['seq']:02d}-{task['slug']}-{tag}.jpg"
                page.screenshot(path=str(shot_dir / fname), type='jpeg', quality=85)
                ok = (
                    info['title'] == task['title']
                    and info['optCount'] == 3
                    and info['panelOpen']
                    and info['overflowX'] <= 0
                )
                if ok:
                    result['pass'] += 1
                else:
                    result['fail'] += 1
                    result['issues'].append({'tag': tag, 'seq': task['seq'], 'slug': task['slug'], 'info': info, 'want': task['title']})
                rows.append({'seq': task['seq'], 'slug': task['slug'], 'ok': ok, **info, 'shot': str(shot_dir / fname)})
            result['viewports'][tag] = {
                'size': [vw, vh],
                'pageErrors': page_errors,
                'httpErrors': [f'{s} {u}' for s, u in known if '/assets/cg/w7-e5-' not in u],
                'cg404': sorted({u for s, u in known if '/assets/cg/w7-e5-' in u}),
                'cards': rows,
            }
            ctx.close()
        browser.close()

    (out / 'shoot-result.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f"PASS {result['pass']} / FAIL {result['fail']}")
    for tag, v in result['viewports'].items():
        print(f"{tag}: pageErrors={len(v['pageErrors'])} cg404={len(v['cg404'])} extraHttpErrors={len(v['httpErrors'])}")
    if result['fail']:
        print('issues:', json.dumps(result['issues'][:8], ensure_ascii=False))
        sys.exit(1)


if __name__ == '__main__':
    main()
