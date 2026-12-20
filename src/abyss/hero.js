import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ARENA_R } from './world.js';

// R-22 v2 · B2/B3：主角换用后山新模（同一套 Mixamo 22 主干骨 + rest pose），旧 assets/hero.glb 保留备份
const HERO_URL = new URL('./assets/backhill/char/protagonist.glb', location.href).href;
// Quaternius UAL（CC0）重定向到 Mixamo 骨架后烘出的局部旋转轨道。
// 只有 22 根主干骨，手指保留原骨架姿势。
const ANIM_URL = new URL('./assets/anim/ualanim.json', location.href).href;
const TAU = Math.PI * 2;

// 出招动作来自 Quaternius UAL2 的剑术段（CC0），并按实战节奏重新截取：
// from/to 是片段秒数，speed 是播放倍率，hitAt 是动作内命中时刻。
// 三个轻击正好对应 A/B/C 三段，重击取 Heavy_Combo 的举剑到劈落。
const ATTACKS = {
  light1: {
    dur: 0.43, hitAt: 0.2, dmg: 16, range: 3.0, arc: 2.0, kb: 2.4, cost: 0, lunge: 1.6,
    clip: 'Sword_Regular_A', clipFrom: 0, clipTo: 0.43, clipSpeed: 1,
  },
  light2: {
    dur: 0.53, hitAt: 0.28, dmg: 18, range: 3.05, arc: 2.1, kb: 2.6, cost: 0, lunge: 1.7,
    clip: 'Sword_Regular_B', clipFrom: 0, clipTo: 0.53, clipSpeed: 1,
  },
  light3: {
    dur: 0.77, hitAt: 0.5, dmg: 32, range: 3.35, arc: 2.5, kb: 6.2, cost: 0, lunge: 2.4,
    clip: 'Sword_Regular_C', clipFrom: 0, clipTo: 1.17, clipSpeed: 1.5,
  },
  heavy: {
    dur: 1.02, hitAt: 0.51, dmg: 52, range: 3.9, arc: 2.7, kb: 8.5, cost: 18, lunge: 1.2,
    clip: 'Sword_Heavy_Combo', clipFrom: 2.05, clipTo: 3.78, clipSpeed: 1.2,
  },
};

const BUFFER_TIME = 0.26;   // 输入缓冲窗口：动作末尾按早一点也能接上
const COMBO_WINDOW = 0.62;  // 连段保持窗口：收招后这段时间内再按仍是同一套连段
const WALK_SPEED = 6.2;

// 轻击不再用欧拉角硬拧手臂，而是给手腕一条空间轨迹，再用双骨 IK 去够。
// 坐标是身体局部空间：+Z 朝前，+X 是角色右手侧，单位米。
// 每个关键姿势都带剑刃朝向，保证刀锋扫过的是同一段圆弧。
const SLASH_L1 = [
  // 起手/收招都落在“持剑站姿”上，连招结束不会把手臂甩回身体另一侧
  { k: 0.00, hand: [-0.29, 0.86, -0.05], blade: [-0.50, -0.32, -0.81], twist: 0.00, lean: 0.00 },
  { k: 0.17, hand: [0.56, 1.34, -0.04], blade: [0.86, 0.22, -0.32], twist: 0.22, lean: 0.015 },
  { k: 0.32, hand: [-0.06, 1.24, 0.42], blade: [-0.72, -0.02, 0.70], twist: -0.24, lean: 0.03 },
  { k: 0.43, hand: [-0.18, 1.14, 0.22], blade: [-0.90, -0.18, -0.28], twist: -0.30, lean: 0.01 },
  { k: 0.62, hand: [0.08, 1.16, 0.18], blade: [-0.26, -0.50, 0.82], twist: -0.12, lean: 0.00 },
  { k: 1.00, hand: [-0.29, 0.86, -0.05], blade: [-0.50, -0.32, -0.81], twist: 0.00, lean: 0.00 },
];
const SLASH_L2 = [
  { k: 0.00, hand: [-0.29, 0.86, -0.05], blade: [-0.50, -0.32, -0.81], twist: 0.00, lean: 0.00 },
  { k: 0.16, hand: [-0.10, 1.32, 0.14], blade: [-0.86, 0.22, 0.32], twist: -0.20, lean: 0.015 },
  { k: 0.31, hand: [0.42, 1.24, 0.38], blade: [0.54, -0.02, 0.84], twist: 0.24, lean: 0.03 },
  { k: 0.42, hand: [0.48, 1.12, 0.12], blade: [0.86, -0.20, -0.34], twist: 0.30, lean: 0.01 },
  { k: 0.62, hand: [0.14, 1.16, 0.20], blade: [0.26, -0.52, 0.82], twist: 0.12, lean: 0.00 },
  { k: 1.00, hand: [-0.29, 0.86, -0.05], blade: [-0.50, -0.32, -0.81], twist: 0.00, lean: 0.00 },
];
const SLASH_L3 = [
  { k: 0.00, hand: [-0.29, 0.86, -0.05], blade: [-0.50, -0.32, -0.81], twist: 0.00, lean: 0.00 },
  { k: 0.18, hand: [0.52, 1.56, -0.12], blade: [0.58, 0.56, -0.58], twist: 0.26, lean: 0.02 },
  { k: 0.35, hand: [-0.08, 1.22, 0.44], blade: [-0.66, -0.16, 0.74], twist: -0.30, lean: 0.035 },
  { k: 0.47, hand: [-0.22, 1.06, 0.24], blade: [-0.92, -0.28, -0.22], twist: -0.36, lean: 0.012 },
  { k: 0.66, hand: [0.10, 1.14, 0.20], blade: [-0.26, -0.50, 0.82], twist: -0.14, lean: 0.00 },
  { k: 1.00, hand: [-0.29, 0.86, -0.05], blade: [-0.50, -0.32, -0.81], twist: 0.00, lean: 0.00 },
];

// 施法不再把两条胳膊一起举起来。右手交给 IK：Q 前递、E 举剑、R 横扫。
// 注意：pivot 局部 +X 是角色左侧，右肩在 -X。持剑手的目标点必须落在 -X 一侧。
const CAST_Q = [
  { k: 0.00, hand: [-0.30, 1.12, 0.05], blade: [-0.30, -0.05, 0.95], twist: 0.00, lean: 0.00 },
  { k: 0.18, hand: [-0.44, 1.28, -0.14], blade: [-0.55, 0.24, 0.80], twist: -0.20, lean: 0.015 },
  { k: 0.40, hand: [-0.16, 1.20, 0.50], blade: [-0.06, 0.02, 1.00], twist: 0.10, lean: 0.05 },
  { k: 0.62, hand: [-0.14, 1.16, 0.54], blade: [-0.05, -0.02, 1.00], twist: 0.12, lean: 0.04 },
  { k: 1.00, hand: [-0.30, 1.12, 0.05], blade: [-0.30, -0.05, 0.95], twist: 0.00, lean: 0.00 },
];
const CAST_E = [
  { k: 0.00, hand: [-0.30, 1.10, 0.02], blade: [-0.40, -0.30, 0.86], twist: 0.00, lean: 0.00 },
  { k: 0.22, hand: [-0.38, 1.58, 0.04], blade: [-0.14, 0.99, 0.04], twist: -0.16, lean: -0.03 },
  { k: 0.56, hand: [-0.32, 1.66, 0.04], blade: [-0.02, 1.00, 0.02], twist: -0.10, lean: -0.05 },
  { k: 0.82, hand: [-0.28, 1.40, 0.20], blade: [-0.20, 0.62, 0.76], twist: 0.00, lean: 0.00 },
  { k: 1.00, hand: [-0.30, 1.10, 0.02], blade: [-0.40, -0.30, 0.86], twist: 0.00, lean: 0.00 },
];
const CAST_R = [
  { k: 0.00, hand: [-0.40, 1.10, 0.00], blade: [-0.70, -0.30, 0.62], twist: 0.00, lean: 0.00 },
  { k: 0.16, hand: [-0.58, 1.40, -0.18], blade: [-0.72, 0.46, -0.32], twist: -0.32, lean: 0.02 },
  { k: 0.38, hand: [-0.02, 1.26, 0.54], blade: [0.24, 0.02, 0.97], twist: 0.22, lean: 0.05 },
  { k: 0.58, hand: [0.28, 1.12, 0.24], blade: [0.86, -0.20, 0.46], twist: 0.40, lean: 0.02 },
  { k: 0.82, hand: [-0.10, 1.10, 0.12], blade: [-0.10, -0.40, 0.91], twist: 0.10, lean: 0.00 },
  { k: 1.00, hand: [-0.40, 1.10, 0.00], blade: [-0.70, -0.30, 0.62], twist: 0.00, lean: 0.00 },
];

function sampleSlash(keys, k, hand, blade) {
  let i = 0;
  while (i < keys.length - 2 && k > keys[i + 1].k) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const t = clamp01((k - a.k) / Math.max(0.0001, b.k - a.k));
  const e = t * t * (3 - 2 * t);
  hand.set(
    a.hand[0] + (b.hand[0] - a.hand[0]) * e,
    a.hand[1] + (b.hand[1] - a.hand[1]) * e,
    a.hand[2] + (b.hand[2] - a.hand[2]) * e
  );
  blade.set(
    a.blade[0] + (b.blade[0] - a.blade[0]) * e,
    a.blade[1] + (b.blade[1] - a.blade[1]) * e,
    a.blade[2] + (b.blade[2] - a.blade[2]) * e
  ).normalize();
  return {
    twist: a.twist + (b.twist - a.twist) * e,
    lean: a.lean + (b.lean - a.lean) * e,
  };
}

