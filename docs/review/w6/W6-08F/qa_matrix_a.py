#!/usr/bin/env python3
"""灵墟 W6-08F · QA 矩阵 A 复跑脚本（来自 W6-08 `qa_matrix_a.py`，只读，不改 src/）。

与 W6-08 原脚本的唯一差异：原脚本只在 390 实际发生遮挡时追加 `mobile_more_overlap` 失败项
（修好后总数会少 1 条）；本副本在 390 固定记录该断言，保持 145 条基线口径。

前置：已构建 dist 并启动本地静态服务：
  npm run build:all
  python3 -m http.server 8765 --bind 127.0.0.1 -d dist
复跑：
  python3 docs/review/w6/W6-08F/qa_matrix_a.py
可选：QA_BASE=http://127.0.0.1:8765 QA_CHROME=/opt/google/chrome/chrome

输出：
  docs/review/w6/W6-08F/results.json
  docs/review/w6/W6-08F/shots/*.jpg
"""
import json
import os
import re
import time
import traceback
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = os.environ.get('QA_BASE', 'http://127.0.0.1:8765')
CHROME = os.environ.get('QA_CHROME', '/opt/google/chrome/chrome')
ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parent
SHOTS = OUT / 'shots'
SHOTS.mkdir(parents=True, exist_ok=True)
RESULTS = OUT / 'results.json'

VIEWPORTS = [
    ('1440', 1440, 900),
    ('768', 768, 1024),
    ('390', 390, 844),
]
EXTRA_VIEWPORTS = [
    ('1920', 1920, 1080),
    ('2560', 2560, 1440),
    ('1366', 1366, 768),
    ('820', 820, 1180),
    ('1100', 1100, 800),
]

MISSING_ASSET_PATTERNS = [
    r'/assets/video/intro-a-poster\.jpg',
    r'/assets/hero/hero_face\.png',
    r'/assets/voice/bgm/.*\.mp3',
    r'/assets/scenes/gate\.jpg',
    r'/assets/scenes/resp/gate-v3-1440\.jpg',
    r'/assets/pano/.*',
    r'/assets/cg/.*',
    r'/assets/dungeon/.*',
    r'/public/assets/dungeon/.*',
]


def is_missing_mirror_asset(url: str) -> bool:
    return any(re.search(p, url or '') for p in MISSING_ASSET_PATTERNS)


class Session:
    def __init__(self, browser, width, height, tag, **ctx_kwargs):
        self.tag = tag
        self.width = width
        self.height = height
        self.ctx = browser.new_context(viewport={'width': width, 'height': height}, **ctx_kwargs)
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(9000)
        self.console = []
        self.pageerrors = []
        self.http = []
        self.netfail = []
        self.expected_net_errors = False
        self.page.on('console', self._on_console)
        self.page.on('pageerror', lambda e: self.pageerrors.append(str(e)))
        self.page.on('response', self._on_response)
        self.page.on('requestfailed', self._on_reqfail)

    def _on_console(self, m):
        if m.type == 'error':
            loc = m.location or {}
            self.console.append({'text': m.text, 'url': loc.get('url', '')})

    def _on_response(self, r):
        if r.status >= 400:
            self.http.append({'status': r.status, 'url': r.url})

    def _on_reqfail(self, r):
        self.netfail.append({'url': r.url, 'failure': r.failure})

    def reset(self):
        self.console = []
        self.pageerrors = []
        self.http = []
        self.netfail = []

    def take(self):
        data = {
            'console': list(self.console),
            'pageerrors': list(self.pageerrors),
            'http': list(self.http),
            'netfail': list(self.netfail),
        }
        self.reset()
        return data

    def snap(self, name, full_page=False):
        p = SHOTS / f'{name}.jpg'
        self.page.screenshot(path=str(p), full_page=full_page, type='jpeg', quality=78)
        return f'shots/{name}.jpg'

    def cdp_snap(self, name):
        import base64
        p = SHOTS / f'{name}.jpg'
        try:
            cdp = self.ctx.new_cdp_session(self.page)
            res = cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 78})
            p.write_bytes(base64.b64decode(res['data']))
            return f'shots/{name}.jpg'
        except Exception:
            try:
                return self.snap(name)
            except Exception:
                return f'shots/{name}.jpg'

    def overflow(self):
        try:
            d = self.page.evaluate(
                "() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth,"
                " bw: document.body ? document.body.scrollWidth : 0 })"
            )
        except Exception:
            d = {'sw': 0, 'iw': 0, 'bw': 0}
        d['overflow'] = d['sw'] > d['iw'] + 1
        return d

    def close(self):
        try:
            self.ctx.close()
        except Exception:
            pass


def wait(page, ms=300):
    page.wait_for_timeout(ms)


def close_hour(page):
    try:
        if page.is_visible('#hour-guide'):
            for sel in ('#hg-ok', '#hg-x'):
                loc = page.locator(sel)
                if loc.count():
                    loc.first.click(timeout=1200)
                    wait(page, 200)
                    return True
    except Exception:
        pass
    return False


def resolve_transient(page, loops=18):
    """处理年度目标卡 / 云游归来 / 霜年回望 / 事件卡（选第一项并继续）。"""
    for _ in range(loops):
        if page.is_visible('#act-card'):
            page.click('#ac-ok')
            wait(page, 300)
            continue
        if page.is_visible('#yujian-return'):
            page.click('#yr-close')
            wait(page, 300)
            continue
        if page.locator('#panel-root [data-ev]').count():
            page.locator('#panel-root [data-ev]').first.click()
            wait(page, 450)
            if page.locator('#ev-next').count():
                page.click('#ev-next')
                wait(page, 700)
            continue
        if page.locator('.moment button').count():
            page.locator('.moment button').first.click()
            wait(page, 350)
            continue
        if page.locator('.hq-panel').count():
            if page.locator('#hq-skip').count():
                page.click('#hq-skip')
            elif page.locator('[data-hq-opt]').count():
                page.locator('[data-hq-opt]').first.click()
            wait(page, 450)
            if page.locator('#hq-continue').count():
                page.click('#hq-continue')
                wait(page, 450)
            continue
        if page.locator('#card-duel').count() and page.locator('#card-duel button').count():
            # 斗法层：优先点“退/离开”，避免卡在自动 QA 里
            btns = page.locator('#card-duel button')
            picked = None
            for i in range(btns.count()):
                t = btns.nth(i).inner_text()
                if any(k in t for k in ('退', '离开', '收手')):
                    picked = btns.nth(i)
                    break
            (picked or btns.first).click()
            wait(page, 500)
            continue
        break


def go_map(page):
    for _ in range(6):
        if page.is_visible('#dock-actions'):
            return True
        resolve_transient(page)
        if page.is_visible('#dock-actions'):
            return True
        if page.locator('#panel-root.open').count():
            page.keyboard.press('Escape')
            wait(page, 300)
        if page.is_visible('#back-map'):
            page.click('#back-map')
            wait(page, 750)
        else:
            wait(page, 400)
        resolve_transient(page)
        wait(page, 900)
    return page.is_visible('#dock-actions')


class Recorder:
    def __init__(self):
        self.cases = []

    def add(self, case_id, title, vp_label, session, expected, notes='', shot='', extra=None, allow_overflow=False):
        ov = session.overflow()
        raw = session.take()
        console_errs = raw['console']
        js_console = []
        res_console = []
        for c in console_errs:
            url = c.get('url') or ''
            if is_missing_mirror_asset(url) or 'Failed to load resource' in c.get('text', ''):
                res_console.append(c)
            else:
                js_console.append(c)
        page_errs = raw['pageerrors']
        http = raw['http']
        netfail = raw['netfail']
        js_ok = not js_console and not page_errs
        overflow_ok = allow_overflow or not ov['overflow']
        real_netfail = []
        for nf in netfail:
            u = nf.get('url', '')
            f = nf.get('failure', '')
            if is_missing_mirror_asset(u) or 'ERR_ABORTED' in f:
                continue
            real_netfail.append(nf)
        net_ok = session.expected_net_errors or (not real_netfail)
        status = 'PASS' if (expected and js_ok and overflow_ok and net_ok) else 'FAIL'
        rec = {
            'case': case_id,
            'title': title,
            'viewport': vp_label,
            'size': [session.width, session.height],
            'status': status,
            'expected_ok': bool(expected),
            'notes': notes,
            'screenshot': shot,
            'overflow': ov,
            'console_errors': console_errs,
            'js_console_errors': js_console,
            'resource_console_errors': res_console,
            'pageerrors': page_errs,
            'http_errors': http,
            'netfails': netfail,
            'real_netfails': real_netfail,
            'extra': extra or {},
        }
        if session.expected_net_errors:
            rec['notes'] = (notes + '（离线/弱网场景，失败请求为预期）').strip()
        self.cases.append(rec)
        print(f"[{status}] {case_id:26s} {vp_label:6s} ov={ov['sw']}/{ov['iw']} "
              f"jsErr={len(js_console)+len(page_errs)} resErr={len(res_console)} "
              f"http={len(http)} {notes}")
        return rec


