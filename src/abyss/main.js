import * as THREE from 'three';
import { ensureSerifFont } from '../fonts.js';
ensureSerifFont();
import { createWorld, ARENA_R } from './world.js';
import { createFX } from './fx.js';
import { Hero } from './hero.js';
import { Enemy } from './enemies.js';
import { UI } from './ui.js';
import { GameAudio } from './audio.js';
import { createInput } from './input.js';
import { loadAbyssModels } from './assets.js';
import { loadMeta, saveMeta, resetMeta, UPGRADES, diffRecord } from './save.js';
import { DIFFICULTIES, difficultyOf } from './difficulty.js';
import { roomMeta, towerFloors, floorEnemyLevel, combatSpawn } from './tower.js';
import { queueOuterReward, lootFromKills } from '../reward/index.js';
import {
  readOuterProfile,
  resonanceFor,
  applyResonance,
  recordAbyssRun,
  returnToLingxu,
} from './bridge.js';
import { recordMark, markFromAbyss } from '../trial_marks.js';
import { REALM_TIERS, realmTierAt } from '../render/quality.js';

const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const coarsePointer = matchMedia('(pointer: coarse)').matches;
const qParam = new URLSearchParams(location.search).get('q');
const lowMode = qParam === 'low';
let tierIndex = qParam === 'medium' ? 1 : qParam === 'low' || coarsePointer ? 2 : 0;
let tier = realmTierAt(tierIndex, lowMode);
let dprCap = tier.pixel;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

const world = createWorld(renderer);
world.setBloom(true);
world.setBloomScale(tier.bloom);
function applyAbyssTier(i) {
  tierIndex = Math.max(0, Math.min(REALM_TIERS.length - 1, Math.round(Number(i) || 0)));
  tier = realmTierAt(tierIndex, lowMode);
  dprCap = tier.pixel;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
  world.setBloomScale(tier.bloom);
  world.resize();
}
const scene = world.scene;
const camera = world.camera;
const fx = createFX(scene, camera);
const audio = new GameAudio();
const ui = new UI();
const input = createInput(canvas);
const hero = new Hero({ scene, fx, audio });

// 角色补光：场景压得很暗，主角必须能看清
const heroKeyLight = new THREE.PointLight(0xaecbff, 14, 13, 2);
heroKeyLight.position.set(-2, 3.2, 3);
scene.add(heroKeyLight);
const heroFillLight = new THREE.PointLight(0xffc78a, 7, 10, 2);
heroFillLight.position.set(2, 2.2, -2);
scene.add(heroFillLight);
function updateHeroLight() {
  heroKeyLight.position.set(hero.pos.x - 2.2, 3.1, hero.pos.z + 2.6);
  heroFillLight.position.set(hero.pos.x + 2.4, 2.1, hero.pos.z - 1.8);
}

let meta = loadMeta();
let state = 'loading'; // loading | menu | playing | room | path | roomend | buff | paused | dead | victory | end
let time = 0;
let runTime = 0;
let kills = 0;
let floorIndex = 0;
let floorCount = 12;
let room = null;
let roomActive = false;
let roomEndT = 0;
let spawnQueue = [];
let enemies = [];
let projectiles = [];
let buffs = [];
let shards = 0;
let potions = 1;
let pickups = [];
let shardDrops = [];
const PILL_MAX = 4;
const PILL_HEAL = 0.3;
const BOSS_INTRO_DUR = 3.0;
let bossIntroT = 0;
let trial = null;
let hold = null;
let holdProp = null;
let roomWaves = 0;
let roomWaveT = 0;
let floorRule = null;
let doorOptions = [];
let pathPick = null;
let roomPick = null;
let hitstop = 0;
let slowmo = 0;
let deathT = 0;
let victoryT = 0;
let menuT = 0;
let camYaw = 0;
let camPitch = 0.26;
let camDist = 6.9;
let camTarget = new THREE.Vector3();
let resetArmed = 0;
let lockTipT = 0;
let combo = 0;
let comboT = 0;
let camKick = 0;
let fovPunch = 0;
let lastExecSerial = -1;
let execCamT = 0;
let execCamA = 0;
const execFocus = new THREE.Vector3();
let lowHpBeat = 0;
let musicK = 0;

/* 神识：短时间照见雾中敌人 */
const SENSE_CD = 7;
const SENSE_TIME = 3.8;
let senseCd = 0;
let senseActive = 0;
let wasSensing = false;
let wasInFog = false;
let fogTipCd = 0;

let diff = difficultyOf(meta.diff);

function diffRec(id = meta.diff) {
  return diffRecord(meta, id);
}

function currentLayer() {
  return diffRec().layer;
}

const BUFF_POOL = [
  { id: 'blade', name: '裂帛', glyph: '刃', desc: '剑伤 +20%', rarity: 'common', apply: () => (hero.mods.damage += 0.2) },
  { id: 'bone', name: '铁骨', glyph: '骨', desc: '气血上限 +32，并回复 32', rarity: 'common', apply: () => { hero.mods.maxHp += 32; hero.maxHp += 32; hero.hp += 32; } },
  { id: 'wind', name: '疾风', glyph: '风', desc: '移速 +12%，闪身耗气 -20%', rarity: 'common', apply: () => { hero.mods.moveSpeed *= 1.12; hero.mods.dodgeCost *= 0.8; } },
  { id: 'blood', name: '嗜血', glyph: '血', desc: '剑伤吸血 8%', rarity: 'rare', apply: () => (hero.mods.lifesteal += 0.08) },
  { id: 'spring', name: '回春', glyph: '生', desc: '每秒回复 1.8 气血', rarity: 'rare', apply: () => (hero.mods.regen += 1.8) },
  { id: 'heart', name: '剑心', glyph: '心', desc: '剑意获取 +30%', rarity: 'common', apply: () => (hero.mods.energyGain += 0.3) },
  { id: 'break', name: '破军', glyph: '破', desc: '重击伤害 +40%', rarity: 'rare', apply: () => (hero.mods.heavy += 0.4) },
  { id: 'insight', name: '洞玄', glyph: '玄', desc: '暴击率 +12%', rarity: 'rare', apply: () => (hero.mods.crit += 0.12) },
  { id: 'guard', name: '守心', glyph: '守', desc: '受到伤害 -15%', rarity: 'rare', apply: () => (hero.mods.damageTaken *= 0.85) },
  { id: 'edge', name: '锋芒', glyph: '锋', desc: '暴击伤害 +40%', rarity: 'epic', apply: () => (hero.mods.critMult += 0.4) },
  { id: 'flow', name: '流云', glyph: '云', desc: '术法冷却 -15%', rarity: 'rare', apply: () => (hero.mods.cd *= 0.85) },
  { id: 'breath', name: '长息', glyph: '息', desc: '气力上限 +25，立即回满', rarity: 'common', apply: () => { hero.maxStamina += 25; hero.stamina = hero.maxStamina; } },
  { id: 'fury', name: '怒意', glyph: '怒', desc: '剑意获取 +20%，初始剑意 +30', rarity: 'rare', apply: () => { hero.mods.energyGain += 0.2; hero.energy = Math.min(100, hero.energy + 30); } },
  { id: 'void', name: '无相', glyph: '无', desc: '所有伤害 +12%', rarity: 'epic', apply: () => (hero.mods.damage += 0.12) },
];

/* 禁印：只在秘宝匣里出现。强，但要拿别的东西换。 */
const CURSED_RELICS = [
  {
    id: 'cinder', name: '焚心', glyph: '焚', rarity: 'epic', cursed: true,
    desc: '剑伤 +38%，每秒流失 0.8 气血',
    apply: () => { hero.mods.damage += 0.38; hero.mods.regen -= 0.8; },
  },
  {
    id: 'pact', name: '血契', glyph: '契', rarity: 'epic', cursed: true,
    desc: '暴击率 +18%，受到伤害 +12%',
    apply: () => { hero.mods.crit += 0.18; hero.mods.damageTaken *= 1.12; },
  },
  {
    id: 'offering', name: '舍身', glyph: '舍', rarity: 'epic', cursed: true,
    desc: '重击伤害 +75%，气血上限 -20%',
    apply: () => {
      const cut = Math.round(hero.maxHp * 0.2);
      hero.maxHp -= cut;
      hero.mods.maxHp -= cut;
      hero.hp = Math.min(hero.hp, hero.maxHp);
    },
  },
];

/* 渊律：每层临时改变打法，离开本层即失效。不是单纯加数值，而是逼你换节奏。 */
const FLOOR_RULES = [
  {
    id: 'blade', name: '剑潮', desc: '剑伤 +25%，受到伤害 +10%',
    apply: () => {
      hero.mods.damage += 0.25;
      hero.mods.damageTaken *= 1.1;
      return () => { hero.mods.damage -= 0.25; hero.mods.damageTaken /= 1.1; };
    },
  },
  {
    id: 'still', name: '守拙', desc: '受到伤害 -18%，移速 -6%',
    apply: () => {
      hero.mods.damageTaken *= 0.82;
      hero.mods.moveSpeed *= 0.94;
      return () => { hero.mods.damageTaken /= 0.82; hero.mods.moveSpeed /= 0.94; };
    },
  },
  {
    id: 'swift', name: '疾影', desc: '移速 +12%，闪身耗气 -15%',
    apply: () => {
      hero.mods.moveSpeed *= 1.12;
      hero.mods.dodgeCost *= 0.85;
      return () => { hero.mods.moveSpeed /= 1.12; hero.mods.dodgeCost /= 0.85; };
    },
  },
  {
    id: 'blood', name: '燃血', desc: '剑伤吸血 6%，受到伤害 +10%',
    apply: () => {
      hero.mods.lifesteal += 0.06;
      hero.mods.damageTaken *= 1.1;
      return () => { hero.mods.lifesteal -= 0.06; hero.mods.damageTaken /= 1.1; };
    },
  },
  {
    id: 'break', name: '破势', desc: '重击伤害 +35%，暴击 +8%',
    apply: () => {
      hero.mods.heavy += 0.35;
      hero.mods.crit += 0.08;
      return () => { hero.mods.heavy -= 0.35; hero.mods.crit -= 0.08; };
    },
  },
  {
    id: 'quiet', name: '静水', desc: '每秒回血 +2.2，剑伤 -8%',
    apply: () => {
      hero.mods.regen += 2.2;
      hero.mods.damage -= 0.08;
      return () => { hero.mods.regen -= 2.2; hero.mods.damage += 0.08; };
    },
  },
  {
    id: 'lone', name: '孤锋', desc: '剑意获取 +35%，受到伤害 +8%',
    apply: () => {
      hero.mods.energyGain += 0.35;
      hero.mods.damageTaken *= 1.08;
      return () => { hero.mods.energyGain -= 0.35; hero.mods.damageTaken /= 1.08; };
    },
  },
  {
    id: 'fog', name: '雾重', desc: '心渊起雾，按 F 以神识照见',
    fog: true,
  },
];
let lastRuleId = null;

function clearFloorRule() {
  if (!floorRule) return;
  if (floorRule.undo) floorRule.undo();
  floorRule = null;
}

function rollFloorRule(type) {
  clearFloorRule();
  if (type !== 'combat' && type !== 'elite' && type !== 'trial' && type !== 'hold') return null;
  const pool = FLOOR_RULES.filter((r) => r.id !== lastRuleId);
  const r = pool[Math.floor(Math.random() * pool.length)] || FLOOR_RULES[0];
  const undo = r.apply ? r.apply() : null;
  lastRuleId = r.id;
  floorRule = { ...r, undo };
  return floorRule;
}

/* ------------------------------ 塔中奇遇 ------------------------------ */
function randBuff() {
  const pool = BUFF_POOL.slice();
  return pool[Math.floor(Math.random() * pool.length)];
}

function payHp(pct) {
  const loss = Math.max(1, Math.round(hero.maxHp * pct));
  hero.hp = Math.max(1, hero.hp - loss);
  ui.hurtFlash();
  world.addShake(0.18);
  hero.fx.damageNumber(new THREE.Vector3(hero.pos.x, 1.5, hero.pos.z), loss, 'player');
  return loss;
}

function addShards(n) {
  shards = Math.max(0, shards + n);
  ui.setShards(shards);
}

