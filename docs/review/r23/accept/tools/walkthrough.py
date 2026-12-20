#!/usr/bin/env python3
"""R-23 验收 · 全路径走查录屏（1920×1080 / 390×844）+ pageerror/console/HTTP 计数。
路径：标题 → 山门 → 叩门 → 首卡 → 舆图 → 12 场景 → 后山 → 斗法 → 渡劫 → 结算 → 图鉴
用法: python3 docs/review/r23/accept/tools/walkthrough.py [--base http://127.0.0.1:8791]
输出: docs/review/r23/accept/walkthrough/{walkthrough-rc3-<tag>.mp4, shots/*.jpg, walkthrough-stages.json}
"""
import argparse, base64, json, shutil, subprocess, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'docs/review/r23/accept/walkthrough'
SHOT = OUT / 'shots'
CHROME = '/opt/google/chrome/chrome'
SCENE_KEYS = ['map', 'gate', 'plaza', 'library', 'forest', 'alchemy', 'sword', 'realm', 'tribulation', 'fu', 'zhen', 'shop']


def cdp_shot(page, path, quality=80):
    try:
        cdp = page.context.new_cdp_session(page)
        r = cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': quality})
        Path(path).write_bytes(base64.b64decode(r['data']))
        cdp.detach()
        return True
    except Exception:
        return False


def shot(page, path):
    try:
        page.screenshot(path=str(path), type='jpeg', quality=82, timeout=12000)
    except Exception:
        cdp_shot(page, path)


def dismiss_fate(page, wait_visible=True):
    """清掉非首局（非 FIRST_RUN）的「命格 · 三选一」浮层：等翻牌落定后点「就定这个命格」。"""
    try:
        sel = '#fate-pick:not([hidden])'
        if wait_visible:
            page.wait_for_selector(sel, timeout=3500)
        elif not page.locator(sel).count():
            return False
        page.wait_for_function("""() => {
          const f = document.getElementById('fate-pick');
          if (!f || f.hidden) return true;
          const b = f.querySelector('[data-fp-confirm]');
          return !f.classList.contains('fp-locking') && !!b;
        }""", timeout=5000)
        page.wait_for_timeout(350)
        btn = page.locator('#fate-pick [data-fp-confirm]')
        if btn.count():
            btn.first.click(force=True)
            page.wait_for_timeout(450)
            return True
    except Exception:
        pass
    return False


