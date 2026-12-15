import * as THREE from 'three';
import { getModel, fitModel } from './assets.js';

/* 预警图形纹理：同心环 + 放射刻度，代替纯色圆圈 */
const teleTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.translate(128, 128);
  for (let i = 0; i < 9; i++) {
    const r = 18 + i * 13;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.strokeStyle = `rgba(255,255,255,${0.1 + i * 0.022})`;
    g.lineWidth = 2;
    g.stroke();
  }
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r0 = 102;
    const r1 = i % 4 === 0 ? 124 : 113;
    g.beginPath();
    g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    g.strokeStyle = `rgba(255,255,255,${i % 4 === 0 ? 0.7 : 0.32})`;
    g.lineWidth = 2;
    g.stroke();
  }
  g.beginPath();
  g.arc(0, 0, 124, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(255,255,255,.95)';
  g.lineWidth = 4;
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const TAU = Math.PI * 2;
// 预警圈蓄满时偏向的高光色
const teleHotColor = new THREE.Color(0xffe6cc);

function glowSprite(color, size, opacity = 0.9) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.22, 'rgba(255,120,110,.85)');
  r.addColorStop(1, 'rgba(255,40,30,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: t,
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  s.scale.setScalar(size);
  return s;
}

function shadowMesh(size) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 3, 64, 64, 62);
  gr.addColorStop(0, 'rgba(0,0,0,.7)');
  gr.addColorStop(0.6, 'rgba(0,0,0,.32)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.03;
  return m;
}

const DARK = () => new THREE.MeshStandardMaterial({ color: 0x1d2230, roughness: 0.62, metalness: 0.28, emissive: 0x3a1014, emissiveIntensity: 1.15 });
const BONE = () => new THREE.MeshStandardMaterial({ color: 0xcfc7b4, roughness: 0.55, metalness: 0.08, emissive: 0x3a1512, emissiveIntensity: 0.35 });
const RED = () => new THREE.MeshBasicMaterial({ color: 0xff3b30 });
const IRON = () => new THREE.MeshStandardMaterial({ color: 0x1a1d26, roughness: 0.42, metalness: 0.9, emissive: 0x25384f, emissiveIntensity: 0.7 });

// 逆光描边：给深色剪影补一圈暗红轮廓，暗场里才看得清形体
function addRim(group, color = 0xff3a26, opacity = 0.3, scale = 1.045) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const targets = [];
  group.traverse((o) => {
    if (o.isMesh && o.material && o.material.isMeshStandardMaterial) targets.push(o);
  });
  for (const m of targets) {
    const rim = new THREE.Mesh(m.geometry, mat);
    rim.position.copy(m.position);
    rim.rotation.copy(m.rotation);
    rim.scale.copy(m.scale).multiplyScalar(scale);
    rim.renderOrder = 2;
    m.parent.add(rim);
  }
}

function buildShade() {
  const glb = getModel('shade');
  if (glb) {
    const g = new THREE.Group();
    fitModel(glb, 2.32);
    g.add(glb);

    // 暗场里给面部补两点暗红，保留“心影”的识别点
    const eyeL = glowSprite(0xff3a2a, 0.2, 0.85);
    eyeL.position.set(-0.08, 2.1, 0.16);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.08;
    const aura = glowSprite(0xff2a18, 2.1, 0.16);
    aura.position.y = 1.0;
    g.add(eyeL, eyeR, aura);
    g.userData.isGLB = true;
    return g;
  }

  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.55, 7, 1, true), DARK());
  body.position.y = 0.78;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.65, 4, 8), DARK());
  torso.position.y = 1.15;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), DARK());
  head.position.y = 1.72;
  const eye1 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), RED());
  eye1.position.set(0.1, 1.75, 0.22);
  const eye2 = eye1.clone();
  eye2.position.x = -0.1;
  const glow = glowSprite(0xff3a2a, 1.05, 0.8);
  glow.position.y = 1.75;
  const aura = glowSprite(0xff2a18, 2.5, 0.22);
  aura.position.y = 0.95;
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.62, 3, 6), DARK());
  armL.position.set(0.42, 1.12, 0.05);
  armL.rotation.z = 0.42;
  const armR = armL.clone();
  armR.position.x = -0.42;
  armR.rotation.z = -0.42;
  g.add(body, torso, head, eye1, eye2, glow, aura, armL, armR);
  addRim(g);
  g.userData.arms = [armL, armR];
  g.userData.head = head;
  return g;
}

function buildSword() {
  const glb = getModel('sword');
  if (glb) {
    const g = new THREE.Group();
    fitModel(glb, 2.02);
    g.add(glb);
    // 巨剑太暗，补一点刀身血光，暗场里才看得见它的起手
    const glow = glowSprite(0xff4a36, 1.7, 0.32);
    glow.position.set(0, 1.2, 0.16);
    g.add(glow);
    g.userData.isGLB = true;
    return g;
  }

  const g = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.9, 0.05), IRON());
  blade.position.y = 0.9;
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.82, 0.065), new THREE.MeshBasicMaterial({ color: 0xff5f4a }));
  edge.position.set(0.07, 0.92, 0);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.16), DARK());
  guard.position.y = -0.05;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 6), DARK());
  grip.position.y = -0.38;
  const glow = glowSprite(0xff4a36, 2.2, 0.55);
  glow.position.y = 1;
  g.add(blade, edge, guard, grip, glow);
  addRim(g, 0xff4a36, 0.34);
  g.rotation.z = 0.22;
  return g;
}

function buildSpider() {
  const glb = getModel('spider');
  if (glb) {
    const g = new THREE.Group();
    fitModel(glb, 0.95);
    g.add(glb);
    const glow = glowSprite(0xff3a2a, 1.2, 0.42);
    glow.position.set(0, 0.52, 0.32);
    const aura = glowSprite(0xff2a18, 1.8, 0.12);
    aura.position.y = 0.35;
    g.add(glow, aura);
    g.userData.isGLB = true;
    return g;
  }

  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), DARK());
  body.scale.set(1, 0.72, 1.22);
  body.position.y = 0.68;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 12), DARK());
  head.position.set(0, 0.62, 0.62);
  const eyes = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), RED());
    e.position.set((i % 2 ? 1 : -1) * (0.08 + (i > 1 ? 0.11 : 0)), 0.72 + (i > 1 ? 0.08 : 0), 0.92);
    eyes.add(e);
  }
  const glow = glowSprite(0xff3a2a, 1.4, 0.5);
  glow.position.set(0, 0.7, 0.5);
  g.add(body, head, eyes, glow);
  addRim(g);
  const legs = [];
  for (let i = 0; i < 8; i++) {
    const side = i < 4 ? 1 : -1;
    const k = i % 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.012, 1.35, 4), DARK());
    leg.position.set(side * (0.42 + k * 0.06), 0.55, -0.45 + k * 0.3);
    leg.rotation.z = side * (0.9 + k * 0.1);
    leg.rotation.x = (k - 1.5) * 0.22;
    g.add(leg);
    legs.push(leg);
  }
  g.userData.legs = legs;
  return g;
}

function buildLantern() {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.42, 0.74, 10, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x2a1d18,
      roughness: 0.82,
      metalness: 0.1,
      emissive: 0x0f3a44,
      emissiveIntensity: 0.9,
      side: THREE.DoubleSide,
    })
  );
  shell.position.y = 1.16;
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0x9feaff })
  );
  core.position.y = 1.14;
  const glow = glowSprite(0x6fd8ff, 2.3, 0.52);
  glow.position.y = 1.14;
  const aura = glowSprite(0x4fb8ff, 3.4, 0.13);
  aura.position.y = 1.05;
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.33, 0.1, 8), IRON());
  capTop.position.y = 1.57;
  const capBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.2, 0.1, 8), IRON());
  capBottom.position.y = 0.75;
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.95, 4), IRON());
  chain.position.y = 2.02;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), RED());
  eyeL.position.set(0.1, 1.2, 0.34);
  const eyeR = eyeL.clone();
  eyeR.position.x = -0.1;
  g.add(shell, core, glow, aura, capTop, capBottom, chain, eyeL, eyeR);
  addRim(g, 0x6fd0ff, 0.2);
  g.position.y = 0.15;
  g.userData.core = core;
  g.userData.aura = aura;
  g.userData.chain = chain;
  return g;
}