const EVENTS = [
  {
    id: 'stele',
    title: '剑冢残碑',
    desc: '半截石碑插在土里，碑上剑痕还没凉透。',
    options: [
      {
        glyph: '剑', name: '以血开锋', desc: '失去 18% 气血，随机得一枚心印。',
        run: () => {
          payHp(0.18);
          const b = randBuff();
          grantBuff(b);
          return `血染残碑 · 得「${b.name}」`;
        },
      },
      {
        glyph: '拓', name: '拓下碑文', desc: '换 10 灵砂，稳稳当当。',
        run: () => { addShards(10); return '碑文化作 10 灵砂'; },
      },
      {
        glyph: '退', name: '合十离去', desc: '回复 10% 气血。',
        run: () => { hero.healPct(0.1); return '心静，气血稍复'; },
      },
    ],
  },
  {
    id: 'bloodpool',
    title: '血池',
    desc: '池水像在呼吸。凑近能听见很多人的心跳。',
    options: [
      {
        glyph: '饮', name: '饮一口', desc: '失去 22% 气血，剑伤 +15%。',
        run: () => { payHp(0.22); hero.mods.damage += 0.15; return '心头火起 · 剑伤 +15%'; },
      },
      {
        glyph: '净', name: '净手', desc: '回复 32% 气血。',
        run: () => { hero.healPct(0.32); return '血池洗净，气血回复'; },
      },
    ],
  },
  {
    id: 'gamble',
    title: '心魔赌局',
    desc: '一张无脸的脸冲你摊开手：押多少？',
    options: [
      {
        glyph: '押', name: '押 10 灵砂', desc: '五成翻成 28，五成打水漂。',
        need: () => shards >= 10,
        note: () => (shards >= 10 ? '手气自知' : '灵砂不足'),
        run: () => {
          if (shards < 10) return '你掏不出这 10 灵砂';
          shards -= 10;
          ui.setShards(shards);
          if (Math.random() < 0.5) { addShards(28); return '心魔认了 · 灵砂 +28'; }
          return '心魔笑了 · 10 灵砂没了';
        },
      },
      {
        glyph: '拒', name: '不赌', desc: '拿 6 灵砂的辛苦钱走人。',
        run: () => { addShards(6); return '不赌为赢 · 灵砂 +6'; },
      },
    ],
  },
  {
    id: 'lantern',
    title: '雾中孤灯',
    desc: '一盏灯悬在雾里，灯芯是青的。',
    options: [
      {
        glyph: '灯', name: '借火', desc: '失去 10% 气血，随机得一枚心印。',
        run: () => { payHp(0.1); const b = randBuff(); grantBuff(b); return `灯火烧心 · 得「${b.name}」`; },
      },
      {
        glyph: '挑', name: '挑亮灯芯', desc: '暴击率 +5%，灵砂 +8。',
        run: () => { hero.mods.crit += 0.05; addShards(8); return '灯芯大亮 · 暴击 +5% · 灵砂 +8'; },
      },
    ],
  },
  {
    id: 'corpse',
    title: '无名尸骸',
    desc: '衣袍烂尽，手还攥着什么东西。',
    options: [
      {
        glyph: '搜', name: '搜身', desc: '多半得 14 灵砂，也可能被机关咬一口。',
        run: () => {
          if (Math.random() < 0.7) { addShards(14); return '摸到一袋灵砂 · +14'; }
          payHp(0.12);
          addShards(4);
          return '袖里藏针 · 气血受损 · 灵砂 +4';
        },
      },
      {
        glyph: '葬', name: '就地掩埋', desc: '气血上限 +10，回复 10%。',
        run: () => {
          hero.maxHp += 10;
          hero.mods.maxHp += 10;
          hero.healPct(0.1);
          return '入土为安 · 气血上限 +10';
        },
      },
    ],
  },
  {
    id: 'spring',
    title: '剑意泉',
    desc: '泉水清得不像心渊里的东西。',
    options: [
      {
        glyph: '饮', name: '饮泉', desc: '剑意 +55，剑意获取 +12%。',
        run: () => {
          hero.energy = Math.min(100, hero.energy + 55);
          hero.mods.energyGain += 0.12;
          return '泉入咽喉 · 剑意充盈';
        },
      },
      {
        glyph: '洗', name: '洗剑', desc: '暴击率 +5%。',
        run: () => { hero.mods.crit += 0.05; return '剑身映月 · 暴击 +5%'; },
      },
    ],
  },
];

const SHOP_POOL = [
  { id: 'potion', name: '小还丹', glyph: '丹', desc: '收入行囊，按 H 服下回复 30% 气血', cost: 6, apply: () => addPotion(1) },
  {
    id: 'temper', name: '淬体散', glyph: '体', desc: '气血上限 +24，并回复等量', cost: 12,
    apply: () => { hero.maxHp += 24; hero.mods.maxHp += 24; hero.hp += 24; },
  },
  { id: 'oil', name: '剑油', glyph: '油', desc: '剑伤 +10%', cost: 12, apply: () => (hero.mods.damage += 0.1) },
  {
    id: 'charm', name: '聚灵符', glyph: '符', desc: '气力上限 +25，立即回满', cost: 10,
    apply: () => { hero.maxStamina += 25; hero.stamina = hero.maxStamina; },
  },
  {
    id: 'whet', name: '磨剑石', glyph: '砺', desc: '暴击率 +5%，暴击伤害 +15%', cost: 14,
    apply: () => { hero.mods.crit += 0.05; hero.mods.critMult += 0.15; },
  },
  { id: 'scroll', name: '心印残卷', glyph: '印', desc: '随机获得一枚心印', cost: 20, apply: () => grantBuff(randBuff()) },
];

/* ------------------------------ 英雄回调 ------------------------------ */
hero.setEnemies(enemies);
hero.onHit = (info) => resolveHeroHit(info);
hero.onWave = (origin, facing) => spawnWave(origin, facing);
hero.onRain = () => rainSwords();
hero.onCast = (kind) => {
  if (kind !== 'ult') return;
  slowmo = 0.62;
  camKick = Math.max(camKick, 2.2);
  world.addShake(0.72);
  ui.center('心剑 · 斩我', '', 1500);
  fx.screenFlash('#dcefff', 0.2, 0.42);

  const at = new THREE.Vector3(hero.pos.x, 0, hero.pos.z);
  const dmg = Math.round(200 * hero.mods.damage);

  // 起手：脚下法阵、光柱和一圈向内收的剑意
  fx.aura(at, { color: 0x9fd8ff, size: 3.4, dur: 0.62 });
  fx.ring(new THREE.Vector3(at.x, 0.06, at.z), 0x9fd8ff, 2.0, 0.42);
  fx.ring(new THREE.Vector3(at.x, 0.08, at.z), 0xffffff, 5.2, 0.55);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    fx.spark(
      new THREE.Vector3(at.x + Math.cos(a) * 3.6, 0.2, at.z + Math.sin(a) * 3.6),
      0xbfe9ff, 3, 4.2, 0.14,
      { dir: new THREE.Vector3(-Math.cos(a), 0, -Math.sin(a)), up: 0.7, grav: -1.2, life: 0.5 }
    );
  }

  // 一柄巨大的心剑从天而降，落地的瞬间才是真正的结算
  fx.fallingSword(at, {
    delay: 0.02,
    dur: 0.34,
    size: 7.2,
    startY: 24,
    color: 0xbfe9ff,
    onLand: () => {
      world.addShake(1.15);
      camKick = Math.max(camKick, 2.1);
      hitstop = Math.max(hitstop, 0.16);
      slowmo = Math.max(slowmo, 0.3);
      fx.screenFlash('#ffffff', 0.18, 0.8);
      fx.shockwave(at, { color: 0xbfe9ff, size: 13.5, dur: 0.7 });
      fx.shockwave(at, { color: 0xffd28a, size: 7.5, dur: 0.52, y: 0.09 });
      fx.crack(at, { radius: 9, color: 0xffa25a, dur: 2.4 });
      // 环形的八道刀光：把“斩我”的范围说清楚
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const p = new THREE.Vector3(at.x + Math.cos(a) * 3.6, 1.35, at.z + Math.sin(a) * 3.6);
        fx.slash(p, a, {
          color: i % 2 ? 0xbfe9ff : 0xffd28a,
          core: 0xffffff,
          size: 4.4,
          dur: 0.3,
          tilt: 0.1,
        });
      }
      fx.spark(new THREE.Vector3(at.x, 0.5, at.z), 0xd8f2ff, 54, 14, 0.34);
      damageEnemiesInRadius(hero.pos, 7.5, dmg);
      fx.after(0.16, () => {
        fx.shockwave(at, { color: 0xffd28a, size: 9.5, dur: 0.72 });
        fx.ring(new THREE.Vector3(at.x, 0.07, at.z), 0xffffff, 3.4, 0.5);
      });
    },
  });
};
hero.onDodge = () => {
  camKick = Math.max(camKick, 0.55);
};
hero.onSprint = () => {
  fovPunch = Math.max(fovPunch, 1.1);
};
hero.onPerfectDodge = () => {
  camKick = Math.max(camKick, 0.35);
};
hero.onParry = (from) => {
  hitstop = Math.max(hitstop, 0.13);
  slowmo = Math.max(slowmo, 0.34);
  camKick = Math.max(camKick, 1.15);
  fovPunch = Math.max(fovPunch, 1.3);
  world.addShake(0.38);
  fx.screenFlash('#fff2cc', 0.13, 0.3);
  const parryAt = new THREE.Vector3(hero.pos.x, 0, hero.pos.z);
  fx.aura(parryAt, { color: 0xffd27a, core: 0xfffaf0, size: 2.6, dur: 0.5, rise: true });
  fx.ring(new THREE.Vector3(hero.pos.x, 0.08, hero.pos.z), 0xffe0a0, 3.4, 0.42);
  fx.spark(new THREE.Vector3(hero.pos.x, 1.2, hero.pos.z), 0xfff0c8, 22, 6.5, 0.22, { life: 0.45, up: 0.6, grav: 3.2 });
  fx.shockwave(new THREE.Vector3(hero.pos.x, 0.06, hero.pos.z), {
    color: 0xffd27a, size: 5.4, dur: 0.44,
  });
  ui.center('弹 · 反', '兵刃相接 · 破绽已开', 900);
  // 正面扇形里的敌人都被打断：杂兵长硬直，Boss 只丢当前起手
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = e.pos.x - hero.pos.x;
    const dz = e.pos.z - hero.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 3.6 + e.radius) continue;
    const rel = Math.abs(Math.atan2(dx, dz) - hero.facing);
    const ang = Math.min(rel, Math.PI * 2 - rel);
    if (ang > 1.15) continue;
    if (e.parried) e.parried(from || hero.pos);
  }
};
hero.onGuardBlock = (dmg) => {
  camKick = Math.max(camKick, 0.32);
  world.addShake(0.14);
  hitstop = Math.max(hitstop, 0.03);
};
hero.onGuardBreak = () => {
  camKick = Math.max(camKick, 0.62);
  world.addShake(0.4);
  ui.center('架势崩了', '气力见底 · 先退半步', 760);
};
hero.onDeath = () => {
  if (state !== 'playing') return;
  state = 'dead';
  endSense();
  deathT = 1.5;
  combo = 0;
  comboT = 0;
  ui.setCombo(0);
  ui.setLowHp(false);
  world.addShake(0.8);
  ui.center('道 陨', '心渊记住了你的名字', 1600);
  audio.defeat();
};

/* ------------------------------ 战斗结算 ------------------------------ */
function resolveHeroHit(info) {
  const half = info.arc / 2;
  let hits = 0;
  let kills = 0;
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = e.pos.x - hero.pos.x;
    const dz = e.pos.z - hero.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist > info.range + e.radius) continue;
    let ang = Math.atan2(dx, dz) - info.facing;
    while (ang > Math.PI) ang -= Math.PI * 2;
    while (ang < -Math.PI) ang += Math.PI * 2;
    if (Math.abs(ang) > half && dist > 1.2) continue;
    // 连斩越长，刀势越重；被打断就归零
    const chainMul = 1 + Math.min(0.3, combo * 0.008);
    let dmg = Math.round(info.damage * chainMul);
    // 破势处决：伤害放大在 Enemy.takeDamage 里统一处理，这里只负责第一次命中的演出
    if (e.isBoss && e.state === 'broken') {
      if (e.breakSerial !== lastExecSerial) {
        lastExecSerial = e.breakSerial;
        hitstop = Math.max(hitstop, 0.24);
        slowmo = Math.max(slowmo, 0.72);
        camKick = Math.max(camKick, 2.3);
        fovPunch = Math.max(fovPunch, 3.2);
        world.addShake(0.72);
        // 处决运镜：绕到侧后方，把主角与跪地的心魔一起框进来
        execCamT = 0.95;
        execCamA = hero.facing + 1.25;
        // 取主角与心魔的中点，两个人都在画里，别让 Boss 糊满屏
        execFocus.set((hero.pos.x + e.pos.x) * 0.5, 1.55, (hero.pos.z + e.pos.z) * 0.5);

        // 演出分四层：天光、金焰、放射刀光、地面裂纹
        const at = new THREE.Vector3(e.pos.x, 0, e.pos.z);
        fx.screenFlash('#ffe6b0', 0.2, 0.5);
        fx.beam(new THREE.Vector3(e.pos.x, 0, e.pos.z), 0xffd68a, 16, 0.55);
        fx.aura(at, { color: 0xffb84a, core: 0xfff2cc, size: 4.6, dur: 0.9, rise: true });
        fx.crack(new THREE.Vector3(e.pos.x, 0.05, e.pos.z), { radius: 4.8, color: 0xffb060, dur: 1.2, opacity: 0.72 });
        fx.shockwave(new THREE.Vector3(e.pos.x, 2.0, e.pos.z), {
          color: 0xffd27a, size: 10.5, dur: 0.62, sparks: true,
        });
        fx.shockwave(new THREE.Vector3(e.pos.x, 0.06, e.pos.z), { color: 0xffd27a, size: 8.5, dur: 0.6 });
        fx.spark(new THREE.Vector3(e.pos.x, 2.1, e.pos.z), 0xffe0a8, 46, 12, 0.3, { life: 0.7, up: 2.2, grav: 4.2 });
        for (let i = 0; i < 7; i++) {
          fx.after(0.028 * i, () => {
            fx.slash(
              new THREE.Vector3(e.pos.x, 1.3 + (i % 3) * 0.6, e.pos.z),
              hero.facing + (i - 3) * 0.46,
              {
                color: 0xffcf86,
                core: 0xfffaf0,
                size: 5.2 + (i % 3) * 0.9,
                dur: 0.26,
                tilt: i % 2 ? 0.24 : -0.22,
              }
            );
          });
        }
        fx.cut(new THREE.Vector3(e.pos.x, 2.4, e.pos.z), 0xfff6e0, 5.6, hero.facing, 0.3);
        ui.center('处 · 决', '破势 · 一剑穿心', 1250, 'exec');
        hero.gainEnergy(22);
      }
    }
    e.takeDamage(dmg, {
      knockback: info.knockback,
      from: info.origin,
      crit: info.crit,
      heavy: info.heavy,
      dir: { x: Math.sin(info.facing), z: Math.cos(info.facing) },
    });
    if (e.broke) {
      e.broke = false;
      ui.toast('破招 · ' + (e.cfg?.name || ''));
      hero.gainEnergy(10);
    }
    if (!e.alive) kills++;
    hits++;
  }

  // 剑气可以斩落飞来的弹幕：远程怪不再只能躲
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    if (p.friendly || p.wave) continue;
    const dx = p.pos.x - hero.pos.x;
    const dz = p.pos.z - hero.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist > info.range + 1.4) continue;
    let ang = Math.atan2(dx, dz) - info.facing;
    while (ang > Math.PI) ang -= Math.PI * 2;
    while (ang < -Math.PI) ang += Math.PI * 2;
    if (Math.abs(ang) > half + 0.28) continue;
    fx.spark(p.pos.clone(), p.color || 0x9fe8ff, 10, 4, 0.18);
    removeProjectile(i);
    hero.gainEnergy(4);
    hits++;
  }
  if (hits > 0) {
    hitstop = Math.max(hitstop, info.heavy ? 0.135 : 0.078);
    world.addShake(info.heavy ? 0.46 : 0.2);
    camKick = Math.max(camKick, info.heavy ? 1.1 : 0.24);
    if (kills > 0) {
      // 斩杀给一记更长的顿帧和极短慢镜，让最后一刀有重量
      hitstop = Math.max(hitstop, 0.1 + Math.min(0.05, kills * 0.02));
      world.addShake(0.34);
      camKick = Math.max(camKick, 0.55);
      slowmo = Math.max(slowmo, 0.045);
    }
    combo += hits;
    comboT = 1.45;
    ui.setCombo(combo);
    ui.hitMark(info.crit);
    hero.gainEnergy(6 + hits * 2);
    if (hero.mods.lifesteal > 0) hero.heal(info.damage * hero.mods.lifesteal * hits * 0.5);
  }
}

