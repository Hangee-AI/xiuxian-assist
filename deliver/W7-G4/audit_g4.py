#!/usr/bin/env python3
"""
灵墟 · W7-G4 兼容 & 离线 & 触屏 验收脚本（只读审计，不改源码）

覆盖 DISPATCH_W7_BRILLIANT.md G4 卡面：
  1) 浏览器冒烟：Chrome / Firefox（Edge / Safari 记录环境缺口，WebKit 尝试记录原因）
  2) 离线 SW 首屏：由 scripts/offline-check-k14.mjs + scripts/test-sw-nav.mjs 产出，本脚本汇总
  3) 键盘全可达：Tab 顺序覆盖可见交互元素 + 焦点样式变化 + 键盘激活主流程
  4) 390 无横向滚动：390×844 逐页 scrollWidth / 溢出元素
  5) 触控 ≥44px：390×844 可见交互元素宽高审计

用法：
  python3 deliver/W7-G4/audit_g4.py --dist dist --out docs/review/w7/G4
  python3 deliver/W7-G4/audit_g4.py --dist dist --out docs/review/w7/G4 --skip-firefox

依赖：python3 + playwright（环境已装）；Chromium 使用 /opt/google/chrome/chrome。
"""
import argparse
import functools
import http.server
import json
import os
import shutil
import socketserver
import subprocess
import sys
import threading
import time
import traceback
from datetime import datetime, timezone

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CHROME = '/opt/google/chrome/chrome'
THRESHOLD = 44.0

INTERACTIVE_SELECTOR = 'a,button,input,select,textarea,[role=button],[tabindex]'

JS_VISIBLE_INTERACTIVES = r"""
(sel) => {
  const els = [...document.querySelectorAll(sel)];
  const invisibleAncestor = (e) => {
    let p = e.parentElement;
    while (p && p !== document.documentElement) {
      const ps = getComputedStyle(p);
      if (ps.display === 'none' || ps.visibility === 'hidden' || parseFloat(ps.opacity) === 0) return true;
      if (p.hasAttribute && p.hasAttribute('hidden')) return true;
      p = p.parentElement;
    }
    return false;
  };
  const vis = els.filter((e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    if (r.width <= 0 || r.height <= 0) return false;
    if (s.visibility === 'hidden' || s.display === 'none') return false;
    if (parseFloat(s.opacity) === 0) return false;
    if (s.pointerEvents === 'none') return false;
    if (e.closest('[hidden]')) return false;
    if (invisibleAncestor(e)) return false;
    return true;
  });
  return vis.map((e, i) => {
    const r = e.getBoundingClientRect();
    const text = (e.innerText || e.value || e.getAttribute('aria-label') || e.getAttribute('title') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    const cls = (typeof e.className === 'string' ? e.className : (e.className && e.className.baseVal) || '').slice(0, 60);
    return {
      idx: i,
      tag: e.tagName,
      id: e.id || '',
      cls,
      text,
      w: Math.round(r.width * 10) / 10,
      h: Math.round(r.height * 10) / 10,
      x: Math.round(r.x),
      y: Math.round(r.y),
      tabIndex: e.tabIndex,
      disabled: !!e.disabled,
      role: e.getAttribute('role') || '',
      ariaModal: e.getAttribute('aria-modal') || '',
      inDialog: !!e.closest('[role=dialog],[aria-modal=true]'),
    };
  });
}
"""

JS_LAYOUT = r"""
() => {
  const iw = window.innerWidth;
  const de = document.documentElement;
  const body = document.body;
  const over = [];
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    if (r.width <= 0 || r.height <= 0) continue;
    if (s.visibility === 'hidden' || s.display === 'none' || parseFloat(s.opacity) === 0) continue;
    if (r.right > iw + 1 || r.left < -1) {
      over.push({
        tag: e.tagName,
        id: e.id || '',
        cls: (typeof e.className === 'string' ? e.className : '').slice(0, 50),
        left: Math.round(r.left),
        right: Math.round(r.right),
        w: Math.round(r.width),
        pos: s.position,
      });
    }
  }
  over.sort((a, b) => (b.right - iw) - (a.right - iw));
  return {
    title: document.title,
    innerWidth: iw,
    innerHeight: window.innerHeight,
    scrollWidth: de.scrollWidth,
    bodyScrollWidth: body ? body.scrollWidth : 0,
    scrollHeight: de.scrollHeight,
    overflowCount: over.length,
    overflow: over.slice(0, 12),
  };
}
"""

