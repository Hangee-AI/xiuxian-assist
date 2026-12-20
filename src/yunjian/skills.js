/* 灵墟山 · 五技能（R-22 v2 B5）
 * 由 src/petal3d/skills.js 迁入并按世界坐标改造（原版沿用渲染空间原点偏移）：
 *   九剑（1 / Z）：九口飞剑扇形齐射；另支持 Digit1 别名
 *   斩空诀（2 / X）：46m 直线斩击 + 短促突进
 *   七十二剑（3 / V）：剑阵环绕 6s，每 0.24s 范围判定
 *   翻天印（4 / B）：范围镇压 / 击飞 + 浅坑
 *   万剑归一（5 / N）：四方剑雨收束 + 4 波范围命中
 * 键位与触控按钮沿用 R-21 J4 已验收那套（Z X V B N + data-skill 五按钮）；1–5 为新增别名。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { glowTexture, runeTexture, beamTexture } from './fx.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeIn = (t) => Math.pow(clamp(t, 0, 1), 2.4);

/* R-23 C1：逐技能前摇（windup，秒）+ 持续/冷却口径。
 * 前摇期间只出「起手」聚气与按钮高亮，到点才真正出招；五技能均给可见反馈。 */
export const SKILLS = [
  { id: 'nine', name: '九剑', key: 'KeyZ', keyLabel: 'Z', digit: 'Digit1', cd: 2.2, windup: 0.10, effectDur: 1.15, color: 0xffe2a0, touch: 'nine' },
  { id: 'slash', name: '斩空诀', key: 'KeyX', keyLabel: 'X', digit: 'Digit2', cd: 3.0, windup: 0.12, effectDur: 0.36, color: 0xa9e2ff, touch: 'slash' },
  { id: 'orbit', name: '七十二剑', key: 'KeyV', keyLabel: 'V', digit: 'Digit3', cd: 10.0, windup: 0.18, effectDur: 6.0, color: 0x9fe8d8, touch: 'orbit' },
  { id: 'seal', name: '翻天印', key: 'KeyB', keyLabel: 'B', digit: 'Digit4', cd: 7.0, windup: 0.14, effectDur: 1.8, impactDelay: 0.36, color: 0xffb066, touch: 'seal' },
  { id: 'rain', name: '万剑归一', key: 'KeyN', keyLabel: 'N', digit: 'Digit5', cd: 24.0, windup: 0.30, effectDur: 3.1, impactDelay: 0.95, color: 0xffd0e0, touch: 'rain' },
];

function swordGeometry() {
  const blade = new THREE.ConeGeometry(0.13, 1.9, 4).rotateX(Math.PI / 2).translate(0, 0, 1.05);
  const guard = new THREE.BoxGeometry(0.58, 0.1, 0.14).translate(0, 0, 0.06);
  const hilt = new THREE.CylinderGeometry(0.055, 0.065, 0.46, 5).rotateX(Math.PI / 2).translate(0, 0, -0.2);
  return mergeGeometries([blade, guard, hilt]);
}

export class Skills {
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.destruction = opts.destruction;
    this.surfaceAt = opts.surfaceAt;
    this.onCast = opts.onCast || (() => {});
    this.onHit = opts.onHit || (() => {});
    this.onBlocked = opts.onBlocked || (() => {});
    this.low = !!opts.low;
    this.time = 0;
    this.casts = 0;
    this.hits = 0;
    this.lastSkill = '';
    this.lastBlocked = null;
    this.lastHitAt = 0;

    this.cds = {};
    this.windups = {};
    this.pending = new Map();
    this.readyAt = {};
    this.wasCooling = {};
    this.readyTimers = {};
    for (const s of SKILLS) {
      this.cds[s.id] = 0;
      this.windups[s.id] = 0;
      this.wasCooling[s.id] = false;
    }

    this.root = new THREE.Group();
    scene.add(this.root);

