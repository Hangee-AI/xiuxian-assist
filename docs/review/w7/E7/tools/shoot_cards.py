#!/usr/bin/env python3
"""W7-E1 实机事件卡截图（1440×900 / 390×844，共 30 张 × 2 视口）。

用法：
  python3 docs/review/w7/E1/tools/shoot_cards.py --url http://127.0.0.1:8765/scenes.html \
      --ids /tmp/w7e1-ids.json --out docs/review/w7/E1

说明：走真实 scenes.html + src/scenes.js（临时静态服务，未改仓库构建脚本），
用既有调试口 window.__scene.card(card) 渲染事件卡，点选前截图；
缺 B2 插画时 cgBanner 自动摘掉，不留破图。
"""
import argparse, json, os, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', default='http://127.0.0.1:8765/scenes.html')
    ap.add_argument('--ids', required=True, help='JSON: [{id, age, ...}]')
    ap.add_argument('--out', default='docs/review/w7/E1')
    ap.add_argument('--shot-dir', default=None)
    args = ap.parse_args()

    out = Path(args.out)
    shot_dir = Path(args.shot_dir) if args.shot_dir else out / 'shots'
    shot_dir.mkdir(parents=True, exist_ok=True)
    cards = json.loads(Path(args.ids).read_text(encoding='utf-8'))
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
            page.wait_for_function(
                'window.__scene && window.__scene.events && window.__scene.events().filter(e=>e.id.startsWith("a2e15_")).length===30',
                timeout=90000,
            )
            rows = []
            for idx, c in enumerate(cards, 1):
                cid, age = c['id'], int(c['age'])
                page.evaluate(
                    """([cid, age]) => {
                        const sc = window.__scene;
                        const l = sc.state().life;
                        l.year = age;
                        l.span = 90;
                        l.origin = l.origin || 'mountain';
                        l.way = l.way || 'sword';
                        l.wayAt = l.wayAt || 18;
                        if (age >= 45) l.realm = Math.max(l.realm || 0, 1);
                        sc.close();
                        const c = sc.events().find(e => e.id === cid);
                        sc.card(c, () => {});
                        const b = document.querySelector('.ev-body');
                        if (b) b.scrollTop = 0;
                        const t = document.getElementById('toast');
                        if (t) t.textContent = '';
                        document.querySelectorAll('.achv-toast,.ach-toast').forEach(e => e.remove());
                    }""",
                    [cid, age],
                )
                page.wait_for_timeout(900)
                page.evaluate(
                    """() => {
                        const t = document.getElementById('toast');
                        if (t) { t.textContent = ''; t.classList.remove('show'); }
                        const ac = document.getElementById('act-card');
                        if (ac) { ac.hidden = true; ac.style.display = 'none'; }
                        const lg = document.getElementById('life-goal');
                        if (lg) { lg.hidden = true; lg.style.display = 'none'; }
                        document.querySelectorAll('.achv-toast,.ach-toast').forEach(e => e.remove());
                        const b = document.querySelector('.ev-body');
                        if (b) b.scrollTop = 0;
                    }"""
                )
                info = page.evaluate(
                    """(cid) => {
                        const title = (document.querySelector('.ev-title')?.textContent || '').trim();
                        const kicker = (document.querySelector('.ev-kicker')?.textContent || '').trim();
                        const opts = [...document.querySelectorAll('[data-ev]')].map(b => b.querySelector('.lx-opt-t')?.textContent?.trim() || b.textContent.trim());
                        const body = document.querySelector('.ev-body');
                        return {
                            title, kicker, opts,
                            optCount: opts.length,
                            bodyScrollH: body ? body.scrollHeight : 0,
                            bodyClientH: body ? body.clientHeight : 0,
                            overflowX: document.documentElement.scrollWidth - window.innerWidth,
                            panelOpen: !!document.querySelector('.panel.ev-panel'),
                        };
                    }""",
                    cid,
                )
                fname = f'{idx:02d}-{cid}-{tag}.jpg'
                page.screenshot(path=str(shot_dir / fname), type='jpeg', quality=85)
                ok = (
                    info['title'] == c['title']
                    and info['optCount'] == 3
                    and info['panelOpen']
                    and info['overflowX'] <= 0
                )
                if ok:
                    result['pass'] += 1
                else:
                    result['fail'] += 1
                    result['issues'].append({'tag': tag, 'id': cid, 'info': info})
                rows.append({'id': cid, 'ok': ok, **info, 'shot': str(shot_dir / fname)})
            result['viewports'][tag] = {
                'size': [vw, vh],
                'pageErrors': page_errors,
                'httpErrors': [f'{s} {u}' for s, u in known if 'assets/cg/w7-e' not in u],
                'cg404': sorted({u for s, u in known if 'assets/cg/w7-e' in u}),
                'cards': rows,
            }
            ctx.close()
        browser.close()

    (out / 'shoot-result.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f"PASS {result['pass']} / FAIL {result['fail']}")
    for tag, v in result['viewports'].items():
        pe = v['pageErrors']
        print(f"{tag}: pageErrors={len(pe)} cg404={len(v['cg404'])} extraHttpErrors={len(v['httpErrors'])}")
    if result['fail']:
        sys.exit(1)


if __name__ == '__main__':
    main()
