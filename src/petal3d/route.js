/* 风回原 · 问山一趟
 * 一条金色风路，四道风门，九枚风印。九十息内飞完，给个说法。
 * 这里只管路线本身：摆什么、怎么判、走没走完。状态机与计分在 main.js。
 */
import * as THREE from 'three';
import { groundH } from './land.js';
import { SPAWN } from './island.js';
import { glowTexture } from './tex.js';

const GOLD = 0xf0c982;
const GOLD_HI = 0xfff0c8;
const JADE = 0x86d9b4;
const SEA_Y = -5.5;

function surface(x, z) {
  const h = groundH(x, z);
  return h > SEA_Y ? h : SEA_Y;
}

/* 四道风门顺着一次起飞能连上的顺序排：出门 → 越野 → 上山 → 登顶。 */
const GATE_DEF = [
  { id: 'gate', name: '山门', x: -140, z: 640, lift: 20, radius: 17 },
  { id: 'trib', name: '渡劫台', x: 560, z: 480, lift: 26, radius: 17 },
  { id: 'sword', name: '剑冢', x: 700, z: -320, lift: 24, radius: 17 },
  { id: 'peak', name: '云上钓台', x: 0, z: -700, lift: 40, radius: 18 },
];
/* 每一段路上撒几枚风印，合计九枚。 */
const SEALS_PER_LEG = [2, 3, 2, 2];
const SEAL_TOTAL = SEALS_PER_LEG.reduce((a, b) => a + b, 0);

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerpv = (a, b, t) => new THREE.Vector3().copy(a).lerp(b, t);

export class RouteTrial {
  constructor(scene) {
    this.root = new THREE.Group();
    this.root.visible = false;
    scene.add(this.root);

    this.active = false;
    this.gateIndex = 0;
    this.sealsGot = 0;
    this.passed = 0;
    this.complete = false;
    this.finishTime = null;
    this.rank = null;
    this.time = 0;
    this.swift = false;
    this.sealTotal = SEAL_TOTAL;

    this.gates = this.buildGates();
    this.seals = this.buildSeals();
    this.buildRibbon();
    this.buildFlow();
  }

  /* ------------------------------ 建模 ------------------------------ */

  buildGates() {
    const start = new THREE.Vector3(SPAWN.x, surface(SPAWN.x, SPAWN.z) + 8, SPAWN.z);
    let prev = start;
    const gates = [];

    for (const d of GATE_DEF) {
      const center = new THREE.Vector3(d.x, surface(d.x, d.z) + d.lift, d.z);
      const normal = new THREE.Vector3().subVectors(center, prev).normalize();
      const group = new THREE.Group();
      group.position.copy(center);
      group.lookAt(center.clone().add(normal));

      const spin = new THREE.Group();
      group.add(spin);

      const mkMat = (color, opacity) =>
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        });

      const outer = new THREE.Mesh(
        new THREE.TorusGeometry(d.radius, 1.0, 8, 56),
        mkMat(GOLD, 1)
      );
      const inner = new THREE.Mesh(
        new THREE.TorusGeometry(d.radius - 1.6, 0.3, 6, 56),
        mkMat(GOLD_HI, 1)
      );
      const veils = [];
      for (let k = 0; k < 6; k++) {
        const v = new THREE.Mesh(
          new THREE.CircleGeometry(d.radius - 1.8, 3),
          mkMat(GOLD, 0.04)
        );
        v.rotation.z = (k / 6) * Math.PI * 2;
        veils.push(v);
        spin.add(v);
      }
      spin.add(outer, inner);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexture(),
          color: GOLD,
          transparent: true,
          opacity: 0.32,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.scale.set(d.radius * 5, d.radius * 5, 1);
      group.add(halo);

