#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
A-18R 触控与视口复查（I-01 之后）
只读测量脚本：不修改仓库源码，只通过本地构建产物（build_sites.mjs 生成）打开页面。
用法：
  python3 deliver/A-18R/scripts/audit_a18r.py \
    --after http://127.0.0.1:8812 --before http://127.0.0.1:8813 \
    --out deliver/A-18R
输出：
  results/touch-390-after.json / touch-390-before.json
  results/matrix-after.json / matrix-before.json
  results/readability-after.json / readability-before.json
  results/hotspots-after.json / hotspots-before.json
  results/summary.json
  shots/*.png
"""
import argparse, json, os, sys, time, math
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import io
import numpy as np

CHROME = os.environ.get('LX_CHROME', '/opt/google/chrome/chrome')
WIDTHS = [375, 390, 414, 768, 820, 1100, 1440]
def height_for(w): return 900 if w >= 750 else 844
VIEW_390 = {'width': 390, 'height': 844}
VIEW_1440 = {'width': 1440, 'height': 900}

CLEAN_JS = """() => {
  document.body.classList.remove('opening','first-run');
  for (const id of ['opening','fate-pick','first-run','first-run-next']) {
    const e = document.getElementById(id); if (e) { e.hidden = true; e.style.display = 'none'; }
  }
  const mc = document.getElementById('mind-call'); if (mc) mc.classList.remove('show');
}"""
FREEZE_JS = """() => {
  try { document.getAnimations().forEach(a => { try { a.finish(); } catch(e) {} }); } catch(e) {}
}"""

TOUCH_JS = r"""
(opts) => {
  const scopeSel = opts.scope || null;
  const scope = scopeSel ? document.querySelector(scopeSel) : document;
  if (!scope) return {scope: scopeSel, missing: true, items: []};
  const INTER = 'a[href], button, input:not([type="hidden"]), select, textarea, label, summary, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"], [role="menuitem"], [onclick], [tabindex]:not([tabindex="-1"])';
  const SEL = INTER + ', [role="option"], [role="combobox"]';
  const owners = [];
  const seen = new Set();
  const addOwner = (el) => {
    if (!el || el === document.documentElement || el === document.body) return;
    if (seen.has(el)) return;
    seen.add(el);
    owners.push(el);
  };
  // 1) semantic / ARIA / tabindex / onclick
  for (const el of scope.querySelectorAll(SEL)) {
    const interactiveAnc = el.closest(SEL);
    addOwner(interactiveAnc || el);
  }
  // 2) cursor:pointer 的非语义可点块（只取最外层，避免子 span 重复；子元素由 closest 归并）
  for (const el of scope.querySelectorAll('*')) {
    if (el === scope) continue;
    let cs; try { cs = getComputedStyle(el); } catch(e) { continue; }
    if (cs.cursor !== 'pointer') continue;
    const par = el.parentElement;
    if (par && par !== document.body && par !== document.documentElement) {
      let pcs; try { pcs = getComputedStyle(par); } catch(e) { pcs = null; }
      if (pcs && pcs.cursor === 'pointer') continue;
    }
    addOwner(el);
  }
  const visibleRendered = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    let n = el;
    while (n && n.nodeType === 1) {
      const s = getComputedStyle(n);
      if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') return false;
      if (parseFloat(s.opacity) <= 0.005) return false;
      if (n.hasAttribute && n.hasAttribute('hidden')) return false;
      n = n.parentElement;
    }
    return true;
  };
  const desc = (el) => {
    if (!el) return 'null';
    const id = el.id ? '#' + el.id : '';
    const cls = (typeof el.className === 'string' && el.className.trim()) ? '.' + el.className.trim().split(/\s+/).slice(0,3).join('.') : '';
    return (el.tagName || '?').toLowerCase() + id + cls;
  };
  const labelOf = (el) => {
    const t = (el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title'))) || '';
    const txt = (el.innerText || el.value || '').replace(/\s+/g, ' ').trim();
    return (txt || t || '').slice(0, 48);
  };
  const selectorOf = (el) => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const cls = (typeof el.className === 'string' && el.className.trim()) ? '.' + el.className.trim().split(/\s+/).slice(0,3).join('.') : '';
    return s + cls;
  };
  const belongs = (top, el) => {
    if (!top) return false;
    if (top === el || el.contains(top)) return true;
    try { const c = top.closest && top.closest(SEL); if (c === el) return true; } catch(e) {}
    try { const c = top.closest && top.closest('a,button,input,select,textarea,label,summary'); if (c === el) return true; } catch(e) {}
    return false;
  };
  const vw = window.innerWidth, vh = window.innerHeight;
  const scrollAncestors = (el) => {
    const arr = [];
    let n = el.parentElement;
    while (n && n !== document.documentElement) {
      const s = getComputedStyle(n);
      const oy = s.overflowY, ox = s.overflowX;
      const scrollY = (oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1;
      const scrollX = (ox === 'auto' || ox === 'scroll') && n.scrollWidth > n.clientWidth + 1;
      const clipY = scrollY || oy === 'hidden' || oy === 'clip';
      const clipX = scrollX || ox === 'hidden' || ox === 'clip';
      if (scrollY || scrollX || clipY || clipX) arr.push({n, scrollY, scrollX, clipY, clipX});
      n = n.parentElement;
    }
    return arr;
  };
  const getVisibleRect = (el, anc) => {
    const r = el.getBoundingClientRect();
    let l = Math.max(r.left, 0), t = Math.max(r.top, 0), rr = Math.min(r.right, vw), b = Math.min(r.bottom, vh);
    for (const a of anc) {
      const ar = a.n.getBoundingClientRect();
      if (a.clipY) { t = Math.max(t, ar.top); b = Math.min(b, ar.bottom); }
      if (a.clipX) { l = Math.max(l, ar.left); rr = Math.min(rr, ar.right); }
    }
    return {r, l, t, rr, b, w: Math.max(0, rr - l), h: Math.max(0, b - t)};
  };
  const items = [];
  const scrollContainers = new Set();
  for (const el of owners) {
    if (!visibleRendered(el)) continue;
    const det = el.closest('details');
    if (det && !det.open && !el.closest('summary')) {
      const rr = el.getBoundingClientRect();
      const baseC = {
        tag: el.tagName, id: el.id || '', cls: (typeof el.className === 'string' ? el.className.trim() : ''),
        selector: selectorOf(el), text: labelOf(el), disabled: !!el.disabled, requiredScroll: false,
        rect: {x:+rr.left.toFixed(1), y:+rr.top.toFixed(1), w:+rr.width.toFixed(1), h:+rr.height.toFixed(1), right:+rr.right.toFixed(1), bottom:+rr.bottom.toFixed(1)},
        visibleRect: {w:0, h:0}, inViewport: false
      };
      items.push({...baseC, collapsed: true, occluded: true, hitOk: false, hit44: false, hitW: 0, hitH: 0, blockedBy: 'details[closed]'});
      continue;
    }
    let anc = scrollAncestors(el);
    let vis = getVisibleRect(el, anc);
    // 被滚动容器裁掉/不在视口内：直接调整最近滚动容器 scrollTop（比 scrollIntoView 可靠）
    let neededScroll = false;
    const needScroll = anc.some(a => {
      const ar = a.n.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return (a.scrollY && (r.top < ar.top - 0.5 || r.bottom > ar.bottom + 0.5)) || (a.scrollX && (r.left < ar.left - 0.5 || r.right > ar.right + 0.5));
    }) || vis.w <= 0.5 || vis.h <= 0.5;
    if (needScroll) {
      for (const a of anc) {
        if (!a.scrollY && !a.scrollX) continue;
        scrollContainers.add(a.n);
        const ar = a.n.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        if (a.scrollY && r.height <= ar.height - 4) {
          const delta = (r.top + r.height/2) - (ar.top + ar.height/2);
          a.n.scrollTop = Math.max(0, Math.min(a.n.scrollHeight - a.n.clientHeight, a.n.scrollTop + delta));
        }
        if (a.scrollX && r.width <= ar.width - 4) {
          const delta = (r.left + r.width/2) - (ar.left + ar.width/2);
          a.n.scrollLeft = Math.max(0, Math.min(a.n.scrollWidth - a.n.clientWidth, a.n.scrollLeft + delta));
        }
        neededScroll = true;
      }
      anc = scrollAncestors(el);
      vis = getVisibleRect(el, anc);
    }
    const r = vis.r;
    const base = {
      tag: el.tagName,
      id: el.id || '',
      cls: (typeof el.className === 'string' ? el.className.trim() : ''),
      selector: selectorOf(el),
      text: labelOf(el),
      disabled: !!el.disabled,
      requiredScroll: neededScroll,
      rect: {x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1)},
      visibleRect: {w: +vis.w.toFixed(1), h: +vis.h.toFixed(1)},
      inViewport: vis.w > 0.5 && vis.h > 0.5,
    };
    if (vis.w <= 0.5 || vis.h <= 0.5) {
      items.push({...base, occluded: true, hitOk: false, hit44: false, hitW: 0, hitH: 0, blockedBy: 'offscreen-or-clipped'});
      continue;
    }
    const cx = vis.l + vis.w / 2, cy = vis.t + vis.h / 2;
    const centerTop = document.elementFromPoint(cx, cy);
    const centerOk = belongs(centerTop, el);
    const probe = (x, y) => {
      if (x < 0 || y < 0 || x >= vw || y >= vh) return {ok: false, top: null, out: true};
      const top = document.elementFromPoint(x, y);
      return {ok: belongs(top, el), top, out: false};
    };
    let blockedBy = null;
    if (!centerOk) blockedBy = desc(centerTop);
    const occluded = !centerOk;
    // 有效命中区：以可见中心向四方向二分，得到命中宽度/高度（+0.5 补偿半开边界）
    let hitW = 0, hitH = 0;
    if (!occluded) {
      const dirMax = (dx, dy) => {
        const baseHalf = dx !== 0 ? Math.max(vis.w, r.width) / 2 : Math.max(vis.h, r.height) / 2;
        const need = baseHalf + 80;
        const lim = Math.min(1000, dx > 0 ? vw - cx : dx < 0 ? cx : dy > 0 ? vh - cy : cy, need);
        if (lim <= 0) return 0;
        let lo = 0, h = lim;
        for (let i = 0; i < 15; i++) {
          const mid = (lo + h) / 2;
          if (mid - lo < 0.08) break;
          const p = probe(cx + dx * mid, cy + dy * mid);
          if (p.ok) lo = mid; else h = mid;
        }
        return lo;
      };
      const L = dirMax(-1, 0), R = dirMax(1, 0), U = dirMax(0, -1), D = dirMax(0, 1);
      hitW = +(L + R + 0.5).toFixed(1);
      hitH = +(U + D + 0.5).toFixed(1);
    }
    const hit44 = !occluded && hitW >= 44.0 && hitH >= 44.0;
    items.push({...base, occluded, hitOk: !occluded, hit44, hitW, hitH, blockedBy});
  }
  for (const sc of scrollContainers) { try { sc.scrollTop = 0; sc.scrollLeft = 0; } catch(e) {} }
  const collapsedItems = items.filter(i => i.collapsed);
  const occludedItems = items.filter(i => i.occluded && !i.collapsed);
  const visibleItems = items.filter(i => !i.occluded);
  return {
    scope: scopeSel,
    totalRendered: items.length,
    total: visibleItems.length,
    collapsedCount: collapsedItems.length,
    occludedCount: occludedItems.length,
    occluded: occludedItems.map(i => ({selector:i.selector, text:i.text, rect:i.rect, blockedBy:i.blockedBy})),
    collapsedSample: collapsedItems.slice(0, 8).map(i => ({selector:i.selector, text:i.text, rect:i.rect})),
    smallCount: visibleItems.filter(i => !i.hit44).length,
    items
  };
}
"""

def launch(p):
    return p.chromium.launch(executable_path=CHROME, args=['--no-sandbox','--disable-dev-shm-usage'])

def new_page(browser, vp, init_js=None):
    ctx = browser.new_context(viewport={'width': vp['width'], 'height': vp['height']}, is_mobile=vp['width'] < 750, has_touch=vp['width'] < 750, device_scale_factor=1)
    if init_js:
        ctx.add_init_script(init_js)
    pg = ctx.new_page()
    return ctx, pg

def goto_map(pg, base, wait=1200):
    pg.goto(base + '/scenes.html?scene=map&nointro=1', wait_until='load', timeout=30000)
    pg.wait_for_timeout(wait)
    pg.evaluate(CLEAN_JS)
    pg.wait_for_timeout(300)
    pg.evaluate(FREEZE_JS)

def goto_title(pg, base, wait=1200):
    pg.goto(base + '/index.html', wait_until='load', timeout=30000)
    pg.wait_for_timeout(wait)
    pg.evaluate(FREEZE_JS)

def measure_touch_state(browser, base, state):
    """state: dict(name, page, setup(page), scope)"""
    ctx, pg = new_page(browser, VIEW_390)
    try:
        if state['page'] == 'title':
            goto_title(pg, base)
        elif state['page'] == 'map':
            goto_map(pg, base)
        elif state['page'] == 'event':
            goto_map(pg, base)
        else:
            goto_map(pg, base)
        if state.get('setup'):
            state['setup'](pg)
            pg.wait_for_timeout(state.get('wait', 350))
            pg.evaluate(FREEZE_JS)
        res = pg.evaluate(TOUCH_JS, {'scope': state.get('scope')})
        res['state'] = state['name']
        res['note'] = state.get('note', '')
        return res
    finally:
        ctx.close()

# ---------------- 状态定义（主线 index + scenes 全状态） ----------------
def click_selector(sel):
    def f(pg):
        pg.evaluate("(s)=>{const e=document.querySelector(s);if(e)e.click();}", sel)
    return f

def title_panel_open(btn_id):
    def f(pg):
        pg.evaluate("(id)=>{const e=document.getElementById(id);if(e)e.click();}", btn_id)
    return f

def open_panel(pid, arg=None):
    def f(pg):
        pg.evaluate("(a)=>{const s=window.__scene; if(!s) return; if(a.arg===null||a.arg===undefined) s.open(a.pid); else s.open(a.pid,a.arg);}", {'pid': pid, 'arg': arg})
    return f

def show_event(evid=None):
    def f(pg):
        pg.evaluate("""(id)=>{
          const evs = window.__scene.events();
          let card = id ? evs.find(e=>e.id===id) : null;
          if(!card) card = evs.find(e=>(e.opts||[]).length===3) || evs[0];
          window.__scene.card(card);
        }""", evid)
    return f

def event_result(pg):
    pg.evaluate("()=>{const b=document.querySelector('.lx-opt'); if(b) b.click();}")
    pg.wait_for_timeout(700)

def title_confirm_show(pg):
    pg.evaluate("()=>{const e=document.getElementById('title-confirm'); if(e) e.hidden=false;}")
    pg.wait_for_timeout(200)

def title_legal_show(pg):
    pg.evaluate("()=>{const b=[...document.querySelectorAll('#title-legal-age, .title-legal button')].find(x=>/用户协议/.test(x.innerText||'')); if(b) b.click(); else { const a=document.querySelector('[data-legal-open]'); if(a) a.click(); } }")
    pg.wait_for_timeout(300)

def title_close(pg):
    pg.keyboard.press('Escape'); pg.wait_for_timeout(250)

def get_title_states():
    states = [
        {'name':'title','page':'title','scope':None,'note':'标题默认（含云游提示条与健康忠告横幅）'},
    ]
    for name, bid in [('title-panel-ledger','menu-ledger'),('title-panel-saves','menu-saves'),('title-panel-settings','menu-settings'),('title-panel-about','menu-about'),('title-panel-credits','menu-credits')]:
        states.append({'name':name,'page':'title','scope':'#panel-root','setup':title_panel_open(bid),'note':'标题面板：'+bid})
    states.append({'name':'title-legal-panel','page':'title','scope':'#panel-root','setup':title_legal_show,'note':'合规与授权面板（用户协议）'})
    states.append({'name':'title-confirm','page':'title','scope':'#title-confirm','setup':title_confirm_show,'note':'另起一世确认框（DOM 显示后量测）'})
    return states

def get_scene_states():
    states = [
        {'name':'map','page':'map','scope':None,'note':'舆图默认（HUD/人物卡/木牌/底栏/人物把手）'},
        {'name':'map-hud-more','page':'map','scope':None,'setup':click_selector('#btn-more'),'note':'舆图 · 更多抽屉展开'},
        {'name':'map-people-open','page':'map','scope':None,'setup':click_selector('#people-toggle'),'note':'舆图 · 人物栏展开'},
        {'name':'event-long','page':'event','scope':'#panel-root','setup':show_event('lg_med_open'),'wait':800,'note':'事件卡 · lg_med_open（长正文+代价）'},
        {'name':'event-standard','page':'event','scope':'#panel-root','setup':show_event(None),'wait':800,'note':'事件卡 · 默认三选一'},
        {'name':'event-result','page':'event','scope':'#panel-root','setup':lambda pg:(show_event('lg_med_open')(pg), pg.wait_for_timeout(800), event_result(pg)),'wait':200,'note':'事件卡 · 选后结果页'},
    ]
    panel_specs = [
        ('bio','self','人物'),('bio','bag','储物袋'),('mind',None,'心事'),('ledger',None,'因果'),
        ('guide',None,'入门'),('codex',None,'图鉴'),('achievements',None,'成就'),('archive',None,'命簿'),
        ('breakthrough',None,'破境'),('world',None,'天时'),('folk',None,'世人'),('sect',None,'宗门'),
        ('mount',None,'坐骑'),('alchemy',None,'炼丹房'),('fu',None,'制符台'),('zhen',None,'阵眼'),
        ('dsl',None,'宗门大比'),('library',None,'藏经阁'),('gate',None,'测灵根'),('shop',None,'百宝阁'),
        ('jiazi',None,'甲子潮汐'),('tribulation',None,'渡劫'),('realm',None,'秘境'),('seclude',None,'闭关'),
        ('craft',None,'制符/炼丹'),('fate',None,'命格'),('saves',None,'存档'),('diag',None,'诊断'),
    ]
    for pid, arg, label in panel_specs:
        nm = 'panel-' + pid + (('-'+arg) if arg else '')
        states.append({'name':nm,'page':'event','scope':'#panel-root','setup':open_panel(pid,arg),'wait':320,'note':'面板：'+label+'（'+pid+'）'})
        if pid == 'codex':
            def codex_all(pg):
                open_panel('codex')(pg); pg.wait_for_timeout(300)
                pg.evaluate("()=>document.querySelectorAll('#panel-root details').forEach(d=>d.open=true)")
            states.append({'name':'panel-codex-all-open','page':'event','scope':'#panel-root','setup':codex_all,'wait':350,'note':'图鉴：全部分类展开后（331 条 cx-item 全部可测）'})
    return states

def measure_touch(browser, base, label):
    states = get_title_states() + get_scene_states()
    # 辅助页（发布主入口之外的已发布页）
    aux = [
        ('aux-panorama', '/panorama.html', None, 1500),
        ('aux-shijing', '/shijing.html', None, 1800),
        ('aux-yujian', '/yujian.html', None, 1500),
        ('aux-petal2d', '/petal2d.html', None, 1200),
    ]
    out_states = []
    for st in states:
        try:
            r = measure_touch_state(browser, base, st)
            out_states.append(r)
            print(f"[touch:{label}] {st['name']}: total={r.get('total')} small={r.get('smallCount')}", flush=True)
        except Exception as e:
            out_states.append({'state':st['name'], 'error':str(e)[:300], 'note':st.get('note','')})
            print(f"[touch:{label}] {st['name']}: ERROR {str(e)[:160]}", flush=True)
    for name, path, setup, wait in aux:
        ctx, pg = new_page(browser, VIEW_390)
        try:
            pg.goto(base + path, wait_until='load', timeout=30000)
            pg.wait_for_timeout(wait)
            if setup: setup(pg)
            pg.evaluate(FREEZE_JS)
            r = pg.evaluate(TOUCH_JS, {'scope': None})
            r['state'] = name; r['note'] = '附属页：' + path
            out_states.append(r)
            print(f"[touch:{label}] {name}: total={r.get('total')} small={r.get('smallCount')}", flush=True)
        except Exception as e:
            out_states.append({'state':name, 'error':str(e)[:300], 'note':'附属页：'+path})
            print(f"[touch:{label}] {name}: ERROR {str(e)[:160]}", flush=True)
        finally:
            ctx.close()
    # 汇总
    summary_states = []
    all_small = []
    for r in out_states:
        if 'error' in r:
            summary_states.append({'state':r['state'], 'error':r['error'], 'total':0, 'smallCount':0, 'note':r.get('note','')})
            continue
        small = [i for i in (r.get('items') or []) if (not i.get('occluded')) and (not i.get('collapsed')) and (not i.get('hit44'))]
        summary_states.append({'state':r['state'], 'total':r.get('total',0), 'rendered':r.get('totalRendered',0), 'collapsed':r.get('collapsedCount',0), 'occluded':r.get('occludedCount',0), 'smallCount':len(small), 'note':r.get('note','')})
        for i in small:
            i['state'] = r['state']
            all_small.append(i)
    return {
        'label': label,
        'viewport': VIEW_390,
        'states': out_states,
        'summary': {
            'stateCount': len(out_states),
            'statesWithError': [r for r in summary_states if r.get('error')],
            'stateTotals': summary_states,
            'totalVisibleInteractiveInstances': sum(s.get('total',0) for s in summary_states),
            'totalSmallInstances': sum(s.get('smallCount',0) for s in summary_states),
        },
        'smallAll': all_small,
    }

# ---------------- 视口矩阵 / 溢出 / 重叠 ----------------
MATRIX_JS = r"""
() => {
  const R = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (r.width <= 0 || r.height <= 0 || cs.display === 'none' || cs.visibility === 'hidden') return null;
    return {l:+r.left.toFixed(1), t:+r.top.toFixed(1), r:+r.right.toFixed(1), b:+r.bottom.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)};
  };
  const ov = (a,b) => {
    if (!a || !b) return null;
    const l = Math.max(a.l,b.l), t = Math.max(a.t,b.t), r = Math.min(a.r,b.r), btm = Math.min(a.b,b.b);
    if (r - l > 0.5 && btm - t > 0.5) return {w:+(r-l).toFixed(1), h:+(btm-t).toFixed(1), area:+((r-l)*(btm-t)).toFixed(1), l:+l.toFixed(1), t:+t.toFixed(1), r:+r.toFixed(1), b:+btm.toFixed(1)};
    return null;
  };
  const vw = innerWidth, vh = innerHeight;
  const docSw = document.documentElement.scrollWidth;
  const bodySw = document.body ? document.body.scrollWidth : 0;
  // 找出右/左超出视口的可见元素（含被 overflow:hidden 裁掉的）
  const clipped = [];
  const railClosed = document.body.classList.contains('rail-closed') || (document.getElementById('people-toggle')?.getAttribute('aria-expanded') === 'false');
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) <= 0.005) continue;
    if (el.closest('#bg, #atmos, .title-bg')) continue;
    if (el.closest('#people-rail') && railClosed) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    // 排除完全在视口外的抽屉/隐藏层
    if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
    const tag = el.tagName.toLowerCase();
    if (tag === 'script' || tag === 'style') continue;
    if (r.left < -1 || r.right > vw + 1) {
      clipped.push({tag, id:el.id||'', cls:(typeof el.className==='string'?el.className.trim().slice(0,40):''), text:(el.innerText||el.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim().slice(0,24), l:+r.left.toFixed(1), r:+r.right.toFixed(1), t:+r.top.toFixed(1), b:+r.bottom.toFixed(1), overflowRight:+(Math.max(0,r.right-vw)).toFixed(1), overflowLeft:+(Math.max(0,-r.left)).toFixed(1)});
    }
  }
  const blocks = {};
  const ids = ['hud','hud-right','hud-line','hud-btns','hud-more','vitalcard','people-toggle','people-rail','map-dock','dock-card','dock-actions','dock-next','dock-next-go','dock-guide','back-map'];
  for (const id of ids) { const e = document.getElementById(id); if (e) blocks[id] = R(e); }
  const spots = [...document.querySelectorAll('.spot')].map((e,i)=>({
    idx:i+1,
    label:(e.querySelector('.lab')?.innerText || e.innerText || '').replace(/\s+/g,' ').trim(),
    cls:(typeof e.className==='string'?e.className:''),
    ...R(e),
    centerHit:(()=>{const r=e.getBoundingClientRect(); if(!r.width||!r.height) return null; const top=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); if(!top) return 'null'; if(top.closest('.spot')===e) return 'self'; return (top.id?'#'+top.id:'.'+((typeof top.className==='string')?top.className.trim().split(/\s+/)[0]:top.tagName.toLowerCase()));})()
  }));
  // 计算重叠
  const contentBlocks = ['hud-line','hud-btns','hud-more','vitalcard','map-dock'];
  const overlaps = {spotSpot:[], spotBlock:[], blockBlock:[], spotHudWrapper:[], spotPeople:[]};
  for (let i=0;i<spots.length;i++) for (let j=i+1;j<spots.length;j++) {
    const hit = ov(spots[i], spots[j]);
    if (hit) overlaps.spotSpot.push({a:spots[i].label||('#'+spots[i].idx), b:spots[j].label||('#'+spots[j].idx), hit});
  }
  for (const s of spots) {
    for (const id of contentBlocks) {
      if (!blocks[id]) continue;
      const hit = ov(s, blocks[id]);
      if (hit) overlaps.spotBlock.push({spot:s.label||('#'+s.idx), block:id, hit});
    }
    if (blocks['hud']) { const hit = ov(s, blocks['hud']); if (hit) overlaps.spotHudWrapper.push({spot:s.label||('#'+s.idx), block:'hud(wrapper)', hit, wrapperPointerEvents:getComputedStyle(document.getElementById('hud')).pointerEvents}); }
    for (const id of ['people-toggle','people-rail']) {
      if (!blocks[id]) continue;
      // 收起的人物栏 people-rail 位于负 x，不算可见遮挡
      if (id === 'people-rail' && blocks[id].r <= 1.5) continue;
      const hit = ov(s, blocks[id]); if (hit) overlaps.spotPeople.push({spot:s.label||('#'+s.idx), block:id, hit});
    }
  }
  for (let i=0;i<contentBlocks.length;i++) for (let j=i+1;j<contentBlocks.length;j++) {
    const a = blocks[contentBlocks[i]], b = blocks[contentBlocks[j]];
    const hit = ov(a,b);
    if (hit) overlaps.blockBlock.push({a:contentBlocks[i], b:contentBlocks[j], hit});
  }
  // HUD 与 vitalcard 是常见组合，单独提示
  const vitalHud = ov(blocks['vitalcard'], blocks['hud-line']) || ov(blocks['vitalcard'], blocks['hud-btns']) || ov(blocks['vitalcard'], blocks['hud-more']);
  // 也检查 HUD 内部子块互撞
  const hudInternal = (ov(blocks['hud-line'], blocks['hud-btns']) ? {a:'hud-line',b:'hud-btns',hit:ov(blocks['hud-line'], blocks['hud-btns'])} : null) || (ov(blocks['hud-btns'], blocks['hud-more']) ? {a:'hud-btns',b:'hud-more',hit:ov(blocks['hud-btns'], blocks['hud-more'])} : null);
  // 事件卡/面板尺寸
  const card = document.querySelector('.lx-card');
  const cardRect = card ? R(card) : null;
  return {
    viewport: {w:vw, h:vh},
    docSw, bodySw, overflowDoc: Math.max(0, docSw - vw), overflowBody: Math.max(0, bodySw - vw),
    clipped,
    blocks, spots, overlaps,
    vitalHud,
    hudInternal,
    cardRect,
    spotCount: spots.length
  };
}
"""

def measure_matrix_state(browser, base, kind, vp):
    ctx, pg = new_page(browser, vp)
    try:
        if kind == 'title':
            goto_title(pg, base)
        elif kind == 'map':
            goto_map(pg, base)
        else:
            goto_map(pg, base)
            show_event('lg_med_open')(pg)
            pg.wait_for_timeout(800)
            pg.evaluate(FREEZE_JS)
        return pg.evaluate(MATRIX_JS)
    finally:
        ctx.close()

def measure_matrix(browser, base, label):
    rows = []
    for w in WIDTHS:
        vp = {'width': w, 'height': height_for(w)}
        for kind in ['title','map','event']:
            try:
                r = measure_matrix_state(browser, base, kind, vp)
                r.update({'width': w, 'height': vp['height'], 'page': kind, 'label': label})
                rows.append(r)
                ovs = len(r['overlaps']['spotSpot']) + len(r['overlaps']['spotBlock']) + len(r['overlaps']['spotHudWrapper']) + len(r['overlaps']['spotPeople']) + len(r['overlaps']['blockBlock'])
                print(f"[matrix:{label}] {kind}@{w}x{vp['height']}: docOverflow={r['overflowDoc']} clipped={len(r['clipped'])} overlaps={ovs} spotBlocks={len(r['overlaps']['spotBlock'])} wrapper={len(r['overlaps']['spotHudWrapper'])}", flush=True)
            except Exception as e:
                rows.append({'width':w,'height':vp['height'],'page':kind,'error':str(e)[:300]})
                print(f"[matrix:{label}] {kind}@{w}: ERROR {str(e)[:120]}", flush=True)
    return {'label': label, 'widths': WIDTHS, 'rows': rows}

# ---------------- 可读性与对比度 ----------------
READ_JS = r"""
() => {
  const card = document.querySelector('.lx-card');
  if (!card) return {missing:true};
  const textEls = [];
  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null);
  const seen = new Set();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent || !node.textContent.trim()) continue;
    const el = node.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    if (!el.getClientRects().length) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    let op = 1, n = el;
    while (n && n.nodeType === 1) { const s = getComputedStyle(n); op *= parseFloat(s.opacity || '1'); n = n.parentElement; }
    let cls = '';
    n = el;
    for (let i=0;i<4 && n && n !== card;i++) { if (typeof n.className === 'string' && n.className.trim()) { cls += (cls?' ':'') + n.className.trim(); } n = n.parentElement; }
    const tag = el.tagName.toLowerCase();
    let role = 'other';
    const c = (typeof el.className === 'string' ? el.className : '');
    if (c.includes('lx-card-body') || c.includes('ev-body')) role = 'body';
    else if (c.includes('ev-tail')) role = 'tail';
    else if (c.includes('ev-chip')) role = 'chip';
    else if (c.includes('lx-opt-t')) role = 'opt_text';
    else if (c.includes('ev-num') || c.includes('lx-k')) role = 'opt_num';
    else if (c.includes('ev-kicker') || c.includes('lx-kicker')) role = 'kicker';
    else if (c.includes('ev-age')) role = 'age';
    else if (c.includes('lx-card-title') || c.includes('ev-title')) role = 'title';
    else if (c.includes('ev-keyhint')) role = 'keyhint';
    else if (c.includes('ev-scene') || c.includes('ev-scene-tag') || c.includes('ev-loc')) role = 'scene_tag';
    else if (c.includes('lx-result') || c.includes('ev-result')) role = 'result';
    else if (c.includes('ev-stamp') || c.includes('lx-stamp')) role = 'stamp';
    else if (el.closest('.lx-opt')) role = 'opt_other';
    else if (el.closest('.lx-card-body')) role = 'body_inner';
    else if (el.closest('.ev-tail')) role = 'tail_inner';
    const lh = parseFloat(cs.lineHeight);
    textEls.push({
      tag, cls: c, role,
      text: node.textContent.replace(/\s+/g,' ').trim().slice(0,36),
      fs: parseFloat(cs.fontSize),
      lh: isNaN(lh) ? null : lh,
      lhRatio: (isNaN(lh) || !parseFloat(cs.fontSize)) ? null : +(lh/parseFloat(cs.fontSize)).toFixed(2),
      color: cs.color,
      fontWeight: cs.fontWeight,
      opacity: +op.toFixed(3),
      rect: {x:+r.left.toFixed(1), y:+r.top.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)}
    });
  }
  const body = card.querySelector('.lx-card-body, .ev-body');
  const bcs = body ? getComputedStyle(body) : null;
  const cardRect = card.getBoundingClientRect();
  const opts = [...card.querySelectorAll('.lx-opt')].map(e=>{const r=e.getBoundingClientRect(); return {w:+r.width.toFixed(1), h:+r.height.toFixed(1)};});
  return {
    card: {w:+cardRect.width.toFixed(1), h:+cardRect.height.toFixed(1), cls: card.className},
    body: body ? {fs:parseFloat(bcs.fontSize), lh:parseFloat(bcs.lineHeight), lhRatio:+(parseFloat(bcs.lineHeight)/parseFloat(bcs.fontSize)).toFixed(2), color:bcs.color, maxWidth:bcs.maxWidth, textWidth:+body.getBoundingClientRect().width.toFixed(1)} : null,
    opts,
    items: textEls
  };
}
"""

def parse_rgba(s):
    import re
    m = re.match(r'rgba?\(([^)]+)\)', s or '')
    if not m: return (255,255,255,1.0)
    parts = [float(x.strip()) for x in m.group(1).split(',')]
    if len(parts) == 3: parts.append(1.0)
    return (parts[0], parts[1], parts[2], parts[3])

def srgb_lum(rgb):
    vals = []
    for c in rgb[:3]:
        c = max(0.0, min(255.0, c)) / 255.0
        vals.append(c/12.92 if c <= 0.04045 else ((c+0.055)/1.055)**2.4)
    return 0.2126*vals[0] + 0.7152*vals[1] + 0.0722*vals[2]

def contrast_ratio(c1, c2):
    l1, l2 = srgb_lum(c1), srgb_lum(c2)
    hi, lo = max(l1,l2), min(l1,l2)
    return (hi+0.05)/(lo+0.05)

def measure_readability(browser, base, label, outdir):
    result = {'label': label, 'viewports': {}}
    for vname, vp in [('390x844', VIEW_390), ('1440x900', VIEW_1440)]:
        ctx, pg = new_page(browser, vp)
        try:
            goto_map(pg, base)
            show_event('lg_med_open')(pg)
            pg.wait_for_timeout(900)
            pg.evaluate(FREEZE_JS)
            raw = pg.evaluate(READ_JS)
            # 先拿正常截图
            shot_path = outdir / 'shots' / f'{label}-event-long-{vname}.png'
            pg.screenshot(path=str(shot_path))
            # 隐藏文字后截同一页，采样真实背景像素
            pg.add_style_tag(content='.lx-card, .lx-card * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; }')
            pg.wait_for_timeout(120)
            png_bytes = pg.screenshot(type='png')
            img = Image.open(io.BytesIO(png_bytes)).convert('RGB')
            arr = np.asarray(img)
            # 逐元素取背景中位数
            for it in raw.get('items', []):
                r = it['rect']
                x0 = max(0, int(r['x'] + r['w']*0.18)); x1 = min(vp['width'], max(x0+1, int(r['x'] + r['w']*0.82)))
                y0 = max(0, int(r['y'] + r['h']*0.18)); y1 = min(vp['height'], max(y0+1, int(r['y'] + r['h']*0.82)))
                if x1 <= x0 or y1 <= y0:
                    x0 = max(0, min(vp['width']-1, int(r['x']))); x1 = min(vp['width'], x0+1)
                    y0 = max(0, min(vp['height']-1, int(r['y']))); y1 = min(vp['height'], y0+1)
                patch = arr[y0:y1, x0:x1].reshape(-1,3)
                bg = tuple(float(v) for v in np.median(patch, axis=0))
                fr, fg, fb, fa = parse_rgba(it.get('color'))
                eff_a = max(0.0, min(1.0, fa * it.get('opacity', 1.0)))
                comp = (fr*eff_a + bg[0]*(1-eff_a), fg*eff_a + bg[1]*(1-eff_a), fb*eff_a + bg[2]*(1-eff_a))
                it['bg'] = [round(v,1) for v in bg]
                it['effAlpha'] = round(eff_a, 3)
                it['composited'] = [round(v,1) for v in comp]
                it['contrast'] = round(contrast_ratio(comp, bg), 2)
                it['contrastRaw'] = round(contrast_ratio((fr,fg,fb), bg), 2)
            # 汇总
            items = raw.get('items', [])
            body_items = [i for i in items if i['role'] in ('body','body_inner')]
            all_small_fs = sorted({i['fs'] for i in items if i['fs'] < 13})
            low_contrast = sorted([i for i in items if i['contrast'] < 4.5], key=lambda x:(x['contrast'], x['fs']))
            groups = {}
            for i in items:
                k = (i['role'], i['fs'], i['lhRatio'], i['contrast'], i['color'])
                g = groups.setdefault(k, {'role':i['role'],'fs':i['fs'],'lhRatio':i['lhRatio'],'contrast':i['contrast'],'color':i['color'],'count':0,'samples':[]})
                g['count'] += 1
                if len(g['samples']) < 3: g['samples'].append(i['text'])
            result['viewports'][vname] = {
                'card': raw.get('card'),
                'body': raw.get('body'),
                'opts': raw.get('opts'),
                'minFontSize': min([i['fs'] for i in items], default=None),
                'minBodyFontSize': min([i['fs'] for i in body_items], default=None),
                'bodyContrast': [i['contrast'] for i in body_items],
                'fontsBelow13': all_small_fs,
                'itemsBelow13Count': len([i for i in items if i['fs'] < 13]),
                'contrastBelow45Count': len(low_contrast),
                'contrastBelow45Groups': sorted(groups.values(), key=lambda g:(g['contrast'], g['fs'])),
                'items': items
            }
            print(f"[readability:{label}] {vname}: body={raw.get('body')} minFS={result['viewports'][vname]['minFontSize']} <13={len([i for i in items if i['fs']<13])} <4.5={len(low_contrast)}", flush=True)
        finally:
            ctx.close()
    return result

# ---------------- 截图 ----------------
def capture_shots(browser, base, label, outdir, full=True):
    """label: 'after' or 'before'; 生成 390 与 1440 各 >=6 张。"""
    outdir.mkdir(parents=True, exist_ok=True)
    jobs = [
        ('title','title', None),
        ('map','map', None),
        ('map-hud-more','map', click_selector('#btn-more')),
        ('event-long','event', show_event('lg_med_open')),
        ('event-result','event', lambda pg:(show_event('lg_med_open')(pg), pg.wait_for_timeout(900), event_result(pg))),
        ('panel-bio','event', open_panel('bio','self')),
        ('panel-codex','event', open_panel('codex')),
        ('title-settings','title', title_panel_open('menu-settings')),
    ]
    if not full:
        jobs = [j for j in jobs if j[0] in ('title','map','event-long')]
    for vname, vp in [('390x844', VIEW_390), ('1440x900', VIEW_1440)]:
        for name, page_kind, setup in jobs:
            ctx, pg = new_page(browser, vp)
            try:
                if page_kind == 'title':
                    goto_title(pg, base)
                elif page_kind == 'map':
                    goto_map(pg, base)
                else:
                    goto_map(pg, base)
                    if setup: setup(pg); pg.wait_for_timeout(850 if 'event' in name else 450)
                    pg.evaluate(FREEZE_JS)
                if page_kind == 'title' and setup:
                    setup(pg); pg.wait_for_timeout(400); pg.evaluate(FREEZE_JS)
                elif page_kind == 'map' and setup:
                    setup(pg); pg.wait_for_timeout(300); pg.evaluate(FREEZE_JS)
                pg.screenshot(path=str(outdir / f'{label}-{name}-{vname}.png'))
            except Exception as e:
                print(f"[shot:{label}] {name}@{vname} ERROR {str(e)[:120]}", flush=True)
            finally:
                ctx.close()
    # 768 / 820 地图重叠证据（after 额外）
    if full:
        for w in [768, 820]:
            vp = {'width': w, 'height': height_for(w)}
            ctx, pg = new_page(browser, vp)
            try:
                goto_map(pg, base)
                pg.screenshot(path=str(outdir / f'{label}-map-{w}x{height_for(w)}.png'))
            finally:
                ctx.close()
    print(f"[shots:{label}] done -> {outdir}", flush=True)

# ---------------- 热点专项（含渡劫台前后对比） ----------------
def build_hotspots(matrix):
    out = {'label': matrix['label'], 'widths': {}}
    for row in matrix['rows']:
        if row.get('page') != 'map' or 'error' in row: continue
        w = row['width']
        dut = next((s for s in row['spots'] if '渡劫台' in (s.get('label') or '')), None)
        fus = next((s for s in row['spots'] if '符山' in (s.get('label') or '')), None)
        out['widths'][str(w)] = {
            'height': row['height'],
            'spotCount': row['spotCount'],
            'spots': row['spots'],
            'overlaps': row['overlaps'],
            'vitalHud': row['vitalHud'],
            'hudInternal': row['hudInternal'],
            'dujie': {'spot': dut, 'overlapWithHudContent': [x for x in row['overlaps']['spotBlock'] if '渡劫台' in x['spot'] or x['block'] in ('hud-line','hud-btns','hud-more')], 'overlapWithHudWrapper': [x for x in row['overlaps']['spotHudWrapper'] if '渡劫台' in x['spot']]},
            'fushan': {'spot': fus, 'overlapWithVitalcard': [x for x in row['overlaps']['spotBlock'] if '符山' in x['spot'] and x['block']=='vitalcard']},
            'allSpotBlockOverlaps': row['overlaps']['spotBlock'],
            'allSpotSpotOverlaps': row['overlaps']['spotSpot'],
            'allBlockBlockOverlaps': row['overlaps']['blockBlock'],
        }
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--after', required=True)
    ap.add_argument('--before', required=True)
    ap.add_argument('--out', default=str(Path(__file__).resolve().parents[1]))
    ap.add_argument('--skip-before-touch', action='store_true')
    ap.add_argument('--only', default='all')
    args = ap.parse_args()
    out = Path(args.out)
    res_dir = out / 'results'; shot_dir = out / 'shots'
    res_dir.mkdir(parents=True, exist_ok=True); shot_dir.mkdir(parents=True, exist_ok=True)
    bases = [('after', args.after.rstrip('/')), ('before', args.before.rstrip('/'))]
    started = time.time()
    with sync_playwright() as p:
        browser = launch(p)
        try:
            do = set(args.only.split(',')) if args.only != 'all' else {'touch','matrix','readability','shots'}
            if 'touch' in do:
                touch_after = measure_touch(browser, args.after.rstrip('/'), 'after')
                (res_dir/'touch-390-after.json').write_text(json.dumps(touch_after, ensure_ascii=False, indent=1), encoding='utf-8')
                if not args.skip_before_touch:
                    touch_before = measure_touch(browser, args.before.rstrip('/'), 'before')
                    (res_dir/'touch-390-before.json').write_text(json.dumps(touch_before, ensure_ascii=False, indent=1), encoding='utf-8')
            if 'matrix' in do:
                for lbl, base in bases:
                    m = measure_matrix(browser, base, lbl)
                    (res_dir/f'matrix-{lbl}.json').write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding='utf-8')
                    h = build_hotspots(m)
                    (res_dir/f'hotspots-{lbl}.json').write_text(json.dumps(h, ensure_ascii=False, indent=1), encoding='utf-8')
            if 'readability' in do:
                for lbl, base in bases:
                    r = measure_readability(browser, base, lbl, out)
                    (res_dir/f'readability-{lbl}.json').write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding='utf-8')
            if 'shots' in do:
                capture_shots(browser, args.after.rstrip('/'), 'after', shot_dir, full=True)
                capture_shots(browser, args.before.rstrip('/'), 'before', shot_dir, full=False)
        finally:
            browser.close()
    print(f"done in {time.time()-started:.1f}s", flush=True)

if __name__ == '__main__':
    main()
