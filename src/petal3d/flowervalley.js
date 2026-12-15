/* 风回原 3D · 花甸谷心（-60, 420）
 * 手册 P1 的第二个重点区：花涡、贴地低雾、加密的近景花草、蝴蝶与萤火。
 * 花旋成三臂的涡，空中的落瓣绕着涡心慢慢转；只在玩家 340m 内出现，
 * 380m 外收起（带回滞，避免边界抖动）。跟随 land.root 平移。
 */
import * as THREE from 'three';
import { islandHLUT } from './island.js';
import { flowerTexture, petalTexture, glowTexture, radialTexture } from './tex.js';

const X = -60;
const Z = 420;
const NEAR = 340;
const FAR = 380;

const fract = (x) => x - Math.floor(x);
const rnd = (i) => fract(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const TAU = Math.PI * 2;

/* 谷心花带：粉白为主，掺一点蜜黄与蓝紫 */
const PAL = [
  [0.98, 0.62, 0.76],
  [0.95, 0.76, 0.88],
  [1.0, 0.88, 0.70],
  [0.83, 0.78, 0.98],
  [1.0, 0.82, 0.73],
  [0.99, 0.95, 0.89],
];
const pickPal = (i) => PAL[Math.floor(rnd(i) * PAL.length) % PAL.length];

const AIR_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  attribute vec3 aColor;
  attribute float aLoop;
  attribute float aSpeed;
  attribute float aRad;
  attribute float aY;
  attribute float aSize;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // 绕着涡心转，半径与高度各自呼吸
    float ang = uTime * aSpeed + aLoop;
    float r = aRad + sin(uTime * 0.5 + aLoop * 2.0) * 0.9;
    vec3 p = vec3(
      cos(ang) * r,
      aY + sin(uTime * 0.8 + aLoop * 1.7) * 0.55,
      sin(ang) * r
    );
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(aSize * uScale / -mv.z, 1.0, 72.0);
    vColor = aColor;
    vAlpha = 0.5 + 0.35 * sin(uTime * 1.6 + aLoop * 3.0);
  }
`;

const AIR_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 tex = texture2D(uMap, gl_PointCoord);
    if (tex.a < 0.02) discard;
    gl_FragColor = vec4(vColor, tex.a * vAlpha);
  }
`;

