#!/usr/bin/env python3
import json, sys, time
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8788'
OUT = {}
results = []

def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + (' · ' + str(detail) if detail != '' else ''), flush=True)

def wait_val(pg, expr, timeout=75):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            v = pg.evaluate(expr)
            if v:
                return v
        except Exception:
            pass
        time.sleep(0.25)
    return None

with sync_playwright() as p:
    b = p.firefox.launch(headless=True)
    # ---------------- BACKHILL ----------------
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []
    pg.on('pageerror', lambda e: errs.append('PAGEERR: ' + str(e)))
    pg.goto(f'{BASE}/backhill.html', wait_until='load')
    ready = wait_val(pg, 'window.__backhill && window.__backhill.ready === true', 90)
    ok('backhill 加载完成', bool(ready))
    time.sleep(1.0)
    chars = pg.evaluate('window.__backhill.characters()')
    hero = chars['hero']
    req_clips = ['idle', 'walk', 'run', 'Sword_Regular_A', 'Sword_Regular_B', 'Sword_Regular_C',
                 'Sword_Heavy_Combo', 'CAST_Q', 'CAST_E', 'CAST_R', 'dodge']
    ok('backhill 主角新模', hero['model'] == 'backhill/char/protagonist.glb', hero['model'])
    ok('backhill 主角 22 主干骨', hero['bones'] == 22, hero['bones'])
    ok('backhill 主角 clips 齐备', all(c in hero['glbClips'] for c in req_clips),
       [c for c in req_clips if c not in hero['glbClips']])
    ok('backhill hero-anim 四段步态绑定', all(k in hero['actionKeys'] for k in ['idle', 'A', 'B', 'C', 'roll']), hero['actionKeys'])
    for n in chars['npcs']:
        ok(f"NPC {n['id']} 模型 {n['actor']} clips>=4", len(n['clips']) >= 4 and n['bones'] == 22,
           f"{n['clips']} bones={n['bones']} h={n['height']}")
    gs = chars['gateShadow']
    ok('旧影新模 clips>=4', gs and len(gs['clips']) >= 4 and gs['bones'] == 22, gs)

    # 走动
    pg.evaluate('window.__backhill.teleport(-1.1, 23.6, 0)')
    p0 = pg.evaluate('({x: window.__backhill.player.position.x, z: window.__backhill.player.position.z})')
    pg.keyboard.down('w')
    time.sleep(1.6)
    pg.keyboard.up('w')
    p1 = pg.evaluate('({x: window.__backhill.player.position.x, z: window.__backhill.player.position.z})')
    moved = ((p1['x'] - p0['x']) ** 2 + (p1['z'] - p0['z']) ** 2) ** 0.5
    ok('backhill 主角能走动', moved > 0.6, f'moved={moved:.2f}m from {p0} to {p1}')
    pg.evaluate('window.__backhill.teleport(-1.1, 23.6, 0)')
    time.sleep(0.2)
    pg.keyboard.down('w'); pg.keyboard.down('Shift'); time.sleep(1.5); pg.keyboard.up('Shift'); pg.keyboard.up('w')
    p2 = pg.evaluate('({x: window.__backhill.player.position.x, z: window.__backhill.player.position.z})')
    d_run = ((p2['x'] + 1.1) ** 2 + (p2['z'] - 23.6) ** 2) ** 0.5
    ok('backhill 主角能疾行', d_run > 0.9, f'run moved={d_run:.2f}m')

    # NPC 动作状态机
    npcs = pg.evaluate('window.__backhill.npcs()')
    for i, n in enumerate(npcs):
        # 走近到 2.2m 前方
        pg.evaluate(f'window.__backhill.teleport({n["x"]}, {n["z"] + 2.2}, 0)')
        pg.evaluate('window.__backhill.npcTick(1/30, 12)')
        st = pg.evaluate(f'window.__backhill.npcs()[{i}]')
        # 读 characters 里的 action
        act = pg.evaluate(f'window.__backhill.characters().npcs[{i}].action')
        ok(f'NPC {n["id"]} 走近→look', act in ('look', 'salute'), act)
        r1 = pg.evaluate(f'window.__backhill.playNpcAction({i}, "salute")')
        pg.evaluate('window.__backhill.npcTick(1/30, 6)')
        act2 = pg.evaluate(f'window.__backhill.characters().npcs[{i}].action')
        ok(f'NPC {n["id"]} 行礼 salute', r1 and act2 == 'salute', act2)
        pg.evaluate('window.__backhill.npcTick(1/30, 75)')
        act3 = pg.evaluate(f'window.__backhill.characters().npcs[{i}].action')
        ok(f'NPC {n["id"]} 行礼后回落', act3 in ('look', 'idle'), act3)
        r2 = pg.evaluate(f'window.__backhill.playNpcAction({i}, "guide")')
        pg.evaluate('window.__backhill.npcTick(1/30, 6)')
        act4 = pg.evaluate(f'window.__backhill.characters().npcs[{i}].action')
        ok(f'NPC {n["id"]} 引路 guide', r2 and act4 == 'guide', act4)
        pg.evaluate(f'window.__backhill.teleport(-1.1, 23.6, 0)')
        pg.evaluate('window.__backhill.npcTick(1/30, 90)')
        act5 = pg.evaluate(f'window.__backhill.characters().npcs[{i}].action')
        ok(f'NPC {n["id"]} 远离→idle', act5 == 'idle', act5)

    # 旧影 旧影动作
    pg.evaluate('window.__backhill.teleport(-2.9, 21.2, 0)')
    pg.evaluate('window.__backhill.npcTick(1/30, 15)')
    gs1 = pg.evaluate('window.__backhill.gateState()')
    ok('旧影 近身→look/salute', gs1['action'] in ('look', 'salute'), gs1)
    pg.evaluate('window.__backhill.playGateAction("salute")')
    pg.evaluate('window.__backhill.npcTick(1/30, 6)')
    ok('旧影 行礼', pg.evaluate('window.__backhill.gateState().action') == 'salute', pg.evaluate('window.__backhill.gateState()'))
    pg.evaluate('window.__backhill.npcTick(1/30, 70)')
    pg.evaluate('window.__backhill.playGateAction("guide")')
    pg.evaluate('window.__backhill.npcTick(1/30, 6)')
    ok('旧影 引路', pg.evaluate('window.__backhill.gateState().action') == 'guide', pg.evaluate('window.__backhill.gateState()'))
    pg.evaluate('window.__backhill.playGateAction("Sword_Regular_B")')
    pg.evaluate('window.__backhill.npcTick(1/30, 4)')
    ok('旧影 复用 Sword_Regular_B', pg.evaluate('window.__backhill.gateState().action') == 'Sword_Regular_B', pg.evaluate('window.__backhill.gateState()'))

    # 后山试剑坪：出招 / 连段 / 闪避 / 受击（trialTick 驱动，排除软件渲染掉帧）
    pg.evaluate('window.__backhill.teleport(0, 16, 0)')
    time.sleep(0.3)
    pg.keyboard.press('t')
    time.sleep(0.6)
    po = pg.evaluate('window.__backhill.pactOpen()')
    if po:
        pg.evaluate('window.__backhill.acceptPact(true)')
    time.sleep(0.7)
    tr = pg.evaluate('window.__backhill.trial()')
    ok('backhill 试剑坪可开战', tr['active'], {'active': tr['active'], 'enemies': len(tr['enemies']), 'pactOpen': po})
    if tr['active']:
        def ttk(steps=5):
            return json.loads(pg.evaluate(f'window.__backhill.trialTick(1/30, {steps})'))
        pg.evaluate('window.__backhill.groupEnemies(1.5)')
        hp0 = pg.evaluate('window.__backhill.trial().enemies.reduce((a,e)=>a+e.hp,0)')
        poses = []
        for step in range(18):
            if step in (0, 2, 4):
                pg.evaluate('window.__backhill.cast("J")')
            if step == 6:
                pg.evaluate('window.__backhill.groupEnemies(1.5)')
            r = ttk(5)
            if r['pose']:
                poses.append((step, r['pose']['kind'], round(r['pose']['t'], 2)))
        hp1 = pg.evaluate('window.__backhill.trial().enemies.reduce((a,e)=>a+e.hp,0)')
        ok('backhill 出招有 pose/命中窗口', any(x[1] == 'J' for x in poses), poses[:6])
        ok('backhill 连段能接上（J 三段 buffered）', len([x for x in poses if x[1] == 'J']) >= 2, poses[:8])
        ok('backhill 出招命中敌人（掉血）', hp1 < hp0 or pg.evaluate('window.__backhill.trial().kills') > 0, f'hp {hp0:.0f}->{hp1:.0f}')
        # 闪避
        pg.evaluate('window.__backhill.groupEnemies(1.8)')
        pg.evaluate('window.__backhill.cast("SPACE")')
        rD = ttk(3)
        ok('backhill 闪避触发', bool(rD['pose']) and rD['pose']['kind'] == 'D', rD['pose'])
        # 受击：站桩让心魔打
        pg.evaluate('window.__backhill.groupEnemies(1.55)')
        hit_seen = False
        last = {}
        for i in range(20):
            last = ttk(15)
            if last['hitsTaken'] > 0 or last['hp'] < last['hpMax']:
                hit_seen = True
                break
            if i % 3 == 2:
                pg.evaluate('window.__backhill.groupEnemies(1.55)')
        ok('backhill 受击有反馈（掉血/受击计数）', hit_seen, last)
    pg.close()

    # ---------------- ABYSS ----------------
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs2 = []
    pg.on('pageerror', lambda e: errs2.append('PAGEERR: ' + str(e)))
    pg.goto(f'{BASE}/abyss.html', wait_until='load')
    st = wait_val(pg, "window.__abyss && window.__abyss.state === 'menu'", 50)
    ok('abyss 加载到菜单', bool(st), pg.evaluate('window.__abyss && window.__abyss.state'))
    pg.evaluate('window.__abyss.start && window.__abyss.start()')
    time.sleep(0.2)
    hr = wait_val(pg, 'window.__abyssHero && window.__abyssHero.ready === true', 30)
    ok('abyss 主角新模加载', bool(hr))
    info = pg.evaluate('''(() => { const h=window.__abyssHero; let meshes=0, tris=0, mats=new Set();
        h.model.traverse(o=>{ if(o.isMesh){ meshes++; const g=o.geometry; tris += (g.index?g.index.count:g.attributes.position.count)/3;
          (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mats.add(m.name)); }});
        return { meshes, tris: Math.round(tris), mats: [...mats], bones: Object.keys(h.bones).length, clips: Object.keys(h._clips).length,
          armLen: +h._armLen.toFixed(3), foreLen: +h._foreLen.toFixed(3), scale: +h.model.scale.x.toFixed(3), state: window.__abyss.state }; })()''')
    ok('abyss 新模替换成功（非 fallback）', info['meshes'] > 5 and info['tris'] > 5000, info)
    ok('abyss 22 骨与手腕 IK 骨找到', info['bones'] == 22 and info['armLen'] > 0.1 and info['foreLen'] > 0.1, info)

    def hero_state():
        return pg.evaluate('''(() => { const h=window.__abyssHero; const a=h.act; return {
            state: window.__abyss.state, pos: {x:+h.pos.x.toFixed(2), z:+h.pos.z.toFixed(2)}, hp: +h.hp.toFixed(1),
            act: a ? {type:a.type, dur:a.dur, hitAt:a.hitAt, dmg:a.dmg, range:a.range, arc:a.arc, kb:a.kb, lunge:a.lunge,
                      clip:a.clip, clipFrom:a.clipFrom, clipTo:a.clipTo, clipSpeed:a.clipSpeed, skill:a.skill, t:+a.t.toFixed(2)} : null,
            comboStep: h.comboStep, comboWindow: +h.comboWindow.toFixed(2), ik: h._ikPose ? {w:+h._ikPose.w.toFixed(2)} : null,
            clipName: h._activeClip ? h._activeClip.action.getClip().name : null,
            clipW: +h._clipW.toFixed(2), iframes: +h.iframes.toFixed(2),
          }; })()''')

    def tick(sec=0.02, step=0.02):
        pg.evaluate(f'window.__abyss.tick({sec}, {step})')

    def park():
        pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = 38 + i*2; e.pos.z = 38; })')

    def wait_idle(max_t=4.0):
        t = 0.0
        while t < max_t:
            tick(0.05, 0.05)
            t += 0.05
            q = hero_state()
            if q['act'] is None:
                return True
        return False

    def press_until(key, pred, max_t=1.4):
        t = 0.0
        while t < max_t:
            pg.keyboard.press(key)
            time.sleep(0.08)
            tick(0.04, 0.02)
            t += 0.04
            q = hero_state()
            if pred(q):
                return q
        return hero_state()

    def press_wait(key, pred, max_t=1.4):
        pg.keyboard.press(key)
        t = 0.0
        while t < max_t:
            tick(0.02, 0.02)
            t += 0.02
            st = hero_state()
            if pred(st):
                return st, t
        return hero_state(), t

    # 走动
    tick(0.1)
    s0 = hero_state()
    pg.keyboard.down('w')
    tick(0.9, 0.03)
    pg.keyboard.up('w')
    s1 = hero_state()
    moved = ((s1['pos']['x'] - s0['pos']['x']) ** 2 + (s1['pos']['z'] - s0['pos']['z']) ** 2) ** 0.5
    ok('abyss 主角能走动', moved > 0.5, f'moved={moved:.2f}m')

    # 轻击连段 A->B->C，逐段读出招参数
    park(); tick(0.05)
    snapA = []
    wait_idle(1.0)
    s = press_until('j', lambda q: q['act'] and q['act']['type'] == 'light1')
    snapA.append(('light1', s))
    tick(0.18, 0.02)
    s = press_until('j', lambda q: q['act'] and q['act']['type'] == 'light2', 1.2)
    snapA.append(('light2', s))
    tick(0.26, 0.02)
    s = press_until('j', lambda q: q['act'] and q['act']['type'] == 'light3', 1.2)
    snapA.append(('light3', s))
    tick(0.30, 0.02)
    snapA.append(('light3_mid', hero_state()))
    d = dict(snapA)
    ok('abyss 轻连段 1 参数不变', d.get('light1') and d['light1']['act'] and d['light1']['act']['dur'] == 0.43 and d['light1']['act']['hitAt'] == 0.2 and d['light1']['act']['clip'] == 'Sword_Regular_A', d.get('light1', {}).get('act'))
    ok('abyss 轻连段 2 参数不变', d.get('light2') and d['light2']['act'] and d['light2']['act']['dur'] == 0.53 and d['light2']['act']['hitAt'] == 0.28 and d['light2']['act']['clip'] == 'Sword_Regular_B', d.get('light2', {}).get('act'))
    ok('abyss 轻连段 3 参数不变', d.get('light3') and d['light3']['act'] and d['light3']['act']['dur'] == 0.77 and d['light3']['act']['hitAt'] == 0.5 and d['light3']['act']['clip'] == 'Sword_Regular_C' and d['light3']['act']['clipTo'] == 1.17, d.get('light3', {}).get('act'))
    ok('abyss 连段能接上（comboStep 推进到 3 段）', all(k in d for k in ('light1', 'light2', 'light3')) and len({x[0] for x in snapA[:3]}) == 3,
       [x[0] for x in snapA])
    ik_ready = pg.evaluate('({hand: !!window.__abyssHero._ikHand, blade: !!window.__abyssHero._ikBlade, arm: +window.__abyssHero._armLen.toFixed(3), fore: +window.__abyssHero._foreLen.toFixed(3)})')
    ok('abyss 手腕双骨 IK 目标与骨长就绪', ik_ready['hand'] and ik_ready['blade'] and ik_ready['arm'] > 0.1 and ik_ready['fore'] > 0.1, ik_ready)
    ok('abyss 动捕片段 clip 被驱动', any(x[1]['clipName'] and x[1]['clipName'].startswith('Sword_Regular_') for x in snapA[:3]),
       [x[1]['clipName'] for x in snapA[:3]])
    wait_idle(2.0)

    # 重击
    park(); tick(0.05)
    wait_idle(2.5)
    sH = press_until('k', lambda q: q['act'] and q['act']['type'] == 'heavy')
    ok('abyss 重击参数不变', sH['act'] and sH['act']['type'] == 'heavy' and sH['act']['dur'] == 1.02 and sH['act']['hitAt'] == 0.51 and sH['act']['clip'] == 'Sword_Heavy_Combo' and sH['act']['clipFrom'] == 2.05 and sH['act']['clipTo'] == 3.78 and sH['act']['clipSpeed'] == 1.2,
       sH['act'])
    wait_idle(2.5)

    # 施法 Q / E / R
    park(); tick(0.05)
    pg.evaluate('window.__abyssHero.energy = 100; window.__abyssHero.stamina = 100')
    wait_idle(2.0)
    sQ = press_until('q', lambda q: q['act'] and q['act'].get('skill') == 'q')
    ok('abyss CAST_Q 参数不变', sQ['act'] and sQ['act']['type'] == 'cast' and sQ['act']['skill'] == 'q' and sQ['act']['dur'] == 0.38 and sQ['act']['hitAt'] == 0.15 and sQ['act']['clip'] == 'Spell_Simple_Shoot' and sQ['act']['clipTo'] == 0.5 and sQ['act']['clipSpeed'] == 1.32, sQ['act'])
    wait_idle(2.0)
    park()
    pg.evaluate('window.__abyssHero.stamina = 100')
    sE = press_until('e', lambda q: q['act'] and q['act'].get('skill') == 'e')
    ok('abyss CAST_E 参数不变', sE['act'] and sE['act']['type'] == 'cast' and sE['act']['skill'] == 'e' and sE['act']['dur'] == 0.72 and sE['act']['hitAt'] == 0.28 and sE['act']['clip'] == 'Sword_Regular_C' and sE['act']['clipFrom'] == 0.35 and sE['act']['clipTo'] == 0.95 and sE['act']['clipSpeed'] == 0.83, sE['act'])
    wait_idle(2.5)
    park()
    pg.evaluate('window.__abyssHero.energy = 100; window.__abyssHero.stamina = 100')
    sR = press_until('r', lambda q: q['act'] and q['act'].get('skill') == 'r')
    ok('abyss CAST_R 参数不变', sR['act'] and sR['act']['type'] == 'cast' and sR['act']['skill'] == 'r' and sR['act']['dur'] == 1.05 and sR['act']['hitAt'] == 0.38 and sR['act']['clip'] == 'Sword_Heavy_Combo' and sR['act']['clipFrom'] == 2.05 and sR['act']['clipTo'] == 3.78 and sR['act']['clipSpeed'] == 1.72, sR['act'])
    wait_idle(4.0)

    # 闪避
    park(); tick(0.05)
    wait_idle(3.0)
    p0 = hero_state()
    pg.evaluate('window.__abyssHero.stamina = 100')
    sD = press_until(' ', lambda q: q['act'] and q['act']['type'] == 'dodge')
    ok('abyss 闪避触发（Roll 片段 + clip 参数）', sD['act'] and sD['act']['type'] == 'dodge' and sD['act']['clip'] == 'Roll' and sD['act']['clipFrom'] == 0.08 and sD['act']['clipTo'] == 0.85 and sD['act']['clipSpeed'] == 1.7, sD['act'])
    wait_idle(2.0)

    # 受击反馈（真实 takeDamage 路径 + 受击片段）
    park(); tick(0.2, 0.02)
    wait_idle(1.0)
    pg.evaluate('window.__abyssHero.iframes = 0')
    p0 = hero_state()
    pg.evaluate('''(() => { const h = window.__abyssHero; const v = h.pos.clone(); v.z += 1; v.x += 0.2; return h.takeDamage(26, v); })()''')
    tick(0.04, 0.02)
    sHit = hero_state()
    ok('abyss 受击有反馈（掉血 + 受击片段）', sHit['hp'] < p0['hp'] and (sHit['clipName'] in ('Hit_Chest', 'Hit_Head', 'Hit_Knockback') or sHit['clipW'] > 0),
       {'hp': sHit['hp'], 'clip': sHit['clipName'], 'clipW': sHit['clipW']})
    wait_idle(2.0)

    # 手腕双骨 IK 轨迹在 clip 让位时的实际求解（验证新骨架下 IK 仍可驱动右手腕）
    ik2 = pg.evaluate('''(() => { const h = window.__abyssHero;
        if (h.act) { h.act = null; }
        if (h._activeClip) { h._activeClip.action.stop(); h._activeClip = null; }
        h._clipW = 0; h.tryLight(); if (h.act) h.act.t = 0.20; h._clipW = 0;
        if (h._activeClip) { h._activeClip.action.stop(); h._activeClip = null; }
        h._poseArms(0.016);
        const tgt = h._ikHand.clone();
        h.model.updateMatrixWorld(true);
        const hw = h.bones.rightHand.getWorldPosition(new (h.pos.constructor)());
        return { ik: !!h._ikPose, w: h._ikPose ? +h._ikPose.w.toFixed(2) : 0,
                 target: [ +tgt.x.toFixed(2), +tgt.y.toFixed(2), +tgt.z.toFixed(2) ],
                 hand: [ +hw.x.toFixed(2), +hw.y.toFixed(2), +hw.z.toFixed(2) ] };
      })()''')
    ok('abyss 手腕双骨 IK 轨迹可在新骨架生效', ik2['ik'] and ik2['w'] > 0, ik2)
    tick(0.1, 0.02)

    # 命中敌人：如果当前房间有敌人，贴近后出刀看掉血
    enemies = pg.evaluate('window.__abyss.enemies')
    hit_ok = False
    hit_detail = {'enemies': enemies[:2]}
    if enemies:
        e = enemies[0]
        pg.evaluate(f'''(() => {{ const h=window.__abyssHero; const e=window.__abyss.enemyList()[0]; h.pos.set(e.pos.x-1.6, 0, e.pos.z); h.facing=Math.atan2(e.pos.x-h.pos.x, e.pos.z-h.pos.z); h.root.rotation.y=h.facing; }})()''')
        hp_before = pg.evaluate('window.__abyss.enemyList()[0].hp')
        pg.keyboard.press('j'); time.sleep(0.08)
        tick(0.28, 0.02)
        hp_after = pg.evaluate('window.__abyss.enemyList()[0].hp')
        hit_ok = hp_after < hp_before
        hit_detail.update({'enemy': e['type'], 'hp': [hp_before, hp_after]})
    ok('abyss 出招命中敌人（hitAt 命中时刻）', hit_ok or len(enemies) == 0, hit_detail)

    print('BACKHILL pageerrors', errs[:5])
    print('ABYSS pageerrors', errs2[:5])
    b.close()

fails = [r for r in results if not r[1]]
print(f'\nSUMMARY {len(results)-len(fails)}/{len(results)} passed')
for r in fails:
    print('FAILED:', r[0], r[2])