function buildBoss() {
  const glb = getModel('boss');
  if (glb) {
    const g = new THREE.Group();
    fitModel(glb, 3.9);
    g.add(glb);

    // 胸口空洞的暗红内光
    const chest = glowSprite(0xff2418, 1.5, 0.6);
    chest.position.set(0, 2.32, 0.55);
    const aura = glowSprite(0xff2a18, 5.2, 0.14);
    aura.position.y = 2.0;
    g.add(chest, aura);
    g.userData.isGLB = true;
    g.userData.chest = chest;
    return g;
  }

  const g = new THREE.Group();
  const robe = new THREE.Mesh(new THREE.ConeGeometry(1.85, 4.2, 10, 1, true), DARK());
  robe.position.y = 2.1;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 1.7, 6, 12), DARK());
  body.position.y = 3.2;
  const mask = new THREE.Mesh(new THREE.SphereGeometry(1.06, 24, 20), BONE());
  mask.scale.set(0.95, 1.22, 0.72);
  mask.position.y = 4.55;
  const crack = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.018, 4, 24, Math.PI * 1.3),
    new THREE.MeshBasicMaterial({ color: 0x2a0a08 })
  );
  crack.position.set(0, 4.6, 0.7);
  crack.rotation.z = 0.7;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), RED());
  eyeL.position.set(0.34, 4.68, 0.64);
  const eyeR = eyeL.clone();
  eyeR.position.x = -0.34;
  const glow = glowSprite(0xff3a2a, 4.2, 0.55);
  glow.position.y = 4.6;
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.035, 6, 64),
    new THREE.MeshBasicMaterial({ color: 0xffb45e, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending })
  );
  halo.position.y = 4.55;
  halo.rotation.x = 0.2;
  // 两只悬空的手
  const hands = [];
  for (const side of [-1, 1]) {
    const hand = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.7), BONE());
    hand.add(palm);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.02, 0.85, 5), BONE());
      f.position.set((i - 1.5) * 0.11, -0.1, 0.55);
      f.rotation.x = 0.9;
      hand.add(f);
    }
    hand.position.set(side * 2.6, 3.3, 0.2);
    hand.rotation.z = side * -0.2;
    g.add(hand);
    hands.push(hand);
  }
  // 背后的残破剑轮
  const blades = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.05), IRON());
    const a = (i / 6) * TAU;
    b.position.set(Math.cos(a) * 2.1, 4.4 + Math.sin(a) * 2.1, -0.7);
    b.rotation.z = a + Math.PI / 2;
    blades.add(b);
  }
  g.add(robe, body, mask, crack, eyeL, eyeR, glow, halo, blades);
  addRim(g, 0xff4a36, 0.26, 1.03);
  g.userData.hands = hands;
  g.userData.mask = mask;
  g.userData.halo = halo;
  g.userData.blades = blades;
  return g;
}

const TYPES = {
  shade: {
    hp: 96,
    speed: 3.8,
    dmg: 14,
    radius: 0.7,
    name: '心影',
    build: buildShade,
    scale: 1,
  },
  sword: {
    hp: 78,
    speed: 4.4,
    dmg: 21,
    radius: 0.6,
    name: '剑魇',
    build: buildSword,
    scale: 1,
  },
  spider: {
    hp: 92,
    speed: 3.1,
    dmg: 12,
    radius: 0.85,
    name: '蚀念蛛',
    build: buildSpider,
    scale: 1,
  },
  lantern: {
    hp: 70,
    speed: 2.8,
    dmg: 17,
    radius: 0.62,
    name: '怨灯',
    build: buildLantern,
    scale: 1,
  },
};