export class FlowerValley {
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
    this.lastPx = 0;
    this.lastPz = 0;
    this.build();
  }

  /** 谷心局部坐标下的地面高度（相对 group 原点）。 */
  groundY(lx, lz) {
    return islandHLUT(this.x + lx, this.z + lz) - this.gy;
  }

  build() {
    this.flowerTex = flowerTexture();
    this.petalTex = petalTexture();
    this.glowTex = glowTexture();
    this.mistTex = radialTexture(128, 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0.18)', 0.42);

    this.flowerCount = 0;
    this.whirl = new THREE.Group();
    this.group.add(this.whirl);
    this.spiral = this.buildGroundFlowers('spiral');
    this.whirl.add(this.spiral);
    this.core = this.buildGroundFlowers('core');
    this.whirl.add(this.core);
    this.patch = this.buildGroundFlowers('patch');
    this.group.add(this.patch);

    this.buildAirPetals();
    this.buildGrassTufts();
    this.buildFog();
    this.buildButterflies();
    this.buildFireflies();
  }

  /** 贴地花：spiral 三臂花涡、core 涡心大花、patch 谷心四周加密的花簇。 */
  buildGroundFlowers(mode) {
    const pos = [];
    const col = [];
    const add = (lx, lz, id) => {
      const y = this.groundY(lx, lz) + 0.18 + rnd(id + 6) * 0.46;
      const p = pickPal(id + 3);
      const k = 0.72 + rnd(id + 9) * 0.3;
      pos.push(lx, y, lz);
      col.push(p[0] * k, p[1] * k, p[2] * k);
      this.flowerCount++;
    };

    if (mode === 'core') {
      // 涡心的两臂小花，比外圈大一号，让涡眼在远处也能读出来
      const N = 280;
      for (let i = 0; i < N; i++) {
        const step = i / N;
        const arm = i % 2;
        const r = 2.4 + step * 11.8 + (rnd(i + 31) - 0.5) * 0.5;
        const a = arm * Math.PI + step * 7.4 + (rnd(i + 41) - 0.5) * 0.16;
        add(Math.cos(a) * r, Math.sin(a) * r, i + 40);
      }
    } else if (mode === 'spiral') {
      const N = 1680;
      const per = N / 3;
      for (let i = 0; i < N; i++) {
        const step = Math.floor(i / 3) / per;
        const arm = i % 3;
        const r = 3.4 + step * 34.5 + (rnd(i + 11) - 0.5) * 0.8;
        const a = arm * (TAU / 3) + step * 5.6 + (rnd(i + 23) - 0.5) * 0.2;
        add(Math.cos(a) * r, Math.sin(a) * r, i + 40);
      }
    } else {
      // 谷心四周的花簇：靠近涡心更密，往外一圈一圈散开
      for (let c = 0; c < 13; c++) {
        const ca = rnd(c + 300) * TAU;
        const cr = 8 + rnd(c + 400) * 46;
        const clx = Math.cos(ca) * cr;
        const clz = Math.sin(ca) * cr;
        const n = 110 + Math.floor(rnd(c + 500) * 110);
        for (let j = 0; j < n; j++) {
          const id = c * 1000 + j;
          const a = rnd(id + 1) * TAU;
          const rr = Math.sqrt(rnd(id + 2)) * (2.0 + rnd(id + 3) * 4.8);
          const lx = clx + Math.cos(a) * rr + (rnd(id + 4) - 0.5) * 1.5;
          const lz = clz + Math.sin(a) * rr + (rnd(id + 5) - 0.5) * 1.5;
          if (Math.hypot(lx, lz) > 62 || Math.hypot(lx, lz) < 2.6) continue;
          add(lx, lz, id + 600);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      map: this.flowerTex,
      size: mode === 'core' ? 1.5 : mode === 'spiral' ? 1.05 : 0.9,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      alphaTest: 0.02,
      sizeAttenuation: true,
    });
    return new THREE.Points(geo, mat);
  }

  /** 空中的落瓣：绕涡心慢慢转的一圈亮色小点。 */
  buildAirPetals() {
    const N = 210;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const loop = new Float32Array(N);
    const speed = new Float32Array(N);
    const rad = new Float32Array(N);
    const yy = new Float32Array(N);
    const size = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const p = pickPal(i + 1200);
      const k = 0.9 + rnd(i + 1300) * 0.1;
      col[i * 3] = p[0] * k;
      col[i * 3 + 1] = p[1] * k;
      col[i * 3 + 2] = p[2] * k;
      loop[i] = rnd(i + 1400) * TAU;
      speed[i] = 0.1 + rnd(i + 1500) * 0.18;
      rad[i] = 4.0 + rnd(i + 1600) * 20;
      yy[i] = 0.7 + rnd(i + 1700) * 7.2;
      size[i] = 0.32 + rnd(i + 1800) * 0.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aLoop', new THREE.BufferAttribute(loop, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1));
    geo.setAttribute('aRad', new THREE.BufferAttribute(rad, 1));
    geo.setAttribute('aY', new THREE.BufferAttribute(yy, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    this.airMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 400 },
        uMap: { value: this.petalTex },
      },
      vertexShader: AIR_VERT,
      fragmentShader: AIR_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.airPetals = new THREE.Points(geo, this.airMat);
    this.airPetals.frustumCulled = false;
    this.group.add(this.airPetals);
  }

  /** 近景草簇：几百根细锥，只在近处露脸。 */
  buildGrassTufts() {
    const N = 480;
    const geo = new THREE.ConeGeometry(0.065, 0.9, 3);
    geo.translate(0, 0.45, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
      flatShading: true,
    });
    const tufts = new THREE.InstancedMesh(geo, mat, N);
    tufts.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = rnd(i + 2000) * TAU;
      const r = 12 + Math.sqrt(rnd(i + 2100)) * 44;
      const lx = Math.cos(a) * r;
      const lz = Math.sin(a) * r;
      const y = this.groundY(lx, lz);
      const s = 0.6 + rnd(i + 2200) * 0.95;
      dummy.position.set(lx, y - 0.05, lz);
      dummy.rotation.set((rnd(i + 2300) - 0.5) * 0.22, rnd(i + 2400) * TAU, (rnd(i + 2500) - 0.5) * 0.26);
      dummy.scale.set(0.8 + rnd(i + 2600) * 0.5, s, 0.8 + rnd(i + 2700) * 0.5);
      dummy.updateMatrix();
      tufts.setMatrixAt(i, dummy.matrix);
      color.setHSL(0.26 + rnd(i + 2800) * 0.06, 0.38, 0.22 + rnd(i + 2900) * 0.14);
      tufts.setColorAt(i, color);
    }
    tufts.instanceMatrix.needsUpdate = true;
    if (tufts.instanceColor) tufts.instanceColor.needsUpdate = true;
    this.tuftCount = N;
    this.tufts = tufts;
    this.group.add(tufts);
  }

  /** 贴地低雾：几团很淡的柔云，围着谷心慢慢漂。 */
  buildFog() {
    this.puffs = [];
    const defs = [
      [0.3, 10, 1.4, 30, 7, 0.20, 0.10],
      [1.3, 20, 1.0, 36, 8, 0.16, 0.08],
      [2.4, 8, 1.8, 24, 5.5, 0.19, 0.12],
      [3.4, 27, 1.2, 42, 9, 0.13, 0.07],
      [4.5, 16, 2.2, 30, 7, 0.15, 0.09],
      [5.5, 34, 0.9, 28, 6, 0.12, 0.11],
      [0.9, 44, 1.6, 46, 10, 0.10, 0.06],
      [2.0, 40, 2.4, 40, 9, 0.09, 0.05],
      [5.9, 46, 1.1, 34, 7, 0.10, 0.08],
    ];
    for (let i = 0; i < defs.length; i++) {
      const [a, r, lift, sx, sy, op, spd] = defs[i];
      const lx = Math.cos(a) * r;
      const lz = Math.sin(a) * r;
      const mat = new THREE.SpriteMaterial({
        map: this.mistTex,
        color: 0xeaf4f0,
        transparent: true,
        opacity: op,
        depthWrite: false,
        fog: true,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(lx, this.groundY(lx, lz) + lift, lz);
      sp.scale.set(sx, sy, 1);
      sp.renderOrder = 2;
      this.group.add(sp);
      this.puffs.push({
        sp,
        baseX: lx,
        baseZ: lz,
        baseY: sp.position.y,
        ampX: 1.2 + rnd(i + 3100) * 1.8,
        ampZ: 0.8 + rnd(i + 3200) * 1.4,
        phase: rnd(i + 3300) * TAU,
        speed: spd,
        baseOp: op,
      });
    }
  }

  /** 蝴蝶：每只两片薄翼，绕谷心慢慢巡游。 */
  buildButterflies() {
    this.bfGroup = new THREE.Group();
    this.group.add(this.bfGroup);
    this.butterflies = [];
    const matA = new THREE.MeshBasicMaterial({
      color: 0xffedd8, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false,
    });
    const matB = new THREE.MeshBasicMaterial({
      color: 0xffd6e4, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false,
    });
    const wl = new THREE.PlaneGeometry(0.3, 0.42);
    wl.rotateX(-Math.PI / 2);
    wl.translate(0.15, 0, 0);
    const wr = new THREE.PlaneGeometry(0.3, 0.42);
    wr.rotateX(-Math.PI / 2);
    wr.translate(-0.15, 0, 0);
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group();
      const mat = i % 2 ? matB : matA;
      const left = new THREE.Mesh(wl, mat);
      const right = new THREE.Mesh(wr, mat);
      g.add(left, right);
      this.bfGroup.add(g);
      this.butterflies.push({
        g,
        left,
        right,
        radius: 4 + rnd(i + 4000) * 18,
        h: 0.7 + rnd(i + 4100) * 2.6,
        speed: (0.18 + rnd(i + 4200) * 0.26) * (i % 2 ? 1 : -1),
        phase: rnd(i + 4300) * TAU,
        bob: 0.3 + rnd(i + 4400) * 0.5,
      });
    }
    this.bfGroup.visible = false;
  }

  /** 萤火：一小片微绿的浮光，贴着花梢慢慢游。 */
  buildFireflies() {
    const N = 130;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    this.fireflyBase = [];
    this.fireflyPhase = [];
    const fireCol = [
      [0.75, 1.0, 0.55],
      [0.6, 0.98, 0.72],
      [1.0, 0.94, 0.5],
    ];
    for (let i = 0; i < N; i++) {
      const a = rnd(i + 5000) * TAU;
      const r = 4 + Math.sqrt(rnd(i + 5100)) * 44;
      const lx = Math.cos(a) * r;
      const lz = Math.sin(a) * r;
      const y = this.groundY(lx, lz) + 0.5 + rnd(i + 5200) * 3.0;
      this.fireflyBase.push(new THREE.Vector3(lx, y, lz));
      this.fireflyPhase.push(rnd(i + 5300) * TAU);
      pos[i * 3] = lx;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = lz;
      const fc = fireCol[i % fireCol.length];
      const k = 0.8 + rnd(i + 5400) * 0.35;
      col[i * 3] = fc[0] * k;
      col[i * 3 + 1] = fc[1] * k;
      col[i * 3 + 2] = fc[2] * k;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.fireflyMat = new THREE.PointsMaterial({
      map: this.glowTex,
      size: 0.62,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      fog: false,
    });
    this.fireflies = new THREE.Points(geo, this.fireflyMat);
    this.fireflies.frustumCulled = false;
    this.group.add(this.fireflies);
  }

  setRange(near, far) {
    this.near = near;
    this.far = Math.max(near + 1, far);
  }

  update(dt, time, px, pz) {
    this.root.position.set(-px, 0, -pz);
    this.lastPx = px;
    this.lastPz = pz;
    const d = Math.hypot(this.x - px, this.z - pz);
    this.distance = d;
    if (d < this.near) this.visible = true;
    else if (d > this.far) this.visible = false;
    if (this.group.visible !== this.visible) this.group.visible = this.visible;
    if (!this.visible) return;

    this.time += dt;
    const t = this.time;

    // 花涡：很轻地转，像水面底下有个涡
    this.whirl.rotation.y = Math.sin(t * 0.18) * 0.06 + Math.sin(t * 0.07) * 0.02;
    this.whirl.position.y = Math.sin(t * 0.5) * 0.02;

    // 空中落瓣
    this.airMat.uniforms.uTime.value = t;
    this.airMat.uniforms.uScale.value = window.innerHeight * Math.min(window.devicePixelRatio || 1, 1.5) * 0.5;

    // 低雾漂移
    for (const p of this.puffs) {
      p.sp.position.x = p.baseX + Math.sin(t * p.speed + p.phase) * p.ampX;
      p.sp.position.z = p.baseZ + Math.cos(t * p.speed * 0.8 + p.phase) * p.ampZ;
      p.sp.position.y = p.baseY + Math.sin(t * p.speed * 0.6 + p.phase) * 0.35;
      p.sp.material.opacity = p.baseOp * (0.78 + 0.22 * Math.sin(t * 0.4 + p.phase));
    }

    // 近景草簇：远了就不画
    this.tufts.visible = d < 95;

    // 蝴蝶：110m 内才值得两片翼的绘制
    const bfNear = d < 110;
    this.bfGroup.visible = bfNear;
    if (bfNear) {
      for (const b of this.butterflies) {
        const a = b.phase + t * b.speed;
        const r = b.radius + Math.sin(t * 0.35 + b.phase) * 0.8;
        const lx = Math.cos(a) * r;
        const lz = Math.sin(a) * r;
        const y = this.groundY(lx, lz) + b.h + Math.sin(t * b.bob + b.phase) * 0.45;
        b.g.position.set(lx, y, lz);
        b.g.rotation.y = -a + (b.speed < 0 ? Math.PI : 0);
        b.g.rotation.z = Math.sin(t * 0.6 + b.phase) * 0.18;
        const flap = Math.sin(t * 13 + b.phase * 3) * 0.9;
        b.left.rotation.z = flap;
        b.right.rotation.z = -flap;
      }
    }

    // 萤火：140m 内更新，整体呼吸
    const flyNear = d < 140;
    this.fireflies.visible = flyNear;
    if (flyNear) {
      const pos = this.fireflies.geometry.attributes.position;
      for (let i = 0; i < this.fireflyBase.length; i++) {
        const b = this.fireflyBase[i];
        const ph = this.fireflyPhase[i];
        pos.setXYZ(
          i,
          b.x + Math.sin(t * 0.35 + ph) * 1.2,
          b.y + Math.sin(t * 0.7 + ph * 1.7) * 0.5,
          b.z + Math.cos(t * 0.3 + ph) * 1.2
        );
      }
      pos.needsUpdate = true;
      this.fireflyMat.opacity = 0.62 + Math.sin(t * 1.1) * 0.18;
    }
  }

  /** 显隐距离与实例数的调试读数。 */
  stats() {
    return {
      x: this.x,
      z: this.z,
      near: this.near,
      far: this.far,
      distance: this.distance,
      visible: this.visible,
      groupVisible: this.group.visible,
      flowers: this.flowerCount,
      tufts: this.tuftCount,
      fogPuffs: this.puffs.length,
      butterflies: this.butterflies.length,
      fireflies: this.fireflyBase.length,
      butterfliesVisible: this.bfGroup.visible,
      firefliesVisible: this.fireflies.visible,
    };
  }
}