JS_STYLE_SIG = r"""
(el) => {
  const s = getComputedStyle(el);
  const b = getComputedStyle(el, '::before');
  const a = getComputedStyle(el, '::after');
  return {
    outline: s.outlineStyle + ' ' + s.outlineWidth + ' ' + s.outlineColor,
    boxShadow: s.boxShadow,
    background: s.backgroundColor + ' ' + s.backgroundImage,
    color: s.color,
    borderColor: s.borderColor,
    filter: s.filter,
    transform: s.transform,
    beforeOpacity: b.opacity,
    beforeTransform: b.transform,
    beforeContent: b.content,
    afterOpacity: a.opacity,
    afterTransform: a.transform,
    afterContent: a.content,
  };
}
"""

JS_TAG_INTERACTIVES = r"""
(sel) => {
  const els = [...document.querySelectorAll(sel)];
  const invisibleAncestor = (e) => {
    let p = e.parentElement;
    while (p && p !== document.documentElement) {
      const ps = getComputedStyle(p);
      if (ps.display === 'none' || ps.visibility === 'hidden' || parseFloat(ps.opacity) === 0) return true;
      if (p.hasAttribute && p.hasAttribute('hidden')) return true;
      p = p.parentElement;
    }
    return false;
  };
  const vis = els.filter((e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    if (r.width <= 0 || r.height <= 0) return false;
    if (s.visibility === 'hidden' || s.display === 'none') return false;
    if (parseFloat(s.opacity) === 0) return false;
    if (s.pointerEvents === 'none') return false;
    if (e.closest('[hidden]')) return false;
    if (invisibleAncestor(e)) return false;
    return true;
  });
  document.querySelectorAll('[data-g4-idx]').forEach((e) => e.removeAttribute('data-g4-idx'));
  vis.forEach((e, i) => e.setAttribute('data-g4-idx', String(i)));
  return vis.length;
}
"""

JS_ACTIVE_INFO = r"""
() => {
  const e = document.activeElement;
  if (!e || e === document.body || e === document.documentElement) return { body: true };
  const r = e.getBoundingClientRect();
  return {
    body: false,
    idx: e.hasAttribute('data-g4-idx') ? Number(e.getAttribute('data-g4-idx')) : null,
    tag: e.tagName,
    id: e.id || '',
    cls: (typeof e.className === 'string' ? e.className : '').slice(0, 60),
    text: (e.innerText || e.value || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40),
    w: Math.round(r.width),
    h: Math.round(r.height),
  };
}
"""


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def start_server(dist):
    handler = functools.partial(QuietHandler, directory=dist)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{port}'


def attach_logs(page, bag):
    def on_console(msg):
        if msg.type == 'error':
            bag['console'].append(msg.text)

    def on_pageerror(err):
        bag['pageerror'].append(str(err))

    def on_response(resp):
        if resp.status >= 400:
            bag['http'].append({'status': resp.status, 'url': resp.url})

    def on_requestfailed(req):
        bag['failed'].append({'url': req.url, 'failure': req.failure})

    page.on('console', on_console)
    page.on('pageerror', on_pageerror)
    page.on('response', on_response)
    page.on('requestfailed', on_requestfailed)
    return bag


def new_bag():
    return {'console': [], 'pageerror': [], 'http': [], 'failed': []}


def summarize_bag(bag, base):
    def clean_url(u):
        return u.replace(base, '') if isinstance(u, str) else u

    return {
        'consoleErrors': len(bag['console']),
        'pageErrors': len(bag['pageerror']),
        'httpErrors': len(bag['http']),
        'failedRequests': len(bag['failed']),
        'consoleSamples': bag['console'][:5],
        'pageErrorSamples': bag['pageerror'][:5],
        'httpSamples': [{'status': x['status'], 'url': clean_url(x['url'])} for x in bag['http'][:12]],
        'failedSamples': [{'url': clean_url(x['url']), 'failure': x['failure']} for x in bag['failed'][:12]],
    }


def measure_page(page):
    layout = page.evaluate(JS_LAYOUT)
    items = page.evaluate(JS_VISIBLE_INTERACTIVES, INTERACTIVE_SELECTOR)
    small = [
        {
            'tag': x['tag'], 'id': x['id'], 'cls': x['cls'], 'text': x['text'],
            'w': x['w'], 'h': x['h'], 'disabled': x['disabled'],
        }
        for x in items
        if x['w'] < THRESHOLD - 0.5 or x['h'] < THRESHOLD - 0.5
    ]
    return layout, items, small


def wait_settle(page, ms=2200):
    try:
        page.wait_for_load_state('domcontentloaded', timeout=20000)
    except Exception:
        pass
    page.wait_for_timeout(ms)


def safe_goto(page, url, ms=2200):
    try:
        page.goto(url, wait_until='domcontentloaded', timeout=30000)
    except Exception as e:
        return False, str(e)
    page.wait_for_timeout(ms)
    return True, ''


