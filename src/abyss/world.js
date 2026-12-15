import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { getModel, getModelMesh, fitModel } from './assets.js';

export const ARENA_R = 19.2;

/* 最后一道“胶片”：颗粒、边缘色散、暗角，把干净的 3D 画面压旧 */
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 0.022 },
    uVig: { value: 0.34 },
    uTone: { value: 0 },
    uAberration: { value: 0.0012 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uVig;
    uniform float uTone;
    uniform float uAberration;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    void main() {
      vec2 uv = vUv;
      vec2 d = uv - 0.5;
      float r2 = dot(d, d);
      vec2 off = d * uAberration * (0.35 + r2 * 2.6);
      vec3 col;
      col.r = texture2D(tDiffuse, uv + off).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - off).b;

      float vig = smoothstep(0.86, 0.10, r2 * 1.28);
      col *= mix(1.0, vig, uVig);

      // 深层暗部压一点紫红，和场景色调同一口气
      col.r += uTone * 0.0045;
      col.g -= uTone * 0.0015;
      col.b -= uTone * 0.0010;

      float n = hash(gl_FragCoord.xy + fract(uTime) * 213.0);
      col += (n - 0.5) * uGrain;

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};

function tex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function rnd(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function stoneTexture() {
  return tex(1024, 1024, (g, w, h) => {
    const r = rnd(7);
    g.fillStyle = '#15171d';
    g.fillRect(0, 0, w, h);
    // 大块石面
    for (let i = 0; i < 900; i++) {
      const x = r() * w;
      const y = r() * h;
      const s = 18 + r() * 90;
      const v = 18 + r() * 16;
      g.fillStyle = `rgba(${v},${v + 2},${v + 6},${0.15 + r() * 0.25})`;
      g.beginPath();
      g.ellipse(x, y, s, s * (0.45 + r() * 0.6), r() * 6.28, 0, 6.28);
      g.fill();
    }
    // 裂纹
    for (let i = 0; i < 26; i++) {
      let x = r() * w;
      let y = r() * h;
      g.strokeStyle = `rgba(4,5,8,${0.35 + r() * 0.45})`;
      g.lineWidth = 1 + r() * 2.6;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 14; k++) {
        x += (r() - 0.5) * 70;
        y += (r() - 0.5) * 70;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // 边缘的暗红沁色
    for (let i = 0; i < 40; i++) {
      const x = r() * w;
      const y = r() * h;
      const rad = 40 + r() * 120;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(120,26,26,.16)');
      gr.addColorStop(1, 'rgba(120,26,26,0)');
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // 细颗粒
    for (let i = 0; i < 24000; i++) {
      const v = 12 + r() * 40;
      g.fillStyle = `rgba(${v},${v},${v + 3},.22)`;
      g.fillRect(r() * w, r() * h, 1.4, 1.4);
    }
  });
}

function runeTexture() {
  return tex(2048, 2048, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const c = w / 2;
    const gold = 'rgba(232,184,104,1)';
    g.strokeStyle = gold;
    g.fillStyle = gold;

    const circles = [0.49, 0.455, 0.36, 0.355, 0.25];
    circles.forEach((k, i) => {
      g.lineWidth = i < 2 ? 5 : 2.5;
      g.globalAlpha = i < 2 ? 0.85 : 0.55;
      g.beginPath();
      g.arc(c, c, w * k, 0, Math.PI * 2);
      g.stroke();
    });

    // 八向刻度
    g.globalAlpha = 0.8;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const long = i % 8 === 0;
      const r1 = w * 0.455;
      const r2 = w * (long ? 0.405 : 0.432);
      g.lineWidth = long ? 4 : 1.6;
      g.beginPath();
      g.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
      g.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2);
      g.stroke();
    }

    // 卦符：乾坤震巽坎离艮兑
    const glyphs = '乾坤震巽坎离艮兑';
    g.font = `${Math.round(w * 0.052)}px "Lingxu Serif","Songti SC","STSong","SimSun",serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.globalAlpha = 0.95;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const rr = w * 0.408;
      g.save();
      g.translate(c + Math.cos(a) * rr, c + Math.sin(a) * rr);
      g.rotate(a + Math.PI / 2);
      g.fillText(glyphs[i], 0, 0);
      g.restore();
    }

    // 内圈小符
    g.globalAlpha = 0.45;
    g.font = `${Math.round(w * 0.026)}px "Lingxu Serif","Songti SC","STSong","SimSun",serif`;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const rr = w * 0.30;
      g.fillText('灵', c + Math.cos(a) * rr, c + Math.sin(a) * rr);
    }

    // 中心剑阵
    g.globalAlpha = 0.5;
    g.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath();
      g.moveTo(c + Math.cos(a) * w * 0.05, c + Math.sin(a) * w * 0.05);
      g.lineTo(c + Math.cos(a) * w * 0.235, c + Math.sin(a) * w * 0.235);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

function softTexture() {
  return tex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(160,190,255,.20)');
    gr.addColorStop(0.55, 'rgba(120,150,220,.08)');
    gr.addColorStop(1, 'rgba(60,80,140,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
}

/* 夜空：深蓝穹顶 → 地平线余烬 → 血月方向的一层薄云 */
function skyTexture() {
  return tex(2048, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0.0, '#020409');
    gr.addColorStop(0.28, '#050a15');
    gr.addColorStop(0.46, '#0a1122');
    gr.addColorStop(0.55, '#111a30');
    gr.addColorStop(0.62, '#1d2138');
    gr.addColorStop(0.69, '#382433');
    gr.addColorStop(0.75, '#55292b');
    gr.addColorStop(0.82, '#2a1218');
    gr.addColorStop(1.0, '#07050a');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // 星
    const r = rnd(4242);
    for (let i = 0; i < 1500; i++) {
      const x = r() * w;
      const y = r() * h * 0.58;
      const a = 0.08 + r() * 0.7;
      const s = r() < 0.945 ? 1 : 2;
      g.fillStyle = `rgba(196,216,255,${a})`;
      g.fillRect(x, y, s, s);
    }

    // 银河一样的斜向薄云
    g.save();
    g.translate(w * 0.52, h * 0.24);
    g.rotate(-0.36);
    const neb = g.createLinearGradient(0, -160, 0, 160);
    neb.addColorStop(0, 'rgba(80,96,150,0)');
    neb.addColorStop(0.48, 'rgba(96,110,168,.075)');
    neb.addColorStop(0.55, 'rgba(152,142,176,.055)');
    neb.addColorStop(1, 'rgba(70,80,130,0)');
    g.fillStyle = neb;
    g.fillRect(-w * 0.62, -150, w * 1.24, 300);
    g.restore();

    // 地平线附近的血月云带
    const hz = g.createLinearGradient(0, h * 0.56, 0, h * 0.78);
    hz.addColorStop(0, 'rgba(120,56,44,0)');
    hz.addColorStop(0.52, 'rgba(138,62,44,.30)');
    hz.addColorStop(1, 'rgba(60,24,22,0)');
    g.fillStyle = hz;
    g.fillRect(0, h * 0.55, w, h * 0.26);

    const rr = rnd(9911);
    for (let i = 0; i < 34; i++) {
      const x = rr() * w;
      const y = h * (0.55 + rr() * 0.18);
      const rad = 60 + rr() * 220;
      const cl = g.createRadialGradient(x, y, 0, x, y, rad);
      cl.addColorStop(0, `rgba(126,74,68,${0.03 + rr() * 0.06})`);
      cl.addColorStop(0.6, `rgba(92,54,56,${0.02 + rr() * 0.04})`);
      cl.addColorStop(1, 'rgba(60,36,40,0)');
      g.fillStyle = cl;
      g.fillRect(x - rad, y - rad * 0.4, rad * 2, rad * 0.8);
    }
  });
}

/* 远山：整数频率的正弦叠加，左右无缝 */
function ridgeTexture(seed, base, color, rimColor) {
  return tex(2048, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const p = [seed * 0.73, seed * 1.91, seed * 3.13];
    const ridge = (u) =>
      h * base +
      h * Math.sin(u * Math.PI * 2 * 3 + p[0]) * 0.1 +
      h * Math.sin(u * Math.PI * 2 * 7 + p[1]) * 0.055 +
      h * Math.sin(u * Math.PI * 2 * 17 + p[2]) * 0.022;

    g.beginPath();
    g.moveTo(0, h);
    for (let i = 0; i <= w; i += 3) g.lineTo(i, ridge(i / w));
    g.lineTo(w, h);
    g.closePath();
    g.fillStyle = color;
    g.fill();

    // 山脊的一线冷光：很淡，只在最高的那几段
    g.beginPath();
    for (let i = 0; i <= w; i += 3) {
      const y = ridge(i / w);
      if (i === 0) g.moveTo(i, y);
      else g.lineTo(i, y);
    }
    g.strokeStyle = rimColor;
    g.globalAlpha = 0.1;
    g.lineWidth = 1.6;
    g.stroke();
    g.globalAlpha = 1;

    // 山脚的雾，把山和云海接起来
    const haze = g.createLinearGradient(0, h * 0.7, 0, h);
    haze.addColorStop(0, 'rgba(0,0,0,0)');
    haze.addColorStop(1, 'rgba(8,11,20,.7)');
    g.fillStyle = haze;
    g.fillRect(0, h * 0.68, w, h * 0.32);
  });
}

/* 云海：多团柔光的叠加，用于平台外的低云 */
function cloudTexture() {
  return tex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = rnd(9091);
    for (let i = 0; i < 30; i++) {
      const x = w * (0.12 + r() * 0.76);
      const y = h * (0.34 + r() * 0.38);
      const rad = 36 + r() * 96;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(206,216,240,${0.10 + r() * 0.16})`);
      gr.addColorStop(0.5, `rgba(150,164,198,${0.05 + r() * 0.09})`);
      gr.addColorStop(1, 'rgba(80,92,126,0)');
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  });
}

