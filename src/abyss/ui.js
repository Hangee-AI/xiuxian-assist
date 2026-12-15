/* 心渊的 UI 层：纯 DOM，和 3D 分开。
 * 所有面板都挂在 #ui-root 下，避免和 canvas 抢事件。
 */
export class UI {
  constructor() {
    this.root = document.getElementById('ui-root');
    this.skillHandlers = {};
    this.build();
    // 嵌在后山秘境的 iframe 里时，「归」的落点是秘境，不是灵墟。
    let embedded = false;
    try {
      embedded = window.parent && window.parent !== window;
    } catch {
      embedded = false;
    }
    if (embedded) {
      const menu = this.q('#btn-return');
      const end = this.q('#btn-return-end');
      if (menu) menu.textContent = '归 秘 境';
      if (end) end.textContent = '归 秘 境';
    }
  }

  build() {
    this.root.innerHTML = `
      <div id="hud" class="hidden">
        <div id="fog-layer"></div>
        <div id="sense-layer"></div>
        <div class="hud-top">
          <div class="hud-left">
            <div class="hud-floor">
              <div class="layer-tag">心渊 · <span id="diff-tag">标准</span> · 第 <b id="layer-n">1</b><span id="layer-total"> / 8</span> 层</div>
              <div class="floor-track" id="floor-track"></div>
            </div>
            <div class="wave-tag" id="wave-tag">第一重</div>
          </div>
          <div class="hud-right">
            <div class="shard-tag">灵砂 <b id="shard-n">0</b></div>
            <div class="seal-tag"><span class="seal-dot"></span>道印 <b id="seal-n">0</b></div>
            <button id="btn-pause" class="round-btn" title="暂停（Esc）">止</button>
          </div>
        </div>

        <div id="boss-bar" class="hidden">
          <div class="boss-head"><span id="boss-name">无相心魔</span><em id="boss-phase">第一相</em></div>
          <div class="boss-track"><i id="boss-fill"></i></div>
          <div class="boss-posture" id="boss-posture"><i id="boss-posture-fill"></i></div>
        </div>

        <div class="hud-bottom">
          <div class="vitals">
            <div class="vital hp">
              <i id="hp-fill"></i>
              <span id="hp-text">120 / 120</span>
              <em>气血</em>
            </div>
            <div class="vital stam"><i id="stam-fill"></i><em>气力</em></div>
            <div class="vital energy" id="energy-wrap">
              <i id="energy-fill"></i>
              <em>剑意 <b id="energy-num">0</b></em>
            </div>
          </div>
          <div class="buff-row" id="buff-row"></div>
        </div>

        <div class="skill-dock" id="skill-dock">
          <button class="skill atk" data-k="attack"><b>J</b><span>挥剑</span></button>
          <button class="skill guard" data-k="guard"><b>L</b><span>格挡</span></button>
          <button class="skill dodge" data-k="dodge"><b>空格</b><span>闪身</span></button>
          <button class="skill" data-k="q"><b>Q</b><span>剑气斩</span><i class="cd" data-cd="q"></i></button>
          <button class="skill" data-k="e"><b>E</b><span>万剑归宗</span><i class="cd" data-cd="e"></i></button>
          <button class="skill ult" data-k="r"><b>R</b><span>心剑</span><i class="cd" data-cd="r"></i></button>
          <button class="skill sense" data-k="sense"><b>F</b><span>神识</span><i class="cd" data-cd="sense"></i></button>
          <button class="skill item" data-k="item"><b>H</b><span>丹药 <em id="item-n">1</em></span><i class="cd" data-cd="item"></i></button>
        </div>

        <div id="center-msg" class="center-msg"></div>
        <div id="toast" class="toast"></div>
        <div id="hint" class="hint">WASD 移动 · 左键 挥剑 · 右键 / L 格挡（举剑瞬间接刀可弹反，削破势） · 空格 闪身 · Q / E 术法</div>
        <div class="lock-tip" id="lock-tip">点击画面锁定视角</div>
        <div id="lowhp"></div>
        <div id="hit-dir"></div>
        <div id="hitmark"></div>
        <div id="combo"><b id="combo-n">0</b><span>连 斩</span></div>
        <div id="phase-flash"></div>
      </div>

      <div id="menu" class="screen">
        <div class="menu-inner">
          <div class="menu-kicker">灵墟 · 秘境独立篇</div>
          <h1 class="menu-title"><span>心</span><span class="fade">渊</span></h1>
          <div class="menu-sub">ABYSS OF THE HEART</div>
          <p class="menu-desc">山门之外是仙途，秘境之内是另一场生死。<br/>这里没有寿元、没有功德、没有外面的存档——只有你、剑，和越走越深的心魔。</p>
          <div class="resonance">
            <div class="res-kicker">灵墟共鸣 · 只读，不改外面的存档</div>
            <div class="res-title" id="res-title">凡身入渊</div>
            <div class="res-boons" id="res-boons"></div>
          </div>
          <div class="diff-row" id="diff-row"></div>
          <div class="menu-stats">
            <div><b id="m-layer">1</b><span>当前层</span></div>
            <div><b id="m-best">0</b><span>最高层</span></div>
            <div><b id="m-seals">0</b><span>道印</span></div>
          </div>
          <div class="upgrades" id="upgrade-list"></div>
          <div class="menu-actions">
            <button id="btn-start" class="big-btn">入 渊</button>
            <button id="btn-reset" class="ghost-btn">抹去道印</button>
            <button id="btn-return" class="ghost-btn">归 灵 墟</button>
          </div>
          <div class="menu-controls">
            <span>WASD 移动</span><span>鼠标 转视角</span><span>左键 连斩</span><span>K 重击</span><span>右键 / L 格挡</span><span>空格 闪身</span><span>Q / E / R 术法</span><span>H 服丹</span><span>F 神识</span>
          </div>
          <div class="menu-note">独立存档 · 独立生死 · 一点点回声会带回仙途</div>
        </div>
      </div>

      <div id="buff-screen" class="screen hidden">
        <div class="buff-inner">
          <div class="buff-kicker">劫 尽 · 心 印 现</div>
          <h2>择一枚心印</h2>
          <p>这一局只带得走一枚。</p>
          <div class="buff-cards" id="buff-cards"></div>
        </div>
      </div>

      <div id="path-screen" class="screen hidden">
        <div class="path-inner">
          <div class="path-kicker" id="path-kicker">第 1 层 · 已破</div>
          <h2>择 路</h2>
          <p id="path-desc">下一层，推哪扇门？</p>
          <div class="path-stats" id="path-stats"></div>
          <div class="path-cards" id="path-cards"></div>
        </div>
      </div>

      <div id="room-screen" class="screen hidden">
        <div class="room-inner">
          <div class="room-kicker" id="room-kicker">奇遇 · 心渊有灵</div>
          <h2 id="room-title">心渊有灵</h2>
          <p id="room-desc">一念之间。</p>
          <div class="room-cards" id="room-cards"></div>
          <button id="room-leave" class="ghost-btn hidden">离 去</button>
        </div>
      </div>

      <div id="end-screen" class="screen hidden">
        <div class="end-inner">
          <div class="end-kicker" id="end-kicker">道 陨</div>
          <h2 id="end-title">心渊吞了你</h2>
          <p id="end-desc">剑折了，念还在。</p>
          <div class="end-stats" id="end-stats"></div>
          <div class="end-reward" id="end-reward"></div>
          <div class="menu-actions">
            <button id="btn-again" class="big-btn">再 入</button>
            <button id="btn-home" class="ghost-btn">回到入口</button>
            <button id="btn-return-end" class="ghost-btn">归 灵 墟</button>
          </div>
        </div>
      </div>

      <div id="pause-screen" class="screen hidden">
        <div class="pause-inner">
          <div class="end-kicker">暂 止</div>
          <h2>心渊未散</h2>
          <div class="menu-actions">
            <button id="btn-resume" class="big-btn">继续</button>
            <button id="btn-restart" class="ghost-btn">重开此局</button>
            <button id="btn-quit" class="ghost-btn">离开心渊</button>
          </div>
          <p class="pause-tip">Esc 返回 · M 静音</p>
        </div>
      </div>

      <div id="loading" class="screen">
        <div class="loading-inner">
          <div class="loading-mark">渊</div>
          <div class="loading-title">正在入渊</div>
          <div class="loading-track"><i id="loading-fill"></i></div>
          <div class="loading-pct" id="loading-pct">0%</div>
          <div class="loading-tip">第一次进入需要载入 3D 世界与角色</div>
        </div>
      </div>

      <div id="cinema-top"></div>
      <div id="cinema-bottom"></div>
      <div id="hurt-flash"></div>
      <div id="scene-fade"></div>
      <div id="vignette"></div>
    `;

    this.el = {
      hud: this.q('#hud'),
      layer: this.q('#layer-n'),
      diffTag: this.q('#diff-tag'),
      diffRow: this.q('#diff-row'),
      wave: this.q('#wave-tag'),
      layerTotal: this.q('#layer-total'),
      floorTrack: this.q('#floor-track'),
      shardN: this.q('#shard-n'),
      seals: this.q('#seal-n'),
      hpFill: this.q('#hp-fill'),
      hpText: this.q('#hp-text'),
      stamFill: this.q('#stam-fill'),
      energyFill: this.q('#energy-fill'),
      energyNum: this.q('#energy-num'),
      energyWrap: this.q('#energy-wrap'),
      itemN: this.q('#item-n'),
      bossBar: this.q('#boss-bar'),
      bossFill: this.q('#boss-fill'),
      bossPhase: this.q('#boss-phase'),
      bossPosture: this.q('#boss-posture'),
      bossPostureFill: this.q('#boss-posture-fill'),
      center: this.q('#center-msg'),
      toast: this.q('#toast'),
      hint: this.q('#hint'),
      lockTip: this.q('#lock-tip'),
      lowhp: this.q('#lowhp'),
      hitDir: this.q('#hit-dir'),
      hitMark: this.q('#hitmark'),
      combo: this.q('#combo'),
      comboN: this.q('#combo-n'),
      phaseFlash: this.q('#phase-flash'),
      fogLayer: this.q('#fog-layer'),
      senseLayer: this.q('#sense-layer'),
      buffRow: this.q('#buff-row'),
      menu: this.q('#menu'),
      buffScreen: this.q('#buff-screen'),
      buffCards: this.q('#buff-cards'),
      pathScreen: this.q('#path-screen'),
      pathCards: this.q('#path-cards'),
      pathKicker: this.q('#path-kicker'),
      pathDesc: this.q('#path-desc'),
      pathStats: this.q('#path-stats'),
      roomScreen: this.q('#room-screen'),
      roomCards: this.q('#room-cards'),
      roomKicker: this.q('#room-kicker'),
      roomTitle: this.q('#room-title'),
      roomDesc: this.q('#room-desc'),
      roomLeave: this.q('#room-leave'),
      endScreen: this.q('#end-screen'),
      pauseScreen: this.q('#pause-screen'),
      loading: this.q('#loading'),
      loadingFill: this.q('#loading-fill'),
      loadingPct: this.q('#loading-pct'),
      hurt: this.q('#hurt-flash'),
      sceneFade: this.q('#scene-fade'),
      upgradeList: this.q('#upgrade-list'),
    };

    this.el.hud.classList.add('hidden');
    this.bindSkills();
    window.addEventListener('resize', () => this.checkTouch());
    this.checkTouch();
  }