def run_smoke(browser_name, launcher, base, shots_dir):
    """浏览器冒烟：标题页 -> 新开一世 -> 跳过序章 -> 身份 -> 首卡 -> 选一项。"""
    bag = new_bag()
    result = {
        'browser': browser_name,
        'ok': False,
        'steps': {},
        'logs': None,
    }
    ctx = None
    try:
        ctx = launcher.new_context(viewport={'width': 1440, 'height': 900})
        page = ctx.new_page()
        attach_logs(page, bag)
        ok, err = safe_goto(page, base + '/', 2200)
        result['steps']['titleLoaded'] = ok and page.locator('#menu-new').count() > 0
        result['steps']['title'] = page.title() if ok else ''
        if ok:
            page.screenshot(path=os.path.join(shots_dir, f'smoke-{browser_name}-title-1440.png'))
        if result['steps']['titleLoaded']:
            page.click('#menu-new', timeout=10000)
            page.wait_for_timeout(1200)
            result['steps']['urlAfterNew'] = page.url
            # 序章可跳过
            try:
                if page.locator('#lx-pg-skip').count() > 0 and page.locator('#lx-pg-skip').is_visible():
                    page.click('#lx-pg-skip', timeout=5000)
                    page.wait_for_timeout(900)
                    result['steps']['skippedIntro'] = True
                else:
                    result['steps']['skippedIntro'] = False
            except Exception as e:
                result['steps']['skippedIntro'] = False
                result['steps']['skipError'] = str(e)[:200]
            try:
                page.wait_for_selector('#first-run:not([hidden])', timeout=12000)
                result['steps']['identityVisible'] = True
                # 选性别 + 填名 + 启航
                page.locator('[data-fr-gender]').first.click(timeout=5000)
                page.fill('#fr-name', '阿青')
                page.click('#first-run-go', timeout=5000)
                page.wait_for_timeout(1000)
                page.wait_for_selector('#panel-root .ev-panel', timeout=12000)
                result['steps']['firstCardVisible'] = True
                result['steps']['firstCardTitle'] = page.locator('#panel-root .ev-title').first.inner_text().strip() if page.locator('#panel-root .ev-title').count() > 0 else ''
                page.screenshot(path=os.path.join(shots_dir, f'smoke-{browser_name}-firstcard-1440.png'))
                # 点一个选项，确认可交互
                page.locator('[data-ev]').first.click(timeout=5000)
                page.wait_for_timeout(700)
                result['steps']['cardChoiceAccepted'] = (
                    page.locator('#panel-root .lx-card-done').count() > 0
                    or page.locator('#ev-next').count() > 0
                )
            except Exception as e:
                result['steps']['flowError'] = str(e)[:300]
        result['logs'] = summarize_bag(bag, base)
        result['ok'] = bool(
            result['steps'].get('titleLoaded')
            and result['steps'].get('firstCardVisible')
            and result['steps'].get('cardChoiceAccepted')
            and result['logs']['pageErrors'] == 0
        )
    except Exception as e:
        result['error'] = str(e)[:500]
        result['logs'] = summarize_bag(bag, base)
    finally:
        if ctx is not None:
            try:
                ctx.close()
            except Exception:
                pass
    return result