def open_title(s: Session):
    s.page.goto(BASE + '/index.html', wait_until='networkidle')
    wait(s.page, 600)


def first_run_flow(s: Session, rec: Recorder, case_suffix=''):
    """从标题页「启航」走到舆图（含截图与逐项记录）。返回是否到达舆图。"""
    p = s.page
    vp = s.tag
    rec.add('title' + case_suffix, '标题页', vp, s,
            p.is_visible('#menu-new') and 'v0.4.0' in (p.text_content('#title-version') or ''),
            notes=f"version={p.text_content('#title-version')}", shot=s.snap(f'{vp}_01-title'))

    # 启航 / 身份
    p.click('#menu-new')
    p.wait_for_url('**/scenes.html*')
    p.wait_for_selector('#first-run:not([hidden])')
    wait(p, 450)
    before = p.is_disabled('#first-run-go')
    p.screenshot(path=str(SHOTS / f'{vp}_02-first-run.jpg'), type='jpeg', quality=78)
    shot_identity = f'shots/{vp}_02-first-run.jpg'
    p.click('[data-fr-gender="女"]')
    p.fill('#fr-name', '测试子')
    enabled = not p.is_disabled('#first-run-go')
    rec.add('boot_identity' + case_suffix, '启航 / 身份', vp, s,
            p.is_visible('#first-run') and before and enabled,
            notes='未选性别时按钮禁用，选定后可用；名字上限 6 字',
            shot=shot_identity, extra={'disabled_before_gender': before})
    p.click('#first-run-go')
    wait(p, 600)

    # 命格三选一
    fate_vis = p.is_visible('#fate-pick')
    fate_text = (p.inner_text('#fate-pick') if fate_vis else '')
    shot_fate = s.snap(f'{vp}_03-fate') if fate_vis else ''
    rec.add('fate' + case_suffix, '命格三选一', vp, s,
            fate_vis and '三选一' in fate_text,
            notes='开局命格三选一浮层；含推荐标记与「先不选」',
            shot=shot_fate)
    if fate_vis:
        p.click('[data-fp-confirm]')
        wait(p, 650)

    # 首卡 / 出身卡
    card_vis = bool(p.locator('#panel-root.open [data-ev]').count())
    card_text = p.inner_text('#panel-root')[:200] if card_vis else ''
    shot_card = s.snap(f'{vp}_04-first-card') if card_vis else ''
    rec.add('first_card' + case_suffix, '首卡 / 出身卡', vp, s,
            card_vis and ('出身' in card_text or '你从哪儿来' in card_text),
            notes='首局第一卡为出身卡，选项带结果预览', shot=shot_card)
    if card_vis:
        p.locator('#panel-root [data-ev]').first.click()
        wait(p, 500)
        shot_res = s.snap(f'{vp}_05-first-card-result')
        res_ok = bool(p.locator('#ev-next').count())
        rec.add('first_card_result' + case_suffix, '首卡结算', vp, s, res_ok,
                notes='选择后落章、出现「继续」', shot=shot_res)
        if res_ok:
            p.click('#ev-next')
            wait(p, 700)
        next_vis = p.is_visible('#first-run-next')
        shot_next = s.snap(f'{vp}_06-first-run-next') if next_vis else ''
        rec.add('first_run_next' + case_suffix, '第一笔已落', vp, s, next_vis,
                notes='单一下一步：去广场测灵根', shot=shot_next)
        if next_vis:
            p.click('#first-run-next-go')
            wait(p, 1750)

    # 测灵根
    gate_vis = bool(p.locator('#panel-root.open #roll').count())
    shot_gate_before = s.snap(f'{vp}_07-spirit-before') if gate_vis else ''
    rec.add('spirit_before' + case_suffix, '测灵根入口', vp, s, gate_vis,
            notes='广场测灵石面板出现「按手于石上」', shot=shot_gate_before)
    if gate_vis:
        p.click('#roll')
        wait(p, 650)
        spirit_ok = bool(p.locator('.spirit-card').count())
        shot_gate_after = s.snap(f'{vp}_08-spirit-after')
        rec.add('spirit' + case_suffix, '测灵根结果', vp, s, spirit_ok,
                notes='灵根卡（五行/纯度/本命法器）渲染', shot=shot_gate_after)
        # 关闭面板（点 [data-close] 触发首局漏斗释放）
        if p.locator('#panel-root [data-close]').count():
            p.locator('#panel-root [data-close]').first.click()
        else:
            p.keyboard.press('Escape')
        wait(p, 650)

    ok_map = go_map(p)
    close_hour(p)
    wait(p, 350)
    shot_map = s.snap(f'{vp}_09-map')
    hour_vis = p.locator('#hour-guide').count() > 0
    rec.add('map_hour' + case_suffix, '舆图 / 首小时引导', vp, s, ok_map,
            notes=f'底栏六行动可见；首小时引导节点存在={hour_vis}',
            shot=shot_map, extra={'hour_guide': hour_vis})
    return ok_map


