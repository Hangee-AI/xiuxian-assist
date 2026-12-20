#!/usr/bin/env python3
"""R-23 验收 · H2 标题方案 A（默认，无 ?title=）三档截图与不裁切检查。
用法: python3 docs/review/r23/accept/tools/capture_h2.py [--base http://127.0.0.1:8791]
输出: docs/review/r23/accept/h2/H2-default-A-{1920x1080,1366x768,390x844}.png + h2-check.json
"""
import argparse, json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'docs/review/r23/accept/h2'
CHROME = '/opt/google/chrome/chrome'
VIEWPORTS = [(1920, 1080, False), (1366, 768, False), (390, 844, True)]

INIT = r"""
try {
  localStorage.setItem('lingxu.legal.health.v1', '1');
  localStorage.setItem('lingxu.hint.yujian.v1', '1');
} catch (e) {}
"""

CHECK = r"""() => {
  const q = (s) => document.querySelector(s);
  const rect = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1),
             top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), left: +r.left.toFixed(1), right: +r.right.toFixed(1),
             inView: r.top >= -0.5 && r.left >= -0.5 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5 };
  };
  const title = q('.intro-title');
  const cs = title ? getComputedStyle(title) : null;
  const shell = q('.title-shell');
  const foot = q('.title-foot');
  const menu = q('.title-menu');
  const save = q('.title-save');
  const legal = q('.title-legal');
  const menuBtns = [...document.querySelectorAll('.title-menu .title-item')].map((b) => b.innerText.replace(/\s+/g, ' ').trim());
  const secBtns = [...document.querySelectorAll('.title-secondary button')].map((b) => b.innerText.trim());
  const loaded = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/^"|"$/g, ''));
  const over = (el) => el ? {
    scrollW: el.scrollWidth, clientW: el.clientWidth, scrollH: el.scrollHeight, clientH: el.clientHeight,
    horizontalOverflow: el.scrollWidth > el.clientWidth + 1, overflowX: getComputedStyle(el).overflowX, overflowY: getComputedStyle(el).overflowY,
  } : null;
  // 真正裁切 = 元素（或其可见子节点）超出视口，或 overflow 隐藏且内容溢出
  const clipped = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const hiddenOverflow = (cs.overflowX === 'hidden' || cs.overflowY === 'hidden')
      && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
    const outOfView = r.top < -0.5 || r.left < -0.5 || r.bottom > innerHeight + 0.5 || r.right > innerWidth + 0.5;
    return hiddenOverflow || outOfView;
  };
  const childOutOfView = (el) => el ? [...el.querySelectorAll('*')].filter((c) => {
    const r = c.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && (r.top < -0.5 || r.left < -0.5 || r.bottom > innerHeight + 0.5 || r.right > innerWidth + 0.5);
  }).map((c) => (c.id ? '#' + c.id : c.className || c.tagName)).slice(0, 6) : [];
  return {
    url: location.href,
    search: location.search,
    dataTitle: document.documentElement.dataset.title || '',
    titleText: title ? title.innerText.trim() : '',
    fontFamily: cs ? cs.fontFamily : '',
    fontSize: cs ? cs.fontSize : '',
    color: cs ? cs.color : '',
    loadedFonts: [...new Set(loaded)],
    titleFontLoaded: [...document.fonts].some((f) => f.family.replace(/^"|"$/g, '') === 'Lingxu Title A' && f.status === 'loaded'),
    overflowX: document.documentElement.scrollWidth > innerWidth + 1,
    scrollW: document.documentElement.scrollWidth,
    innerW: innerWidth,
    innerH: innerHeight,
    shell: rect(shell),
    titleBox: rect(title),
    menu: rect(menu),
    saveBar: rect(save),
    saveText: q('#title-save-text') ? q('#title-save-text').innerText.trim() : '',
    foot: rect(foot),
    legal: rect(legal),
    menuBtns,
    secBtns,
    clipped: { shell: clipped(shell), menu: clipped(menu), save: clipped(save), foot: clipped(foot), title: clipped(title) },
    childOutOfView: {
      shell: childOutOfView(shell), menu: childOutOfView(menu), save: childOutOfView(save),
      foot: childOutOfView(foot), legal: childOutOfView(legal),
    },
    overflow: { shell: over(shell), menu: over(menu), save: over(save), foot: over(foot) },
  };
}"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:8791')
    args = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True,
                                    args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for w, h, mobile in VIEWPORTS:
            tag = f'{w}x{h}'
            ctx_args = dict(viewport={'width': w, 'height': h}, device_scale_factor=1)
            if mobile:
                ctx_args.update(is_mobile=True, has_touch=True)
            ctx = browser.new_context(**ctx_args)
            ctx.add_init_script(INIT)
            page = ctx.new_page()
            page_errors, console_errors, request_failed = [], [], []
            page.on('pageerror', lambda e: page_errors.append(str(e)))
            page.on('console', lambda m: console_errors.append(m.text) if m.type == 'error' else None)
            page.on('requestfailed', lambda r: request_failed.append(r.url))
            page.goto(args.base + '/', wait_until='load')
            page.wait_for_selector('.intro-title', timeout=15000)
            page.evaluate('document.fonts.ready')
            page.wait_for_timeout(1200)
            info = page.evaluate(CHECK)
            shot = OUT / f'H2-default-A-{tag}.png'
            page.screenshot(path=str(shot))
            info.update({'viewport': tag, 'screenshot': str(shot.relative_to(ROOT)),
                         'pageErrors': page_errors, 'consoleErrors': console_errors,
                         'requestFailed': request_failed})
            results.append(info)
            print(json.dumps({k: info[k] for k in ('viewport', 'dataTitle', 'titleFontLoaded', 'fontSize',
                                                   'overflowX', 'shell', 'saveBar', 'foot', 'clipped',
                                                   'pageErrors', 'consoleErrors')}, ensure_ascii=False))
            ctx.close()
        browser.close()
    (OUT / 'h2-check.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')


if __name__ == '__main__':
    main()