def run_layout_390(launcher, base, shots_dir):
    """390×844 逐页：横向滚动 + 触控目标 + 截图 + 日志。"""
    pages = [
        ('title', '/', 'main'),
        ('scenes-initial', '/scenes.html?first=1', 'main'),
        ('shijing', '/shijing.html', 'main'),
        ('yujian', '/yujian.html', 'main'),
        ('backhill', '/backhill.html', 'main'),
        ('dungeon', '/dungeon.html', 'main'),
        ('panorama', '/panorama.html', 'main'),
        ('abyss', '/abyss.html', 'main'),
        ('secret-realm', '/secret-realm.html', 'main'),
        ('petal2d', '/petal2d.html', 'main'),
        ('walk', '/walk.html', 'dev'),
        ('model', '/model.html', 'dev'),
        ('viewer', '/viewer.html', 'dev'),
    ]
    out = {'viewport': '390x844', 'thresholdPx': 44, 'pages': {}, 'summary': {}}
    ctx = launcher.new_context(
        viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
        service_workers='block',
    )
    try:
        for name, path, kind in pages:
            bag = new_bag()
            page = ctx.new_page()
            attach_logs(page, bag)
            entry = {'path': path, 'kind': kind}
            try:
                ok, err = safe_goto(page, base + path, 2600)
                entry['loaded'] = ok
                if not ok:
                    entry['error'] = err
                else:
                    layout, items, small = measure_page(page)
                    entry.update(layout)
                    entry['interactiveCount'] = len(items)
                    entry['smallCount'] = len(small)
                    entry['smallTargets'] = small
                    entry['horizontalScroll'] = layout['scrollWidth'] > layout['innerWidth'] + 1
                    entry['logs'] = summarize_bag(bag, base)
                    page.screenshot(path=os.path.join(shots_dir, f'390-{name}.png'))
            except Exception as e:
                entry['error'] = str(e)[:400]
                entry['logs'] = summarize_bag(bag, base)
            out['pages'][name] = entry
            try:
                page.close()
            except Exception:
                pass

        # 标题页：打开设置面板 / 合规面板，390 也测一次横向滚动与触控
        extra = {}
        for panel_name, action in [
            ('title-settings', lambda p: p.click('#menu-settings', timeout=5000)),
            ('title-ledger', lambda p: p.click('#menu-ledger', timeout=5000)),
            ('title-legal', lambda p: p.locator('.title-legal button').first.click(timeout=5000)),
        ]:
            bag = new_bag()
            page = ctx.new_page()
            attach_logs(page, bag)
            entry = {'path': '/', 'panel': panel_name}
            try:
                ok, err = safe_goto(page, base + '/', 1800)
                if not ok:
                    raise RuntimeError(err)
                action(page)
                page.wait_for_timeout(900)
                layout, items, small = measure_page(page)
                entry.update(layout)
                entry['interactiveCount'] = len(items)
                entry['smallCount'] = len(small)
                entry['smallTargets'] = small
                entry['horizontalScroll'] = layout['scrollWidth'] > layout['innerWidth'] + 1
                entry['logs'] = summarize_bag(bag, base)
                page.screenshot(path=os.path.join(shots_dir, f'390-{panel_name}.png'))
            except Exception as e:
                entry['error'] = str(e)[:300]
                entry['logs'] = summarize_bag(bag, base)
            extra[panel_name] = entry
            try:
                page.close()
            except Exception:
                pass
        out['panels'] = extra

        # scenes：跳过序章后身份层 + 首卡，390 触控/横向滚动
        for stage in ('scenes-identity', 'scenes-firstcard'):
            bag = new_bag()
            page = ctx.new_page()
            attach_logs(page, bag)
            entry = {'path': '/scenes.html?first=1', 'stage': stage}
            try:
                ok, err = safe_goto(page, base + '/scenes.html?first=1', 1800)
                if not ok:
                    raise RuntimeError(err)
                if page.locator('#lx-pg-skip').count() > 0 and page.locator('#lx-pg-skip').is_visible():
                    page.click('#lx-pg-skip', timeout=5000)
                    page.wait_for_timeout(900)
                page.wait_for_selector('#first-run:not([hidden])', timeout=12000)
                if stage == 'scenes-identity':
                    page.locator('[data-fr-gender]').first.click(timeout=5000)
                    page.wait_for_timeout(300)
                else:
                    page.locator('[data-fr-gender]').first.click(timeout=5000)
                    page.fill('#fr-name', '阿青')
                    page.click('#first-run-go', timeout=5000)
                    page.wait_for_selector('#panel-root .ev-panel', timeout=12000)
                    page.wait_for_timeout(600)
                layout, items, small = measure_page(page)
                entry.update(layout)
                entry['interactiveCount'] = len(items)
                entry['smallCount'] = len(small)
                entry['smallTargets'] = small
                entry['horizontalScroll'] = layout['scrollWidth'] > layout['innerWidth'] + 1
                entry['logs'] = summarize_bag(bag, base)
                page.screenshot(path=os.path.join(shots_dir, f'390-{stage}.png'))
            except Exception as e:
                entry['error'] = str(e)[:400]
                entry['logs'] = summarize_bag(bag, base)
            out['pages'][stage] = entry
            try:
                page.close()
            except Exception:
                pass
    finally:
        try:
            ctx.close()
        except Exception:
            pass

    pages_map = out['pages']
    main_pages = {k: v for k, v in pages_map.items() if v.get('kind') == 'main'}
    out['summary'] = {
        'pagesChecked': len(pages_map),
        'mainPagesChecked': len(main_pages),
        'horizontalScrollPages': [k for k, v in pages_map.items() if v.get('horizontalScroll')],
        'pagesWithSmallTargets': {
            k: v.get('smallCount', 0) for k, v in pages_map.items() if v.get('smallCount', 0) > 0
        },
        'mainPagesWithSmallTargets': {
            k: v.get('smallCount', 0) for k, v in main_pages.items() if v.get('smallCount', 0) > 0
        },
        'panelOverflow': [k for k, v in out.get('panels', {}).items() if v.get('horizontalScroll')],
        'panelSmallTargets': {
            k: v.get('smallCount', 0) for k, v in out.get('panels', {}).items() if v.get('smallCount', 0) > 0
        },
    }
    return out


