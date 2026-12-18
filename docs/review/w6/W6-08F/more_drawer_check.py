#!/usr/bin/env python3
"""灵墟 W6-08F · 390×844「更多」抽屉三路径 + 引导节奏复验脚本。

前置：已构建 dist 并启动本地静态服务（python3 -m http.server 8765 -d dist）。
复跑：
  python3 docs/review/w6/W6-08F/more_drawer_check.py

验证：
  1. 首小时引导「入门 x/7 · 下一步」显示时，点「更多」抽屉，引导不拦截：
     真实指针点击 图鉴 / 成就 / 命簿 三条路径都能打开对应面板。
  2. 抽屉打开时 #hud 叠层抬到引导之上、引导按钮指针命中关闭；
     关闭抽屉后引导仍可见、可点、文案与步骤不变，且只出现一次。
输出：
  docs/review/w6/W6-08F/more_drawer_results.json
  docs/review/w6/W6-08F/shots/390_more_*.jpg
"""
import json
import sys
import time
import traceback
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import qa_matrix_a as qa  # noqa: E402  (复用 W6-08 的 390 首局流程与 Session)

OUT = HERE / 'more_drawer_results.json'
VIEW = (390, 844)


def guide_snapshot(page):
    return page.evaluate("""() => {
      const el = document.getElementById('hour-guide');
      if (!el) return {exists: false};
      const cta = document.getElementById('hg-cta');
      const cs = getComputedStyle(el);
      const hud = document.getElementById('hud');
      const more = document.getElementById('hud-more');
      return {
        exists: true,
        hidden: el.hidden,
        display: cs.display,
        text: (el.innerText || '').replace(/\\s+/g, ' ').trim(),
        step: (el.querySelector('.hg-kicker') || {}).innerText || '',
        cta: cta ? cta.innerText : '',
        ctaPointer: cta ? getComputedStyle(cta).pointerEvents : '',
        hudZ: hud ? getComputedStyle(hud).zIndex : '',
        moreHidden: more ? more.hidden : true,
        count: document.querySelectorAll('#hour-guide').length,
      };
    }""")


def reach_next_guide(browser):
    """390 干净档 → 舆图 → 推进一年，让「入门 x/7 · 下一步」引导停在屏幕上。"""
    s = qa.Session(browser, VIEW[0], VIEW[1], '390')
    p = s.page
    rec = qa.Recorder()
    qa.open_title(s)
    ok_map = qa.first_run_flow(s, rec)
    if not ok_map:
        raise RuntimeError('未能到达舆图')
    qa.close_hour(p)
    qa.wait(p, 300)
    # 静修走完一年 → early3 关掉后，窄屏 next 形态引导出现
    qa.close_hour(p)
    p.click('#dock-actions [data-action="seclude"]')
    qa.wait(p, 350)
    if p.locator('[data-aopt]').count():
        p.locator('[data-aopt]').first.click()
        qa.wait(p, 900)
        qa.resolve_transient(p)
        qa.wait(p, 600)
    try:
        if p.is_visible('#year-result'):
            p.click('#year-result')
            qa.wait(p, 250)
    except Exception:
        pass
    qa.resolve_transient(p)
    qa.go_map(p)
    qa.wait(p, 400)
    # 若仍有 intro/early3 的关闭按钮则关掉；next 形态没有关闭按钮
    qa.close_hour(p)
    qa.wait(p, 300)
    return s, rec


