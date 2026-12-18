#!/usr/bin/env python3
"""W7-E2 终章页实机截图（12 结局 × 1440×900 / 390×844）。

用法：
  python3 docs/review/w7/E2/tools/shoot_endings.py --url http://127.0.0.1:8765/scenes.html \
      --out docs/review/w7/E2

说明：走真实 scenes.html + src/scenes.js（临时静态服务，未改仓库构建脚本），
用既有调试口 window.__scene.state()/death() 构造十二种结局并渲染大限/离山页；
截图元素为 .end-chapter（题字 / 判词 / 底图 / 这一世留下了什么 / 回响摘要 / 分享卡入口）。
"""
import argparse, json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

KEYS = ['stele', 'return', 'push', 'back', 'nameless', 'thunder', 'out', 'bound', 'well', 'lamp', 'demon', 'heir']

SETUP = r"""
(key) => {
  const sc = window.__scene;
  const st = sc.state();
  const l = st.life;
  // 统一的人生底账：让「这一世留下了什么 / 回响摘要」都有真实内容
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

  if (key === 'stele') {
    l.story.flags = { resolve: 'up' };
  } else if (key === 'return') {
    l.story.flags = { resolve: 'cut' };
  } else if (key === 'push') {
    l.story.flags = { resolve: 'swap' };
  } else if (key === 'back') {
    l.story.flags = { resolve: 'flee' };
  } else if (key === 'nameless') {
    l.story.flags = {};
  } else if (key === 'thunder') {
    st.tribulation = { ok: false, rate: 0.75 };
    l.story.flags = { resolve: 'up' };
  } else if (key === 'out') {
    l.year = 560; l.span = 560; l.realm = 4;
    l.flags = {};
    l.story = { seen: {}, flags: { departed: 1 } };
  } else if (key === 'bound') {
    l.story.flags = { resolve: 'up' };
    l.ledgerLost = { lg_bad: { year: 80, why: 'refused', name: '沈三', note: '你推掉了沈三那笔旧账', kind: 'favor' } };
  } else if (key === 'well') {
    l.story.flags = { resolve: 'up', well_guard: 1 };
    l.year = 96; l.span = 96;
  } else if (key === 'lamp') {
    l.story.flags = { resolve: 'up', lamp_keeper: 1 };
    l.year = 98; l.span = 98;
  } else if (key === 'demon') {
    l.karma = 7;
    l.craft.paths.dan = { track: 'dark' };
    l.story.flags = { resolve: 'up' };
  } else if (key === 'heir') {
    st.tribulation = null;
    l.flags = {};
    l.story = { seen: {}, flags: { heir: 1 } };
    l.year = 80; l.span = 80;
  }

  try { sc.close(); } catch (e) {}
  l.story.flags = { ...l.story.flags, kneel: 1 };
  l.flags.endingRecorded = 0;
  sc.death();
  return true;
}
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', default='http://127.0.0.1:8765/scenes.html')
    ap.add_argument('--out', default='docs/review/w7/E2')
    args = ap.parse_args()
    out = Path(args.out)
    shots = out / 'shots'
    shots.mkdir(parents=True, exist_ok=True)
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
            http_errors = []
            page.on('pageerror', lambda e, bag=page_errors: bag.append(str(e)))
            page.on('response', lambda r, bag=http_errors: bag.append((r.status, r.url)) if r.status >= 400 else None)
            page.add_init_script("try{localStorage.setItem('lingxu.opened','1');}catch(e){}")
            page.goto(args.url + '?scene=map', wait_until='domcontentloaded', timeout=90000)
            page.wait_for_function('window.__scene && window.__scene.state && window.__scene.death', timeout=90000)
            page.wait_for_timeout(800)
            rows = []
            for idx, key in enumerate(KEYS, 1):
                page.evaluate(SETUP, key)
                page.wait_for_timeout(700)
                page.evaluate("""() => {
                  const t = document.getElementById('toast'); if (t) { t.textContent=''; t.classList.remove('show'); }
                  for (const sel of ['#act-card', '#life-goal', '#hour-guide']) {
                    const el = document.querySelector(sel);
                    if (el) { el.hidden = true; el.style.display = 'none'; }
                  }
                  document.querySelectorAll('.achv-toast,.ach-toast').forEach((e) => e.remove());
                  const c = document.querySelector('.end-chapter');
                  if (c) c.scrollIntoView({ block: 'start' });
                }""")
                page.wait_for_timeout(350)
                info = page.evaluate("""(key) => {
                  const ch = document.querySelector('.end-chapter');
                  const txt = ch ? ch.innerText : '';
                  return {
                    chapterKey: ch ? ch.getAttribute('data-ending-chapter') : '',
                    hasInscription: !!ch && !!ch.querySelector('.ec-inscription') && ch.querySelector('.ec-inscription').textContent.trim().length > 0,
                    hasVerdict: !!ch && !!ch.querySelector('.ec-verdict') && ch.querySelector('.ec-verdict').textContent.trim().length > 0,
                    hasScene: !!ch && !!ch.querySelector('.end-scene'),
                    hasLegacy: txt.includes('这一世留下了什么'),
                    hasEcho: txt.includes('回响摘要'),
                    hasShare: !!ch && !!ch.querySelector('#share-card-chapter'),
                    title: document.querySelector('.lx-sheet-title')?.textContent?.trim() || '',
                    overflowX: document.documentElement.scrollWidth - window.innerWidth,
                    panelOpen: !!(document.getElementById('panel-root') && document.getElementById('panel-root').classList.contains('open'))
                  };
                }""", key)
                fname = f'{idx:02d}-{key}-{tag}.jpg'
                if page.locator('.end-chapter').count():
                    page.locator('.end-chapter').screenshot(path=str(shots / fname), type='jpeg', quality=88)
                else:
                    page.screenshot(path=str(shots / fname), type='jpeg', quality=88)
                ok = (
                    info['chapterKey'] == key
                    and info['hasInscription'] and info['hasVerdict'] and info['hasScene']
                    and info['hasLegacy'] and info['hasEcho'] and info['hasShare']
                    and info['panelOpen'] and info['overflowX'] <= 0
                )
                if ok:
                    result['pass'] += 1
                else:
                    result['fail'] += 1
                    result['issues'].append({'tag': tag, 'key': key, 'info': info})
                rows.append({'key': key, 'ok': ok, **info, 'shot': str(shots / fname)})

            # 分享卡入口点一次（最终页上的「生成分享卡」能打开弹层）
            page.evaluate(SETUP, 'stele')
            page.wait_for_timeout(500)
            share_ok = False
            try:
                page.locator('#share-card-chapter').click(timeout=5000)
                page.wait_for_timeout(500)
                share_ok = page.locator('.lx-share-overlay .lx-share-dialog').count() > 0
                page.keyboard.press('Escape')
                page.wait_for_timeout(200)
            except Exception as e:
                result['issues'].append({'tag': tag, 'share': str(e)})
            result['viewports'][tag] = {
                'size': [vw, vh],
                'pageErrors': page_errors,
                'httpErrors': [f'{s} {u}' for s, u in http_errors],
                'shareDialogOpened': share_ok,
                'endings': rows,
            }
            ctx.close()
        browser.close()

    (out / 'shoot-endings.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f"PASS {result['pass']} / FAIL {result['fail']}")
    for tag, v in result['viewports'].items():
        print(f"{tag}: pageErrors={len(v['pageErrors'])} httpErrors={len(v['httpErrors'])} share={v['shareDialogOpened']}")
    if result['fail']:
        sys.exit(1)


if __name__ == '__main__':
    main()