def tab_audit(page, max_extra=14):
    """Tab 走一遍当前可见交互元素，返回覆盖情况与焦点样式变化。"""
    total = page.evaluate(JS_TAG_INTERACTIVES, INTERACTIVE_SELECTOR)
    items = page.evaluate(JS_VISIBLE_INTERACTIVES, INTERACTIVE_SELECTOR)
    # 基线样式（body 聚焦时）
    page.evaluate("() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }")
    page.wait_for_timeout(120)
    baselines = {}
    for it in items:
        idx = it['idx']
        baselines[idx] = page.evaluate(
            "(idx) => { const el = document.querySelector('[data-g4-idx=\"' + idx + '\"]'); return el ? (%s)(el) : null; }" % JS_STYLE_SIG,
            idx,
        )
    seen = []
    focused_style = {}
    seq = []
    limit = max(total + max_extra, 12)
    for _ in range(limit):
        page.keyboard.press('Tab')
        page.wait_for_timeout(280)
        info = page.evaluate(JS_ACTIVE_INFO)
        if info.get('body'):
            seq.append({'body': True})
            if seen:
                break
            continue
        key = (info.get('tag'), info.get('id'), info.get('cls'), info.get('text'))
        seq.append({'idx': info.get('idx'), **{k: info.get(k) for k in ('tag', 'id', 'cls', 'text', 'w', 'h')}})
        idx = info.get('idx')
        if idx is not None and idx not in focused_style:
            focused_style[idx] = page.evaluate(
                "(idx) => { const el = document.querySelector('[data-g4-idx=\"' + idx + '\"]'); return el ? (%s)(el) : null; }" % JS_STYLE_SIG,
                idx,
            )
        if idx not in seen:
            seen.append(idx)
        elif len(seen) >= total:
            break
    reachable = []
    unreachable = []
    focus_style_missing = []
    for it in items:
        idx = it['idx']
        rec = {
            'idx': idx, 'tag': it['tag'], 'id': it['id'], 'cls': it['cls'],
            'text': it['text'], 'w': it['w'], 'h': it['h'], 'disabled': it['disabled'],
            'tabIndex': it['tabIndex'],
        }
        if it['disabled'] or it['tabIndex'] < 0:
            rec['focusableByDesign'] = False
            unreachable.append(rec)
            continue
        if idx in seen:
            reachable.append(rec)
            base = baselines.get(idx)
            foc = focused_style.get(idx)
            rec['focusStyleChanged'] = bool(base and foc and base != foc)
            if not rec['focusStyleChanged']:
                focus_style_missing.append(rec)
        else:
            unreachable.append(rec)
    return {
        'totalVisible': total,
        'enabledFocusable': len([x for x in items if not x['disabled'] and x['tabIndex'] >= 0]),
        'reachableCount': len(reachable),
        'reachable': reachable,
        'unreachable': unreachable,
        'focusStyleMissing': focus_style_missing,
        'tabSequence': seq[:80],
    }