/* 地裂：中心向外炸开的黑色裂缝，压一层暗红余光 */
function crackTexture() {
  return tex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const c = w / 2;
    const r = rnd(1717);
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2;
      let x = c + Math.cos(a) * 8;
      let y = c + Math.sin(a) * 8;
      let ang = a;
      g.beginPath();
      g.moveTo(x, y);
      const seg = 5 + Math.floor(r() * 5);
      for (let k = 0; k < seg; k++) {
        ang += (r() - 0.5) * 0.7;
        const len = 14 + r() * 30;
        x += Math.cos(ang) * len;
        y += Math.sin(ang) * len;
        g.lineTo(x, y);
      }
      g.strokeStyle = `rgba(6,6,9,${0.55 + r() * 0.4})`;
      g.lineWidth = 1.5 + r() * 3.5;
      g.stroke();
    }
    // 裂缝里的余烬
    for (let i = 0; i < 18; i++) {
      const a = r() * Math.PI * 2;
      const d = 20 + r() * 190;
      const x = c + Math.cos(a) * d;
      const y = c + Math.sin(a) * d;
      const gr = g.createRadialGradient(x, y, 0, x, y, 10 + r() * 26);
      gr.addColorStop(0, `rgba(255,120,52,${0.22 + r() * 0.3})`);
      gr.addColorStop(1, 'rgba(255,80,30,0)');
      g.fillStyle = gr;
      g.fillRect(x - 40, y - 40, 80, 80);
    }
  });
}