      // 地面到门心的一道金柱：远处也能一眼认出下一站在哪
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 2.6, 70, 8, 1, true),
        new THREE.MeshBasicMaterial({
          color: GOLD,
          transparent: true,
          opacity: 0.18,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      beam.position.set(center.x, center.y - 34, center.z);
      this.root.add(beam);

      this.root.add(group);
      gates.push({
        ...d,
        center,
        normal,
        group,
        spin,
        outer,
        inner,
        veils,
        halo,
        beam,
        baseOpacity: 1,
      });
      prev = center;
    }
    return gates;
  }

  buildSeals() {
    const seals = [];
    const geo = new THREE.OctahedronGeometry(2.4, 0);
    const tex = glowTexture();
    const stops = [
      new THREE.Vector3(SPAWN.x, surface(SPAWN.x, SPAWN.z) + 8, SPAWN.z),
      ...this.gates.map((g) => g.center),
    ];

    for (let leg = 0; leg < SEALS_PER_LEG.length; leg++) {
      const n = SEALS_PER_LEG[leg];
      const a = stops[leg];
      const b = stops[leg + 1];
      for (let i = 0; i < n; i++) {
        const t = (i + 1) / (n + 1);
        const p = lerpv(a, b, t);
        p.y = Math.max(p.y, surface(p.x, p.z) + 7) + 4 + Math.sin(i * 1.9 + leg) * 3;
        const group = new THREE.Group();
        group.position.copy(p);
        const core = new THREE.Mesh(
          geo,
          new THREE.MeshBasicMaterial({
            color: GOLD_HI,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        const halo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: tex,
            color: GOLD,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        halo.scale.set(11, 11, 1);
        group.add(core, halo);
        this.root.add(group);
        seals.push({ group, core, halo, y: p.y, got: false, phase: leg * 1.7 + i * 0.9 });
      }
    }
    return seals;
  }

  buildRibbon() {
    const stops = [
      new THREE.Vector3(SPAWN.x, surface(SPAWN.x, SPAWN.z) + 8, SPAWN.z),
      ...this.gates.map((g) => g.center),
    ];
    for (const p of stops) p.y += 2;
    this.curve = new THREE.CatmullRomCurve3(stops, false, 'catmullrom', 0.25);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(this.curve, 180, 1.5, 6, false),
      new THREE.MeshBasicMaterial({
        color: GOLD,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.root.add(tube);
    this.ribbon = tube;
  }

  buildFlow() {
    const N = 56;
    const pos = new Float32Array(N * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.flowPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: GOLD_HI,
        size: 6.5,
        map: glowTexture(),
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      })
    );
    this.flowN = N;
    this.root.add(this.flowPoints);
  }

  /* ------------------------------ 流程 ------------------------------ */

  reset(active = true, swift = false) {
    this.active = !!active;
    this.swift = !!swift;
    this.sealTotal = this.swift ? 5 : SEAL_TOTAL;
    this.root.visible = this.active;
    this.gateIndex = 0;
    this.sealsGot = 0;
    this.passed = 0;
    this.complete = false;
    this.finishTime = null;
    this.rank = null;
    this.time = 0;
    this.seals.forEach((s, i) => {
      s.got = false;
      s.group.visible = !this.swift || i < this.sealTotal;
    });
    this.refreshGateLook();
  }

  getTarget() {
    if (!this.active || this.complete) return null;
    const g = this.gates[this.gateIndex];
    return g ? { name: g.name, x: g.center.x, y: g.center.y, z: g.center.z, index: this.gateIndex } : null;
  }

  getProgress(elapsed = 0) {
    return {
      active: this.active,
      gates: this.passed,
      gateTotal: this.gates.length,
      seals: this.sealsGot,
      sealTotal: this.sealTotal,
      time: this.complete ? this.finishTime : elapsed,
      complete: this.complete,
      rank: this.rank,
    };
  }

  /** 穿门判定：用上一帧和这一帧相对门平面的符号翻转，取交点看是否落在环内。 */
  tryGate(g, pos, prev) {
    const n = g.normal;
    const dot = (p) =>
      (p.x - g.center.x) * n.x + (p.y - g.center.y) * n.y + (p.z - g.center.z) * n.z;
    const a = dot(prev);
    const b = dot(pos);
    if (!(a < 0 && b >= 0)) return false;
    const t = a / (a - b || 1e-6);
    const hit = lerpv(prev, pos, clamp01(t));
    const lateral = new THREE.Vector3().subVectors(hit, g.center);
    lateral.addScaledVector(n, -lateral.dot(n));
    return lateral.length() < g.radius + 1.5;
  }

  update(dt, pos, prev, elapsed) {
    const events = [];
    this.time += dt;

    if (!this.active) return events;

    // 风印拾取
    for (let si = 0; si < this.seals.length; si++) {
      const s = this.seals[si];
      if (s.got || (this.swift && si >= this.sealTotal)) continue;
      const dx = pos.x - s.group.position.x;
      const dy = pos.y - s.group.position.y;
      const dz = pos.z - s.group.position.z;
      if (dx * dx + dy * dy + dz * dz < 9 * 9) {
        s.got = true;
        s.group.visible = false;
        this.sealsGot++;
        events.push({ type: 'seal', x: s.group.position.x, y: s.y, z: s.group.position.z });
      }
    }

    // 只认当前这道门，跳过的不算，回头补的也不算
    if (!this.complete && this.gateIndex < this.gates.length) {
      const g = this.gates[this.gateIndex];
      if (this.tryGate(g, pos, prev)) {
        this.passed++;
        this.gateIndex++;
        events.push({ type: 'gate', name: g.name, x: g.center.x, y: g.center.y, z: g.center.z });
        if (this.gateIndex >= this.gates.length) {
          this.complete = true;
          this.finishTime = elapsed;
          this.rank = this.grade();
          events.push({ type: 'complete', rank: this.rank });
        }
        this.refreshGateLook();
      }
    }

    this.animate(dt);
    return events;
  }

  grade() {
    const t = this.finishTime ?? 999;
    const total = this.sealTotal;
    if (this.sealsGot >= total && t <= (this.swift ? 46 : 62)) {
      return { key: 'gold', name: '上上', line: '一枚没漏，风都记下了。' };
    }
    if (this.sealsGot >= Math.ceil(total * 0.66)) {
      return { key: 'silver', name: '上', line: '走得干净，铃音一路没断。' };
    }
    return { key: 'bronze', name: '中', line: '到了就好。山不挑人。' };
  }

  /** 未完成的门亮、已过的门转青、没轮到的门压暗。 */
  refreshGateLook() {
    this.gates.forEach((g, i) => {
      const done = i < this.gateIndex;
      const current = i === this.gateIndex && !this.complete;
      const color = done ? JADE : GOLD;
      const k = done ? 0.32 : current ? 1 : 0.34;
      g.outer.material.color.setHex(color);
      g.outer.material.opacity = 1 * k;
      g.inner.material.color.setHex(done ? JADE : GOLD_HI);
      g.inner.material.opacity = 1 * k;
      g.halo.material.color.setHex(color);
      g.halo.material.opacity = 0.7 * k;
      g.beam.material.color.setHex(color);
      g.beam.material.opacity = 0.18 * k;
      for (const v of g.veils) v.material.opacity = 0.075 * k;
    });
  }

  animate(dt) {
    for (const g of this.gates) {
      g.spin.rotation.z += dt * (g === this.gates[this.gateIndex] ? 0.34 : 0.12);
      if (g === this.gates[this.gateIndex] && !this.complete) {
        const pulse = 1 + Math.sin(this.time * 3.1) * 0.035;
        g.group.scale.setScalar(pulse);
      } else {
        g.group.scale.setScalar(1);
      }
    }
    for (const s of this.seals) {
      if (s.got) continue;
      s.core.rotation.y += dt * 1.5;
      s.core.rotation.x += dt * 0.6;
      s.group.position.y = s.y + Math.sin(this.time * 1.8 + s.phase) * 1.1;
      s.halo.material.opacity = 0.5 + Math.sin(this.time * 2.4 + s.phase) * 0.12;
    }

    // 风路上的光点顺着曲线往前跑，指明下一处该去哪
    const arr = this.flowPoints.geometry.attributes.position.array;
    for (let i = 0; i < this.flowN; i++) {
      const t = ((i / this.flowN + this.time * 0.055) % 1 + 1) % 1;
      const p = this.curve.getPoint(t);
      arr[i * 3] = p.x;
      arr[i * 3 + 1] = p.y;
      arr[i * 3 + 2] = p.z;
    }
    this.flowPoints.geometry.attributes.position.needsUpdate = true;
  }

  /** 结算失败时也要有个说法，没走完按已过门数给。 */
  settleOnTimeout(elapsed) {
    if (this.complete || !this.active) return null;
    this.complete = true;
    this.finishTime = elapsed;
    this.rank =
      this.passed >= 3
        ? { key: 'bronze', name: '差一分', line: '门都快穿完了，下回把铃音带上。' }
        : { key: 'none', name: '未成', line: '风路还在，随时可以再走一趟。' };
    this.refreshGateLook();
    return this.rank;
  }
}