  q(s) {
    return this.root.querySelector(s);
  }

  checkTouch() {
    if (
      matchMedia('(pointer: coarse)').matches ||
      'ontouchstart' in window ||
      new URLSearchParams(location.search).get('touch') === '1'
    ) {
      document.body.classList.add('touch');
    }
  }

  bindSkills() {
    this.el.hud.querySelectorAll('.skill').forEach((btn) => {
      const k = btn.dataset.k;
      if (k === 'guard') {
        // 格挡是按住：按下抬手，抬起收剑
        const down = (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.skillHandlers.guardStart?.();
        };
        const up = (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.skillHandlers.guardEnd?.();
        };
        btn.addEventListener('pointerdown', down);
        btn.addEventListener('pointerup', up);
        btn.addEventListener('pointercancel', up);
        btn.addEventListener('pointerleave', up);
        return;
      }
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const fn = this.skillHandlers[k];
        if (fn) fn();
      });
    });
  }

  onSkill(k, fn) {
    this.skillHandlers[k] = fn;
  }

  setPause(fn) {
    this.q('#btn-pause').addEventListener('click', fn);
  }

  showHUD(v) {
    this.el.hud.classList.toggle('hidden', !v);
  }

  setLayer(n, diffName = '') {
    this.el.layer.textContent = n;
    if (this.el.diffTag) this.el.diffTag.textContent = diffName || '标准';
    this.q('#m-layer').textContent = n;
  }

  /** 第 n / total 层 */
  setFloor(n, total) {
    this.el.layer.textContent = n;
    if (this.el.layerTotal) this.el.layerTotal.textContent = ` / ${total}`;
  }

  /** 塔层进度点：已过 = done，当前 = now，末端 = boss */
  setTower(n, total) {
    if (!this.el.floorTrack) return;
    let html = '';
    for (let i = 1; i <= total; i++) {
      const cls = i < n ? 'done' : i === n ? 'now' : '';
      html += `<i class="${cls}${i === total ? ' boss' : ''}"></i>`;
    }
    this.el.floorTrack.innerHTML = html;
  }

  setShards(n) {
    if (this.el.shardN) this.el.shardN.textContent = n;
  }

  pingShards() {
    const el = this.el.shardN;
    if (!el) return;
    el.classList.remove('ping');
    void el.offsetWidth;
    el.classList.add('ping');
  }

  setSeals(n) {
    this.el.seals.textContent = n;
  }

  /** 选门：options = [{ type, name, glyph, desc, tag }] */
  showPath(info, cb) {
    this.hideCenter();
    this.el.pathScreen.classList.remove('hidden');
    this.el.pathKicker.textContent = `第 ${info.floor} 层 · 已破`;
    this.el.pathDesc.textContent = info.desc || '下一层，推哪扇门？';
    if (this.el.pathStats) {
      this.el.pathStats.innerHTML = (info.stats || [])
        .map(
          (s) => `<span class="ps ${s.tone || ''}"><b>${s.label}</b><i>${s.value}</i></span>`
        )
        .join('');
    }
    this.el.pathCards.innerHTML = info.options
      .map(
        (o, i) => `<button class="door-card ${o.type}" data-i="${i}">
          <span class="door-glyph">${o.glyph}</span>
          <div class="door-body">
            <b>${o.name}</b>
            <em>${o.desc}</em>
            <div class="door-tags">
              <i>${o.tag}</i>
              ${o.loot ? `<i class="loot">${o.loot}</i>` : ''}
              ${o.risk ? `<i class="risk">${o.risk}</i>` : ''}
            </div>
          </div>
          <span class="door-key">${i + 1}</span>
        </button>`
      )
      .join('');
    this.el.pathCards.querySelectorAll('.door-card').forEach((btn) => {
      btn.addEventListener('click', () => cb(info.options[Number(btn.dataset.i)]));
    });
  }

  hidePath() {
    this.el.pathScreen.classList.add('hidden');
  }

  /** 通用房间面板：奇遇 / 秘宝 / 打坐 / 鬼市 */
  showRoom(info, cb) {
    this.hideCenter();
    this.el.roomScreen.classList.remove('hidden');
    this.el.roomKicker.textContent = info.kicker || '';
    this.el.roomTitle.textContent = info.title || '';
    this.el.roomDesc.textContent = info.desc || '';
    this.el.roomCards.dataset.count = String((info.cards || []).length);
    this.el.roomCards.innerHTML = (info.cards || [])
      .map(
        (o, i) => `<button class="room-card ${o.rarity || ''} ${o.type || ''}" data-i="${i}" ${o.disabled ? 'disabled' : ''}>
          <span class="room-glyph">${o.glyph || '·'}</span>
          <b>${o.name}</b>
          <em>${o.desc || ''}</em>
          ${o.note ? `<i>${o.note}</i>` : ''}
          <span class="room-key">${i + 1}</span>
        </button>`
      )
      .join('');
    this.el.roomCards.querySelectorAll('.room-card').forEach((btn) => {
      btn.addEventListener('click', () => cb({ index: Number(btn.dataset.i) }));
    });
    const leave = info.leave;
    this.el.roomLeave.classList.toggle('hidden', !leave);
    if (leave) {
      this.el.roomLeave.textContent = leave.label || '离 去';
      this.el.roomLeave.onclick = () => cb({ leave: true });
    }
  }

  hideRoom() {
    this.el.roomScreen.classList.add('hidden');
  }

  setWave(text) {
    this.el.wave.textContent = text;
  }

  setVitals(p) {
    const hp = Math.max(0, p.hp);
    const pct = Math.max(0, Math.min(1, hp / p.maxHp));
    this.el.hpFill.style.width = pct * 100 + '%';
    this.el.hpFill.classList.toggle('low', pct < 0.3);
    this.el.hpText.textContent = `${Math.ceil(hp)} / ${Math.round(p.maxHp)}`;
    this.el.stamFill.style.width = Math.max(0, Math.min(1, p.stamina / p.maxStamina)) * 100 + '%';
    this.el.energyFill.style.width = Math.min(100, p.energy) + '%';
    this.el.energyNum.textContent = Math.floor(p.energy);
    this.el.energyWrap.classList.toggle('full', p.energy >= 100);
  }

  _cdText(cd) {
    if (cd <= 0.05) return '';
    return cd >= 10 ? String(Math.round(cd)) : cd.toFixed(1);
  }

  /** 丹药数量：0 时按钮压暗，玩家一眼能看出还有没有药 */
  setItems(n) {
    if (!this.el.itemN) return;
    this.el.itemN.textContent = n;
    const btn = this.el.itemN.closest('.skill');
    if (btn) btn.classList.toggle('empty', n <= 0);
  }

  setCooldowns(p) {
    for (const k of ['q', 'e', 'r']) {
      const el = this.q(`[data-cd="${k}"]`);
      if (!el) continue;
      const total = k === 'q' ? 3.2 * p.mods.cd : k === 'e' ? 8.5 * p.mods.cd : 0.5;
      const cd = p.cooldowns[k] || 0;
      const pct = cd > 0 ? Math.min(1, cd / total) : 0;
      el.style.height = pct * 100 + '%';
      const btn = el.parentElement;
      btn.classList.toggle('cooling', cd > 0);
      btn.classList.toggle('ready', k === 'r' && p.energy >= 100);
      // 心剑不靠冷却，靠剑意；其余显示剩余秒数
      const text = k === 'r' && p.energy < 100 ? Math.floor(p.energy) + '%' : this._cdText(cd);
      if (btn.dataset.cdtext !== text) btn.dataset.cdtext = text;
    }
  }

  setSense(on) {
    if (this.el.senseLayer) this.el.senseLayer.classList.toggle('on', !!on);
  }

  setFog(on) {
    if (this.el.fogLayer) this.el.fogLayer.classList.toggle('on', !!on);
  }

  setSenseCooldown(cd, total, active) {
    const el = this.q('[data-cd="sense"]');
    if (!el) return;
    const pct = cd > 0 && total > 0 ? Math.min(1, cd / total) : 0;
    el.style.height = pct * 100 + '%';
    const btn = el.parentElement;
    btn.classList.toggle('cooling', cd > 0);
    btn.classList.toggle('active', !!active);
    const text = this._cdText(cd);
    if (btn.dataset.cdtext !== text) btn.dataset.cdtext = text;
  }

  showBoss(name, pct, phase, posture = 0, broken = false) {
    this.el.bossBar.classList.remove('hidden');
    this.q('#boss-name').textContent = name;
    this.el.bossFill.style.width = Math.max(0, Math.min(1, pct)) * 100 + '%';
    this.el.bossPhase.textContent = phase === 2 ? '第二相' : '第一相';
    this.el.bossPhase.classList.toggle('rage', phase === 2);
    // 金色破势槽：满了进入闪烁，提示“现在可以处决”
    const p = Math.max(0, Math.min(1, posture));
    if (this.el.bossPostureFill) this.el.bossPostureFill.style.width = p * 100 + '%';
    if (this.el.bossPosture) this.el.bossPosture.classList.toggle('broken', !!broken);
  }

  hideBoss() {
    this.el.bossBar.classList.add('hidden');
  }

  center(text, sub = '', ms = 1800, cls = '') {
    this.el.center.classList.remove('exec');
    if (cls) this.el.center.classList.add(cls);
    this.el.center.innerHTML = `<b>${text}</b>${sub ? `<span>${sub}</span>` : ''}`;
    this.el.center.classList.add('show');
    clearTimeout(this._centerT);
    this._centerT = setTimeout(() => {
      this.el.center.classList.remove('show');
      this.el.center.classList.remove('exec');
    }, ms);
  }

  hideCenter() {
    clearTimeout(this._centerT);
    this.el.center.classList.remove('show');
    this.el.center.classList.remove('exec');
  }

  toast(text, ms = 1500) {
    this.el.toast.textContent = text;
    this.el.toast.classList.add('show');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => this.el.toast.classList.remove('show'), ms);
  }

  setHint(text) {
    this.el.hint.textContent = text;
  }

  showLockTip(v) {
    this.el.lockTip.classList.toggle('show', v);
  }

  hurtFlash() {
    this.el.hurt.classList.remove('flash');
    void this.el.hurt.offsetWidth;
    this.el.hurt.classList.add('flash');
  }

  /** 换层：从黑里淡出来，让“下潜”有一下呼吸 */
  floorFade(dur = 720) {
    const el = this.el.sceneFade;
    if (!el) return;
    el.style.transition = 'none';
    el.style.opacity = '1';
    void el.offsetWidth;
    el.style.transition = `opacity ${dur}ms ease-out`;
    el.style.opacity = '0';
  }

  clearFade() {
    const el = this.el.sceneFade;
    if (!el) return;
    el.style.transition = 'none';
    el.style.opacity = '0';
  }

  /** Boss 开场：压黑边、收 HUD，把注意力全交给镜头 */
  cinema(on) {
    document.body.classList.toggle('cinema', !!on);
  }

  /** 来袭方向：rad 为相对镜头正前方的夹角（0 = 正前） */
  hitFrom(rad) {
    const deg = (rad * 180) / Math.PI;
    this.el.hitDir.style.setProperty('--a', deg.toFixed(1) + 'deg');
    this.el.hitDir.classList.remove('show');
    void this.el.hitDir.offsetWidth;
    this.el.hitDir.classList.add('show');
    clearTimeout(this._hitDirT);
    this._hitDirT = setTimeout(() => this.el.hitDir.classList.remove('show'), 320);
  }

  hitMark(crit = false) {
    this.el.hitMark.classList.remove('show', 'crit');
    void this.el.hitMark.offsetWidth;
    this.el.hitMark.classList.toggle('crit', !!crit);
    this.el.hitMark.classList.add('show');
  }

  setCombo(n) {
    this.el.comboN.textContent = n;
    this.el.combo.classList.toggle('show', n >= 2);
  }

  setLowHp(on) {
    this.el.lowhp.classList.toggle('on', !!on);
  }

  phaseFlash() {
    this.el.phaseFlash.classList.remove('show');
    void this.el.phaseFlash.offsetWidth;
    this.el.phaseFlash.classList.add('show');
  }

  setBuffs(list) {
    this.el.buffRow.innerHTML = list
      .map((b) => `<span class="buff-chip" title="${b.desc}"><b>${b.glyph}</b>${b.name}${b.stack > 1 ? ` ×${b.stack}` : ''}</span>`)
      .join('');
  }

  loading(p) {
    const pct = Math.max(0, Math.min(1, p));
    this.el.loadingFill.style.width = pct * 100 + '%';
    this.el.loadingPct.textContent = Math.round(pct * 100) + '%';
  }

  hideLoading() {
    this.el.loading.classList.add('hidden');
  }

  showMenu(meta, rec, diffs, upgrades, handlers, resonance = null) {
    this.el.menu.classList.remove('hidden');
    this.el.loading.classList.add('hidden');
    this.q('#m-layer').textContent = rec.layer;
    this.q('#m-best').textContent = rec.best;
    this.q('#m-seals').textContent = meta.seals;

    const res = resonance || { title: '凡身入渊', boons: [] };
    this.q('#res-title').textContent = res.title;
    this.q('#res-boons').innerHTML = res.boons.length
      ? res.boons.map((b) => `<span><b>${b.name}</b>${b.desc}</span>`).join('')
      : '<span>尚未在灵墟留下灵根与剑意。</span>';

    this.el.diffRow.innerHTML = diffs
      .map((d) => {
        const layer = Math.max(1, Number(meta.layers?.[d.id]) || 1);
        const best = Math.max(0, Number(meta.bests?.[d.id]) || 0);
        const clears = Math.max(0, Number(meta.clears?.[d.id]) || 0);
        return `<button class="diff-btn ${meta.diff === d.id ? 'on' : ''}" data-d="${d.id}">
          <b>${d.name}</b>
          <span>${d.sub}</span>
          <em>第 ${layer} 层 · 最高 ${best}${clears ? ` · 通 ${clears}` : ''}</em>
        </button>`;
      })
      .join('');
    this.el.diffRow.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.addEventListener('click', () => handlers.onDiff(btn.dataset.d));
    });

    this.el.upgradeList.innerHTML = upgrades
      .map((u) => {
        const lv = meta.upgrades[u.id] || 0;
        const max = lv >= u.max;
        const cost = max ? 0 : u.cost(lv);
        const afford = meta.seals >= cost;
        const dots = Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('');
        return `<button class="upgrade ${max ? 'maxed' : ''}" data-u="${u.id}" ${max || !afford ? 'disabled' : ''}>
          <div class="up-head"><b>${u.name}</b><span>${max ? '圆满' : cost + ' 道印'}</span></div>
          <div class="up-desc">${u.desc}</div>
          <div class="up-dots">${dots}</div>
        </button>`;
      })
      .join('');
    this.el.upgradeList.querySelectorAll('.upgrade').forEach((btn) => {
      btn.addEventListener('click', () => handlers.onUpgrade(btn.dataset.u));
    });
    this.q('#btn-start').onclick = handlers.onStart;
    this.q('#btn-reset').onclick = handlers.onReset;
    this.q('#btn-return').onclick = handlers.onReturn;
  }

  hideMenu() {
    this.el.menu.classList.add('hidden');
  }

  showBuff(choices, cb) {
    this.el.buffScreen.classList.remove('hidden');
    this.el.buffCards.innerHTML = choices
      .map(
        (c, i) => `<button class="buff-card ${c.rarity}" data-i="${i}">
          <span class="buff-glyph">${c.glyph}</span>
          <b>${c.name}</b>
          <em>${c.desc}</em>
          <i class="buff-key">${i + 1}</i>
        </button>`
      )
      .join('');
    this.el.buffCards.querySelectorAll('.buff-card').forEach((btn) => {
      btn.addEventListener('click', () => cb(choices[Number(btn.dataset.i)]));
    });
  }

  hideBuff() {
    this.el.buffScreen.classList.add('hidden');
  }

  showEnd(info) {
    this.el.endScreen.classList.remove('hidden');
    this.el.endScreen.classList.toggle('win', !!info.victory);
    this.q('#end-kicker').textContent = info.victory ? '破 渊' : '道 陨';
    this.q('#end-title').textContent = info.victory ? '你走出了这一层' : '心渊吞了你';
    this.q('#end-desc').textContent = info.victory ? '心魔散尽，前路更深。' : '剑折了，念还在。道印会记得你来过。';
    this.q('#end-stats').innerHTML = info.stats
      .map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`)
      .join('');
    const out = info.outer;
    /* 战利品也要让玩家看见：这些兽血/兽皮/兽骨领回灵墟后，能在百宝阁折成灵石。 */
    const LOOT_NAME = { herb: '药', charm: '符', pill: '丹', blood: '兽血', hide: '兽皮', bone: '兽骨' };
    const lootLine = out && out.items
      ? Object.keys(out.items)
          .filter((k) => out.items[k] > 0)
          .map((k) => `${LOOT_NAME[k] || k} +${out.items[k]}`)
          .join(' · ')
      : '';
    const hasOuter = out && (out.lingshi > 0 || out.wu > 0 || lootLine);
    const outerLine = hasOuter
      ? `<em>带回 · ${[
          out.lingshi ? `灵石 +${out.lingshi}` : '',
          out.wu ? `悟 +${out.wu}` : '',
          lootLine,
        ]
          .filter(Boolean)
          .join(' · ')}${out.capped ? '（本周已满）' : ''}</em>`
      : `<em>${info.victory ? '这一趟没能再带回什么' : '这一趟没能带回什么'}</em>`;
    this.q('#end-reward').innerHTML = `<span>道印</span><b>+${info.seals}</b>${outerLine}`;
    this.q('#btn-again').onclick = info.onAgain;
    this.q('#btn-home').onclick = info.onHome;
    this.q('#btn-return-end').onclick = info.onReturn;
  }

  hideEnd() {
    this.el.endScreen.classList.add('hidden');
  }

  showPause(handlers) {
    this.el.pauseScreen.classList.remove('hidden');
    this.q('#btn-resume').onclick = handlers.onResume;
    this.q('#btn-restart').onclick = handlers.onRestart;
    this.q('#btn-quit').onclick = handlers.onQuit;
  }

  hidePause() {
    this.el.pauseScreen.classList.add('hidden');
  }

  hideAllScreens() {
    this.el.menu.classList.add('hidden');
    this.el.buffScreen.classList.add('hidden');
    this.el.pathScreen.classList.add('hidden');
    this.el.roomScreen.classList.add('hidden');
    this.el.endScreen.classList.add('hidden');
    this.el.pauseScreen.classList.add('hidden');
  }
}