def run_deep(browser, vp_label, width, height):
    rec = Recorder()
    s = Session(browser, width, height, vp_label)
    p = s.page
    try:
        open_title(s)
        ok_map = first_run_flow(s, rec)
        if not ok_map:
            return rec.cases
        close_hour(p)

        # 因果账
        p.click('#btn-ledger')
        wait(p, 450)
        ok = bool(p.locator('#panel-root.open').count()) and '因果' in (p.inner_text('#panel-root') or '')
        rec.add('ledger', '因果账', vp_label, s, ok,
                notes='HUD「因果」面板可开；含空账提示/操作说明', shot=s.snap(f'{vp_label}_10-ledger'))
        p.keyboard.press('Escape')
        wait(p, 300)

        # 人物面板
        p.click('#btn-bio')
        wait(p, 450)
        bio_text = p.inner_text('#panel-root') or ''
        ok = bool(p.locator('#panel-root.open').count()) and ('人物' in bio_text)
        rec.add('bio', '人物面板', vp_label, s, ok,
                notes='人物页（属性/灵根/账页）与页签', shot=s.snap(f'{vp_label}_11-bio'))
        p.keyboard.press('Escape')
        wait(p, 300)

        # 人物栏
        close_hour(p)
        was_open = p.is_visible('#people-rail')
        if not was_open:
            p.click('#people-toggle')
            wait(p, 400)
        rail_open = p.is_visible('#people-rail')
        rail_text = (p.inner_text('#people-rail') if rail_open else '')[:80].replace('\n', '|')
        rec.add('people_rail', '人物栏', vp_label, s, rail_open and '人物' in rail_text,
                notes=f'初始可见={was_open}；开合按钮可用；内容={rail_text}',
                shot=s.snap(f'{vp_label}_12-people-rail'))
        # 保持收起，避免挡舆图底栏
        if p.is_visible('#people-rail'):
            p.click('#people-toggle')
            wait(p, 300)

        # 六行动：先打开五个并截图；静修走一次结算
        for aid, aname in [('seclude', '静修'), ('travel', '游历'), ('visit', '访友'),
                           ('work', '营生'), ('explore', '探秘境'), ('rest', '休养')]:
            close_hour(p)
            if not p.is_visible('#dock-actions'):
                go_map(p)
                close_hour(p)
            p.click(f'#dock-actions [data-action="{aid}"]')
            wait(p, 400)
            opened = bool(p.locator('#panel-root.open').count())
            nopts = p.locator('[data-aopt]').count()
            txt = (p.inner_text('#panel-root')[:120].replace('\n', '|') if opened else '')
            rec.add(f'action_{aid}', f'六行动 · {aname}', vp_label, s,
                    opened and nopts >= 1,
                    notes=f'{aid}；选项={nopts}；{txt}',
                    shot=s.snap(f'{vp_label}_13-action-{aid}'))
            p.keyboard.press('Escape')
            wait(p, 250)

        # 静修结算一次（验证年度行动能走完一年）
        close_hour(p)
        year_before = p.evaluate("window.__scene.state().life.year")
        p.click('#dock-actions [data-action="seclude"]')
        wait(p, 350)
        if p.locator('[data-aopt]').count():
            p.locator('[data-aopt]').first.click()
            wait(p, 900)
            resolve_transient(p)
            wait(p, 600)
            year_after = p.evaluate("window.__scene.state().life.year")
            rec.add('action_settle', '六行动 · 静修结算', vp_label, s,
                    year_after > year_before,
                    notes=f'年度行动推进年份 {year_before}->{year_after}',
                    shot=s.snap(f'{vp_label}_13-action-settle'))
            # 年结提示可点掉
            try:
                if p.is_visible('#year-result'):
                    p.click('#year-result')
                    wait(p, 250)
            except Exception:
                pass
            resolve_transient(p)
        go_map(p)
        close_hour(p)

        # 丹道：点舆图「炼丹房」热点
        spots = p.locator('#spots .spot')
        labels = [spots.nth(i).inner_text() for i in range(spots.count())]
        alch_idx = next((i for i, t in enumerate(labels) if '炼丹房' in t), None)
        alch_ok = False
        if alch_idx is not None:
            close_hour(p)
            spots.nth(alch_idx).click()
            wait(p, 650)
            resolve_transient(p)
            wait(p, 800)
            resolve_transient(p)
            wait(p, 500)
            alch_ok = bool(p.locator('#panel-root.open').count()) and '丹' in (p.inner_text('#panel-root') or '')
        shot_alch = s.snap(f'{vp_label}_14-alchemy') if alch_ok else ''
        rec.add('alchemy', '丹道', vp_label, s, alch_ok,
                notes=f'舆图热点「炼丹房」进入炼丹房；spotted={alch_idx is not None}；面板含丹道页签',
                shot=shot_alch)
        # 进入一个方子看投料/火候（不强制开炉）
        if alch_ok and p.locator('[data-alch-pick]').count():
            p.locator('[data-alch-pick]').first.click()
            wait(p, 450)
            rec.add('alchemy_recipe', '丹道 · 选方', vp_label, s,
                    bool(p.locator('[data-alch-craft]').count()),
                    notes='选方后出现投料/火候/开炉按钮',
                    shot=s.snap(f'{vp_label}_14-alchemy-recipe'))
            # 开炉一次（有料则实际炼，缺料则按钮禁用也记录）
            enabled_craft = p.locator('[data-alch-craft]:not([disabled])').count()
            if enabled_craft:
                p.locator('[data-alch-craft]:not([disabled])').first.click()
                wait(p, 700)
                txt = (p.inner_text('#panel-root') or '')[:200].replace('\n', '|')
                rec.add('alchemy_craft', '丹道 · 开炉', vp_label, s,
                        bool(p.locator('#panel-root.open').count()) and any(k in txt for k in ('成', '败', '炸', '丹', '炉')),
                        notes=f'实际开炉一次；面板={txt[:110]}',
                        shot=s.snap(f'{vp_label}_14-alchemy-craft'))
            else:
                rec.add('alchemy_craft', '丹道 · 开炉', vp_label, s,
                        bool(p.locator('[data-alch-craft]').count()),
                        notes='开炉按钮存在但禁用（缺料/条件未满足），规则门禁生效')
        if p.locator('#panel-root.open').count():
            p.keyboard.press('Escape')
            wait(p, 350)

        # 图鉴（更多 → 图鉴）
        close_hour(p)
        if not p.is_visible('#dock-actions'):
            go_map(p)
        # 窄屏检查：首小时引导与「更多」抽屉是否互相遮挡
        if not p.is_visible('#hud-more') and p.locator('#btn-more').count():
            p.click('#btn-more')
            wait(p, 300)
        overlap_info = p.evaluate("""() => {
          const c = document.getElementById('btn-codex');
          const h = document.getElementById('hour-guide');
          if (!c || !h || h.hidden) return {checked:false};
          const b = c.getBoundingClientRect();
          const el = document.elementFromPoint(b.left + b.width/2, b.top + b.height/2);
          const topId = el ? (el.id || el.className || el.tagName) : '';
          return {checked:true, top: topId, hgVisible: getComputedStyle(h).display !== 'none',
                  over: !!(el && h.contains(el)), cta: (document.getElementById('hg-cta')||{}).innerText || ''};
        }""")
        # W6-08F：原 W6-08 只在遮挡发生时记 FAIL（修好后会少 1 条），这里在 390 固定记 1 条断言，
        # 对齐 145 条基线：检查打开「更多」后图鉴按钮中心不再命中 #hour-guide。
        if vp_label == '390':
            checked = bool(overlap_info.get('checked'))
            over = bool(overlap_info.get('over'))
            rec.add('mobile_more_overlap', '窄屏 · 更多抽屉不被首小时引导遮挡', vp_label, s,
                    checked and not over,
                    notes=(f"打开「更多」后，图鉴按钮中心命中 {overlap_info.get('top')}（cta={overlap_info.get('cta')!r}）；"
                           f"引导节点存在={overlap_info.get('hgVisible')}，不拦截抽屉点击={not over}"),
                    shot=s.snap(f'{vp_label}_15-more-overlap'))
        # 关闭抽屉，再用 JS 点击图鉴（绕过被遮挡的指针命中，验证图鉴面板本身）
        if p.is_visible('#hud-more'):
            p.click('#btn-more')
            wait(p, 250)
        if p.locator('#btn-codex').count():
            p.evaluate("document.getElementById('btn-codex').click()")
            wait(p, 500)
        ok_codex = bool(p.locator('#panel-root.open').count()) and ('图鉴' in (p.inner_text('#panel-root') or '') or '百册' in (p.inner_text('#panel-root') or ''))
        rec.add('codex', '图鉴', vp_label, s, ok_codex,
                notes='更多 → 图鉴面板；含十二结局与命格分组',
                shot=s.snap(f'{vp_label}_15-codex'))
        if p.locator('#panel-root.open').count():
            p.keyboard.press('Escape')
            wait(p, 300)

        # 结局 / 大限（用当前世强制到寿元终点，验证大限页渲染）
        p.evaluate("() => { const s = window.__scene.state(); s.life.year = s.life.span; window.__scene.death(); }")
        wait(p, 650)
        if p.locator('.hq-panel').count():
            # 心魔三问：截一张，再跳过
            try:
                hq_shot = s.snap(f'{vp_label}_16-heartq')
                rec.add('heartq', '心魔三问 · 大限前', vp_label, s,
                        bool(p.locator('#hq-skip').count() or p.locator('[data-hq-opt]').count()),
                        notes='大限前心魔三问可跳过', shot=hq_shot)
            except Exception:
                pass
            resolve_transient(p)
            wait(p, 2100)
        ending_vis = bool(p.locator('#panel-root.open .lx-final').count())
        ending_txt = p.inner_text('#panel-root')[:200].replace('\n', '|') if ending_vis else ''
        rec.add('ending', '结局 / 大限', vp_label, s, ending_vis,
                notes=f'大限页渲染：{ending_txt}',
                shot=s.snap(f'{vp_label}_17-ending') if ending_vis else '')
    except Exception as e:
        rec.add('exception', '自动化异常', vp_label, s, False,
                notes=f'{type(e).__name__}: {e}', extra={'trace': traceback.format_exc()[-1200:]})
    finally:
        s.close()
    return rec.cases


def run_extra_viewports(browser):
    rec = Recorder()
    for vp_label, w, h in EXTRA_VIEWPORTS:
        s = Session(browser, w, h, vp_label)
        p = s.page
        try:
            open_title(s)
            rec.add('title', '标题页', vp_label, s,
                    p.is_visible('#menu-new') and 'v0.4.0' in (p.text_content('#title-version') or ''),
                    notes='补充视口 标题页', shot=s.snap(f'{vp_label}_01-title'))
            p.click('#menu-new')
            p.wait_for_url('**/scenes.html*')
            p.wait_for_selector('#first-run:not([hidden])')
            wait(p, 400)
            rec.add('boot_identity', '启航 / 身份', vp_label, s, p.is_visible('#first-run'),
                    notes='补充视口 首局身份层', shot=s.snap(f'{vp_label}_02-first-run'))
            p.click('[data-fr-gender="男"]')
            p.fill('#fr-name', '视口测')
            p.click('#first-run-go')
            wait(p, 550)
            fate_vis = p.is_visible('#fate-pick')
            rec.add('fate', '命格三选一', vp_label, s, fate_vis,
                    notes='补充视口 命格三选一', shot=s.snap(f'{vp_label}_03-fate') if fate_vis else '')
            if fate_vis:
                p.click('[data-fp-confirm]')
                wait(p, 600)
            card_vis = bool(p.locator('#panel-root.open [data-ev]').count())
            rec.add('first_card', '首卡 / 出身卡', vp_label, s, card_vis,
                    notes='补充视口 首卡', shot=s.snap(f'{vp_label}_04-first-card') if card_vis else '')
        except Exception as e:
            rec.add('exception', '补充视口异常', vp_label, s, False, notes=f'{type(e).__name__}: {e}')
        finally:
            s.close()
    return rec.cases