    const swordGeo = swordGeometry();
    const mkMat = (color, emissive) =>
      new THREE.MeshStandardMaterial({ color, metalness: 0.78, roughness: 0.28, emissive, emissiveIntensity: 1.15, flatShading: true });
    this.matNine = mkMat(0xd6ecff, 0x3a7ca8);
    this.matOrbit = mkMat(0xb8f4e6, 0x2a8f7a);
    this.matRain = mkMat(0xfff0d0, 0x9a6a2a);

    this.nineN = 9;
    this.nineMesh = new THREE.InstancedMesh(swordGeo, this.matNine, this.nineN);
    this.nineMesh.frustumCulled = false;
    this.nineMesh.visible = false;
    this.root.add(this.nineMesh);
    this.nine = [];
    for (let i = 0; i < this.nineN; i++) this.nine.push({ active: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0 });

    this.orbitN = 72;
    this.orbitMesh = new THREE.InstancedMesh(swordGeo, this.matOrbit, this.orbitN);
    this.orbitMesh.frustumCulled = false;
    this.orbitMesh.visible = false;
    this.root.add(this.orbitMesh);
    this.orbit = { active: false, t: 0, dur: 6.0, tick: 0 };

    this.slashGeo = new THREE.BoxGeometry(0.42, 0.42, 46);
    this.slashMat = new THREE.MeshBasicMaterial({ color: 0xb9ecff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    this.slashFx = { active: false, t: 0, dur: 0.36, mesh: null, glow: null };
    this.dash = { active: false, t: 0, dur: 0.16, dir: new THREE.Vector3() };

    this.glowTex = glowTexture();
    this.beamTex = beamTexture();
    this.runeTex = runeTexture();

    this.sealFx = { active: false, t: 0, dur: 1.8, hit: false, x: 0, z: 0, gy: 0 };
    this.buildSeal();

    this.rainN = 72;
    this.rainMesh = new THREE.InstancedMesh(swordGeo, this.matRain, this.rainN);
    this.rainMesh.frustumCulled = false;
    this.rainMesh.visible = false;
    this.root.add(this.rainMesh);
    this.rainFx = { active: false, t: 0, dur: 3.1, x: 0, z: 0, gy: 0, wave: 0, items: [] };
    this.buildRainFx();

    /* 起手聚气环：前摇期间在身前亮起，给「按到了/正在起手」的明确视觉反馈。 */
    this.chargeRing = new THREE.Mesh(
      new THREE.RingGeometry(1.0, 1.22, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
    );
    this.chargeRing.visible = false;
    this.root.add(this.chargeRing);
    this.chargeGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffe2a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    );
    this.chargeGlow.visible = false;
    this.root.add(this.chargeGlow);

    this.dummy = new THREE.Object3D();
    this.qTmp = new THREE.Quaternion();
    this.vTmp = new THREE.Vector3();
    this.vTmp2 = new THREE.Vector3();
    this.zeroM = new THREE.Matrix4().makeScale(0, 0, 0);

    this.buttons = new Map();
    for (const s of SKILLS) {
      const el = document.querySelector(`[data-skill="${s.id}"]`);
      if (el) {
        this.buttons.set(s.id, el);
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (opts.canCast && !opts.canCast()) return;
          this.trigger(s.id);
          el.classList.add('active');
          setTimeout(() => el.classList.remove('active'), 160);
        });
      }
    }
  }

  buildSeal() {
    const g = new THREE.Group();
    g.visible = false;
    this.root.add(g);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(11, 1.8, 11),
      new THREE.MeshStandardMaterial({ color: 0x8a3b2c, metalness: 0.55, roughness: 0.36, emissive: 0x5a1d10, emissiveIntensity: 1.1, flatShading: true })
    );
    g.add(body);
    const gold = new THREE.MeshStandardMaterial({ color: 0xf0c982, metalness: 0.7, roughness: 0.3, emissive: 0x8a5a1c, emissiveIntensity: 1.2, flatShading: true });
    for (const s of [-1, 1]) {
      const barX = new THREE.Mesh(new THREE.BoxGeometry(12, 0.5, 0.8), gold);
      barX.position.set(0, 0.95, s * 5.1);
      g.add(barX);
      const barZ = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 12), gold);
      barZ.position.set(s * 5.1, 0.95, 0);
      g.add(barZ);
    }
    const top = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.6, 8.5), new THREE.MeshStandardMaterial({ color: 0x5a241c, roughness: 0.5, metalness: 0.4, flatShading: true }));
    top.position.y = 1.25;
    g.add(top);
    const runeMat = new THREE.MeshBasicMaterial({ map: this.runeTex, color: 0xffd28a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const rune = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 8.4), runeMat);
    rune.rotation.x = -Math.PI / 2;
    rune.position.y = -0.98;
    g.add(rune);
    const runeTop = rune.clone();
    runeTop.position.y = 1.6;
    runeTop.rotation.x = Math.PI / 2;
    g.add(runeTop);
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(7.5, 9.5, 46, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffb066, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
    );
    g.add(pillar);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1, 1.35, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
    );
    this.root.add(ring);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffc27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    );
    this.root.add(glow);
    this.sealObj = { g, body, pillar, ring, glow, runeMat, bodyMat: body.material };
  }

  buildRainFx() {
    const g = new THREE.Group();
    g.visible = false;
    this.root.add(g);
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(7, 11, 76, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe4b0, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
    );
    pillar.position.y = 38;
    g.add(pillar);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1, 1.3, 44).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffe8b8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
    );
    this.root.add(ring);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffe6b0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    );
    this.root.add(glow);
    this.rainObj = { g, pillar, ring, glow };
  }

  trigger(id, flightIn) {
    const def = SKILLS.find((s) => s.id === id);
    if (!def) return false;
    if (this.cds[id] > 0 || this.pending.has(id)) {
      this.lastBlocked = { id, cd: +this.cds[id].toFixed(2), windup: this.pending.has(id) };
      this.onBlocked(def, this.cds[id], this.pending.has(id));
      return false;
    }
    const flight = flightIn || this.flight;
    if (!flight) return false;
    this.flight = flight;
    this.cds[id] = def.cd;
    this.casts++;
    this.lastSkill = id;
    this.onCast(def);
    const w = Math.max(0, Number(def.windup) || 0);
    if (w > 0) {
      this.pending.set(id, { t: 0, dur: w });
      this.windups[id] = w;
    } else {
      this.launch(id, flight);
    }
    return true;
  }

  launch(id, flight) {
    this.windups[id] = 0;
    if (id === 'nine') this.castNine(flight);
    else if (id === 'slash') this.castSlash(flight);
    else if (id === 'orbit') this.castOrbit(flight);
    else if (id === 'seal') this.castSeal(flight);
    else if (id === 'rain') this.castRain(flight);
  }

  updateCharge(dt, flight) {
    let any = false;
    let nextId = null;
    for (const [id, p] of this.pending) {
      p.t += dt;
      this.windups[id] = Math.max(0, p.dur - p.t);
      if (p.t >= p.dur) {
        this.pending.delete(id);
        this.launch(id, flight);
      } else {
        any = true;
        if (!nextId) nextId = id;
      }
    }
    const ring = this.chargeRing;
    const glow = this.chargeGlow;
    if (!any) {
      ring.visible = false;
      glow.visible = false;
      ring.material.opacity = 0;
      glow.material.opacity = 0;
      return;
    }
    const def = SKILLS.find((s) => s.id === nextId);
    const w = this.windups[nextId] || 0;
    const total = Math.max(0.05, def?.windup || 0.1);
    const k = 1 - clamp(w / total, 0, 1);
    const wx = flight.pos.x + flight.fwd.x * 3.4;
    const wy = flight.pos.y + flight.fwd.y * 3.4;
    const wz = flight.pos.z + flight.fwd.z * 3.4;
    ring.visible = true;
    glow.visible = true;
    ring.position.set(wx, wy, wz);
    ring.scale.setScalar(1.0 + k * 2.6);
    ring.material.color.setHex(def?.color || 0xffe2a0);
    ring.material.opacity = 0.25 + 0.65 * k;
    glow.position.set(wx, wy, wz);
    glow.material.color.setHex(def?.color || 0xffe2a0);
    glow.material.opacity = 0.25 + 0.55 * k;
    glow.scale.setScalar(6 + k * 8);
  }

  castNine(flight) {
    const f = flight.fwd;
    const right = this.vTmp.set(Math.cos(flight.yaw), 0, -Math.sin(flight.yaw)).normalize();
    for (let i = 0; i < this.nineN; i++) {
      const s = this.nine[i];
      const k = (i - 4) / 4;
      const dir = this.vTmp2.copy(f).addScaledVector(right, k * 0.52).add(new THREE.Vector3(0, ((i % 3) - 1) * 0.06, 0)).normalize();
      s.active = true;
      s.pos.copy(flight.pos).addScaledVector(f, 2.4).addScaledVector(right, k * 1.6);
      s.vel.copy(dir).multiplyScalar(74);
      s.life = 1.15;
    }
    this.nineMesh.visible = true;
  }

  castSlash(flight) {
    const origin = flight.pos.clone();
    const dir = flight.fwd.clone().normalize();
    const end = origin.clone().addScaledVector(dir, 46);
    const hits = this.destruction ? this.destruction.hitSegment(origin, end, 4.5, 2.2, { vertical: 5 }) : [];
    this.dash.active = true;
    this.dash.t = this.dash.dur;
    this.dash.dir.copy(dir);
    if (!this.slashFx.mesh) {
      const m = new THREE.Mesh(this.slashGeo, this.slashMat.clone());
      this.root.add(m);
      this.slashFx.mesh = m;
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.glowTex, color: 0xa9e2ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
      );
      this.root.add(glow);
      this.slashFx.glow = glow;
    }
    const mid = origin.clone().add(end).multiplyScalar(0.5);
    this.slashFx.origin = origin.clone();
    this.slashFx.mid = mid;
    this.slashFx.dir = dir.clone();
    this.slashFx.end = end.clone();
    this.slashFx.len = 46;
    this.slashFx.t = 0;
    this.slashFx.active = true;
    this.slashFx.mesh.visible = true;
    this.slashFx.mesh.material.opacity = 0.92;
    this.slashFx.glow.visible = true;
    this.slashFx.glow.position.set(end.x, end.y, end.z);
    this.slashFx.glow.scale.set(12, 12, 1);
    if (hits.length) this.reportHit(SKILLS[1], hits, end);
  }

  castOrbit(flight) {
    this.orbit.active = true;
    this.orbit.t = 0;
    this.orbit.tick = 0;
    this.orbitMesh.visible = true;
  }

  castSeal(flight) {
    const f = flight.fwd;
    const hl = Math.hypot(f.x, f.z) || 1;
    const tx = flight.pos.x + (f.x / hl) * 22;
    const tz = flight.pos.z + (f.z / hl) * 22;
    const gy = this.surfaceAt(tx, tz);
    const fx = this.sealFx;
    fx.active = true;
    fx.t = 0;
    fx.hit = false;
    fx.x = tx;
    fx.z = tz;
    fx.gy = gy;
    this.sealObj.g.visible = true;
    this.sealObj.ring.material.opacity = 0.5;
    this.sealObj.glow.material.opacity = 0;
    this.sealObj.pillar.material.opacity = 0.12;
  }

  castRain(flight) {
    const f = flight.fwd;
    const hl = Math.hypot(f.x, f.z) || 1;
    const tx = flight.pos.x + (f.x / hl) * 18;
    const tz = flight.pos.z + (f.z / hl) * 18;
    const gy = this.surfaceAt(tx, tz);
    const fx = this.rainFx;
    fx.active = true;
    fx.t = 0;
    fx.wave = 0;
    fx.x = tx;
    fx.z = tz;
    fx.x0 = tx;
    fx.z0 = tz;
    fx.gy = gy;
    fx.items.length = 0;
    const N = this.rainN;
    const yaw = Math.atan2(f.x, f.z);
    for (let i = 0; i < N; i++) {
      const front = i < N * 0.82;
      const a = front ? yaw + (i / (N * 0.82) - 0.5) * 2.5 + Math.sin(i * 12.9) * 0.16 : yaw + Math.PI + ((i - N * 0.82) / (N * 0.18)) * 1.8;
      const r = 12 + (i % 6) * 4.5 + Math.sin(i * 3.1) * 2.5;
      const h = 7 + (i % 6) * 3.0;
      fx.items.push({
        sx: tx + Math.sin(a) * r,
        sy: gy + h,
        sz: tz + Math.cos(a) * r,
        tx: tx + Math.cos(i * 2.3) * (2 + (i % 5) * 1.3),
        tz: tz + Math.sin(i * 2.3) * (2 + (i % 5) * 1.3),
        delay: (i % 12) * 0.07 + (i % 3) * 0.05,
        dur: 1.0 + (i % 5) * 0.08,
      });
    }
    this.rainMesh.visible = true;
    this.rainObj.g.visible = true;
    this.rainObj.pillar.material.opacity = 0.13;
    this.rainObj.glow.material.opacity = 0.25;
    this.rainObj.glow.scale.set(44, 44, 1);
    this.rainObj.ring.material.opacity = 0;
  }

  reportHit(def, hits, point) {
    if (!hits || !hits.length) return;
    this.hits += hits.length;
    this.lastHitAt = this.time;
    this.onHit({ def, hits, x: point?.x ?? hits[0].x, y: point?.y ?? hits[0].y, z: point?.z ?? hits[0].z });
  }

  update(dt, flight, time) {
    this.flight = flight;
    this.time = time;
    for (const s of SKILLS) {
      if (this.cds[s.id] > 0) this.cds[s.id] = Math.max(0, this.cds[s.id] - dt);
    }
    this.updateCharge(dt, flight);
    this.updateNine(dt, flight);
    this.updateSlash(dt, flight);
    this.updateOrbit(dt, flight, time);
    this.updateSeal(dt, flight, time);
    this.updateRain(dt, flight, time);
    this.updateButtons();
  }

  updateNine(dt, flight) {
    let any = false;
    const d = this.dummy;
    for (let i = 0; i < this.nineN; i++) {
      const s = this.nine[i];
      if (!s.active) {
        this.nineMesh.setMatrixAt(i, this.zeroM);
        continue;
      }
      any = true;
      s.life -= dt;
      s.pos.addScaledVector(s.vel, dt);
      const gy = this.surfaceAt(s.pos.x, s.pos.z);
      let hits = [];
      if (this.destruction) {
        hits = this.destruction.hitSphere(s.pos.x, s.pos.y, s.pos.z, 1.9, 1.2, { vertical: 5, max: 2, dir: s.vel });
      }
      if (hits.length) {
        this.reportHit(SKILLS[0], hits, s.pos);
        s.active = false;
        this.nineMesh.setMatrixAt(i, this.zeroM);
        continue;
      }
      if (s.life <= 0 || s.pos.y < gy - 2) {
        s.active = false;
        this.nineMesh.setMatrixAt(i, this.zeroM);
        continue;
      }
      d.position.set(s.pos.x, s.pos.y, s.pos.z);
      d.lookAt(s.pos.x + s.vel.x, s.pos.y + s.vel.y, s.pos.z + s.vel.z);
      d.scale.setScalar(2.8);
      d.updateMatrix();
      this.nineMesh.setMatrixAt(i, d.matrix);
    }
    this.nineMesh.instanceMatrix.needsUpdate = true;
    if (!any) this.nineMesh.visible = false;
  }

  updateSlash(dt, flight) {
    if (this.dash.active) {
      const step = Math.min(dt, this.dash.t);
      flight.pos.addScaledVector(this.dash.dir, 82 * step);
      const gy = this.surfaceAt(flight.pos.x, flight.pos.z) + 1.4;
      if (flight.pos.y < gy) flight.pos.y = gy;
      this.dash.t -= step;
      if (this.dash.t <= 0) this.dash.active = false;
    }
    const fx = this.slashFx;
    if (!fx.active || !fx.mesh) return;
    fx.t += dt;
    const k = clamp(fx.t / fx.dur, 0, 1);
    const m = fx.mesh;
    m.position.set(fx.mid.x, fx.mid.y, fx.mid.z);
    m.lookAt(fx.mid.x + fx.dir.x, fx.mid.y + fx.dir.y, fx.mid.z + fx.dir.z);
    m.scale.set(1 + k * 2.2, 0.7 + k * 0.9, 1);
    m.material.opacity = 0.92 * (1 - k * k);
    fx.glow.material.opacity = 0.9 * (1 - k);
    fx.glow.scale.setScalar(12 * (1 + k * 1.8));
    if (k >= 1) {
      fx.active = false;
      m.visible = false;
      fx.glow.visible = false;
    }
  }

  updateOrbit(dt, flight, time) {
    const o = this.orbit;
    if (!o.active) {
      this.orbitMesh.visible = false;
      return;
    }
    o.t += dt;
    o.tick += dt;
    if (o.tick >= 0.24) {
      o.tick = 0;
      const hits = this.destruction ? this.destruction.hitSphere(flight.pos.x, flight.pos.y, flight.pos.z, 11, 1.3, { vertical: 10, max: 4 }) : [];
      if (hits.length) this.reportHit(SKILLS[2], hits, flight.pos);
    }
    const d = this.dummy;
    const fade = clamp((o.dur - o.t) / 0.5, 0, 1) * clamp(o.t / 0.25, 0, 1);
    for (let i = 0; i < this.orbitN; i++) {
      const ring = i % 3;
      const r = 6.4 + ring * 2.0;
      const a = (i / this.orbitN) * TAU * 3 + o.t * (2.3 - ring * 0.35) + ring * 0.9;
      const y = flight.pos.y + ((i % 5) - 2) * 0.72 + Math.sin(time * 3 + i) * 0.28;
      const wx = flight.pos.x + Math.cos(a) * r;
      const wz = flight.pos.z + Math.sin(a) * r;
      d.position.set(wx, y, wz);
      d.rotation.set(0, -a + Math.PI / 2, 0.5 * (ring === 1 ? 1 : -1));
      d.scale.setScalar(0.72 * fade);
      d.updateMatrix();
      this.orbitMesh.setMatrixAt(i, d.matrix);
    }
    this.orbitMesh.instanceMatrix.needsUpdate = true;
    if (o.t >= o.dur) {
      o.active = false;
      this.orbitMesh.visible = false;
    }
  }

  updateSeal(dt, flight, time) {
    const fx = this.sealFx;
    if (!fx.active) return;
    fx.t += dt;
    const so = this.sealObj;
    const t = fx.t;
    let y;
    if (t < 0.36) y = fx.gy + 38 * (1 - easeIn(t / 0.36));
    else y = fx.gy + 1.0;
    so.g.position.set(fx.x, y, fx.z);
    so.ring.position.set(fx.x, fx.gy + 0.08, fx.z);
    so.glow.position.set(fx.x, fx.gy + 6, fx.z);
    so.pillar.position.y = 20;
    if (t < 0.36) {
      so.ring.material.opacity = 0.35 + 0.25 * Math.sin(time * 12);
      const k = 1.0 + 0.4 * (t / 0.36);
      so.ring.scale.setScalar(15 * k);
      so.glow.material.opacity = 0;
    } else if (!fx.hit) {
      fx.hit = true;
      const hits = this.destruction ? this.destruction.hitSphere(fx.x, fx.gy + 2, fx.z, 15.5, 2.6, { up: true, vertical: 12, max: 10 }) : [];
      this.reportHit(SKILLS[3], hits, { x: fx.x, y: fx.gy + 2, z: fx.z });
      so.glow.material.opacity = 0.95;
      so.glow.scale.set(34, 22, 1);
    }
    if (t >= 0.36) {
      const k = clamp((t - 0.36) / 0.9, 0, 1);
      so.ring.material.opacity = 0.8 * (1 - k);
      so.ring.scale.setScalar(15 + k * 14);
      so.pillar.material.opacity = 0.16 * (1 - k);
      so.glow.material.opacity = 0.95 * (1 - k);
      so.runeMat.opacity = 0.85 * (1 - k * 0.5);
    }
    if (t >= fx.dur) {
      fx.active = false;
      so.g.visible = false;
      so.ring.material.opacity = 0;
      so.glow.material.opacity = 0;
    }
  }

  updateRain(dt, flight, time) {
    const fx = this.rainFx;
    if (!fx.active) return;
    fx.t += dt;
    const t = fx.t;
    const d = this.dummy;
    const N = this.rainN;
    const ff = flight.fwd;
    const hl = Math.hypot(ff.x, ff.z) || 1;
    const ncx = flight.pos.x + (ff.x / hl) * 18;
    const ncz = flight.pos.z + (ff.z / hl) * 18;
    const offX = ncx - fx.x0;
    const offZ = ncz - fx.z0;
    fx.x = ncx;
    fx.z = ncz;
    for (let i = 0; i < N; i++) {
      const it = fx.items[i];
      const u = clamp((t - it.delay) / it.dur, 0, 1);
      const e = easeIn(u);
      const sx = it.sx + offX;
      const sz = it.sz + offZ;
      const tx = it.tx + offX;
      const tz = it.tz + offZ;
      const cx = (sx + tx) * 0.5;
      const cz = (sz + tz) * 0.5;
      const cy = fx.gy + 62;
      const a = (1 - e) * (1 - e);
      const b = 2 * (1 - e) * e;
      const c = e * e;
      const wx = a * sx + b * cx + c * tx;
      const wy = a * it.sy + b * cy + c * (fx.gy + 1.2);
      const wz = a * sz + b * cz + c * tz;
      const tx2 = 2 * (1 - e) * (cx - sx) + 2 * e * (tx - cx);
      const ty2 = 2 * (1 - e) * (cy - it.sy) + 2 * e * (fx.gy + 1.2 - cy);
      const tz2 = 2 * (1 - e) * (cz - sz) + 2 * e * (tz - cz);
      d.position.set(wx, wy, wz);
      if (u > 0 && u < 1) d.lookAt(wx + tx2, wy + ty2, wz + tz2);
      else d.rotation.set(0, i * 0.7, 0);
      d.scale.setScalar(u >= 1 ? 0 : 2.1);
      d.updateMatrix();
      this.rainMesh.setMatrixAt(i, d.matrix);
    }
    this.rainMesh.instanceMatrix.needsUpdate = true;
    const ro = this.rainObj;
    ro.g.position.set(fx.x, fx.gy, fx.z);
    ro.glow.position.set(fx.x, fx.gy + 12, fx.z);
    ro.ring.position.set(fx.x, fx.gy + 0.1, fx.z);
    const pulse = 0.5 + 0.5 * Math.sin(time * 9);
    ro.glow.material.opacity = 0.22 + pulse * 0.16 + fx.wave * 0.1;
    ro.glow.scale.set(44 + fx.wave * 10, 44 + fx.wave * 10, 1);
    ro.pillar.material.opacity = 0.1 + fx.wave * 0.035;
    if (fx.wave > 0) {
      const w = fx.wave - 1;
      const k = clamp((t - [0.95, 1.45, 1.95, 2.45][w]) / 0.6, 0, 1);
      ro.ring.material.opacity = 0.7 * (1 - k);
      ro.ring.scale.setScalar(8 + k * 34);
    }
    const waves = [
      { at: 0.95, r: 16, p: 1.7, max: 5 },
      { at: 1.45, r: 24, p: 2.1, max: 7 },
      { at: 1.95, r: 32, p: 2.5, max: 9 },
      { at: 2.45, r: 40, p: 3.0, max: 14 },
    ];
    while (fx.wave < waves.length && t >= waves[fx.wave].at) {
      const w = waves[fx.wave];
      const hits = this.destruction ? this.destruction.hitSphere(fx.x, fx.gy + 2, fx.z, w.r, w.p, { up: true, vertical: 16, max: w.max }) : [];
      if (hits.length) this.reportHit(SKILLS[4], hits, { x: fx.x, y: fx.gy + 2, z: fx.z });
      fx.wave++;
    }
    if (t >= fx.dur) {
      fx.active = false;
      this.rainMesh.visible = false;
      this.rainObj.g.visible = false;
      this.rainObj.glow.material.opacity = 0;
      this.rainObj.ring.material.opacity = 0;
    }
  }

  updateButtons() {
    for (const s of SKILLS) {
      const el = this.buttons.get(s.id);
      if (!el) continue;
      const cd = this.cds[s.id];
      const cooling = cd > 0.05;
      if (cooling !== this.wasCooling[s.id]) {
        if (!cooling && this.wasCooling[s.id]) {
          el.classList.remove('ready');
          void el.offsetWidth;
          el.classList.add('ready');
          clearTimeout(this.readyTimers[s.id]);
          this.readyTimers[s.id] = setTimeout(() => el.classList.remove('ready'), 340);
          this.readyAt[s.id] = this.time;
        }
        this.wasCooling[s.id] = cooling;
      }
      el.classList.toggle('cooling', cooling);
      el.classList.toggle('casting', this.pending.has(s.id));
      const ratio = cooling ? clamp(cd / s.cd, 0, 1) : 0;
      el.style.setProperty('--cd', ratio.toFixed(3));
      const fill = el.querySelector('.cd-fill');
      if (fill) fill.style.width = `${(ratio * 100).toFixed(1)}%`;
      const num = el.querySelector('.cd-num');
      if (num) num.textContent = cooling ? (cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)) : '';
    }
  }

  reset() {
    for (const s of SKILLS) {
      this.cds[s.id] = 0;
      this.windups[s.id] = 0;
      this.wasCooling[s.id] = false;
      clearTimeout(this.readyTimers[s.id]);
      const el = this.buttons.get(s.id);
      if (el) el.classList.remove('cooling', 'casting', 'ready');
    }
    this.pending.clear();
    this.chargeRing.visible = false;
    this.chargeGlow.visible = false;
    this.lastBlocked = null;
    for (const s of this.nine) s.active = false;
    this.nineMesh.visible = false;
    this.orbit.active = false;
    this.orbitMesh.visible = false;
    this.dash.active = false;
    this.slashFx.active = false;
    if (this.slashFx.mesh) this.slashFx.mesh.visible = false;
    if (this.slashFx.glow) this.slashFx.glow.visible = false;
    this.sealFx.active = false;
    this.sealObj.g.visible = false;
    this.sealObj.ring.material.opacity = 0;
    this.sealObj.glow.material.opacity = 0;
    this.rainFx.active = false;
    this.rainMesh.visible = false;
    this.rainObj.g.visible = false;
    this.rainObj.glow.material.opacity = 0;
    this.rainObj.ring.material.opacity = 0;
    this.casts = 0;
    this.hits = 0;
    this.updateButtons();
  }

  state() {
    return {
      cds: Object.fromEntries(SKILLS.map((s) => [s.id, +this.cds[s.id].toFixed(2)])),
      windup: Object.fromEntries(SKILLS.map((s) => [s.id, +(this.windups[s.id] || 0).toFixed(3)])),
      casting: Object.fromEntries(SKILLS.map((s) => [s.id, this.pending.has(s.id)])),
      casts: this.casts,
      hits: this.hits,
      last: this.lastSkill,
      lastBlocked: this.lastBlocked,
      lastHitAt: +Number(this.lastHitAt || 0).toFixed(2),
      readyAt: Object.fromEntries(SKILLS.map((s) => [s.id, this.readyAt[s.id] == null ? null : +this.readyAt[s.id].toFixed(2)])),
      active: {
        nine: this.nine.some((s) => s.active),
        slash: this.slashFx.active || this.dash.active,
        orbit: this.orbit.active,
        seal: this.sealFx.active,
        rain: this.rainFx.active,
      },
      tuning: Object.fromEntries(SKILLS.map((s) => [s.id, {
        windup: s.windup, effectDur: s.effectDur, cd: s.cd, impactDelay: s.impactDelay || 0,
      }])),
    };
  }
}