export class Enemy {
  constructor({ scene, fx, audio, type, level = 1, pos, boss = false, elite = false }) {
    this.scene = scene;
    this.fx = fx;
    this.audio = audio;
    this.type = boss ? 'boss' : type;
    this.isBoss = boss;
    this.elite = !!elite && !boss;
    this.level = level;
    this.alive = true;
    this.dying = 0;
    this.broke = false;
    this.windupDur = boss ? 0.75 : 0.7;

    const cfg = boss
      ? { hp: 1450, speed: 2.6, dmg: 22, radius: 2.2, name: '无相心魔', build: buildBoss, scale: 1 }
      : TYPES[type] || TYPES.shade;
    this.cfg = cfg;
    const hpMul = boss ? 1 + (level - 1) * 0.32 : 1 + (level - 1) * 0.36;
    const eliteMul = this.elite ? 2.0 : 1;
    this.maxHp = Math.round(cfg.hp * hpMul * eliteMul);
    this.hp = this.maxHp;
    this.speed = cfg.speed * (1 + (level - 1) * 0.055) * (this.elite ? 1.06 : 1);
    this.dmgMul = (1 + (level - 1) * 0.22) * (this.elite ? 1.28 : 1);
    // 层数越高，出手越紧；残血再快半拍，后期不能只靠数值碾压
    this.coolScale = Math.max(0.55, 1 - (level - 1) * 0.045);

    this.root = new THREE.Group();
    this.root.position.copy(pos);
    this.model = cfg.build();
    this.model.scale.setScalar(cfg.scale * (boss ? 1 : 0.95 + Math.random() * 0.12) * (this.elite ? 1.14 : 1));
    // 受击回弹单独挂一层，避免每帧 add 到模型旋转上产生累积漂移
    this.animRoot = new THREE.Group();
    this.animRoot.add(this.model);
    this.root.add(this.animRoot);

    // 精英脚下多一圈金环，远远就能分清该先打谁
    if (this.elite) {
      this.eliteRing = new THREE.Mesh(
        new THREE.RingGeometry(1.35, 1.55, 40),
        new THREE.MeshBasicMaterial({
          color: 0xffc46b,
          transparent: true,
          opacity: 0.42,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      this.eliteRing.rotation.x = -Math.PI / 2;
      this.eliteRing.position.y = 0.05;
      this.root.add(this.eliteRing);
    }
    this.root.rotation.y = Math.random() * TAU;
    this.scene.add(this.root);
    this.shadow = shadowMesh(boss ? 5.5 : 1.9);
    this.shadow.position.set(pos.x, 0.03, pos.z);
    if (boss) this.shadow.material.opacity = 0.7;
    scene.add(this.shadow);

    // Boss 的近战不再只靠地面圈：给它一把会实体挥出去的心剑
    this.warBlade = boss ? this._buildWarBlade() : null;

    this.pos = this.root.position;
    this.radius = cfg.radius;
    this.state = 'spawn';
    this.t = 0;
    this.cool = 0.7 + Math.random() * 0.8;
    this.facing = 0;
    this.spawnT = 0.65;
    this.phase = 1;
    // 破势：只对 Boss 生效。弹反与重击会把它往上顶，满了就跪地露出处决窗口。
    this.posture = 0;
    this.postureMax = 100;
    this.postureCd = 0;
    this.breakSerial = 0;
    this.comboIdx = 0;
    this.summoned = false;
    this.flash = 0;
    // 受击回弹：来向在本地坐标里的分量，叠加到模型姿态上
    this.recoil = 0;
    this.recoilX = 0;
    this.recoilZ = 0;
    this.mats = [];
    this.model.traverse((o) => {
      if (o.isMesh && o.material && o.material.emissive) {
        o.material = o.material.clone();
        this.mats.push(o.material);
      }
    });

    this.tele = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.MeshBasicMaterial({
        map: teleTex,
        color: 0xff2a20,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.tele.rotation.x = -Math.PI / 2;
    this.tele.position.y = 0.04;
    this.tele.visible = false;
    scene.add(this.tele);

    // 预警圈内的填充盘：会随蓄力从中心铺满，给玩家一个明确的“还有多久”
    this.teleFill = new THREE.Mesh(
      new THREE.CircleGeometry(1, 48),
      new THREE.MeshBasicMaterial({
        map: teleTex,
        color: 0xff2a20,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.teleFill.rotation.x = -Math.PI / 2;
    this.teleFill.position.y = 0.035;
    this.teleFill.visible = false;
    scene.add(this.teleFill);

    // 神识标记：雾里也能看到一道青色光柱 + 脚下圆环
    this.fogHidden = false;
    this.revealed = false;
    this.revealH = boss ? 7.5 : 3.2;
    this.revealBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(boss ? 0.55 : 0.18, boss ? 0.9 : 0.32, this.revealH, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x9fe8ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    this.revealBeam.renderOrder = 40;
    this.revealBeam.visible = false;
    scene.add(this.revealBeam);
    this.revealRing = new THREE.Mesh(
      new THREE.RingGeometry(0.72, 1, 40),
      new THREE.MeshBasicMaterial({
        color: 0x9fe8ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    this.revealRing.rotation.x = -Math.PI / 2;
    this.revealRing.scale.setScalar(boss ? 2.6 : 1.1);
    this.revealRing.renderOrder = 41;
    this.revealRing.visible = false;
    scene.add(this.revealRing);

    this.zones = [];
    this.onDeath = null;
    this.spawnFx();
  }

  spawnFx() {
    const y = this.isBoss ? 3 : 1;
    this.fx.ring(new THREE.Vector3(this.pos.x, 0.05, this.pos.z), 0xff4a36, this.isBoss ? 4.5 : 1.6, 0.6);
    this.fx.spark(new THREE.Vector3(this.pos.x, y, this.pos.z), 0xff5a3a, this.isBoss ? 30 : 12, 5, 0.24);
    this.audio.spawn();
  }

  /** Boss 的实体心剑：平时隐藏，进入近战连段时显形并真的挥出去 */
  _buildWarBlade() {
    const g = new THREE.Group();
    g.visible = false;
    g.position.set(1.9, 2.6, 0.7);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xff3a22, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffe2c8, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    // 刀身：长条 + 前尖，宽度足够在远处也看清刀势
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, 6.0), glowMat);
    blade.position.z = 3.3;
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 6.3), coreMat);
    core.position.z = 3.3;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.7, 7), glowMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = 7.05;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 0.34), coreMat);
    guard.position.z = 0.28;
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.95), glowMat);
    grip.position.z = -0.38;
    g.add(blade, core, tip, guard, grip);

    // 刀锋扫过的空中残弧：从上方镜头看，这比贴地圆圈更像一记大横斩
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xff5a2a, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const arc = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 7.4, 48, 1, Math.PI / 2 - 0.78, 1.56),
      arcMat
    );
    arc.rotation.x = -Math.PI / 2;
    arc.position.y = 1.9;
    arc.visible = false;
    this.root.add(arc);

    g.userData.glowMat = glowMat;
    g.userData.coreMat = coreMat;
    g.userData.arc = arc;
    g.userData.arcMat = arcMat;
    g.userData.op = 0;
    this.root.add(g);
    return g;
  }

  get hpPct() {
    return this.maxHp ? this.hp / this.maxHp : 0;
  }

  setTelegraph(radius, opacity = 0.7, color = 0xff2a20, fill = 0) {
    if (this.fogHidden) {
      this.tele.visible = false;
      this.teleFill.visible = false;
      return;
    }
    this.tele.visible = opacity > 0.01;
    // 蓄力越满，预警圈越亮、越偏白：最后一瞬不用看数值也知道要出手了
    const f = Math.max(0, Math.min(1, fill));
    const hot = Math.max(0, Math.min(1, (f - 0.68) / 0.32));
    this.tele.material.opacity = opacity * (1 + hot * 0.4);
    this.tele.material.color.set(color).lerp(teleHotColor, hot * 0.5);
    this.tele.scale.setScalar(radius * (1 + hot * 0.045));
    this.tele.position.set(this.pos.x, 0.045, this.pos.z);
    // 预警图自己会转，纯色圆圈看起来才不像 UI 贴片
    this.teleSpin = (this.teleSpin || 0) + 0.016;
    this.tele.rotation.z = this.teleSpin * 0.5;

    this.teleFill.visible = opacity > 0.01 && f > 0.01;
    if (this.teleFill.visible) {
      this.teleFill.material.opacity = Math.min(0.28, opacity * (0.36 + hot * 0.3));
      this.teleFill.material.color.set(color).lerp(teleHotColor, hot * 0.35);
      this.teleFill.scale.setScalar(radius * (0.12 + f * 0.86));
      this.teleFill.position.set(this.pos.x, 0.035, this.pos.z);
      this.teleFill.rotation.z = -this.teleSpin * 0.9;
    }
  }

  setFogHidden(hidden) {
    const next = !!hidden;
    if (this.fogHidden === next) return;
    this.fogHidden = next;
    if (!this.alive) return;
    this.root.visible = !next;
    this.shadow.visible = !next;
    if (next) {
      this.tele.visible = false;
      this.teleFill.visible = false;
      for (const z of this.zones) {
        z.mesh.visible = false;
        if (z.fill) z.fill.visible = false;
      }
    } else {
      for (const z of this.zones) {
        z.mesh.visible = true;
        if (z.fill) z.fill.visible = true;
      }
    }
  }

  setRevealed(on) {
    this.revealed = !!on;
  }

  _updateReveal() {
    const on = this.revealed && this.alive;
    this.revealBeam.visible = on;
    this.revealRing.visible = on;
    if (!on) return;
    const pulse = 0.5 + Math.sin(this.t * 5.2 + this.pos.x) * 0.25;
    this.revealBeam.position.set(this.pos.x, this.revealH / 2, this.pos.z);
    this.revealRing.position.set(this.pos.x, 0.06, this.pos.z);
    this.revealBeam.material.opacity = 0.08 + pulse * 0.09;
    this.revealRing.material.opacity = 0.22 + pulse * 0.18;
    const s = (this.isBoss ? 2.6 : 1.1) * (1 + ((this.t * 0.7) % 1) * 0.45);
    this.revealRing.scale.setScalar(s);
  }

  takeDamage(amount, { knockback = 0, from = null, crit = false, heavy = false, dir = null } = {}) {
    if (!this.alive) return 0;
    let dmg = Math.max(1, Math.round(amount));
    this.broke = false;
    // Boss 破势：平时吃刀会慢慢积，破势跪地时反过来吃额外伤害
    if (this.isBoss) {
      if (this.state === 'broken') {
        // 处决窗口：所有来源统一放大，避免和主角结算再叠一次
        dmg = Math.round(dmg * 2.2);
      } else {
        this.postureCd = 1.6;
        this.posture = Math.min(this.postureMax, this.posture + (heavy ? 10 : crit ? 8 : 4.5));
        // 这一刀会打死就不再跪地，免得死亡和破势演出打架
        if (this.posture >= this.postureMax && this.hp - dmg > 0) this._breakPosture();
      }
    }
    // 破招：在敌人抬手后半段打中，直接打断并吃额外伤害
    if (!this.isBoss && this.state === 'windup' && this.t > this.windupDur * 0.45) {
      this.broke = true;
      dmg = Math.round(dmg * 1.3);
      this.state = 'stagger';
      this.t = 0;
      this.cool = Math.max(this.cool, 0.75);
      this.tele.visible = false;
      this.teleFill.visible = false;
      this.fx.ring(new THREE.Vector3(this.pos.x, 0.05, this.pos.z), 0xffd27a, 2.2, 0.4);
      this.fx.spark(new THREE.Vector3(this.pos.x, 1.2, this.pos.z), 0xffe0a0, 14, 6, 0.22);
    }
    this.hp -= dmg;
    this.flash = 0.085;
    this.fx.damageNumber(new THREE.Vector3(this.pos.x, this.isBoss ? 3.4 : 1.6, this.pos.z), dmg, crit || this.broke ? 'crit' : 'hit');
    this.fx.impact(new THREE.Vector3(this.pos.x, this.isBoss ? 3 : 1.2, this.pos.z), {
      color: this.broke ? 0xffd27a : crit ? 0xffd9a0 : 0xff9a6a,
      power: this.isBoss ? 8.5 : crit ? 6.5 : 5.2,
      crit: !!(crit || this.broke),
      y: this.isBoss ? 3 : 1.2,
      dir,
    });
    this.audio.hit(crit);
    if (heavy || this.broke) this.audio.hitHeavy();
    // 受击方向决定躯干往哪边弹：正打后仰、侧打歪身，重击幅度更大
    if (from) {
      const dx = this.pos.x - from.x;
      const dz = this.pos.z - from.z;
      const l = Math.hypot(dx, dz) || 1;
      const c = Math.cos(this.facing);
      const sn = Math.sin(this.facing);
      this.recoilX = (dx * c - dz * sn) / l;
      this.recoilZ = (dx * sn + dz * c) / l;
      this.recoil = Math.min(1.1, 0.55 + dmg / 95) * (heavy ? 1.35 : 1);
    }
    if (this.isBoss) {
      this.root.position.x += (Math.random() - 0.5) * 0.08;
      this.root.position.z += (Math.random() - 0.5) * 0.08;
    } else if (knockback > 0 && from) {
      const dx = this.pos.x - from.x;
      const dz = this.pos.z - from.z;
      const l = Math.hypot(dx, dz) || 1;
      const kb = knockback / (heavy ? 1 : 1.6);
      this.pos.x += (dx / l) * kb * 0.22;
      this.pos.z += (dz / l) * kb * 0.22;
    }
    if (heavy && !this.isBoss) {
      this.state = 'stagger';
      this.t = 0;
      this.cool = Math.max(this.cool, 0.5);
    }
    if (this.hp <= 0) this._die();
    return dmg;
  }

  /** 被完美弹反：打断抬手，杂兵长硬直，Boss 只吃一瞬踉跄 */
  parried(from) {
    if (!this.alive) return;
    this.tele.visible = false;
    this.teleFill.visible = false;
    this.flash = 0.09;
    this.recoil = 0.95;
    if (from) {
      const dx = this.pos.x - from.x;
      const dz = this.pos.z - from.z;
      const l = Math.hypot(dx, dz) || 1;
      const c = Math.cos(this.facing);
      const sn = Math.sin(this.facing);
      this.recoilX = (dx * c - dz * sn) / l;
      this.recoilZ = (dx * sn + dz * c) / l;
    }
    if (this.isBoss) {
      // 弹反是削破势最狠的一刀：一次 34 点，三次完美弹反就能把 Boss 打跪
      this.postureCd = 1.8;
      this.posture = Math.min(this.postureMax, this.posture + 34);
      this.state = 'recover';
      this.t = 0;
      this.cool = Math.max(this.cool, 1.0);
      if (this.posture >= this.postureMax) this._breakPosture();
    } else {
      this.state = 'stagger';
      this.t = 0;
      this.cool = Math.max(this.cool, 1.35);
    }
    this.fx.ring(new THREE.Vector3(this.pos.x, 0.05, this.pos.z), 0xffe0a0, 2.4, 0.42);
    this.fx.spark(new THREE.Vector3(this.pos.x, 1.2, this.pos.z), 0xfff0c0, 16, 6.5, 0.24);
    this.audio.hitHeavy?.();
  }

  _die() {
    this.alive = false;
    this.hp = 0;
    this.dying = 0.001;
    // 死在雾里也要让玩家看见残念散尽
    this.fogHidden = false;
    this.root.visible = true;
    this.shadow.visible = true;
    this.revealed = false;
    this.revealBeam.visible = false;
    this.revealRing.visible = false;
    this.tele.visible = false;
    this.teleFill.visible = false;
    this.fx.ring(new THREE.Vector3(this.pos.x, 0.05, this.pos.z), this.elite ? 0xffc46b : 0xff7a4a, this.isBoss ? 7 : this.elite ? 3.6 : 2.2, 0.7);
    this.fx.impact(new THREE.Vector3(this.pos.x, this.isBoss ? 3 : 1.2, this.pos.z), {
      color: this.elite || this.isBoss ? 0xffd27a : 0xff8a5a,
      power: this.isBoss ? 12 : this.elite ? 8 : 6,
      crit: this.isBoss || this.elite,
      y: this.isBoss ? 3 : 1.2,
    });
    // 残念上升：给死亡一个方向，而不是原地炸开就没了
    this.fx.spark(new THREE.Vector3(this.pos.x, this.isBoss ? 2.2 : 0.9, this.pos.z), 0xffc890, this.isBoss ? 26 : this.elite ? 16 : 10, this.isBoss ? 2.2 : 1.4, 0.16, { up: 1.0, grav: -0.6, life: 0.6, drag: 1.2 });
    this.audio.kill(this.isBoss);
    if (this.onDeath) this.onDeath(this);
    // 残念散尽
    this.root.traverse((o) => {
      if (o.isMesh && o.material) {
        o.material.transparent = true;
      }
    });
  }

  update(dt, ctx) {
    if (this.dying > 0) {
      this.dying += dt;
      const k = Math.min(1, this.dying / 0.65);
      this.root.scale.setScalar(1 - k * 0.92);
      this.root.position.y = k * 1.2;
      this.root.rotation.y += dt * 2.5;
      this.shadow.material.opacity = 0.7 * (1 - k);
      if (k >= 1 && !this.removed) {
        this.removed = true;
        this.cleanup();
      }
      return;
    }
    if (!this.alive) return;

    // 记住 ctx：parried / takeDamage 可能在 update 之外被调用，破势演出要用到它
    this.ctx = ctx;
    this.t += dt;
    // 破势自然回落；刚被打中的 1.6 秒内不回，免得连打时永远攒不满
    if (this.isBoss && this.state !== 'broken') {
      if (this.postureCd > 0) this.postureCd = Math.max(0, this.postureCd - dt);
      else this.posture = Math.max(0, this.posture - 7 * dt);
    }
    const rage = this.hpPct < 0.35 ? 0.72 : 1;
    this.cool = Math.max(0, this.cool - (dt / (this.coolScale * rage)));
    this.flash = Math.max(0, this.flash - dt);
    this.recoil = Math.max(0, this.recoil - dt * 4.2);

    // 受击闪光：只让边缘烧红，别在泛光下糊成一整块浅色剪影
    const f = this.flash > 0 ? Math.min(1, this.flash / 0.085) : 0;
    for (const m of this.mats) {
      if (this.isBoss) {
        // Boss 本身体积大，整块提亮会糊成剪影；只给一点极轻的边缘烧红，
        // 受击反馈主要交给 impact 的白芯闪光和火花。
        m.emissiveIntensity = 1.15 + f * 0.12;
        if (f > 0) m.emissive.setRGB(0.31 + f * 0.1, 0.07 + f * 0.03, 0.05 + f * 0.015);
        else m.emissive.setHex(0x3a0d0a);
      } else {
        m.emissiveIntensity = 1.15 + f * 0.55;
        if (f > 0) m.emissive.setRGB(0.3 + f * 0.28, 0.06 + f * 0.15, 0.05 + f * 0.12);
        else m.emissive.setHex(0x2c0d10);
      }
    }

    if (this.state === 'spawn') {
      this.spawnT -= dt;
      const k = 1 - Math.max(0, this.spawnT) / 0.65;
      this.root.scale.setScalar(0.2 + k * 0.8);
      this.root.position.y = (1 - k) * -1.2;
      if (this.spawnT <= 0) {
        this.state = 'chase';
        this.root.position.y = 0;
        this.root.scale.setScalar(1);
      }
      return;
    }

    this.shadow.position.set(this.pos.x, 0.03, this.pos.z);
    this.tele.position.set(this.pos.x, 0.045, this.pos.z);
    this.teleFill.position.set(this.pos.x, 0.035, this.pos.z);
    this._updateReveal();

    if (this.isBoss) this._bossAI(dt, ctx);
    else if (this.type === 'shade') this._shadeAI(dt, ctx);
    else if (this.type === 'sword') this._swordAI(dt, ctx);
    else if (this.type === 'lantern') this._lanternAI(dt, ctx);
    else this._spiderAI(dt, ctx);

    // 保持在场地内
    const d = Math.hypot(this.pos.x, this.pos.z);
    if (d > 19) {
      this.pos.x = (this.pos.x / d) * 19;
      this.pos.z = (this.pos.z / d) * 19;
    }

    // 面向玩家（模型 +Z）
    const tx = ctx.playerPos.x - this.pos.x;
    const tz = ctx.playerPos.z - this.pos.z;
    const want = Math.atan2(tx, tz);
    let dd = want - this.facing;
    while (dd > Math.PI) dd -= TAU;
    while (dd < -Math.PI) dd += TAU;
    this.facing += dd * Math.min(1, dt * 5);
    this.root.rotation.y = this.facing;

    this._anim(dt);
  }

  _anim(dt) {
    const ud = this.model.userData;
    const t = performance.now() / 1000;
    if (this.type === 'shade') {
      this.model.position.y = 0.12 + Math.sin(t * 2.2 + this.pos.x) * 0.08;
      if (ud.arms) {
        ud.arms[0].rotation.x = Math.sin(t * 2.4) * 0.18;
        ud.arms[1].rotation.x = -Math.sin(t * 2.4) * 0.18;
      }
      if (this.state === 'windup') {
        this.model.rotation.x = -0.18;
      } else if (this.state === 'strike') {
        this.model.rotation.x = 0.28;
      } else {
        this.model.rotation.x += (0 - this.model.rotation.x) * Math.min(1, dt * 10);
      }
    } else if (this.type === 'sword') {
      if (ud.isGLB) {
        // 持剑武者：脚踩地，起手后撤、突进前压，靠躯干而不是整体旋转做动作
        this.model.position.y = Math.sin(t * 2.2 + this.pos.x) * 0.035;
        this.model.rotation.y = Math.sin(t * 1.1) * 0.05;
        const lean = this.state === 'windup' ? -0.24 : this.state === 'dash' ? 0.34 : this.state === 'recover' ? 0.08 : 0;
        const tilt = this.state === 'windup' ? 0.1 : this.state === 'dash' ? -0.12 : 0;
        this.model.rotation.x += (lean - this.model.rotation.x) * Math.min(1, dt * (this.state === 'dash' ? 14 : 8));
        this.model.rotation.z += (tilt - this.model.rotation.z) * Math.min(1, dt * 8);
      } else {
        this.model.position.y = 0.55 + Math.sin(t * 2.5 + this.pos.x) * 0.14;
        this.model.rotation.y += dt * 0.8;
        if (this.state === 'windup') {
          this.model.rotation.x += (-0.5 - this.model.rotation.x) * Math.min(1, dt * 10);
        } else {
          this.model.rotation.x += (0.22 - this.model.rotation.x) * Math.min(1, dt * 10);
        }
      }
    } else if (this.type === 'lantern') {
      this.model.position.y = 0.12 + Math.sin(t * 1.7 + this.pos.x) * 0.12;
      if (ud.core) {
        const pulse = 0.85 + Math.sin(t * 4.2 + this.pos.y) * 0.15 + (this.state === 'windup' ? 0.4 : 0);
        ud.core.scale.setScalar(pulse);
        if (ud.aura) ud.aura.material.opacity = 0.1 + pulse * 0.06;
      }
      if (ud.chain) ud.chain.rotation.z = Math.sin(t * 1.3) * 0.08;
      if (this.state === 'windup') {
        this.model.rotation.x += (-0.2 - this.model.rotation.x) * Math.min(1, dt * 8);
      } else {
        this.model.rotation.x += (0 - this.model.rotation.x) * Math.min(1, dt * 6);
      }
    } else if (this.type === 'spider') {
      if (ud.isGLB) {
        // 八足贴地的细碎起伏，比整体左右摇更像活物
        const sk = Math.sin(t * 13 + this.pos.x);
        this.model.rotation.z = sk * 0.028;
        this.model.rotation.x = Math.sin(t * 9.3) * 0.02;
        this.model.position.y = Math.abs(sk) * 0.03 + (this.state === 'windup' ? 0.07 : 0);
      } else {
        if (ud.legs) {
          ud.legs.forEach((l, i) => {
            l.rotation.x = (i % 4 - 1.5) * 0.22 + Math.sin(t * 7 + i) * 0.12;
          });
        }
        this.model.position.y = Math.sin(t * 3) * 0.04;
      }
    } else if (this.isBoss) {
      // 近战连段要有身体语言：起手后仰蓄力，出刀整体前压
      let leanX = 0;
      if (this.state === 'broken') leanX = 0.5;
      else if (this.state === 'meleeWindup') leanX = -0.3;
      else if (this.state === 'meleeStrike') leanX = 0.44;
      const rate = this.state === 'meleeStrike' ? 18 : 6;
      this.model.rotation.x += (leanX - this.model.rotation.x) * Math.min(1, dt * rate);
      this.model.position.y = this.state === 'broken'
        ? -0.12 + Math.sin(t * 3.2) * 0.03
        : 0.15 + Math.sin(t * 1.1) * 0.12;
      if (ud.hands) {
        const reach = this.state === 'meleeStrike' ? 1.0 : this.state === 'meleeWindup' ? -0.35 : 0;
        ud.hands[0].position.z = 0.2 + reach + Math.sin(t * 1.4) * 0.25;
        ud.hands[1].position.z = 0.2 + reach + Math.cos(t * 1.3) * 0.25;
        ud.hands[0].rotation.x = Math.sin(t) * 0.1 - reach * 0.35;
        ud.hands[1].rotation.x = Math.cos(t) * 0.1 - reach * 0.35;
      }
      if (ud.blades) ud.blades.rotation.z += dt * 0.16;
      if (ud.halo) ud.halo.rotation.z += dt * 0.3;
      if (this.flash > 0) this.model.position.x = (Math.random() - 0.5) * 0.12;
      else this.model.position.x = 0;
      this._animWarBlade(dt, t);
    }

    // 受击回弹叠加在所有常态动作之上：不打断 AI，只让“被打到”这件事看得见。
    // 回弹值挂在 animRoot 上并按绝对值写入，模型自身的动作不会和它互相累积。
    if (this.recoil > 0.002) {
      const r = this.recoil;
      this.animRoot.rotation.x = this.recoilZ * r * 0.3;
      this.animRoot.rotation.z = -this.recoilX * r * 0.34;
      this.animRoot.position.x = this.recoilX * r * 0.08;
      this.animRoot.position.z = this.recoilZ * r * 0.08;
    } else if (this.animRoot.rotation.x || this.animRoot.rotation.z || this.animRoot.position.x || this.animRoot.position.z) {
      this.animRoot.rotation.x = 0;
      this.animRoot.rotation.z = 0;
      this.animRoot.position.x = 0;
      this.animRoot.position.z = 0;
    }
  }

  /** 心剑：显形、蓄力、横扫、收刀的完整节奏，配合刀光层一起读 */
  _animWarBlade(dt, t) {
    const wb = this.warBlade;
    if (!wb) return;
    const st = this.state;
    let target = 0;
    if (st === 'meleeApproach') target = 0.6;
    else if (st === 'meleeWindup') target = 0.95;
    else if (st === 'meleeStrike') target = 1;
    else if (st === 'meleeRecover') target = Math.max(0, 1 - this.t / 0.35);
    const prev = wb.userData.op || 0;
    const op = prev + (target - prev) * Math.min(1, dt * 14);
    wb.userData.op = op;
    wb.visible = op > 0.015;

    const fin = this.comboIdx === 2;
    const glowMat = wb.userData.glowMat;
    const coreMat = wb.userData.coreMat;
    glowMat.color.setHex(fin ? 0xff1e10 : 0xff4a24);
    glowMat.opacity = op * (0.72 + Math.sin(t * 30) * 0.08);
    coreMat.opacity = op * 0.95;
    coreMat.color.setHex(fin ? 0xffd0a8 : 0xfff0d8);

    // 起手举刀 → 出刀斜劈 → 收招落刀
    let rx = -0.5, ry = 0.95, rz = 0.18;
    if (st === 'meleeWindup') {
      rx = -1.35; ry = 0.35; rz = 0.42;
    } else if (st === 'meleeStrike') {
      rx = 0.5; ry = -0.95; rz = -0.28;
    } else if (st === 'meleeRecover') {
      rx = 0.15; ry = -0.5; rz = -0.1;
    }
    const rate = st === 'meleeStrike' ? 26 : 9;
    wb.rotation.x += (rx - wb.rotation.x) * Math.min(1, dt * rate);
    wb.rotation.y += (ry - wb.rotation.y) * Math.min(1, dt * rate);
    wb.rotation.z += (rz - wb.rotation.z) * Math.min(1, dt * rate);

    const arc = wb.userData.arc;
    const arcMat = wb.userData.arcMat;
    if (arc) {
      const k = st === 'meleeStrike' ? Math.min(1, this.t / 0.22) : 0;
      arc.visible = k > 0.001;
      if (arc.visible) {
        arcMat.opacity = (1 - k) * 0.5;
        arcMat.color.setHex(fin ? 0xff2a12 : 0xff5a2a);
        arc.scale.setScalar(0.85 + k * 0.25);
        arc.rotation.z = -0.35 + k * 0.7;
      }
    }
  }

  _shadeAI(dt, ctx) {
    const dx = ctx.playerPos.x - this.pos.x;
    const dz = ctx.playerPos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    if (this.state === 'stagger') {
      this.root.position.x += Math.sin(this.t * 30) * dt * 0.4;
      if (this.t > 0.4) this.state = 'chase';
      return;
    }
    if (this.state === 'chase') {
      this.setTelegraph(1.6, 0);
      if (dist > 2.0) {
        const sp = this.speed * (this.hpPct < 0.4 ? 1.25 : 1);
        this.pos.x += (dx / dist) * sp * dt;
        this.pos.z += (dz / dist) * sp * dt;
      } else if (this.cool <= 0 && (!ctx.canAttack || ctx.canAttack(this))) {
        this.state = 'windup';
        this.t = 0;
        this.windupDur = 0.68;
        this.audio.enemyWarn();
      }
      // 轻微绕行，避免完全重叠
      this.pos.x += (-dz / dist) * Math.sin(this.t * 1.3) * dt * 0.6;
      this.pos.z += (dx / dist) * Math.sin(this.t * 1.3) * dt * 0.6;
    } else if (this.state === 'windup') {
      const windK = Math.min(1, this.t / 0.68);
      this.setTelegraph(2.9, 0.35 + Math.sin(this.t * 28) * 0.2, 0xff2a20, windK);
      if (this.t >= 0.68) {
        this.state = 'strike';
        this.t = 0;
        this.audio.enemySlash();
        ctx.fx.slash(new THREE.Vector3(this.pos.x, 1.2, this.pos.z), this.facing, {
          color: 0xff5a44,
          size: 2.8,
          dur: 0.18,
        });
        if (dist < 3.0) ctx.damagePlayer(this.cfg.dmg * this.dmgMul, this.pos);
        this.cool = 1.55;
      }
    } else if (this.state === 'strike') {
      this.setTelegraph(2.9, 0);
      if (this.t > 0.22) {
        this.state = 'chase';
        this.t = 0;
      }
    }
  }

  _swordAI(dt, ctx) {
    const dx = ctx.playerPos.x - this.pos.x;
    const dz = ctx.playerPos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    if (this.state === 'chase') {
      this.setTelegraph(1.3, 0);
      // 保持 5~8 米，横向游走
      const want = dist > 8 ? 1 : dist < 5 ? -1 : 0;
      this.pos.x += (dx / dist) * this.speed * want * dt;
      this.pos.z += (dz / dist) * this.speed * want * dt;
      this.pos.x += (-dz / dist) * dt * 2.0;
      this.pos.z += (dx / dist) * dt * 2.0;
      if (this.cool <= 0 && dist < 11 && (!ctx.canAttack || ctx.canAttack(this))) {
        this.state = 'windup';
        this.t = 0;
        this.windupDur = 0.72;
        this.dashDir = new THREE.Vector3(dx / dist, 0, dz / dist);
        this.audio.enemyWarn();
      }
    } else if (this.state === 'windup') {
      const windK = Math.min(1, this.t / 0.72);
      this.setTelegraph(1.1, 0.4 + Math.sin(this.t * 34) * 0.25, 0xff7a2a, windK);
      this.model.position.z = -Math.sin(windK * Math.PI) * 0.5;
      if (this.t >= 0.72) {
        // 重新瞄准一次
        const ddx = ctx.playerPos.x - this.pos.x;
        const ddz = ctx.playerPos.z - this.pos.z;
        const l = Math.hypot(ddx, ddz) || 1;
        this.dashDir.set(ddx / l, 0, ddz / l);
        this.state = 'dash';
        this.t = 0;
        this.hitDone = false;
        this.audio.enemySlash();
      }
    } else if (this.state === 'dash') {
      this.setTelegraph(1.1, 0);
      this.pos.x += this.dashDir.x * 25 * dt;
      this.pos.z += this.dashDir.z * 25 * dt;
      this.model.position.z = 0;
      if (!this.hitDone && dist < 2.1) {
        this.hitDone = true;
        ctx.damagePlayer(this.cfg.dmg * this.dmgMul, this.pos);
        ctx.fx.spark(new THREE.Vector3(this.pos.x, 1.2, this.pos.z), 0xff8a5a, 10, 6, 0.2);
      }
      if (this.t > 0.24) {
        this.state = 'recover';
        this.t = 0;
        this.cool = 1.5;
      }
    } else if (this.state === 'recover') {
      if (this.t > 0.55) {
        this.state = 'chase';
        this.t = 0;
      }
    } else if (this.state === 'stagger') {
      if (this.t > 0.35) this.state = 'chase';
    }
  }

  _spiderAI(dt, ctx) {
    const dx = ctx.playerPos.x - this.pos.x;
    const dz = ctx.playerPos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    if (this.state === 'chase') {
      this.setTelegraph(1.4, 0);
      let want = 0;
      if (dist > 11) want = 1;
      else if (dist < 7) want = -1;
      this.pos.x += (dx / dist) * this.speed * want * dt;
      this.pos.z += (dz / dist) * this.speed * want * dt;
      this.pos.x += (-dz / dist) * dt * 1.4;
      this.pos.z += (dx / dist) * dt * 1.4;
      const front = (Math.sin(this.facing) * dx + Math.cos(this.facing) * dz) / dist;
      const aimed = front > 0.1 || dist < 4;
      if (this.cool <= 0 && dist < 15 && aimed && (!ctx.canCast || ctx.canCast(this))) {
        this.state = 'windup';
        this.t = 0;
        this.windupDur = 0.6;
        this.audio.enemyWarn();
      }
    } else if (this.state === 'windup') {
      this.setTelegraph(2.2, 0.3 + Math.sin(this.t * 22) * 0.18, 0xff3a8a, Math.min(1, this.t / 0.6));
      if (this.t >= 0.6) {
        const l = dist || 1;
        ctx.spawnProjectile({
          pos: new THREE.Vector3(this.pos.x, 1.05, this.pos.z),
          dir: new THREE.Vector3(dx / l, 0, dz / l),
          speed: 12,
          damage: this.cfg.dmg * this.dmgMul,
          color: 0xff3a6a,
          radius: 0.55,
          from: this.pos,
        });
        this.audio.cast(1);
        this.state = 'chase';
        this.t = 0;
        this.cool = 2.4;
      }
    } else if (this.state === 'stagger') {
      this.setTelegraph(1.4, 0);
      if (this.t > 0.35) this.state = 'chase';
    }
  }

  _lanternAI(dt, ctx) {
    const dx = ctx.playerPos.x - this.pos.x;
    const dz = ctx.playerPos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    if (this.state === 'chase') {
      this.setTelegraph(1.5, 0);
      // 悬在 8~12 米，太近就退，太远就贴；横向慢慢漂
      const want = dist > 12 ? 1 : dist < 8 ? -1 : 0;
      this.pos.x += (dx / dist) * this.speed * want * dt;
      this.pos.z += (dz / dist) * this.speed * want * dt;
      this.pos.x += (-dz / dist) * dt * 1.1;
      this.pos.z += (dx / dist) * dt * 1.1;
      if (this.cool <= 0 && dist < 15 && (!ctx.canCast || ctx.canCast(this))) {
        this.state = 'windup';
        this.t = 0;
        this.windupDur = 0.95;
        this.audio.enemyWarn();
      }
    } else if (this.state === 'windup') {
      const k = Math.min(1, this.t / this.windupDur);
      this.setTelegraph(2.4, 0.28 + Math.sin(this.t * 18) * 0.14, 0x7fd8ff, k);
      if (this.t >= this.windupDur) {
        const base = Math.atan2(dx, dz);
        const cnt = this.phase === 2 ? 5 : 3;
        const mid = (cnt - 1) / 2;
        for (let i = 0; i < cnt; i++) {
          const a = base + (i - mid) * 0.24;
          ctx.spawnProjectile({
            pos: new THREE.Vector3(this.pos.x, 1.25, this.pos.z),
            dir: new THREE.Vector3(Math.sin(a), 0, Math.cos(a)),
            speed: 9.5,
            damage: this.cfg.dmg * this.dmgMul * 0.9,
            color: 0x7fd8ff,
            radius: 0.45,
            from: this.pos,
          });
        }
        this.audio.cast(1);
        this.state = 'recover';
        this.t = 0;
        this.cool = 2.6;
      }
    } else if (this.state === 'recover') {
      this.setTelegraph(1.5, 0);
      if (this.t > 0.5) {
        this.state = 'chase';
        this.t = 0;
      }
    } else if (this.state === 'stagger') {
      this.setTelegraph(1.5, 0);
      if (this.t > 0.35) this.state = 'chase';
    }
  }

  /** 破势满了：Boss 跪地数秒，这段时间吃到的伤害放大，也是处决窗口 */
  _breakPosture() {
    if (this.state === 'broken') return;
    this.breakSerial += 1;
    this.posture = this.postureMax;
    this.postureCd = 3.4;
    this.state = 'broken';
    this.t = 0;
    this.cool = 0.6;
    this.tele.visible = false;
    this.teleFill.visible = false;
    this.flash = 0.18;
    this.recoil = 1.05;
    this.audio.bossRoar();
    const at = new THREE.Vector3(this.pos.x, 2.6, this.pos.z);
    this.fx.ring(new THREE.Vector3(this.pos.x, 0.06, this.pos.z), 0xffe6a8, 8.5, 0.9);
    this.fx.impact(at, { color: 0xffe0a0, power: 11, crit: true });
    this.fx.spark(at, 0xffe6b0, 44, 8, 0.32);
    if (this.fx.screenFlash) this.fx.screenFlash('#ffe6b0', 0.14, 0.5);
    const c = this.ctx;
    if (c) {
      c.shake?.(0.55);
      c.stop?.(0.14);
      c.slowmo?.(0.26);
      c.bossBreak?.();
    }
  }

  _bossAI(dt, ctx) {
    const dx = ctx.playerPos.x - this.pos.x;
    const dz = ctx.playerPos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;

    if (this.hpPct < 0.5 && this.phase === 1) {
      this.phase = 2;
      this.audio.bossRoar();
      ctx.shake(0.8);
      if (ctx.phaseFlash) ctx.phaseFlash();
      if (ctx.worldPhase) ctx.worldPhase(true);
      if (ctx.stop) ctx.stop(0.14);
      this.fx.ring(new THREE.Vector3(this.pos.x, 0.05, this.pos.z), 0xff2a20, 10, 1.1);
      this.fx.spark(new THREE.Vector3(this.pos.x, 3.2, this.pos.z), 0xff5a3a, 40, 10, 0.32);
      ctx.toast('无相心魔 · 第二相');
      // 第二相起雾：敌人藏进雾里，只能靠神识找位置
      if (ctx.mapFog) {
        ctx.mapFog(16, 0.075);
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * TAU + 0.6;
          const x = Math.max(-16, Math.min(16, this.pos.x + Math.cos(a) * 6.5));
          const z = Math.max(-16, Math.min(16, this.pos.z + Math.sin(a) * 6.5));
          if (ctx.fogCloud) ctx.fogCloud(new THREE.Vector3(x, 0, z), 5.2, 14);
        }
        ctx.toast('雾起 · F 神识');
      }
    }

    // 悬空游走
    if (this.state === 'chase') {
      this.setTelegraph(3.2, 0);
      if (dist > 9) {
        this.pos.x += (dx / dist) * this.speed * dt;
        this.pos.z += (dz / dist) * this.speed * dt;
      } else if (dist < 5.5) {
        this.pos.x -= (dx / dist) * this.speed * 0.6 * dt;
        this.pos.z -= (dz / dist) * this.speed * 0.6 * dt;
      }
      this.pos.x += (-dz / dist) * dt * 0.7;
      this.pos.z += (dx / dist) * dt * 0.7;
      if (this.cool <= 0) {
        this._bossChoose(ctx);
      }
    }

    if (this.state === 'meleeApproach') {
      // 压上来：贴到刀锋距离再抬手，玩家能从它“主动逼近”里读出要打近身了
      this.setTelegraph(2.4, 0.18, 0xff5a3a);
      const sp = this.speed * (this.phase === 2 ? 2.7 : 2.15);
      this.pos.x += (dx / dist) * sp * dt;
      this.pos.z += (dz / dist) * sp * dt;
      if (dist < 4.0 || this.t > 0.9) {
        this.state = 'meleeWindup';
        this.t = 0;
        this.comboIdx = 0;
        this.audio.enemyWarn();
      }
    } else if (this.state === 'meleeWindup') {
      const idx = this.comboIdx || 0;
      const wd = idx === 2 ? (this.phase === 2 ? 0.5 : 0.64) : (this.phase === 2 ? 0.34 : 0.44);
      this.setTelegraph(
        idx === 2 ? 4.6 : 3.7,
        0.3 + Math.sin(this.t * 32) * 0.14,
        idx === 2 ? 0xff2a20 : 0xff6a42,
        Math.min(1, this.t / wd)
      );
      // 蓄力时脚下浮起火星，远景也能看出这一刀在攒劲
      this._emberT = (this._emberT || 0) - dt;
      if (this._emberT <= 0) {
        this._emberT = 0.085;
        const a = Math.random() * TAU;
        const r = 1.1 + Math.random() * 2.9;
        ctx.fx.spark(
          new THREE.Vector3(this.pos.x + Math.cos(a) * r, 0.18, this.pos.z + Math.sin(a) * r),
          idx === 2 ? 0xff3a20 : 0xff7a48,
          2, 2.4, 0.12,
          { up: 1.0, grav: -0.4, life: 0.5, drag: 1.2 }
        );
      }
      if (this.t >= wd) {
        this.state = 'meleeStrike';
        this.t = 0;
        this.hitDone = false;
        this.audio.enemySlash();
      }
    } else if (this.state === 'meleeStrike') {
      this.setTelegraph(3.6, 0);
      if (!this.hitDone) {
        // 出刀时顺势再压半步，第一刀不容易空
        this.pos.x += (dx / dist) * 6 * dt;
        this.pos.z += (dz / dist) * 6 * dt;
        if (this.t > 0.05) {
          this.hitDone = true;
          const fin = this.comboIdx === 2;
          const reach = (fin ? 4.8 : 4.1) + 0.4;
          const front = dist > 0.001
            ? (Math.sin(this.facing) * dx + Math.cos(this.facing) * dz) / dist
            : 1;
          // 三层刀光：大弧 + 细锋线 + 半拍后的残影，避免只闪一下
          const chest = new THREE.Vector3(this.pos.x, 2.2, this.pos.z);
          const tipAt = new THREE.Vector3(
            this.pos.x + Math.sin(this.facing) * 4.2,
            2.5,
            this.pos.z + Math.cos(this.facing) * 4.2
          );
          ctx.fx.slash(chest, this.facing, {
            color: fin ? 0xff4a22 : 0xff7a48,
            core: fin ? 0xffdcb4 : 0xfff0dc,
            size: fin ? 7.4 : 5.6,
            dur: fin ? 0.28 : 0.22,
            tilt: fin ? -0.2 : 0.12,
          });
          ctx.fx.cut(tipAt, 0xffe2c0, fin ? 5.2 : 3.9, this.facing, fin ? 0.26 : 0.2);
          ctx.fx.spark(tipAt, 0xffb080, fin ? 26 : 16, fin ? 11 : 7, 0.26);
          ctx.fx.after(0.035, () => {
            ctx.fx.slash(chest, this.facing + (fin ? -0.14 : 0.14), {
              color: 0xff9a62,
              core: 0xffe8cc,
              size: fin ? 5.4 : 4.0,
              dur: 0.2,
              tilt: fin ? 0.2 : -0.14,
            });
          });
          if (dist < reach && front > 0.15) {
            ctx.damagePlayer((fin ? 30 : 17) * this.dmgMul, this.pos);
            if (fin) {
              ctx.shake(0.5);
              ctx.camPunch?.(1.0);
              ctx.fx.shockwave(new THREE.Vector3(this.pos.x, 1.9, this.pos.z), {
                color: 0xff5a2a, size: 9.5, dur: 0.6, sparks: true,
              });
              ctx.fx.shockwave(new THREE.Vector3(this.pos.x, 0.06, this.pos.z), {
                color: 0xff6a3a, size: 6.5, dur: 0.5,
              });
            } else {
              ctx.shake(0.14);
            }
          }
        }
      }
      if (this.t > 0.2) {
        if (this.comboIdx < 2) {
          this.comboIdx += 1;
          this.state = 'meleeWindup';
          this.t = 0;
          this.audio.enemyWarn();
        } else {
          this.state = 'meleeRecover';
          this.t = 0;
          this.cool = this.phase === 2 ? 1.15 : 1.55;
        }
      }
    } else if (this.state === 'meleeRecover') {
      // 三连之后留一个明确的收招破绽；二相收得更快，但不取消
      this.setTelegraph(3.2, 0);
      if (this.t > (this.phase === 2 ? 0.4 : 0.62)) {
        this.state = 'chase';
        this.t = 0;
      }
    } else if (this.state === 'broken') {
      this.setTelegraph(3.2, 0);
      if (this.t > (this.phase === 2 ? 2.4 : 2.9)) {
        this.posture = 0;
        this.postureCd = 0.8;
        this.state = 'chase';
        this.t = 0;
        this.cool = 0.55;
      }
    } else if (this.state === 'windupFan') {
      this.setTelegraph(3.2, 0.3 + Math.sin(this.t * 26) * 0.16, 0xff2a20, Math.min(1, this.t / 0.75));
      if (this.t >= 0.75) {
        const base = Math.atan2(dx, dz);
        const cnt = this.phase === 2 ? 5 : 3;
        const mid = (cnt - 1) / 2;
        for (let i = 0; i < cnt; i++) {
          const a = base + (i - mid) * 0.2;
          ctx.spawnProjectile({
            pos: new THREE.Vector3(this.pos.x, 4.2, this.pos.z),
            dir: new THREE.Vector3(Math.sin(a), -0.02, Math.cos(a)),
            speed: 15,
            damage: this.cfg.dmg * this.dmgMul,
            color: 0xff3a2a,
            radius: 0.8,
            from: this.pos,
            boss: true,
          });
        }
        this.audio.bossCast();
        this.state = 'recover';
        this.t = 0;
        this.cool = this.phase === 2 ? 1.4 : 2.0;
      }
    } else if (this.state === 'windupSlam') {
      this.setTelegraph(9, 0.18, 0xff2a20);
      // 地面预警圈
      for (const z of this.zones) {
        z.t += dt;
        const k = Math.min(1, z.t / z.delay);
        z.mesh.material.opacity = 0.2 + Math.sin(z.t * 24) * 0.12 + k * 0.4;
        z.fill.material.opacity = 0.02 + k * 0.18;
        z.mesh.scale.setScalar(z.radius * (0.4 + k * 0.6));
        if (k >= 1) {
          ctx.damageInRadius(z.pos, z.radius, z.damage);
          ctx.fx.ring(new THREE.Vector3(z.pos.x, 0.06, z.pos.z), 0xff4a2a, z.radius * 2.6, 0.55);
          ctx.fx.spark(new THREE.Vector3(z.pos.x, 0.8, z.pos.z), 0xff7a4a, 24, 9, 0.28);
          ctx.shake(0.5);
          ctx.audio.bossSlam();
          this.scene.remove(z.mesh);
          z.dead = true;
        }
      }
      this.zones = this.zones.filter((z) => !z.dead);
      if (this.t >= 1.75) {
        this.state = 'recover';
        this.t = 0;
        this.cool = this.phase === 2 ? 1.7 : 2.4;
      }
    } else if (this.state === 'windupRain') {
      this.setTelegraph(3.2, 0.2, 0xff5a2a);
      for (const z of this.zones) {
        z.t += dt;
        const k = Math.min(1, z.t / z.delay);
        z.mesh.material.opacity = 0.15 + k * 0.5;
        z.fill.material.opacity = 0.015 + k * 0.16;
        z.mesh.scale.setScalar(z.radius * (0.35 + k * 0.65));
        if (k >= 1) {
          ctx.damageInRadius(z.pos, z.radius, z.damage);
          ctx.fx.beam(new THREE.Vector3(z.pos.x, 0, z.pos.z), 0xff6a3a, 12, 0.32);
          ctx.fx.ring(new THREE.Vector3(z.pos.x, 0.06, z.pos.z), 0xff6a3a, z.radius * 2.4, 0.45);
          this.scene.remove(z.mesh);
          z.dead = true;
        }
      }
      this.zones = this.zones.filter((z) => !z.dead);
      if (this.t >= 2.25) {
        this.state = 'recover';
        this.t = 0;
        this.cool = this.phase === 2 ? 2.0 : 2.8;
      }
    } else if (this.state === 'windupFog') {
      this.setTelegraph(3.2, 0.22, 0x7fc8ff);
      if (this.t > 0.85) {
        const p = ctx.playerPos;
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * TAU + Math.random() * 0.5;
          const r = 5 + Math.random() * 3;
          const x = Math.max(-16, Math.min(16, p.x + Math.cos(a) * r));
          const z = Math.max(-16, Math.min(16, p.z + Math.sin(a) * r));
          if (ctx.fogCloud) ctx.fogCloud(new THREE.Vector3(x, 0, z), 5.2, 12);
        }
        if (ctx.mapFog) ctx.mapFog(10, 0.062);
        if (ctx.toast) ctx.toast('无相 · 雾隐');
        this.audio.bossCast();
        this.state = 'recover';
        this.t = 0;
        this.cool = 1.4;
      }
    } else if (this.state === 'recover') {
      this.setTelegraph(3.2, 0);
      if (this.t > (this.phase === 2 ? 0.38 : 0.6)) {
        this.state = 'chase';
        this.t = 0;
      }
    } else if (this.state === 'stagger') {
      this.setTelegraph(3.2, 0);
      if (this.t > 0.5) {
        this.state = 'chase';
        this.t = 0;
      }
    }
  }

  _bossChoose(ctx) {
    this.t = 0;
    if (!this.summoned && this.hpPct < 0.62) {
      this.summoned = true;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        ctx.summon('shade', new THREE.Vector3(this.pos.x + Math.cos(a) * 5, 0, this.pos.z + Math.sin(a) * 5));
      }
      this.state = 'recover';
      this.cool = 1.2;
      ctx.toast('无相 · 万念生');
      this.audio.bossRoar();
      return;
    }
    // 第二相偶尔直接放雾
    if (this.phase === 2 && Math.random() < 0.22) {
      this.state = 'windupFog';
      this.audio.bossCast();
      return;
    }
    // 贴身剑斗：离得越近越倾向直接压上来，跟远程法术交替出现
    const ddx = ctx.playerPos.x - this.pos.x;
    const ddz = ctx.playerPos.z - this.pos.z;
    const near = Math.hypot(ddx, ddz);
    const meleeP = near < 13 ? 0.55 : 0.25;
    if (Math.random() < meleeP + (this.phase === 2 ? 0.1 : 0)) {
      this.state = 'meleeApproach';
      this.comboIdx = 0;
      return;
    }
    const roll = Math.random();
    if (roll < 0.36) {
      this.state = 'windupFan';
      this.audio.bossCast();
    } else if (roll < 0.7) {
      this.state = 'windupSlam';
      this._addZone(ctx.playerPos.clone(), 4.4, 1.15, 26 * this.dmgMul, 0xff2a20);
      if (this.phase === 2) {
        const p2 = ctx.playerPos.clone();
        p2.x += (Math.random() - 0.5) * 7;
        p2.z += (Math.random() - 0.5) * 7;
        this._addZone(p2, 3.6, 1.45, 20 * this.dmgMul, 0xff2a20);
      }
      this.audio.bossCast();
    } else {
      this.state = 'windupRain';
      const n = this.phase === 2 ? 6 : 4;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU;
        const r = Math.random() * 9;
        const p = new THREE.Vector3(ctx.playerPos.x + Math.cos(a) * r, 0, ctx.playerPos.z + Math.sin(a) * r);
        p.x = Math.max(-17, Math.min(17, p.x));
        p.z = Math.max(-17, Math.min(17, p.z));
        this._addZone(p, 2.2, 0.8 + Math.random() * 0.9, 16 * this.dmgMul, 0xff5a2a);
      }
      this.audio.bossCast();
    }
  }

  _addZone(pos, radius, delay, damage, color) {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.78, 1, 48),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos.x, 0.05, pos.z);
    mesh.scale.setScalar(radius * 0.4);
    this.scene.add(mesh);

    const fill = new THREE.Mesh(
      new THREE.CircleGeometry(0.97, 40),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.03,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    fill.position.z = 0.001;
    mesh.add(fill);

    this.zones.push({ mesh, fill, pos: pos.clone(), radius, delay, damage, t: 0, dead: false });
  }

  cleanup() {
    this.scene.remove(this.root);
    if (this.shadow) this.scene.remove(this.shadow);
    this.scene.remove(this.tele);
    this.scene.remove(this.teleFill);
    if (this.revealBeam) {
      this.scene.remove(this.revealBeam);
      this.revealBeam.geometry.dispose();
      this.revealBeam.material.dispose();
    }
    if (this.revealRing) {
      this.scene.remove(this.revealRing);
      this.revealRing.geometry.dispose();
      this.revealRing.material.dispose();
    }
    for (const z of this.zones) this.scene.remove(z.mesh);
    this.zones = [];
  }
}

export function spawnEnemy(opts) {
  return new Enemy(opts);
}