def run_keyboard(launcher, base, shots_dir):
    """键盘全可达：标题页 Tab 全覆盖 + 焦点可见 + 键盘激活；主流程键盘走到首卡选择。"""
    out = {}
    ctx = launcher.new_context(viewport={'width': 1440, 'height': 900}, service_workers='block')
    try:
        bag = new_bag()
        page = ctx.new_page()
        attach_logs(page, bag)
        ok, err = safe_goto(page, base + '/', 1800)
        out['titleLoadOk'] = ok
        if not ok:
            out['error'] = err
            return out
        # 标题页 Tab 覆盖
        out['titleTab'] = tab_audit(page)
        page.screenshot(path=os.path.join(shots_dir, 'keyboard-title-focus.png'))
        # 键盘激活设置面板（Enter 打开 / Esc 关闭）
        page.focus('#menu-settings')
        page.keyboard.press('Enter')
        page.wait_for_timeout(700)
        out['settingsOpenedByKeyboard'] = bool(page.evaluate(
            "() => { const p = document.getElementById('panel-root'); return !!(p && (p.classList.contains('open') || p.offsetParent !== null)); }"
        ))
        page.screenshot(path=os.path.join(shots_dir, 'keyboard-settings-open.png'))
        page.keyboard.press('Escape')
        page.wait_for_timeout(500)
        out['settingsClosedByEsc'] = not bool(page.evaluate(
            "() => { const p = document.getElementById('panel-root'); return !!(p && p.classList.contains('open')); }"
        ))
        # 键盘进入新开一世
        page.focus('#menu-new')
        page.keyboard.press('Enter')
        page.wait_for_timeout(1300)
        out['enteredScenesByKeyboard'] = '/scenes.html' in page.url
        # 序章：Tab 到跳过按钮并 Enter
        try:
            if page.locator('#lx-pg-skip').count() > 0 and page.locator('#lx-pg-skip').is_visible():
                page.wait_for_timeout(300)
                # 用 Tab 找到跳过按钮（最多 40 次）
                found_skip = False
                for _ in range(40):
                    page.keyboard.press('Tab')
                    page.wait_for_timeout(35)
                    if page.evaluate("() => document.activeElement && document.activeElement.id === 'lx-pg-skip'"):
                        found_skip = True
                        break
                out['introSkipReachedByTab'] = found_skip
                if found_skip:
                    page.keyboard.press('Enter')
                    page.wait_for_timeout(900)
                else:
                    page.click('#lx-pg-skip')
                    page.wait_for_timeout(900)
                out['introSkippedByKeyboard'] = found_skip
            else:
                out['introSkipReachedByTab'] = None
                out['introSkippedByKeyboard'] = None
        except Exception as e:
            out['introError'] = str(e)[:300]
        # 身份层
        try:
            page.wait_for_selector('#first-run:not([hidden])', timeout=12000)
            out['identityTab'] = tab_audit(page)
            # 键盘操作身份层：focus 性别按钮 -> Enter；填名（Tab 到 input 输入）；Tab 到 go -> Enter
            page.locator('[data-fr-gender]').first.focus()
            page.keyboard.press('Enter')
            page.wait_for_timeout(250)
            out['genderSelectedByKeyboard'] = bool(page.evaluate(
                "() => { const b = document.querySelector('[data-fr-gender]'); return !!(b && b.classList.contains('on')); }"
            ))
            page.focus('#fr-name')
            page.keyboard.type('阿青')
            out['nameTypedByKeyboard'] = page.input_value('#fr-name') == '阿青'
            go_enabled = page.evaluate("() => { const g = document.getElementById('first-run-go'); return !!(g && !g.disabled); }")
            out['firstRunGoEnabled'] = go_enabled
            page.focus('#first-run-go')
            page.keyboard.press('Enter')
            page.wait_for_timeout(900)
            page.wait_for_selector('#panel-root .ev-panel', timeout=12000)
            out['firstCardVisible'] = True
            page.wait_for_timeout(500)
            page.screenshot(path=os.path.join(shots_dir, 'keyboard-firstcard.png'))
            out['firstCardTab'] = tab_audit(page)
            # 键盘选第一项
            page.locator('[data-ev]').first.focus()
            page.keyboard.press('Enter')
            page.wait_for_timeout(700)
            out['cardChoiceByKeyboard'] = bool(
                page.locator('#panel-root .lx-card-done').count() > 0 or page.locator('#ev-next').count() > 0
            )
            page.screenshot(path=os.path.join(shots_dir, 'keyboard-after-choice.png'))
        except Exception as e:
            out['flowError'] = str(e)[:500]
        out['logs'] = summarize_bag(bag, base)
    except Exception as e:
        out['error'] = str(e)[:500]
    finally:
        try:
            ctx.close()
        except Exception:
            pass
    return out