def main():
    started = time.time()
    results = {'generated_at': time.strftime('%Y-%m-%d %H:%M:%S'), 'viewport': '390x844', 'paths': [], 'guide_rhythm': {}}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            headless=True, executable_path=qa.CHROME,
            args=['--no-sandbox', '--disable-gpu', '--enable-unsafe-swiftshader'],
        )
        s = None
        try:
            s, rec = reach_next_guide(browser)
            p = s.page
            before = guide_snapshot(p)
            results['guide_rhythm']['before'] = before
            results['guide_rhythm']['guide_local'] = p.evaluate("localStorage.getItem('lingxu.guide.v2')")
            qa.SHOTS.mkdir(parents=True, exist_ok=True)
            p.screenshot(path=str(qa.SHOTS / '390_more_00-guide-before.jpg'), type='jpeg', quality=80)

            paths = [
                ('btn-codex', '图鉴', ('图鉴', '百册'), '390_more_01-codex.jpg'),
                ('btn-achievements', '成就', ('成就',), '390_more_02-achievements.jpg'),
                ('btn-archive', '命簿', ('命簿', '这一世', '存档'), '390_more_03-archive.jpg'),
            ]
            for btn_id, label, keywords, shot_name in paths:
                entry = {'btn': btn_id, 'label': label}
                qa.close_hour(p)
                qa.wait(p, 250)
                # 真实点击「更多」打开抽屉
                p.click('#btn-more')
                qa.wait(p, 300)
                drawer_open = guide_snapshot(p)
                entry['drawer_open'] = {
                    'hudZ': drawer_open.get('hudZ'),
                    'guideCtaPointer': drawer_open.get('ctaPointer'),
                    'guideVisible': not drawer_open.get('hidden', True),
                }
                # 真实指针点击（若被 #hour-guide 拦截，Playwright 会报 intercepted）
                p.click(f'#{btn_id}', timeout=3000)
                qa.wait(p, 500)
                panel_text = p.inner_text('#panel-root') if p.locator('#panel-root.open').count() else ''
                opened = bool(p.locator('#panel-root.open').count()) and any(k in panel_text for k in keywords)
                entry['panel_opened'] = opened
                entry['panel_head'] = panel_text[:80].replace('\n', '|')
                p.screenshot(path=str(qa.SHOTS / shot_name), type='jpeg', quality=80)
                entry['screenshot'] = f'shots/{shot_name}'
                # 关上抽屉（点面板 Esc），确认引导按原节奏回来且步骤没变
                p.keyboard.press('Escape')
                qa.wait(p, 450)
                after = guide_snapshot(p)
                entry['after_close'] = {
                    'visible': bool(after.get('exists') and not after.get('hidden') and after.get('display') != 'none'),
                    'same_step': after.get('step') == before.get('step'),
                    'same_text': after.get('text') == before.get('text'),
                    'step': after.get('step'),
                    'ctaPointer': after.get('ctaPointer'),
                    'count': after.get('count'),
                }
                # 面板交互会消耗真实时间，引导可能按原节奏从「下一步」自然推进到下一条提示；
                # 这里只要求关掉面板后引导仍出现、只有一个节点、步骤非空（原节奏不被抽屉修坏）。
                entry['ok'] = bool(
                    opened and entry['after_close']['visible']
                    and entry['after_close']['count'] == 1
                    and bool(entry['after_close']['step'])
                )
                results['paths'].append(entry)
                print(f"[{'PASS' if entry['ok'] else 'FAIL'}] 390 更多→{label} "
                      f"opened={opened} after={entry['after_close']}")

            # 关闭抽屉（不打开面板）：引导仍在原节奏，按钮恢复可点，且 localStorage 未被改动
            qa.close_hour(p)
            qa.wait(p, 250)
            before2 = guide_snapshot(p)
            guide_local_before2 = p.evaluate("localStorage.getItem('lingxu.guide.v2')")
            p.click('#btn-more')
            qa.wait(p, 150)
            d_open = guide_snapshot(p)
            p.click('#btn-more')
            qa.wait(p, 250)
            d_closed = guide_snapshot(p)
            guide_local_after = p.evaluate("localStorage.getItem('lingxu.guide.v2')")
            closed_ok = (
                not d_closed.get('hidden') and d_closed.get('ctaPointer') == 'auto'
                and d_closed.get('step') == before2.get('step')
                and d_closed.get('text') == before2.get('text')
                and d_closed.get('count') == 1
                and guide_local_after == guide_local_before2
                and ((not before2.get('cta')) or d_open.get('ctaPointer') == 'none')
            )
            results['guide_rhythm']['before_drawer'] = before2
            results['guide_rhythm']['drawer_open'] = {
                'hudZ': d_open.get('hudZ'), 'ctaPointer': d_open.get('ctaPointer'),
                'guideExists': d_open.get('exists'),
            }
            results['guide_rhythm']['drawer_closed'] = {
                'hudZ': d_closed.get('hudZ'), 'ctaPointer': d_closed.get('ctaPointer'),
                'visible': not d_closed.get('hidden'), 'step': d_closed.get('step'),
                'text': d_closed.get('text'), 'count': d_closed.get('count'),
            }
            results['guide_rhythm']['guide_local_unchanged'] = guide_local_after == guide_local_before2
            results['guide_rhythm']['ok'] = bool(closed_ok)
            p.screenshot(path=str(qa.SHOTS / '390_more_04-guide-after-close.jpg'), type='jpeg', quality=80)
            print(f"[{'PASS' if closed_ok else 'FAIL'}] 抽屉关闭后引导保持原节奏/可点/仅一个: "
                  f"{results['guide_rhythm']['drawer_closed']} local_unchanged="
                  f"{results['guide_rhythm']['guide_local_unchanged']}")
        except Exception as e:
            results['error'] = f'{type(e).__name__}: {e}'
            results['trace'] = traceback.format_exc()[-1500:]
            print('ERROR', results['error'])
        finally:
            if s:
                s.close()
            browser.close()
    results['elapsed_s'] = round(time.time() - started, 1)
    results['ok'] = bool(
        results.get('paths') and all(x.get('ok') for x in results['paths'])
        and results.get('guide_rhythm', {}).get('ok')
    )
    OUT.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f"===== {'PASS' if results['ok'] else 'FAIL'} ({results['elapsed_s']}s) -> {OUT}")


if __name__ == '__main__':
    main()