function damageEnemiesInRadius(pos, radius, damage) {
  let hits = 0;
  for (const e of enemies) {
    if (!e.alive) continue;
    if (Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z) <= radius + e.radius) {
      e.takeDamage(damage, { from: pos, crit: Math.random() < hero.mods.crit });
      hits++;
    }
  }
  if (hits > 0) {
    combo += hits;
    comboT = 1.45;
    ui.setCombo(combo);
    hero.gainEnergy(4 + hits * 2);
    if (hero.mods.lifesteal > 0) hero.heal(damage * hero.mods.lifesteal * hits * 0.3);
  }
  return hits;
}

/* ------------------------------ 神识 ------------------------------ */
function endSense() {
  if (senseActive <= 0 && !wasSensing) return;
  senseActive = 0;
  wasSensing = false;
  ui.setSense(false);
  ui.setSenseCooldown(senseCd, SENSE_CD, false);
  for (const e of enemies) e.setRevealed(false);
}

function castSense() {
  if (state !== 'playing' || hero.dead) return false;
  if (senseCd > 0) {
    ui.toast('神识未复');
    return false;
  }
  senseCd = SENSE_CD;
  senseActive = SENSE_TIME;
  wasSensing = true;
  for (const e of enemies) if (e.alive) e.setRevealed(true);
  const at = new THREE.Vector3(hero.pos.x, 0.07, hero.pos.z);
  fx.ring(at, 0x9fe8ff, 20, 1.0);
  fx.ring(at, 0xffffff, 4.5, 0.45);
  fx.spark(new THREE.Vector3(hero.pos.x, 1.4, hero.pos.z), 0xbfeaff, 26, 8, 0.36);
  world.addShake(0.16);
  audio.cast(2);
  ui.setSense(true);
  ui.setSenseCooldown(senseCd, SENSE_CD, true);
  ui.center('神 识', '万籁俱寂 · 心火自照', 1200);
  return true;
}

function damagePlayer(amount, from) {
  if (state !== 'playing') return 0;
  const dodging = hero.act && hero.act.type === 'dodge' && hero.act.t < 0.34;
  const dealt = hero.takeDamage(amount, from);
  // 完美闪身：攻击穿过无敌帧，给一点慢镜、剑意和一次明确的反馈
  if (dealt === 0 && dodging && !hero.act.pdRewarded) {
    hero.act.pdRewarded = true;
    slowmo = Math.max(slowmo, 0.18);
    hero.gainEnergy(18);
    world.addShake(0.12);
    fx.ring(new THREE.Vector3(hero.pos.x, 0.07, hero.pos.z), 0x9fe8ff, 2.6, 0.5);
    ui.center('闪 · 破绽', '完美闪身 · 剑意 +18', 900);
    if (hero.onPerfectDodge) hero.onPerfectDodge();
  }
  if (dealt > 0) {
    ui.hurtFlash();
    world.addShake(0.2 + Math.min(0.4, dealt / 40));
    hitstop = Math.max(hitstop, 0.04);
    camKick = Math.max(camKick, 0.4);
    if (from) {
      const ang = Math.atan2(from.x - hero.pos.x, from.z - hero.pos.z);
      ui.hitFrom(ang - (camYaw + Math.PI));
    }
    combo = 0;
    comboT = 0;
    ui.setCombo(0);
  }
  return dealt;
}

function damageInRadius(pos, radius, damage) {
  const dx = hero.pos.x - pos.x;
  const dz = hero.pos.z - pos.z;
  if (Math.hypot(dx, dz) <= radius + 0.45) damagePlayer(damage, pos);
}

/* 攻击令牌：近战同时只有一个起手，其余在外圈游走；远程最多一个读条 */
function canAttack(e) {
  if (!e || e.isBoss) return true;
  for (const o of enemies) {
    if (o === e || !o.alive || o.isBoss) continue;
    if (o.type === 'lantern' || o.type === 'spider') continue;
    const s = o.state || '';
    if (s === 'windup' || s === 'strike' || s === 'dash') return false;
  }
  return true;
}

function canCast(e) {
  if (!e || e.isBoss) return true;
  for (const o of enemies) {
    if (o === e || !o.alive || o.isBoss) continue;
    if (o.type !== 'lantern' && o.type !== 'spider') continue;
    if (o.state === 'windup') return false;
  }
  return true;
}

/* ------------------------------ 投射物 ------------------------------ */
function spawnProjectile(o) {
  const radius = o.radius || 0.25;
  const color = o.color || 0xff4a36;
  const fwd = o.dir.clone().normalize();
  const group = new THREE.Group();

  // 锋梭：拉长的八面体做实体，白色细脊做锋线，尾巴一小段拖影
  const shard = new THREE.Mesh(
    new THREE.OctahedronGeometry(Math.max(0.14, radius * 0.3), 0),
    new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.35 })
  );
  shard.scale.set(0.72, 0.72, 3.0);
  group.add(shard);

  // 尖端一点亮，尾部一段拖影；中间保持实体，不做白光
  const tip = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: fx.glowTex,
      color,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  tip.scale.setScalar(radius * 0.4);
  tip.position.z = radius * 1.1;
  group.add(tip);

  // 只留一圈极淡的冷光
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: fx.glowTex,
      color,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.scale.setScalar(radius * 1.9);
  group.add(halo);

  group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fwd);
  group.position.copy(o.pos);
  scene.add(group);
  projectiles.push({
    group,
    shard,
    pos: group.position,
    dir: fwd,
    speed: o.speed || 14,
    damage: o.damage || 10,
    radius,
    life: o.life || 4,
    friendly: !!o.friendly,
    boss: !!o.boss,
    color,
    wave: !!o.wave,
    hit: new Set(),
  });
}

function spawnWave(origin, facing) {
  const dir = new THREE.Vector3(Math.sin(facing), 0, Math.cos(facing));
  const pos = origin.clone();
  pos.y = 1.15;
  pos.addScaledVector(dir, 1.1);
  const group = fx.qiWave(pos, dir, { color: 0xa8e6ff, core: 0xffffff, size: 2.75, dur: 1.35 });
  // 出剑口：一道弧光和地面碎光，让“剑气离体”这一下有起点
  const chest = origin.clone();
  chest.y = 1.2;
  fx.slash(chest, facing, { color: 0xbfe9ff, core: 0xffffff, size: 3.4, dur: 0.24, tilt: 0.06 });
  fx.spark(chest, 0xd8f2ff, 12, 7, 0.16, { dir, up: 0.25 });
  fx.ring(new THREE.Vector3(origin.x, 0.06, origin.z), 0x9fd8ff, 1.6, 0.4);
  projectiles.push({
    group,
    pos: group.position,
    dir,
    speed: 25,
    damage: 64 * hero.mods.damage,
    radius: 2.0,
    life: 1.35,
    friendly: true,
    wave: true,
    hit: new Set(),
    color: 0xa8e6ff,
  });
  audio.cast(1);
}

function rainSwords() {
  const origin = new THREE.Vector3(hero.pos.x, 0, hero.pos.z);
  // 起手：脚下法阵 + 上升的剑意，让“万剑归宗”有一个明确的蓄势
  fx.aura(origin, { color: 0x9fd8ff, size: 2.8, dur: 0.78 });
  fx.ring(new THREE.Vector3(origin.x, 0.06, origin.z), 0x9fd8ff, 2.2, 0.45);
  fx.ring(new THREE.Vector3(origin.x, 0.08, origin.z), 0xffffff, 9.5, 0.7);
  fx.screenFlash('#dcefff', 0.22, 0.28);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    fx.spark(
      new THREE.Vector3(origin.x + Math.cos(a) * 1.2, 0.15, origin.z + Math.sin(a) * 1.2),
      0xbfe9ff, 2, 3.2, 0.12,
      { up: 1.1, grav: -1.8, life: 0.5 }
    );
  }

  // 优先照顾离得最近的 3 个目标，避免剑雨全撒在远处杂兵身上
  const targets = enemies
    .filter((e) => e.alive)
    .sort(
      (a, b) =>
        Math.hypot(a.pos.x - hero.pos.x, a.pos.z - hero.pos.z) -
        Math.hypot(b.pos.x - hero.pos.x, b.pos.z - hero.pos.z)
    )
    .slice(0, 3);
  const n = 11;
  for (let i = 0; i < n; i++) {
    let p;
    if (targets.length) {
      const t = targets[i % targets.length];
      p = new THREE.Vector3(t.pos.x + (Math.random() - 0.5) * 3.0, 0, t.pos.z + (Math.random() - 0.5) * 3.0);
    } else {
      const a = Math.random() * Math.PI * 2;
      const r = 2 + Math.random() * 5;
      p = new THREE.Vector3(hero.pos.x + Math.cos(a) * r, 0, hero.pos.z + Math.sin(a) * r);
    }
    const at = new THREE.Vector3(p.x, 0, p.z);
    // 剑体本身走 fx 的计时，暂停会冻结，重开也不会残留旧剑
    fx.fallingSword(at, {
      delay: 0.08 + i * 0.05,
      dur: 0.24,
      color: 0xbfe9ff,
      size: i >= n - 3 ? 1.55 : 1.25,
      startY: 8.6 + Math.random() * 1.8,
      onLand: () => {
        const heavySword = i >= n - 3;
        fx.beam(new THREE.Vector3(p.x, 0, p.z), 0xa8d8ff, heavySword ? 5.2 : 3.6, 0.24);
        fx.ring(new THREE.Vector3(p.x, 0.06, p.z), 0x9fd8ff, heavySword ? 3.4 : 2.6, 0.38);
        fx.shockwave(new THREE.Vector3(p.x, 0, p.z), {
          color: heavySword ? 0xffd28a : 0x9fd8ff,
          size: heavySword ? 4.2 : 2.4,
          dur: heavySword ? 0.5 : 0.35,
          sparks: heavySword,
        });
        fx.spark(new THREE.Vector3(p.x, 0.5, p.z), 0xbfe9ff, heavySword ? 14 : 8, heavySword ? 7 : 5, 0.17);
        fx.shardBurst(new THREE.Vector3(p.x, 0.5, p.z), 0xbfe9ff, heavySword ? 10 : 6, heavySword ? 6 : 4);
        if (heavySword) fx.crack(new THREE.Vector3(p.x, 0, p.z), { radius: 2.6, color: 0xffa25a, dur: 1.2, opacity: 0.6 });
        audio.slash();
        // 后三柄剑更重：压硬直、给击退，收尾能把人钉在地上
        for (const e of enemies) {
          if (!e.alive) continue;
          if (Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 1.8 + e.radius) {
            e.takeDamage(Math.round((heavySword ? 34 : 26) * hero.mods.damage), {
              from: hero.pos,
              crit: Math.random() < hero.mods.crit,
              heavy: heavySword,
              knockback: heavySword ? 3.4 : 0,
            });
          }
        }
        if (heavySword) {
          world.addShake(0.14);
          hitstop = Math.max(hitstop, 0.035);
          camKick = Math.max(camKick, 0.35);
        }
      },
    });
  }
}