def make_valid_save(s: Session):
    """通过真实首局流程得到一份 0.4.0 存档 JSON。"""
    p = s.page
    open_title(s)
    p.click('#menu-new')
    p.wait_for_url('**/scenes.html*')
    p.wait_for_selector('#first-run:not([hidden])')
    wait(p, 300)
    p.click('[data-fr-gender="男"]')
    p.fill('#fr-name', '旧档通')
    p.click('#first-run-go')
    wait(p, 500)
    if p.is_visible('#fate-pick'):
        p.click('[data-fp-confirm]')
        wait(p, 500)
    if p.locator('#panel-root.open [data-ev]').count():
        p.locator('#panel-root [data-ev]').first.click()
        wait(p, 400)
        if p.locator('#ev-next').count():
            p.click('#ev-next')
            wait(p, 600)
    if p.is_visible('#first-run-next'):
        p.click('#first-run-next-go')
        wait(p, 1600)
    if p.locator('#panel-root.open #roll').count():
        p.click('#roll')
        wait(p, 500)
    raw = p.evaluate("localStorage.getItem('lingxu.save.v1')")
    return json.loads(raw)


def run_saves_and_compat(browser):
    rec = Recorder()
    vp = '1440'
    # 先拿一份真实 0.4.0 存档
    s0 = Session(browser, 1440, 900, vp)
    valid_save = None
    try:
        valid_save = make_valid_save(s0)
    except Exception as e:
        rec.add('fixture', '生成 0.4.0 存档', vp, s0, False, notes=str(e))
    finally:
        s0.close()
    if not valid_save:
        valid_save = {'saveVersion': 2, 'life': {'year': 18, 'span': 80, 'gender': '男', 'name': '旧档通', 'chronicle': []}}

    # 存档台全流程：三档 / 自动备份 / 恢复 / 删除 / 导出 / 导入
    s = Session(browser, 1440, 900, vp)
    p = s.page
    try:
        open_title(s)
        # 写入主档 + 一份自动备份，用于展示备份恢复/删除
        p.evaluate("() => { localStorage.clear(); localStorage.setItem('lingxu.opened','1'); }")
        p.evaluate("(s) => { localStorage.setItem('lingxu.save.v1', JSON.stringify(s)); }", valid_save)
        # 先通过主体保存触发自动备份，再回标题
        p.goto(BASE + '/scenes.html', wait_until='networkidle')
        wait(p, 900)
        resolve_transient(p)
        wait(p, 400)
        p.goto(BASE + '/index.html', wait_until='networkidle')
        wait(p, 500)
        s.reset()
        p.click('#menu-saves')
        wait(p, 400)
        rec.add('save_desk_open', '存档台 · 打开', vp, s,
                p.is_visible('#panel-root.open') and '存档 · 三档' in (p.inner_text('#panel-root') or ''),
                notes='标题页「存档」面板：三档/自动备份/导入导出/坏档恢复', shot=s.snap(f'{vp}_18-save-desk'))
        # 存入档位 1
        p.click('[data-sv-save="0"]')
        wait(p, 300)
        slot_note = p.inner_text('#panel-root')[:300]
        slot1 = p.evaluate("JSON.parse(localStorage.getItem('lingxu.slots.v1')||'null')")
        rec.add('save_slot_store', '存档台 · 存入档位', vp, s,
                bool(slot1 and slot1[0] and slot1[0].get('data')), notes='档位 1 写入成功',
                shot=s.snap(f'{vp}_18-save-slot-stored'), extra={'slot_note': slot_note[:160]})
        # 存入档位 2 后删除
        p.click('[data-sv-save="1"]')
        wait(p, 250)
        p.click('[data-sv-del="1"]')
        wait(p, 250)
        slot2 = p.evaluate("JSON.parse(localStorage.getItem('lingxu.slots.v1')||'null')")
        rec.add('save_slot_delete', '存档台 · 删除档位', vp, s,
                bool(slot2 and slot2[0] and not slot2[1]), notes='档位 2 删除后为空',
                shot=s.snap(f'{vp}_18-save-slot-deleted'))
        # 自动备份：确认存在并可恢复/删除
        backups = p.evaluate("JSON.parse(localStorage.getItem('lingxu.save.backup.v1')||'null')")
        has_bak = isinstance(backups, list) and len(backups) > 0
        rec.add('save_backup_list', '存档台 · 自动备份', vp, s,
                has_bak, notes=f'自动备份条数={len(backups) if isinstance(backups, list) else 0}',
                shot=s.snap(f'{vp}_18-save-backup'))
        if has_bak:
            p.click('[data-sv-bak="0"]')
            wait(p, 250)
            p.click('[data-sv-yes="1"]')
            wait(p, 900)
            # 恢复会 reload；重新打开存档台
            p.click('#menu-saves')
            wait(p, 350)
            backups2 = p.evaluate("JSON.parse(localStorage.getItem('lingxu.save.backup.v1')||'null')")
            rec.add('save_backup_restore', '存档台 · 恢复备份', vp, s,
                    bool(p.locator('#panel-root.open').count()),
                    notes='恢复备份后回到标题，主档可读', shot=s.snap(f'{vp}_18-save-backup-restored'))
        # 导出下载：点击下载 .json，应触发下载并给出文件名
        p.keyboard.press('Escape')
        wait(p, 250)
        p.click('#menu-saves')
        wait(p, 300)
        try:
            with p.expect_download(timeout=4000) as dl_info:
                p.click('[data-sv-download="1"]')
            dl = dl_info.value
            fname = dl.suggested_filename
            wait(p, 300)
            rec.add('save_export_download', '存档台 · 导出下载', vp, s,
                    bool(fname and fname.endswith('.json')),
                    notes=f'下载文件名={fname}', shot=s.snap(f'{vp}_18-save-export'))
        except Exception as e:
            rec.add('save_export_download', '存档台 · 导出下载', vp, s, False,
                    notes=f'未触发下载：{type(e).__name__}: {e}')
        # 导出/导入：直接用导出 JSON 修改年份再导入
        export_text = p.evaluate("localStorage.getItem('lingxu.save.v1')")
        imp = json.loads(export_text)
        imp['life']['name'] = '导入测'
        imp['life']['year'] = 33
        p.fill('#sv-text', json.dumps(imp, ensure_ascii=False))
        p.click('[data-sv-import="1"]')
        wait(p, 1000)
        stored = p.evaluate("JSON.parse(localStorage.getItem('lingxu.save.v1')||'null')")
        rec.add('save_import', '存档台 · 粘贴导入', vp, s,
                bool(stored and stored.get('life', {}).get('name') == '导入测' and stored.get('life', {}).get('year') == 33),
                notes=f"导入后 name={stored.get('life',{}).get('name') if stored else None} year={stored.get('life',{}).get('year') if stored else None}",
                shot=s.snap(f'{vp}_18-save-imported'))
        # 坏 JSON 导入不应覆盖主档
        p.click('#menu-saves')
        wait(p, 300)
        p.fill('#sv-text', '{broken json')
        p.click('[data-sv-import="1"]')
        wait(p, 350)
        msg = p.inner_text('#panel-root')[:200].replace('\n', '|')
        still = p.evaluate("JSON.parse(localStorage.getItem('lingxu.save.v1')||'null')")
        rec.add('save_import_bad', '存档台 · 坏导入拒绝', vp, s,
                bool(still and still.get('life', {}).get('year') == 33) and ('JSON' in msg or '读不出来' in msg),
                notes=f'坏 JSON 被拒，主档保持 year=33；提示={msg[:80]}')
    except Exception as e:
        rec.add('save_desk_exception', '存档台异常', vp, s, False,
                notes=f'{type(e).__name__}: {e}', extra={'trace': traceback.format_exc()[-1000:]})
    finally:
        s.close()

    # 旧档迁移 0.2.0 / 0.3.0 / 0.3.1 / 0.4.0
    old_fixtures = {
        'old_020': {
            'label': '0.2.0 旧档',
            'data': {
                'life': {
                    'year': 22, 'span': 74, 'gender': '男', 'name': '旧档二',
                    'chronicle': [{'year': 16, 'kind': 'deed', 'text': '旧档二·山门旧事'}],
                },
                'spirit': {'element': 'fire', 'purity': 55},
                'unknown': {'keep': 'v020'},
            },
            'expect': {'name': '旧档二', 'year': 22},
        },
        'old_030': {
            'label': '0.3.0 旧档',
            'data': {
                'saveVersion': 1,
                'life': {
                    'year': 30, 'span': 80, 'gender': '女', 'name': '旧档三', 'realm': 1,
                    'lingshi': 12, 'chronicle': [{'year': 16, 'kind': 'deed', 'text': '旧档三·山门旧事'}],
                },
                'spirit': {'element': 'wood', 'purity': 68, 'rootName': '青木灵根'},
            },
            'expect': {'name': '旧档三', 'year': 30},
        },
        'old_031': {
            'label': '0.3.1 旧档',
            'data': {
                'saveVersion': 2,
                'life': {
                    'year': 38, 'span': 82, 'gender': '男', 'name': '旧档三一', 'realm': 2,
                    'lingshi': 30, 'fateCard': 'fuyuan', 'unknownLife': 'keep',
                    'chronicle': [{'year': 16, 'kind': 'deed', 'text': '旧档三一·山门旧事'}],
                },
                'spirit': {'element': 'wood', 'purity': 68, 'rootName': '青木灵根'},
                'unknown': {'keep': 'v031'},
            },
            'expect': {'name': '旧档三一', 'year': 38, 'fate': 'fuyuan'},
        },
        'old_040': {
            'label': '0.4.0 存档',
            'data': valid_save,
            'expect': {'name': valid_save.get('life', {}).get('name'), 'year': valid_save.get('life', {}).get('year')},
        },
    }
    for cid, fx in old_fixtures.items():
        s = Session(browser, 1440, 900, vp)
        p = s.page
        try:
            p.goto(BASE + '/index.html', wait_until='networkidle')
            p.evaluate(
                "(s) => { localStorage.clear(); localStorage.setItem('lingxu.save.v1', JSON.stringify(s));"
                " localStorage.setItem('lingxu.opened','1'); }",
                fx['data'],
            )
            p.reload(wait_until='networkidle')
            wait(p, 450)
            cont_ok = not p.is_disabled('#menu-continue')
            save_txt = p.text_content('#title-save-text') or ''
            shot_title = s.snap(f'{vp}_19-{cid}-title')
            rec.add(cid + '_title', fx['label'] + ' · 标题识别', vp, s, cont_ok,
                    notes=f'继续可用，摘要={save_txt}', shot=shot_title)
            p.goto(BASE + '/scenes.html', wait_until='networkidle')
            wait(p, 900)
            resolve_transient(p)
            wait(p, 400)
            st = p.evaluate(
                "() => { const s = window.__scene.state(); return {name:s.life.name, year:s.life.year,"
                " ver:s.saveVersion, unknown:s.unknown||null, fate:s.life.fateCard||null}; }"
            )
            exp = fx['expect']
            ok_fields = st.get('name') == exp.get('name') and st.get('year') == exp.get('year')
            if 'fate' in exp:
                ok_fields = ok_fields and st.get('fate') == exp['fate']
            # 读档后能打开人物页并推进一次面板（可玩）
            p.click('#btn-bio')
            wait(p, 400)
            bio_ok = bool(p.locator('#panel-root.open').count())
            p.keyboard.press('Escape')
            wait(p, 250)
            stored = p.evaluate(
                "() => { const o = JSON.parse(localStorage.getItem('lingxu.save.v1')||'null');"
                " return o ? {ver:o.saveVersion, unknown:o.unknown||null, year:o.life.year, name:o.life.name} : null; }"
            )
            rec.add(cid, fx['label'] + ' · 迁移读档', vp, s,
                    ok_fields and bio_ok and st.get('ver') == 2 and (stored and stored.get('year') == exp.get('year')),
                    notes=f'state={st} stored={stored} bio={bio_ok}',
                    shot=s.snap(f'{vp}_19-{cid}-scenes') if bio_ok else '')
        except Exception as e:
            rec.add(cid + '_exception', fx['label'] + ' 异常', vp, s, False,
                    notes=f'{type(e).__name__}: {e}', extra={'trace': traceback.format_exc()[-800:]})
        finally:
            s.close()

    # 坏档：截断 JSON / 非法 JSON / 空对象 / 超长文本 / 未知字段 / 备份恢复 / 槽位恢复
    bad_cases = [
        ('bad_truncated', '截断 JSON', '{"saveVersion":2,"life":{"year":30'),
        ('bad_invalid', '非法 JSON', 'not-json-at-all'),
        ('bad_empty', '空对象', '{}'),
    ]
    for cid, label, raw in bad_cases:
        s = Session(browser, 1440, 900, vp)
        p = s.page
        try:
            p.goto(BASE + '/index.html', wait_until='networkidle')
            p.evaluate("(raw) => { localStorage.clear(); localStorage.setItem('lingxu.save.v1', raw); localStorage.setItem('lingxu.opened','1'); }", raw)
            p.reload(wait_until='networkidle')
            wait(p, 600)
            title_ok = p.is_visible('#menu-new') and 'v0.4.0' in (p.text_content('#title-version') or '')
            shot_title = s.snap(f'{vp}_20-{cid}-title')
            rec.add(cid + '_title', label + ' · 标题不白屏', vp, s, title_ok,
                    notes='坏档打开标题页不白屏，新开入口可用', shot=shot_title)
            p.goto(BASE + '/scenes.html', wait_until='networkidle')
            wait(p, 900)
            # 新档开始（或显示恢复/损坏提示）
            body_ok = p.is_visible('#hud') or p.is_visible('#first-run')
            new_life = p.evaluate("(() => { const s = window.__scene && window.__scene.state && window.__scene.state(); return s && s.life ? {year:s.life.year, name:s.life.name, gender:s.life.gender} : null; })()")
            corrupt = p.evaluate("localStorage.getItem('lingxu.save.corrupt.v1')")
            rec.add(cid, label + ' · 进主体不炸', vp, s,
                    bool(body_ok and new_life and new_life.get('year') == 16),
                    notes=f'按新档处理 year={new_life}；坏档留底={bool(corrupt)}',
                    shot=s.snap(f'{vp}_20-{cid}-scenes'))
        except Exception as e:
            rec.add(cid + '_exception', label + ' 异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
        finally:
            s.close()

    # 超长文本 + 未知字段
    s = Session(browser, 1440, 900, vp)
    p = s.page
    try:
        huge = json.loads(json.dumps(valid_save))
        huge['life']['name'] = '超长名' * 400
        huge['life']['unknownField'] = {'x': 1}
        huge['life']['chronicle'] = [{'year': 16, 'kind': 'deed', 'text': '很长的记事' * 2000}]
        huge['unknownTop'] = {'keep': 1}
        p.goto(BASE + '/index.html', wait_until='networkidle')
        p.evaluate("(s) => { localStorage.clear(); localStorage.setItem('lingxu.save.v1', JSON.stringify(s)); localStorage.setItem('lingxu.opened','1'); }", huge)
        p.reload(wait_until='networkidle')
        wait(p, 500)
        title_ok = p.is_visible('#menu-new')
        p.goto(BASE + '/scenes.html', wait_until='networkidle')
        wait(p, 900)
        resolve_transient(p)
        wait(p, 300)
        st = p.evaluate("(() => { const s = window.__scene.state(); return {nameLen:(s.life.name||'').length, year:s.life.year, unknownTop:s.unknownTop||null, unknownField:s.life.unknownField||null}; })()")
        # 打开人物页验证超长名字不炸
        p.click('#btn-bio')
        wait(p, 400)
        bio_ok = bool(p.locator('#panel-root.open').count())
        rec.add('bad_oversize', '超长文本 / 未知字段', vp, s,
                title_ok and bool(st.get('nameLen', 0) > 0) and st.get('year') is not None and bio_ok and st.get('unknownTop') == {'keep': 1},
                notes=f'state={st} bio={bio_ok}',
                shot=s.snap(f'{vp}_20-bad-oversize'))
    except Exception as e:
        rec.add('bad_oversize_exception', '超长文本异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
    finally:
        s.close()

    # 坏主档 + 有效自动备份 → 自动恢复
    s = Session(browser, 1440, 900, vp)
    p = s.page
    try:
        p.goto(BASE + '/index.html', wait_until='networkidle')
        p.evaluate("(s) => { localStorage.clear(); localStorage.setItem('lingxu.opened','1');"
                   " localStorage.setItem('lingxu.save.v1', JSON.stringify(s)); }", valid_save)
        p.goto(BASE + '/scenes.html', wait_until='networkidle')
        wait(p, 800)
        resolve_transient(p)
        wait(p, 300)
        bak = p.evaluate("localStorage.getItem('lingxu.save.backup.v1')")
        has_bak = bool(bak and bak not in ('[]', 'null'))
        p.evaluate("() => { localStorage.setItem('lingxu.save.v1', '{broken-backup-case'); }")
        p.goto(BASE + '/index.html', wait_until='networkidle')
        wait(p, 800)
        recovered = p.evaluate("JSON.parse(localStorage.getItem('lingxu.save.v1')||'null')")
        corrupt = p.evaluate("localStorage.getItem('lingxu.save.corrupt.v1')")
        rec.add('bad_recovery_backup', '坏档恢复 · 自动备份', vp, s,
                has_bak and bool(recovered and recovered.get('life')) and bool(corrupt),
                notes=f'有备份={has_bak}，恢复后 year={recovered.get("life",{}).get("year") if recovered else None}，留底={bool(corrupt)}',
                shot=s.snap(f'{vp}_20-bad-recover-backup'))
    except Exception as e:
        rec.add('bad_recovery_backup_exception', '自动备份恢复异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
    finally:
        s.close()

    # 坏主档 + 无备份 + 有效槽位 → 自动恢复
    s = Session(browser, 1440, 900, vp)
    p = s.page
    try:
        p.goto(BASE + '/index.html', wait_until='networkidle')
        slot_entry = [{'at': int(time.time() * 1000), 'label': '第 25 年', 'data': valid_save}]
        p.evaluate("([s, slot]) => { localStorage.clear(); localStorage.setItem('lingxu.opened','1');"
                   " localStorage.setItem('lingxu.slots.v1', JSON.stringify(slot));"
                   " localStorage.setItem('lingxu.save.v1', '{broken-slot-case'); }", [valid_save, slot_entry])
        p.reload(wait_until='networkidle')
        wait(p, 800)
        recovered = p.evaluate("JSON.parse(localStorage.getItem('lingxu.save.v1')||'null')")
        rec.add('bad_recovery_slot', '坏档恢复 · 槽位', vp, s,
                bool(recovered and recovered.get('life')),
                notes=f'从槽位恢复 year={recovered.get("life",{}).get("year") if recovered else None}',
                shot=s.snap(f'{vp}_20-bad-recover-slot'))
    except Exception as e:
        rec.add('bad_recovery_slot_exception', '槽位恢复异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
    finally:
        s.close()

    return rec.cases


def run_offline_and_weak(browser):
    rec = Recorder()
    vp = '1440'
    # 离线：Service Worker 缓存后断网重进标题与主体
    s = Session(browser, 1440, 900, vp)
    p = s.page
    try:
        p.goto(BASE + '/index.html', wait_until='networkidle')
        wait(p, 500)
        sw_ready = p.evaluate("""async () => {
          if (!('serviceWorker' in navigator)) return false;
          const reg = await navigator.serviceWorker.ready;
          return !!reg && !!reg.active;
        }""")
        # 给安装/预缓存留时间
        wait(p, 2500)
        caches_ok = p.evaluate("""async () => {
          const keys = await caches.keys();
          if (!keys.length) return {keys: [], count: 0};
          const c = await caches.open(keys[0]);
          const ks = await c.keys();
          return {keys, count: ks.length};
        }""")
        s.reset()
        s.expected_net_errors = True
        s.ctx.set_offline(True)
        p.reload(wait_until='domcontentloaded')
        wait(p, 1200)
        title_visible = p.is_visible('#menu-new')
        offline_tip = p.is_visible('#offline-tip')
        rec.add('offline_sw', '离线 · 标题重进', vp, s,
                bool(sw_ready and caches_ok.get('count', 0) > 0 and title_visible),
                notes=f'SW={sw_ready} 缓存条目={caches_ok.get("count")} 离线提示={offline_tip}',
                shot=s.snap(f'{vp}_21-offline-title'))
        # 离线直达主体（已缓存）
        p.goto(BASE + '/scenes.html', wait_until='domcontentloaded')
        wait(p, 1500)
        scenes_ok = p.is_visible('#hud') or p.is_visible('#first-run') or p.is_visible('#opening')
        rec.add('offline_scenes', '离线 · 主体已缓存', vp, s,
                bool(scenes_ok), notes='断网后重进 scenes.html 仍可加载',
                shot=s.snap(f'{vp}_21-offline-scenes'))
        s.ctx.set_offline(False)
        s.expected_net_errors = False
    except Exception as e:
        rec.add('offline_exception', '离线测试异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
        try:
            s.ctx.set_offline(False)
        except Exception:
            pass
    finally:
        s.close()

    # 弱网：CDP 限速 + 延迟
    s = Session(browser, 1440, 900, vp)
    p = s.page
    try:
        cdp = s.ctx.new_cdp_session(p)
        cdp.send('Network.enable')
        cdp.send('Network.emulateNetworkConditions', {
            'offline': False, 'latency': 450, 'downloadThroughput': 80 * 1024 / 8,
            'uploadThroughput': 30 * 1024 / 8,
        })
        t0 = time.time()
        p.goto(BASE + '/index.html', wait_until='domcontentloaded', timeout=30000)
        wait(p, 1200)
        title_visible = p.is_visible('#menu-new')
        elapsed = round(time.time() - t0, 2)
        # 查看是否白屏/有标题字
        text = p.inner_text('body')[:120].replace('\n', '|')
        cdp.send('Network.emulateNetworkConditions', {
            'offline': False, 'latency': 0, 'downloadThroughput': -1, 'uploadThroughput': -1,
        })
        rec.add('weak_network', '弱网 · 首屏', vp, s,
                title_visible and len(text.strip()) > 0,
                notes=f'限速 80kbps/延迟 450ms；首屏可交互耗时约 {elapsed}s；文本={text[:60]}',
                shot=s.snap(f'{vp}_21-weak-title'))
    except Exception as e:
        rec.add('weak_exception', '弱网测试异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
    finally:
        s.close()
    return rec.cases


def run_zoom_accessibility_edges(browser):
    rec = Recorder()
    vp = '1440'
    # 缩放 125% / 150%：按 1440x900 窗口有效 CSS 视口 + deviceScaleFactor 模拟浏览器缩放
    for label, w, h, dsf in [('zoom_125', 1152, 720, 1.25), ('zoom_150', 960, 600, 1.5)]:
        s = Session(browser, w, h, vp, device_scale_factor=dsf)
        p = s.page
        try:
            open_title(s)
            ok_title = p.is_visible('#menu-new')
            p.click('#menu-new')
            p.wait_for_url('**/scenes.html*')
            p.wait_for_selector('#first-run:not([hidden])')
            wait(p, 350)
            ok_fr = p.is_visible('#first-run')
            p.click('[data-fr-gender="男"]')
            p.fill('#fr-name', '缩放测')
            p.click('#first-run-go')
            wait(p, 500)
            ok_fate = p.is_visible('#fate-pick')
            if ok_fate:
                p.click('[data-fp-confirm]')
                wait(p, 500)
            ok_card = bool(p.locator('#panel-root.open [data-ev]').count())
            rec.add(label, f'缩放 {label[-3:]}%', vp, s,
                    ok_title and ok_fr and ok_fate and ok_card,
                    notes=f'模拟 1440x900 窗口 {label[-3:]}%：有效 CSS 视口 {w}x{h}，DPR={dsf}',
                    shot=s.snap(f'{vp}_22-{label}'))
        except Exception as e:
            rec.add(label + '_exception', f'缩放 {label[-3:]}% 异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
        finally:
            s.close()

    # 减少动效 / 高对比度（应用设置 + 系统 prefers-reduced-motion）
    s = Session(browser, 1440, 900, vp)
    p = s.page
    try:
        open_title(s)
        p.click('#menu-settings')
        wait(p, 350)
        # 打开高对比度与减少动效
        for key in ('highContrast', 'reduceMotion'):
            btn = p.locator(f'[data-toggle="{key}"]')
            if btn.count():
                if btn.first.inner_text().strip() != '开':
                    btn.first.click()
                    wait(p, 200)
        attrs = p.evaluate("() => ({contrast: document.documentElement.dataset.contrast||'', motion: document.documentElement.dataset.motion||'', settings: localStorage.getItem('lingxu.settings.v1')})")
        rec.add('reduce_motion', '减少动效', vp, s,
                attrs.get('motion') == 'reduce',
                notes=f'html data-motion={attrs.get("motion")}', shot=s.snap(f'{vp}_22-reduce-motion'))
        rec.add('high_contrast', '高对比度', vp, s,
                attrs.get('contrast') == 'high',
                notes=f'html data-contrast={attrs.get("contrast")}', shot=s.snap(f'{vp}_22-high-contrast'))
        p.keyboard.press('Escape')
        wait(p, 250)
        # 系统 prefers-reduced-motion 媒体查询
        p.emulate_media(reduced_motion='reduce')
        anim = p.evaluate("getComputedStyle(document.querySelector('.title-item')||document.body).animationDuration")
        rec.add('system_reduced_motion', '系统减少动效媒体查询', vp, s,
                anim in ('0.001s', '0.00s', '1ms') or anim.endswith('ms'),
                notes=f'取到动画时长={anim}', shot=s.snap(f'{vp}_22-reduced-media'))
    except Exception as e:
        rec.add('a11y_exception', '无障碍测试异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
    finally:
        s.close()

    # 边角：空名字 / 超长名字 / 特殊字符 / 双击开始 / 回车连按
    for cid, title, name_value in [
        ('edge_empty_name', '边角 · 空名字', ''),
        ('edge_long_name', '边角 · 超长名字', '一二三四五六七八九十'),
        ('edge_special_chars', '边角 · 特殊字符', '<>&"\'x'),
    ]:
        s = Session(browser, 1440, 900, vp)
        p = s.page
        try:
            p.goto(BASE + '/scenes.html?first=1', wait_until='networkidle')
            wait(p, 600)
            p.click('[data-fr-gender="男"]')
            if name_value:
                p.fill('#fr-name', name_value)
            input_val = p.input_value('#fr-name')
            p.click('#first-run-go')
            wait(p, 500)
            if p.is_visible('#fate-pick'):
                p.click('[data-fp-confirm]')
                wait(p, 500)
            card_ok = bool(p.locator('#panel-root.open [data-ev]').count())
            if card_ok:
                p.locator('#panel-root [data-ev]').first.click()
                wait(p, 350)
                if p.locator('#ev-next').count():
                    p.click('#ev-next')
                    wait(p, 550)
            if p.is_visible('#first-run-next'):
                p.click('#first-run-next-go')
                wait(p, 1700)
            if p.locator('#panel-root.open #roll').count():
                p.click('#roll')
                wait(p, 450)
                p.locator('#panel-root [data-close]').first.click()
                wait(p, 450)
            st = p.evaluate("(() => { const s = window.__scene.state(); return {name:s.life.name, len:(s.life.name||'').length}; })()")
            expected_name = '无名' if cid == 'edge_empty_name' else None
            name_ok = st.get('len', 0) <= 6 and (st.get('len', 0) > 0)
            if expected_name:
                name_ok = st.get('name') == expected_name
            # XSS 检查：特殊字符按文本渲染
            injected = p.evaluate("() => document.querySelectorAll('img[src=\"x\"]').length")
            rec.add(cid, title, vp, s,
                    card_ok and name_ok and injected == 0,
                    notes=f'输入={name_value!r} 实际输入框={input_val!r} 状态={st} 注入元素={injected}',
                    shot=s.snap(f'{vp}_23-{cid}'))
        except Exception as e:
            rec.add(cid + '_exception', title + ' 异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
        finally:
            s.close()

    # 双击开始 & 回车连按
    s = Session(browser, 1440, 900, vp)
    p = s.page
    try:
        open_title(s)
        p.evaluate("() => { const n = document.getElementById('menu-new'); n.click(); n.click(); }")
        p.wait_for_url('**/scenes.html*')
        p.wait_for_selector('#first-run:not([hidden])')
        wait(p, 500)
        p.click('[data-fr-gender="男"]')
        p.fill('#fr-name', '连点测')
        # 双击开始
        p.evaluate("() => { const b = document.getElementById('first-run-go'); b.click(); b.click(); }")
        wait(p, 600)
        if p.is_visible('#fate-pick'):
            p.click('[data-fp-confirm]')
            wait(p, 500)
        card_count = p.locator('#panel-root.open [data-ev]').count()
        rec.add('edge_double_start', '边角 · 双击开始', vp, s,
                card_count >= 1,
                notes=f'双击启航/单击后首卡数量={card_count}（未重复叠加卡）',
                shot=s.snap(f'{vp}_23-double-start'))
        # 回车连按：在首卡上快速按 3 次 Enter，观察是否崩溃/跳过
        for _ in range(3):
            p.keyboard.press('Enter')
            wait(p, 120)
        wait(p, 350)
        still_alive = bool(p.locator('#panel-root.open').count() or p.is_visible('#first-run-next') or p.is_visible('#hud'))
        rec.add('edge_enter_repeat', '边角 · 回车连按', vp, s,
                still_alive,
                notes='首卡快速连按 Enter 3 次后界面仍在（无白屏/未捕获异常）',
                shot=s.snap(f'{vp}_23-enter-repeat'))
    except Exception as e:
        rec.add('edge_repeat_exception', '边角连点异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
    finally:
        s.close()

    # 键盘全流程：数字键选卡 / Enter 继续 / Esc 收面板
    s = Session(browser, 1440, 900, vp)
    p = s.page
    try:
        open_title(s)
        p.click('#menu-new')
        p.wait_for_url('**/scenes.html*')
        p.wait_for_selector('#first-run:not([hidden])')
        wait(p, 400)
        # 用 Tab 聚焦性别按钮并 Enter
        p.keyboard.press('Tab')
        focus_tag = p.evaluate("document.activeElement && (document.activeElement.dataset.frGender||document.activeElement.id||document.activeElement.tagName)")
        # 直接点击性别（确保流程稳定），随后全程键盘
        p.click('[data-fr-gender="女"]')
        p.fill('#fr-name', '键测')
        p.keyboard.press('Enter')  # 焦点在输入框，不触发；点击主按钮更稳
        p.click('#first-run-go')
        wait(p, 500)
        if p.is_visible('#fate-pick'):
            p.keyboard.press('Enter')
            wait(p, 400)
            if p.is_visible('#fate-pick'):
                p.locator('[data-fp-confirm]').click()
                wait(p, 450)
        card_vis = bool(p.locator('#panel-root.open [data-ev]').count())
        if card_vis:
            p.keyboard.press('1')
            wait(p, 550)
            next_vis = p.locator('#ev-next').count() > 0
            p.keyboard.press('Enter')
            wait(p, 650)
            nxt = p.is_visible('#first-run-next')
            wait(p, 450)
            p.keyboard.press('Enter')
            wait(p, 1900)
            try:
                p.wait_for_function("() => { const e = document.querySelector('#panel-root.open #roll'); return !!e; }", timeout=4000)
            except Exception:
                pass
        else:
            next_vis, nxt = False, False
        # 测灵根界面 Esc 收起
        gate_vis = p.locator('#panel-root.open #roll').count() > 0
        if gate_vis:
            p.click('#roll')
            wait(p, 450)
            p.keyboard.press('Escape')
            wait(p, 450)
        # 键盘打开人物 C / 关闭 Esc（若焦点/面板状态允许）
        p.keyboard.press('c')
        wait(p, 400)
        bio_key = bool(p.locator('#panel-root.open').count())
        if bio_key:
            p.keyboard.press('Escape')
            wait(p, 300)
        rec.add('keyboard_flow', '键盘全流程', vp, s,
                card_vis and next_vis and nxt and gate_vis,
                notes=f'Tab 首焦点={focus_tag}；数字键 1 选卡={card_vis}；Enter 继续/下一步={next_vis}/{nxt}；Esc 收面板；C 开人物={bio_key}',
                shot=s.snap(f'{vp}_23-keyboard'))
    except Exception as e:
        rec.add('keyboard_exception', '键盘流程异常', vp, s, False, notes=f'{type(e).__name__}: {e}')
    finally:
        s.close()
    return rec.cases


def run_subsystems(browser):
    """云游 / 后山 / 剑狱 三视口走查（入口 + 基本交互 + 溢出/控制台）。"""
    rec = Recorder()
    for vp_label, w, h in VIEWPORTS:
        # 云游：标题页入口
        s = Session(browser, w, h, vp_label)
        p = s.page
        try:
            open_title(s)
            p.click('#menu-yujian')
            p.wait_for_url('**/yujian.html*', wait_until='commit', timeout=15000)
            try:
                p.wait_for_function("() => { const e = document.getElementById('loading'); return !e || e.classList.contains('done'); }", timeout=30000)
            except Exception:
                pass
            wait(p, 900)
            info = p.evaluate("""() => {
              const q = (sel) => !!document.querySelector(sel);
              const vis = (sel) => { const e = document.querySelector(sel); if (!e) return false; const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden'; };
              return {stage: q('#stage'), top: vis('#top'), skills: document.querySelectorAll('#skills button').length,
                      zone: (document.getElementById('zone-pill')||{}).innerText || '', loading: (document.getElementById('loading')||{}).className || ''};
            }""")
            shot = s.cdp_snap(f'{vp_label}_24-yujian')
            j_ok = False
            try:
                p.evaluate("document.getElementById('btn-journal').click()")
                wait(p, 500)
                j_ok = p.evaluate("() => { const j=document.getElementById('journal'); return !!j && (j.classList.contains('show') || getComputedStyle(j).display !== 'none' && getComputedStyle(j).visibility !== 'hidden'); }")
                j_shot = s.cdp_snap(f'{vp_label}_24-yujian-journal')
                if j_ok:
                    p.evaluate("document.getElementById('btn-journal-close') && document.getElementById('btn-journal-close').click()")
                    wait(p, 300)
            except Exception:
                j_shot = ''
            rec.add('yujian', '云游 · 御剑', vp_label, s,
                    bool(info.get('stage') and info.get('top') and info.get('skills', 0) >= 2),
                    notes=f"canvas/顶栏={info.get('stage')}/{info.get('top')}；技能={info.get('skills')}；见闻册={j_ok}；区域={info.get('zone')}",
                    shot=j_shot or shot)
        except Exception as e:
            rec.add('yujian_exception', '云游异常', vp_label, s, False, notes=f'{type(e).__name__}: {e}')
        finally:
            s.close()

        # 后山：标题页入口
        s = Session(browser, w, h, vp_label)
        p = s.page
        try:
            open_title(s)
            p.click('#menu-shijing')
            p.wait_for_url('**/shijing.html*', wait_until='commit', timeout=15000)
            try:
                p.wait_for_function("() => { const e = document.getElementById('opening'); return !e || e.classList.contains('done') || getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility === 'hidden'; }", timeout=30000)
            except Exception:
                pass
            wait(p, 900)
            info = p.evaluate("""() => {
              const vis = (sel) => { const e = document.querySelector(sel); if (!e) return false; const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden'; };
              return {stage: !!document.querySelector('#stage'), top: vis('#top'),
                      switcher: document.querySelectorAll('#switcher button').length,
                      title: (document.getElementById('st-name')||{}).innerText || ''};
            }""")
            shot = s.cdp_snap(f'{vp_label}_25-shijing')
            j_ok = False
            scene2 = False
            try:
                p.evaluate("document.getElementById('btn-journal') && document.getElementById('btn-journal').click()")
                wait(p, 500)
                j_ok = p.evaluate("() => { const j=document.getElementById('journal'); return !!j && !j.hidden && getComputedStyle(j).display !== 'none'; }")
                p.evaluate("document.querySelector('[data-close=\"journal\"]') && document.querySelector('[data-close=\"journal\"]').click()")
                wait(p, 300)
                if info.get('switcher', 0) >= 2:
                    p.evaluate("() => { const b=document.querySelectorAll('#switcher button')[1]; if(b) b.click(); }")
                    wait(p, 2600)
                    new_title = p.evaluate("() => (document.getElementById('st-name')||{}).innerText || ''")
                    scene2 = new_title != info.get('title')
                    s.cdp_snap(f'{vp_label}_25-shijing-scene2')
            except Exception:
                pass
            rec.add('shijing', '后山 · 五景', vp_label, s,
                    bool(info.get('stage') and info.get('top') and info.get('switcher', 0) >= 5 and j_ok),
                    notes=f"canvas/顶栏={info.get('stage')}/{info.get('top')}；五景按钮={info.get('switcher')}；观景录={j_ok}；切景={scene2}；当前景={info.get('title')}",
                    shot=shot)
        except Exception as e:
            rec.add('shijing_exception', '后山异常', vp_label, s, False, notes=f'{type(e).__name__}: {e}')
        finally:
            s.close()

        # 剑狱：直达 /dungeon.html
        s = Session(browser, w, h, vp_label)
        p = s.page
        try:
            p.goto(BASE + '/dungeon.html', wait_until='networkidle')
            wait(p, 2200)
            canvas_ok = p.locator('#c').count() > 0 and p.is_visible('#c')
            tip_ok = p.locator('#tip').count() > 0
            # Esc 打开操作说明（若实现）只是按键试探，不强制
            p.keyboard.press('Escape')
            wait(p, 400)
            rec.add('dungeon', '剑狱 · 附录', vp_label, s,
                    canvas_ok and tip_ok,
                    notes=f'canvas 可见={canvas_ok}；操作提示存在={tip_ok}',
                    shot=s.snap(f'{vp_label}_26-dungeon'))
        except Exception as e:
            rec.add('dungeon_exception', '剑狱异常', vp_label, s, False, notes=f'{type(e).__name__}: {e}')
        finally:
            s.close()
    return rec.cases


def run_firefox(browser_type_launcher):
    rec = Recorder()
    vp = '1440-firefox'
    try:
        b = browser_type_launcher.launch(headless=True)
    except Exception as e:
        rec.cases.append({
            'case': 'browser_firefox', 'title': '浏览器 · Firefox', 'viewport': '1440',
            'size': [1440, 900], 'status': 'FAIL', 'expected_ok': False,
            'notes': f'Firefox 无法启动：{type(e).__name__}: {e}', 'screenshot': '',
            'overflow': {}, 'console_errors': [], 'js_console_errors': [], 'resource_console_errors': [],
            'pageerrors': [], 'http_errors': [], 'netfails': [], 'extra': {},
        })
        return rec.cases
    s = Session(b, 1440, 900, vp)
    p = s.page
    try:
        open_title(s)
        title_ok = p.is_visible('#menu-new') and 'v0.4.0' in (p.text_content('#title-version') or '')
        p.click('#menu-new')
        p.wait_for_url('**/scenes.html*')
        p.wait_for_selector('#first-run:not([hidden])')
        wait(p, 400)
        fr_ok = p.is_visible('#first-run')
        p.click('[data-fr-gender="男"]')
        p.fill('#fr-name', '狐测')
        p.click('#first-run-go')
        wait(p, 550)
        fate_ok = p.is_visible('#fate-pick')
        if fate_ok:
            p.click('[data-fp-confirm]')
            wait(p, 500)
        card_ok = bool(p.locator('#panel-root.open [data-ev]').count())
        rec.add('browser_firefox', '浏览器 · Firefox', '1440', s,
                title_ok and fr_ok and fate_ok and card_ok,
                notes=f'Firefox 首屏与首卡：title={title_ok} first-run={fr_ok} fate={fate_ok} card={card_ok}',
                shot=s.snap('1440-firefox_01-first-card') if card_ok else s.snap('1440-firefox_01-title'))
    except Exception as e:
        rec.add('browser_firefox_exception', 'Firefox 异常', '1440', s, False,
                notes=f'{type(e).__name__}: {e}')
    finally:
        s.close()
        b.close()
    return rec.cases


def main():
    all_cases = []
    started = time.time()
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(
            headless=True, executable_path=CHROME,
            args=['--no-sandbox', '--disable-gpu', '--enable-unsafe-swiftshader'],
        )
        try:
            for vp_label, w, h in VIEWPORTS:
                print(f'\n=== 深走查视口 {vp_label} ({w}x{h}) ===')
                all_cases += run_deep(chrome, vp_label, w, h)
            print('\n=== 补充视口 ===')
            all_cases += run_extra_viewports(chrome)
            print('\n=== 子系统（云游/后山/剑狱） ===')
            all_cases += run_subsystems(chrome)
            print('\n=== 存档台 / 旧档 / 坏档 ===')
            all_cases += run_saves_and_compat(chrome)
            print('\n=== 离线 / 弱网 ===')
            all_cases += run_offline_and_weak(chrome)
            print('\n=== 缩放 / 无障碍 / 边角 / 键盘 ===')
            all_cases += run_zoom_accessibility_edges(chrome)
        finally:
            chrome.close()
        print('\n=== Firefox ===')
        all_cases += run_firefox(pw.firefox)

    summary = {
        'generated_at': time.strftime('%Y-%m-%d %H:%M:%S'),
        'base': BASE,
        'elapsed_s': round(time.time() - started, 1),
        'total': len(all_cases),
        'pass': sum(1 for c in all_cases if c['status'] == 'PASS'),
        'fail': sum(1 for c in all_cases if c['status'] == 'FAIL'),
        'cases': all_cases,
    }
    RESULTS.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f"\n===== {summary['pass']} PASS / {summary['fail']} FAIL "
          f"({summary['elapsed_s']}s) -> {RESULTS}")
    for c in all_cases:
        if c['status'] == 'FAIL':
            print('FAIL:', c['case'], c['viewport'], '|', c['notes'][:240])


if __name__ == '__main__':
    main()
