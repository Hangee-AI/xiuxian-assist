#!/usr/bin/env python3
"""从线上 0.4.0 实机录制 W6-13 分镜原始素材（无字幕 / 带 UI）。

依赖：playwright（Python）、Chrome/Chromium。
默认 Chrome 路径 /opt/google/chrome/chrome，可用 CHROME_BIN 覆盖。
用法：python3 record_clips.py all   # 或 h / v
输出：/tmp/rec_raw/<镜号>.webm（可用 REC_OUT 覆盖），随后跑 trim_raw.sh 裁切编码。
说明：save 模板来自线上 0.4.0 真实首开流程；脚本仅做状态布景（年份/账本/渡劫前置），
      画面全部由线上 0.4.0 运行时渲染；不修改 src/，不部署。
"""
from playwright.sync_api import sync_playwright
import time, json, os, glob, shutil, sys
from pathlib import Path

BASE='https://xiuxian1-a10.pages.dev'
HERE=Path(__file__).resolve().parent
OUT=os.environ.get('REC_OUT','/tmp/rec_raw')
CHROME=os.environ.get('CHROME_BIN','/opt/google/chrome/chrome')
T=json.load(open(HERE/'templates/template_save.json',encoding='utf-8'))
TL=json.load(open(HERE/'templates/template_ledger.json',encoding='utf-8'))

HOUR=json.dumps({"v":1,"done":{"actions":1,"ledger":1,"gift":1,"break":1,"alchemy":1,"yujian":1},"introDone":True,"earlyClosed":True})
GUIDE=json.dumps({"v":2,"skipped":True,"done":True,"seen":True,"step":"","at":1})

def _base(tpl, year=18):
    s=json.loads(json.dumps(tpl))
    s['life']['year']=year; s['life']['lastEv']=year
    s['life']['story']['lastBeatAt']=9999
    s['life']['heartDemonQ']={'done':{},'skipped':{'death':{'qid':'x','year':1},'leave':{'qid':'x','year':1},'break':{'qid':'x','year':1}},'history':[]}
    return s

def base_save(year=18): return _base(T, year)
def ledger_save(year=18): return _base(TL, year)

def trib_save():
    s=ledger_save(58)
    s['done']={'gate':1,'alchemy':1,'sword':1,'realm':1}
    s['merit']=160
    s['life']['span']=64
    s['life']['story']['lastBeatAt']=9999
    return s

def death_save():
    s=trib_save()
    s['life']['year']=64; s['life']['span']=64
    s['tribulation']={'ok':False,'rate':0.55}
    return s

def state_for(save):
    return {'cookies':[], 'origins':[{'origin':BASE,'localStorage':[
        {'name':'lingxu.save.v1','value':json.dumps(save, ensure_ascii=False)},
        {'name':'lingxu.hour.v1','value':HOUR},
        {'name':'lingxu.guide.v2','value':GUIDE},
        {'name':'lingxu.opened','value':'1'},
    ]}]}

def record(p, name, vp, save, url, act, wait=1.6, tail=0.8):
    tmp=os.path.join(OUT,name+'_dir')
    shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp, exist_ok=True)
    args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']
    ctx = p.chromium.launch(executable_path=CHROME, headless=True, args=args)
    kw = {'viewport':vp,'record_video_dir':tmp,'record_video_size':vp,'service_workers':'block'}
    if save is not None:
        kw['storage_state']=state_for(save)
    c = ctx.new_context(**kw)
    page = c.new_page(); page.set_default_timeout(45000)
    errs=[]
    page.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    page.on('pageerror', lambda e: errs.append('PAGEERR:'+str(e)))
    t0=time.time()
    try:
        page.goto(url, wait_until='domcontentloaded', timeout=45000)
    except Exception as e:
        print('GOTO ERR', name, repr(e)[:150], flush=True)
    time.sleep(wait)
    try:
        if act: act(page)
    except Exception as e:
        print('ACT ERR', name, repr(e)[:200], flush=True)
    time.sleep(tail)
    dur=time.time()-t0
    c.close(); ctx.close()
    webm=glob.glob(tmp+'/*.webm')
    dst=os.path.join(OUT,name+'.webm')
    if webm: shutil.move(webm[0], dst)
    print(f'{name}: dur={dur:.1f}s errs={len(errs)} {errs[:2]}', flush=True)
    return dst

def dismiss_mind(page):
    try:
        if page.query_selector('#mind-call.show'):
            page.click('[data-mc="later"]', timeout=1500)
            time.sleep(0.3)
    except Exception:
        pass

def act_event(page):
    dismiss_mind(page)
    page.evaluate("() => { const ev = window.__scene.events().find(e => e.id === 'lg_med_open'); window.__scene.card(ev); }")
    time.sleep(1.3); page.click('[data-ev="0"]'); time.sleep(1.4)

def act_ledger(page):
    dismiss_mind(page); page.click('#btn-ledger'); time.sleep(2.2)

def act_map(page):
    dismiss_mind(page); time.sleep(0.8); page.click('.dock-act >> nth=0'); time.sleep(1.8)

def act_trib_full(page):
    dismiss_mind(page)
    for i in range(3):
        b=page.query_selector('[data-ans="0"]')
        if b: b.click(); time.sleep(1.25)
    time.sleep(0.6)
    page.evaluate("Math.random = () => 0.99")
    b=page.query_selector('#dujie')
    if b: b.click(); time.sleep(4.0)