/* ------------------------------ 丹药 / 掉落 ------------------------------ */
let healTex = null;
function getHealTex() {
  if (healTex) return healTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  r.addColorStop(0, 'rgba(255,236,214,1)');
  r.addColorStop(0.28, 'rgba(255,126,92,.9)');
  r.addColorStop(1, 'rgba(255,60,40,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  healTex = new THREE.CanvasTexture(c);
  return healTex;
}

function addPotion(n = 1, silent = false) {
  const before = potions;
  potions = Math.min(PILL_MAX, potions + n);
  ui.setItems(potions);
  const got = potions - before;
  if (!silent) {
    ui.toast(got > 0 ? `拾得小还丹 ×${got} · 按 H 服下` : '丹药已满');
  }
}

function usePotion() {
  if (state !== 'playing') return;
  if (potions <= 0) {
    ui.toast('丹药已尽 · 击破心影可拾血露');
    return;
  }
  if (hero.hp >= hero.maxHp - 0.5) {
    ui.toast('气血已满 · 留着丹药');
    return;
  }
  potions -= 1;
  ui.setItems(potions);
  hero.healPct(PILL_HEAL);
  audio.cast(1);
  fx.ring(new THREE.Vector3(hero.pos.x, 0.07, hero.pos.z), 0xff9a72, 2.4, 0.55);
  fx.spark(new THREE.Vector3(hero.pos.x, 1.15, hero.pos.z), 0xffc7a2, 14, 4.2, 0.24);
  ui.toast(`服下小还丹 · 气血 +${Math.round(PILL_HEAL * 100)}%`);
}

function spawnHealDrop(pos, count = 1) {
  for (let i = 0; i < count; i++) {
    const g = new THREE.Group();
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getHealTex(),
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.scale.set(1.15, 1.15, 1);
    halo.position.y = 0.58;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.26, 0.38, 24),
      new THREE.MeshBasicMaterial({
        color: 0xff9a72,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    g.add(halo, ring);
    const a = Math.random() * Math.PI * 2;
    const r = count > 1 ? 0.4 + Math.random() * 0.5 : 0;
    g.position.set(pos.x + Math.cos(a) * r, 0, pos.z + Math.sin(a) * r);
    scene.add(g);
    pickups.push({ g, halo, ring, t: Math.random() * 1.2, life: 32 });
  }
}

function removePickup(i) {
  scene.remove(pickups[i].g);
  pickups.splice(i, 1);
}

function updatePickups(dt) {
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    p.t += dt;
    p.life -= dt;
    p.g.rotation.y += dt * 2.2;
    p.halo.position.y = 0.58 + Math.sin(p.t * 3.4) * 0.08;
    p.halo.material.opacity = 0.72 + Math.sin(p.t * 5.2) * 0.16;
    const dx = hero.pos.x - p.g.position.x;
    const dz = hero.pos.z - p.g.position.z;
    const d = Math.hypot(dx, dz) || 0.001;
    // 短暂停留后自动吸向玩家，避免清层时漏捡
    if (p.t > 0.55 && d < 7.5) {
      const pull = 4.5 + p.t * 1.8;
      p.g.position.x += (dx / d) * pull * dt;
      p.g.position.z += (dz / d) * pull * dt;
    }
    if (d < 0.95) {
      addPotion(1);
      audio.ui();
      removePickup(i);
      continue;
    }
    if (p.life <= 0) removePickup(i);
  }
}

function clearPickups() {
  for (const p of pickups) scene.remove(p.g);
  pickups.length = 0;
}

/* ------------------------------ 灵砂掉落 ------------------------------ */
let shardTex = null;
function getShardTex() {
  if (shardTex) return shardTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 1, 64, 64, 62);
  r.addColorStop(0, 'rgba(240,255,255,1)');
  r.addColorStop(0.22, 'rgba(150,238,255,.92)');
  r.addColorStop(0.55, 'rgba(52,150,205,.32)');
  r.addColorStop(1, 'rgba(20,80,140,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  shardTex = new THREE.CanvasTexture(c);
  return shardTex;
}

const shardGeo = new THREE.OctahedronGeometry(0.21, 0);
shardGeo.scale(1, 1.55, 1);
const shardMat = new THREE.MeshStandardMaterial({
  color: 0xbdf2ff,
  emissive: 0x2f9fd4,
  emissiveIntensity: 1.9,
  roughness: 0.14,
  metalness: 0.4,
  flatShading: true,
});

function spawnShardDrops(pos, total, count = 1) {
  let left = Math.max(1, Math.round(total));
  for (let i = 0; i < count; i++) {
    const value = i === count - 1 ? left : Math.max(1, Math.round(total / count));
    left -= value;
    const g = new THREE.Group();
    const gem = new THREE.Mesh(shardGeo, shardMat);
    gem.position.y = 0.16;
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getShardTex(),
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.scale.set(0.72, 0.72, 1);
    halo.position.y = 0.18;
    halo.material.opacity = 0.62;
    const beam = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getShardTex(),
        color: 0x8fe4ff,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    beam.scale.set(0.42, 2.3, 1);
    beam.position.y = 1.05;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.26, 20),
      new THREE.MeshBasicMaterial({
        color: 0x7fe4ff,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    g.add(gem, halo, beam, ring);
    const a = Math.random() * Math.PI * 2;
    const r = count > 1 ? 0.5 + Math.random() * 0.9 : 0;
    g.position.set(pos.x + Math.cos(a) * r, 0.62 + Math.random() * 0.35, pos.z + Math.sin(a) * r);
    const sp = count > 1 ? 1.6 + Math.random() * 1.4 : 0.6;
    scene.add(g);
    shardDrops.push({
      g,
      gem,
      halo,
      beam,
      ring,
      value,
      vx: Math.cos(a + 1.2) * sp,
      vy: 3.4 + Math.random() * 1.6,
      vz: Math.sin(a + 1.2) * sp,
      t: Math.random() * 0.25,
      life: 26,
      taken: false,
    });
  }
}

function removeShardDrop(i) {
  scene.remove(shardDrops[i].g);
  shardDrops.splice(i, 1);
}

function updateShardDrops(dt) {
  for (let i = shardDrops.length - 1; i >= 0; i--) {
    const p = shardDrops[i];
    p.t += dt;
    p.life -= dt;
    const pos = p.g.position;

    // 抛出 → 落地 → 等待吸附
    if (pos.y > 0.17 || p.vy > 0) {
      p.vy -= 17 * dt;
      pos.x += p.vx * dt;
      pos.z += p.vz * dt;
      pos.y += p.vy * dt;
      if (pos.y <= 0.17) {
        pos.y = 0.17;
        if (Math.abs(p.vy) > 1.2) {
          p.vy = -p.vy * 0.34;
          p.vx *= 0.6;
          p.vz *= 0.6;
        } else {
          p.vy = 0;
          p.vx = 0;
          p.vz = 0;
        }
      }
    }

    p.gem.rotation.y += dt * 2.6;
    p.gem.rotation.x += dt * 0.8;
    p.halo.position.y = 0.18 + Math.sin(p.t * 4.2) * 0.05;
    p.halo.material.opacity = 0.5 + Math.sin(p.t * 6.1) * 0.14;
    p.beam.material.opacity = 0.18 + Math.sin(p.t * 4.6) * 0.06;
    p.ring.scale.setScalar(1 + Math.sin(p.t * 3.6) * 0.12);

    const dx = hero.pos.x - pos.x;
    const dz = hero.pos.z - pos.z;
    const dy = 1.0 - pos.y;
    const d = Math.hypot(dx, dz) || 0.001;
    // 停稳后自动飞向主角，战斗结束也不漏
    if (p.t > 0.42 && d < 8.5) {
      const pull = 5.2 + p.t * 2.2;
      pos.x += (dx / d) * pull * dt;
      pos.z += (dz / d) * pull * dt;
      pos.y += dy * Math.min(1, dt * 6);
      if (d < 0.85) {
        addShards(p.value);
        audio.shard();
        ui.pingShards();
        fx.spark(new THREE.Vector3(pos.x, Math.max(0.3, pos.y), pos.z), 0xaeeaff, 6, 2.6, 0.18);
        removeShardDrop(i);
        continue;
      }
    }
    if (p.life <= 0) removeShardDrop(i);
  }
}

function clearShardDrops() {
  for (const p of shardDrops) scene.remove(p.g);
  shardDrops.length = 0;
}

function collectAllShardDrops() {
  if (!shardDrops.length) return 0;
  let n = 0;
  for (const p of shardDrops) {
    n += p.value;
    scene.remove(p.g);
  }
  shardDrops.length = 0;
  if (n > 0) {
    addShards(n);
    audio.shard();
    ui.pingShards();
    ui.toast(`收拢灵砂 · +${n}`);
  }
  return n;
}


function collectAllPickups() {
  if (!pickups.length) return;
  let n = 0;
  for (const p of pickups) {
    if (potions < PILL_MAX) {
      potions += 1;
      n += 1;
    }
    scene.remove(p.g);
  }
  pickups.length = 0;
  ui.setItems(potions);
  if (n > 0) ui.toast(`收拢血露 · 小还丹 ×${n}`);
}

/* ------------------------------ 敌人 ------------------------------ */
function spawnEnemy(type, pos, boss = false, elite = false) {
  const level = floorEnemyLevel(currentLayer(), diff.levelMod, Math.max(1, floorIndex));
  const e = new Enemy({ scene, fx, audio, type, level, pos, boss, elite });
  e.onDeath = onEnemyDeath;
  enemies.push(e);
  return e;
}

function onEnemyDeath(e) {
  kills++;
  if (e.isBoss) spawnShardDrops(e.pos, 30, 8);
  else if (e.elite) spawnShardDrops(e.pos, 8, 3);
  else spawnShardDrops(e.pos, 2, 1);
  hero.gainEnergy(e.isBoss ? 100 : e.elite ? 26 : 16);
  if (hero.mods.lifesteal > 0) hero.heal(e.maxHp * 0.02 * hero.mods.lifesteal * 6);
  // 血露：普通怪小概率掉，精英必掉两颗；这是局内主要回血来源
  if (!e.isBoss) {
    const drop = e.elite ? 2 : Math.random() < 0.18 ? 1 : 0;
    if (drop) spawnHealDrop(e.pos, drop);
  }
  if (!e.isBoss) {
    hitstop = Math.max(hitstop, 0.03);
    slowmo = Math.max(slowmo, 0.07);
  }
  if (e.isBoss) {
    roomActive = false;
    victoryT = 2.3;
    ui.hideBoss();
    world.setBossPhase(false);
    world.setBossMood(false);
    world.addShake(1.2);
    fx.ring(new THREE.Vector3(e.pos.x, 0.06, e.pos.z), 0xffd28a, 12, 1.4);
    ui.center('无相已散', '这一座塔，你走到底了', 2200);
    audio.victory();
  }
}

function clearWorldEntities() {
  for (const e of enemies) e.cleanup();
  enemies.length = 0;
  hero.setEnemies(enemies);
  for (const p of projectiles) disposeProjectile(p);
  projectiles.length = 0;
  spawnQueue.length = 0;
  clearPickups();
  clearShardDrops();
  fx.clearWorld();
  for (const b of buffs) {
    /* 不清理，buffs 是这一局的成长，重开时由 resetRun 清空 */
  }
}

/* ------------------------------ 试炼塔 ------------------------------ */
let roomHistory = [];

function pickBuffs(n) {
  const pool = BUFF_POOL.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

function grantBuff(choice) {
  const found = buffs.find((b) => b.id === choice.id);
  if (found) found.stack += 1;
  else buffs.push({ ...choice, stack: 1 });
  choice.apply();
  renderBuffs();
}

function applyBuff(choice) {
  grantBuff(choice);
  ui.toast('心印 · ' + choice.name);
  audio.cast(2);
}

function renderBuffs() {
  ui.setBuffs(buffs.map((b) => ({ name: b.name, glyph: b.glyph, desc: b.desc, stack: b.stack })));
}

/** 从镜头前方扇区入场，别贴脸刷在背后 */
function placeSpawns(specs) {
  const total = Math.max(1, specs.length);
  const base = camYaw + Math.PI;
  let k = 0;
  for (const s of specs) {
    const a = base + ((k + 0.5) / total - 0.5) * 2.3 + (Math.random() - 0.5) * 0.2;
    const r = 9.5 + Math.random() * 4;
    const pos = new THREE.Vector3(hero.pos.x + Math.sin(a) * r, 0, hero.pos.z + Math.cos(a) * r);
    const rad = Math.hypot(pos.x, pos.z);
    if (rad > ARENA_R - 1.6) pos.multiplyScalar((ARENA_R - 1.6) / rad);
    spawnQueue.push({ type: s.type, pos, t: 0.25 + k * 0.22, elite: !!s.elite });
    k++;
  }
}

/** 战斗层的后援：第一波清得太快时补一波，避免三秒结束一层 */
function spawnReinforcements(n) {
  const pool = floorIndex >= 6 ? ['sword', 'spider', 'lantern'] : ['shade', 'sword', 'spider'];
  const specs = [];
  for (let i = 0; i < n; i++) {
    specs.push({ type: pool[Math.floor(Math.random() * pool.length)], elite: false });
  }
  placeSpawns(specs);
  ui.toast('心影再聚');
  audio.wave();
}

function updateRoomWaves(dt) {
  if (!roomActive || !room || (room.type !== 'combat' && room.type !== 'elite')) return;
  if (roomWaves <= 0) return;
  roomWaveT -= dt;
  if (roomWaveT > 0) return;
  if (spawnQueue.length > 0) return;
  if (enemies.some((e) => e.alive && e.isBoss)) return;
  if (enemies.filter((e) => e.alive).length > 1) return;
  const n = room.type === 'elite' ? 2 : floorIndex >= 7 ? 3 : 2;
  roomWaves--;
  roomWaveT = roomWaves > 0 ? 7.5 : 999;
  spawnReinforcements(n);
}

function spawnRoomEnemies() {
  const groups = combatSpawn(floorIndex, room.type === 'elite');
  const specs = [];
  if (room.type === 'elite') {
    // 两个精英 + 一个普通，别一口气四只精英
    let idx = 0;
    for (const [type, n] of groups) {
      for (let j = 0; j < n; j++) {
        specs.push({ type, elite: idx < 2 });
        idx++;
      }
    }
    if (specs.length < 3) specs.push({ type: 'shade', elite: false });
  } else {
    for (const [type, n] of groups) {
      for (let j = 0; j < n; j++) {
        specs.push({ type, elite: floorIndex >= 5 && j === 0 && (type === 'sword' || type === 'spider') });
      }
    }
  }
  placeSpawns(specs);
}

function trialSpawn(n) {
  const types = ['shade', 'sword', 'spider', 'lantern'];
  const specs = [];
  for (let i = 0; i < n; i++) specs.push({ type: types[Math.floor(Math.random() * types.length)] });
  placeSpawns(specs);
}

function startTrial() {
  trial = { time: 24, spawnT: 6.5 };
  ui.setWave('剑冢 · 存活 24 息');
  ui.center('剑冢试炼', '撑过 24 息 · 剑冢会看着你', 1900);
  audio.wave();
  trialSpawn(3);
}

function updateTrial(dt) {
  if (!trial) return;
  trial.time -= dt;
  ui.setWave('剑冢 · 存活 ' + Math.max(0, Math.ceil(trial.time)) + ' 息');
  trial.spawnT -= dt;
  if (trial.spawnT <= 0) {
    trial.spawnT = 6.5;
    trialSpawn(2);
  }
  if (trial.time <= 0) {
    trial = null;
    for (const e of enemies) if (e.alive) e.takeDamage(99999, {});
    addShards(12);
    completeRoom('剑冢已过 · 灵砂 +12');
  }
}

/* ------------------------------ 镇印 ------------------------------ */
function clearHoldProp() {
  if (!holdProp) return;
  scene.remove(holdProp);
  holdProp.traverse((o) => {
    if (o.isMesh) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    }
  });
  holdProp = null;
}

function makeHoldProp() {
  clearHoldProp();
  const g = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x9fe8ff,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.75, 3.08, 64), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x7fd8ff,
    transparent: true,
    opacity: 0.07,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const inner = new THREE.Mesh(new THREE.CircleGeometry(2.72, 48), innerMat);
  inner.rotation.x = -Math.PI / 2;
  inner.position.y = 0.04;
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x9fe8ff,
    transparent: true,
    opacity: 0.1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.5, 9, 12, 1, true), beamMat);
  beam.position.y = 4.5;
  const bladeMat = new THREE.MeshBasicMaterial({
    color: 0xbfe9ff,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 1.1), bladeMat);
    const a = (i / 4) * Math.PI * 2;
    b.position.set(Math.cos(a) * 2.2, 0.12, Math.sin(a) * 2.2);
    b.rotation.y = -a;
    g.add(b);
  }
  g.add(ring, inner, beam);
  g.userData.ring = ring;
  g.userData.inner = inner;
  g.userData.beam = beam;
  scene.add(g);
  holdProp = g;
}