// 程序化叠加姿态用的骨骼槽位。顺序不重要，但名字必须和 this.bones 对上。
const POSE_KEYS = [
  'hips', 'rightUpLeg', 'rightLeg', 'rightFoot', 'rightToe',
  'leftUpLeg', 'leftLeg', 'leftFoot', 'leftToe',
  'rightShoulder', 'rightArm', 'rightForeArm', 'rightHand',
  'leftShoulder', 'leftArm', 'leftForeArm', 'leftHand',
  'spine', 'spine1', 'spine2', 'neck', 'head',
];
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth01 = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const bell01 = (x) => Math.sin(clamp01(x) * Math.PI);
const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
const approach = (cur, target, maxStep) => {
  const d = target - cur;
  if (Math.abs(d) <= maxStep) return target;
  return cur + Math.sign(d) * maxStep;
};
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Hero {
  constructor({ scene, fx, audio }) {
    this.scene = scene;
    this.fx = fx;
    this.audio = audio;

    this.root = new THREE.Group();
    this.root.position.set(0, 0, 6);
    scene.add(this.root);

    this.pivot = new THREE.Group();
    this.root.add(this.pivot);

    this.pos = this.root.position;
    this.facing = Math.PI;
    this.vel = new THREE.Vector3();

    this.maxHp = 120;
    this.hp = 120;
    this.maxStamina = 100;
    this.stamina = 100;
    this.energy = 0;
    this.maxEnergy = 100;

    this.mods = {
      damage: 1,
      maxHp: 0,
      dodgeCost: 1,
      moveSpeed: 1,
      lifesteal: 0,
      regen: 0,
      energyGain: 1,
      heavy: 1,
      crit: 0.06,
      critMult: 1.8,
      damageTaken: 1,
      cd: 1,
    };

    this.act = null;
    this.comboStep = 0;
    this.comboWindow = 0;
    this.buffer = { light: 0, heavy: 0, dodge: 0, q: 0, e: 0, r: 0 };
    this.iframes = 0;
    this.hurtCd = 0;
    this.dead = false;
    this.moveSpeedNow = 0;
    this._moveAccel = 0;
    this._stepCd = 0;
    this._skidT = 0;
    this._lastSpeed = 0;

    this.cooldowns = { q: 0, e: 0, r: 0 };
    this.ready = false;

    this.onHit = null;       // (info) => void
    this.onWave = null;      // (origin, yaw) => void
    this.onRain = null;      // () => void
    this.onUlt = null;       // () => void
    this.onDamaged = null;
    this.onDeath = null;
    this.onCast = null;
    this.onDodge = null;
    this.onPerfectDodge = null;
    this.onParry = null;       // (from) => void 完美弹反
    this.onGuardBlock = null;  // (dmg) => void 普通格挡
    this.onGuardBreak = null;  // () => void 架势被打崩

    // 架势：按住举剑减伤，刚抬起的一小段是弹反窗口。
    this.guardHeld = false;
    this.guardOn = false;
    this.guardT = 0;
    this.parryT = 0;
    this.guardW = 0;
    this.guardHitT = 0;
    this.guardBrokenT = 0;
    this._guardPrev = false;
    this._guardSparkT = 0;

    this.model = null;
    this.mixer = null;
    this.actions = {};
    this.bones = {};
    // 动捕片段：攻击/死亡直接驱动全身骨骼，程序化姿态在期间让位。
    this._clipActions = {};
    this._activeClip = null;
    this._clipW = 0;
    this._deathClip = null;
    this._deathClipDone = false;
    this.handSword = null;
    this.bladeMat = null;
    this.edgeMat = null;
    this.clock = 0;
    this._dodgeFxT = 0;
    this.hurtT = 0;
    this.deathT = 0;

    // 动画叠加状态：所有骨骼偏移先存目标值，再阻尼追过去，避免姿态硬切。
    this.pose = {};
    for (const key of POSE_KEYS) this.pose[key] = { x: 0, y: 0, z: 0 };
    this._walkW = 0;
    this._turnRate = 0;
    this._headYaw = 0;
    this._stepIdx = -1;
    this._swordLagX = 0;
    this._swordLagZ = 0;
    this._lastStrike = 0;
    this._endAt = -10;
    this._carryPose = false;
    this._hurtSide = 0;
    this._hurtFront = 1;

    // 步态：相位按实际位移推进，脚落地后不再随身体滑走。
    this._gaitPhase = 0;
    this._gaitW = 0;
    this._gaitCycle = 0.9;
    this._gaitStride = 0.9;
    this._gaitRunK = 0;
    this._jogK = 0;
    this._sprintK = 0;
    this._footTargets = [
      { x: -0.14, y: 0.1, z: -0.03, pitch: -0.2 },
      { x: 0.14, y: 0.1, z: -0.03, pitch: -0.2 },
      { x: -0.14, y: 0.1, z: -0.03, pitch: -0.2 },
      { x: 0.14, y: 0.1, z: -0.03, pitch: -0.2 },
    ];
    this._footIKW = 0;
    this._legLen = 0.414;
    this._shinLen = 0.373;
    this._lArmLen = 0.227;
    this._lForeLen = 0.243;
    this._ankleY = 0.1;
    this._footRestX = 0.14;
    this._footRestZ = -0.03;
    this._ikLeft = null;
    this._ikLeftHand = new THREE.Vector3();
    this._carryW = 0;
    this._combatW = 0;
    this._stopLean = 0;
    this._prevSpeed = 0;
    this._trailT = 0;
    this._sprintFxT = 0;

    // 持剑手臂 IK 的临时量，避免每帧 new
    this._ikPose = null;
    this._ikHand = new THREE.Vector3();
    this._ikBlade = new THREE.Vector3();
    this._armLen = 0.227;
    this._foreLen = 0.243;
    this._vA = new THREE.Vector3();
    this._vB = new THREE.Vector3();
    this._vC = new THREE.Vector3();
    this._vD = new THREE.Vector3();
    this._vE = new THREE.Vector3();
    this._vF = new THREE.Vector3();
    this._vG = new THREE.Vector3();
    this._vH = new THREE.Vector3();
    this._qA = new THREE.Quaternion();
    this._qB = new THREE.Quaternion();
    this._qC = new THREE.Quaternion();
    this._qD = new THREE.Quaternion();
    this._qE = new THREE.Quaternion();
    this._qF = new THREE.Quaternion();
    this._qG = new THREE.Quaternion();
    this._qH = new THREE.Quaternion();
    this._mx = new THREE.Matrix4();

    // 腿部 IK 的临时量
    this._lvA = new THREE.Vector3();
    this._lvB = new THREE.Vector3();
    this._lvC = new THREE.Vector3();
    this._lvD = new THREE.Vector3();
    this._lvE = new THREE.Vector3();
    this._lvF = new THREE.Vector3();
    this._lvG = new THREE.Vector3();
    this._lqA = new THREE.Quaternion();
    this._lqB = new THREE.Quaternion();
    this._lqC = new THREE.Quaternion();

    this._buildShadow();
    this._buildSword();
  }

  _buildShadow() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(0,0,0,.72)');
    gr.addColorStop(0.55, 'rgba(0,0,0,.38)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.035;
    this.scene.add(this.shadow);
  }

  _buildSword() {
    const g = new THREE.Group();
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x18202c,
      metalness: 0.96,
      roughness: 0.24,
      emissive: 0x3f6f9c,
      emissiveIntensity: 1.25,
    });
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0xbfe8ff });
    this.bladeMat = bladeMat;
    this.edgeMat = edgeMat;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.12, 0.014), bladeMat);
    blade.position.y = 0.56;
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.012, 1.06, 0.02), edgeMat);
    edge.position.set(0.03, 0.58, 0);
    const guard = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.035, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x8c6a3a, metalness: 0.9, roughness: 0.35 })
    );
    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.24, 6),
      new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: 0.9 })
    );
    grip.position.y = -0.13;
    const pommel = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x8c6a3a, metalness: 0.9, roughness: 0.4 })
    );
    pommel.position.y = -0.27;
    g.add(blade, edge, guard, grip, pommel);
    g.visible = false;
    this.handSword = g;
  }

  async load(onProgress) {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(HERO_URL, (e) => {
      if (e && e.total && onProgress) onProgress(e.loaded / e.total);
    });    const model = gltf.scene;
    this.model = model;

    const box = new THREE.Box3().setFromObject(model);
    const h = Math.max(0.001, box.max.y - box.min.y);
    const s = 1.78 / h;
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;
    // 模型正面朝 +Z；统一缩放到 1.78 米后脚底贴地
    model.traverse((o) => {
      if (o.isMesh) {
        o.frustumCulled = false;
        if (o.material) {
          o.material.side = THREE.FrontSide;
          if (o.material.map) o.material.map.colorSpace = THREE.SRGBColorSpace;
        }
      }
      if (o.isBone) {
        // 去掉 mixamorig 前缀后精确匹配，否则 RightHand 会命中 RightHandPinky3，
        // 剑就会挂在小指指尖上，挥砍时整把剑像被甩出去。
        const n = (o.name || '').toLowerCase().replace(/^mixamorig/, '');
        if (n === 'righthand') this.bones.rightHand = o;
        else if (n === 'rightforearm') this.bones.rightForeArm = o;
        else if (n === 'rightarm') this.bones.rightArm = o;
        else if (n === 'lefthand') this.bones.leftHand = o;
        else if (n === 'leftforearm') this.bones.leftForeArm = o;
        else if (n === 'leftarm') this.bones.leftArm = o;
        else if (n === 'rightshoulder') this.bones.rightShoulder = o;
        else if (n === 'leftshoulder') this.bones.leftShoulder = o;
        else if (n === 'spine2') this.bones.spine2 = o;
        else if (n === 'spine1') this.bones.spine1 = o;
        else if (n === 'spine') this.bones.spine = o;
        else if (n === 'hips') this.bones.hips = o;
        else if (n === 'neck') this.bones.neck = o;
        else if (n === 'head') this.bones.head = o;
        else if (n === 'rightupleg') this.bones.rightUpLeg = o;
        else if (n === 'rightleg') this.bones.rightLeg = o;
        else if (n === 'rightfoot') this.bones.rightFoot = o;
        else if (n === 'righttoebase') this.bones.rightToe = o;
        else if (n === 'leftupleg') this.bones.leftUpLeg = o;
        else if (n === 'leftleg') this.bones.leftLeg = o;
        else if (n === 'leftfoot') this.bones.leftFoot = o;
        else if (n === 'lefttoebase') this.bones.leftToe = o;
      }
    });

    this.pivot.add(model);
    model.updateMatrixWorld(true);
    if (this.bones.rightArm && this.bones.rightForeArm && this.bones.rightHand) {
      const a = this.bones.rightArm.getWorldPosition(new THREE.Vector3());
      const f = this.bones.rightForeArm.getWorldPosition(new THREE.Vector3());
      const h = this.bones.rightHand.getWorldPosition(new THREE.Vector3());
      this._armLen = Math.max(0.05, a.distanceTo(f));
      this._foreLen = Math.max(0.05, f.distanceTo(h));
    }
    if (this.bones.leftArm && this.bones.leftForeArm && this.bones.leftHand) {
      const a = this.bones.leftArm.getWorldPosition(new THREE.Vector3());
      const f = this.bones.leftForeArm.getWorldPosition(new THREE.Vector3());
      const h = this.bones.leftHand.getWorldPosition(new THREE.Vector3());
      this._lArmLen = Math.max(0.05, a.distanceTo(f));
      this._lForeLen = Math.max(0.05, f.distanceTo(h));
    }
    if (this.bones.rightUpLeg && this.bones.rightLeg && this.bones.rightFoot) {
      const a = this.bones.rightUpLeg.getWorldPosition(new THREE.Vector3());
      const f = this.bones.rightLeg.getWorldPosition(new THREE.Vector3());
      const h = this.bones.rightFoot.getWorldPosition(new THREE.Vector3());
      this._legLen = Math.max(0.05, a.distanceTo(f));
      this._shinLen = Math.max(0.05, f.distanceTo(h));
      // 脚落点写在角色根空间里，静止点也必须换算到根空间；
      // 直接用世界坐标会把根节点的 z 偏移当成落点，腿会被拉出去几米。
      this.root.updateMatrixWorld(true);
      this.root.worldToLocal(h);
      this._ankleY = Math.max(0.06, h.y);
      this._footRestX = Math.abs(h.x);
      this._footRestZ = h.z;
    }

    if (this.bones.rightHand) {
      // 握剑：位置/朝向按 Mixamo 骨架调，剑尖朝手骨 +Y
      this.handSword.position.set(0, 0, 0);
      this.handSword.rotation.set(Math.PI * 0.5, 0, Math.PI * 0.5);
      this.handSword.scale.setScalar(1.02);
      this.handSword.visible = true;
      this.bones.rightHand.add(this.handSword);
    }

    this.mixer = new THREE.AnimationMixer(model);
    const clips = gltf.animations || [];
    const idleClip = clips[0];
    const walkClip = clips[1] || clips[0];
    if (idleClip) {
      this.actions.idle = this.mixer.clipAction(idleClip);
      this.actions.idle.play();
      this.actions.idle.setEffectiveWeight(1);
    }
    if (walkClip) {
      this.actions.walk = this.mixer.clipAction(walkClip);
      this.actions.walk.play();
      this.actions.walk.setEffectiveWeight(0);
      this.actions.walk.timeScale = 0;
      this._walkDur = walkClip.duration || 1.333;
    }
    // 动捕片段按需加载，失败也不影响原来的程序化动作
    this._clips = {};
    this.debugClip = false;
    try {
      const res = await fetch(ANIM_URL);
      if (res.ok) this._buildClips(await res.json());
    } catch (e) {
      this._clips = {};
    }
    this.ready = true;
    window.__abyssHero = this;
  }

  _buildClips(data) {
    const fps = data.fps || 30;
    for (const [name, raw] of Object.entries(data.clips || {})) {
      const frames = Math.max(2, Math.round(raw.dur * fps) + 1);
      const times = new Float32Array(frames);
      for (let i = 0; i < frames; i++) times[i] = i / fps;
      // GLTFLoader 会去掉节点名里的冒号，轨道名必须用同样的写法才能绑上骨骼
      const tracks = [];
      for (const [bone, arr] of Object.entries(raw.bones || {})) {
        const n = bone.replace(/:/g, '');
        tracks.push(new THREE.QuaternionKeyframeTrack(`${n}.quaternion`, times, new Float32Array(arr)));
      }
      if (raw.hips && raw.hips.length >= frames * 3) {
        tracks.push(new THREE.VectorKeyframeTrack('mixamorigHips.position', times, new Float32Array(raw.hips)));
      }
      this._clips[name] = new THREE.AnimationClip(name, raw.dur, tracks);
    }
    // 走/跑/冲刺共用同一套步态相位。片段只负责上半身细节，
    // 腿仍由 IK 钉在地面上，所以速度档位切换不会出现滑步。
    if (this.mixer) {
      for (const [clipName, key] of [['Jog_Fwd_Loop', 'jog'], ['Sprint_Loop', 'sprint']]) {
        const clip = this._clips[clipName];
        if (!clip) continue;
        const action = this.mixer.clipAction(clip);
        action.setLoop(THREE.LoopRepeat, Infinity);
        action.play();
        action.setEffectiveWeight(0);
        action.timeScale = 0;
        this.actions[key] = action;
        this[`_${key}Dur`] = clip.duration || 1;
      }
    }
  }

  /** 播放出招片段。命中时刻由 act.t 反推片段进度，不依赖 mixer 自走。 */
  _startClipAttack(a) {
    if (!a.clip || !this._clips || !this._clips[a.clip] || !this.mixer) return;
    let action = this._clipActions[a.clip];
    if (!action) {
      action = this.mixer.clipAction(this._clips[a.clip]);
      action.setLoop(THREE.LoopOnce, 0);
      action.clampWhenFinished = true;
      this._clipActions[a.clip] = action;
    }
    for (const k in this._clipActions) {
      if (this._clipActions[k] !== action) this._clipActions[k].stop();
    }
    action.stop();
    action.reset();
    action.enabled = true;
    action.paused = false;
    action.time = a.clipFrom || 0;
    action.setEffectiveTimeScale(1);
    action.setEffectiveWeight(this._clipW);
    action.play();
    // 时间完全由 act.t 驱动，暂停 mixer 自走，避免片段比命中帧快一帧
    action.paused = true;
    this._activeClip = {
      action,
      type: a.type,
      from: a.clipFrom || 0,
      to: a.clipTo || a.dur,
      speed: a.clipSpeed || 1,
    };
  }

  /**
   * 受击反应片段：正面吃打用 Hit_Chest，侧后方/重击用 Hit_Head / Hit_Knockback。
   * 只在没有主动作时抢身体；出招期间仍走原来的骨骼叠加，避免把攻击节奏打断。
   */
  _playHitReact(dmg, front = 1, side = 0) {
    if (this.dead || this.act || !this.mixer || !this._clips) return false;
    let name = 'Hit_Chest';
    let from = 0.02;
    let to = 0.3;
    let speed = 1.4;
    // 只有真正吃重击（后期杂兵/ Boss）才跪一下；普通交手用胸口/头部后仰，
    // 避免每次挨打都倒地，节奏会碎。
    if (dmg >= 38) {
      name = 'Hit_Knockback';
      from = 0.02;
      to = 0.42;
      speed = 1.55;
    } else if (dmg >= 22 || front < 0.25 || Math.abs(side) > 0.62) {
      name = 'Hit_Head';
      from = 0.02;
      to = 0.38;
      speed = 1.5;
    }
    const clip = this._clips[name];
    if (!clip) return false;
    let action = this._clipActions[name];
    if (!action) {
      action = this.mixer.clipAction(clip);
      action.setLoop(THREE.LoopOnce, 0);
      action.clampWhenFinished = true;
      this._clipActions[name] = action;
    }
    for (const k in this._clipActions) {
      if (this._clipActions[k] !== action) this._clipActions[k].stop();
    }
    action.stop();
    action.reset();
    action.enabled = true;
    action.time = from;
    action.setEffectiveTimeScale(1);
    action.setEffectiveWeight(this._clipW);
    action.play();
    action.paused = true;
    this._activeClip = { action, type: 'react', from, to, speed, react: true, t: 0 };
    return true;
  }

  _updateClipAttack(dt) {
    const ac = this._activeClip;
    if (!ac) {
      this._clipW = damp(this._clipW, 0, 18, dt);
      return;
    }
    // 受击片段不受动作表驱动：自己按真实时间推进，播完再淡出。
    // 这样闪身/施法之外挨打时，身体会真的被打偏一下，而不是只靠程序化后仰。
    if (ac.react) {
      ac.t += dt;
      const span = Math.max(0.05, (ac.to - ac.from) / ac.speed);
      ac.action.time = Math.min(ac.to, ac.from + ac.t * ac.speed);
      const targetW = ac.t < span ? 1 : 0;
      this._clipW = damp(this._clipW, targetW, targetW ? 30 : 13, dt);
      ac.action.setEffectiveWeight(clamp01(this._clipW));
      if (ac.t >= span && this._clipW < 0.02) {
        this._clipW = 0;
        ac.action.stop();
        this._activeClip = null;
      }
      return;
    }
    const a = this.act;
    if (a && a.type === ac.type) {
      // 以动作时间驱动片段：速度快慢、命中帧都不会和镜头/数值脱节
      ac.action.time = Math.min(ac.to, ac.from + a.t * ac.speed);
      this._clipW = damp(this._clipW, 1, 26, dt);
      ac.action.setEffectiveWeight(clamp01(this._clipW));
      return;
    }
    // 动作已结束：停在最后一帧，权重退干净再彻底停掉
    ac.action.time = ac.to;
    ac.action.paused = true;
    this._clipW = damp(this._clipW, 0, 10, dt);
    ac.action.setEffectiveWeight(clamp01(this._clipW));
    if (this._clipW < 0.02) {
      this._clipW = 0;
      ac.action.stop();
      this._activeClip = null;
    }
  }

  _startDeathClip() {
    this._deathClipDone = true;
    const clip = this._clips && this._clips.Death01;
    if (!clip || !this.mixer) return false;
    const action = this.mixer.clipAction(clip);
    action.setLoop(THREE.LoopOnce, 0);
    action.clampWhenFinished = true;
    action.reset();
    action.time = 0;
    action.setEffectiveWeight(1);
    // 死亡状态主循环按 0.3 倍速推进，这里补回来，让倒地片段按正常速度播完
    action.setEffectiveTimeScale(3.2);
    action.play();
    this._deathClip = action;
    // 死的时候把其他动作停掉，避免半截挥剑姿势叠在倒下的人身上
    for (const k in this._clipActions) this._clipActions[k].stop();
    this._activeClip = null;
    this._clipW = 0;
    if (this.actions.idle) this.actions.idle.setEffectiveWeight(0);
    if (this.actions.walk) this.actions.walk.setEffectiveWeight(0);
    if (this.actions.jog) this.actions.jog.setEffectiveWeight(0);
    if (this.actions.sprint) this.actions.sprint.setEffectiveWeight(0);
    return true;
  }

  /** 调试：把某段动捕直接定在 t 秒，用于逐帧检查重定向质量 */
  debugPlayClip(name, t = 0, yaw = 0) {
    const clip = this._clips && this._clips[name];
    if (!clip || !this.mixer) return false;
    if (!this._debugAction) this._debugAction = this.mixer.clipAction(clip);
    const act = this._debugAction;
    act.stop();
    act.reset();
    act.setLoop(THREE.LoopOnce, 0);
    act.clampWhenFinished = true;
    act.setEffectiveWeight(1);
    act.play();
    act.time = Math.min(clip.duration - 1e-4, Math.max(0, t));
    for (const key of ['idle', 'walk', 'jog', 'sprint']) {
      const a = this.actions[key];
      if (a && a !== act) a.setEffectiveWeight(0);
    }
    this.mixer.update(0);
    this.debugClip = true;
    this.root.rotation.y = yaw;
    return true;
  }

  /** 模型加载失败时的兜底：至少保证能玩 */
  useFallback() {
    const g = new THREE.Group();
    const robe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.34, 0.9, 4, 10),
      new THREE.MeshStandardMaterial({ color: 0xd8d2c2, roughness: 0.8 })
    );
    robe.position.y = 0.95;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xe6d8bf, roughness: 0.7 })
    );
    head.position.y = 1.62;
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.9 })
    );
    hair.position.y = 1.66;
    g.add(robe, head, hair);
    this.model = g;
    this.pivot.add(g);
    this.handSword.visible = false;
    this.ready = true;
  }

  reset() {
    this.maxHp = 120 + this.mods.maxHp;
    this.hp = this.maxHp;
    this.maxStamina = 100;
    this.stamina = this.maxStamina;
    this.energy = 0;
    this.dead = false;
    this.act = null;
    this.comboStep = 0;
    this.comboWindow = 0;
    for (const k in this.buffer) this.buffer[k] = 0;
    this.iframes = 0;
    this.hurtCd = 0;
    this.cooldowns = { q: 0, e: 0, r: 0 };
    this._dodgeFxT = 0;
    this.hurtT = 0;
    this.deathT = 0;
    for (const key of POSE_KEYS) {
      const p = this.pose[key];
      p.x = p.y = p.z = 0;
    }
    this._walkW = 0;
    this._carryW = 0;
    this._combatW = 0;
    this._turnRate = 0;
    this._headYaw = 0;
    this._stepIdx = -1;
    this._swordLagX = 0;
    this._swordLagZ = 0;
    this._lastStrike = 0;
    this._endAt = -10;
    this._carryPose = false;
    this._hurtSide = 0;
    this._hurtFront = 1;
    this._gaitPhase = 0;
    this._gaitW = 0;
    this._gaitCycle = 0.9;
    this._gaitStride = 0.9;
    this._gaitRunK = 0;
    this._footIKW = 0;
    this._ikLeft = null;
    this._stopLean = 0;
    this._prevSpeed = 0;
    this._trailT = 0;
    this._sprintFxT = 0;
    this.vel.set(0, 0, 0);
    this._moveAccel = 0;
    this._stepCd = 0;
    this._skidT = 0;
    this._lastSpeed = 0;
    this.moveSpeedNow = 0;
    this._activeClip = null;
    this._clipW = 0;
    this.guardHeld = false;
    this.guardOn = false;
    this.guardT = 0;
    this.parryT = 0;
    this.guardW = 0;
    this.guardHitT = 0;
    this.guardBrokenT = 0;
    this._guardPrev = false;
    this._guardSparkT = 0;
    this._jogK = 0;
    this._sprintK = 0;
    if (this._deathClip) this._deathClip.stop();
    this._deathClip = null;
    this._deathClipDone = false;
    for (const k in this._clipActions) this._clipActions[k].stop();
    this.pos.set(0, 0, 6);
    this.facing = Math.PI;
    this.root.rotation.y = Math.PI;
    this.root.visible = true;
    this.shadow.visible = true;
    this.pivot.rotation.set(0, 0, 0);
    this.pivot.position.set(0, 0, 0);
    if (this.mixer) this.mixer.setTime(0);
  }

  get alive() {
    return !this.dead;
  }

  get busy() {
    return !!this.act && !this.act.cancelable;
  }

  /** 外部（键鼠/触屏）设置“想不想举剑”。是否举得起来由动作和破架势状态决定。 */
  setGuard(on) {
    this.guardHeld = !!on;
  }

  _breakGuard() {
    if (this.guardBrokenT > 0) return;
    this.guardBrokenT = 0.85;
    this.guardOn = false;
    this.parryT = 0;
    this.stamina = 0;
    this.audio.guardBreak?.();
    this.fx.spark(new THREE.Vector3(this.pos.x, 1.15, this.pos.z), 0xffd08a, 10, 3.2, 0.2);
    this.fx.ring(new THREE.Vector3(this.pos.x, 0.06, this.pos.z), 0xffb060, 1.5, 0.32);
    if (this.onGuardBreak) this.onGuardBreak();
  }

  /** 主循环。moveX/moveY 为相机空间输入，cameraYaw 为相机方位角 */
  update(dt, input, cameraYaw) {
    if (!this.ready) return;
    if (this.debugClip) return;
    if (this.dead) {
      this.deathT += dt;
      if (!this._deathClipDone && !this._startDeathClip()) {
        // 没有死亡片段时退回程序化倒地
      }
      if (this.mixer) this.mixer.update(dt);
      if (!this._deathClip) this._poseDeath();
      this.shadow.visible = false;
      return;
    }
    this.clock += dt;
    this.iframes = Math.max(0, this.iframes - dt);
    this.hurtCd = Math.max(0, this.hurtCd - dt);
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.parryT = Math.max(0, this.parryT - dt);
    this.guardHitT = Math.max(0, this.guardHitT - dt);
    this.guardBrokenT = Math.max(0, this.guardBrokenT - dt);
    this._guardSparkT = Math.max(0, this._guardSparkT - dt);
    for (const k of ['q', 'e', 'r']) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);

    // 架势：出招中/被打崩时举不起来；刚举起来的一小段是弹反窗口。
    const wantGuard = this.guardHeld && !this.act && this.guardBrokenT <= 0 && this.stamina > 1;
    const justRaised = wantGuard && !this.guardOn;
    this.guardOn = wantGuard;
    this.guardW = damp(this.guardW, wantGuard ? 1 : 0, wantGuard ? 24 : 14, dt);
    if (justRaised) {
      this.guardT = 0;
      this.parryT = 0.18;
      this.audio.guardStart?.();
    }
    if (this.guardOn) {
      this.guardT += dt;
      // 举剑本身要耗气：一直龟缩不是免费的
      this.stamina = Math.max(0, this.stamina - (4.5 + this.guardT * 2.5) * dt);
      if (this.stamina <= 0.5) this._breakGuard();
    }
    for (const k in this.buffer) this.buffer[k] = Math.max(0, this.buffer[k] - dt);
    if (this.comboWindow > 0) {
      this.comboWindow = Math.max(0, this.comboWindow - dt);
      if (this.comboWindow === 0) this.comboStep = 0;
    }

    // 回复 / 禁印流失（流失不致死，留一口气给你反悔）
    if (this.mods.regen !== 0) {
      const next = this.hp + this.mods.regen * dt;
      this.hp = this.mods.regen > 0 ? Math.min(this.maxHp, next) : Math.max(1, next);
    }
    if ((!this.act || this.act.type === 'dodge') && !this.guardOn) {
      this.stamina = Math.min(this.maxStamina, this.stamina + 20 * dt);
    }

    const ax = input.x || 0;
    const ay = input.y || 0;
    const mag = Math.min(1, Math.hypot(ax, ay));
    const moving = mag > 0.08;

    // 相机空间 → 世界空间
    let wx = 0;
    let wz = 0;
    if (moving) {
      const fx = Math.sin(cameraYaw);
      const fz = Math.cos(cameraYaw);
      // 屏幕右方向 = forward × up，之前写反导致 A/D 左右颠倒
      const rx = -Math.cos(cameraYaw);
      const rz = Math.sin(cameraYaw);
      wx = fx * ay + rx * ax;
      wz = fz * ay + rz * ax;
      const l = Math.hypot(wx, wz) || 1;
      wx /= l;
      wz /= l;
    }

    // 动作推进
    if (this.act) {
      this.act.t += dt;
      const a = this.act;
      if (!a.hitDone && a.t >= a.hitAt) {
        a.hitDone = true;
        this._dealHit(a);
      }
      if (a.type === 'dodge') {
        // 起速—爆发—收势：不是匀速平移，脚下有明确的蹬地和刹住
        const k = Math.min(1, a.t / a.dur);
        const burst = Math.sin(Math.PI * Math.min(1, k * 0.9));
        const tail = smooth01((1 - k) / 0.24);
        const speed = (3.4 + 11.6 * burst) * tail + 1.2;
        this.pos.x += a.dir.x * speed * dt;
        this.pos.z += a.dir.z * speed * dt;
        this.vel.set(a.dir.x * speed, 0, a.dir.z * speed);
        // 闪身拖影：脚下连续扬起一圈圈碎光，比单纯位移更容易“看见”自己闪了
        this._dodgeFxT -= dt;
        if (this._dodgeFxT <= 0 && k < 0.82) {
          this._dodgeFxT = 0.05;
          this.fx.spark(new THREE.Vector3(this.pos.x, 0.72, this.pos.z), 0x9fd8ff, 5, 2.1, 0.13);
          if (k < 0.42) this.fx.ring(new THREE.Vector3(this.pos.x, 0.05, this.pos.z), 0x8ec8ff, 0.9, 0.3);
        }
      } else {
        // 攻击前冲（术法没有 lunge，缺省会算出 NaN 把坐标写坏）
        const lunge = a.lunge || 0;
        if (lunge && a.t < a.hitAt) {
          // 越接近命中冲得越猛，最后一段明显“压”进去
          const lungeK = smooth01(a.t / Math.max(0.001, a.hitAt));
          const lungeSpeed = lunge * (0.55 + 0.9 * lungeK);
          if (a.target && a.target.alive) {
            // 吸附到“刚好够得着”的距离：每帧最多走剩余距离，永远不会冲过头
            const dx = a.target.pos.x - this.pos.x;
            const dz = a.target.pos.z - this.pos.z;
            const dist = Math.hypot(dx, dz) || 1;
            const want = Math.max(0.4, dist - (a.range * 0.55 + (a.target.radius || 0.6)));
            const step = Math.min(lungeSpeed * dt, want);
            if (step > 0.001) {
              this.pos.x += (dx / dist) * step;
              this.pos.z += (dz / dist) * step;
              this.vel.set(dx / dist * lungeSpeed, 0, dz / dist * lungeSpeed);
            }
            // 起手到命中前仍允许小幅修正朝向，打游走怪不会擦身而过
            if (a.t < a.hitAt * 0.75) {
              this.facing = this._turn(this.facing, Math.atan2(dx, dz), dt * 16);
            }
            a.dir.set(dx / dist, 0, dz / dist);
          } else {
            this.pos.x += a.dir.x * lungeSpeed * dt;
            this.pos.z += a.dir.z * lungeSpeed * dt;
            this.vel.set(a.dir.x * lungeSpeed, 0, a.dir.z * lungeSpeed);
          }
        }
      }
      // 连段提前接续：命中后就能接下一段，收招只留一小截
      const chainLight =
        a.type.startsWith('light') && a.hitDone && this.buffer.light > 0 && a.t >= a.dur * 0.62;
      // 重击命中后可以提前结束收招，接下一刀
      const chainHeavy =
        a.type === 'heavy' && a.hitDone && this.buffer.light > 0 && a.t >= a.dur * 0.72;
      if (chainLight || chainHeavy) this._endAct();
      else if (a.t >= a.dur) this._endAct();
    }

    // 缓冲输入：动作结束后立刻接上；闪身可以在前摇/后摇里取消
    this._consumeBuffer(input, cameraYaw);

    // 移动控制：起停有惯性，出招后保留少量位移余量，不会像钉子一样钉在原地
    let control = 1;
    if (this.act) {
      const a = this.act;
      if (a.type === 'cast') control = 0.38;
      else if (a.type === 'heavy') control = a.hitDone ? 0.2 : 0;
      else if (a.type.startsWith('light')) control = a.hitDone ? 0.42 : 0;
      else if (a.type === 'dodge') control = 0;
    }
    if (this.guardOn) control *= 0.46;
    const maxSpeed = WALK_SPEED * this.mods.moveSpeed * control;
    const desiredX = moving ? wx * maxSpeed * mag : 0;
    const desiredZ = moving ? wz * maxSpeed * mag : 0;
    // 起步稍慢、停步稍快：脚底有重量，但不拖泥带水
    const accel = moving ? 40 : 54;
    this.vel.x = approach(this.vel.x, desiredX, accel * dt);
    this.vel.z = approach(this.vel.z, desiredZ, accel * dt);
    if (this.act && this.act.type === 'dodge') {
      // 闪身位移完全由动作控制，vel 只是离手时的余速
    } else {
      this.pos.x += this.vel.x * dt;
      this.pos.z += this.vel.z * dt;
    }
    this.moveSpeedNow = Math.hypot(this.vel.x, this.vel.z);
    this._updateGait(dt);

    if (moving && (!this.act || this.act.type === 'cast')) {
      const target = Math.atan2(wx, wz);
      const before = this.facing;
      this.facing = this._turn(this.facing, target, dt * 11);
      // 记录转向角速度：跑动转身时给身体一点侧倾
      const df = wrapAngle(this.facing - before);
      const turn = df / Math.max(dt, 1e-4);
      this._turnRate = damp(this._turnRate, Math.max(-6, Math.min(6, turn)), 8, dt);
    } else {
      this._turnRate = damp(this._turnRate, 0, 6, dt);
    }

    // 急停扬尘：高速跑动突然松手时给一点地面反馈
    this._stepCd = Math.max(0, this._stepCd - dt);
    if (this._lastSpeed > 4.4 && this.moveSpeedNow < 1.4 && this._skidT <= 0) {
      this._skidT = 0.34;
      const sp = new THREE.Vector3(this.pos.x, 0.06, this.pos.z);
      this.fx.spark(sp, 0x9b8c74, 5, 1.5, 0.11);
      this.fx.ring(new THREE.Vector3(sp.x, 0.04, sp.z), 0x9b8c74, 0.78, 0.3);
      if (this.audio.step) this.audio.step();
    }
    this._skidT = Math.max(0, this._skidT - dt);
    this._lastSpeed = this.moveSpeedNow;

    // 边界
    const d = Math.hypot(this.pos.x, this.pos.z);
    const lim = ARENA_R - 1.1;
    if (d > lim) {
      this.pos.x = (this.pos.x / d) * lim;
      this.pos.z = (this.pos.z / d) * lim;
      this.vel.x *= 0.2;
      this.vel.z *= 0.2;
    }

    this.root.rotation.y = this.facing;
    this.shadow.position.set(this.pos.x, 0.035, this.pos.z);
    this.shadow.material.opacity = 0.9;

    // 动画混合：出招/闪身时收起走路动作，避免腿还在跑、上身已经在挥剑。
    // 走路片段不按速度硬加速，而是把时间钉在步态相位上，手臂和躯干的节奏
    // 始终与脚落地的时刻一致；腿部本身由 IK 重算，不靠片段滑步。
    this._walkW = this._gaitW;
    if (this.mixer) {
      this._updateClipAttack(dt);
      // 动捕出招期间基础动作权重让位，过渡靠 _clipW 做 0.08s 级别的交叉淡化
      const baseW = 1 - this._clipW;
      // 权重必须凑满 1。之前跑动时 idle 0.34 + sprint 0.28 只有 0.62，
      // 剩下 38% 由 mixer 按绑定姿势补齐，人就直立着“浮”在地上滑。
      // 速度越高越让动捕片段接管，idle 只保留一点过渡用的底子。
      const gaitLayer = this._walkW * (0.66 + 0.3 * this._gaitRunK);
      if (this.actions.idle) this.actions.idle.setEffectiveWeight((1 - gaitLayer) * baseW);
      const sprintW = gaitLayer * this._sprintK;
      const jogW = gaitLayer * this._jogK * (1 - this._sprintK);
      const walkW = gaitLayer * (1 - this._jogK);
      if (this.actions.walk) {
        this.actions.walk.setEffectiveWeight(walkW * baseW);
        this.actions.walk.timeScale = 0;
        // 片段里 t=0 是“左脚在前”，我们的相位 t=0 是“右脚在前”，错开半周期。
        if (this._walkDur) this.actions.walk.time = ((this._gaitPhase + 0.5) % 1) * this._walkDur;
      }
      // Jog / Sprint 与走路共用相位，切换档位时脚不会突然换拍。
      if (this.actions.jog) {
        this.actions.jog.setEffectiveWeight(jogW * baseW);
        this.actions.jog.timeScale = 0;
        if (this._jogDur) this.actions.jog.time = ((this._gaitPhase + 0.5) % 1) * this._jogDur;
      }
      if (this.actions.sprint) {
        this.actions.sprint.setEffectiveWeight(sprintW * baseW);
        this.actions.sprint.timeScale = 0;
        if (this._sprintDur) this.actions.sprint.time = ((this._gaitPhase + 0.5) % 1) * this._sprintDur;
      }
      this.mixer.update(dt);
      this._footDust();
      this._sprintTrail(dt);
    }

    // 攻击时用骨骼叠一层全身动作（Idle/Walk 里没有攻击）
    this._poseArms(dt);
  }

  _turn(cur, target, k) {
    let d = target - cur;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    return cur + d * Math.min(1, k);
  }

  /**
   * 步态：相位按速度档位对应的周期推进，走/慢跑/冲刺三段动捕交叉淡化。
   * 移动中腿部交给片段，程序层只补上身动势与脚步反馈。
   */
  _updateGait(dt) {
    const speed = this.moveSpeedNow;
    // 从慢速一步跨进冲刺时给一次镜头轻推，起步的“窜出去”才立得住
    this._sprintFxT = Math.max(0, this._sprintFxT - dt);
    if (this._sprintFxT <= 0 && this._lastSpeed < 3.4 && speed > 5.4 && !this.act && !this.dead) {
      this._sprintFxT = 1.2;
      if (this.onSprint) this.onSprint();
    }
    const accel = (speed - this._prevSpeed) / Math.max(dt, 1e-4);
    this._prevSpeed = speed;
    // 急停/急起时身体先有反应，脚再跟上
    const leanTarget = Math.max(-0.11, Math.min(0.05, accel * 0.011));
    this._stopLean = damp(this._stopLean, leanTarget, 9, dt);

    const runK = clamp01((speed - 1.15) / 4.7);
    this._gaitRunK = damp(this._gaitRunK, runK, 9, dt);
    // 速度档位：走 → 慢跑 → 冲刺。交叉淡化，不在阈值上硬切。
    this._jogK = damp(this._jogK, clamp01((speed - 2.55) / 1.55), 7, dt);
    this._sprintK = damp(this._sprintK, clamp01((speed - 4.75) / 1.35), 7, dt);

    let targetW = clamp01((speed - 0.18) / 1.25);
    if (this.act) targetW = this.act.type === 'cast' ? targetW * 0.2 : 0;
    if (this.dead) targetW = 0;
    this._gaitW = damp(this._gaitW, targetW, this.act ? 16 : 11, dt);

    // 周期对齐三段动捕的原生节奏：走 1.33s、慢跑 0.93s、冲刺 0.67s。
    // 片段按原生速度播放，再快就会变“碎步”，再慢则整段拖沓。
    this._gaitCycle =
      (this._walkDur || 1.333) * (1 - this._jogK) +
      (this._jogDur || 0.933) * this._jogK * (1 - this._sprintK) +
      (this._sprintDur || 0.667) * this._sprintK;
    this._gaitStride = speed * this._gaitCycle * 0.5;
    if (this._gaitW > 0.02 && speed > 0.12) {
      this._gaitPhase = (this._gaitPhase + dt / this._gaitCycle) % 1;
    }

    const stance = 0.62 - 0.30 * this._gaitRunK;
    const half = Math.max(0.04, speed * this._gaitCycle * stance * 0.5);
    const lift = 0.075 + 0.135 * this._gaitRunK;
    const gy = this._ankleY;
    const fx = this._footRestX * 1.04;
    for (let i = 0; i < 2; i++) {
      const f = this._footTargets[i];
      f.x = (i === 1 ? 1 : -1) * fx;
      if (speed < 0.18) {
        // 站着的时候脚不动，但让 IK 保持一点权重：呼吸带动骨盆时，
        // 膝盖会跟着微屈，不会像两根焊死的棍子。
        f.y = gy;
        f.z = this._footRestZ;
        f.pitch = -0.12;
        continue;
      }
      const ph = (this._gaitPhase + (i === 1 ? 0.5 : 0)) % 1;
      let z;
      let y;
      let pitch;
      if (ph < stance) {
        const u = ph / stance;
        z = half - 2 * half * u;
        y = gy;
        // 脚跟着地 → 全掌 → 前掌蹬地
        pitch = u < 0.22 ? 0.2 * (1 - u / 0.22) : -0.52 * smooth01((u - 0.62) / 0.38);
      } else {
        const u = (ph - stance) / (1 - stance);
        const e = smooth01(u);
        z = -half + 2 * half * e;
        y = gy + Math.sin(Math.PI * u) * lift;
        pitch = 0.08 + 0.32 * Math.sin(Math.PI * u);
      }
      f.y = y;
      f.z = z;
      f.pitch = pitch;
    }
    const idleIK = speed < 0.3 && !this.act ? 0.34 : 0;
    // 腿长只有 0.77m，站直时脚水平最多前伸 0.18m；步态按速度算出来的
    // 落脚点有 0.4m 以上，IK 全程顶到极限，膝盖锁死、双脚并拢贴地滑。
    // 一旦走起来就把腿交还给动捕片段，IK 只负责原地和极慢速的重心微调。
    const gaitIK = this._gaitW * clamp01(1 - (speed - 0.45) / 0.75);
    this._footIKW = Math.max(gaitIK, idleIK);
  }

  _trySlashFx(a) {
    if (!a || a.trailDone) return;
    if (a.type !== 'heavy' && !a.type.startsWith('light')) return;
    const k = clamp01(a.t / a.dur);
    const trailAt = a.type === 'heavy' ? 0.42 : 0.28;
    if (k <= trailAt) return;
    a.trailDone = true;
    const heavy = a.type === 'heavy';
    const third = a.type === 'light3';
    const chest = new THREE.Vector3(
      this.pos.x + Math.sin(this.facing) * 1.2,
      1.15,
      this.pos.z + Math.cos(this.facing) * 1.2
    );
    const size = heavy ? 4.9 : third ? 4.1 : 3.3;
    this.fx.slash(chest, this.facing, {
      color: heavy ? 0xffd27a : 0xbfe9ff,
      core: heavy ? 0xfff4d6 : 0xeaffff,
      size,
      dur: heavy ? 0.3 : 0.24,
      tilt: heavy ? -0.15 : 0.1,
    });
    // 半拍后的残影：让挥剑是一道扫过去的光，而不是闪一下
    this.fx.after(0.03, () => {
      this.fx.slash(chest, this.facing + (heavy ? 0.18 : 0.12), {
        color: heavy ? 0xffb060 : 0x9fe2ff,
        core: 0xffffff,
        size: size * 0.7,
        dur: 0.22,
        tilt: heavy ? 0.2 : -0.12,
      });
    });
    // 重击与第三段再加明确的剑锋切口
    if (heavy || third) {
      const tip = new THREE.Vector3(
        this.pos.x + Math.sin(this.facing) * 2.4,
        1.35,
        this.pos.z + Math.cos(this.facing) * 2.4
      );
      this.fx.cut(tip, heavy ? 0xffe8c8 : 0xdff6ff, heavy ? 4.2 : 3.4, this.facing, 0.22);
      this.fx.spark(tip, heavy ? 0xffc880 : 0xa9e6ff, heavy ? 16 : 10, heavy ? 6 : 4, 0.18);
    }
  }

  _poseArms(dt) {
    const b = this.bones;
    if (!b.rightArm && !b.rightForeArm) return;
    this._ikPose = null;

    // 动捕出招：骨骼完全交给片段，程序化的呼吸/拧转/腿 IK 全部让位。
    // 只保留剑身辉光和刀光，镜头反馈不能因为换动画而丢。
    if (this._clipW > 0.02) {
      this._footIKW = 0;
      const rateP = Math.min(1, dt * 12);
      this.pivot.rotation.x += (0 - this.pivot.rotation.x) * rateP;
      this.pivot.rotation.z += (0 - this.pivot.rotation.z) * rateP;
      this.pivot.position.y += (0 - this.pivot.position.y) * rateP;
      this._carryW = damp(this._carryW, 0, 12, dt);
      if (this.handSword) {
        this.handSword.rotation.x = Math.PI * 0.5;
        this.handSword.rotation.z = Math.PI * 0.5;
      }
      let glow = 0.25 * this._clipW;
      const a = this.act;
      if (a && (a.type.startsWith('light') || a.type === 'heavy')) {
        const k = clamp01(a.t / a.dur);
        glow = (0.4 + bell01(k) * 2.6) * this._clipW;
        this._trySlashFx(a);
      }
      if (this.bladeMat) this.bladeMat.emissiveIntensity = 1.25 + glow;
      if (this.edgeMat) {
        const c = 0.72 + Math.min(1, glow * 0.12);
        this.edgeMat.color.setRGB(Math.min(1, c * 0.72), Math.min(1, c * 0.88), Math.min(1, c));
      }
      return;
    }

    const target = {};
    for (const key of POSE_KEYS) target[key] = { x: 0, y: 0, z: 0 };
    const set = (key, x = 0, y = 0, z = 0) => {
      const t = target[key];
      t.x = x; t.y = y; t.z = z;
    };

    const walkW = this._walkW;
    let leanX = 0, leanZ = 0, bob = 0, glow = 0;
    let activeStrike = 0;

    if (this.act) {
      const a = this.act;
      const k = Math.min(1, a.t / a.dur);
      const enter = this._carryPose ? 0.015 : 0.06;
      this._carryPose = false;
      // 收招多留一点权重，动作是“落下去”而不是突然消失
      const w = Math.min(1, k / enter) * Math.min(1, (1 - k) / 0.22);
      const hitK = Math.max(0.12, Math.min(0.7, a.hitAt / Math.max(0.01, a.dur)));
      // 挥砍峰值卡在命中点：先收，再出，再落
      const coil = smooth01(k / Math.max(0.08, hitK * 0.66));
      const strike = smooth01((k - hitK * 0.46) / Math.max(0.12, hitK * 0.62));
      const over = bell01((k - hitK - 0.08) / Math.max(0.18, 0.5 - hitK)) * 0.22;
      const settle = smooth01((k - 0.55) / 0.42);
      activeStrike = strike;

      if (a.type === 'light1' || a.type === 'light2') {
        const flip = a.type === 'light2' ? -1 : 1;
        const cw = coil * (1 - strike * 0.45);
        const s = sampleSlash(a.type === 'light2' ? SLASH_L2 : SLASH_L1, k, this._ikHand, this._ikBlade);
        const twist = s.twist * w;
        // 躯干只做拧转，不做前倾；手和剑交给 IK，避免手臂被欧拉角拧成反关节。
        set('spine', (0.012 * cw + 0.018 * strike) * w, twist * 0.55, 0);
        set('spine2', (0.008 * cw + 0.012 * strike) * w, twist * 0.30, 0);
        set('hips', (0.015 * cw + 0.02 * strike) * w, twist * 0.35, (-0.02 * flip * cw + 0.02 * flip * strike) * w);
        set('rightShoulder', (-0.04 * cw + 0.06 * strike) * w, 0, (0.05 * cw + 0.08 * strike) * w);
        set('leftShoulder', 0, 0, (0.05 * cw - 0.08 * strike) * w);
        set('leftArm', (-0.12 * cw + 0.28 * strike) * w, -0.10 * flip * w, (0.28 * cw - 0.55 * strike) * flip * w);
        set('leftForeArm', 0, 0, (-0.20 - 0.12 * strike) * w);
        set('rightUpLeg', (-0.08 * cw + 0.06 * strike) * w, 0, 0);
        set('rightLeg', (0.05 * cw + 0.06 * strike) * w, 0, 0);
        set('rightFoot', (0.04 * cw - 0.05 * strike) * w, 0, 0);
        set('leftUpLeg', (0.06 * cw - 0.10 * strike) * w, 0, 0);
        set('leftLeg', (-0.02 * cw + 0.10 * strike) * w, 0, 0);
        set('leftFoot', (-0.03 * cw + 0.05 * strike) * w, 0, 0);
        set('neck', (-0.01 * cw) * w, -twist * 0.20, 0);
        set('head', (-0.01 * cw) * w, -twist * 0.28, 0);
        leanX = s.lean * w;
        leanZ = 0;
        bob = (-0.02 * cw - 0.035 * strike) * w;
        glow = (0.35 + strike * 2.2) * w;
        this._ikPose = { w, pole: [1.0, -0.25, -0.55] };
      } else if (a.type === 'light3') {
        const cw = coil * (1 - strike * 0.4);
        const s = sampleSlash(SLASH_L3, k, this._ikHand, this._ikBlade);
        const twist = s.twist * w;
        set('spine', (0.015 * cw + 0.025 * strike) * w, twist * 0.55, 0);
        set('spine2', (0.010 * cw + 0.018 * strike) * w, twist * 0.30, 0);
        set('hips', (0.02 * cw + 0.03 * strike) * w, twist * 0.35, 0);
        set('rightShoulder', (-0.05 * cw + 0.08 * strike) * w, 0, (0.06 * cw + 0.10 * strike) * w);
        set('leftShoulder', 0, 0, (0.06 * cw - 0.10 * strike) * w);
        set('leftArm', (-0.16 * cw + 0.34 * strike) * w, 0, (0.35 * cw - 0.65 * strike) * w);
        set('leftForeArm', 0, 0, (-0.22 - 0.14 * strike) * w);
        set('rightUpLeg', (-0.10 * cw + 0.08 * strike) * w, 0, 0);
        set('rightLeg', (0.06 * cw + 0.08 * strike) * w, 0, 0);
        set('rightFoot', (0.05 * cw - 0.06 * strike) * w, 0, 0);
        set('leftUpLeg', (0.08 * cw - 0.14 * strike) * w, 0, 0);
        set('leftLeg', (-0.03 * cw + 0.12 * strike) * w, 0, 0);
        set('leftFoot', (-0.03 * cw + 0.06 * strike) * w, 0, 0);
        set('neck', (-0.015 * cw) * w, -twist * 0.20, 0);
        set('head', (-0.012 * cw) * w, -twist * 0.26, 0);
        leanX = s.lean * w;
        leanZ = 0;
        bob = (-0.03 * cw - 0.06 * strike) * w;
        glow = (0.6 + strike * 2.8) * w;
        this._ikPose = { w, pole: [1.0, -0.25, -0.58] };
      } else if (a.type === 'heavy') {
        const cw = coil * (1 - strike * 0.25);
        set('spine', (-0.06 * cw + 0.08 * strike + 0.03 * over) * w, (0.2 * cw - 0.22 * strike) * w, 0);
        set('spine2', (-0.04 * cw + 0.055 * strike) * w, (0.1 * cw - 0.12 * strike) * w, 0);
        set('hips', (0.08 * cw + 0.1 * strike) * w, (0.24 * cw - 0.3 * strike) * w, 0);
        set('rightShoulder', (-0.25 * cw + 0.3 * strike) * w, 0, (-0.25 * cw + 0.6 * strike) * w);
        set('rightArm', (-1.35 * cw + 2.25 * strike + 0.45 * over) * w, 0.28 * coil * w, (-3.0 * cw + 4.1 * strike + 0.5 * over) * w);
        set('rightForeArm', (0.55 * cw + 0.65 * strike) * w, 0, (0.6 * cw - 0.9 * strike) * w);
        set('rightHand', (0.22 * cw + 0.42 * strike) * w, 0, (-0.5 * cw + 1.1 * strike) * w);
        set('leftShoulder', (-0.2 * cw + 0.25 * strike) * w, 0, (0.25 * cw - 0.55 * strike) * w);
        set('leftArm', (-1.2 * cw + 2.0 * strike) * w, 0, (2.8 * cw - 3.9 * strike) * w);
        set('leftForeArm', (0.4 * cw + 0.5 * strike) * w, 0, (-0.5 * cw + 0.65 * strike) * w);
        set('rightUpLeg', (-0.35 * cw + 0.4 * strike) * w, 0, 0);
        set('rightLeg', (0.24 * cw + 0.28 * strike) * w, 0, 0);
        set('rightFoot', (0.16 * cw - 0.14 * strike) * w, 0, 0);
        set('leftUpLeg', (0.24 * cw - 0.55 * strike) * w, 0, 0);
        set('leftLeg', (-0.12 * cw + 0.48 * strike) * w, 0, 0);
        set('leftFoot', (-0.12 * cw + 0.24 * strike) * w, 0, 0);
        set('neck', (-0.03 * cw + 0.03 * strike) * w, 0, 0);
        set('head', (-0.02 * cw + 0.025 * strike) * w, 0, 0);
        leanX = (-0.06 * cw + 0.05 * strike) * w;
        leanZ = (0.03 * cw - 0.04 * strike) * w;
        bob = (-0.06 * cw - 0.09 * strike) * w;
        glow = (0.9 + strike * 3.6) * w;
      } else if (a.type === 'cast') {
        const skill = a.skill || 'q';
        const s = sampleSlash(skill === 'e' ? CAST_E : skill === 'r' ? CAST_R : CAST_Q, k, this._ikHand, this._ikBlade);
        const cw = coil * (1 - strike * 0.35);
        const twist = s.twist * w;
        set('spine', (0.02 * cw + 0.03 * strike) * w, twist * 0.55, 0);
        set('spine2', (0.014 * cw + 0.02 * strike) * w, twist * 0.32, 0);
        set('hips', (0.02 * cw + 0.03 * strike) * w, twist * 0.35, 0);
        set('rightShoulder', (-0.03 * cw + 0.05 * strike) * w, 0, (0.04 * cw + 0.06 * strike) * w);
        // 左手只做护身/结印，垂在身侧，不再和右手一起举天
        set('leftShoulder', 0, 0, (0.04 + 0.08 * strike) * w);
        set('leftArm', (0.18 * cw + 0.10 * strike) * w, -0.06 * w, (-0.12 - 0.16 * strike) * w);
        set('leftForeArm', (0.10 * strike) * w, 0, (-0.30 - 0.20 * strike) * w);
        set('leftHand', 0.06 * w, 0, 0);
        set('leftUpLeg', -0.10 * strike * w, 0, 0);
        set('leftLeg', 0.10 * strike * w, 0, 0);
        set('rightUpLeg', 0.08 * strike * w, 0, 0);
        set('rightLeg', 0.06 * strike * w, 0, 0);
        set('neck', -0.02 * cw * w, 0, 0);
        set('head', -0.015 * cw * w, 0, 0);
        leanX = s.lean * w;
        bob = (-0.02 * cw - 0.03 * strike) * w;
        glow = (0.5 + strike * 2.4) * w;
        this._ikPose = { w, pole: [1.0, -0.25, -0.55] };
      } else if (a.type === 'dodge') {
        const side = a.side || 1;
        const air = bell01(k);
        set('hips', 0.18 * air * w, 0.15 * side * air * w, -0.32 * side * air * w);
        set('spine', 0.32 * air * w, 0.18 * side * air * w, 0.28 * side * air * w);
        set('spine2', 0.2 * air * w, 0.12 * side * air * w, 0.18 * side * air * w);
        set('rightShoulder', 0, 0, -0.2 * air * w);
        set('rightArm', (-0.75 * air) * w, 0, (-0.4 - 0.35 * air) * w);
        set('rightForeArm', 0.4 * air * w, 0, -0.2 * air * w);
        set('rightHand', 0.2 * air * w, 0, 0);
        set('leftShoulder', 0, 0, 0.2 * air * w);
        set('leftArm', (0.7 * air) * w, 0, (0.5 + 0.4 * air) * w);
        set('leftForeArm', -0.3 * air * w, 0, 0.2 * air * w);
        set('leftUpLeg', (-0.5 * air) * w, 0, 0.1 * side * air * w);
        set('leftLeg', (0.75 * air) * w, 0, 0);
        set('leftFoot', 0.2 * air * w, 0, 0);
        set('rightUpLeg', (-0.35 * air) * w, 0, 0.08 * side * air * w);
        set('rightLeg', (0.65 * air) * w, 0, 0);
        set('rightFoot', 0.16 * air * w, 0, 0);
        set('neck', 0.1 * air * w, 0.14 * side * air * w, 0);
        set('head', 0.08 * air * w, 0.1 * side * air * w, 0);
        leanX = 0.3 * air * w;
        leanZ = -0.62 * side * air * w;
        bob = -0.12 * air * w;
        glow = 0.5 * air * w;
      }

      // 出招脚步：左脚在前、右脚蹬地。腿交给脚落点 + IK，避免连招时
      // 两条腿被欧拉角拧成反关节；落点随蓄势/挥出前后移动。
      const gy = this._ankleY;
      const rfx = this._footRestX;
      const rz = this._footRestZ;
      const fl = this._footTargets[1];
      const fr = this._footTargets[0];
      const swingW = 0.94 * w;
      if (a.type.startsWith('light')) {
        const third = a.type === 'light3';
        const push = third ? 0.27 : 0.16;
        const back = third ? 0.17 : 0.1;
        fl.x = rfx + rfx * 0.12 * w;
        fr.x = -rfx - rfx * 0.1 * w;
        fl.z = rz + push * strike * w + 0.03 * coil * w;
        fr.z = rz - back * strike * w - 0.04 * coil * w;
        fl.y = gy;
        fr.y = gy + (third ? 0.025 : 0) * strike * w;
        fl.pitch = -0.06;
        fr.pitch = -0.16 - 0.28 * strike * w;
        this._footIKW = Math.max(this._footIKW, swingW);
      } else if (a.type === 'heavy') {
        fl.x = rfx + rfx * 0.2 * w;
        fr.x = -rfx - rfx * 0.16 * w;
        fl.z = rz + 0.3 * strike * w - 0.04 * coil * w;
        fr.z = rz - 0.2 * strike * w - 0.04 * coil * w;
        fl.y = gy;
        fr.y = gy + 0.03 * strike * w;
        fl.pitch = -0.04;
        fr.pitch = -0.2 - 0.3 * strike * w;
        this._footIKW = Math.max(this._footIKW, swingW);
      } else if (a.type === 'cast') {
        fl.x = rfx + rfx * 0.2 * w;
        fr.x = -rfx - rfx * 0.2 * w;
        fl.z = rz + 0.1 * w;
        fr.z = rz - 0.08 * w;
        fl.y = gy;
        fr.y = gy;
        fl.pitch = -0.08;
        fr.pitch = -0.08;
        this._footIKW = Math.max(this._footIKW, 0.82 * w);
      } else if (a.type === 'dodge') {
        const air = bell01(k);
        fl.x = rfx + rfx * 0.18 * air * w;
        fr.x = -rfx - rfx * 0.18 * air * w;
        fl.z = rz - 0.1 * air * w;
        fr.z = rz + 0.08 * air * w;
        fl.y = gy + (0.1 + 0.16 * air) * w;
        fr.y = gy + (0.04 + 0.1 * air) * w;
        fl.pitch = 0.18 * air;
        fr.pitch = 0.12 * air;
        this._footIKW = Math.max(this._footIKW, 0.9 * w);
      }

      // 刀光提前一点出现，命中时再补一次，动作看起来才不是“走到点才发光”
      this._trySlashFx(a);
    }

    // 不挥剑的时候，右手也一直“握着”剑：剑尖垂向身后，随步伐前后摆。
    // 垂手站桩的剑士看起来最僵，真正让人活起来的是这点持剑惯性。
    if (!this.act) {
      this._carryW = damp(this._carryW, 1, 7, dt);
      // 有敌人在附近就抬剑进入戒备：左脚探前、重心下沉、剑尖朝前。
      let near = 0;
      if (this._enemies) {
        for (const e of this._enemies) {
          if (!e || !e.alive) continue;
          const dx = e.pos.x - this.pos.x;
          const dz = e.pos.z - this.pos.z;
          if (dx * dx + dz * dz < 49) { near = 1; break; }
        }
      }
      this._combatW = damp(this._combatW, near, 3.6, dt);
      const cw = this._combatW;
      const ph = this._gaitPhase;
      const swing = Math.cos(ph * TAU);
      const w = this._walkW;
      const still = 1 - w;
      const breath = Math.sin(this.clock * 1.55);
      // 跑起来把剑提一点、放平向后，别让剑身垂在两腿之间扫地。
      const runCarry = this._gaitRunK * w;
      this._ikHand.set(
        -0.288 - 0.018 * still + 0.045 * cw,
        0.842 + 0.026 * breath * still + 0.018 * this._gaitRunK + 0.06 * runCarry + 0.16 * cw,
        -0.045 + swing * (0.1 + 0.14 * this._gaitRunK) * w + 0.016 * breath * still + 0.15 * cw
      );
      this._ikBlade.set(
        -0.5 + 0.53 * cw,
        -0.32 + 0.66 * cw + 0.26 * runCarry,
        -0.81 + 1.75 * cw - 0.08 * runCarry
      ).normalize();
      this._ikPose = { w: this._carryW, pole: [0.9, -0.4, -0.42] };

      // 格挡架势：右手把剑提到胸前，剑身斜挡；弹反窗口内挺得更直、更亮。
      const g = this.guardW;
      if (g > 0.002) {
        const pulse = clamp01(this.parryT / 0.18);
        this._ikHand.lerp(this._vA.set(-0.02 - 0.03 * pulse, 1.03 + 0.05 * pulse, 0.31 + 0.03 * pulse), g);
        this._ikBlade.lerp(this._vB.set(0.3 - 0.16 * pulse, 0.86 + 0.08 * pulse, 0.3).normalize(), g);
        this._ikBlade.normalize();
        this._ikPose = { w: Math.max(this._carryW, g), pole: [0.9, -0.45, -0.2] };
        const hitW = clamp01(this.guardHitT / 0.18);
        target.spine.x += (0.05 - 0.16 * hitW) * g;
        target.spine2.x += (0.035 - 0.1 * hitW) * g;
        target.hips.x += 0.03 * g;
        target.leftArm.x += (0.34 + 0.16 * pulse) * g;
        target.leftArm.z += (0.42 - 0.1 * pulse) * g;
        target.leftForeArm.z -= (0.72 + 0.16 * pulse) * g;
        target.leftShoulder.z += 0.12 * g;
        target.neck.x += 0.06 * g;
        target.head.x += 0.03 * g;
        if (w < 0.42) {
          const gfw = g * clamp01(1 - w * 2.1);
          const fl = this._footTargets[1];
          const fr = this._footTargets[0];
          fl.z += (0.2 - fl.z) * gfw;
          fr.z += (-0.21 - fr.z) * gfw;
          fl.x += 0.07 * gfw;
          fr.x -= 0.03 * gfw;
          fl.pitch = -0.05;
          fr.pitch = -0.14;
          this._footIKW = Math.max(this._footIKW, 0.35 + 0.55 * gfw);
        }
        bob -= (0.075 + 0.03 * hitW) * g;
        leanX += (0.055 - 0.12 * hitW) * g;
        glow = Math.max(glow, (0.3 + pulse * 2.8) * g);
      }

      // 站桩时的戒备脚步；跑动中不抢步态的脚落点。
      if (w < 0.25 && cw > 0.02) {
        const fw = cw * clamp01(1 - w * 4);
        const fl = this._footTargets[1];
        const fr = this._footTargets[0];
        fl.z += (0.16 - fl.z) * fw;
        fr.z += (-0.1 - fr.z) * fw;
        fl.pitch = -0.08;
        fr.pitch = -0.14;
        this._footIKW = Math.max(this._footIKW, 0.55 * fw + 0.34 * (1 - fw));
        bob -= 0.035 * cw;
        leanX += 0.022 * cw;
      }
    } else {
      this._carryW = damp(this._carryW, 0, 18, dt);
    }

    // 受击：按来向做侧向/前后失衡，短促但不打断出招
    const hurtW = Math.min(1, this.hurtT / 0.26);
    if (hurtW > 0) {
      const side = this._hurtSide || 0;
      const front = this._hurtFront || 1;
      target.spine.x -= 0.28 * hurtW * front;
      target.spine2.x -= 0.17 * hurtW * front;
      target.neck.x -= 0.2 * hurtW * front;
      target.head.x -= 0.16 * hurtW * front;
      target.spine.z -= 0.16 * hurtW * side;
      target.hips.z -= 0.1 * hurtW * side;
      target.leftUpLeg.x -= 0.12 * hurtW;
      target.rightUpLeg.x -= 0.1 * hurtW;
      target.leftLeg.x += 0.18 * hurtW;
      target.rightLeg.x += 0.15 * hurtW;
      leanX -= 0.1 * hurtW * front;
      leanZ -= 0.1 * hurtW * side;
      bob -= 0.03 * hurtW;
    }

    // 站立呼吸与重心换脚：幅度不大，但每一秒都在动，人才不像木桩。
    const idleW = Math.max(0, 1 - walkW) * (this.act ? 0.22 : 1);
    const breath = Math.sin(this.clock * 1.55);
    const sway = Math.sin(this.clock * 0.52);
    const sway2 = Math.sin(this.clock * 0.31 + 1.7);
    const idleSway = sway * 0.68 + sway2 * 0.32;
    target.spine.x += (breath * 0.03 + idleSway * 0.014) * idleW;
    target.spine1.x += breath * 0.019 * idleW;
    target.spine2.x += breath * 0.02 * idleW;
    target.neck.x -= breath * 0.014 * idleW;
    target.head.x += breath * 0.011 * idleW;
    target.spine.z += idleSway * 0.042 * idleW;
    target.spine1.z += idleSway * 0.02 * idleW;
    target.hips.z += idleSway * 0.05 * idleW;
    target.hips.y += idleSway * 0.06 * idleW;
    target.rightShoulder.y += breath * 0.02 * idleW;
    target.leftShoulder.y -= breath * 0.02 * idleW;
    target.rightShoulder.x += breath * 0.012 * idleW;
    target.leftShoulder.x += breath * 0.012 * idleW;
    target.rightArm.x += breath * 0.028 * idleW + idleSway * 0.02 * idleW;
    target.leftArm.x += breath * 0.032 * idleW - idleSway * 0.02 * idleW;
    target.rightArm.z += idleSway * 0.032 * idleW;
    target.leftArm.z -= idleSway * 0.036 * idleW;
    target.leftForeArm.z -= idleSway * 0.025 * idleW;
    target.rightForeArm.x += breath * 0.018 * idleW;
    target.leftForeArm.x += breath * 0.014 * idleW;
    target.neck.z -= idleSway * 0.026 * idleW;
    target.head.z += idleSway * 0.036 * idleW;
    bob += (breath * 0.014 + idleSway * 0.008) * idleW;
    leanZ += idleSway * 0.016 * idleW;

    // 头部注视最近的敌人：身体不动，眼神先跟上，战斗时人就不那么“木”
    let lookYaw = 0;
    let hasTarget = false;
    if (this._enemies && this._enemies.length) {
      let best = null;
      let bd = 9;
      for (const e of this._enemies) {
        if (!e || !e.alive) continue;
        const dx = e.pos.x - this.pos.x;
        const dz = e.pos.z - this.pos.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.5 && d < bd) { bd = d; best = e; }
      }
      if (best) {
        hasTarget = true;
        const rel = wrapAngle(Math.atan2(best.pos.x - this.pos.x, best.pos.z - this.pos.z) - this.facing);
        if (Math.abs(rel) < 1.25) lookYaw = Math.max(-0.55, Math.min(0.55, rel * 0.6));
      }
    }
    // 没有敌人时缓慢扫一眼四周，别让脖子像定住
    if (!hasTarget && idleW > 0.1) {
      lookYaw = Math.sin(this.clock * 0.23 + 0.6) * 0.28 * idleW;
    }
    this._headYaw = damp(this._headYaw, lookYaw, 5, dt);
    target.neck.y += this._headYaw * 0.32;
    target.head.y += this._headYaw * 0.68;

    // 跑动：前倾、骨盆与肩的反向拧转、手臂前后摆。移动起来后腿交给
    // 动捕片段，程序层只补上身的动势，避免两层动作打架。
    if (walkW > 0.01) {
      const ph = this._gaitPhase;
      const runK = this._gaitRunK;
      const swing = Math.sin(ph * TAU);
      const armSwing = Math.cos(ph * TAU);
      // 片段本身已经有前倾和摆臂，程序层只做补充。速度越高，反向前倾
      // 收得越干净，避免把动捕的冲刺姿态一点点扳回直立。
      const clipLean = this._jogK * (1 - this._sprintK) * 0.55 + this._sprintK * 0.8;
      const counterLean = clipLean * (1 - 0.8 * this._sprintK);
      const procK = 1 - 0.45 * this._jogK - 0.25 * this._sprintK;
      target.spine.x += (0.012 + 0.026 * runK) * walkW - 0.1 * counterLean * walkW;
      target.spine1.x += (0.014 + 0.024 * runK) * walkW - 0.07 * counterLean * walkW;
      target.spine2.x += (0.012 + 0.02 * runK) * walkW - 0.045 * counterLean * walkW;
      target.hips.x += (0.012 + 0.02 * runK) * walkW;
      // 骨盆跟着前腿转，肩带反向转；手臂与同侧腿相反摆
      target.hips.y += armSwing * (0.15 + 0.06 * runK) * walkW * procK;
      target.hips.z += swing * 0.075 * walkW;
      target.spine.y -= armSwing * (0.12 + 0.05 * runK) * walkW * procK;
      target.spine2.y -= armSwing * 0.06 * walkW * procK;
      target.spine.z -= swing * 0.05 * walkW;
      target.rightArm.x -= armSwing * (0.2 + 0.1 * runK) * walkW * procK;
      // 空着的左手摆幅更大，前摆时肘部跟着收，跑起来才有“甩”的感觉
      target.leftArm.x += armSwing * (0.46 + 0.3 * runK) * walkW * procK;
      target.leftArm.z -= 0.04 * walkW;
      target.leftForeArm.x += (0.1 + 0.16 * runK + Math.max(0, armSwing) * 0.22) * walkW * procK;
      target.leftForeArm.z -= 0.03 * walkW;
      target.rightShoulder.y -= armSwing * 0.07 * walkW * procK;
      target.leftShoulder.y += armSwing * 0.07 * walkW * procK;
      target.neck.y += armSwing * 0.06 * walkW * procK;
      target.head.y += armSwing * 0.03 * walkW * procK;
      target.neck.x -= (0.03 + 0.055 * runK + 0.09 * clipLean) * walkW;
      target.head.x -= (0.025 + 0.045 * runK + 0.07 * clipLean) * walkW;
      target.rightUpLeg.x -= 0.02 * walkW;
      target.leftUpLeg.x -= 0.02 * walkW;
      leanX += (0.045 + 0.14 * runK * (1 - 0.55 * this._sprintK) - 0.1 * counterLean) * walkW;
      leanZ += Math.max(-0.32, Math.min(0.32, -this._turnRate * 0.075)) * walkW;
      bob += (-0.018 - 0.026 * runK + Math.sin(ph * TAU * 2) * (0.022 + 0.016 * runK)) * walkW;
    }

    // 起步/急停的身体余势
    leanX += this._stopLean * (this.act ? 0 : 1);

    // 阻尼追击目标姿态：起手/收招/连段切换都不再硬切
    const rate = 21;
    for (const key of POSE_KEYS) {
      const c = this.pose[key];
      const t = target[key];
      c.x = damp(c.x, t.x, rate, dt);
      c.y = damp(c.y, t.y, rate, dt);
      c.z = damp(c.z, t.z, rate, dt);
    }

    const euler = new THREE.Euler();
    const quat = new THREE.Quaternion();
    const add = (bone, x, y, z) => {
      if (!bone) return;
      if (Math.abs(x) + Math.abs(y) + Math.abs(z) < 0.0004) return;
      euler.set(x, y, z, 'XYZ');
      quat.setFromEuler(euler);
      bone.quaternion.multiply(quat);
    };
    for (const key of POSE_KEYS) {
      // 持剑臂由 IK 接管，不再叠加欧拉角
      if (this._ikPose && (key === 'rightArm' || key === 'rightForeArm' || key === 'rightHand')) continue;
      const c = this.pose[key];
      add(b[key], c.x, c.y, c.z);
    }

    const rateP = Math.min(1, dt * 15);
    this.pivot.rotation.x += (leanX - this.pivot.rotation.x) * rateP;
    this.pivot.rotation.z += (leanZ - this.pivot.rotation.z) * rateP;
    this.pivot.position.y += (bob - this.pivot.position.y) * Math.min(1, dt * 19);

    if (this._ikPose) {
      this._lastStrike = activeStrike;
      this._swordLagX = damp(this._swordLagX, 0, 15, dt);
      this._swordLagZ = damp(this._swordLagZ, 0, 15, dt);
      if (this.handSword) {
        // IK 已经直接给剑定了朝向，这里清掉上一招留下的滞后角
        this.handSword.rotation.x = Math.PI * 0.5;
        this.handSword.rotation.z = Math.PI * 0.5;
      }
      this._solveSwordArm(dt);
    } else {
      // 剑身滞后：挥砍启动时剑尖慢半拍，收招时会回弹，重量感主要来自这里
      const strikeVel = activeStrike - this._lastStrike;
      this._lastStrike = activeStrike;
      const lagTarget = Math.max(-0.32, Math.min(0.32, strikeVel * 9));
      this._swordLagX = damp(this._swordLagX, lagTarget, 15, dt);
      this._swordLagZ = damp(this._swordLagZ, lagTarget * 0.45, 15, dt);
      if (this.handSword) {
        this.handSword.rotation.x = Math.PI * 0.5 + this._swordLagX;
        this.handSword.rotation.z = Math.PI * 0.5 + this._swordLagZ;
      }
    }

    if (this.bladeMat) this.bladeMat.emissiveIntensity = 1.25 + glow;
    if (this.edgeMat) {
      const c = 0.72 + Math.min(1, glow * 0.12);
      this.edgeMat.color.setRGB(Math.min(1, c * 0.72), Math.min(1, c * 0.88), Math.min(1, c));
    }

    // 腿最后解：此时上身、骨盆的旋转和起伏都已经落定，IK 才能把脚钉住。
    this._solveLegs();
  }

  /** 把一根骨骼的 +Y 轴指向世界方向 dir，并写回局部四元数 */
  _aimBone(bone, dir) {
    const wq = bone.getWorldQuaternion(this._qF);
    const cur = this._vH.set(0, 1, 0).applyQuaternion(wq);
    const rot = this._qG.setFromUnitVectors(cur, dir);
    const desiredWorld = this._qH.copy(rot).multiply(wq);
    const parentQ = bone.parent.getWorldQuaternion(this._qF);
    bone.quaternion.copy(parentQ.invert().multiply(desiredWorld));
    bone.updateMatrixWorld(true);
  }

  /**
   * 双骨 IK：肩 → 肘 → 腕。剑的朝向单独解，保证刀锋始终沿作者画的弧线走。
   * 这套做法比直接猜 Mixamo 骨骼的欧拉角稳，起手和收招都不会出现反关节。
   */
  _solveSwordArm(dt) {
    const b = this.bones;
    const ik = this._ikPose;
    if (!ik || ik.w <= 0.002) return;
    if (!b.rightArm || !b.rightForeArm || !b.rightHand || !this.handSword) return;

    this.root.updateMatrixWorld(true);

    // 手腕目标与剑刃方向都从身体局部空间转到世界
    const target = this._vA.copy(this._ikHand);
    this.pivot.localToWorld(target);
    const pivotQ = this.pivot.getWorldQuaternion(this._qA);
    const pole = this._vB.set(ik.pole[0], ik.pole[1], ik.pole[2]).applyQuaternion(pivotQ).normalize();

    const shoulder = b.rightArm.getWorldPosition(this._vC);
    const toTarget = this._vD.subVectors(target, shoulder);
    let dist = toTarget.length();
    if (dist < 0.0001) return;
    const maxReach = (this._armLen + this._foreLen) * 0.995;
    if (dist > maxReach) {
      target.copy(shoulder).addScaledVector(toTarget.multiplyScalar(1 / dist), maxReach);
      toTarget.subVectors(target, shoulder);
      dist = maxReach;
    }
    const dir = toTarget.normalize();

    // 肘部极向量：向外、向后、略微向下，手臂不会翻到胸前
    const perp = this._vE.copy(pole).addScaledVector(dir, -pole.dot(dir));
    if (perp.lengthSq() < 1e-6) perp.set(0, -1, 0);
    perp.normalize();

    const a = (this._armLen * this._armLen - this._foreLen * this._foreLen + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, this._armLen * this._armLen - a * a));
    const elbow = this._vF.copy(shoulder).addScaledVector(dir, a).addScaledVector(perp, h);

    const armQ0 = b.rightArm.quaternion.clone();
    const foreQ0 = b.rightForeArm.quaternion.clone();
    const handQ0 = b.rightHand.quaternion.clone();

    // 全权重解一次，拿到手臂、前臂、手掌的 IK 局部四元数
    this._aimBone(b.rightArm, this._vG.subVectors(elbow, shoulder).normalize());
    this._aimBone(b.rightForeArm, this._vG.subVectors(target, elbow).normalize());

    const bladeW = this._vB.copy(this._ikBlade).applyQuaternion(pivotQ).normalize();
    const ref = this._vC.set(0, 1, 0);
    if (Math.abs(bladeW.dot(ref)) > 0.94) ref.set(0, 0, 1);
    const xAxis = this._vD.crossVectors(ref, bladeW).normalize();
    const zAxis = this._vE.crossVectors(xAxis, bladeW).normalize();
    this._mx.makeBasis(xAxis, bladeW, zAxis);
    const swordWorldQ = this._qB.setFromRotationMatrix(this._mx);
    const swordLocalQInv = this._qC.copy(this.handSword.quaternion).invert();
    const handWorldQ = this._qD.copy(swordWorldQ).multiply(swordLocalQInv);
    const handParentQ = b.rightHand.parent.getWorldQuaternion(this._qE);
    const ikHandQ = this._qA.copy(handParentQ.invert()).multiply(handWorldQ);
    b.rightHand.quaternion.copy(ikHandQ);
    b.rightHand.updateMatrixWorld(true);

    const ikArmQ = b.rightArm.quaternion.clone();
    const ikForeQ = b.rightForeArm.quaternion.clone();
    const ikHandQLocal = b.rightHand.quaternion.clone();

    // 先还原再混合，起手/收招能平滑接回 Idle/Walk
    b.rightArm.quaternion.copy(armQ0);
    b.rightForeArm.quaternion.copy(foreQ0);
    b.rightHand.quaternion.copy(handQ0);
    b.rightArm.updateMatrixWorld(true);

    const w = clamp01(ik.w);
    b.rightArm.quaternion.slerp(ikArmQ, w);
    b.rightArm.updateMatrixWorld(true);
    b.rightForeArm.quaternion.slerp(ikForeQ, w);
    b.rightForeArm.updateMatrixWorld(true);
    b.rightHand.quaternion.slerp(ikHandQLocal, w);
    b.rightHand.updateMatrixWorld(true);
  }

  /**
   * 双腿 IK：髋 → 膝 → 踝。脚的目标点写在角色根空间里，身体上下起伏、
   * 侧倾、拧转都不会拖走脚，落地的那只脚在世界上是钉住的。
   */
  _solveLegs() {
    const b = this.bones;
    const wAll = clamp01(this._footIKW);
    if (wAll < 0.002) return;
    if (!b.rightUpLeg || !b.rightLeg || !b.rightFoot) return;
    if (!b.leftUpLeg || !b.leftLeg || !b.leftFoot) return;

    this.root.updateMatrixWorld(true);
    const rootQ = this.root.getWorldQuaternion(this._lqA);
    const ups = [b.rightUpLeg, b.leftUpLeg];
    const lows = [b.rightLeg, b.leftLeg];
    const feet = [b.rightFoot, b.leftFoot];

    for (let i = 0; i < 2; i++) {
      const f = this._footTargets[i];
      const up = ups[i];
      const low = lows[i];
      const foot = feet[i];

      const target = this._lvA.set(f.x, f.y, f.z);
      this.root.localToWorld(target);
      const hip = up.getWorldPosition(this._lvB);
      const toT = this._lvC.subVectors(target, hip);
      let dist = toT.length();
      if (dist < 1e-4) continue;

      const maxReach = (this._legLen + this._shinLen) * 0.995;
      if (dist > maxReach) {
        target.copy(hip).addScaledVector(toT.multiplyScalar(1 / dist), maxReach);
        toT.subVectors(target, hip);
        dist = maxReach;
      }
      const dir = toT.normalize();

      // 膝盖朝前、略向外
      const pole = this._lvD
        .set((i === 1 ? 1 : -1) * 0.42, 0, 1)
        .normalize()
        .applyQuaternion(rootQ);
      const perp = this._lvE.copy(pole).addScaledVector(dir, -pole.dot(dir));
      if (perp.lengthSq() < 1e-6) perp.set(0, 0, 1);
      perp.normalize();

      const a = (this._legLen * this._legLen - this._shinLen * this._shinLen + dist * dist) / (2 * dist);
      const h = Math.sqrt(Math.max(0, this._legLen * this._legLen - a * a));
      const knee = this._lvF.copy(hip).addScaledVector(dir, a).addScaledVector(perp, h);

      const q0 = up.quaternion.clone();
      const q1 = low.quaternion.clone();
      const q2 = foot.quaternion.clone();

      this._aimBone(up, this._lvG.subVectors(knee, hip).normalize());
      this._aimBone(low, this._lvG.subVectors(target, knee).normalize());
      const pitch = Math.max(-0.8, Math.min(0.6, f.pitch || 0));
      const footDir = this._lvG.set(0, pitch, 1).normalize().applyQuaternion(rootQ);
      this._aimBone(foot, footDir);

      const ik0 = up.quaternion.clone();
      const ik1 = low.quaternion.clone();
      const ik2 = foot.quaternion.clone();

      up.quaternion.copy(q0);
      low.quaternion.copy(q1);
      foot.quaternion.copy(q2);
      up.updateMatrixWorld(true);
      low.updateMatrixWorld(true);
      foot.updateMatrixWorld(true);

      up.quaternion.slerp(ik0, wAll);
      up.updateMatrixWorld(true);
      low.quaternion.slerp(ik1, wAll);
      low.updateMatrixWorld(true);
      foot.quaternion.slerp(ik2, wAll);
      foot.updateMatrixWorld(true);
    }
  }

  _walkPhase() {
    const walk = this.actions.walk;
    if (!walk) return this.clock;
    const dur = walk.getClip()?.duration || 1.33;
    return (walk.time % dur) / dur;
  }

  _footDust() {
    if (this._gaitW < 0.28) { this._stepIdx = -1; return; }
    const ph = this._gaitPhase;
    const idx = Math.floor(ph * 2);
    if (idx === this._stepIdx) return;
    this._stepIdx = idx;
    this.root.updateMatrixWorld(true);
    const f = this._footTargets[idx === 0 ? 0 : 1];
    const p = this.root.localToWorld(new THREE.Vector3(f.x * 1.2, 0.04, f.z));
    const runK = this._gaitRunK;
    this.fx.spark(p, 0x8a7d68, runK > 0.5 ? 5 : 2, 0.7 + runK * 1.3, 0.07 + runK * 0.04);
    if (runK > 0.5) {
      this.fx.ring(
        new THREE.Vector3(p.x, 0.035, p.z),
        0x8a7d68,
        0.5 + 0.32 * runK,
        0.22 + 0.1 * runK
      );
    }
    if (this.audio.step) this.audio.step();
  }

  /** 冲刺时在脚后拖出稀疏的尘土，给速度感一个可见的锚点 */
  _sprintTrail(dt) {
    this._trailT = Math.max(0, this._trailT - dt);
    if (this._trailT > 0) return;
    const runK = this._gaitRunK;
    if (this._gaitW < 0.55 || runK < 0.42 || this.act || this.dead) return;
    this._trailT = 0.14 - 0.06 * runK;
    const bx = -Math.sin(this.facing);
    const bz = -Math.cos(this.facing);
    const sx = Math.cos(this.facing);
    const sz = -Math.sin(this.facing);
    const back = 0.26 + Math.random() * 0.4;
    const side = (Math.random() - 0.5) * 0.42;
    const p = new THREE.Vector3(
      this.pos.x + bx * back + sx * side,
      0.05 + Math.random() * 0.05,
      this.pos.z + bz * back + sz * side
    );
    this.fx.spark(p, 0x7d7160, runK > 0.75 ? 2 : 1, 0.4 + runK * 0.2, 0.075 + runK * 0.025, {
      life: 0.45,
      grav: 0.5,
      up: 0.35,
      drag: 1.1,
    });
  }

  /** 死亡：整具身体向后倒，四肢卸力。没有死亡动画时至少让结果看得见。 */
  _poseDeath() {
    const b = this.bones;
    const k = Math.min(1, this.deathT / 0.42);
    const e = k * k * (3 - 2 * k);
    this.pivot.rotation.x = -1.15 * e;
    this.pivot.rotation.z = 0.1 * e;
    this.pivot.position.y = -0.06 * e;
    if (!b.spine) return;
    const euler = new THREE.Euler();
    const quat = new THREE.Quaternion();
    const add = (bone, x, y, z) => {
      if (!bone) return;
      euler.set(x, y, z, 'XYZ');
      quat.setFromEuler(euler);
      bone.quaternion.multiply(quat);
    };
    add(b.spine, 0.3 * e, 0, 0);
    add(b.spine2, 0.22 * e, 0, 0);
    add(b.neck, 0.26 * e, 0, 0);
    add(b.head, 0.34 * e, 0.18 * e, 0);
    add(b.rightArm, -0.45 * e, 0, -0.35 * e);
    add(b.leftArm, 0.45 * e, 0, 0.35 * e);
    add(b.rightUpLeg, -0.3 * e, 0, 0);
    add(b.leftUpLeg, -0.22 * e, 0, 0);
    add(b.rightLeg, 0.4 * e, 0, 0);
    add(b.leftLeg, 0.3 * e, 0, 0);
  }

  _dealHit(a) {
    if (!a.dmg) return;
    const crit = Math.random() < this.mods.crit;
    let dmg = a.dmg * this.mods.damage * (crit ? this.mods.critMult : 1);
    if (a.type === 'heavy') dmg *= this.mods.heavy;
    dmg = Math.round(dmg);
    const chest = new THREE.Vector3(
      this.pos.x + Math.sin(this.facing) * 1.2,
      1.15,
      this.pos.z + Math.cos(this.facing) * 1.2
    );
    // 轻击/重击的刀光已在起手阶段放好，命中时不再叠一层，否则两道加色光弧会糊成一团白
    if (!a.type.startsWith('light') && a.type !== 'heavy') {
      this.fx.slash(chest, this.facing, {
        color: 0xbfe9ff,
        size: 3.0,
        dur: 0.2,
        tilt: 0.1,
      });
    }
    if (a.type === 'heavy') {
      this.fx.ring(new THREE.Vector3(this.pos.x, 0.05, this.pos.z), 0xffc46b, 2.2, 0.5);
      this.audio.heavy();
    } else {
      this.audio.slash();
    }
    if (this.onHit) {
      this.onHit({
        damage: dmg,
        crit,
        range: a.range,
        arc: a.arc,
        knockback: a.kb,
        heavy: a.type === 'heavy',
        origin: this.pos.clone(),
        facing: this.facing,
      });
    }
  }

  _endAct() {
    const was = this.act;
    this.act = null;
    this._endAt = this.clock;
    if (was && was.type === 'dodge') {
      // 闪身收势保留一点余速，落地不是硬刹
      this.vel.multiplyScalar(0.2);
      this.fx.spark(new THREE.Vector3(this.pos.x, 0.08, this.pos.z), 0x9b8c74, 3, 1.1, 0.1);
    }
    if (was && was.type.startsWith('light')) {
      this.comboWindow = COMBO_WINDOW;
      if (this.comboStep >= 3) this.comboStep = 0;
    } else if (was && (was.type === 'heavy' || was.type === 'cast')) {
      this.comboStep = 0;
      this.comboWindow = 0;
    }
  }

  /** 当前后摇是否允许被闪身取消。术法 Q/E 可取消，心剑 R 不可。 */
  _canCancelIntoDodge() {
    const a = this.act;
    if (!a) return true;
    if (a.type === 'dodge') return false;
    // 闪身优先级最高：出招任何阶段都能取消，只有大招读条不打断
    if (a.type === 'cast' && a.skill === 'r') return false;
    return true;
  }

  /** 按优先级消费缓冲输入：闪身 > 术法 > 重击 > 轻击 */
  _consumeBuffer(input = { x: 0, y: 0 }, cameraYaw = this.facing) {
    if (this.dead) return;
    if (this.act) {
      if (this.buffer.dodge > 0 && this._canCancelIntoDodge()) {
        this.buffer.dodge = 0;
        this._startDodge(input, cameraYaw);
      }
      return;
    }
    if (this.buffer.dodge > 0) {
      this.buffer.dodge = 0;
      this._startDodge(input, cameraYaw);
      return;
    }
    for (const s of ['q', 'e', 'r']) {
      if (this.buffer[s] > 0) {
        this.buffer[s] = 0;
        this._castNow(s, cameraYaw);
        return;
      }
    }
    if (this.buffer.heavy > 0) {
      this.buffer.heavy = 0;
      if (this._startAttack('heavy')) return;
    }
    if (this.buffer.light > 0) {
      this.buffer.light = 0;
      this._startLight();
    }
  }

  _startLight() {
    if (this.comboWindow <= 0) this.comboStep = 0;
    const step = this.comboStep % 3;
    const type = step === 0 ? 'light1' : step === 1 ? 'light2' : 'light3';
    if (!this._startAttack(type)) return false;
    this.comboStep = (step + 1) % 3;
    this.comboWindow = 0;
    return true;
  }

  _startAttack(type) {
    const a = ATTACKS[type];
    if (!a) return false;
    if (this.stamina < a.cost) {
      this.audio.deny();
      return false;
    }
    this.stamina -= a.cost;
    const aim = this._aimDir();
    this.act = {
      type,
      t: 0,
      dur: a.dur,
      hitAt: a.hitAt,
      hitDone: false,
      dmg: a.dmg,
      range: a.range,
      arc: a.arc,
      kb: a.kb,
      lunge: a.lunge,
      clip: a.clip,
      clipFrom: a.clipFrom,
      clipTo: a.clipTo,
      clipSpeed: a.clipSpeed,
      dir: aim.dir,
      target: aim.target,
      cancelable: false,
    };
    // 连段/取消技接得上时，起手不要再从零权重抬一次，交给阻尼过渡
    this._carryPose = this.clock - this._endAt < 0.12;
    this._startClipAttack(this.act);
    return true;
  }

  _aimDir() {
    // 攻击吸附：面向最近的敌人，没有就朝移动/镜头方向
    let best = null;
    let bd = 7.5;
    const list = this._enemies || [];
    for (const e of list) {
      if (!e.alive) continue;
      const dx = e.pos.x - this.pos.x;
      const dz = e.pos.z - this.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
    if (best) {
      const dx = best.pos.x - this.pos.x;
      const dz = best.pos.z - this.pos.z;
      this.facing = Math.atan2(dx, dz);
      return { dir: new THREE.Vector3(dx, 0, dz).normalize(), target: best };
    }
    return {
      dir: new THREE.Vector3(Math.sin(this.facing), 0, Math.cos(this.facing)),
      target: null,
    };
  }

  setEnemies(list) {
    this._enemies = list;
  }

  tryLight() {
    if (this.dead) return false;
    if (this.act) {
      this.buffer.light = BUFFER_TIME;
      return false;
    }
    return this._startLight();
  }

  tryHeavy() {
    if (this.dead) return false;
    if (this.act) {
      this.buffer.heavy = BUFFER_TIME;
      return false;
    }
    return this._startAttack('heavy');
  }

  tryDodge(input, cameraYaw) {
    if (this.dead) return false;
    if (this.act) {
      if (this._canCancelIntoDodge()) return this._startDodge(input, cameraYaw);
      this.buffer.dodge = BUFFER_TIME;
      return false;
    }
    return this._startDodge(input, cameraYaw);
  }

  _startDodge(input = {}, cameraYaw) {
    const cost = 24 * this.mods.dodgeCost;
    if (this.stamina < cost) {
      this.audio.deny();
      return false;
    }
    this.stamina -= cost;
    let dx = input.x || 0;
    let dz = input.y || 0;
    let l = Math.hypot(dx, dz);
    if (l < 0.1) {
      dx = -Math.sin(this.facing);
      dz = -Math.cos(this.facing);
      l = 1;
    } else {
      const fx = Math.sin(cameraYaw);
      const fz = Math.cos(cameraYaw);
      const rx = -Math.cos(cameraYaw);
      const rz = Math.sin(cameraYaw);
      const wx = fx * dz + rx * dx;
      const wz = fz * dz + rz * dx;
      dx = wx;
      dz = wz;
      l = Math.hypot(dx, dz) || 1;
    }
    const dir = new THREE.Vector3(dx / l, 0, dz / l);
    this.facing = Math.atan2(dir.x, dir.z);
    this.act = {
      type: 'dodge',
      t: 0,
      dur: 0.4,
      hitAt: 99,
      hitDone: true,
      dir,
      cancelable: false,
      side: Math.random() > 0.5 ? 1 : -1,
      // 动捕翻滚：取 Roll 的起跳到起身段，0.4s 内滚完
      clip: 'Roll', clipFrom: 0.08, clipTo: 0.85, clipSpeed: 1.7,
    };
    this._startClipAttack(this.act);
    this._carryPose = this.clock - this._endAt < 0.12;
    this.iframes = 0.3;
    this.vel.set(dir.x * 6, 0, dir.z * 6);
    this.audio.dodge();
    this.fx.ring(new THREE.Vector3(this.pos.x, 0.06, this.pos.z), 0x9fd8ff, 1.2, 0.35);
    this.fx.spark(new THREE.Vector3(this.pos.x, 0.12, this.pos.z), 0xb9e4ff, 6, 2.4, 0.14);
    if (this.onDodge) this.onDodge();
    return true;
  }

  cast(skill, input, cameraYaw) {
    if (this.dead) return false;
    if (this.act) {
      this.buffer[skill] = BUFFER_TIME;
      return false;
    }
    return this._castNow(skill, cameraYaw);
  }

  _castNow(skill, cameraYaw) {
    const cd = this.cooldowns[skill] || 0;
    if (cd > 0) {
      this.audio.deny();
      return false;
    }
    // 术法朝镜头正前方释放，避免站桩时沿用旧朝向
    const aim = Number.isFinite(cameraYaw) ? cameraYaw : this.facing;
    this.facing = aim;
    const dir = new THREE.Vector3(Math.sin(aim), 0, Math.cos(aim));
    if (skill === 'q') {
      if (this.stamina < 18) {
        this.audio.deny();
        return false;
      }
      this.stamina -= 18;
      this.cooldowns.q = 3.2 * this.mods.cd;
      this.act = {
        type: 'cast', t: 0, dur: 0.38, hitAt: 0.15, hitDone: false, skill, dir, lunge: 0, cancelable: false,
        clip: 'Spell_Simple_Shoot', clipFrom: 0, clipTo: 0.5, clipSpeed: 1.32,
      };
      this.audio.cast(1);
      if (this.onWave) this.onWave(this.pos.clone(), aim);
    } else if (skill === 'e') {
      if (this.stamina < 30) {
        this.audio.deny();
        return false;
      }
      this.stamina -= 30;
      this.cooldowns.e = 8.5 * this.mods.cd;
      this.act = {
        type: 'cast', t: 0, dur: 0.72, hitAt: 0.28, hitDone: false, skill, dir, lunge: 0, cancelable: false,
        clip: 'Sword_Regular_C', clipFrom: 0.35, clipTo: 0.95, clipSpeed: 0.83,
      };
      this.audio.cast(2);
      if (this.onRain) this.onRain();
    } else if (skill === 'r') {
      if (this.energy < 100) {
        this.audio.deny();
        return false;
      }
      this.energy = 0;
      this.cooldowns.r = 0.5;
      this.act = {
        type: 'cast', t: 0, dur: 1.05, hitAt: 0.38, hitDone: false, skill, dir, lunge: 0, cancelable: false,
        clip: 'Sword_Heavy_Combo', clipFrom: 2.05, clipTo: 3.78, clipSpeed: 1.72,
      };
      this.audio.cast(3);
      this.iframes = 1.5;
      if (this.onCast) this.onCast('ult');
    }
    this._carryPose = this.clock - this._endAt < 0.12;
    if (this.act) this._startClipAttack(this.act);
    return true;
  }

  gainEnergy(n) {
    this.energy = Math.min(this.maxEnergy, this.energy + n * this.mods.energyGain);
  }

  _die() {
    this.hp = 0;
    this.dead = true;
    this.act = null;
    this.guardOn = false;
    this.guardW = 0;
    this.deathT = 0;
    this.audio.death();
    if (this.onDeath) this.onDeath();
  }

  takeDamage(amount, from) {
    if (this.dead || this.iframes > 0) return 0;
    // 来向在正面才吃格挡；绕背照样打实。
    let incomingFront = 1;
    if (from) {
      incomingFront = Math.cos(
        wrapAngle(Math.atan2(from.x - this.pos.x, from.z - this.pos.z) - this.facing)
      );
    }

    if (this.guardOn && from && incomingFront > 0.28) {
      // 完美弹反：举剑瞬间接刀，不掉血、涨剑意，并把攻击者的节奏打断。
      if (this.parryT > 0) {
        this.parryT = 0;
        this.guardHitT = 0.16;
        this.iframes = 0.5;
        this.stamina = Math.min(this.maxStamina, this.stamina + 12);
        this.gainEnergy(10);
        this.audio.parry();
        const chest = new THREE.Vector3(this.pos.x, 1.25, this.pos.z);
        this.fx.impact(chest, { color: 0xffe1a8, power: 7, crit: true, y: 1.25 });
        this.fx.ring(new THREE.Vector3(this.pos.x, 0.06, this.pos.z), 0xffd27a, 2.2, 0.4);
        this.fx.spark(chest, 0xfff0c8, 16, 4.6, 0.24);
        if (this.onParry) this.onParry(from);
        return 0;
      }
      // 普通格挡：卸掉大部分伤害，但吃气力；气力见底直接破架势。
      const cost = Math.max(7, amount * 0.8);
      if (this.stamina > cost) {
        this.stamina -= cost;
        const dmg = Math.max(1, Math.round(amount * this.mods.damageTaken * 0.18));
        this.hp -= dmg;
        this.guardHitT = 0.18;
        this.hurtCd = 0.3;
        this.iframes = 0.28;
        if (from) {
          const dx = this.pos.x - from.x;
          const dz = this.pos.z - from.z;
          const l = Math.hypot(dx, dz) || 1;
          this.pos.x += (dx / l) * 0.12;
          this.pos.z += (dz / l) * 0.12;
        }
        this.audio.guardBlock();
        this.fx.spark(new THREE.Vector3(this.pos.x, 1.2, this.pos.z), 0xffe0a8, 8, 3, 0.18);
        this.fx.damageNumber(new THREE.Vector3(this.pos.x, 1.5, this.pos.z), dmg, 'player');
        if (this.onGuardBlock) this.onGuardBlock(dmg);
        if (this.onDamaged) this.onDamaged(dmg);
        if (this.hp <= 0) this._die();
        return dmg;
      }
      this._breakGuard();
    }

    const dmg = Math.max(1, Math.round(amount * this.mods.damageTaken));
    this.hp -= dmg;
    this.hurtCd = 0.35;
    this.hurtT = 0.26;
    this.iframes = 0.32;
    this.audio.hurt();
    this.fx.impact(new THREE.Vector3(this.pos.x, 1.2, this.pos.z), {
      color: 0xff5a4a,
      power: 5,
      crit: false,
      y: 1.2,
    });
    this.fx.damageNumber(new THREE.Vector3(this.pos.x, 1.5, this.pos.z), dmg, 'player');
    if (from) {
      const dx = this.pos.x - from.x;
      const dz = this.pos.z - from.z;
      const l = Math.hypot(dx, dz) || 1;
      this.pos.x += (dx / l) * 0.35;
      this.pos.z += (dz / l) * 0.35;
      // 记录受击来向：正面打会后仰，侧面打会侧倾，背后的攻击会往前扑
      const rel = wrapAngle(Math.atan2(dx / l, dz / l) - this.facing);
      this._hurtSide = Math.sin(rel);
      this._hurtFront = Math.cos(rel);
    }
    // 非致命伤才播受击动捕；致死那一下交给 Death01，别让两段动画打架
    // _hurtFront 记录的是“被打飞方向”的本地分量，正面来击为 -1，这里翻回直觉上的“正面=1”
    if (this.hp > 0) this._playHitReact(dmg, -this._hurtFront, this._hurtSide);
    if (this.onDamaged) this.onDamaged(dmg);
    if (this.hp <= 0) this._die();
    return dmg;
  }

  heal(n) {
    if (this.dead) return;
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + n);
    const real = Math.round(this.hp - before);
    if (real > 0) this.fx.damageNumber(new THREE.Vector3(this.pos.x, 1.6, this.pos.z), real, 'heal');
  }

  healPct(p) {
    this.heal(this.maxHp * p);
  }

  get hpPct() {
    return this.maxHp ? this.hp / this.maxHp : 0;
  }
}
