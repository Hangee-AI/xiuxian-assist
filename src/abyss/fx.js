import * as THREE from 'three';

/* 程序化贴图：不依赖任何图片文件，保证离线/发布环境都能跑 */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const glowTex = canvasTex(128, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.28, 'rgba(255,255,255,.72)');
  r.addColorStop(0.55, 'rgba(255,255,255,.26)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, w, h);
});

/* 柔光：给尘土、余波用，中心不烧白 */
const softTex = canvasTex(128, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,.32)');
  r.addColorStop(0.45, 'rgba(255,255,255,.14)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, w, h);
});

/* 拉长的流星条：命中时飞散的火屑 */
const streakTex = canvasTex(128, 16, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, w, 0);
  grd.addColorStop(0, 'rgba(255,255,255,0)');
  grd.addColorStop(0.18, 'rgba(255,255,255,.35)');
  grd.addColorStop(0.62, 'rgba(255,255,255,.95)');
  grd.addColorStop(0.86, 'rgba(255,255,255,.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, h * 0.22, w, h * 0.56);
});

const ringTex = canvasTex(256, 256, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.5);
  r.addColorStop(0, 'rgba(255,255,255,0)');
  r.addColorStop(0.72, 'rgba(255,255,255,.08)');
  r.addColorStop(0.93, 'rgba(255,255,255,.95)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, w, h);
});

/* 十字星芒：命中瞬间用，比纯圆光球有“切开”的锐利感 */
const flareTex = canvasTex(128, 128, (g, w, h) => {
  const cx = w / 2;
  const cy = h / 2;
  const r = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.5);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.16, 'rgba(255,255,255,.85)');
  r.addColorStop(0.42, 'rgba(255,255,255,.18)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'lighter';
  const horizontal = g.createLinearGradient(0, 0, w, 0);
  horizontal.addColorStop(0, 'rgba(255,255,255,0)');
  horizontal.addColorStop(0.5, 'rgba(255,255,255,.95)');
  horizontal.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = horizontal;
  g.fillRect(0, cy - 2, w, 4);
  const vertical = g.createLinearGradient(0, 0, 0, h);
  vertical.addColorStop(0, 'rgba(255,255,255,0)');
  vertical.addColorStop(0.5, 'rgba(255,255,255,.7)');
  vertical.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = vertical;
  g.fillRect(cx - 1.5, 0, 3, h);
  for (const ang of [0.72, -0.72]) {
    g.save();
    g.translate(cx, cy);
    g.rotate(ang);
    const diag = g.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
    diag.addColorStop(0, 'rgba(255,255,255,0)');
    diag.addColorStop(0.5, 'rgba(255,255,255,.5)');
    diag.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = diag;
    g.fillRect(-w * 0.5, -1, w, 2);
    g.restore();
  }
});

const emberTex = canvasTex(64, 64, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.3, 'rgba(255,214,150,.9)');
  r.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, w, h);
});

/* 落剑：实体剑身（普通混合，有暗边和亮锋），不是一根发光线 */
const swordTex = canvasTex(64, 256, (g, w, h) => {
  const cx = w / 2;
  // 剑身：左暗右亮的金属面
  const grd = g.createLinearGradient(cx - 9, 0, cx + 9, 0);
  grd.addColorStop(0, 'rgba(28,50,64,0.96)');
  grd.addColorStop(0.30, 'rgba(96,150,176,0.98)');
  grd.addColorStop(0.48, 'rgba(226,248,255,1)');
  grd.addColorStop(0.62, 'rgba(150,208,232,1)');
  grd.addColorStop(1, 'rgba(32,58,72,0.96)');
  g.fillStyle = grd;
  g.beginPath();
  g.moveTo(cx, h - 2);       // 剑尖（朝下）
  g.lineTo(cx + 10, h - 36);
  g.lineTo(cx + 8, 56);
  g.lineTo(cx - 8, 56);
  g.lineTo(cx - 10, h - 36);
  g.closePath();
  g.fill();
  // 锋线
  g.strokeStyle = 'rgba(255,255,255,0.95)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx + 1, h - 8);
  g.lineTo(cx + 1, 60);
  g.stroke();
  // 血槽
  g.strokeStyle = 'rgba(20,44,58,0.75)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(cx - 2, h - 46);
  g.lineTo(cx - 2, 64);
  g.stroke();
  // 护手
  g.fillStyle = 'rgba(214,190,140,0.98)';
  g.fillRect(cx - 22, 49, 44, 8);
  g.fillStyle = 'rgba(255,240,200,0.9)';
  g.fillRect(cx - 22, 49, 44, 2);
  // 剑柄
  g.fillStyle = 'rgba(64,48,36,1)';
  g.fillRect(cx - 4, 9, 8, 42);
  // 剑首
  g.fillStyle = 'rgba(206,180,126,1)';
  g.beginPath();
  g.arc(cx, 9, 6, 0, Math.PI * 2);
  g.fill();
});

/* 地裂：中心向外放射的黑色裂缝 + 岩浆余烬 */
const crackTex = canvasTex(512, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const c = w / 2;
  const r = (() => {
    let s = 1717;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  })();
  for (let i = 0; i < 30; i++) {
    const a = r() * Math.PI * 2;
    let x = c + Math.cos(a) * 6;
    let y = c + Math.sin(a) * 6;
    let ang = a;
    g.beginPath();
    g.moveTo(x, y);
    const seg = 6 + Math.floor(r() * 5);
    for (let k = 0; k < seg; k++) {
      ang += (r() - 0.5) * 0.55;
      const len = 12 + r() * 26;
      x += Math.cos(ang) * len;
      y += Math.sin(ang) * len;
      g.lineTo(x, y);
    }
    g.strokeStyle = `rgba(5,5,8,${0.6 + r() * 0.35})`;
    g.lineWidth = 1.4 + r() * 3.2;
    g.stroke();
  }
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2;
    const d = 16 + r() * 200;
    const x = c + Math.cos(a) * d;
    const y = c + Math.sin(a) * d;
    const gr = g.createRadialGradient(x, y, 0, x, y, 8 + r() * 22);
    gr.addColorStop(0, `rgba(255,140,60,${0.3 + r() * 0.35})`);
    gr.addColorStop(1, 'rgba(255,80,30,0)');
    g.fillStyle = gr;
    g.fillRect(x - 32, y - 32, 64, 64);
  }
});