function startHold() {
  hold = { need: 9, progress: 0, spawnT: 2.4, radius: 3.2, warned: false };
  makeHoldProp();
  ui.setWave('镇印 · 0 / 9 息');
  ui.center('镇 印', '站上剑印 · 守满九息', 1800);
  audio.wave();
  const types = floorIndex >= 5 ? ['shade', 'sword', 'spider'] : ['shade', 'shade', 'sword'];
  placeSpawns([
    { type: types[0] },
    { type: types[1] },
  ]);
}

function updateHold(dt) {
  if (!hold) return;
  const dx = hero.pos.x;
  const dz = hero.pos.z;
  const inZone = Math.hypot(dx, dz) <= hold.radius;
  if (inZone) {
    hold.progress = Math.min(hold.need, hold.progress + dt);
    hold.warned = false;
  } else {
    hold.progress = Math.max(0, hold.progress - dt * 0.55);
    if (!hold.warned && hold.progress > 0.5) {
      hold.warned = true;
      ui.toast('离开剑印 · 镇印在散');
    }
  }

  hold.spawnT -= dt;
  const pressure = enemies.filter((e) => e.alive).length + spawnQueue.length;
  if (hold.spawnT <= 0 && pressure < 4) {
    hold.spawnT = 3.6;
    const pool = floorIndex >= 4 ? ['shade', 'sword', 'spider', 'lantern'] : ['shade', 'sword'];
    const specs = [];
    const n = floorIndex >= 7 ? 2 : 1;
    for (let i = 0; i < n; i++) specs.push({ type: pool[Math.floor(Math.random() * pool.length)] });
    placeSpawns(specs);
  }

  if (holdProp) {
    const k = hold.progress / hold.need;
    holdProp.rotation.y += dt * (0.5 + k * 1.1);
    const pulse = 0.5 + Math.sin(time * 5) * 0.18;
    holdProp.userData.ring.material.opacity = 0.35 + k * 0.35 + pulse * 0.12;
    holdProp.userData.ring.material.color.setHex(inZone ? 0x9fe8ff : 0xff7a5a);
    holdProp.userData.inner.material.opacity = 0.05 + k * 0.1;
    holdProp.userData.beam.material.opacity = 0.06 + k * 0.1;
  }

  ui.setWave(`镇印 ${Math.floor(hold.progress)} / ${hold.need} 息${inZone ? '' : ' · 离开剑印'}`);
  if (hold.progress >= hold.need) {
    hold = null;
    clearHoldProp();
    addShards(14);
    for (const e of enemies) if (e.alive) e.takeDamage(99999, {});
    completeRoom('剑印镇住 · 灵砂 +14');
  }
}

function startFloor(index, type) {
  floorIndex = index;
  room = { type, ...roomMeta(type) };
  roomHistory.push(type);
  // 先收掉上一层的 Boss 二相，再套本层色调
  world.setBossPhase(false);
  // 越往下，这一层越不像人间：冷蓝 → 暗紫 → 血红
  world.setDepthTone(Math.min(1, Math.max(0, (index - 1) / Math.max(1, floorCount - 1))));
  world.setFloorTheme(index);
  ui.floorFade(260 + Math.min(420, index * 34));
  trial = null;
  hold = null;
  clearHoldProp();
  roomWaves = 0;
  roomWaveT = 0;
  roomActive = false;
  roomEndT = 0;
  spawnQueue.length = 0;
  const rule = rollFloorRule(type);
  for (const e of enemies) e.cleanup();
  enemies.length = 0;
  hero.setEnemies(enemies);
  for (const p of projectiles) disposeProjectile(p);
  projectiles.length = 0;
  clearPickups();
  world.clearFog();
  endSense();
  ui.hidePath();
  ui.hideRoom();
  ui.setFloor(index, floorCount);
  ui.setTower(index, floorCount);
  ui.setWave(room.tag + (rule ? ' · ' + rule.name : ''));
  ui.hideBoss();
  world.setBossMood(false);
  if (rule) ui.toast('渊律 · ' + rule.name + '：' + rule.desc, 2800);
  if (rule && rule.fog && (type === 'combat' || type === 'elite' || type === 'trial' || type === 'hold')) {
    world.setMapFog(30, 0.062);
  }

  if (type === 'boss') {
    state = 'bossintro';
    bossIntroT = BOSS_INTRO_DUR;
    roomActive = true;
    if (!input.isTouch) input.lock();
    ui.hideBoss();
    world.setBossMood(true);
    spawnEnemy('boss', new THREE.Vector3(0, 0, -9), true);
    ui.cinema(true);
    ui.center('心渊之主 · 无相', '无面，无相，无我', 2600);
    audio.bossRoar();
    world.addShake(0.7);
    return;
  }

  if (type === 'combat' || type === 'elite') {
    state = 'playing';
    roomActive = true;
    if (!input.isTouch) input.lock();
    spawnRoomEnemies();
    roomWaves = type === 'elite' ? 1 : floorIndex >= 8 ? 2 : 1;
    roomWaveT = type === 'elite' ? 8 : 6.4;
    ui.center(room.name, type === 'elite' ? '煞气凝形 · 抬手可破' : '杀尽此层心影', 1500);
    audio.wave();
    // 深潜中段起雾，逼你用神识
    if (diff.id === 'deep' && index >= 3 && type === 'combat') {
      world.setMapFog(14, 0.066);
      ui.toast('雾障 · 按 F 神识');
    }
    return;
  }

  if (type === 'trial') {
    state = 'playing';
    if (!input.isTouch) input.lock();
    startTrial();
    return;
  }

  if (type === 'hold') {
    state = 'playing';
    roomActive = true;
    if (!input.isTouch) input.lock();
    startHold();
    return;
  }

  // 非战斗房间：先松鼠标，面板选择完再锁回去
  state = 'room';
  input.unlock();
  openRoom();
}

/** 当前层完成，稍作停顿后进入选门 */
function completeRoom(msg) {
  if (state !== 'playing' && state !== 'room') return;
  if (room && (room.type === 'combat' || room.type === 'elite' || room.type === 'trial' || room.type === 'hold')) {
    // 清层只回一点点，主要回血交给血露、丹药和打坐
    hero.healPct(room.type === 'elite' ? 0.04 : 0.02);
    collectAllPickups();
    collectAllShardDrops();
  }
  roomActive = false;
  trial = null;
  hold = null;
  clearHoldProp();
  roomWaves = 0;
  // 打斗层不能只给“过关”，要有一笔看得见的战利，才值得拿气血去换
  const clearBonus = { combat: 5, elite: 10, trial: 0, hold: 0 }[room && room.type] || 0;
  addShards(2 + Math.floor(floorIndex / 3) + clearBonus);
  if (clearBonus > 0) ui.toast(`破层 · 灵砂 +${clearBonus}`);
  endSense();
  input.unlock();
  ui.hideRoom();

  // 精英层给一次心印三选一，让硬仗有明确回报
  if (room && room.type === 'elite' && !room.rewarded) {
    room.rewarded = true;
    room.pendingMsg = msg;
    audio.wave();
    audio.cast(2);
    state = 'buff';
    ui.showBuff(pickBuffs(3), (choice) => {
      grantBuff(choice);
      ui.hideBuff();
      audio.cast(2);
      ui.toast('心印 · ' + choice.name);
      finishRoomClear(room.pendingMsg);
    });
    return;
  }

  finishRoomClear(msg);
}

function finishRoomClear(msg) {
  roomActive = false;
  trial = null;
  hold = null;
  clearHoldProp();
  roomWaves = 0;
  state = 'roomend';
  roomEndT = 0.6;
  if (msg) ui.center('此层已过', msg, 1300);
  audio.wave();
}

/* 每扇门都要把“拿什么、付什么”写在脸上，否则玩家只能凭直觉选。 */
const DOOR_STAKE = {
  combat: { loot: '灵砂 ≈16 · 破层回气', risk: '心影围攻' },
  elite: { loot: '心印三选一 · 灵砂 ≈26', risk: '强敌 · 易重伤' },
  trial: { loot: '灵砂 ≈20', risk: '撑过 24 息' },
  hold: { loot: '灵砂 ≈18', risk: '守印九息' },
  treasure: { loot: '心印三选一 · 含禁印', risk: '开匣献祭 15% 气血' },
  rest: { loot: '调息 / 淬体 / 悟剑', risk: '无风险' },
  shop: { loot: '灵砂换物', risk: '无风险' },
  event: { loot: '见机而行', risk: '有得有失' },
};

function makeDoors(next) {
  const seen = new Set(roomHistory);
  const progress = () => {
    if (next <= 1) return 'combat';
    const r = Math.random();
    if (r < 0.52) return 'combat';
    if (r < 0.74 && next >= 3) return 'elite';
    return 'trial';
  };
  const specials = [];
  // 非战斗房间是“绕路”，不是主路：每层至少留一扇能打的
  if (next === 2) specials.push('event');
  if (next === 4) specials.push('treasure');
  if (next === 6) specials.push('shop');
  if (next === 9) specials.push('rest');
  if (next === floorCount - 1) specials.push('rest');
  if ((next === 5 || next === 8) && !seen.has('hold')) specials.push('hold');
  if (!specials.length && next >= 3 && Math.random() < 0.26) {
    const pool = ['event', 'treasure', 'rest', 'shop'];
    specials.push(pool[Math.floor(Math.random() * pool.length)]);
  }

  let first = progress();
  let second = specials[0];
  if (!second) {
    if (Math.random() < 0.56) second = progress();
    else {
      const pool = ['event', 'treasure', 'shop', 'rest'];
      second = pool[Math.floor(Math.random() * pool.length)];
    }
  }
  if (!second || second === first) {
    const alt = ['combat', 'elite', 'trial'].filter((t) => t !== first);
    second = alt[Math.floor(Math.random() * alt.length)] || 'combat';
  }
  // 门的左右顺序随机，别让“第二扇”变成固定答案
  if (Math.random() < 0.5) [first, second] = [second, first];
  return [first, second].map((type) => ({ type, ...roomMeta(type), ...DOOR_STAKE[type] }));
}

function openPath() {
  if (floorIndex >= floorCount) {
    winRun();
    return;
  }
  // 下一层就是心魔：不选了，直接把门推开
  if (floorIndex >= floorCount - 1) {
    startFloor(floorCount, 'boss');
    return;
  }
  state = 'path';
  endSense();
  input.unlock();
  doorOptions = makeDoors(floorIndex + 1);
  pathPick = (opt) => {
    if (state !== 'path' || !opt) return;
    ui.hidePath();
    audio.init();
    audio.ui();
    startFloor(floorIndex + 1, opt.type);
  };
  ui.showPath(
    {
      floor: floorIndex,
      desc: '下一层，推哪扇门？',
      options: doorOptions,
      stats: [
        { label: '气血', value: `${Math.ceil(hero.hp)} / ${Math.round(hero.maxHp)}`, tone: hero.hp / hero.maxHp < 0.35 ? 'low' : 'hp' },
        { label: '灵砂', value: String(shards), tone: 'shard' },
      ],
    },
    pathPick
  );
}

function openRoom() {
  if (!room) return;
  if (room.type === 'event') {
    const ev = EVENTS[(floorIndex * 3 + Math.floor(Math.random() * 3)) % EVENTS.length];
    openEvent(ev);
  } else if (room.type === 'treasure') {
    openTreasure();
  } else if (room.type === 'rest') {
    openRest();
  } else if (room.type === 'shop') {
    openShop();
  }
}

function openEvent(ev) {
  const cards = ev.options.map((o) => ({
    glyph: o.glyph,
    name: o.name,
    desc: o.desc,
    note: o.note ? o.note() : undefined,
    disabled: o.need ? !o.need() : false,
  }));
  roomPick = ({ index }) => {
    if (state !== 'room') return;
    const o = ev.options[index];
    if (!o) return;
    if (o.need && !o.need()) {
      ui.toast('条件不足');
      return;
    }
    ui.hideRoom();
    const result = o.run();
    audio.ui();
    renderBuffs();
    ui.toast(result);
    ui.center(ev.title, result, 1500);
    completeRoom();
  };
  ui.showRoom({ kicker: '奇遇 · ' + room.kicker, title: ev.title, desc: ev.desc, cards }, roomPick);
}

function openTreasure() {
  // 开匣先付血价：秘宝不再是白拿，低血时进宝库要掂量
  const cost = payHp(0.15);
  audio.cast(2);
  const picks = pickBuffs(2).concat(CURSED_RELICS[Math.floor(Math.random() * CURSED_RELICS.length)]);
  for (let i = picks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [picks[i], picks[j]] = [picks[j], picks[i]];
  }
  roomPick = ({ index }) => {
    if (state !== 'room') return;
    const b = picks[index];
    if (!b) return;
    ui.hideRoom();
    grantBuff(b);
    audio.cast(2);
    ui.toast((b.cursed ? '禁印 · ' : '秘宝 · ') + b.name);
    ui.center(b.cursed ? '禁 印' : '得 宝', b.name + ' · ' + b.desc, 1600);
    completeRoom();
  };
  ui.showRoom(
    {
      kicker: '秘宝 · ' + room.kicker,
      title: '三件遗物',
      desc: `古匣饮血 ${cost} 点，只放得下一样东西。`,
      cards: picks.map((b) => ({
        glyph: b.glyph,
        name: b.name,
        desc: b.desc,
        rarity: b.rarity,
        note: b.cursed ? '禁印 · 有代价' : '心印',
      })),
    },
    roomPick
  );
}

