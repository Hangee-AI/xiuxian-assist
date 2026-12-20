#!/usr/bin/env python3
"""R-23 验收 · H4 复核：
1) 旧 8 首 BGM 资产清单（大小/时长）与运行时实际播放曲目（title/main/tribulation/ending）
2) 音效试听页 docs/review/audio-audition/index.html 离线 file:// 可打开、12 类 36 候选可加载可播
用法: python3 docs/review/r23/accept/tools/verify_h4.py
输出: docs/review/r23/accept/h4/{bgm-assets.json,bgm-runtime-probe.json,audition-verify.json,audition-page.png}
"""
import json, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'docs/review/r23/accept/h4'
CHROME = '/opt/google/chrome/chrome'
BASE = 'http://127.0.0.1:8791'

OLD_BGM = ['bgm-1.mp3', 'bgm-2.mp3', 'bgm-3.mp3', 'bgm-4.mp3', 'bgm-5.mp3', 'bgm-6.mp3', 'battle.mp3', 'ending.mp3']
W7_OGG = ['theme-title-01.ogg', 'bgm-gate-01.ogg', 'bgm-main-01.ogg', 'bgm-backhill-01.ogg', 'bgm-tribulation-01.ogg']


def probe_media(p: Path):
    sz = p.stat().st_size
    dur = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                   '-of', 'csv=p=0', str(p)]).decode().strip()
    return {'file': str(p.relative_to(ROOT)), 'bytes': sz, 'durationSec': round(float(dur), 3)}


AUDIO_HOOK = r"""
try {
  window.__audios = [];
  const OA = window.Audio;
  window.Audio = function (src) {
    const a = new OA(src);
    try { a.__src = String(src); } catch (e) {}
    window.__audios.push(a);
    return a;
  };
  window.Audio.prototype = OA.prototype;
} catch (e) {}
"""