/* 光柱：底部亮、顶部散开 */
const shaftTex = canvasTex(64, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(0.34, 'rgba(255,255,255,.12)');
  gr.addColorStop(0.72, 'rgba(255,255,255,.55)');
  gr.addColorStop(1, 'rgba(255,255,255,.9)');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  const hg = g.createLinearGradient(0, 0, w, 0);
  hg.addColorStop(0, 'rgba(0,0,0,0)');
  hg.addColorStop(0.5, 'rgba(0,0,0,1)');
  hg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = hg;
  g.fillRect(0, 0, w, h);
});

const fallTrailTex = canvasTex(32, 128, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, 'rgba(190,235,255,0)');
  grd.addColorStop(0.45, 'rgba(200,240,255,0.28)');
  grd.addColorStop(1, 'rgba(255,255,255,0.75)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  // 左右边缘羽化，否则拖影会是一块方板
  g.globalCompositeOperation = 'destination-in';
  const hg = g.createLinearGradient(0, 0, w, 0);
  hg.addColorStop(0, 'rgba(0,0,0,0)');
  hg.addColorStop(0.5, 'rgba(0,0,0,1)');
  hg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = hg;
  g.fillRect(0, 0, w, h);
});

const sparkPool = [];
const rings = [];
const slashes = [];
const numbers = [];
const beams = [];
const flashes = [];
const shards = [];
const dusts = [];
const waves = [];
const falls = [];
const shockwaves = [];
const cracks = [];
const auras = [];
const cuts = [];
const timers = [];

/* ---------------- 剑气：环形扇面 + 扫过 + 侵蚀 ---------------- */
const slashVert = `
  attribute vec2 aUV;
  varying vec2 vUv;
  void main() {
    vUv = aUV;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const slashFrag = `
  uniform vec3 uColor;
  uniform vec3 uCore;
  uniform float uOpacity;
  uniform float uSweep;
  uniform float uErode;
  uniform float uTime;
  uniform float uInk;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    float u = vUv.x;
    float v = vUv.y;
    // 刃形剖面：外缘一条亮芯，向内快速衰减
    float outer = smoothstep(0.84, 0.995, v);
    float blade = pow(v, 2.4) * 0.9 + outer;
    // 两端收尖
    float ends = smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.94, 1.0, u));
    // 扫过：头部之后才有光，越往后拖尾越淡
    float ahead = 1.0 - smoothstep(uSweep - 0.015, uSweep + 0.015, u);
    float trail = 0.38 + 0.62 * (1.0 - clamp((uSweep - u) / 0.8, 0.0, 1.0));
    // 滚动噪声，做刃身上的细条纹
    float n = vnoise(vec2(u * 18.0 - uTime * 7.0, v * 5.0 + uTime * 1.6));
    float streak = mix(0.62, 1.0, n);
    // 侵蚀：阈值随时间抬高，先碎成条再散
    float erode = smoothstep(uErode, uErode + 0.16, n * 0.8 + 0.2);
    float a;
    vec3 col;
    if (uInk > 0.5) {
      // 底层墨迹：普通混合，活得更久，给亮光一个实体底
      a = ends * ahead * smoothstep(uErode + 0.3, 1.0, 0.4 + n * 0.6) * 0.62 * uOpacity;
      col = uColor;
    } else {
      a = blade * ends * ahead * trail * streak * erode * uOpacity;
      col = mix(uColor, uCore, outer * 0.88);
      col *= 0.95 + outer * 1.15;
    }
    if (a <= 0.003) discard;
    gl_FragColor = vec4(col, a);
  }