export function createWorld(renderer) {
  const qs = new URLSearchParams(location.search);
  const nofx = qs.get('nofx') === '1';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070c);
  scene.fog = new THREE.FogExp2(0x080b14, 0.0145);

  const camera = new THREE.PerspectiveCamera(56, innerWidth / innerHeight, 0.1, 520);
  camera.position.set(0, 4.5, 9);

  /* ---------------- 光 ---------------- */
  const hemi = new THREE.HemisphereLight(0x4a5f8c, 0x120a08, 1.05);
  scene.add(hemi);
  const moonLight = new THREE.DirectionalLight(0xbdd2ff, 2.35);
  moonLight.position.set(-24, 38, -10);
  scene.add(moonLight);

  const rim = new THREE.DirectionalLight(0xff5a4a, 1.15);
  rim.position.set(10, 7, -26);
  scene.add(rim);

  // 正面暖补光：让主角和敌人从冷色背景里立起来，不靠纯发光描边
  const fillLight = new THREE.DirectionalLight(0xffa46a, 0.55);
  fillLight.position.set(16, 9, 22);
  scene.add(fillLight);

  const centerGlow = new THREE.PointLight(0xffc06a, 16, 22, 2);
  centerGlow.position.set(0, 2.2, 0);
  scene.add(centerGlow);

  // 头顶的一盏柔和顶光：把台面中心照成一个小小的“舞台”
  const centerSpot = new THREE.SpotLight(0xffe2b8, 42, 46, 0.82, 0.95, 1.7);
  centerSpot.position.set(0, 21, 6);
  centerSpot.target.position.set(0, 0, 0);
  scene.add(centerSpot);
  scene.add(centerSpot.target);

  const bossGlow = new THREE.PointLight(0xff2e2e, 0, 30, 2);
  bossGlow.position.set(0, 4, -12);
  scene.add(bossGlow);

  /* ---------------- 天幕 / 远山 / 云海 ---------------- */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(300, 48, 32),
    new THREE.MeshBasicMaterial({
      map: skyTexture(),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    })
  );
  sky.renderOrder = -10;
  scene.add(sky);

  /* 环境探针：与后山秘境同一基线。天空球烘 256² PMREM，材质 envMapIntensity 统一 0.5。
     心渊的色调随层数变化，所以 setDepthTone 里改完天空颜色要重烘一次。 */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envProbeScene = new THREE.Scene();
  envProbeScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), sky.material));
  let envRT = null;
  function bakeEnv() {
    const rt = pmrem.fromScene(envProbeScene, 0.04, 0.1, 100, { size: 256 });
    if (envRT) envRT.dispose();
    envRT = rt;
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.5;
  }
  bakeEnv();

  // 两层远山：近处深蓝带一线冷光，远处更淡更雾
  const ridgeMats = [];
  const ridges = [
    { radius: 104, height: 58, y: 20, seed: 3.7, base: 0.5, color: '#03050a', rim: 'rgba(120,152,204,.5)' },
    { radius: 150, height: 76, y: 27, seed: 8.2, base: 0.52, color: '#060a12', rim: 'rgba(130,145,180,.32)' },
  ];
  for (const m of ridges) {
    const mat = new THREE.MeshBasicMaterial({
      map: ridgeTexture(m.seed, m.base, m.color, m.rim),
      transparent: true,
      side: THREE.DoubleSide,
      fog: false,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(m.radius, m.radius, m.height, 72, 1, true),
      mat
    );
    mesh.position.y = m.y;
    mesh.renderOrder = -8;
    scene.add(mesh);
    ridgeMats.push(mat);
  }

  // 云海：平台下方与边缘的低云，慢慢漂移
  const cloudTex = cloudTexture();
  const cloudMats = [];
  const cloudGroup = new THREE.Group();
  scene.add(cloudGroup);
  const cRnd = rnd(6161);
  for (let i = 0; i < 30; i++) {
    const mat = new THREE.SpriteMaterial({
      map: cloudTex,
      color: i % 3 === 0 ? 0x8f7d8c : 0x8090b4,
      transparent: true,
      opacity: 0.10 + cRnd() * 0.16,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const s = new THREE.Sprite(mat);
    const a = cRnd() * Math.PI * 2;
    const rad = 24 + cRnd() * 58;
    const sc = 30 + cRnd() * 52;
    s.position.set(Math.cos(a) * rad, -5.2 + cRnd() * 4.6, Math.sin(a) * rad);
    s.scale.set(sc, sc * (0.42 + cRnd() * 0.2), 1);
    s.userData = { phase: cRnd() * 6.28, speed: 0.05 + cRnd() * 0.08, baseY: s.position.y };
    cloudGroup.add(s);
    cloudMats.push(mat);
  }

  // 平台底部的断崖，避免看起来像一块悬空的圆饼
  const cliffMat = new THREE.MeshStandardMaterial({ color: 0x0d1018, roughness: 1, metalness: 0.06 });
  const cliff = new THREE.Mesh(new THREE.CylinderGeometry(ARENA_R + 1.4, 11, 17, 48, 4, false), cliffMat);
  cliff.position.y = -9.8;
  scene.add(cliff);
  const cragRnd = rnd(818);
  for (let i = 0; i < 26; i++) {
    const a = cRnd() * Math.PI * 2;
    const rad = ARENA_R - 1 + cRnd() * 3;
    const s = 1.2 + cragRnd() * 3.4;
    const crag = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), cliffMat);
    crag.position.set(Math.cos(a) * rad, -2 - cragRnd() * 10, Math.sin(a) * rad);
    crag.scale.y = 1.4 + cragRnd();
    crag.rotation.set(cragRnd() * 3, cragRnd() * 3, cragRnd() * 3);
    scene.add(crag);
  }

  /* ---------------- 地面 ---------------- */
  const floorMat = new THREE.MeshStandardMaterial({
    map: stoneTexture(),
    color: 0xb9bec9,
    roughness: 0.9,
    metalness: 0.1,
  });
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(ARENA_R + 0.8, ARENA_R + 2.6, 2.4, 96, 3),
    floorMat
  );
  floor.position.y = -1.2;
  scene.add(floor);

  // 台面边缘的一圈碎石
  const r0 = rnd(31);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 1 });
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2 + r0() * 0.02;
    const rad = ARENA_R + 0.2 + r0() * 2.2;
    const s = 0.22 + r0() * 0.8;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rimMat);
    rock.position.set(Math.cos(a) * rad, -0.25 + r0() * 0.45, Math.sin(a) * rad);
    rock.rotation.set(r0() * 3, r0() * 3, r0() * 3);
    rock.scale.y = 0.5 + r0() * 0.5;
    scene.add(rock);
  }

  const rune = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA_R * 2.02, ARENA_R * 2.02),
    new THREE.MeshBasicMaterial({
      map: runeTexture(),
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0xffcf8a,
    })
  );
  rune.rotation.x = -Math.PI / 2;
  rune.position.y = 0.012;
  scene.add(rune);

  // 剑阵内圈的第二层符，反向转，增加层次
  const rune2 = new THREE.Mesh(
    new THREE.RingGeometry(4.6, 5.2, 96),
    new THREE.MeshBasicMaterial({
      color: 0xffb45e,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  rune2.rotation.x = -Math.PI / 2;
  rune2.position.y = 0.02;
  scene.add(rune2);

  // 金色嵌线：两道环，把比武台的中心和外圈分开
  const inlayMat = new THREE.MeshStandardMaterial({
    color: 0x8a6a3c,
    emissive: 0x3a220c,
    emissiveIntensity: 1.1,
    roughness: 0.4,
    metalness: 0.8,
  });
  for (const [r0, r1] of [[17.15, 17.38], [7.35, 7.54]]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 160), inlayMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.018;
    scene.add(ring);
  }

  // 地裂：一道从中心散开的大裂缝，平时只是暗色，技能命中时会亮一层
  const crackTex = crackTexture();
  const crack = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshBasicMaterial({
      map: crackTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  crack.rotation.x = -Math.PI / 2;
  crack.position.y = 0.011;
  scene.add(crack);

  // Boss 二相：地裂会被“重新撕开”，叠一层加色红纹
  const phaseScar = new THREE.Mesh(
    new THREE.PlaneGeometry(27, 27),
    new THREE.MeshBasicMaterial({
      map: crackTex,
      transparent: true,
      opacity: 0,
      color: 0xff3a22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  phaseScar.rotation.x = -Math.PI / 2;
  phaseScar.position.y = 0.013;
  scene.add(phaseScar);

  // 外圈的断栏：有缺口、有高低，边界不再是一圈均匀的发光墙
  const railMat = new THREE.MeshStandardMaterial({ color: 0x1a1e28, roughness: 0.94, metalness: 0.12 });
  const railRnd = rnd(420);
  for (let i = 0; i < 44; i++) {
    if (railRnd() < 0.26) continue;
    const a = (i / 44) * Math.PI * 2;
    const h = 0.5 + railRnd() * 0.42;
    const w = 1.1 + railRnd() * 0.6;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.56), railMat);
    seg.position.set(Math.cos(a) * (ARENA_R + 0.5), h / 2 - 0.06, Math.sin(a) * (ARENA_R + 0.5));
    seg.rotation.y = -a - Math.PI / 2;
    seg.rotation.z = (railRnd() - 0.5) * 0.12;
    seg.rotation.x = (railRnd() - 0.5) * 0.1;
    scene.add(seg);
    if (railRnd() < 0.3) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 0.9), railMat);
      block.position.set(Math.cos(a + 0.08) * (ARENA_R + 1.5), 0.12, Math.sin(a + 0.08) * (ARENA_R + 1.5));
      block.rotation.y = -a + railRnd();
      scene.add(block);
    }
  }

  /* ---------------- 巨型残剑 ---------------- */
  const metal = new THREE.MeshStandardMaterial({ color: 0x1d2029, roughness: 0.52, metalness: 0.72 });
  const edge = new THREE.MeshStandardMaterial({
    color: 0x1a1f2b,
    roughness: 0.38,
    metalness: 0.82,
    emissive: 0x233249,
    emissiveIntensity: 0.38,
  });
  const swordRnd = rnd(99);
  const bossBlades = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.35;
    const rad = ARENA_R - 2.2 - swordRnd() * 3.4;
    const h = 4.6 + swordRnd() * 7.5;
    const g = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, 0.12), edge);
    blade.position.y = h / 2;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 0.22), metal);
    guard.position.y = 0.5;
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.25, 6), metal);
    hilt.position.y = -0.2;
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), metal);
    pommel.position.y = -0.85;
    g.add(blade, guard, hilt, pommel);
    g.position.set(Math.cos(a) * rad, 0.25, Math.sin(a) * rad);
    g.rotation.set((swordRnd() - 0.5) * 0.5, swordRnd() * 6.28, (swordRnd() - 0.5) * 0.65);
    scene.add(g);
    bossBlades.push(blade);
  }

  // Boss 二相从地底顶出的血色残剑，围成一圈把比武台封死
  const phaseSpikes = [];
  const spikeMat = new THREE.MeshStandardMaterial({
    color: 0x240c12,
    emissive: 0xff2a18,
    emissiveIntensity: 0.3,
    roughness: 0.66,
    metalness: 0.35,
  });
  {
    const srnd = rnd(731);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.12;
      const h = 2.4 + srnd() * 3.4;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.34 + srnd() * 0.42, h, 5), spikeMat);
      spike.position.set(Math.cos(a) * (ARENA_R - 1.2), -h * 0.6, Math.sin(a) * (ARENA_R - 1.2));
      spike.rotation.z = (srnd() - 0.5) * 0.35;
      spike.rotation.x = (srnd() - 0.5) * 0.28;
      spike.userData = { baseY: -h * 0.6, upY: h * 0.32, phase: srnd() * 6.28 };
      scene.add(spike);
      phaseSpikes.push(spike);
    }
  }

  // 插在台面上的残剑：给近景一点“剑冢”的细节
  const stumpRnd = rnd(616);
  for (let i = 0; i < 7; i++) {
    const a = stumpRnd() * Math.PI * 2;
    const rad = 11 + stumpRnd() * 6.2;
    const h = 1.1 + stumpRnd() * 1.6;
    const g = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, h, 0.04), edge);
    blade.position.y = h / 2;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.12), metal);
    guard.position.y = 0.08;
    g.add(blade, guard);
    g.position.set(Math.cos(a) * rad, -0.05, Math.sin(a) * rad);
    g.rotation.set((stumpRnd() - 0.5) * 0.55, stumpRnd() * 6.28, (stumpRnd() - 0.5) * 0.5);
    scene.add(g);
  }

  /* ---------------- 断柱 ---------------- */
  const proceduralPillars = [];
  const pillarRnd = rnd(123);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.7;
    const rad = ARENA_R - 1.4;
    const hh = 2.4 + pillarRnd() * 4.2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.9, hh, 7), metal);
    p.position.set(Math.cos(a) * rad, hh / 2 - 0.1, Math.sin(a) * rad);
    p.rotation.z = (pillarRnd() - 0.5) * 0.22;
    p.rotation.x = (pillarRnd() - 0.5) * 0.18;
    scene.add(p);
    proceduralPillars.push(p);
    // 柱顶残火
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 1.3), metal);
    cap.position.copy(p.position);
    cap.position.y = hh + 0.05;
    cap.rotation.copy(p.rotation);
    scene.add(cap);
    proceduralPillars.push(cap);
  }

  /* ---------------- 北面的残破山门 ---------------- */
  const gate = new THREE.Group();
  const gMat = new THREE.MeshStandardMaterial({ color: 0x2a1c1a, roughness: 0.9, metalness: 0.08 });
  for (const x of [-5.4, 5.4]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.05, 10, 1.05), gMat);
    col.position.set(x, 5, 0);
    col.rotation.z = x > 0 ? -0.04 : 0.05;
    gate.add(col);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.8, 1.3), gMat);
  beam.position.y = 9.4;
  beam.rotation.z = 0.018;
  gate.add(beam);
  const beam2 = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.42, 1.1), gMat);
  beam2.position.y = 7.4;
  gate.add(beam2);
  // 门楣上的血字
  const plaqueTex = tex(512, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.font = '84px "Lingxu Serif","Songti SC","STSong","SimSun",serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = '#ff3a2a';
    g.shadowBlur = 22;
    g.fillStyle = '#ff6a4a';
    g.fillText('心 淵', w / 2, h / 2 + 4);
  });
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.15),
    new THREE.MeshBasicMaterial({
      map: plaqueTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  plaque.position.set(0, 8.5, 0.68);
  gate.add(plaque);
  gate.position.set(0, 0, -ARENA_R - 1.5);
  scene.add(gate);

  // 山门下的两盏残灯：暖色点光是全场唯一的暖焦点，也把门洞从冷雾里拉出来
  const gateLight = new THREE.PointLight(0xff8a4e, 9, 32, 2);
  gateLight.position.set(0, 6.4, -ARENA_R + 0.8);
  scene.add(gateLight);
  const gateLampGlow = [];
  for (const x of [-4.6, 4.6]) {
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: softTexture(),
        color: 0xffb070,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    glow.position.set(x, 7.1, -ARENA_R + 0.6);
    glow.scale.setScalar(2.6);
    scene.add(glow);
    gateLampGlow.push(glow);
  }

  /* ---------------- 漂浮的碎石 ---------------- */
  const floaters = [];
  const fRnd = rnd(555);
  for (let i = 0; i < 18; i++) {
    const a = fRnd() * Math.PI * 2;
    const rad = ARENA_R + 3 + fRnd() * 14;
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.4 + fRnd() * 1.5, 0),
      new THREE.MeshStandardMaterial({
        color: 0x252a37,
        roughness: 0.95,
        metalness: 0.06,
        emissive: 0x05080e,
        emissiveIntensity: 1,
      })
    );
    const y = 1 + fRnd() * 12;
    m.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    m.userData = { y, phase: fRnd() * 6.28, speed: 0.3 + fRnd() * 0.5 };
    scene.add(m);
    floaters.push(m);
  }

  /* ---------------- 血月与星 ---------------- */
  // 血月做成带光晕的贴片，叠在远山之前，保证任何机位都能看到
  const moonTex = tex(512, 512, (g, w, h) => {
    const c = w / 2;
    const glow = g.createRadialGradient(c, c, w * 0.1, c, c, w * 0.5);
    glow.addColorStop(0, 'rgba(255,120,92,.5)');
    glow.addColorStop(0.3, 'rgba(220,80,64,.18)');
    glow.addColorStop(1, 'rgba(180,50,40,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    const disc = g.createRadialGradient(c - w * 0.06, c - w * 0.07, w * 0.02, c, c, w * 0.22);
    disc.addColorStop(0, '#ffe0c8');
    disc.addColorStop(0.42, '#f2a086');
    disc.addColorStop(0.82, '#c85a4e');
    disc.addColorStop(1, '#9a3a34');
    g.fillStyle = disc;
    g.beginPath();
    g.arc(c, c, w * 0.22, 0, Math.PI * 2);
    g.fill();
    const r = rnd(313);
    for (let i = 0; i < 24; i++) {
      const a = r() * Math.PI * 2;
      const d = r() * w * 0.18;
      const rad = w * (0.015 + r() * 0.04);
      g.fillStyle = `rgba(120,40,36,${0.05 + r() * 0.12})`;
      g.beginPath();
      g.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, rad, 0, Math.PI * 2);
      g.fill();
    }
  });
  const moonPos = new THREE.Vector3(-28, 26, -98);
  const moon = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: moonTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      fog: false,
    })
  );
  moon.position.copy(moonPos);
  moon.scale.setScalar(25);
  moon.renderOrder = -7;
  scene.add(moon);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softTexture(),
      color: 0xff6a5a,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  halo.scale.setScalar(105);
  halo.position.copy(moonPos);
  halo.renderOrder = -7;
  scene.add(halo);

  // 几道从月轮斜落的光柱，给远景一点纵深，也让山门有被“打亮”的理由
  const rayTex = tex(128, 512, (g, w, h) => {
    const lg = g.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, 'rgba(210,228,255,0.5)');
    lg.addColorStop(0.35, 'rgba(170,198,246,0.16)');
    lg.addColorStop(1, 'rgba(150,178,236,0)');
    g.fillStyle = lg;
    g.fillRect(0, 0, w, h);
    const hg = g.createLinearGradient(0, 0, w, 0);
    hg.addColorStop(0, 'rgba(255,255,255,0)');
    hg.addColorStop(0.5, 'rgba(255,255,255,1)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = hg;
    g.fillRect(0, 0, w, h);
  });
  const moonRays = [];
  const rRnd = rnd(515);
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.SpriteMaterial({
      map: rayTex,
      color: i % 2 ? 0xbfd4ff : 0x9fb6e8,
      transparent: true,
      opacity: 0.045 + rRnd() * 0.045,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      rotation: (rRnd() - 0.5) * 0.2,
    });
    const ray = new THREE.Sprite(mat);
    ray.position.set(moonPos.x + (rRnd() - 0.5) * 26, moonPos.y - 28 - rRnd() * 12, moonPos.z + 6 + rRnd() * 8);
    ray.scale.set(6 + rRnd() * 7, 70 + rRnd() * 34, 1);
    ray.renderOrder = -6;
    ray.userData.base = mat.opacity;
    scene.add(ray);
    moonRays.push(ray);
  }

  const starGeo = new THREE.BufferGeometry();
  const starCount = 700;
  const starPos = new Float32Array(starCount * 3);
  const sRnd = rnd(777);
  for (let i = 0; i < starCount; i++) {
    const a = sRnd() * Math.PI * 2;
    const b = sRnd() * Math.PI * 0.48;
    const rr = 150 + sRnd() * 60;
    starPos[i * 3] = Math.cos(a) * Math.cos(b) * rr;
    starPos[i * 3 + 1] = 18 + Math.sin(b) * rr;
    starPos[i * 3 + 2] = Math.sin(a) * Math.cos(b) * rr;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0x9fb6d8, size: 0.7, transparent: true, opacity: 0.65, depthWrite: false })
  );
  scene.add(stars);

  /* ---------------- 灰烬粒子 ---------------- */
  const emberCount = 140;
  const emberGeo = new THREE.BufferGeometry();
  const emberPos = new Float32Array(emberCount * 3);
  const emberSeed = new Float32Array(emberCount);
  const eRnd = rnd(2024);
  for (let i = 0; i < emberCount; i++) {
    const a = eRnd() * Math.PI * 2;
    const rad = eRnd() * (ARENA_R + 4);
    emberPos[i * 3] = Math.cos(a) * rad;
    emberPos[i * 3 + 1] = eRnd() * 14;
    emberPos[i * 3 + 2] = Math.sin(a) * rad;
    emberSeed[i] = eRnd() * 6.28;
  }
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberTex = tex(64, 64, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, 'rgba(255,240,210,1)');
    r.addColorStop(0.35, 'rgba(255,170,90,.75)');
    r.addColorStop(1, 'rgba(255,90,30,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
  });
  const embers = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({
      map: emberTex,
      color: 0xffb070,
      size: 0.2,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  scene.add(embers);

  /* ---------------- 低雾 ---------------- */
  const mists = [];
  const mistTex = softTexture();
  // 台面上缓缓流动的贴地雾：普通混合，只压一点亮度，不做发光
  for (let i = 0; i < 9; i++) {
    const size = 24 + eRnd() * 20;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({
        map: cloudTex,
        color: i % 2 ? 0x9fb0cf : 0xa898a8,
        transparent: true,
        opacity: 0.06 + eRnd() * 0.05,
        depthWrite: false,
        blending: THREE.NormalBlending,
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = eRnd() * 6.28;
    m.position.set((eRnd() - 0.5) * 22, 0.16 + i * 0.09, (eRnd() - 0.5) * 22);
    m.userData = { phase: eRnd() * 6.28, spin: (eRnd() - 0.5) * 0.02, base: m.material.opacity };
    scene.add(m);
    mists.push(m);
  }
  // 一圈更低的雾环，把平台边缘和云海接起来
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + eRnd() * 0.3;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshBasicMaterial({
        map: cloudTex,
        color: 0x8b9bbd,
        transparent: true,
        opacity: 0.07,
        depthWrite: false,
        blending: THREE.NormalBlending,
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(Math.cos(a) * (ARENA_R + 2), -0.3 + eRnd() * 0.6, Math.sin(a) * (ARENA_R + 2));
    m.userData = { phase: eRnd() * 6.28, spin: 0.01 + eRnd() * 0.02, base: 0.07 };
    scene.add(m);
    mists.push(m);
  }

  /* ---------------- 雾障 / 神识 ---------------- */
  const fogTex = tex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(205,214,230,.62)');
    gr.addColorStop(0.45, 'rgba(150,162,184,.34)');
    gr.addColorStop(1, 'rgba(90,100,124,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const fogClouds = [];
  const fogRnd = rnd(90210);
  let baseFogDensity = scene.fog.density;
  let mapFogT = 0;
  let mapFogDensity = 0.07;

  function disposeCloud(c) {
    scene.remove(c.group);
    for (const s of c.layers) s.material.dispose();
    c.disc.geometry.dispose();
    c.disc.material.dispose();
  }

  function spawnFogCloud(pos, radius = 6, duration = 12) {
    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);
    const layers = [];
    for (let i = 0; i < 8; i++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: fogTex,
          color: 0xdfe6f2,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.NormalBlending,
        })
      );
      const a = fogRnd() * Math.PI * 2;
      const rr = fogRnd() * radius * 0.75;
      s.position.set(Math.cos(a) * rr, 0.6 + fogRnd() * 2.8, Math.sin(a) * rr);
      const sc = radius * (0.75 + fogRnd() * 0.65);
      s.scale.set(sc, sc * (0.7 + fogRnd() * 0.25), 1);
      s.userData.phase = fogRnd() * Math.PI * 2;
      group.add(s);
      layers.push(s);
    }
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 36),
      new THREE.MeshBasicMaterial({
        map: fogTex,
        color: 0x8f9aac,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.055;
    group.add(disc);
    scene.add(group);

    const cloud = { group, layers, disc, radius, life: duration, maxLife: duration };
    fogClouds.push(cloud);
    return cloud;
  }

  function setMapFog(duration = 12, density = 0.07) {
    mapFogT = Math.max(mapFogT, duration);
    mapFogDensity = Math.max(mapFogDensity, density);
  }

  function clearFog() {
    mapFogT = 0;
    scene.fog.density = baseFogDensity;
    for (const c of fogClouds) disposeCloud(c);
    fogClouds.length = 0;
  }

  function fogAt(pos) {
    if (mapFogT > 0.05) return true;
    for (const c of fogClouds) {
      if (c.life > 0.3 && Math.hypot(pos.x - c.group.position.x, pos.z - c.group.position.z) < c.radius) return true;
    }
    return false;
  }

  function getFogState() {
    return { map: +mapFogT.toFixed(2), density: +scene.fog.density.toFixed(3), clouds: fogClouds.length };
  }

  /* ---------------- 边界气墙 ---------------- */
  // 只留一层很淡的暖色薄雾，提示边界；真正的边界感交给断栏和云海
  const wallTex = tex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255,180,110,0)');
    gr.addColorStop(0.72, 'rgba(255,160,92,.025)');
    gr.addColorStop(0.92, 'rgba(255,140,70,.12)');
    gr.addColorStop(1, 'rgba(255,130,60,.26)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    const r = rnd(9);
    for (let i = 0; i < 80; i++) {
      g.fillStyle = `rgba(255,190,120,${0.02 + r() * 0.05})`;
      g.fillRect(r() * w, h * (0.55 + r() * 0.45), 1 + r() * 2, 8 + r() * 46);
    }
  });
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(ARENA_R + 1.15, ARENA_R + 1.15, 4.2, 96, 1, true),
    new THREE.MeshBasicMaterial({
      map: wallTex,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  wall.position.y = 2.1;
  scene.add(wall);

  /* ---------------- GLB 场景：模型就位后替换程序化占位 ---------------- */
  function attachModels() {
    const envRnd = rnd(31337);

    const gateModel = getModel('gate');
    if (gateModel) {
      fitModel(gateModel, 11);
      // fitModel 用 position 做居中/落地，这里必须叠加而不是覆盖
      gateModel.position.z += -ARENA_R - 1.2;
      scene.add(gateModel);
      gate.visible = false;

      // 门楣上的「心渊」血字：贴在新山门正面
      const sign = plaque.clone();
      sign.scale.set(0.8, 0.85, 1);
      sign.position.set(0, 8.55, -ARENA_R + 0.95);
      scene.add(sign);
    }

    /* 环境道具用 InstancedMesh：同模型一次提交，保留每件的高度/朝向差异。 */
    const addInstances = (key, placements) => {
      const src = getModelMesh(key);
      if (!src || !placements.length) return;
      const inst = new THREE.InstancedMesh(src.geometry, src.material, placements.length);
      inst.castShadow = true;
      inst.receiveShadow = true;
      const d = new THREE.Object3D();
      placements.forEach((p, i) => {
        d.position.set(p.x, p.y || 0, p.z);
        d.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
        d.scale.setScalar((p.h || src.height) / src.height);
        d.updateMatrix();
        inst.setMatrixAt(i, d.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      scene.add(inst);
    };

    const pillarPlacements = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.7;
      if (Math.sin(a) < -0.8) continue; // 北面留给山门
      pillarPlacements.push({
        x: Math.cos(a) * (ARENA_R - 2.0),
        z: Math.sin(a) * (ARENA_R - 2.0),
        h: 3.6 + (i % 3) * 1.3,
        ry: -a + Math.PI,
        rz: (i % 2 ? 1 : -1) * 0.018,
      });
    }
    if (pillarPlacements.length) for (const m of proceduralPillars) m.visible = false;
    addInstances('pillar', pillarPlacements);

    addInstances('banner', [-7.2, 7.2].map((x) => ({
      x, z: -ARENA_R + 0.9, h: 5.5, ry: x > 0 ? -0.12 : 0.12,
    })));

    const lanternSpots = [
      [-10.5, -15.5], [10.5, -15.5],
      [-15.2, 4.0], [15.2, 4.0],
      [-8.0, 15.0], [8.0, 15.0],
    ];
    addInstances('lantern', lanternSpots.map(([x, z]) => ({
      x, z, h: 2.25, ry: Math.atan2(-x, -z),
    })));
    for (const [x, z] of lanternSpots) {
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: mistTex,
          color: 0xffb060,
          transparent: true,
          opacity: 0.32,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glow.scale.setScalar(1.35);
      glow.position.set(x, 1.72, z);
      scene.add(glow);
    }

    addInstances('stele', [
      [-13.2, -7.5], [13.2, -7.5], [-11.0, 10.5], [11.0, 10.5],
    ].map(([x, z]) => ({
      x, z, h: 2.45 + envRnd() * 0.35,
      ry: Math.atan2(-x, -z) + (envRnd() - 0.5) * 0.3,
    })));
  }

  /* ---------------- 每层地标剪影 ---------------- */
  // 十二层不能长得一模一样。每层在远处亮一个不同的巨大剪影，
  // 玩家抬头就知道“这一层和上一层不是同一个地方”。
  const landmarkMat = new THREE.MeshStandardMaterial({
    color: 0x2b3648,
    roughness: 0.95,
    metalness: 0.05,
    emissive: 0x3a2231,
    emissiveIntensity: 1.05,
  });
  const landmarkEdge = new THREE.MeshBasicMaterial({
    color: 0x7a4a58,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  // 远处剪影本身很暗，给每座地标留一盏“鬼火”，雾里也能远远看见
  const landmarkGlow = new THREE.MeshBasicMaterial({
    color: 0xd06a7a,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  // 穿透夜雾的指路灯柱：本体被雾吃掉时，玩家仍能抬头看见这一层的印记
  const landmarkBeam = new THREE.MeshBasicMaterial({
    color: 0x9a3342,
    transparent: true,
    opacity: 0.13,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const landmarks = [];
  const lmBox = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, mat = landmarkMat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    return m;
  };
  const lmCyl = (r0, r1, h, x, y, z, rx = 0, ry = 0, rz = 0, mat = landmarkMat) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 7), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    return m;
  };

  function makeLandmark(kind, seed) {
    const g = new THREE.Group();
    if (kind === 0) {
      // 断桥：半截拱桥悬在雾里，中段整个塌掉
      for (let i = 0; i < 9; i++) {
        const x = (i - 4) * 2.2;
        if (i === 4) continue;
        const y = 6.2 - Math.pow(Math.abs(x) / 10, 2) * 4.4;
        g.add(lmBox(2.4, 0.55, 3.4, x, y, 0, 0, 0, -x * 0.022));
      }
      g.add(lmBox(1.6, 1.1, 4.2, -8.8, 6, 0, 0, 0, 0.22));
      g.add(lmBox(1.6, 1.1, 4.2, 8.8, 6.4, 0, 0, 0, -0.2));
      g.add(lmBox(2.2, 6.2, 2.2, -9.6, 3.1, 0, 0, 0, 0.03));
      g.add(lmBox(2.2, 6.8, 2.2, 9.6, 3.4, 0, 0, 0, -0.04));
      g.add(lmCyl(0.08, 0.08, 7, -3.2, 3.6, 1.2, 0.1, 0, 0.16, landmarkEdge));
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 8), landmarkGlow);
      lamp.position.set(0, 4.6, 0);
      g.add(lamp);
    } else if (kind === 1) {
      // 无头巨像：肩甲和断臂比头更显眼
      g.add(lmBox(8.5, 1.2, 8.5, 0, 0.6, 0));
      g.add(lmBox(5.4, 7.4, 4.2, 0, 4.9, 0, 0.03, 0.12, 0));
      g.add(lmBox(8.2, 1.7, 3.4, 0, 7.2, 0, 0, 0.18, 0.06));
      g.add(lmBox(1.7, 6.4, 1.7, 4.4, 4.4, 0.3, 0.1, 0, 0.3));
      g.add(lmBox(0.8, 10.5, 0.34, 5.3, 2.6, 0.6, 0.08, 0, 0.16));
      const head = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 0), landmarkMat);
      head.position.set(0.4, 10.2, 0.3);
      head.rotation.set(0.3, 0.4, 0.16);
      g.add(head);
      for (const ex of [-0.95, 1.15]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), landmarkGlow);
        eye.position.set(0.4 + ex, 10.7, 2.1);
        g.add(eye);
      }
    } else if (kind === 2) {
      // 剑冢：一圈巨剑插在同一个土丘上
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * Math.PI * 2 + seed;
        const rr = 0.9 + ((i * 7) % 5) * 0.75;
        const h = 6 + ((i * 13) % 9) * 1.25;
        const pad = lmBox(1.5, 0.35, 0.55, 0, 0.2, 0);
        g.add(pad);
        const b = lmBox(0.5, h, 0.14, Math.cos(a) * rr, h * 0.5, Math.sin(a) * rr,
          (seed - 0.5) * 0.3, a, (0.15 - i * 0.04));
        g.add(b);
      }
      g.add(lmCyl(4.6, 6.2, 1.1, 0, 0.1, 0, 0, 0, 0, landmarkMat));
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.44, 17, 0.16), landmarkGlow);
      core.position.set(0, 8.7, 0);
      core.rotation.z = 0.05;
      g.add(core);
    } else if (kind === 3) {
      // 枯木：一根主干和几根折枝，风一吹像在招手
      g.add(lmCyl(0.55, 1.5, 13, 0, 6.5, 0, 0.04, 0.2, 0.08));
      const branches = [
        [3.6, 9.8, 0.4, 0.5, 6.2, 0.95],
        [-4.1, 8.4, -0.6, -0.3, 5.6, -0.9],
        [1.6, 11.6, -1.4, 0.15, 4.6, 0.4],
        [-2.2, 10.4, 1.8, -0.4, 5.0, -0.35],
      ];
      for (const [x, y, z, rx, len, rz] of branches) {
        g.add(lmCyl(0.16, 0.42, len, x, y, z, rx, 0, rz));
      }
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), landmarkGlow);
      lamp.position.set(2.4, 9.1, 0.4);
      g.add(lamp);
    } else if (kind === 4) {
      // 悬棺：两座孤峰之间吊着三具棺木
      g.add(lmBox(3.2, 17, 3.2, -7.6, 8.5, 0, 0, 0, 0.03));
      g.add(lmBox(3.2, 14.5, 3.2, 7.6, 7.25, 0, 0, 0, -0.05));
      g.add(lmBox(18, 1.2, 2.4, 0, 15, 0, 0, 0, 0.015));
      for (const [x, y, h] of [[-2.4, 10.4, 3.4], [1.8, 8.6, 3.0], [4.2, 11.2, 3.6]]) {
        g.add(lmCyl(0.05, 0.05, 15 - y, x, (15 + y) * 0.5, 0, 0, 0, 0, landmarkEdge));
        g.add(lmBox(1.5, h, 0.95, x, y, 0, 0, 0.18, 0));
      }
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), landmarkGlow);
      lamp.position.set(0, 12.1, 0);
      g.add(lamp);
    } else {
      // 月门：只剩半圈的石环，中间透出天光
      const ring = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.62, 6, 40), landmarkMat);
      ring.position.set(0, 7.4, 0);
      ring.rotation.set(0.05, 0.2, 0);
      g.add(ring);
      g.add(lmBox(1.3, 8.2, 1.3, -5.2, 4.1, 0, 0, 0, 0.03));
      g.add(lmBox(1.3, 8.2, 1.3, 5.2, 4.1, 0, 0, 0, -0.03));
      g.add(lmBox(2.0, 0.7, 2.6, -5.4, 0.35, 0));
      g.add(lmBox(2.0, 0.7, 2.6, 5.4, 0.35, 0));
      const halo = new THREE.Mesh(new THREE.TorusGeometry(4.95, 0.14, 6, 40), landmarkGlow);
      halo.position.set(0, 7.4, 0);
      halo.rotation.set(0.05, 0.2, 0);
      g.add(halo);
    }
    // 所有地标共用的“雾中灯柱”：像远处亮着的一炷香，隔着雾也认得出
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.95, 24, 8, 1, true), landmarkBeam);
    beam.position.y = 13.5;
    g.add(beam);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 10), landmarkGlow);
    crown.position.y = 21.2;
    g.add(crown);
    g.visible = false;
    return g;
  }

  for (let i = 0; i < 6; i++) {
    // 错开山门所在的 -Z 方向，免得地标正好被门楼挡住
    const a = Math.PI * 0.5 + 0.32 + (i / 6) * Math.PI * 2;
    const g = makeLandmark(i, i * 0.9);
    g.position.set(Math.cos(a) * 33, -0.3, Math.sin(a) * 33);
    g.rotation.y = -a + Math.PI * 0.5;
    scene.add(g);
    landmarks.push(g);
  }

  function setFloorTheme(index) {
    const n = Math.max(0, (Number(index) || 1) - 1);
    const pick = n % landmarks.length;
    for (let i = 0; i < landmarks.length; i++) landmarks[i].visible = i === pick;
  }
  setFloorTheme(1);

  /* ---------------- 后期 ---------------- */
  let composer = null;
  let bloomPass = null;
  let gradePass = null;
  let useComposer = false;
  let bloomBase = 0.52;
  let bloomScale = 1;
  if (!nofx) {
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.52, 0.30, 0.86);
      composer.addPass(bloomPass);
      gradePass = new ShaderPass(GradeShader);
      composer.addPass(gradePass);
      composer.addPass(new OutputPass());
      useComposer = true;
    } catch (e) {
      console.warn('[abyss] bloom 未启用', e);
      composer = null;
      bloomPass = null;
      gradePass = null;
    }
  }

  function applyBloomStrength() {
    if (bloomPass) bloomPass.strength = bloomBase * bloomScale;
  }

  /** 低配/移动端可直接关掉 Bloom，省掉一整趟后期 */
  function setBloom(on) {
    if (bloomPass) bloomPass.enabled = !!on;
    useComposer = !!composer && !!bloomPass && bloomPass.enabled;
  }

  /** 画质档位只缩放 Bloom 强度，不拆掉整条调色链。 */
  function setBloomScale(v) {
    bloomScale = Math.max(0, Math.min(2, Number(v) || 1));
    applyBloomStrength();
  }

  let shake = 0;
  const baseCam = new THREE.Vector3();

  function addShake(n) {
    shake = Math.min(1.4, shake + n);
  }

  function setBossMood(on) {
    bossGlow.intensity = on ? 26 : 0;
    rim.intensity = on ? 1.95 : 0.9 + depthTone * 0.85;
  }

  /* Boss 二相：整个比武台被心魔接管。残剑发红、地裂重新撕开、
     外圈的血色尖刺从地底顶出来——不是加个滤镜，是场地本身变了。 */
  let bossPhase = 0;
  function setBossPhase(on) {
    bossPhase = on ? 1 : 0;
    if (on) {
      edge.emissive.setHex(0xff2a18);
      edge.emissiveIntensity = 1.15;
      phaseScar.material.opacity = 0.28;
      spikeMat.emissiveIntensity = 0.95;
      bloomBase = 0.84;
      applyBloomStrength();
      scene.fog.color.setHex(0x3a0a10);
      moonLight.color.setHex(0xff8a78);
      rim.color.setHex(0xff2a20);
      rim.intensity = 2.45;
      centerGlow.color.setHex(0xff4a30);
      centerSpot.color.setHex(0xff5a3a);
    } else {
      edge.emissive.setHex(0x233249);
      edge.emissiveIntensity = 0.38;
      phaseScar.material.opacity = 0;
      spikeMat.emissiveIntensity = 0.3;
      bloomBase = 0.52 + depthTone * 0.14;
      applyBloomStrength();
      // 颜色交回 setDepthTone 的层级色调
      if (typeof setDepthTone === 'function') setDepthTone(depthTone);
    }
  }

  /* 越往下，塔越不干净：冷蓝 → 暗紫 → 血红。让十二层不是同一个房间。 */
  const toneCol = (h) => new THREE.Color(h);
  const TONE = {
    bgTop: toneCol(0x05070c), bgDeep: toneCol(0x13030a),
    fogTop: toneCol(0x070a12), fogDeep: toneCol(0x2a0811),
    moonTop: toneCol(0xb6ccff), moonDeep: toneCol(0xa585b8),
    rimTop: toneCol(0xff4d4d), rimDeep: toneCol(0xff1f33),
    glowTop: toneCol(0xffc06a), glowDeep: toneCol(0xff4a28),
    emberTop: toneCol(0xffb070), emberDeep: toneCol(0xff3f24),
    hemiTop: toneCol(0x3c5078), hemiDeep: toneCol(0x391827),
    floorTop: toneCol(0xb9bec9), floorDeep: toneCol(0xc99488),
  };
  let depthTone = 0;
  let gateLightBase = 9;

  function setDepthTone(t) {
    depthTone = Math.max(0, Math.min(1, Number(t) || 0));
    const k = depthTone;
    scene.background.copy(TONE.bgTop).lerp(TONE.bgDeep, k);
    scene.fog.color.copy(TONE.fogTop).lerp(TONE.fogDeep, k);
    moonLight.color.copy(TONE.moonTop).lerp(TONE.moonDeep, k);
    moonLight.intensity = 2.35 - k * 0.55;
    rim.color.copy(TONE.rimTop).lerp(TONE.rimDeep, k);
    rim.intensity = 1.15 + k * 0.9;
    centerGlow.color.copy(TONE.glowTop).lerp(TONE.glowDeep, k);
    centerGlow.intensity = 16 - k * 4;
    centerSpot.color.copy(TONE.glowTop).lerp(TONE.glowDeep, k);
    centerSpot.intensity = 42 - k * 9;
    gateLight.color.copy(TONE.glowTop).lerp(TONE.glowDeep, k);
    gateLightBase = 9.5 - k * 1.5;
    embers.material.color.copy(TONE.emberTop).lerp(TONE.emberDeep, k);
    hemi.color.copy(TONE.hemiTop).lerp(TONE.hemiDeep, k);
    hemi.intensity = 1.05 - k * 0.22;
    floorMat.color.copy(TONE.floorTop).lerp(TONE.floorDeep, k);
    const tint = new THREE.Color(0xffffff).lerp(new THREE.Color(0x8a332c), k * 0.55);
    sky.material.color.copy(tint);
    bakeEnv();
    for (const m of ridgeMats) m.color.copy(tint);
    for (const m of cloudMats) m.color.copy(new THREE.Color(0x8090b4).lerp(new THREE.Color(0x8a4a52), k * 0.5));
    moon.material.color.copy(new THREE.Color(0xffffff).lerp(new THREE.Color(0xff8a70), k * 0.6));
    for (const r of moonRays) r.material.color.copy(TONE.moonTop).lerp(new THREE.Color(0xff9a86), k * 0.5);
    for (const s of gateLampGlow) s.material.color.copy(TONE.glowTop).lerp(TONE.glowDeep, k);
    baseFogDensity = 0.0145 + k * 0.006;
    if (mapFogT <= 0) scene.fog.density = baseFogDensity;
    bloomBase = 0.52 + k * 0.14;
    applyBloomStrength();
    if (gradePass) gradePass.uniforms.uTone.value = k;
  }

  function update(dt, t) {
    if (gradePass) gradePass.uniforms.uTime.value = t;
    rune.rotation.z += dt * 0.035;
    rune2.rotation.z -= dt * 0.11;
    centerGlow.intensity = (15 - depthTone * 4) + bossPhase * 9 + Math.sin(t * 1.4) * (3.2 - depthTone * 0.7);
    centerSpot.intensity = (40 - depthTone * 8) + bossPhase * 12 + Math.sin(t * 0.83 + 1.7) * 3.4;
    halo.material.opacity = 0.32 + Math.sin(t * 0.6) * 0.06;
    sky.rotation.y += dt * 0.0025;

    // 二相场地：地裂呼吸、残剑发红、血色尖刺缓慢顶出地面
    if (bossPhase > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.35);
      phaseScar.material.opacity = 0.2 + pulse * 0.2;
      edge.emissiveIntensity = 0.95 + pulse * 0.7;
      spikeMat.emissiveIntensity = 0.75 + pulse * 0.75;
      for (const s of phaseSpikes) {
        s.position.y += (s.userData.upY - s.position.y) * Math.min(1, dt * 2.1);
      }
    } else {
      if (phaseScar.material.opacity > 0.001) phaseScar.material.opacity = 0;
      if (edge.emissiveIntensity !== 0.38) edge.emissiveIntensity = 0.38;
      spikeMat.emissiveIntensity = 0.3;
      for (const s of phaseSpikes) {
        if (Math.abs(s.position.y - s.userData.baseY) > 0.01) {
          s.position.y += (s.userData.baseY - s.position.y) * Math.min(1, dt * 2.1);
        }
      }
    }

    // 月光柱轻微呼吸，山门残灯像被风吹着
    for (let i = 0; i < moonRays.length; i++) {
      moonRays[i].material.opacity = moonRays[i].userData.base + Math.sin(t * 0.23 + i * 1.3) * 0.012;
    }
    gateLight.intensity = gateLightBase + Math.sin(t * 3.1) * 1.15 + Math.sin(t * 7.3) * 0.5;
    for (let i = 0; i < gateLampGlow.length; i++) {
      const s = gateLampGlow[i];
      s.material.opacity = 0.44 + Math.sin(t * 2.3 + i * 1.7) * 0.1;
      s.scale.setScalar(2.5 + Math.sin(t * 1.9 + i) * 0.18);
    }

    // 云海缓慢漂移
    for (const s of cloudGroup.children) {
      const u = s.userData;
      s.position.y = u.baseY + Math.sin(t * u.speed + u.phase) * 0.7;
      s.position.x += Math.cos(u.phase + t * 0.02) * dt * 0.12;
      s.position.z += Math.sin(u.phase + t * 0.02) * dt * 0.12;
    }

    for (const f of floaters) {
      const u = f.userData;
      f.position.y = u.y + Math.sin(t * u.speed + u.phase) * 0.7;
      f.rotation.y += dt * 0.06;
      f.rotation.x += dt * 0.02;
    }

    const pos = emberGeo.attributes.position;
    for (let i = 0; i < emberCount; i++) {
      let y = pos.getY(i) + dt * (0.35 + (emberSeed[i] % 1) * 0.8);
      if (y > 16) y = 0.2;
      pos.setY(i, y);
      pos.setX(i, pos.getX(i) + Math.sin(t * 0.4 + emberSeed[i]) * dt * 0.12);
    }
    pos.needsUpdate = true;
    embers.material.opacity = 0.42 + Math.sin(t * 0.9) * 0.07;

    for (const m of mists) {
      m.rotation.z += dt * (m.userData.spin || 0.012);
      m.material.opacity = m.userData.base + Math.sin(t * 0.3 + m.userData.phase) * 0.02;
    }
    wall.material.opacity = 0.21 + Math.sin(t * 0.8) * 0.045;

    // 雾障：地图雾平滑进出，局部雾团淡入淡出
    if (mapFogT > 0) {
      mapFogT = Math.max(0, mapFogT - dt);
      if (mapFogT === 0) mapFogDensity = 0.07;
    }
    const fogTarget = (mapFogT > 0 ? mapFogDensity : baseFogDensity) + bossPhase * 0.0035;
    scene.fog.density += (fogTarget - scene.fog.density) * Math.min(1, dt * 1.2);

    for (let i = fogClouds.length - 1; i >= 0; i--) {
      const c = fogClouds[i];
      c.life -= dt;
      const born = Math.min(1, (c.maxLife - c.life) / 0.9);
      const fade = Math.min(1, Math.max(0, c.life) / 1.2);
      const a = Math.max(0, Math.min(born, fade));
      c.group.rotation.y += dt * 0.05;
      for (const s of c.layers) {
        s.material.opacity = 0.2 * a;
        s.position.y += Math.sin(t * 0.7 + s.userData.phase) * dt * 0.04;
        s.material.rotation += dt * 0.015;
      }
      c.disc.material.opacity = 0.2 * a;
      if (c.life <= 0) {
        disposeCloud(c);
        fogClouds.splice(i, 1);
      }
    }
  }

  function render() {
    if (composer && useComposer) composer.render();
    else renderer.render(scene, camera);
  }

  function resize() {
    const w = innerWidth;
    const h = innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (composer) composer.setSize(w, h);
  }

  return {
    scene,
    camera,
    composer,
    update,
    render,
    resize,
    addShake,
    setBloom,
    setBloomScale,
    getBloom: () => ({ scale: bloomScale, strength: bloomPass ? bloomPass.strength : null, enabled: !!useComposer }),
    setBossMood,
    setBossPhase,
    setDepthTone,
    setFloorTheme,
    attachModels,
    spawnFogCloud,
    setMapFog,
    clearFog,
    fogAt,
    getFogState,
    getShake: () => shake,
    decayShake: (dt) => {
      shake = Math.max(0, shake - dt * 3.2);
    },
    moonLight,
    rim,
  };
}