def act_trib_q1(page):
    dismiss_mind(page); time.sleep(0.5)
    b=page.query_selector('[data-ans="0"]')
    if b: b.click(); time.sleep(1.6)

def act_death(page):
    dismiss_mind(page); page.evaluate("window.__scene.death()"); time.sleep(1.4)
    try: page.mouse.wheel(0, 220)
    except Exception: pass
    time.sleep(1.5)

def act_fate(page):
    page.click('#menu-new'); time.sleep(0.9)
    page.fill('#fr-name','沈青'); page.click('[data-fr-gender="女"]'); page.click('#first-run-go'); time.sleep(1.4)
    cards=page.query_selector_all('[data-fate-pick]')
    if len(cards)>1:
        cards[1].click(); time.sleep(1.2); cards[0].click(); time.sleep(0.8)

def act_duel(page):
    dismiss_mind(page)
    page.evaluate("() => { window.__scene.cardDuel({trigger:'tribulation', title:'渡劫试炼 · 劫云', text:'云压得很低。雷还没落，先在云里站着。'}); }")
    time.sleep(1.6)
    for _ in range(2):
        b=page.query_selector('[data-cd="attack"]')
        if b: b.click(); time.sleep(1.1)

def act_alchemy(page):
    time.sleep(0.5)
    try: page.mouse.wheel(0, 120)
    except Exception: pass
    time.sleep(1.2)

def act_shijing(page): time.sleep(1.0)
def act_yujian(page): time.sleep(1.0); page.keyboard.press('1'); time.sleep(1.5)

def act_codex(page):
    time.sleep(0.6)
    try: page.mouse.wheel(0, 160)
    except Exception: pass
    time.sleep(1.2)

def act_title(page): time.sleep(1.0)

if __name__=='__main__':
    which = sys.argv[1] if len(sys.argv)>1 else 'all'
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p:
        if which in ('all','h'):
            record(p,'H60-S01',{'width':1920,'height':1080},base_save(18),BASE+'/scenes.html?scene=map',act_event,wait=1.8,tail=0.6)
            record(p,'H60-S02',{'width':1920,'height':1080},ledger_save(18),BASE+'/scenes.html?scene=map',act_ledger,wait=1.8,tail=0.6)
            record(p,'H60-S03',{'width':1920,'height':1080},base_save(18),BASE+'/scenes.html?scene=map',act_map,wait=1.8,tail=0.6)
            record(p,'H60-S04-05',{'width':1920,'height':1080},trib_save(),BASE+'/scenes.html?panel=tribulation',act_trib_full,wait=1.8,tail=0.6)
            record(p,'H60-S06',{'width':1920,'height':1080},death_save(),BASE+'/scenes.html?scene=map',act_death,wait=1.6,tail=0.5)
            record(p,'H60-S07',{'width':1920,'height':1080},None,BASE+'/',act_fate,wait=1.0,tail=0.5)
            record(p,'H60-S08a',{'width':1920,'height':1080},base_save(18),BASE+'/scenes.html?scene=map',act_duel,wait=1.8,tail=0.5)
            record(p,'H60-S08b',{'width':1920,'height':1080},base_save(18),BASE+'/scenes.html?panel=alchemy',act_alchemy,wait=1.8,tail=0.5)
            record(p,'H60-S08c',{'width':960,'height':540},base_save(18),BASE+'/shijing.html',act_shijing,wait=18,tail=1.0)
            record(p,'H60-S09',{'width':960,'height':540},base_save(18),BASE+'/yujian.html',act_yujian,wait=18,tail=1.0)
            record(p,'H60-S10',{'width':1920,'height':1080},base_save(18),BASE+'/scenes.html?panel=codex',act_codex,wait=1.8,tail=0.5)
            record(p,'H60-S11',{'width':1920,'height':1080},None,BASE+'/',act_title,wait=2.5,tail=0.5)
        if which in ('all','v'):
            record(p,'V30-S01',{'width':630,'height':1120},trib_save(),BASE+'/scenes.html?panel=tribulation',act_trib_full,wait=1.8,tail=0.6)
            record(p,'V30-S02',{'width':630,'height':1120},death_save(),BASE+'/scenes.html?scene=map',act_death,wait=1.6,tail=0.5)
            record(p,'V30-S03',{'width':630,'height':1120},base_save(18),BASE+'/scenes.html?scene=map',act_event,wait=1.8,tail=0.6)
            record(p,'V30-S04',{'width':630,'height':1120},ledger_save(18),BASE+'/scenes.html?scene=map',act_ledger,wait=1.8,tail=0.6)
            record(p,'V30-S05',{'width':630,'height':1120},trib_save(),BASE+'/scenes.html?panel=tribulation',act_trib_q1,wait=1.8,tail=0.5)
            record(p,'V30-S06',{'width':630,'height':1120},base_save(18),BASE+'/scenes.html?scene=map',act_map,wait=1.8,tail=0.6)
            record(p,'V30-S07',{'width':630,'height':1120},base_save(18),BASE+'/yujian.html',act_yujian,wait=18,tail=1.0)
            record(p,'V30-S08',{'width':630,'height':1120},None,BASE+'/',act_title,wait=2.5,tail=0.5)
