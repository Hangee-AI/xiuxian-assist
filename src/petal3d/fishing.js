/* 风回原 3D · 云上钓台（主峰崖顶，0,-700）
 * 孤松、石台、竹竿与一根垂进云海的钓线。只在玩家 400m 内出现，
 * 跟随 land.root 平移；暖光是区域局部点光 + 一层很淡的晨光晕。
 */
import * as THREE from 'three';
import { islandHLUT } from './island.js';
import { glowTexture, cloudTexture } from './tex.js';

const X = 0;
const Z = -700;
const NEAR = 400;
const FAR = 420;

/* 小工具：把同一块低面数石头按给定参数摆到台上 */
function makeRock(geo, mat, x, y, z, sx, sy, sz, ry) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.y = ry;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export class FishingZone {
  constructor(scene, opts = {}) {
    this.x = opts.x ?? X;
    this.z = opts.z ?? Z;
    this.near = opts.near ?? NEAR;
    this.far = opts.far ?? FAR;

    this.root = new THREE.Group();
    scene.add(this.root);
    this.group = new THREE.Group();
    this.root.add(this.group);
    this.gy = islandHLUT(this.x, this.z);
    this.group.position.set(this.x, this.gy, this.z);
    this.time = 0;
    this.distance = Infinity;
    this.visible = false;
    this.group.visible = false;
    this.build();
  }

  build() {
    const stone = new THREE.MeshStandardMaterial({
      color: 0x7c8073, roughness: 0.92, metalness: 0.02, flatShading: true,
    });
    const stoneDark = new THREE.MeshStandardMaterial({
      color: 0x4a4f45, roughness: 0.96, flatShading: true,
    });
    const stoneLit = new THREE.MeshStandardMaterial({
      color: 0x969a89, roughness: 0.9, flatShading: true,
    });
    const pineDark = new THREE.MeshStandardMaterial({
      color: 0x2c4631, roughness: 0.9, flatShading: true,
    });
    const pineLit = new THREE.MeshStandardMaterial({
      color: 0x4a6d43, roughness: 0.86, flatShading: true,
    });
    const bamboo = new THREE.MeshStandardMaterial({ color: 0x9a8452, roughness: 0.74 });
    const snowCap = new THREE.MeshStandardMaterial({
      color: 0xe9eff1, roughness: 0.86, flatShading: true,
    });
    const shrub = new THREE.MeshStandardMaterial({
      color: 0x46583a, roughness: 0.95, flatShading: true,
    });

    // 崖顶岩座：一整块半埋的斜坡石头，把石台托起来，也把发白的地表压住
    // 山体向南倾（约 0.42 rad），岩座顺着坡压进去，边缘再垒碎岩。
    const shelf = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), stoneDark);
    shelf.position.set(0, -1.75, -0.4);
    shelf.scale.set(8.4, 1.9, 7.2);
    shelf.rotation.set(0.36, 0.35, 0.04);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    this.group.add(shelf);

    // 表土层高度（本地坐标）：碎岩按真实地面落位，别悬空也别全埋
    const ly = (x, z) => islandHLUT(this.x + x, this.z + z) - this.gy;
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const chunks = [
      [-8.2, 2.6, 2.0, 1.2, 1.7, 0.6],
      [7.6, -2.6, 1.8, 1.0, 1.5, 2.2],
      [5.4, 5.3, 1.5, 0.9, 1.3, 1.1],
      [-4.6, -5.0, 1.6, 1.0, 1.4, 2.8],
      [8.3, 3.4, 1.2, 0.7, 1.0, 0.2],
      [-7.4, -1.6, 1.1, 0.6, 0.9, 1.9],
    ];
    for (const [x, z, sx, sy, sz, ry] of chunks) {
      const y = ly(x, z) - sy * 0.12;
      this.group.add(makeRock(rockGeo, stoneDark, x, y, z, sx, sy, sz, ry));
      // 大石顶上积一层薄雪，和周围雪坡接上
      if (sx > 1.7) {
        const cap = makeRock(rockGeo, snowCap, x, y + sy * 0.62, z, sx * 0.5, sy * 0.18, sz * 0.46, ry + 0.4);
        this.group.add(cap);
      }
    }

    // 更外圈的小散石：让石台周围不是一整片空雪
    const pebbles = [
      [-12, 6, 0.75], [13, -4, 0.9], [10, 12, 0.6], [-16, -8, 0.8],
      [4, 15, 0.55], [-9, 14, 0.5],
    ];
    for (const [x, z, s] of pebbles) {
      this.group.add(makeRock(rockGeo, stoneDark, x, ly(x, z) - s * 0.3, z,
        s * 1.5, s * 0.7, s * 1.2, x * 0.7));
    }

    // 石台：两级，下层压暗，上层磨亮；台面刻一圈浅线
    const daisBase = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.3, 1.0, 10), stoneDark);
    daisBase.position.y = -0.32;
    daisBase.castShadow = true;
    daisBase.receiveShadow = true;
    this.group.add(daisBase);
    const daisTop = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.15, 0.62, 10), stone);
    daisTop.position.y = 0.2;
    daisTop.castShadow = true;
    daisTop.receiveShadow = true;
    this.group.add(daisTop);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.04, 4, 28), stoneDark);
    ring.position.y = 0.5;
    ring.rotation.x = Math.PI / 2;
    this.group.add(ring);

    // 台沿压几块石头，别让圆台像个大鼓
    const rim = [[-3.1, 0.58, 1.4, 0.72, 0.5], [2.9, 0.56, -0.9, 0.62, 0.7],
      [1.5, 0.54, 2.9, 0.5, 1.2], [-2.2, 0.52, 2.5, 0.44, 2.1], [2.6, 0.5, 2.1, 0.38, 2.7]];
    for (const [x, y, z, s, r] of rim) {
      const rock = new THREE.Mesh(rockGeo, stoneDark);
      rock.position.set(x, y, z);
      rock.rotation.set(r, r * 0.7, r * 0.3);
      rock.scale.y = 0.55;
      rock.castShadow = true;
      this.group.add(rock);
    }

    // 石凳与鱼篓：让“有人在这里钓”成立
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.85), stone);
    seat.position.set(-1.5, 0.75, -1.2);
    seat.rotation.y = 0.35;
    seat.castShadow = true;
    this.group.add(seat);
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.6, 8), stoneDark);
    basket.position.set(-2.5, 0.84, -0.5);
    basket.castShadow = true;
    this.group.add(basket);
    this.shrubs = [];
    for (let i = 0; i < 6; i++) {
      const a = i * 1.9 + 0.4;
      const rr = 5.3 + (i % 3) * 0.9;
      const sx = Math.cos(a) * rr;
      const sz = Math.sin(a) * (rr - 1.2);
      const sh = makeRock(rockGeo, shrub,
        sx, ly(sx, sz) + 0.14, sz,
        0.62 + (i % 4) * 0.12, 0.26, 0.52, a);
      this.group.add(sh);
      this.shrubs.push(sh);
    }

    // 孤松：五段弯干 + 层层错开的低面数松冠，朝云海一侧偏
    const pine = new THREE.Group();
    pine.position.set(-3.2, 0.32, -1.5);
    pine.rotation.y = 0.55;
    this.group.add(pine);
    const trunkPts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.1, 1.9, 0.08),
      new THREE.Vector3(0.3, 3.5, 0.14),
      new THREE.Vector3(0.62, 4.8, 0.18),
      new THREE.Vector3(0.95, 5.95, 0.22),
    ];
    for (let i = 0; i < trunkPts.length - 1; i++) {
      const a = trunkPts[i];
      const b = trunkPts[i + 1];
      const d = b.clone().sub(a);
      const r0 = 0.27 - i * 0.042;
      const r1 = 0.24 - i * 0.042;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 6), stoneDark);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      m.castShadow = true;
      pine.add(m);
    }
    // 树冠：每层 3–5 个压扁的多面体叶片，正对晨光的一侧用亮绿
    const tiers = [
      { y: 3.15, x: 0.24, z: 0.1, r: 2.05, n: 5, light: 1 },
      { y: 3.8, x: 0.38, z: 0.13, r: 1.85, n: 4, light: 2 },
      { y: 4.45, x: 0.52, z: 0.15, r: 1.6, n: 4, light: 2 },
      { y: 5.05, x: 0.68, z: 0.18, r: 1.25, n: 3, light: 3 },
      { y: 5.55, x: 0.8, z: 0.2, r: 0.92, n: 3, light: 3 },
    ];
    const padGeo = new THREE.IcosahedronGeometry(1, 0);
    for (let ti = 0; ti < tiers.length; ti++) {
      const t = tiers[ti];
      for (let i = 0; i < t.n; i++) {
        const ang = (i / t.n) * Math.PI * 2 + ti * 0.9;
        const ox = Math.cos(ang) * t.r * 0.55;
        const oz = Math.sin(ang) * t.r * 0.38;
        const lift = (i % 2) * 0.1 - 0.05;
        const lit = (ox > 0 && t.light > 1) || (t.light === 3 && ox > -0.4);
        const pad = new THREE.Mesh(padGeo, lit ? pineLit : pineDark);
        pad.position.set(t.x + ox, t.y + lift, t.z + oz);
        const sc = t.r * (0.52 + ((i * 29) % 10) * 0.018);
        pad.scale.set(sc, sc * 0.34, sc * 0.72);
        pad.rotation.set(0, ang + ti, (i % 2 ? 1 : -1) * 0.08);
        pad.castShadow = true;
        pine.add(pad);
      }
    }
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.5, 6), pineDark);
    tip.position.set(0.95, 6.55, 0.22);
    tip.castShadow = true;
    pine.add(tip);
    this.pine = pine;

    // 竹竿：从石座斜挑出崖沿
    const base = new THREE.Vector3(1.5, 0.9, 1.7);
    const tipPos = new THREE.Vector3(2.35, 5.55, 8.1);
    const dir = tipPos.clone().sub(base);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.09, dir.length(), 6), bamboo);
    rod.position.copy(base).add(tipPos).multiplyScalar(0.5);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    rod.castShadow = true;
    this.group.add(rod);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.026, 4, 10), stoneDark);
    ring2.position.copy(tipPos).addScaledVector(dir.clone().normalize(), -0.13);
    ring2.quaternion.copy(rod.quaternion);
    this.group.add(ring2);
    const holder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), stoneDark);
    holder.position.copy(base).setY(0.5);
    holder.scale.y = 0.6;
    this.group.add(holder);

    // 钓线：顺着南坡斜垂出去，末端浮标落进峰腰云带
    // 峰顶外 10m 地面仍有 227m，垂直下垂会直接插进山体，故沿坡面斜垂
    this.lineN = 22;
    this.lineBase = [];
    this.bobLocal = new THREE.Vector3(6, -6, 26);
    this.bobWorld = new THREE.Vector3(this.x + 6, this.gy - 6, this.z + 26);
    const bob = this.bobLocal;
    for (let i = 0; i <= this.lineN; i++) {
      const t = i / this.lineN;
      const p = tipPos.clone().lerp(bob, t);
      p.x += Math.sin(t * Math.PI) * 2.1;
      p.z += Math.sin(t * Math.PI) * 1.2;
      this.lineBase.push(p);
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((this.lineN + 1) * 3), 3));
    this.line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({
      color: 0x3f5148, transparent: true, opacity: 0.9,
    }));
    this.line.frustumCulled = false;
    this.group.add(this.line);

    this.bobber = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 8, 6),
      new THREE.MeshStandardMaterial({
        color: 0xffe0b0, emissive: 0xffab4e, emissiveIntensity: 1.9, roughness: 0.42,
      })
    );
    this.bobber.position.copy(bob);
    this.group.add(this.bobber);
    const bobGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(), color: 0xffc070, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    bobGlow.position.copy(bob);
    bobGlow.scale.set(3.4, 3.4, 1);
    this.group.add(bobGlow);
    this.bobGlow = bobGlow;

    // 晨曦：一盏局部暖光把石台和松冠从雪坡里提出来
    this.warm = new THREE.PointLight(0xffa76a, 70, 42, 2);
    this.warm.position.set(5, 6, 7);
    this.group.add(this.warm);
    const cool = new THREE.PointLight(0x9dc8e4, 24, 34, 2);
    cool.position.set(-7, 4.5, -5);
    this.group.add(cool);

    // 云：每团云都叠一层冷色暗部和一层暖色亮面，远看才有体积
    const cloudTex = cloudTexture();
    this.clouds = [];
    const addCloud = (x, y, z, sx, sy, op, warmK) => {
      const shadow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: cloudTex, color: 0x9fb4bb, transparent: true, opacity: op * 0.5,
        depthWrite: false, fog: false,
      }));
      shadow.position.set(x + sx * 0.05, y - sy * 0.26, z - 1);
      shadow.scale.set(sx * 0.96, sy * 0.9, 1);
      this.group.add(shadow);
      const lit = new THREE.Sprite(new THREE.SpriteMaterial({
        map: cloudTex, color: warmK, transparent: true, opacity: op,
        depthWrite: false, fog: false,
      }));
      lit.position.set(x, y, z);
      lit.scale.set(sx, sy, 1);
      this.group.add(lit);
      this.clouds.push({ sp: lit, x, y, z, sx, sy });
    };

    // 远脊溢出的云海：压在山脊线上，露出一点翻过去的云头
    const spill = [
      [-40, -17, 150, 108, 38, 0.42, 0xfff1dd],
      [70, -19, 170, 118, 40, 0.4, 0xffeed6],
      [-150, -27, 200, 136, 48, 0.36, 0xeef4f2],
      [160, -23, 190, 118, 44, 0.38, 0xfff3e2],
      [10, -14, 136, 92, 34, 0.44, 0xfff6ea],
    ];
    for (const c of spill) addCloud(...c);

    // 峰腰云带：贴着南坡铺开，云心都抬到地表以上，避免埋进山体
    const bands = [
      [-70, -11.4, 90, 62, 23, 0.4, 0xffe9d2], [60, -3.4, 110, 66, 25, 0.4, 0xfff2e2],
      [-30, -3.4, 45, 52, 20, 0.44, 0xfff6ea], [90, -9.4, 70, 58, 22, 0.42, 0xffeeda],
      [-120, -35.4, 230, 82, 32, 0.34, 0xf2f6f4], [120, -1.4, 140, 72, 27, 0.36, 0xfff4e6],
      [150, -15.4, 100, 74, 27, 0.38, 0xfff0dc], [-160, -22.4, 120, 76, 28, 0.36, 0xf1f6f4],
    ];
    for (const c of bands) addCloud(...c);

    // 钓线末端的云包：十几团软云叠在一起，核心接近不透明白云
    const b = this.bobLocal;
    const fr = (i) => {
      const s = Math.sin(i * 91.7 + 47.3) * 43758.5453;
      return s - Math.floor(s);
    };
    const bank = [];
    for (let i = 0; i < 16; i++) {
      const a = fr(i) * Math.PI * 2;
      const r = fr(i + 20) * 11;
      const sc = 13 + fr(i + 40) * 11;
      bank.push([
        b.x + Math.cos(a) * r,
        b.y + 3.2 + (fr(i + 60) - 0.4) * 7,
        b.z + Math.sin(a) * r * 0.55,
        sc, sc * 0.45, 0.46 + fr(i + 80) * 0.2,
        i % 3 === 0 ? 0xffd9b2 : 0xffffff,
      ]);
    }
    for (const c of bank) addCloud(...c);
    this.cloudCount = spill.length + bands.length + bank.length;

    // 晨光晕：两层，暖核在外层冷白里
    const dawnOuter = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(), color: 0xffbd7e, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    dawnOuter.position.set(12, 1.5, 62);
    dawnOuter.scale.set(86, 36, 1);
    this.group.add(dawnOuter);
    const dawnCore = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(), color: 0xfff0d6, transparent: true, opacity: 0.42,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    dawnCore.position.set(12, 1.2, 62);
    dawnCore.scale.set(44, 19, 1);
    this.group.add(dawnCore);
    this.dawnCore = dawnCore;

    // 细尘：几粒被晨光染亮的浮尘
    const n = 26;
    const dust = new Float32Array(n * 3);
    this.dustBase = [];
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3(
        Math.cos(i * 2.4) * (1.2 + (i % 7) * 0.55),
        0.7 + (i % 9) * 0.32,
        Math.sin(i * 1.7) * (1.4 + (i % 5) * 0.7)
      );
      this.dustBase.push(p);
      dust[i * 3] = p.x;
      dust[i * 3 + 1] = p.y;
      dust[i * 3 + 2] = p.z;
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
    this.dust = new THREE.Points(dGeo, new THREE.PointsMaterial({
      color: 0xffd6a0, size: 0.16, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    }));
    this.dust.frustumCulled = false;
    this.group.add(this.dust);
  }

  setRange(near, far) {
    this.near = near;
    this.far = Math.max(near + 1, far);
  }

  update(dt, time, px, pz) {
    this.root.position.set(-px, 0, -pz);
    const d = Math.hypot(this.x - px, this.z - pz);
    this.distance = d;
    if (d < this.near) this.visible = true;
    else if (d > this.far) this.visible = false;
    if (this.group.visible !== this.visible) this.group.visible = this.visible;
    if (!this.visible) return;

    this.time += dt;
    const t = this.time;
    // 孤松与钓线的风摆
    this.pine.rotation.z = Math.sin(t * 0.55) * 0.012;
    this.pine.rotation.x = Math.cos(t * 0.42) * 0.009;

    const pos = this.line.geometry.attributes.position;
    const amp = 0.55 + Math.sin(t * 0.33) * 0.25;
    for (let i = 0; i <= this.lineN; i++) {
      const b = this.lineBase[i];
      const k = Math.pow(i / this.lineN, 1.4);
      const sway = Math.sin(t * 0.9 - i * 0.35) * amp * k;
      pos.setXYZ(i, b.x + sway, b.y + Math.cos(t * 0.7 - i * 0.28) * 0.12 * k, b.z + sway * 0.45);
    }
    pos.needsUpdate = true;
    const last = new THREE.Vector3().fromBufferAttribute(pos, this.lineN);
    this.bobber.position.copy(last);
    this.bobGlow.position.copy(last);
    this.bobGlow.material.opacity = 0.46 + Math.sin(t * 1.7) * 0.12;

    this.warm.intensity = 62 + Math.sin(t * 0.6) * 6;
    this.dawnCore.material.opacity = 0.4 + Math.sin(t * 0.35) * 0.05;
    // 云包很慢地横向漂，别让十几个精灵像钉在地上
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.sp.position.x = c.x + Math.sin(t * 0.045 + i * 1.7) * 1.6;
      c.sp.position.y = c.y + Math.sin(t * 0.07 + i * 2.3) * 0.5;
    }

    const dp = this.dust.geometry.attributes.position;
    for (let i = 0; i < this.dustBase.length; i++) {
      const b = this.dustBase[i];
      dp.setXYZ(
        i,
        b.x + Math.sin(t * 0.35 + i) * 0.35,
        b.y + Math.sin(t * 0.5 + i * 1.7) * 0.2,
        b.z + Math.cos(t * 0.3 + i * 0.8) * 0.35
      );
    }
    dp.needsUpdate = true;
  }

  stats() {
    return {
      x: this.x,
      z: this.z,
      near: this.near,
      far: this.far,
      distance: this.distance,
      visible: this.visible,
      groupVisible: this.group.visible,
      peakY: this.gy,
      bobberY: this.bobWorld.y,
      lineSegments: this.lineN,
      cloudSprites: this.cloudCount,
    };
  }
}