ACTIVE_AUDIO = r"""() => (window.__audios || []).map((a) => ({
  src: (a.__src || a.src || '').split('/').pop().split('?')[0],
  paused: a.paused, currentTime: Number((a.currentTime || 0).toFixed(2)),
  readyState: a.readyState, volume: a.volume,
})).filter((x) => !x.paused || x.currentTime > 0)"""


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    fixture = json.loads((ROOT / 'docs/review/r23/accept/tools/ls-fixture.json').read_text(encoding='utf-8'))
    init_js = AUDIO_HOOK + "try{" + "".join(
        f"localStorage.setItem({json.dumps(k)}, {json.dumps(v)});" for k, v in fixture.items()
    ) + "}catch(e){}"

    # 1. 资产清单
    assets = {
        'old8': [dict(probe_media(ROOT / 'public/assets/voice/bgm' / n), role=r) for n, r in zip(
            OLD_BGM, ['日常一（主菜单/场景）', '日常二', '日常三', '日常四', '日常五', '日常六', '战斗 / 渡劫', '结局 / 大限'])],
        'w7_ogg_offline': [dict(probe_media(ROOT / 'public/assets/voice/bgm' / n), role=r) for n, r in zip(
            W7_OGG, ['标题主题曲（已下线）', '山门（已下线）', '主游戏（已下线）', '后山（已下线）', '渡劫/结局（已下线）'])],
    }
    (OUT / 'bgm-assets.json').write_text(json.dumps(assets, ensure_ascii=False, indent=2), encoding='utf-8')

    runtime = {'title': {}, 'main': {}, 'tribulation': {}, 'ending': {}, 'errors': []}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True,
                                    args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])

        def new_page(ctx):
            pg = ctx.new_page()
            pg.on('pageerror', lambda e: runtime['errors'].append('pageerror:' + str(e)))
            pg.on('console', lambda m: runtime['errors'].append('console:' + m.text) if m.type == 'error' else None)
            return pg

        # title
        ctx = browser.new_context(viewport={'width': 1366, 'height': 768})
        ctx.add_init_script(init_js)
        pg = new_page(ctx)
        pg.goto(BASE + '/', wait_until='load')
        pg.wait_for_timeout(900)
        pg.mouse.click(5, 5)
        pg.wait_for_timeout(1800)
        runtime['title'] = {'audios': pg.evaluate(ACTIVE_AUDIO)}
        ctx.close()

        # main + tribulation
        ctx = browser.new_context(viewport={'width': 1366, 'height': 768})
        ctx.add_init_script(init_js)
        pg = new_page(ctx)
        pg.goto(BASE + '/scenes.html?scene=map', wait_until='load')
        pg.wait_for_timeout(1200)
        pg.mouse.click(5, 5)
        pg.wait_for_timeout(1600)
        runtime['main'] = {'audios': pg.evaluate(ACTIVE_AUDIO)}
        pg.evaluate("window.__scene.open('tribulation', { _raw: 1 })")
        pg.wait_for_timeout(1600)
        runtime['tribulation'] = {'audios': pg.evaluate(ACTIVE_AUDIO)}
        ctx.close()

        # ending / death
        ctx = browser.new_context(viewport={'width': 1366, 'height': 768})
        ctx.add_init_script(init_js)
        pg = new_page(ctx)
        pg.goto(BASE + '/scenes.html?scene=map', wait_until='load')
        pg.wait_for_timeout(1200)
        pg.mouse.click(5, 5)
        pg.wait_for_timeout(1000)
        pg.evaluate("window.__scene.death()")
        pg.wait_for_timeout(700)
        for _ in range(4):
            if pg.locator('#hq-skip:visible').count():
                pg.click('#hq-skip')
                pg.wait_for_timeout(600)
            else:
                break
        pg.wait_for_timeout(1500)
        runtime['ending'] = {'audios': pg.evaluate(ACTIVE_AUDIO),
                             'finalPanel': pg.evaluate("!!document.querySelector('#panel-root.open .lx-final')")}
        ctx.close()

        # 2. 试听页 file:// 打开核验
        meta = json.loads((ROOT / 'docs/review/audio-audition/audio/metadata.json').read_text(encoding='utf-8'))
        page_path = ROOT / 'docs/review/audio-audition/index.html'
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
        pg = ctx.new_page()
        aud_errs = []
        pg.on('pageerror', lambda e: aud_errs.append('pageerror:' + str(e)))
        pg.on('console', lambda m: aud_errs.append('console:' + m.text) if m.type == 'error' else None)
        pg.goto(page_path.as_uri(), wait_until='load')
        pg.wait_for_timeout(1200)
        counts = pg.evaluate("""() => ({
          items: new Set([...document.querySelectorAll('[data-item]')].map(e => e.dataset.item)).size,
          audioEls: document.querySelectorAll('audio').length,
          candEls: document.querySelectorAll('[data-item][data-cand]').length,
          title: document.title,
          hasExportCsv: !!document.getElementById('export-csv'),
        })""")
        loaded = pg.evaluate("""async () => {
          const as = [...document.querySelectorAll('audio')];
          const res = [];
          for (const a of as) {
            try { a.load(); } catch (e) {}
            const ok = await new Promise((resolve) => {
              if (a.readyState >= 1) return resolve(true);
              const t = setTimeout(() => resolve(false), 4000);
              a.addEventListener('loadedmetadata', () => { clearTimeout(t); resolve(true); }, { once: true });
              a.addEventListener('error', () => { clearTimeout(t); resolve(false); }, { once: true });
            });
            res.push({ src: a.getAttribute('src') || a.src, ok, duration: Number.isFinite(a.duration) ? +a.duration.toFixed(2) : null });
          }
          return res;
        }""")
        played = pg.evaluate("""async () => {
          const a = document.querySelector('audio');
          if (!a) return { ok: false };
          const p = a.play();
          if (p && p.catch) p.catch(() => {});
          await new Promise((r) => setTimeout(r, 350));
          const ct = a.currentTime;
          try { a.pause(); } catch (e) {}
          return { ok: ct > 0.05, currentTime: +ct.toFixed(2), src: a.getAttribute('src') || '' };
        }""")
        pg.screenshot(path=str(OUT / 'audition-page.png'))
        ctx.close()
        browser.close()

        # file existence check for all 36 candidates
        files = []
        for it in meta.get('items', []):
            for c in it.get('candidates', []):
                fp = ROOT / 'docs/review/audio-audition' / c['file']
                files.append({'item': it['id'], 'cand': c['id'], 'file': c['file'], 'exists': fp.exists(),
                              'bytes': fp.stat().st_size if fp.exists() else 0})
        audition = {
            'page': 'docs/review/audio-audition/index.html',
            'openedVia': page_path.as_uri(),
            'title': counts['title'],
            'items': counts['items'], 'audioElements': counts['audioEls'], 'candidatesDom': counts['candEls'],
            'hasExportCsv': counts['hasExportCsv'],
            'metadataItems': len(meta.get('items', [])),
            'metadataCandidates': sum(len(i.get('candidates', [])) for i in meta.get('items', [])),
            'filesTotal': len(files), 'filesExist': sum(1 for f in files if f['exists']),
            'loadedMetadata': sum(1 for x in loaded if x['ok']), 'loadedTotal': len(loaded),
            'loadFailures': [x for x in loaded if not x['ok']],
            'firstPlay': played,
            'errors': aud_errs,
            'files': files,
        }
        (OUT / 'audition-verify.json').write_text(json.dumps(audition, ensure_ascii=False, indent=2), encoding='utf-8')
        (OUT / 'bgm-runtime-probe.json').write_text(json.dumps(runtime, ensure_ascii=False, indent=2), encoding='utf-8')
        print(json.dumps({
            'runtime': {k: [a['src'] for a in v.get('audios', []) if not a['paused']] for k, v in runtime.items() if k != 'errors'},
            'runtimeErrors': runtime['errors'],
            'audition': {k: audition[k] for k in ('items', 'audioElements', 'filesExist', 'filesTotal',
                                                  'loadedMetadata', 'loadedTotal', 'firstPlay', 'errors')},
        }, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