def run_webkit_probe():
    """尝试启动 WebKit（Safari 引擎近似），失败记录原因。"""
    try:
        with sync_playwright() as p:
            b = p.webkit.launch(headless=True)
            b.close()
        return {'status': 'AVAILABLE'}
    except Exception as e:
        return {'status': 'NOT_TESTED', 'reason': str(e)[:600]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dist', default=os.path.join(ROOT, 'dist'))
    ap.add_argument('--out', default=os.path.join(ROOT, 'docs/review/w7/G4'))
    ap.add_argument('--skip-firefox', action='store_true')
    args = ap.parse_args()
    dist = os.path.abspath(args.dist)
    out_dir = os.path.abspath(args.out)
    shots_dir = os.path.join(out_dir, 'screenshots')
    os.makedirs(shots_dir, exist_ok=True)
    if not os.path.exists(os.path.join(dist, 'index.html')):
        print(f'缺少 {dist}/index.html，请先构建 dist', file=sys.stderr)
        sys.exit(2)

    srv, base = start_server(dist)
    started = time.time()
    result = {
        'generatedAt': datetime.now(timezone.utc).isoformat(),
        'base': base,
        'dist': dist,
        'baseline': {},
        'environment': {},
        'browsers': {},
        'mobile390': None,
        'keyboard': None,
        'checks': [],
    }
    try:
        # 基线/环境信息
        for key, cmd in [
            ('head', ['git', 'rev-parse', 'HEAD']),
            ('branch', ['git', 'rev-parse', '--abbrev-ref', 'HEAD']),
            ('chromeVersion', [CHROME, '--version']),
            ('nodeVersion', ['node', '--version']),
            ('pythonVersion', ['python3', '--version']),
        ]:
            try:
                cp = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=15)
                result['baseline' if key in ('head', 'branch') else 'environment'][key] = (cp.stdout or cp.stderr).strip().splitlines()[0]
            except Exception as e:
                result['environment'][key] = f'ERR {e}'

        with sync_playwright() as p:
            # Chrome
            chrome = p.chromium.launch(
                executable_path=CHROME, headless=True,
                args=['--no-sandbox', '--disable-gpu', '--enable-unsafe-swiftshader', '--mute-audio'],
            )
            try:
                result['browsers']['chrome'] = {
                    'version': result['environment'].get('chromeVersion', ''),
                    'smoke': run_smoke('chrome', chrome, base, shots_dir),
                }
                result['mobile390'] = run_layout_390(chrome, base, shots_dir)
                result['keyboard'] = run_keyboard(chrome, base, shots_dir)
            finally:
                try:
                    chrome.close()
                except Exception:
                    pass

            # Firefox
            if not args.skip_firefox:
                try:
                    ff = p.firefox.launch(headless=True)
                    try:
                        result['browsers']['firefox'] = {
                            'version': ff.version,
                            'smoke': run_smoke('firefox', ff, base, shots_dir),
                        }
                    finally:
                        try:
                            ff.close()
                        except Exception:
                            pass
                except Exception as e:
                    result['browsers']['firefox'] = {
                        'status': 'NOT_TESTED', 'reason': str(e)[:500],
                    }

            # Edge / Safari 环境探测
            edge = shutil.which('microsoft-edge') or shutil.which('microsoft-edge-stable') or (
                '/opt/microsoft/msedge/msedge' if os.path.exists('/opt/microsoft/msedge/msedge') else None
            )
            result['browsers']['edge'] = {
                'status': 'NOT_TESTED',
                'reason': f'Linux 环境未安装 Microsoft Edge（探测路径：{edge or "无"}）',
            }
            result['browsers']['safari'] = {
                'status': 'NOT_TESTED',
                'reason': 'Safari 仅随 macOS/iOS 提供；本机 Linux 无 Safari，无法做真 Safari 冒烟',
            }

        result['browsers']['webkit'] = run_webkit_probe()

        # 汇总 checks
        checks = []

        def add(cid, name, ok, detail=''):
            checks.append({'id': cid, 'name': name, 'ok': bool(ok), 'detail': detail})

        cs = result['browsers'].get('chrome', {}).get('smoke', {})
        add('chrome-smoke', 'Chrome 冒烟：标题→新开一世→首卡→选项', cs.get('ok'), json.dumps({
            'steps': {k: cs.get('steps', {}).get(k) for k in ('titleLoaded', 'identityVisible', 'firstCardVisible', 'cardChoiceAccepted')},
            'pageErrors': (cs.get('logs') or {}).get('pageErrors'),
            'consoleErrors': (cs.get('logs') or {}).get('consoleErrors'),
            'httpErrors': (cs.get('logs') or {}).get('httpErrors'),
        }, ensure_ascii=False))
        fs = result['browsers'].get('firefox', {}).get('smoke', {})
        add('firefox-smoke', 'Firefox 冒烟：标题→新开一世→首卡→选项', fs.get('ok'), json.dumps({
            'steps': {k: fs.get('steps', {}).get(k) for k in ('titleLoaded', 'identityVisible', 'firstCardVisible', 'cardChoiceAccepted')},
            'pageErrors': (fs.get('logs') or {}).get('pageErrors'),
            'consoleErrors': (fs.get('logs') or {}).get('consoleErrors'),
            'httpErrors': (fs.get('logs') or {}).get('httpErrors'),
        }, ensure_ascii=False))
        add('edge-smoke', 'Edge 冒烟', False, result['browsers']['edge']['reason'])
        add('safari-smoke', 'Safari 冒烟', False, result['browsers']['safari']['reason'])

        m = result['mobile390']
        add('390-no-hscroll', '390×844 无横向滚动（全部页面）', len(m['summary']['horizontalScrollPages']) == 0,
            f"checked={m['summary']['pagesChecked']} overflow={m['summary']['horizontalScrollPages']} panels={m['summary']['panelOverflow']}")
        add('touch-44', '390×844 触控目标 ≥44px（全部页面）', len(m['summary']['pagesWithSmallTargets']) == 0,
            f"small={m['summary']['pagesWithSmallTargets']} panels={m['summary']['panelSmallTargets']}")

        kb = result['keyboard']
        title_tab = kb.get('titleTab', {})
        add('kbd-title-tab', '键盘：标题页 Tab 覆盖全部可见交互元素',
            title_tab.get('reachableCount') == title_tab.get('enabledFocusable') and title_tab.get('enabledFocusable', 0) > 0,
            f"reachable={title_tab.get('reachableCount')}/{title_tab.get('enabledFocusable')} missing={[x.get('id') or x.get('text') for x in title_tab.get('unreachable', []) if not x.get('disabled') and x.get('tabIndex', 0) >= 0]}")
        add('kbd-title-focus-visible', '键盘：标题页焦点样式可见',
            len(title_tab.get('focusStyleMissing', [])) == 0,
            f"missing={[(x.get('id') or x.get('text'), x.get('tag')) for x in title_tab.get('focusStyleMissing', [])]}")
        add('kbd-settings', '键盘：设置面板 Enter 打开 / Esc 关闭',
            bool(kb.get('settingsOpenedByKeyboard') and kb.get('settingsClosedByEsc')),
            f"open={kb.get('settingsOpenedByKeyboard')} close={kb.get('settingsClosedByEsc')}")
        add('kbd-scenes-enter', '键盘：标题页 Enter 进入新开一世', kb.get('enteredScenesByKeyboard'), str(kb.get('enteredScenesByKeyboard')))
        ident_tab = kb.get('identityTab', {})
        add('kbd-identity-tab', '键盘：身份层 Tab 覆盖',
            ident_tab.get('reachableCount', 0) > 0 and ident_tab.get('reachableCount') == ident_tab.get('enabledFocusable'),
            f"reachable={ident_tab.get('reachableCount')}/{ident_tab.get('enabledFocusable')} unreachable={[x.get('id') or x.get('text') for x in ident_tab.get('unreachable', []) if not x.get('disabled') and x.get('tabIndex', 0) >= 0]}")
        add('kbd-identity-focus-visible', '键盘：身份层焦点样式可见',
            len(ident_tab.get('focusStyleMissing', [])) == 0,
            f"missing={[(x.get('id') or x.get('text'), x.get('tag')) for x in ident_tab.get('focusStyleMissing', [])]}")
        add('kbd-identity-flow', '键盘：身份层可选性别/输入名字/启航',
            bool(kb.get('genderSelectedByKeyboard') and kb.get('nameTypedByKeyboard') and kb.get('firstRunGoEnabled')),
            f"gender={kb.get('genderSelectedByKeyboard')} name={kb.get('nameTypedByKeyboard')} go={kb.get('firstRunGoEnabled')}")
        card_tab = kb.get('firstCardTab', {})
        add('kbd-firstcard-tab', '键盘：首卡 Tab 覆盖',
            card_tab.get('reachableCount', 0) > 0 and card_tab.get('reachableCount') == card_tab.get('enabledFocusable'),
            f"reachable={card_tab.get('reachableCount')}/{card_tab.get('enabledFocusable')} unreachable={[x.get('id') or x.get('text') for x in card_tab.get('unreachable', []) if not x.get('disabled') and x.get('tabIndex', 0) >= 0]}")
        add('kbd-firstcard-focus-visible', '键盘：首卡焦点样式可见',
            len(card_tab.get('focusStyleMissing', [])) == 0,
            f"missing={[(x.get('id') or x.get('text'), x.get('tag')) for x in card_tab.get('focusStyleMissing', [])]}")
        add('kbd-firstcard-choice', '键盘：首卡选项 Enter 可选', kb.get('cardChoiceByKeyboard'), str(kb.get('cardChoiceByKeyboard')))

        result['checks'] = checks
    finally:
        try:
            srv.shutdown()
            srv.server_close()
        except Exception:
            pass

    result['elapsedSec'] = round(time.time() - started, 1)
    out_file = os.path.join(out_dir, 'g4-audit.json')
    with open(out_file, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print(f"W7-G4 audit written: {out_file}")
    print(f"baseline={result['baseline']} elapsed={result['elapsedSec']}s")
    for c in result['checks']:
        print(f"{'PASS' if c['ok'] else 'FAIL'} {c['id']} · {c['name']} · {c['detail']}")
    fails = [c for c in result['checks'] if not c['ok']]
    print(f"SUMMARY: {len(result['checks']) - len(fails)} PASS / {len(fails)} FAIL")
    sys.exit(0 if not fails else 1)


if __name__ == '__main__':
    main()