function openRest() {
  const cards = [
    { glyph: '息', name: '调息', desc: '回复 35% 气血，并得小还丹 ×1。', note: '稳妥' },
    { glyph: '体', name: '淬体', desc: '气血上限 +18，并回复等量。', note: '长线' },
    { glyph: '悟', name: '悟剑', desc: '随机获得一枚心印，可叠层。', note: '看运气' },
  ];
  roomPick = ({ index }) => {
    if (state !== 'room') return;
    if (index === 0) {
      hero.healPct(0.35);
      addPotion(1, true);
      ui.setItems(potions);
      ui.toast('调息 · 气血回复，得小还丹 ×1');
    } else if (index === 1) {
      hero.maxHp += 18;
      hero.mods.maxHp += 18;
      hero.hp += 18;
      ui.toast('淬体 · 气血上限 +18');
    } else if (index === 2) {
      const b = randBuff();
      grantBuff(b);
      ui.toast('悟剑 · ' + b.name);
      ui.center('悟 剑', b.name + ' · ' + b.desc, 1500);
    }
    ui.hideRoom();
    audio.ui();
    completeRoom();
  };
  ui.showRoom(
    {
      kicker: '打坐 · ' + room.kicker,
      title: '暂 歇',
      desc: `气血 ${Math.ceil(hero.hp)} / ${Math.round(hero.maxHp)} · 心渊难得安静片刻。`,
      cards,
    },
    roomPick
  );
}

function openShop() {
  const pool = SHOP_POOL.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const stock = pool.slice(0, 3);
  const sold = new Set();
  const onPick = ({ index, leave }) => {
    if (state !== 'room') return;
    if (leave) {
      ui.hideRoom();
      completeRoom('出了鬼市');
      return;
    }
    const it = stock[index];
    if (!it || sold.has(it.id) || shards < it.cost || (it.id === 'potion' && potions >= PILL_MAX)) {
      ui.toast(it && it.id === 'potion' && potions >= PILL_MAX ? '丹药已满' : '灵砂不足');
      return;
    }
    shards -= it.cost;
    ui.setShards(shards);
    it.apply();
    sold.add(it.id);
    audio.ui();
    ui.toast('购得 · ' + it.name);
    render();
  };
  const render = () => {
    ui.showRoom(
      {
        kicker: '鬼市 · ' + room.kicker,
        title: '灯下交易',
        desc: `身上灵砂 ${shards} · 买完按「出市」继续向下`,
        leave: { label: '出 市' },
        cards: stock.map((it) => {
          const full = it.id === 'potion' && potions >= PILL_MAX;
          return {
            glyph: it.glyph,
            name: it.name,
            desc: it.desc,
            note: sold.has(it.id) ? '已售' : full ? '行囊已满' : `${it.cost} 灵砂`,
            disabled: sold.has(it.id) || shards < it.cost || full,
            type: 'cost',
          };
        }),
      },
      onPick
    );
  };
  roomPick = onPick;
  render();
}

/* ------------------------------ 局流程 ------------------------------ */
function baseMods() {
  return {
    damage: 1 + (meta.upgrades.might || 0) * 0.08,
    maxHp: (meta.upgrades.body || 0) * 18,
    dodgeCost: 1,
    moveSpeed: 1,
    lifesteal: 0,
    regen: 0,
    energyGain: 1 + (meta.upgrades.mind || 0) * 0.1,
    heavy: 1,
    crit: 0.06,
    critMult: 1.8,
    damageTaken: 1,
    cd: Math.max(0.55, 1 - (meta.upgrades.mind || 0) * 0.04),
  };
}

function startRun() {
  audio.init();
  audio.setPhase('explore');
  diff = difficultyOf(meta.diff);
  floorCount = towerFloors(diff.id);
  ui.hideMenu();
  ui.hideEnd();
  ui.hidePause();
  ui.hideBuff();
  ui.hidePath();
  ui.hideRoom();
  clearFloorRule();
  lastRuleId = null;
  hold = null;
  clearHoldProp();
  roomWaves = 0;
  roomWaveT = 0;
  clearWorldEntities();
  world.clearFog();
  endSense();
  senseCd = 0;
  ui.setSense(false);
  ui.setSenseCooldown(0, SENSE_CD, false);
  wasInFog = false;
  fogTipCd = 0;
  buffs = [];
  renderBuffs();
  kills = 0;
  runTime = 0;
  floorIndex = 0;
  room = null;
  roomActive = false;
  roomEndT = 0;
  roomHistory = [];
  trial = null;
  doorOptions = [];
  pathPick = null;
  roomPick = null;
  shards = 4;
  potions = 1;
  clearPickups();
  clearShardDrops();
  world.setDepthTone(0.04);
  ui.setShards(shards);
  ui.setItems(potions);
  deathT = 0;
  victoryT = 0;
  hitstop = 0;
  slowmo = 0;
  bossIntroT = 0;
  ui.cinema(false);
  spawnQueue.length = 0;
  projectiles.length = 0;
  hero.mods = baseMods();
  // 入口带来的共鸣：在 reset 前写进 mods，气血上限才会按新值算
  applyResonance(hero.mods, resonanceFor(readOuterProfile()).boons);
  hero.reset();
  hero.root.visible = true;
  hero.shadow.visible = true;
  hero.setEnemies(enemies);
  camYaw = 0;
  camPitch = 0.26;
  camDist = 6.9;
  camKick = 0;
  fovPunch = 0;
  lastExecSerial = -1;
  execCamT = 0;
  camLead.set(0, 0, 0);
  combo = 0;
  comboT = 0;
  camera.fov = 58;
  camera.updateProjectionMatrix();
  camera.position.set(0, 4.2, 14);
  ui.setCombo(0);
  ui.setLowHp(false);
  world.setBossMood(false);
  ui.hideBoss();
  ui.showHUD(true);
  ui.setLayer(currentLayer(), diff.name);
  ui.setSeals(meta.seals);
  ui.setFloor(1, floorCount);
  ui.setTower(1, floorCount);
  ui.setVitals(hero);
  ui.setCooldowns(hero);
  ui.setHint(input.isTouch ? '左摇杆移动 · 右半屏滑动视角 · 点按钮出招 · H 服丹' : 'WASD 移动 · 左键 挥剑 · 空格 闪身 · Q / E 术法 · H 服丹 · F 神识');
  lockTipT = 6;
  startFloor(1, 'combat');
  ui.toast('按 H 服丹回血 · 击破心影会掉落血露', 3200);
}

function clearRunState() {
  input.unlock();
  clearFloorRule();
  lastRuleId = null;
  hold = null;
  clearHoldProp();
  roomWaves = 0;
  roomWaveT = 0;
  clearWorldEntities();
  world.clearFog();
  endSense();
  senseCd = 0;
  wasInFog = false;
  buffs = [];
  renderBuffs();
  projectiles.length = 0;
  hitstop = 0;
  slowmo = 0;
  bossIntroT = 0;
  ui.cinema(false);
  deathT = 0;
  victoryT = 0;
  ui.hideBoss();
  ui.hideBuff();
  ui.hidePath();
  ui.hideRoom();
  ui.hidePause();
  ui.hideEnd();
  ui.showHUD(false);
  ui.setCombo(0);
  ui.setLowHp(false);
  combo = 0;
  comboT = 0;
  world.setBossMood(false);
  world.setDepthTone(0.04);
  ui.clearFade();
  hero.root.visible = false;
  hero.shadow.visible = false;
  audio.setPhase('explore');
  state = 'menu';
  menuT = 0;
  showMenu();
}

function showMenu() {
  // 每次回菜单都重新读一遍外面的心印/佩剑，玩家在入口换过剑能立刻看到
  const resonance = resonanceFor(readOuterProfile());
  ui.showMenu(meta, diffRec(), Object.values(DIFFICULTIES), UPGRADES, {
    onStart: () => startRun(),
    onDiff: (id) => {
      if (!DIFFICULTIES[id] || id === meta.diff) return;
      meta.diff = id;
      saveMeta(meta);
      audio.init();
      audio.ui();
      showMenu();
    },
    onUpgrade: (id) => {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return;
      const lv = meta.upgrades[id] || 0;
      if (lv >= def.max) return;
      const cost = def.cost(lv);
      if (meta.seals < cost) return;
      meta.seals -= cost;
      meta.upgrades[id] = lv + 1;
      saveMeta(meta);
      audio.init();
      audio.ui();
      showMenu();
    },
    onReset: () => {
      if (performance.now() < resetArmed) {
        meta = resetMeta();
        resetArmed = 0;
        audio.ui();
        showMenu();
        ui.toast('道印已抹去');
      } else {
        resetArmed = performance.now() + 2600;
        ui.toast('再点一次，确认抹去全部道印');
      }
    },
    onReturn: () => returnToLingxu(),
  }, resonance);
}

function winRun() {
  if (state === 'victory' || state === 'end') return;
  state = 'victory';
  const seals = runSeals(true);
  const rec = diffRec();
  meta.seals += seals;
  meta.clears[diff.id] = (meta.clears[diff.id] || 0) + 1;
  meta.layers[diff.id] = rec.layer + 1;
  meta.bests[diff.id] = Math.max(meta.bests[diff.id] || 0, meta.layers[diff.id]);
  meta.runs += 1;
  saveMeta(meta);
  ui.setSeals(meta.seals);
  audio.victory();
  const outer = queueOuterReward({ victory: true, diff, kills, items: lootFromKills({ victory: true, kills }) });
  finishScreen(true, seals, outer);
}

function loseRun() {
  if (state === 'end') return;
  state = 'end';
  const seals = runSeals(false);
  const rec = diffRec();
  meta.seals += seals;
  meta.bests[diff.id] = Math.max(meta.bests[diff.id] || 0, rec.layer);
  meta.runs += 1;
  saveMeta(meta);
  ui.setSeals(meta.seals);
  const outer = queueOuterReward({ victory: false, diff, kills, items: lootFromKills({ victory: false, kills }) });
  finishScreen(false, seals, outer);
}

function runSeals(victory) {
  const raw = kills * 2 + floorIndex * 10 + (currentLayer() - 1) * 4 + (victory ? 50 : 0);
  return Math.max(1, Math.round(raw * diff.sealMul));
}

function finishScreen(victory, seals, outer = null) {
  state = 'end';
  endSense();
  input.unlock();
  ui.showHUD(false);
  const resonance = resonanceFor(readOuterProfile());
  const reached = Math.max(1, Math.min(floorIndex, floorCount));
  recordAbyssRun({
    victory,
    layer: reached,
    floorCount,
    kills,
    shards,
    time: runTime,
    diff: diff.id,
  });
  /* 这一趟走到第几层，就是这一世在主体那边留下的心渊印记。 */
  const mark = recordMark('abyss', markFromAbyss({ layer: reached }));
  ui.showEnd({
    victory,
    seals,
    outer,
    stats: [
      ['档位', diff.name],
      ['抵达', Math.min(floorIndex, floorCount) + ' / ' + floorCount + ' 层'],
      ['击杀', kills],
      ['灵砂', shards],
      ['用时', formatTime(runTime)],
      ['共鸣', resonance.title],
      ['道印', meta.seals],
      ...(mark ? [['试炼印记', `心渊 ${mark.marks.abyss} 层 · 主体战力 +${mark.bonus} · 回灵墟会开出心渊见闻`]] : []),
    ],
    onAgain: () => {
      ui.hideEnd();
      startRun();
    },
    onHome: () => {
      clearRunState();
    },
    onReturn: () => returnToLingxu(),
  });
}