def run_viewport(browser, base, width, height, mobile):
    tag = f'{width}x{height}'
    tmp = tempfile.mkdtemp(prefix=f'lx-r23-walk-{width}-')
    ctx_args = dict(viewport={'width': width, 'height': height}, record_video_dir=tmp,
                    record_video_size={'width': width, 'height': height}, device_scale_factor=1)
    if mobile:
        ctx_args.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(**ctx_args)
    ctx.add_init_script("try{localStorage.setItem('lingxu.legal.health.v1','1');localStorage.setItem('lingxu.hint.yujian.v1','1');}catch(e){}")
    page = ctx.new_page()
    page_errors, console_errors, http_errors, req_failed = [], [], [], []
    page.on('pageerror', lambda e: page_errors.append(str(e)))
    page.on('console', lambda m: console_errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: http_errors.append({'status': r.status, 'url': r.url}) if r.status >= 400 else None)
    page.on('requestfailed', lambda r: req_failed.append({'url': r.url, 'reason': r.failure}))

    def click(sel):
        if mobile:
            page.tap(sel)
        else:
            page.click(sel)

    stages = []
    t0 = time.time()

    def stage(name, shot_name=None, extra=None):
        rec = {'name': name, 'atSec': round(time.time() - t0, 2),
               'url': page.url, 'title': page.title()}
        if shot_name:
            p = SHOT / f'{tag}-{shot_name}.jpg'
            shot(page, p)
            rec['screenshot'] = str(p.relative_to(ROOT))
        if extra:
            rec.update(extra)
        stages.append(rec)
        print(f'[{tag}] {rec["atSec"]:6.1f}s {name} {extra or ""}')

    # 1) 标题
    page.goto(base + '/?nointro=1', wait_until='load')
    page.wait_for_selector('.intro-title', timeout=15000)
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(700)
    stage('标题', '01-title', {'menuNew': page.locator('#menu-new').count()})

    # 2) 新开一世 → 山门全景（跳过进场 CG，H3 单独完整录）
    click('#menu-new')
    page.wait_for_url('**/panorama.html?first=1&nointro=1', timeout=15000)
    page.wait_for_function('() => !!window.__pano', timeout=10000)
    page.wait_for_timeout(1300)
    stage('山门全景', '02-gate-panorama')

    # 3) 叩门
    page.evaluate("window.__pano.observe(window.__pano.spots.find((x) => x.id === 'gate'))")
    page.wait_for_url('**/scenes.html?first=1', timeout=15000)
    page.wait_for_selector('#first-run.on', timeout=12000)
    page.wait_for_timeout(400)
    stage('叩门', '03-knock-identity')

    # 4) 身份 → 首卡
    click('[data-fr-gender="男"]')
    page.evaluate("""() => { const inp = document.getElementById('fr-name'); if (inp) { inp.focus(); inp.value = '阿青'; inp.dispatchEvent(new Event('input', { bubbles: true })); } }""")
    click('#first-run-go')
    page.wait_for_timeout(700)
    if page.locator('#fate-pick:not([hidden])').count():
        click('[data-fp-confirm]')
    page.wait_for_selector('#panel-root.open .ev-panel', timeout=12000)
    page.wait_for_timeout(800)
    card_title = page.evaluate("document.querySelector('#panel-root.open .ev-panel .ev-title')?.innerText?.trim() || ''")
    stage('首卡', '04-first-card', {'cardTitle': card_title})

    # 5) 舆图（非首局页面 1.2s 后会弹命格三选一：等它落定并确认，之后存档即带命格）
    page.goto(base + '/scenes.html?scene=map', wait_until='load')
    page.wait_for_timeout(600)
    fate_dismissed_map = dismiss_fate(page, wait_visible=True)
    if page.locator('#panel-root.open').count():
        page.keyboard.press('Escape')
    page.wait_for_timeout(600)
    stage('舆图', '05-map', {'fatePromptDismissed': fate_dismissed_map})

    # 6) 12 场景
    scene_shots = []
    for i, key in enumerate(SCENE_KEYS, 1):
        page.goto(f'{base}/scenes.html?scene={key}', wait_until='load')
        page.wait_for_timeout(700)
        if page.locator('#fate-pick:not([hidden])').count():
            dismiss_fate(page, wait_visible=False)
        page.wait_for_function("() => { const i=document.querySelector('#bg-img'); return i && i.complete && i.naturalWidth>0; }", timeout=12000)
        page.wait_for_timeout(450)
        p = SHOT / f'{tag}-06-scene-{i:02d}-{key}.jpg'
        shot(page, p)
        info = page.evaluate("() => ({src: document.querySelector('#bg-img')?.currentSrc?.split('/').pop(), label: document.querySelector('#hud .brand-en, #hud .brand-cn')?.innerText || ''})")
        scene_shots.append({'i': i, 'scene': key, 'shot': str(p.relative_to(ROOT)), **info})
    stage('12场景', None, {'scenes': scene_shots})

    # 7) 后山（经「更多 → 后山秘境」或 秘境场景热点）
    page.goto(base + '/scenes.html?scene=map', wait_until='load')
    page.wait_for_timeout(800)
    if page.locator('#fate-pick:not([hidden])').count():
        dismiss_fate(page, wait_visible=False)
    entry_method = ''
    try:
        if page.locator('#btn-more:visible').count():
            page.locator('#btn-more').first.click(timeout=5000)
            page.wait_for_timeout(450)
        if page.locator('#btn-shijing').count():
            page.locator('#btn-shijing').first.click(timeout=5000)
            entry_method = '#btn-more → #btn-shijing'
            page.wait_for_url('**/shijing.html**', timeout=15000)
        else:
            raise RuntimeError('no #btn-shijing')
    except Exception as e:
        try:
            page.goto(base + '/scenes.html?scene=realm', wait_until='load')
            page.wait_for_timeout(800)
            page.locator('#spots .spot', has_text='后山').first.click(timeout=5000)
            entry_method = '#spots 后山 · 三界门径'
            page.wait_for_url('**/shijing.html**', timeout=15000)
        except Exception as e2:
            entry_method = f'fallback direct goto ({type(e).__name__}/{type(e2).__name__})'
            page.goto(base + '/shijing.html?from=scenes', wait_until='domcontentloaded')
    page.wait_for_timeout(2800)
    p = SHOT / f'{tag}-07-backhill.jpg'
    cdp_shot(page, p)
    stage('后山', None, {'shot': str(p.relative_to(ROOT)), 'entryMethod': entry_method,
                         'pageTitle': page.title()})

    # 8) 斗法（剑冢试剑 · 斗法 2.0）
    page.goto(base + '/scenes.html?scene=sword', wait_until='load')
    page.wait_for_timeout(800)
    if page.locator('#fate-pick:not([hidden])').count():
        dismiss_fate(page, wait_visible=False)
    page.evaluate("""() => {
      const s = window.__scene.state();
      s.spirit = s.spirit || { element:'fire', subElement:'wood', purity:60, gradeKey:'up', gradeHp:112, traits:[], rootName:'火木双灵根', gradeName:'上品' };
      s.sword = s.sword || 'duanshui';
      s.life.bag = s.life.bag || {};
      s.life.bag.sword = s.life.bag.sword || 'duanshui';
      window.__scene.open('sword');
    }""")
    page.wait_for_timeout(500)
    duel_title = ''
    if page.locator('#sword-duel').count():
        click('#sword-duel')
    else:
        page.evaluate("window.__scene.cardDuel({ trigger:'sword', title:'剑冢试剑', text:'碑后有人把剑横过来。' })")
    page.wait_for_selector('.cd-panel', timeout=10000)
    page.wait_for_timeout(650)
    duel_title = page.evaluate("document.querySelector('.cd-kicker')?.innerText?.trim() || ''")
    shot(page, SHOT / f'{tag}-08-duel.jpg')
    rounds = 0
    for _ in range(14):
        if page.locator('.cd-close').count():
            break
        btns = page.locator('.cd-act:not([disabled])')
        if btns.count() == 0:
            page.wait_for_timeout(350)
            continue
        btns.first.click()
        rounds += 1
        page.wait_for_timeout(650)
    duel_outcome = page.evaluate("document.querySelector('.cd-res-line')?.innerText?.trim() || ''")
    if page.locator('.cd-close').count():
        page.locator('.cd-close').first.click()
        page.wait_for_timeout(350)
    if page.locator('#panel-root.open').count():
        page.keyboard.press('Escape')
        page.wait_for_timeout(250)
    stage('斗法', None, {'duelTitle': duel_title, 'rounds': rounds, 'outcome': duel_outcome,
                         'shot': str((SHOT / f'{tag}-08-duel.jpg').relative_to(ROOT))})

    # 9) 渡劫（准备渡劫门槛状态，展示渡劫台三问 + 登台）
    page.evaluate("""() => {
      const s = window.__scene.state();
      s.merit = 600;
      s.done = { gate:1, alchemy:1, sword:1, realm:1, library:1, forest:1 };
      s.life.year = 52;
      s.tribulation = null;
      window.__scene.open('tribulation', { _raw: 1 });
    }""")
    page.wait_for_timeout(600)
    trib_title1 = page.evaluate("document.querySelector('#panel-root .panel-title')?.innerText?.trim() || ''")
    shot(page, SHOT / f'{tag}-09-tribulation-q1.jpg')
    # 三问作答会触发「未了之事」事件卡；走查里直接把三问推进到登台态再打开面板，记录登台屏
    page.evaluate("""() => {
      const t = window.__scene.trib();
      t.step = 3; t.bonus = 0; t.answers = [];
      window.__scene.open('tribulation', { _raw: 1 });
    }""")
    page.wait_for_timeout(600)
    trib_title2 = page.evaluate("document.querySelector('#panel-root .panel-title')?.innerText?.trim() || ''")
    shot(page, SHOT / f'{tag}-09-tribulation-stage.jpg')
    stage('渡劫', None, {'q1Title': trib_title1, 'stageTitle': trib_title2,
                         'shots': [str((SHOT / f'{tag}-09-tribulation-q1.jpg').relative_to(ROOT)),
                                   str((SHOT / f'{tag}-09-tribulation-stage.jpg').relative_to(ROOT))]})
    if page.locator('#panel-root.open').count():
        page.keyboard.press('Escape')
        page.wait_for_timeout(250)

    # 10) 结算（大限 / 一世终）
    page.evaluate("""() => {
      const s = window.__scene.state();
      s.life.year = 80;
      s.life.span = 80;
      window.__scene.death();
    }""")
    page.wait_for_timeout(800)
    for _ in range(5):
        if page.locator('#hq-skip:visible').count():
            click('#hq-skip')
            page.wait_for_timeout(550)
        else:
            break
    page.wait_for_selector('#panel-root.open .lx-final', timeout=10000)
    page.wait_for_timeout(900)
    final_title = page.evaluate("document.querySelector('.lx-sheet-title')?.innerText?.trim() || ''")
    final_sub = page.evaluate("document.querySelector('.lx-sheet-sub')?.innerText?.trim() || ''")
    shot(page, SHOT / f'{tag}-10-settlement.jpg')
    stage('结算', None, {'finalTitle': final_title, 'finalSub': final_sub,
                         'shot': str((SHOT / f'{tag}-10-settlement.jpg').relative_to(ROOT))})

    # 11) 图鉴
    codex_title = ''
    if page.locator('#open-codex-end').count():
        page.locator('#open-codex-end').first.click()
    else:
        page.evaluate("window.__scene.open('codex')")
    page.wait_for_timeout(800)
    codex_title = page.evaluate("document.querySelector('#panel-root .panel-title')?.innerText?.trim() || ''")
    shot(page, SHOT / f'{tag}-11-codex.jpg')
    stage('图鉴', None, {'codexTitle': codex_title,
                         'shot': str((SHOT / f'{tag}-11-codex.jpg').relative_to(ROOT))})

    t_done = round(time.time() - t0, 2)
    video_path = page.video.path()
    ctx.close()

    webm = OUT / f'walkthrough-rc3-{tag}.webm'
    mp4 = OUT / f'walkthrough-rc3-{tag}.mp4'
    shutil.move(video_path, webm)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(webm),
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p',
                    '-movflags', '+faststart', str(mp4)], check=True)
    try:
        webm.unlink()
    except OSError:
        pass
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                         '-of', 'default=nw=1:nk=1', str(mp4)]).decode().strip())
    shutil.rmtree(tmp, ignore_errors=True)
    return {
        'viewport': tag,
        'video': str(mp4.relative_to(ROOT)),
        'videoDurationSec': round(dur, 2),
        'stages': stages,
        'doneAtSec': t_done,
        'counts': {
            'pageErrors': len(page_errors), 'consoleErrors': len(console_errors),
            'httpErrors': len(http_errors), 'requestFailed': len(req_failed),
        },
        'pageErrors': page_errors,
        'consoleErrors': console_errors,
        'httpErrors': http_errors,
        'requestFailed': req_failed,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:8791')
    args = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    SHOT.mkdir(parents=True, exist_ok=True)
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True,
                                    args=['--no-sandbox', '--disable-gpu', '--enable-unsafe-swiftshader',
                                          '--autoplay-policy=no-user-gesture-required'])
        for w, h, mobile in [(1920, 1080, False), (390, 844, True)]:
            res = run_viewport(browser, args.base, w, h, mobile)
            results.append(res)
            print(json.dumps({k: res[k] for k in ('viewport', 'videoDurationSec', 'counts')}, ensure_ascii=False))
        browser.close()
    (OUT / 'walkthrough-stages.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')


if __name__ == '__main__':
    main()
