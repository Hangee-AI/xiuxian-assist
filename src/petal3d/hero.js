/* 风回原 3D · 御剑剑修
 * 白衣剑修立于飞剑之上：袍摆、宽袖、马尾、腰间双飘带都吃风，
 * 飞剑带一条发亮的刃芯。程序建模，零外部素材——90 秒的解压小游戏不背 10MB 的模型。
 * 接口与旧版一致：ready / update(dt, flight, t, camera?) / setShadow / model。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { radialTexture, glowTexture } from './tex.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const CLOTH_NEAR_SQ = 30 * 30;

let _fabricTex = null;
/** 素白袍料：细经纬 + 极淡的竖向褶影，近景不再是一块纯白。 */
function fabricTexture() {
  if (_fabricTex) return _fabricTex;
  const W = 256;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#f2f6fa';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * W;
    const a = 0.025 + Math.random() * 0.055;
    g.strokeStyle = `rgba(96,124,142,${a})`;
    g.lineWidth = 0.5 + Math.random() * 0.8;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + (Math.random() - 0.5) * 3, H);
    g.stroke();
  }
  for (let y = 0; y < H; y += 5) {
    g.fillStyle = 'rgba(120,145,160,0.035)';
    for (let x = (y / 5) % 2 ? 0 : 4; x < W; x += 8) g.fillRect(x, y, 3, 1);
  }
  for (let i = 0; i < 7; i++) {
    const x = (i / 7) * W + Math.random() * 18;
    const grd = g.createLinearGradient(x - 14, 0, x + 14, 0);
    grd.addColorStop(0, 'rgba(90,118,138,0)');
    grd.addColorStop(0.5, `rgba(90,118,138,${0.025 + Math.random() * 0.035})`);
    grd.addColorStop(1, 'rgba(90,118,138,0)');
    g.fillStyle = grd;
    g.fillRect(x - 14, 0, 28, H);
  }
  _fabricTex = new THREE.CanvasTexture(c);
  _fabricTex.colorSpace = THREE.SRGBColorSpace;
  _fabricTex.wrapS = _fabricTex.wrapT = THREE.RepeatWrapping;
  _fabricTex.repeat.set(2, 2);
  _fabricTex.anisotropy = 4;
  return _fabricTex;
}

let _hairTex = null;
/** 发丝：竖纹 + 零星冷光，套在头发球和马尾上破掉塑料感。 */
function hairTexture() {
  if (_hairTex) return _hairTex;
  const W = 128;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#1b2028';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * W;
    g.strokeStyle = `rgba(150,180,200,${0.03 + Math.random() * 0.11})`;
    g.lineWidth = 0.5 + Math.random() * 0.9;
    g.beginPath();
    g.moveTo(x, Math.random() * 40);
    g.quadraticCurveTo(x + (Math.random() - 0.5) * 8, H * 0.5, x + (Math.random() - 0.5) * 5, H);
    g.stroke();
  }
  _hairTex = new THREE.CanvasTexture(c);
  _hairTex.colorSpace = THREE.SRGBColorSpace;
  _hairTex.wrapS = _hairTex.wrapT = THREE.RepeatWrapping;
  _hairTex.repeat.set(2, 1);
  _hairTex.anisotropy = 4;
  return _hairTex;
}

/* 顶点风场注入：band = (固定端 y, 自由端 y)，权重在两端间平滑过渡；
 * amp 是三轴摆幅，z 轴向后（风从正面来）。 */
const WIND_INJECT = /* glsl */ `
  uniform float uRiderTime;
  uniform float uRiderWind;
  uniform vec3 uWindAmp;
  uniform vec2 uWindBand;
`;

const WIND_BEGIN = /* glsl */ `
  {
    float w = clamp((position.y - uWindBand.x) / (uWindBand.y - uWindBand.x), 0.0, 1.0);
    w = w * w * (3.0 - 2.0 * w);
    float ph = uRiderTime * 5.5 + position.x * 2.4 + position.z * 1.6;
    vec3 off = vec3(
      sin(ph * 0.8 + 1.3) * uWindAmp.x,
      sin(ph * 0.6 + 2.1) * uWindAmp.y,
      -(0.45 + 0.55 * sin(ph * 1.15)) * uWindAmp.z
    ) * w * uRiderWind;
    transformed += off;
  }
`;