function formatTime(t) {
  const s = Math.floor(t % 60);
  const m = Math.floor(t / 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/* ------------------------------ 相机 ------------------------------ */
const camDesired = new THREE.Vector3();
const camLook = new THREE.Vector3();
const camLead = new THREE.Vector3();
const camLeadTarget = new THREE.Vector3();
const introPos = new THREE.Vector3();
const introLook = new THREE.Vector3();

function updateCamera(dt) {
  const look = bossIntroT > 0 ? { x: 0, y: 0 } : input.getLook();
  camYaw -= look.x * 0.0025;
  camPitch = Math.max(-0.08, Math.min(0.72, camPitch + look.y * 0.0019));

  const boss = enemies.find((e) => e.alive && e.isBoss);
  const bossAlive = !!boss;
  const bossP2 = bossAlive && boss.phase === 2;
  const portrait = innerWidth / Math.max(1, innerHeight) < 0.8;
  const baseDist = portrait ? 8.4 : 6.9;
  // 跑起来镜头微微后拉、视野变宽，速度感先由画面给出来
  const runK = Math.max(0, Math.min(1, (hero.moveSpeedNow - 2.0) / 3.8));
  const wantDist = state === 'playing'
    ? (bossAlive
      ? Math.max(9.4, baseDist + 1.6 + (bossP2 ? 0.8 : 0)) + runK * 0.3
      : baseDist + runK * 0.55)
    : camDist;
  camDist += (wantDist - camDist) * Math.min(1, dt * 2.2);

  // 速度前瞻：跑起来镜头先看一截，急停时再慢慢收回来
  camLeadTarget.set(
    Math.max(-1.1, Math.min(1.1, hero.vel.x * 0.15)),
    0,
    Math.max(-1.1, Math.min(1.1, hero.vel.z * 0.15))
  );
  camLead.lerp(camLeadTarget, 1 - Math.exp(-dt * 4.2));

  // 视线略往前压 0.6 米，再叠速度前瞻
  camLook.set(
    hero.pos.x - Math.sin(camYaw) * 0.6 + camLead.x,
    1.45,
    hero.pos.z - Math.cos(camYaw) * 0.6 + camLead.z
  );
  const cp = Math.cos(camPitch);
  camDesired.set(
    hero.pos.x + Math.sin(camYaw) * cp * camDist,
    hero.pos.y + 1.4 + Math.sin(camPitch) * camDist,
    hero.pos.z + Math.cos(camYaw) * cp * camDist
  );
  if (camDesired.y < 0.8) camDesired.y = 0.8;

  // Boss 开场：从侧面低机位把镜头拉回主角身后，一次不切镜的运镜
  if (bossIntroT > 0) {
    const p = Math.min(1, Math.max(0, 1 - bossIntroT / BOSS_INTRO_DUR));
    const e = p * p * (3 - 2 * p);
    const introBoss = enemies.find((en) => en.alive && en.isBoss);
    const bx = introBoss ? introBoss.pos.x : 0;
    const bz = introBoss ? introBoss.pos.z : -9;
    introPos.set(bx + 7.4, 1.35, bz + 5.9);
    introLook.set(bx, 1.35, bz);
    camDesired.lerpVectors(introPos, camDesired, e);
    camLook.lerpVectors(introLook, camLook, e);
    camera.position.copy(camDesired);
    camera.lookAt(camLook);
    const fov = 47 + e * 11;
    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    return;
  }

  // 处决运镜：短促绕行，把人和跪地的心魔一起框住，然后自然交还跟随镜头
  if (execCamT > 0) {
    execCamT = Math.max(0, execCamT - dt);
    const k = 1 - execCamT / 0.95;
    const e = Math.min(1, k * 1.7);
    execCamA += dt * 0.85;
    const radius = 7.4 - e * 1.5;
    camDesired.set(
      execFocus.x + Math.sin(execCamA) * radius,
      execFocus.y + 2.1,
      execFocus.z + Math.cos(execCamA) * radius
    );
    camera.position.lerp(camDesired, 1 - Math.exp(-dt * 13));
    camLook.lerp(execFocus, 1 - Math.exp(-dt * 13));
    camera.lookAt(camLook);
    camKick = Math.max(0, camKick - dt * 3.4);
    fovPunch = Math.max(0, fovPunch - dt * 4.2);
    const fov = 55 + camKick * 4 + fovPunch - e * 3;
    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    const shake = world.getShake();
    if (shake > 0.001) {
      camera.rotation.z += (Math.random() - 0.5) * shake * 0.02;
      camera.position.x += (Math.random() - 0.5) * shake * 0.14;
      camera.position.y += (Math.random() - 0.5) * shake * 0.12;
    }
    world.decayShake(dt);
    return;
  }

  camera.position.lerp(camDesired, 1 - Math.exp(-dt * 9.2));
  camera.lookAt(camLook);

  // 重击/大招时轻微拉 FOV，给一点“顶上去”的冲击；弹反和处决再叠一层更狠的镜头推拉
  camKick = Math.max(0, camKick - dt * 3.4);
  fovPunch = Math.max(0, fovPunch - dt * 4.2);
  const fov = 58 + camKick * 5 + fovPunch + runK * 3.5;
  if (Math.abs(camera.fov - fov) > 0.02) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }

  const shake = world.getShake();
  if (shake > 0.001) {
    camera.rotation.z += (Math.random() - 0.5) * shake * 0.02;
    camera.position.x += (Math.random() - 0.5) * shake * 0.12;
    camera.position.y += (Math.random() - 0.5) * shake * 0.1;
  }
  world.decayShake(dt);
}

/* ------------------------------ 主更新 ------------------------------ */
function updateGame(dt) {
  if (state === 'playing') runTime += dt;
  time += dt;
  updateHeroLight();

  if (hitstop > 0) {
    hitstop -= dt;
    // 闪身优先：顿帧里也能按出来，并顺手把下一刀记进缓冲
    const move = input.move();
    if (input.consume('dodge') && hero.tryDodge(move, camYaw + Math.PI)) hitstop = 0;
    if (input.consume('attack')) hero.tryLight();
    if (input.consume('heavy')) hero.tryHeavy();
    if (input.consume('item')) usePotion();
  } else if (state === 'playing') {
    const scale = slowmo > 0 ? 0.35 : 1;
    slowmo = Math.max(0, slowmo - dt);
    const d = dt * scale;

    senseCd = Math.max(0, senseCd - dt);
    fogTipCd = Math.max(0, fogTipCd - dt);
    if (senseActive > 0) {
      senseActive = Math.max(0, senseActive - dt);
      if (senseActive === 0) endSense();
    }

    // 输入
    const move = input.move();
    if (input.consume('attack')) hero.tryLight();
    if (input.consume('heavy')) hero.tryHeavy();
    if (input.consume('dodge')) hero.tryDodge(move, camYaw + Math.PI);
    if (input.consume('q')) hero.cast('q', move, camYaw + Math.PI);
    if (input.consume('e')) hero.cast('e', move, camYaw + Math.PI);
    if (input.consume('r')) hero.cast('r', move, camYaw + Math.PI);
    if (input.consume('sense')) castSense();
    if (input.consume('item')) usePotion();
    // 格挡是按住语义，不走边沿事件
    hero.setGuard(input.guard);

    hero.update(d, move, camYaw + Math.PI);
    hero.setEnemies(enemies);

    // 敌人
    const ctx = {
      playerPos: hero.pos,
      playerAlive: hero.alive,
      fx,
      audio,
      damagePlayer,
      damageInRadius,
      spawnProjectile,
      canAttack,
      canCast,
      summon: (type, pos) => spawnEnemy(type, pos),
      shake: (n) => world.addShake(n),
      toast: (t) => ui.toast(t),
      phaseFlash: () => ui.phaseFlash(),
      worldPhase: (on) => world.setBossPhase(on),
      stop: (t) => { hitstop = Math.max(hitstop, t); },
      slowmo: (t) => { slowmo = Math.max(slowmo, t); },
      camPunch: (n) => {
        camKick = Math.max(camKick, n);
        fovPunch = Math.max(fovPunch, n);
      },
      bossBreak: () => ui.center('破 · 势', '无相心魔 · 露出破绽', 1250),
      fogCloud: (pos, radius, duration) => world.spawnFogCloud(pos, radius, duration),
      mapFog: (duration, density) => world.setMapFog(duration, density),
    };
    for (const e of enemies) e.update(d, ctx);
    for (let i = enemies.length - 1; i >= 0; i--) {
      if (enemies[i].removed) enemies.splice(i, 1);
    }

    updatePickups(d);
    updateShardDrops(d);

    // 敌人互相分开
    for (let i = 0; i < enemies.length; i++) {
      const a = enemies[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < enemies.length; j++) {
        const b = enemies[j];
        if (!b.alive) continue;
        const dx = b.pos.x - a.pos.x;
        const dz = b.pos.z - a.pos.z;
        const dist = Math.hypot(dx, dz);
        const min = a.radius + b.radius;
        if (dist > 0.01 && dist < min) {
          const push = (min - dist) * 0.5;
          a.pos.x -= (dx / dist) * push;
          a.pos.z -= (dz / dist) * push;
          b.pos.x += (dx / dist) * push;
          b.pos.z += (dz / dist) * push;
        }
      }
    }

    // 雾障：视野外的敌人藏起来，神识期间全部照见
    const sensing = senseActive > 0;
    for (const e of enemies) {
      if (!e.alive) {
        e.setFogHidden(false);
        e.setRevealed(false);
        continue;
      }
      const fogged = world.fogAt(e.pos);
      const close = Math.hypot(e.pos.x - hero.pos.x, e.pos.z - hero.pos.z) < 3.8;
      // 贴身连段期间一定现形：看不见起手就挨刀不算难度，算耍赖
      const meleeTell = e.isBoss && (e.state || '').startsWith('melee');
      e.setFogHidden(fogged && !sensing && !close && !meleeTell);
      e.setRevealed(sensing);
    }
    ui.setSenseCooldown(senseCd, SENSE_CD, sensing);
    const inFog = world.fogAt(hero.pos);
    if (inFog && !wasInFog && fogTipCd <= 0) {
      ui.toast('雾障 · 按 F 用神识照见');
      fogTipCd = 9;
    }
    wasInFog = inFog;

    // 投射物
    updateProjectiles(d);

    // 出生队列
    for (let i = spawnQueue.length - 1; i >= 0; i--) {
      const q = spawnQueue[i];
      q.t -= d;
      if (q.t <= 0) {
        spawnEnemy(q.type, q.pos, false, q.elite);
        spawnQueue.splice(i, 1);
      }
    }

    // 剑冢试炼：倒计时与持续添怪
    updateTrial(d);
    updateHold(d);
    updateRoomWaves(d);

    // 房间清空：战斗/精英层杀完即过。镇印按占点进度、心魔交给 victoryT 收尾
    if (
      roomActive &&
      roomWaves <= 0 &&
      (!room || room.type !== 'hold') &&
      spawnQueue.length === 0 &&
      !enemies.some((e) => e.alive)
    ) {
      roomActive = false;
      if (room && room.type === 'boss') {
        // onEnemyDeath 已经接管
      } else {
        completeRoom();
      }
    }

    // 死亡 / 胜利倒计时
    if (state === 'dead') {
      deathT -= dt;
      if (deathT <= 0) loseRun();
    }
    if (victoryT > 0) {
      victoryT -= dt;
      if (victoryT <= 0) winRun();
    }
  } else if (state === 'dead') {
    deathT -= dt;
    const scale = 0.3;
    hero.update(dt * scale, { x: 0, y: 0 }, camYaw + Math.PI);
    for (const e of enemies) e.update(dt * scale, {
      playerPos: hero.pos,
      playerAlive: false,
      fx,
      audio,
      damagePlayer: () => {},
      damageInRadius: () => {},
      spawnProjectile: () => {},
      summon: () => {},
      shake: () => {},
      toast: () => {},
    });
    updateProjectiles(dt * scale);
    if (deathT <= 0) loseRun();
  } else if (
    state === 'buff' ||
    state === 'paused' ||
    state === 'end' ||
    state === 'victory' ||
    state === 'room' ||
    state === 'path' ||
    state === 'roomend'
  ) {
    // 冻结战斗，只让特效走完
  }

  // Boss 开场：镜头走完再交还控制，期间吞掉所有战斗输入
  if (state === 'bossintro') {
    bossIntroT -= dt;
    for (const k of ['attack', 'heavy', 'dodge', 'q', 'e', 'r', 'sense', 'item', 'pause']) {
      input.consume(k);
    }
    if (bossIntroT <= 0) {
      bossIntroT = 0;
      state = 'playing';
      ui.cinema(false);
      if (!input.isTouch) input.lock();
      ui.toast('“塔底没有路，只有回头的人。”', 3000);
    }
  }

  // 选门前的短暂停顿
  if (state === 'roomend') {
    roomEndT -= dt;
    if (roomEndT <= 0) openPath();
  }

  // 特效与相机始终推进
  fx.update(dt, camera);
  world.update(dt, time);

  if (state !== 'menu') {
    updateCamera(dt);
    ui.setVitals(hero);
    ui.setCooldowns(hero);
    ui.setFog(world.getFogState().map > 0.05);
    ui.setLowHp(state === 'playing' && hero.alive && hero.hpPct < 0.3);
    // 残血心跳：血越少跳得越快，是听觉上的“再挨一下就没了”
    if (state === 'playing' && hero.alive && hero.hpPct < 0.32) {
      lowHpBeat -= dt;
      if (lowHpBeat <= 0) {
        const k = Math.min(1, 1 - hero.hpPct / 0.32);
        audio.heartbeat(0.55 + k * 0.6);
        lowHpBeat = 0.98 - k * 0.34;
      }
    } else {
      lowHpBeat = 0;
    }
    if (comboT > 0) {
      comboT -= dt;
      if (comboT <= 0 && combo > 0) {
        combo = 0;
        ui.setCombo(0);
      }
    }
    const boss = enemies.find((e) => e.alive && e.isBoss);
    if (boss) ui.showBoss('无相心魔', boss.hpPct, boss.phase, boss.posture / (boss.postureMax || 100), boss.state === 'broken');
    // 阶段层：Boss 开场/在场走 boss，接敌走 combat，其余回到探索底噪
    let phase = 'explore';
    if (state === 'dead' || state === 'victory' || state === 'end') phase = 'explore';
    else if (state === 'bossintro' || boss) phase = 'boss';
    else if (state === 'playing' && (roomActive || enemies.some((e) => e.alive && Math.hypot(e.pos.x - hero.pos.x, e.pos.z - hero.pos.z) < 9))) {
      phase = 'combat';
    }
    audio.setPhase(phase);
    // 战斗强度：探索层压低，战斗层与鼓点随接敌距离和 Boss 二相抬升
    let musicTarget = 0;
    if (state === 'playing') {
      if (boss) musicTarget = boss.phase === 2 ? 1 : 0.82;
      else if (enemies.some((e) => e.alive && Math.hypot(e.pos.x - hero.pos.x, e.pos.z - hero.pos.z) < 9)) {
        musicTarget = 0.5;
      }
      if (hero.alive && hero.hpPct < 0.32) musicTarget = Math.max(musicTarget, 0.62);
    }
    musicK += (musicTarget - musicK) * Math.min(1, dt * 0.9);
    audio.setIntensity(musicK);
    lockTipT = Math.max(0, lockTipT - dt);
    ui.showLockTip(state === 'playing' && !input.locked && !input.isTouch && lockTipT > 0);
  }
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.life -= dt;
    p.pos.addScaledVector(p.dir, p.speed * dt);
    // 锋梭自转，别像一颗静止的红豆
    if (p.shard) p.shard.rotation.z += dt * 5.5;
    if (p.friendly) {
      for (const e of enemies) {
        if (!e.alive || p.hit.has(e)) continue;
        if (Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z) < p.radius + e.radius) {
          p.hit.add(e);
          // 剑气不是“擦一下”：命中就压出硬直，让 Q 真的有打断能力
          e.takeDamage(Math.round(p.damage), {
            from: hero.pos,
            crit: Math.random() < hero.mods.crit,
            heavy: !!p.wave,
            knockback: p.wave ? 5.2 : 0,
            dir: p.dir,
          });
          fx.impact(e.pos.clone().setY(1.2), { color: 0xbfe9ff, power: p.wave ? 7.5 : 5, crit: !!p.wave, dir: p.dir });
          if (p.wave) {
            world.addShake(0.16);
            hitstop = Math.max(hitstop, 0.045);
            camKick = Math.max(camKick, 0.3);
            if (!p.impacted) {
              p.impacted = true;
              fx.shockwave(new THREE.Vector3(p.pos.x, 0, p.pos.z), {
                color: 0xbfe9ff, size: 4.4, dur: 0.45,
              });
              fx.slash(p.pos.clone().setY(1.2), Math.atan2(p.dir.x, p.dir.z), {
                color: 0xbfe9ff, core: 0xffffff, size: 4.0, dur: 0.26, tilt: 0.08,
              });
            }
          }
        }
      }
    } else if (state === 'playing') {
      if (Math.hypot(hero.pos.x - p.pos.x, hero.pos.z - p.pos.z) < p.radius + 0.55) {
        if (damagePlayer(p.damage, p.pos) > 0) hitstop = Math.max(hitstop, 0.035);
        fx.spark(p.pos, p.color, 14, 6, 0.2);
        removeProjectile(i);
        continue;
      }
    }
    const out = Math.hypot(p.pos.x, p.pos.z) > 34;
    if (p.life <= 0 || out) removeProjectile(i);
  }
}