`;

/** 环形扇面：沿弧长 u、沿半径 v，局部 XY 平面 */
function arcGeometry(rIn = 0.30, rOut = 0.62, segments = 56) {
  const pos = [];
  const uvs = [];
  const idx = [];
  const a0 = Math.PI * 1.09;
  const a1 = Math.PI * 1.91;
  const cy = 0.18;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const ang = a0 + (a1 - a0) * t;
    const cx = Math.cos(ang);
    const sy = Math.sin(ang);
    pos.push(cx * rIn, cy + sy * rIn, 0);
    pos.push(cx * rOut, cy + sy * rOut, 0);
    uvs.push(t, 0, t, 1);
    if (i < segments) {
      const b = i * 2;
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aUV', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  return geo;
}

/** 月牙剑气：凸面朝 +X，弧带两端收尖，局部 XY 平面 */
function waveGeometry(rIn = 0.5, rOut = 0.86, segments = 44, span = 2.34) {
  const pos = [];
  const uvs = [];
  const idx = [];
  const a0 = -span / 2;
  const a1 = span / 2;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const ang = a0 + (a1 - a0) * t;
    const taper = Math.pow(Math.sin(Math.PI * t), 0.62);
    const ri = rOut - (rOut - rIn) * taper;
    const cx = Math.cos(ang);
    const sy = Math.sin(ang);
    pos.push(cx * ri, sy * ri, 0);
    pos.push(cx * rOut, sy * rOut, 0);
    uvs.push(t, 0, t, 1);
    if (i < segments) {
      const b = i * 2;
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aUV', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  return geo;
}

function bladeMaterial(color, opacity, core, ink = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uCore: { value: new THREE.Color(core) },
      uOpacity: { value: opacity },
      uSweep: { value: 0 },
      uErode: { value: 0 },
      uTime: { value: Math.random() * 10 },
      uInk: { value: ink ? 1 : 0 },
    },
    vertexShader: slashVert,
    fragmentShader: slashFrag,
    transparent: true,
    depthWrite: false,
    blending: ink ? THREE.NormalBlending : THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/* ---------------- 剑光拖尾（保留接口，当前用弧带刀光） ---------------- */

export function createFX(scene, camera) {
  const layer = document.createElement('div');
  layer.id = 'fx-numbers';
  document.body.appendChild(layer);

  // 全屏闪光：只在大招/重击的瞬间用一下，别把画面洗白
  const flashEl = document.createElement('div');
  flashEl.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;' +
    'background:#fff;mix-blend-mode:screen;transition:none;';
  document.body.appendChild(flashEl);
  let flashT = 0;
  let flashDur = 0.2;
  let flashMax = 0.6;

  function screenFlash(color = '#ffffff', dur = 0.22, strength = 0.55) {
    flashEl.style.background = color;
    flashDur = dur;
    flashT = dur;
    flashMax = strength;
  }

  /* ---------- 粒子 ---------- */
  function spark(pos, color, count = 10, power = 4, size = 0.16, opts = {}) {
    const life = opts.life ?? 0.34;
    const grav = opts.grav ?? 5.5;
    const up = opts.up ?? 0;
    const drag = opts.drag ?? 0;
    const dir = opts.dir || null;
    for (let i = 0; i < count; i++) {
      let s = sparkPool.find((x) => !x.alive);
      if (!s) {
        if (sparkPool.length > 260) continue;
        const tex = emberTex.clone();
        tex.needsUpdate = true;
        const mat = new THREE.SpriteMaterial({
          map: tex,
          color,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const mesh = new THREE.Sprite(mat);
        mesh.visible = false;
        scene.add(mesh);
        s = { mesh, alive: false, vel: new THREE.Vector3(), life: 0, max: 1, size: 1, grav: 5.5, drag: 0 };
        sparkPool.push(s);
      }
      s.alive = true;
      s.max = life + Math.random() * life * 1.2;
      s.life = s.max;
      s.size = size * (0.55 + Math.random() * 0.9);
      s.grav = grav;
      s.drag = drag;
      s.mesh.visible = true;
      s.mesh.position.copy(pos);
      s.mesh.position.x += (Math.random() - 0.5) * 0.32;
      s.mesh.position.y += (Math.random() - 0.5) * 0.32;
      s.mesh.position.z += (Math.random() - 0.5) * 0.32;
      s.mesh.scale.setScalar(s.size);
      s.mesh.material.color.set(color);
      s.mesh.material.opacity = 1;
      // 火花沿挥砍方向飞，而不是从受击点向四周炸开
      s.vel.set(
        Math.random() - 0.5 + (dir ? dir.x * 1.35 : 0),
        Math.random() - 0.15 + up,
        Math.random() - 0.5 + (dir ? dir.z * 1.35 : 0)
      ).normalize();
      s.vel.multiplyScalar(power * (0.35 + Math.random() * 0.85));
    }
  }

  function ring(pos, color = 0xffc46b, size = 2, dur = 0.45, flat = true) {
    const mat = new THREE.MeshBasicMaterial({
      map: ringTex,
      color,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.position.copy(pos);
    if (flat) mesh.rotation.x = -Math.PI / 2;
    mesh.scale.setScalar(size);
    scene.add(mesh);
    rings.push({ mesh, t: 0, dur, size });
  }

  /** 冲击波：三道不同速度的地面环 + 一圈向外喷的火屑 */
  function shockwave(pos, { color = 0xbfe9ff, size = 4, dur = 0.55, y = 0.06, sparks = true } = {}) {
    const group = new THREE.Group();
    group.position.set(pos.x, y, pos.z);
    const meshes = [];
    const rings2 = [
      { k: 0.0, w: 0.55, op: 0.9, color },
      { k: 0.12, w: 0.34, op: 0.55, color: 0xffffff },
      { k: 0.24, w: 0.78, op: 0.4, color },
    ];
    for (const r of rings2) {
      const mat = new THREE.MeshBasicMaterial({
        map: ringTex,
        color: r.color,
        transparent: true,
        opacity: r.op,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.rotation.x = -Math.PI / 2;
      m.scale.setScalar(size * r.w);
      group.add(m);
      meshes.push({ mesh: m, mat, delay: r.k, width: r.w, base: r.op });
    }
    scene.add(group);
    shockwaves.push({ group, meshes, t: 0, dur, size });
    if (sparks) {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const d = size * 0.4;
        spark(
          new THREE.Vector3(pos.x + Math.cos(a) * d, y + 0.1, pos.z + Math.sin(a) * d),
          color, 2, 3.4, 0.12,
          { dir: new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), up: 0.45, grav: 2.6, life: 0.4 }
        );
      }
    }
  }

  /** 地裂：技能砸地后留下的发光裂缝，自己淡出 */
  function crack(pos, { radius = 4, color = 0xff8040, dur = 1.4, opacity = 0.85 } = {}) {
    const mat = new THREE.MeshBasicMaterial({
      map: crackTex,
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = Math.random() * Math.PI * 2;
    m.position.set(pos.x, 0.035, pos.z);
    scene.add(m);
    cracks.push({ mesh: m, mat, t: 0, dur, opacity });
  }

  /** 光柱：起手/落地时从脚下升起的一束光，带上升的火屑 */
  function aura(pos, { color = 0xbfe9ff, core = 0xffffff, size = 2.4, dur = 0.7, y = 0, rise = true } = {}) {
    const mat = new THREE.MeshBasicMaterial({
      map: shaftTex,
      color,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const h = size * 3.4;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.30, size * 0.72, h, 24, 1, true), mat);
    mesh.position.set(pos.x, y + h / 2, pos.z);
    scene.add(mesh);
    auras.push({ mesh, mat, t: 0, dur, size, y, rise });
  }

  /** 一道方向明确的切口，用来强化“这一下砍中了” */
  function cut(pos, color = 0xffffff, size = 2.4, angle = 0.2, dur = 0.14) {
    const mat = new THREE.SpriteMaterial({
      map: streakTex,
      color,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      rotation: angle,
    });
    const s = new THREE.Sprite(mat);
    s.position.copy(pos);
    s.scale.set(size, size * 0.1, 1);
    scene.add(s);
    cuts.push({ mesh: s, mat, t: 0, dur, size });
  }

  /** 简单定时器：特效层的节奏（放慢动作时也跟着冻结） */
  function after(seconds, fn) {
    timers.push({ t: Math.max(0, seconds), fn });
  }

  /**
   * 一道剑气：环形扇面，外缘亮芯、向内衰减、两端收尖，沿弧扫过并随噪声侵蚀。
   * 下面垫一层普通混合的深色墨迹，活得更久。position 为胸口高度，yaw 为朝向（0 = +Z）。
   */
  function slash(pos, yaw, { color = 0xbfe9ff, core = 0xffffff, size = 3.2, dur = 0.2, tilt = 0 } = {}) {
    const group = new THREE.Group();
    const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    // 特效贴着镜头平面，侧看也不会只剩一条线；同时推到出刀方向前方
    group.position.copy(pos).addScaledVector(fwd, 0.34);
    group.quaternion.copy(camera.quaternion);
    const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const side = fwd.dot(camRight) < 0 ? -1 : 1;
    const roll = (side < 0 ? -tilt : tilt) + side * -0.10;
    group.rotation.z += roll;

    // 底层墨迹
    const inkMat = bladeMaterial(0x050f16, 0.55, 0x000000, true);
    const inkMesh = new THREE.Mesh(arcGeometry(0.22, 0.69), inkMat);
    inkMesh.frustumCulled = false;
    inkMesh.renderOrder = 1;
    group.add(inkMesh);

    // 亮层
    const mat = bladeMaterial(color, 1.0, core, false);
    const mesh = new THREE.Mesh(arcGeometry(0.30, 0.62), mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    group.add(mesh);

    // 芯层：更窄更白，让刀光有“锋线”而不是一团雾
    const coreMat = bladeMaterial(core, 0.9, 0xffffff, false);
    const coreMesh = new THREE.Mesh(arcGeometry(0.40, 0.505), coreMat);
    coreMesh.frustumCulled = false;
    coreMesh.renderOrder = 3;
    group.add(coreMesh);

    scene.add(group);
    slashes.push({ group, mat, inkMat, coreMat, t: 0, dur, inkDur: dur * 1.7, size, roll });
  }

  function beam(pos, color = 0xbfe9ff, height = 9, dur = 0.3) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, height, 5, 1, true), mat);
    mesh.position.copy(pos);
    mesh.position.y += height / 2;
    scene.add(mesh);
    beams.push({ mesh, t: 0, dur });
  }

  function disposeGroup(group) {
    scene.remove(group);
    group.traverse((o) => {
      if (o.isMesh || o.isSprite) {
        if (o.geometry) o.geometry.dispose();
        // 贴图都是模块级共享的，不能在这里 dispose
        if (o.material) o.material.dispose();
      }
    });
  }

  /**
   * 飞行剑气：竖向月牙 + 两层残影 + 墨底，不再是一个发光球。
   * 返回 group，移动由调用方负责；killWave(group) 可提前结束。
   */
  function qiWave(pos, dir, { color = 0x9fe2ff, core = 0xffffff, size = 2.9, dur = 1.4 } = {}) {
    const group = new THREE.Group();
    group.position.copy(pos);

    const fwd = dir.clone().normalize();
    const side = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0));
    if (side.lengthSq() < 1e-5) side.set(1, 0, 0);
    side.normalize();
    const up = new THREE.Vector3().crossVectors(side, fwd).normalize();
    // 弧面朝向镜头：平面法线朝飞行方向，否则从背后看只是一条竖线
    group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, fwd));
    group.scale.setScalar(size);

    // 墨底：稍大、稍后，给亮光一个实体轮廓
    const inkMat = bladeMaterial(0x04121c, 0.62, 0x000000, true);
    inkMat.uniforms.uSweep.value = 1.08;
    const ink = new THREE.Mesh(waveGeometry(0.44, 0.94), inkMat);
    ink.position.z = -0.1;
    ink.rotation.z = -0.22;
    ink.renderOrder = 1;
    ink.frustumCulled = false;
    group.add(ink);

    const mat = bladeMaterial(color, 1, core, false);
    mat.uniforms.uSweep.value = 1.08;
    const blade = new THREE.Mesh(waveGeometry(0.5, 0.86), mat);
    blade.rotation.z = -0.22;
    blade.renderOrder = 2;
    blade.frustumCulled = false;
    group.add(blade);

    // 锋线：一道更窄的白芯，让月牙有“刃”而不是一片光
    const coreMat = bladeMaterial(core, 0.95, 0xffffff, false);
    coreMat.uniforms.uSweep.value = 1.08;
    const coreMesh = new THREE.Mesh(waveGeometry(0.68, 0.79), coreMat);
    coreMesh.rotation.z = -0.22;
    coreMesh.position.z = 0.03;
    coreMesh.renderOrder = 3;
    coreMesh.frustumCulled = false;
    group.add(coreMesh);

    // 月牙中心的一点高光，远看也有明确的“飞行物”
    const tipMat = new THREE.SpriteMaterial({
      map: flareTex,
      color: core,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const tip = new THREE.Sprite(tipMat);
    tip.scale.setScalar(0.9);
    tip.position.z = 0.1;
    group.add(tip);

    const ghosts = [];
    for (let i = 0; i < 2; i++) {
      const gm = bladeMaterial(color, 0.2 / (i + 1), core, false);
      gm.uniforms.uSweep.value = 1.08;
      const g = new THREE.Mesh(waveGeometry(0.52, 0.84), gm);
      g.position.z = -(0.34 + i * 0.32);
      g.rotation.z = -0.22;
      g.scale.setScalar(1.05 + i * 0.06);
      g.renderOrder = 2;
      g.frustumCulled = false;
      group.add(g);
      ghosts.push(gm);
    }

    scene.add(group);
    waves.push({ group, mat, inkMat, coreMat, ghosts, tipMat, t: 0, dur, size, trailT: 0, destroyed: false });
    return group;
  }

  function killWave(group) {
    const i = waves.findIndex((w) => w.group === group);
    if (i < 0) return;
    disposeGroup(waves[i].group);
    waves.splice(i, 1);
  }

  /**
   * 天降剑：剑尖朝下从高空砸落，触地后插在地上淡出。
   * onLand 在触地那一帧回调，用来结算伤害。
   */
  function fallingSword(pos, { delay = 0, dur = 0.28, color = 0xbfe9ff, size = 1, startY = 9, onLand = null } = {}) {
    const group = new THREE.Group();
    const bladeMat = new THREE.SpriteMaterial({
      map: swordTex,
      color: 0xdaf2ff,
      transparent: true,
      opacity: 1,
      depthWrite: false,
    });
    const blade = new THREE.Sprite(bladeMat);
    blade.scale.set(0.62 * size, 2.5 * size, 1);
    blade.center.set(0.5, 0);
    group.add(blade);

    // 剑身外侧一层冷光，弱一点，只负责把实体从暗背景里托出来
    const glowMat = new THREE.SpriteMaterial({
      map: glowTex,
      color,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(0.95 * size, 3.0 * size, 1);
    glow.position.y = 1.2 * size;
    glow.center.set(0.5, 0);
    group.add(glow);

    const trailMat = new THREE.SpriteMaterial({
      map: fallTrailTex,
      color,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const trail = new THREE.Sprite(trailMat);
    trail.scale.set(0.38 * size, 3.8 * size, 1);
    trail.position.y = 1.95 * size;
    trail.center.set(0.5, 0);
    group.add(trail);

    group.position.set(pos.x, startY, pos.z);
    group.rotation.y = Math.random() * Math.PI;
    scene.add(group);

    // 落点提示：地上先亮一圈，让玩家能读到“剑要落在这”
    const indMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      color,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ind = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), indMat);
    ind.rotation.x = -Math.PI / 2;
    ind.position.set(pos.x, 0.045, pos.z);
    ind.scale.setScalar(1.1 * size);
    scene.add(ind);

    falls.push({
      group,
      bladeMat,
      glowMat,
      trailMat,
      ind,
      indMat,
      t: 0,
      delay,
      dur,
      startY,
      size,
      tilt: (Math.random() - 0.5) * 0.16,
      landed: false,
      fadeT: 0,
      onLand,
    });
  }

  /* ---------- 命中爆点 ---------- */
  function flash(pos, color, size, dur) {
    let f = flashes.find((x) => !x.alive);
    if (!f) {
      if (flashes.length > 40) return;
      const mat = new THREE.SpriteMaterial({
        map: flareTex,
        color: 0xffffff,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Sprite(mat);
      mesh.visible = false;
      scene.add(mesh);
      f = { mesh, alive: false, t: 0, dur: 1, size: 1 };
      flashes.push(f);
    }
    f.alive = true;
    f.t = 0;
    f.dur = dur;
    f.size = size;
    f.mesh.visible = true;
    f.mesh.position.copy(pos);
    f.mesh.material.color.set(color);
    f.mesh.material.opacity = 0.95;
    f.mesh.scale.setScalar(size * 0.4);
  }

  function shardBurst(pos, color, count, power, dir = null) {
    for (let i = 0; i < count; i++) {
      let s = shards.find((x) => !x.alive);
      if (!s) {
        if (shards.length > 60) continue;
        const mat = new THREE.SpriteMaterial({
          map: streakTex.clone(),
          color: 0xffffff,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        mat.map.needsUpdate = true;
        const mesh = new THREE.Sprite(mat);
        mesh.visible = false;
        scene.add(mesh);
        s = { mesh, alive: false, vel: new THREE.Vector3(), t: 0, dur: 0.3, len: 1 };
        shards.push(s);
      }
      const a = Math.random() * Math.PI * 2;
      const up = (Math.random() - 0.25) * 0.9;
      s.alive = true;
      s.t = 0;
      s.dur = 0.16 + Math.random() * 0.14;
      s.len = (0.5 + Math.random() * 0.6) * power * 0.22;
      s.mesh.visible = true;
      s.mesh.position.copy(pos);
      s.mesh.position.x += (Math.random() - 0.5) * 0.18;
      s.mesh.position.y += (Math.random() - 0.5) * 0.18;
      s.mesh.position.z += (Math.random() - 0.5) * 0.18;
      s.mesh.material.color.set(color);
      s.mesh.material.rotation = a;
      s.mesh.scale.set(s.len, 0.035 + Math.random() * 0.03, 1);
      s.vel.set(
        Math.cos(a) + (dir ? dir.x * 0.95 : 0),
        up,
        Math.sin(a) + (dir ? dir.z * 0.95 : 0)
      ).normalize().multiplyScalar(power * (0.55 + Math.random() * 0.7));
    }
  }

  function dustBurst(pos, color, count, power) {
    for (let i = 0; i < count; i++) {
      let d = dusts.find((x) => !x.alive);
      if (!d) {
        if (dusts.length > 40) continue;
        const mat = new THREE.SpriteMaterial({
          map: softTex,
          color: 0xffffff,
          transparent: true,
          blending: THREE.NormalBlending,
          depthWrite: false,
        });
        const mesh = new THREE.Sprite(mat);
        mesh.visible = false;
        scene.add(mesh);
        d = { mesh, alive: false, vel: new THREE.Vector3(), t: 0, dur: 0.4, size: 1 };
        dusts.push(d);
      }
      const a = Math.random() * Math.PI * 2;
      d.alive = true;
      d.t = 0;
      d.dur = 0.3 + Math.random() * 0.25;
      d.size = power * (0.22 + Math.random() * 0.22);
      d.mesh.visible = true;
      d.mesh.position.set(pos.x + Math.cos(a) * 0.1, Math.max(0.08, pos.y - 0.9), pos.z + Math.sin(a) * 0.1);
      d.mesh.material.color.set(color);
      d.mesh.material.opacity = 0.16;
      d.mesh.scale.setScalar(d.size);
      d.vel.set(Math.cos(a) * 0.5, 0.25 + Math.random() * 0.3, Math.sin(a) * 0.5).multiplyScalar(power * 0.18);
    }
  }

  /** 命中：一亮、一切、一散、一圈，四层叠起来 */
  function impact(pos, { color = 0xffd9a0, power = 5, crit = false, y = null, dir = null } = {}) {
    const p = pos.clone();
    if (y !== null) p.y = y;
    // 白热芯 + 彩色外芒，两层错开时间；尺寸收着点，否则近看就是一团奶白光球
    flash(p, 0xfffbf2, crit ? 1.0 : 0.58, 0.06);
    flash(p, color, crit ? 1.45 : 0.88, crit ? 0.13 : 0.09);

    // 命中切口：沿攻击方向在屏幕上切一刀
    let ang = Math.random() * Math.PI;
    if (dir) {
      const a = p.clone().project(camera);
      const q = p.clone().add(new THREE.Vector3(dir.x, 0, dir.z).multiplyScalar(2.2)).project(camera);
      ang = Math.atan2(-(q.y - a.y) * innerHeight, (q.x - a.x) * innerWidth);
    }
    cut(p, 0xffffff, crit ? 3.0 : 1.7, ang, crit ? 0.16 : 0.12);
    cut(p.clone().add(new THREE.Vector3(0, 0.18, 0)), color, crit ? 2.2 : 1.2, ang + 0.5, crit ? 0.14 : 0.1);

    ring(new THREE.Vector3(p.x, 0.055, p.z), color, crit ? 2.5 : 1.5, crit ? 0.38 : 0.3);
    shardBurst(p, color, crit ? 14 : 9, crit ? power * 1.4 : power, dir);
    spark(p, 0xfff2d8, crit ? 9 : 6, power * 0.9, crit ? 0.14 : 0.11, { dir });
    spark(p, color, crit ? 10 : 7, power, crit ? 0.16 : 0.13, { dir });
    dustBurst(p, 0x8d7a63, crit ? 6 : 4, crit ? power * 1.3 : power);
  }

  function damageNumber(pos, value, kind = 'hit') {
    let n = numbers.find((x) => !x.alive);
    if (!n) {
      if (numbers.length > 32) return;
      const el = document.createElement('div');
      el.className = 'dmg';
      layer.appendChild(el);
      n = { el, alive: false, pos: new THREE.Vector3(), life: 0, max: 1, drift: 0 };
      numbers.push(n);
    }
    n.alive = true;
    n.max = kind === 'crit' ? 0.95 : 0.75;
    n.life = n.max;
    n.pos.copy(pos);
    n.pos.y += 1.35 + Math.random() * 0.45;
    n.pos.x += (Math.random() - 0.5) * 0.55;
    n.pos.z += (Math.random() - 0.5) * 0.55;
    n.drift = (Math.random() - 0.5) * 0.7;
    n.el.textContent = kind === 'heal' ? `+${value}` : String(value);
    n.el.className = 'dmg ' + kind;
    n.el.style.opacity = '1';
    n.el.style.transform = 'translate(-50%,-50%) scale(.6)';
  }

  function update(dt, cam) {
    // 全屏闪光
    if (flashT > 0) {
      flashT = Math.max(0, flashT - dt);
      const fk = flashDur > 0 ? flashT / flashDur : 0;
      flashEl.style.opacity = String(fk * fk * flashMax);
    } else if (flashEl.style.opacity !== '0') {
      flashEl.style.opacity = '0';
    }

    for (let i = timers.length - 1; i >= 0; i--) {
      timers[i].t -= dt;
      if (timers[i].t <= 0) {
        const fn = timers[i].fn;
        timers.splice(i, 1);
        fn();
      }
    }

    for (const s of sparkPool) {
      if (!s.alive) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.alive = false;
        s.mesh.visible = false;
        continue;
      }
      const k = s.life / s.max;
      s.vel.y -= s.grav * dt;
      if (s.drag) s.vel.multiplyScalar(Math.max(0, 1 - s.drag * dt));
      s.mesh.position.addScaledVector(s.vel, dt);
      s.mesh.material.opacity = Math.min(1, k * 1.6);
      s.mesh.scale.setScalar(s.size * (0.3 + k * 0.85));
    }

    for (const f of flashes) {
      if (!f.alive) continue;
      f.t += dt;
      const k = Math.min(1, f.t / f.dur);
      if (k >= 1) {
        f.alive = false;
        f.mesh.visible = false;
        continue;
      }
      const e = 1 - Math.pow(1 - k, 2.5);
      f.mesh.scale.setScalar(f.size * (0.35 + e * 0.85));
      f.mesh.material.opacity = (1 - k) * 0.95;
    }

    for (const s of shards) {
      if (!s.alive) continue;
      s.t += dt;
      const k = Math.min(1, s.t / s.dur);
      if (k >= 1) {
        s.alive = false;
        s.mesh.visible = false;
        continue;
      }
      s.mesh.position.addScaledVector(s.vel, dt);
      s.vel.y -= 4.5 * dt;
      s.vel.multiplyScalar(Math.max(0, 1 - 3.2 * dt));
      s.mesh.material.opacity = (1 - k) * 0.9;
      s.mesh.scale.x = s.len * (0.55 + k * 0.55);
    }

    for (const d of dusts) {
      if (!d.alive) continue;
      d.t += dt;
      const k = Math.min(1, d.t / d.dur);
      if (k >= 1) {
        d.alive = false;
        d.mesh.visible = false;
        continue;
      }
      d.mesh.position.addScaledVector(d.vel, dt);
      d.vel.multiplyScalar(Math.max(0, 1 - 2.2 * dt));
      d.mesh.scale.setScalar(d.size * (1 + k * 1.6));
      d.mesh.material.opacity = (1 - k) * 0.16;
    }

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.t += dt;
      const k = Math.min(1, r.t / r.dur);
      const e = 1 - Math.pow(1 - k, 3);
      r.mesh.scale.setScalar(r.size * (0.25 + e * 1.45));
      r.mesh.material.opacity = (1 - k) * (1 - k) * 0.9;
      if (k >= 1) {
        scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mesh.material.dispose();
        rings.splice(i, 1);
      }
    }

    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i];
      s.t += dt;
      const k = Math.min(1, s.t / s.dur);
      const inkK = Math.min(1, s.t / s.inkDur);
      const e = 1 - Math.pow(1 - Math.min(1, k / 0.55), 3);
      const grow = 0.86 + e * 0.2;
      // 每帧重新贴住镜头：镜头急转时剑气不会侧成一条线
      const camNow = cam || camera;
      s.group.quaternion.copy(camNow.quaternion);
      s.group.rotateZ(s.roll);
      s.group.scale.set(s.size * grow, s.size * (0.86 + e * 0.12), 1);

      const u = s.mat.uniforms;
      u.uTime.value += dt;
      u.uSweep.value = Math.min(1.08, 0.02 + k * 2.4);
      u.uErode.value = Math.max(0, (k - 0.5) / 0.5) * 0.92;
      u.uOpacity.value = Math.min(1, k * 14) * Math.pow(1 - k, 0.85);

      const iu = s.inkMat.uniforms;
      iu.uTime.value += dt;
      iu.uSweep.value = u.uSweep.value;
      iu.uErode.value = Math.max(0, (inkK - 0.45) / 0.55) * 0.9;
      iu.uOpacity.value = 0.55 * Math.min(1, inkK * 6) * (1 - inkK);

      if (s.coreMat) {
        const cu = s.coreMat.uniforms;
        cu.uTime.value += dt;
        cu.uSweep.value = u.uSweep.value;
        cu.uErode.value = Math.max(0, (k - 0.42) / 0.58) * 0.95;
        cu.uOpacity.value = Math.min(1, k * 16) * Math.pow(1 - k, 1.15) * 0.95;
      }

      if (inkK >= 1) {
        scene.remove(s.group);
        s.group.traverse((o) => {
          if (o.isMesh) {
            o.geometry.dispose();
            o.material.dispose();
          }
        });
        slashes.splice(i, 1);
      }
    }

    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i];
      w.t += dt;
      const k = Math.min(1, w.t / w.dur);
      const u = w.mat.uniforms;
      u.uTime.value += dt;
      u.uSweep.value = 1.08;
      u.uErode.value = Math.max(0, (k - 0.3) / 0.7) * 0.95;
      u.uOpacity.value = Math.min(1, w.t * 9) * Math.pow(Math.max(0, 1 - k), 0.7);

      const iu = w.inkMat.uniforms;
      iu.uTime.value += dt;
      iu.uSweep.value = 1.08;
      iu.uErode.value = Math.max(0, (k - 0.2) / 0.8) * 0.92;
      iu.uOpacity.value = 0.62 * Math.min(1, w.t * 6) * Math.pow(Math.max(0, 1 - k), 0.85);

      for (let j = 0; j < w.ghosts.length; j++) {
        const gu = w.ghosts[j].uniforms;
        gu.uTime.value += dt;
        gu.uSweep.value = 1.08;
        gu.uErode.value = Math.max(0, (k - 0.15) / 0.85) * 0.95;
        gu.uOpacity.value = (0.2 / (j + 1.5)) * Math.min(1, w.t * 8) * Math.max(0, 1 - k * 1.2);
      }

      if (w.coreMat) {
        const cu = w.coreMat.uniforms;
        cu.uTime.value += dt;
        cu.uSweep.value = 1.08;
        cu.uErode.value = Math.max(0, (k - 0.3) / 0.7) * 0.95;
        cu.uOpacity.value = 0.9 * Math.min(1, w.t * 10) * Math.pow(Math.max(0, 1 - k), 1.1);
      }
      if (w.tipMat) w.tipMat.opacity = 0.5 * Math.min(1, w.t * 12) * Math.max(0, 1 - k * 1.3);

      // 飞行尾迹：每隔一小段时间在月牙身后撒两点碎光
      w.trailT -= dt;
      if (w.trailT <= 0 && k < 0.9) {
        w.trailT = 0.032;
        const back = new THREE.Vector3(0, 0, -0.9).applyQuaternion(w.group.quaternion);
        const bp = w.group.position.clone().add(back);
        bp.x += (Math.random() - 0.5) * 0.9;
        bp.y += (Math.random() - 0.5) * 0.7;
        spark(bp, w.mat.uniforms.uColor.value.getHex(), 2, 1.4, 0.1, {
          grav: 0.4, life: 0.3, drag: 1.4,
        });
      }

      w.group.scale.setScalar(w.size * (0.94 + k * 0.18));
      if (k >= 1) {
        disposeGroup(w.group);
        waves.splice(i, 1);
      }
    }

    for (let i = falls.length - 1; i >= 0; i--) {
      const f = falls[i];
      f.t += dt;
      if (f.t < f.delay) continue;
      if (!f.landed) {
        const k = Math.min(1, (f.t - f.delay) / f.dur);
        const e = k * k;
        f.group.position.y = f.startY * (1 - e) + 0.05;
        f.group.rotation.z = f.tilt * k;
        if (f.t >= f.delay) {
          f.indMat.opacity = 0.18 + k * 0.5;
          f.ind.scale.setScalar(1.1 * f.size * (0.8 + k * 0.5));
        }
        if (k >= 1) {
          f.landed = true;
          f.fadeT = 0;
          if (f.onLand) f.onLand();
        }
      } else {
        f.fadeT += dt;
        const a = Math.max(0, 1 - f.fadeT / 0.24);
        f.bladeMat.opacity = a;
        f.glowMat.opacity = 0.22 * a;
        f.trailMat.opacity = 0.42 * a;
        f.indMat.opacity = 0.68 * a;
        if (f.fadeT >= 0.24) {
          scene.remove(f.ind);
          f.ind.geometry.dispose();
          f.indMat.dispose();
          disposeGroup(f.group);
          falls.splice(i, 1);
        }
      }
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.t += dt;
      const k = Math.min(1, s.t / s.dur);
      for (const r of s.meshes) {
        const kk = Math.max(0, Math.min(1, (k - r.delay) / (1 - r.delay)));
        const e = 1 - Math.pow(1 - kk, 3);
        r.mesh.scale.setScalar(s.size * r.width * (0.25 + e * 1.9));
        r.mat.opacity = (1 - kk) * (1 - kk) * r.base;
      }
      if (k >= 1) {
        disposeGroup(s.group);
        shockwaves.splice(i, 1);
      }
    }

    for (let i = cracks.length - 1; i >= 0; i--) {
      const c = cracks[i];
      c.t += dt;
      const k = Math.min(1, c.t / c.dur);
      // 先亮一下，再慢慢冷却成暗红
      c.mat.opacity = c.opacity * Math.min(1, (1 - k) * 2.6);
      if (k >= 1) {
        scene.remove(c.mesh);
        c.mesh.geometry.dispose();
        c.mat.dispose();
        cracks.splice(i, 1);
      }
    }

    for (let i = auras.length - 1; i >= 0; i--) {
      const a = auras[i];
      a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      a.mat.opacity = Math.min(1, a.t * 9) * Math.pow(1 - k, 1.3) * 0.8;
      const sc = 1 + k * 0.55;
      a.mesh.scale.x = sc;
      a.mesh.scale.z = sc;
      if (a.rise) {
        a.sparkT = (a.sparkT || 0) - dt;
        if (a.sparkT <= 0) {
          a.sparkT = 0.05;
          const ang = Math.random() * Math.PI * 2;
          const rr = a.size * (0.15 + Math.random() * 0.5);
          spark(
            new THREE.Vector3(a.mesh.position.x + Math.cos(ang) * rr, a.y + 0.1, a.mesh.position.z + Math.sin(ang) * rr),
            a.mat.color.getHex(), 1, 1.4, 0.12,
            { grav: -1.6, life: 0.42, up: 0.6 }
          );
        }
      }
      if (k >= 1) {
        scene.remove(a.mesh);
        a.mesh.geometry.dispose();
        a.mat.dispose();
        auras.splice(i, 1);
      }
    }

    for (let i = cuts.length - 1; i >= 0; i--) {
      const c = cuts[i];
      c.t += dt;
      const k = Math.min(1, c.t / c.dur);
      c.mesh.scale.set(c.size * (0.7 + k * 0.7), c.size * 0.1 * (1 - k * 0.55), 1);
      c.mat.opacity = (1 - k) * 0.95;
      if (k >= 1) {
        scene.remove(c.mesh);
        c.mat.dispose();
        cuts.splice(i, 1);
      }
    }

    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      b.t += dt;
      const k = Math.min(1, b.t / b.dur);
      b.mesh.material.opacity = (1 - k) * 0.85;
      b.mesh.scale.x = b.mesh.scale.z = 1 - k * 0.6;
      if (k >= 1) {
        scene.remove(b.mesh);
        b.mesh.geometry.dispose();
        b.mesh.material.dispose();
        beams.splice(i, 1);
      }
    }

    for (const n of numbers) {
      if (!n.alive) continue;
      n.life -= dt;
      if (n.life <= 0) {
        n.alive = false;
        n.el.style.opacity = '0';
        continue;
      }
      const k = n.life / n.max;
      n.pos.y += dt * 1.15;
      n.pos.x += n.drift * dt;
      const p = n.pos.clone().project(cam);
      if (p.z > 1) {
        n.el.style.opacity = '0';
        continue;
      }
      const x = (p.x * 0.5 + 0.5) * innerWidth;
      const y = (-p.y * 0.5 + 0.5) * innerHeight;
      const grow = k > 0.86 ? 1.3 - (k - 0.86) * 2.0 : 1;
      n.el.style.left = x + 'px';
      n.el.style.top = y + 'px';
      n.el.style.opacity = String(Math.min(1, k * 2.4));
      n.el.style.transform = `translate(-50%,-50%) scale(${grow.toFixed(2)})`;
    }
  }

  function clearWorld() {
    for (const r of rings) {
      scene.remove(r.mesh);
      r.mesh.geometry.dispose();
      r.mesh.material.dispose();
    }
    for (const s of slashes) {
      scene.remove(s.group);
      s.group.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
    }
    for (const b of beams) {
      scene.remove(b.mesh);
      b.mesh.geometry.dispose();
      b.mesh.material.dispose();
    }
    for (const w of waves) disposeGroup(w.group);
    for (const f of falls) {
      scene.remove(f.ind);
      f.ind.geometry.dispose();
      f.indMat.dispose();
      disposeGroup(f.group);
    }
    for (const s of shockwaves) disposeGroup(s.group);
    for (const c of cracks) {
      scene.remove(c.mesh);
      c.mesh.geometry.dispose();
      c.mat.dispose();
    }
    for (const a of auras) {
      scene.remove(a.mesh);
      a.mesh.geometry.dispose();
      a.mat.dispose();
    }
    for (const c of cuts) {
      scene.remove(c.mesh);
      c.mat.dispose();
    }
    rings.length = 0;
    slashes.length = 0;
    beams.length = 0;
    waves.length = 0;
    falls.length = 0;
    shockwaves.length = 0;
    cracks.length = 0;
    auras.length = 0;
    cuts.length = 0;
    timers.length = 0;
    flashT = 0;
    flashEl.style.opacity = '0';
    for (const f of flashes) {
      f.alive = false;
      f.mesh.visible = false;
    }
    for (const s of shards) {
      s.alive = false;
      s.mesh.visible = false;
    }
    for (const d of dusts) {
      d.alive = false;
      d.mesh.visible = false;
    }
    // 火花是复用池，不清掉会跨层残留成一片金点
    for (const s of sparkPool) {
      s.alive = false;
      s.mesh.visible = false;
    }
    for (const n of numbers) {
      n.alive = false;
      n.el.style.opacity = '0';
    }
  }

  return {
    spark,
    ring,
    slash,
    beam,
    qiWave,
    killWave,
    fallingSword,
    shardBurst,
    impact,
    shockwave,
    crack,
    aura,
    cut,
    after,
    screenFlash,
    damageNumber,
    update,
    clearWorld,
    glowTex,
    slashTex: glowTex,
    debugState: () => ({
      waves: waves.map((w) => ({ t: +w.t.toFixed(2), z: +w.group.position.z.toFixed(2) })),
      falls: falls.map((f) => ({
        t: +f.t.toFixed(2),
        y: +f.group.position.y.toFixed(2),
        x: +f.group.position.x.toFixed(2),
        z: +f.group.position.z.toFixed(2),
        vis: f.group.visible,
        kids: f.group.children.length,
      })),
    }),
  };
}