export class Hero {
  constructor(scene) {
    this.scene = scene;

    this.uniforms = {
      uRiderTime: { value: 0 },
      uRiderWind: { value: 1 },
    };

    // 世界姿态 → 局部起伏（模型按剑尖朝 +z 建，不用再翻身）
    this.group = new THREE.Group();
    this.group.rotation.order = 'YXZ';
    this.inner = new THREE.Group();
    this.tilt = new THREE.Group();
    this.inner.add(this.tilt);
    this.group.add(this.inner);
    scene.add(this.group);

    const keyLight = new THREE.PointLight(0xd8e9f7, 1.15, 10, 2);
    keyLight.position.set(1.6, 3.0, -2.6);
    this.group.add(keyLight);
    const warmRim = new THREE.PointLight(0xffd3a3, 0.65, 7, 2);
    warmRim.position.set(-2.2, 1.4, 1.6);
    this.group.add(warmRim);

    // 落在花甸上的影子，飞得越高越淡
    this.shadowMat = new THREE.MeshBasicMaterial({
      map: radialTexture(128, 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.14)', 0.5),
      transparent: true,
      depthWrite: false,
      opacity: 0.42,
    });
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), this.shadowMat);
    this.shadow.rotation.x = -Math.PI / 2;
    scene.add(this.shadow);

    this.mats = this.makeMats();
    this.rig = new THREE.Group();
    this.buildSword();
    this.buildBody();
    this.tilt.add(this.rig);

    this.model = this.rig;
    this.ready = Promise.resolve(true);
  }

  makeMats() {
    return {
      steel: new THREE.MeshStandardMaterial({
        color: 0xd9e7f4,
        metalness: 0.85,
        roughness: 0.28,
        emissive: 0x35506a,
        emissiveIntensity: 0.45,
        flatShading: true,
      }),
      dark: new THREE.MeshStandardMaterial({
        color: 0x2b313d,
        metalness: 0.6,
        roughness: 0.5,
        flatShading: true,
      }),
      jade: new THREE.MeshStandardMaterial({
        color: 0x7fe0c8,
        emissive: 0x2f8f78,
        emissiveIntensity: 0.9,
        roughness: 0.35,
      }),
      robe: new THREE.MeshStandardMaterial({
        color: 0xe9f0f7,
        map: fabricTexture(),
        roughness: 0.86,
        metalness: 0,
        flatShading: false,
        side: THREE.DoubleSide,
      }),
      skin: new THREE.MeshStandardMaterial({ color: 0xe6c4a2, roughness: 0.8, flatShading: true }),
      hair: new THREE.MeshStandardMaterial({
        color: 0x2b313c,
        map: hairTexture(),
        roughness: 0.58,
        flatShading: false,
        side: THREE.DoubleSide,
      }),
      faceDark: new THREE.MeshStandardMaterial({ color: 0x20252c, roughness: 0.7 }),
      skinShade: new THREE.MeshStandardMaterial({ color: 0xcda785, roughness: 0.82 }),
      lip: new THREE.MeshStandardMaterial({ color: 0xb77a70, roughness: 0.78 }),
      metalTrim: new THREE.MeshStandardMaterial({
        color: 0x9aa9b2,
        metalness: 0.7,
        roughness: 0.38,
        emissive: 0x1d2e3c,
        emissiveIntensity: 0.35,
      }),
    };
  }

  /** 会吃风的标准材质。amp = [x, y, z] 摆幅；band = (固定端 y, 自由端 y)。 */
  windMat(opts, amp, band) {
    const mat = new THREE.MeshStandardMaterial({
      color: opts.color ?? 0xffffff,
      map: opts.map ?? fabricTexture(),
      roughness: opts.roughness ?? 0.9,
      metalness: opts.metalness ?? 0,
      flatShading: opts.flatShading ?? true,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      side: opts.side ?? THREE.FrontSide,
      transparent: !!opts.transparent,
      opacity: opts.opacity ?? 1,
    });
    const uAmp = { value: new THREE.Vector3(amp[0], amp[1], amp[2]) };
    const uBand = { value: new THREE.Vector2(band[0], band[1]) };
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms, { uWindAmp: uAmp, uWindBand: uBand });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${WIND_INJECT}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${WIND_BEGIN}`);
      // 布料边缘一点冷色反光，近景不再像没有厚度的白纸片
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float fabricRim = pow(1.0 - saturate(abs(dot(normalize(normal), normalize(vViewPosition)))), 2.4);
         outgoingLight += vec3(0.12, 0.17, 0.20) * fabricRim * 0.34;
         #include <opaque_fragment>`
      );
    };
    mat.customProgramCacheKey = () => 'windfx';
    return mat;
  }

  buildSword() {
    const M = this.mats;
    const g = new THREE.Group();

    // 剑身：菱形截面压扁，尖朝 +z（前进方向）
    const bladeGeo = new THREE.CylinderGeometry(0.02, 0.082, 1.9, 4, 1);
    bladeGeo.rotateX(Math.PI / 2);
    bladeGeo.scale(1, 0.34, 1);
    const blade = new THREE.Mesh(bladeGeo, M.steel);
    blade.position.z = 0.28;
    g.add(blade);

    const tipGeo = new THREE.ConeGeometry(0.024, 0.16, 4);
    tipGeo.rotateX(Math.PI / 2);
    tipGeo.scale(1, 0.34, 1);
    const tip = new THREE.Mesh(tipGeo, M.steel);
    tip.position.z = 1.3;
    g.add(tip);

    // 刃芯：一条发亮的线，bloom 就靠它
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.008, 2.0),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xbfe8ff,
        emissiveIntensity: 2.4,
        roughness: 0.4,
      })
    );
    core.position.set(0, 0.035, 0.3);
    g.add(core);

    // 剑格 / 剑柄 / 柄头
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.07), M.jade);
    guard.position.z = -0.7;
    g.add(guard);
    const gripGeo = new THREE.CylinderGeometry(0.024, 0.03, 0.36, 8);
    gripGeo.rotateX(Math.PI / 2);
    const grip = new THREE.Mesh(gripGeo, M.dark);
    grip.position.z = -0.91;
    g.add(grip);
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), M.jade);
    pommel.position.z = -1.1;
    g.add(pommel);

    // 剑身血槽与剑格刻线：并成两份网格，近景读出锻纹
    const grooves = [-1, 1].map((s) => {
      const geo = new THREE.BoxGeometry(0.006, 0.004, 1.28);
      geo.translate(s * 0.032, 0.028, 0.28);
      return geo;
    });
    g.add(new THREE.Mesh(mergeGeometries(grooves), M.dark));
    const engraving = [-1, 1].map((s) => {
      const geo = new THREE.BoxGeometry(0.07, 0.006, 0.012);
      geo.translate(s * 0.075, 0, -0.7);
      return geo;
    });
    g.add(new THREE.Mesh(mergeGeometries(engraving), M.jade));

    // 剑穗：两条吃风的小带
    for (const s of [-1, 1]) {
      const tGeo = new THREE.PlaneGeometry(0.02, 0.5, 1, 7);
      tGeo.translate(0, -0.25, 0);
      const tassel = new THREE.Mesh(
        tGeo,
        this.windMat(
          {
            color: 0x8fd8e8,
            emissive: 0x2a5f6f,
            emissiveIntensity: 0.5,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.92,
          },
          [0.05, 0.02, 0.3],
          [0, -0.5]
        )
      );
      tassel.position.set(s * 0.02, 0, -1.12);
      tassel.rotation.x = -0.5;
      g.add(tassel);
    }

    // 剑下一层淡辉光
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: 0x7fc4ff,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    );
    halo.scale.set(3.0, 1.2, 1);
    halo.position.set(0, -0.04, 0.25);
    g.add(halo);

    this.rig.add(g);
  }

  buildBody() {
    const M = this.mats;
    const g = new THREE.Group();
    this.body = g;
    g.position.y = 0.05;
    g.rotation.y = 0.34; // 侧身御剑，别把后脑勺正对镜头

    // 鞋：前后错开站
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.8, flatShading: true });
    for (const [x, z] of [
      [0.1, 0.16],
      [-0.1, -0.1],
    ]) {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.07, 0.2), shoeMat);
      shoe.position.set(x, 0.03, z);
      g.add(shoe);
    }

    // 长袍下摆：底口张开，摆动最凶。褶线并进同一份几何，随风一起变形。
    const skirtGeo = new THREE.CylinderGeometry(0.16, 0.31, 0.95, 14, 6, true);
    skirtGeo.translate(0, 0.475, 0);
    const pleats = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const line = new THREE.PlaneGeometry(0.012, 0.86, 1, 6);
      line.translate(0, 0.48, 0);
      line.rotateY(a);
      line.translate(Math.sin(a) * 0.235, 0, Math.cos(a) * 0.235);
      pleats.push(line);
    }
    const skirtSurface = mergeGeometries([skirtGeo, ...pleats]);
    const skirt = new THREE.Mesh(
      skirtSurface,
      this.windMat({ color: 0xf0f4fb, side: THREE.DoubleSide }, [0.16, 0.06, 0.5], [0.85, 0.04])
    );
    g.add(skirt);
    const hem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.302, 0.318, 0.045, 18, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x799ca8, roughness: 0.76, side: THREE.DoubleSide })
    );
    hem.position.y = 0.035;
    g.add(hem);

    // 上身 + 肩
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.155, 0.48, 12), M.robe);
    torso.position.y = 1.21;
    g.add(torso);
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), M.robe);
    shoulders.scale.set(1.05, 0.55, 0.8);
    shoulders.position.y = 1.44;
    g.add(shoulders);

    // 护肩 / 胸甲 / 腰牌：同一材质合并成一份网格，近景有金属层次
    const trim = [];
    for (const s of [-1, 1]) {
      const cap = new THREE.SphereGeometry(0.088, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      cap.scale(1.12, 0.55, 0.9);
      cap.rotateZ(s * 0.16);
      cap.translate(s * 0.18, 1.45, 0.02);
      trim.push(cap);
    }
    const chest = new THREE.BoxGeometry(0.17, 0.26, 0.018);
    chest.translate(0, 1.27, 0.135);
    trim.push(chest);
    for (const s of [-1, 1]) {
      const plaque = new THREE.BoxGeometry(0.032, 0.11, 0.014);
      plaque.translate(s * 0.115, 0.95, 0.142);
      trim.push(plaque);
    }
    g.add(new THREE.Mesh(mergeGeometries(trim), M.metalTrim));

    // 腰带 + 玉扣
    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.158, 0.165, 0.1, 12),
      new THREE.MeshStandardMaterial({ color: 0x27414d, roughness: 0.7, flatShading: true })
    );
    belt.position.y = 0.99;
    g.add(belt);
    const buckle = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), M.jade);
    buckle.position.set(0, 0.99, 0.15);
    g.add(buckle);

    // 宽袖从肩点转动，左右一前一后，借风时张开保持平衡。
    this.armPivots = [];
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(s * 0.15, 1.43, 0);
      pivot.rotation.z = -s * (s > 0 ? 0.58 : 0.34);
      pivot.rotation.x = s > 0 ? -0.5 : 0.3;
      pivot.userData.side = s;
      const sleeveGeo = new THREE.CylinderGeometry(0.05, 0.13, 0.62, 12, 4, true);
      sleeveGeo.translate(0, -0.31, 0);
      const sleeve = new THREE.Mesh(
        sleeveGeo,
        this.windMat({ color: 0xf0f4fb, side: THREE.DoubleSide }, [0.1, 0.04, 0.32], [0, -0.62])
      );
      pivot.add(sleeve);
      const cuff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.128, 0.136, 0.045, 12, 1, true),
        M.metalTrim
      );
      cuff.position.y = -0.615;
      pivot.add(cuff);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M.skin);
      hand.position.y = -0.64;
      pivot.add(hand);
      g.add(pivot);
      this.armPivots.push(pivot);
    }

    // 头 / 发 / 簪 / 马尾
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), M.skin);
    head.position.y = 1.6;
    g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.112, 12, 8, 0, Math.PI * 2, 0, 1.75), M.hair);
    hair.position.y = 1.61;
    hair.rotation.x = -0.25; // 前面露脸
    g.add(hair);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M.hair);
    bun.position.set(0, 1.71, -0.05);
    g.add(bun);
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.014, 0.014), M.dark);
    pin.position.set(0, 1.71, -0.05);
    g.add(pin);
    const pinBead = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 5), M.jade);
    pinBead.position.set(0.088, 1.71, -0.05);
    g.add(pinBead);

    // 近景五官：眉眼合成一份，鼻梁与唇各一份，特写时脸不再是一颗球
    const faceLines = [];
    for (const s of [-1, 1]) {
      const eye = new THREE.BoxGeometry(0.026, 0.007, 0.006);
      eye.translate(s * 0.038, 1.618, 0.096);
      faceLines.push(eye);
      const brow = new THREE.BoxGeometry(0.033, 0.005, 0.005);
      brow.rotateZ(-s * 0.12);
      brow.translate(s * 0.038, 1.637, 0.094);
      faceLines.push(brow);
    }
    g.add(new THREE.Mesh(mergeGeometries(faceLines), M.faceDark));
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.036, 6), M.skinShade);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.592, 0.108);
    g.add(nose);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.006, 0.004), M.lip);
    lip.position.set(0, 1.556, 0.099);
    g.add(lip);

    // 发簪玉环 + 胸前玉佩，和剑格同源的冷玉色
    const jadeBits = [];
    const hairRing = new THREE.TorusGeometry(0.054, 0.007, 6, 14).toNonIndexed();
    hairRing.translate(0, 1.71, -0.05);
    jadeBits.push(hairRing);
    const pendant = new THREE.OctahedronGeometry(0.03, 0);
    pendant.translate(0, 1.285, 0.155);
    jadeBits.push(pendant);
    g.add(new THREE.Mesh(mergeGeometries(jadeBits), M.jade));

    const tailGeo = new THREE.CylinderGeometry(0.052, 0.015, 0.72, 8, 2, true);
    tailGeo.translate(0, -0.36, 0);
    const tail = new THREE.Mesh(
      tailGeo,
      this.windMat({ color: 0x2b313c, map: hairTexture(), side: THREE.DoubleSide }, [0.06, 0.02, 0.2], [0, -0.72])
    );
    tail.position.set(0, 1.56, -0.1);
    tail.rotation.x = -0.72;
    g.add(tail);

    // 腰间双飘带：窄、短、轻，保留风感但不抢人物轮廓
    for (const s of [-1, 1]) {
      const ribGeo = new THREE.PlaneGeometry(0.085, 1.05, 1, 10);
      ribGeo.translate(0, 0.525, 0);
      const rib = new THREE.Mesh(
        ribGeo,
        this.windMat(
          {
            color: 0xb7e2ef,
            emissive: 0x2f6f8f,
            emissiveIntensity: 0.38,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.72,
          },
          [0.15, 0.05, 0.34],
          [0, 1.05]
        )
      );
      rib.position.set(s * 0.1, 1.0, -0.17);
      rib.rotation.x = -1.4;
      rib.rotation.y = s * 0.25;
      g.add(rib);
    }

    this.buildClothDetails(g);
    this.rig.add(g);
  }

  /** 近景细节按材质合并：四套网格，不把首页特写变成 draw call 展览。 */
  buildClothDetails(g) {
    // 交领右衽：两条冷灰滚边把上身从圆柱里拆出来
    const lapels = [-1, 1].map((s) => {
      const geo = new THREE.PlaneGeometry(0.065, 0.5);
      geo.rotateZ(s * 0.4);
      geo.translate(s * 0.045, 1.24, 0.146);
      return geo;
    });
    const lapelMesh = new THREE.Mesh(
      mergeGeometries(lapels),
      new THREE.MeshStandardMaterial({ color: 0xb8cbd3, map: fabricTexture(), roughness: 0.86, side: THREE.DoubleSide })
    );
    g.add(lapelMesh);

    // 外层三片袍：腰线固定、下摆开衩，和内层圆裙错开半拍
    const panels = [
      { a: Math.PI, x: 0, z: -0.19 },
      { a: Math.PI / 2, x: 0.19, z: 0 },
      { a: -Math.PI / 2, x: -0.19, z: 0 },
    ].map(({ a, x, z }) => {
      const geo = new THREE.PlaneGeometry(0.32, 0.92, 2, 8);
      geo.translate(0, 0.54, 0);
      geo.rotateY(a);
      geo.translate(x, 0, z);
      return geo;
    });
    const outerRobe = new THREE.Mesh(
      mergeGeometries(panels),
      this.windMat(
        { color: 0xdde8f1, side: THREE.DoubleSide, flatShading: false },
        [0.12, 0.04, 0.4],
        [1.0, 0.08]
      )
    );
    g.add(outerRobe);

    // 肩后披帛：比腰带飘带更宽更长，御剑剪影有一条向后的主线
    const capes = [-1, 1].map((s) => {
      const geo = new THREE.PlaneGeometry(0.14, 1.13, 1, 10);
      geo.translate(0, 0.865, 0);
      geo.rotateZ(s * 0.055);
      geo.translate(s * 0.12, 0, -0.21);
      return geo;
    });
    const cape = new THREE.Mesh(
      mergeGeometries(capes),
      this.windMat(
        {
          color: 0xb7e2ef,
          emissive: 0x244d61,
          emissiveIntensity: 0.22,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.68,
          flatShading: false,
        },
        [0.1, 0.035, 0.44],
        [1.43, 0.3]
      )
    );
    g.add(cape);

    // 鬓边与脑后的碎发：只破轮廓，不挡脸
    const strands = [
      [-0.098, 0.035, -0.2],
      [0.098, 0.035, 0.2],
      [-0.072, -0.085, -0.45],
      [0.072, -0.085, 0.45],
    ].map(([x, z, ry]) => {
      const geo = new THREE.PlaneGeometry(0.024, 0.42, 1, 4);
      geo.translate(0, 1.41, 0);
      geo.rotateY(ry);
      geo.translate(x, 0, z);
      return geo;
    });
    const hairStrands = new THREE.Mesh(
      mergeGeometries(strands),
      this.windMat({ color: 0x161b22, side: THREE.DoubleSide }, [0.025, 0.01, 0.12], [1.62, 1.2])
    );
    g.add(hairStrands);
  }

  /** 影子落在花甸上，飞得越高越淡。 */
  setShadow(x, groundY, altitude) {
    this.shadow.position.set(x, groundY + 0.06, 0.6);
    const k = Math.max(0, 1 - altitude / 22);
    this.shadowMat.opacity = 0.4 * k;
    const s = 1 + altitude * 0.05;
    this.shadow.scale.set(s, s, s);
  }

  update(dt, f, t, camera) {
    // 人永远在渲染空间原点（世界靠玩家坐标回收）
    this.group.position.set(0, f.pos.y, 0);
    this.group.rotation.set(-f.pitch, f.yaw, -f.roll);
    const nearCloth = !camera || camera.position.distanceToSquared(this.group.position) <= CLOTH_NEAR_SQ;

    const sk = Math.min(f.speed / 33, 2);
    // hover：慢的起伏 + 一点呼吸般的侧摆，越快越紧
    this.tilt.position.y = Math.sin(t * 1.9) * 0.05 + Math.sin(t * 5.3) * 0.012 * sk;
    this.tilt.rotation.z = Math.sin(t * 1.3) * 0.022 + Math.sin(t * 7.1) * 0.006 * sk;
    this.tilt.rotation.x =
      Math.sin(t * 1.1 + 1) * 0.016 - f.pitchRate * 0.05 + clamp(f.bobV * 0.035, -0.12, 0.12);
    this.tilt.rotation.y = -f.turnRate * 0.07;

    if (this.body) {
      const pose = 1 - Math.exp(-8 * dt);
      const kick = f.boostKick || 0;
      const targetY = 0.34 - f.turnRate * 0.085;
      const targetX = -f.boosting * 0.08 - kick * 0.06 + f.pitchRate * 0.025;
      const targetZ = f.turnRate * 0.045;
      this.body.rotation.y += (targetY - this.body.rotation.y) * pose;
      this.body.rotation.x += (targetX - this.body.rotation.x) * pose;
      this.body.rotation.z += (targetZ - this.body.rotation.z) * pose;
    }
    // 远景保留整体姿态；30m 外不更新布料风场和宽袖骨骼。
    if (nearCloth) {
      for (const arm of this.armPivots || []) {
        const s = arm.userData.side;
        const kick = f.boostKick || 0;
        const zBase = -s * (s > 0 ? 0.58 : 0.34) - s * (f.boosting * 0.26 + kick * 0.22);
        const xBase = (s > 0 ? -0.5 : 0.3) - f.pitchRate * 0.08 + f.turnRate * s * 0.06 - kick * 0.12;
        arm.rotation.z += (zBase - arm.rotation.z) * (1 - Math.exp(-10 * dt));
        arm.rotation.x += (xBase - arm.rotation.x) * (1 - Math.exp(-10 * dt));
      }
      this.uniforms.uRiderTime.value = t;
      this.uniforms.uRiderWind.value = 0.35 + 0.65 * sk + f.boosting * 0.7 + (f.boostKick || 0) * 0.5;
    }
  }
}