function disposeProjectile(p) {
  if (p.wave) {
    fx.killWave(p.group);
    return;
  }
  scene.remove(p.group);
  p.group.traverse((o) => {
    if (o.isMesh || o.isSprite) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    }
  });
}

function removeProjectile(i) {
  disposeProjectile(projectiles[i]);
  projectiles.splice(i, 1);
}

/* ------------------------------ 菜单相机 ------------------------------ */
function updateMenuCamera(dt) {
  menuT += dt;
  const a = menuT * 0.055 + 0.4;
  camera.position.set(Math.sin(a) * 15.5, 6.2 + Math.sin(menuT * 0.3) * 0.4, Math.cos(a) * 15.5);
  camera.lookAt(0, 2.0, 0);
  world.update(dt, time);
}

/* ------------------------------ 循环 ------------------------------ */
let last = performance.now();
let debugFreeze = false;
let perfAccum = 0;
let perfFrames = 0;

/** 动态分辨率：持续掉帧就降 DPR，恢复后再慢慢加回去 */
function updateDynamicResolution(realDt) {
  if (state === 'menu' || state === 'loading' || document.hidden) return;
  perfAccum += realDt;
  perfFrames++;
  if (perfAccum < 1.5) return;
  const avg = perfAccum / perfFrames;
  perfAccum = 0;
  perfFrames = 0;
  const max = tier.pixel;
  let next = dprCap;
  if (avg > 0.03 && dprCap > 0.75) next = Math.max(0.75, dprCap - 0.1);
  else if (avg < 0.0175 && dprCap < max) next = Math.min(max, dprCap + 0.05);
  if (Math.abs(next - dprCap) > 0.001) {
    dprCap = next;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
    world.resize();
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const real = (now - last) / 1000;
  const raw = Math.min(0.066, real);
  last = now;

  if (debugFreeze) {
    world.update(raw, (time += raw));
    world.render();
    input.endFrame();
    return;
  }

  if (state === 'menu') {
    updateMenuCamera(raw);
    world.render();
  } else if (state === 'loading') {
    world.update(raw, (time += raw));
    world.render();
  } else {
    updateGame(raw);
    world.render();
  }

  // 暂停
  if (input.consume('pause')) {
    if (state === 'playing') pauseGame();
    else if (state === 'paused') resumeGame();
  }
  if (input.consume('mute')) {
    audio.init();
    audio.setMuted(!audio.muted);
    ui.toast(audio.muted ? '已静音' : '已开声');
  }
  // 心印快捷键
  if (state === 'buff') {
    for (const [k, idx] of [['1', 0], ['2', 1], ['3', 2]]) {
      if (input.consume('pick' + k)) {
        const btn = ui.el.buffCards.querySelectorAll('.buff-card')[idx];
        if (btn) btn.click();
      }
    }
  }
  updateDynamicResolution(real);
  input.endFrame();
}

/* 面板用数字键选择 */
addEventListener('keydown', (e) => {
  if (state === 'buff' && ['1', '2', '3'].includes(e.key)) input.trigger('pick' + e.key);
  if (state === 'path' && pathPick && ['1', '2'].includes(e.key)) {
    pathPick(doorOptions[Number(e.key) - 1]);
    return;
  }
  if (state === 'room' && roomPick) {
    if (['1', '2', '3', '4'].includes(e.key)) roomPick({ index: Number(e.key) - 1 });
    if (e.key === 'Escape') roomPick({ leave: true });
  }
});

function pauseGame() {
  if (state !== 'playing') return;
  state = 'paused';
  input.unlock();
  ui.showPause({
    onResume: () => resumeGame(),
    onRestart: () => {
      ui.hidePause();
      startRun();
    },
    onQuit: () => clearRunState(),
  });
}

function resumeGame() {
  if (state !== 'paused') return;
  ui.hidePause();
  state = 'playing';
  if (!input.isTouch) input.lock();
}

/* ------------------------------ 按钮/快捷键 ------------------------------ */
ui.setPause(() => {
  if (state === 'playing') pauseGame();
  else if (state === 'paused') resumeGame();
});
ui.onSkill('attack', () => state === 'playing' && hero.tryLight());
ui.onSkill('heavy', () => state === 'playing' && hero.tryHeavy());
ui.onSkill('dodge', () => state === 'playing' && hero.tryDodge(input.move(), camYaw + Math.PI));
ui.onSkill('q', () => state === 'playing' && hero.cast('q', input.move(), camYaw + Math.PI));
ui.onSkill('e', () => state === 'playing' && hero.cast('e', input.move(), camYaw + Math.PI));
ui.onSkill('r', () => state === 'playing' && hero.cast('r', input.move(), camYaw + Math.PI));
ui.onSkill('sense', () => castSense());
ui.onSkill('item', () => usePotion());
ui.onSkill('guardStart', () => input.setGuard(true));
ui.onSkill('guardEnd', () => input.setGuard(false));

addEventListener('resize', () => world.resize());
world.resize();

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing') pauseGame();
});
// 切窗口 / 鼠标锁定被 Esc 解除时也暂停，别让角色在后台挨打
addEventListener('blur', () => {
  if (state === 'playing') pauseGame();
});
document.addEventListener('pointerlockchange', () => {
  if (input.isTouch) return;
  if (input.consumeUnlockIntent()) return; // 选心印/结算时主动松开的
  // 只有“曾经锁上、后来丢了”才算玩家按了 Esc；锁从来没成功（无头/内嵌）就不管
  if (!input.locked && input.hadLock && state === 'playing') pauseGame();
});

/* ------------------------------ 启动 ------------------------------ */
(async () => {
  ui.loading(0.02);

  const heroTask = hero
    .load((p) => ui.loading(0.02 + p * 0.62))
    .catch((e) => {
      console.warn('[abyss] 角色加载失败，使用兜底模型', e);
      hero.useFallback();
    });

  const modelTask = loadAbyssModels((p) => ui.loading(0.64 + p * 0.3)).catch((e) => {
    console.warn('[abyss] 场景模型加载失败，保留程序化兜底', e);
  });

  await Promise.all([heroTask, modelTask]);
  world.attachModels();
  ui.loading(1);
  setTimeout(() => {
    ui.hideLoading();
    hero.root.visible = false;
    hero.shadow.visible = false;
    meta = loadMeta();
    diff = difficultyOf(meta.diff);
    floorCount = towerFloors(diff.id);
    state = 'menu';
    showMenu();
  }, 280);
  requestAnimationFrame(frame);
})();

/* 调试句柄：方便自动化验收 */
window.__abyss = {
  get state() {
    return state;
  },
  get quality() {
    return {
      tier: tierIndex,
      pixel: tier.pixel,
      bloom: tier.bloom,
      shadow: tier.shadow,
      dprCap,
      pixelRatio: renderer.getPixelRatio(),
      bloomState: world.getBloom(),
    };
  },
  setQuality: (i) => applyAbyssTier(i),
  get tower() {
    return {
      floor: floorIndex,
      total: floorCount,
      type: room ? room.type : null,
      name: room ? room.name : '',
      active: roomActive,
      shards,
      potions,
      doors: doorOptions.map((d) => d.type),
      history: roomHistory.slice(),
      trial: trial ? +trial.time.toFixed(1) : null,
      hold: hold ? { progress: +hold.progress.toFixed(1), need: hold.need } : null,
      rule: floorRule ? { id: floorRule.id, name: floorRule.name, desc: floorRule.desc } : null,
    };
  },
  get difficulty() {
    return { id: diff.id, name: diff.name, floors: floorCount, layer: currentLayer(), record: diffRec() };
  },
  get outer() {
    return readOuterProfile();
  },
  get resonance() {
    return resonanceFor(readOuterProfile());
  },
  benchResonance: () => {
    const m = baseMods();
    applyResonance(m, resonanceFor(readOuterProfile()).boons);
    return m;
  },
  freeze: (v) => {
    debugFreeze = !!v;
  },
  resume: () => resumeGame(),
  tick: (seconds = 1, step = 0.05) => {
    const n = Math.max(1, Math.ceil(seconds / step));
    for (let i = 0; i < n; i++) {
      if (state === 'menu' || state === 'loading') break;
      updateGame(step);
    }
    world.render();
  },
  lookAt: (x, y, z, tx, ty, tz) => {
    camera.position.set(x, y, z);
    camera.lookAt(tx, ty, tz);
    world.render();
  },
  get enemies() {
    return enemies.map((e) => ({ type: e.type, elite: e.elite, hp: e.hp, maxHp: e.maxHp, alive: e.alive, x: +e.pos.x.toFixed(2), z: +e.pos.z.toFixed(2), boss: e.isBoss, state: e.state, zones: e.zones.length }));
  },
  get projectiles() {
    return projectiles;
  },
  get fx() {
    return fx;
  },
  enemyList: () => enemies,
  debug: () => ({
    state,
    floor: floorIndex,
    total: floorCount,
    room: room ? room.type : null,
    roomActive,
    roomEndT: +roomEndT.toFixed(2),
    shards,
    potions,
    pickups: pickups.length,
    shardDrops: shardDrops.length,
    trial: trial ? +trial.time.toFixed(1) : null,
    victoryT: +victoryT.toFixed(2),
    deathT: +deathT.toFixed(2),
    hitstop: +hitstop.toFixed(2),
    bossIntroT: +bossIntroT.toFixed(2),
    musicOn: !!(audio.music && !audio.music.paused),
    heroHp: hero.hp,
    heroAlive: hero.alive,
    heroDead: hero.dead,
    enemies: enemies.length,
    alive: enemies.filter((e) => e.alive).length,
    projectiles: projectiles.length,
  }),
  get hero() {
    return hero;
  },
  get meta() {
    return meta;
  },
  start: () => startRun(),
  useItem: () => usePotion(),
  win: () => winRun(),
  lose: () => loseRun(),
  killAll: () => {
    for (const e of enemies.slice()) if (e.alive) e.takeDamage(99999, {});
  },
  /** 调试沙盒：清空当前层，停在可战斗状态，方便单独验证机制 */
  sandbox: () => {
    clearFloorRule();
    lastRuleId = null;
    hold = null;
    clearHoldProp();
    roomWaves = 0;
    roomWaveT = 0;
    for (const e of enemies) e.cleanup();
    enemies.length = 0;
    hero.setEnemies(enemies);
    spawnQueue.length = 0;
    for (const p of projectiles) disposeProjectile(p);
    projectiles.length = 0;
    clearPickups();
    roomActive = false;
    trial = null;
    state = 'playing';
    ui.hidePath();
    ui.hideRoom();
  },
  hurt: (n) => damagePlayer(n, null),
  spawn: (type = 'shade', x = 0, z = -8, elite = false) => spawnEnemy(type, new THREE.Vector3(x, 0, z), false, elite),
  boss: () => spawnEnemy('boss', new THREE.Vector3(0, 0, -8), true),
  chooseDoor: (i) => {
    if (state === 'path' && pathPick) pathPick(doorOptions[i]);
  },
  roomPick: (i) => {
    if (state === 'room' && roomPick) roomPick({ index: i });
  },
  leaveRoom: () => {
    if (state === 'room' && roomPick) roomPick({ leave: true });
  },
  goto: (type = 'event') => {
    const idx = type === 'boss' ? floorCount : Math.min(floorCount - 1, floorIndex + 1);
    startFloor(idx, type);
  },
  setFloor: (i, type = 'combat') => startFloor(Math.max(1, Math.min(floorCount, i)), type),
  addShards: (n) => addShards(n),
  sense: () => castSense(),
  senseState: () => ({
    cd: +senseCd.toFixed(2),
    active: +senseActive.toFixed(2),
    sensing: wasSensing,
    hidden: enemies.filter((e) => e.fogHidden).length,
    revealed: enemies.filter((e) => e.revealed).length,
  }),
  fog: (x = 0, z = 0, r = 6, d = 12) => world.spawnFogCloud(new THREE.Vector3(x, 0, z), r, d),
  mapFog: (d = 12, density = 0.07) => world.setMapFog(d, density),
  clearFog: () => world.clearFog(),
  fogState: () => world.getFogState(),
  fogAt: (x, z) => world.fogAt({ x, z }),
  setCamYaw: (v) => {
    camYaw = v;
  },
  buff: (id) => {
    const b = BUFF_POOL.find((x) => x.id === id);
    if (b) applyBuff(b);
  },
  ui,
  input,
  audio,
  hero3d: hero,
  world,
  camera,
  renderer,
};
