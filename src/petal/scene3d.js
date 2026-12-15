/* 风回原 · 3D 舞台
 * three.js 的渲染器、天空、月光、海面、雾。
 * 画面全部程序化，不带贴图，整页压在一个 <canvas> 里。
 */
import * as THREE from 'three';

export const W = 1280;
export const H = 720;

export const MOON_DIR = new THREE.Vector3(0.62, 0.16, -0.77).normalize();
export const FOG_COLOR = new THREE.Color(0x243049);

function radial(size, inner, mid, midStop) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, inner);
  grd.addColorStop(midStop, mid);
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uLow;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float h = pow(clamp(d.y, 0.0, 1.0), 0.66);
    vec3 c = mix(uMid, uTop, h);
    c = mix(c, uLow, smoothstep(0.10, -0.10, d.y));
    float sd = max(dot(d, normalize(uSunDir)), 0.0);
    c += uSun * (pow(sd, 7.0) * 0.26 + pow(sd, 120.0) * 0.7);
    gl_FragColor = vec4(c, 1.0);
  }
`;

const SEA_VERT = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SEA_FRAG = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uSky;
  uniform vec3 uMoon;
  uniform float uTime;
  uniform vec3 uFog;
  uniform float uFogNear;
  uniform float uFogFar;
  varying vec3 vWorld;
  void main() {
    float d = length(cameraPosition - vWorld);
    float w1 = sin(vWorld.z * 0.42 + uTime * 0.9 + sin(vWorld.x * 0.05) * 2.6) * 0.5 + 0.5;
    float w2 = sin(vWorld.z * 1.15 - uTime * 1.35 + vWorld.x * 0.09) * 0.5 + 0.5;
    vec3 col = mix(uDeep, uSky, clamp(0.30 + w1 * 0.22 + w2 * 0.14, 0.0, 1.0));
    float band = exp(-abs(vWorld.x - 96.0) * 0.010) * smoothstep(-40.0, 40.0, vWorld.z * -1.0);
    col += uMoon * band * (0.08 + w2 * 0.24);
    col += vec3(0.78, 0.84, 0.92) * pow(w2, 30.0) * 0.18;
    col = mix(col, uFog, smoothstep(uFogNear, uFogFar, d));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FOG_COLOR, 90, 430);

  const camera = new THREE.PerspectiveCamera(56, W / H, 0.3, 1600);
  camera.position.set(0, 10, 12);

  // 黄昏的灯：天光 + 右前方一轮低月
  const hemi = new THREE.HemisphereLight(0x93a6cc, 0x1a2420, 1.05);
  scene.add(hemi);
  const moonLight = new THREE.DirectionalLight(0xffd7ab, 1.35);
  moonLight.position.copy(MOON_DIR).multiplyScalar(120);
  scene.add(moonLight);
  const fill = new THREE.DirectionalLight(0x6f86b0, 0.4);
  fill.position.set(-60, 40, 60);
  scene.add(fill);

  // 天
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 32, 20),
    new THREE.ShaderMaterial({
      uniforms: {
        uTop: { value: new THREE.Color(0x0b1220) },
        uMid: { value: new THREE.Color(0x223050) },
        uLow: { value: new THREE.Color(0x8a5b4a) },
        uSun: { value: new THREE.Color(0xffc58c) },
        uSunDir: { value: MOON_DIR.clone() },
      },
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
  sky.frustumCulled = false;
  scene.add(sky);

  // 星
  const starGeo = new THREE.BufferGeometry();
  const starPos = [];
  const rnd = (i) => ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1;
  for (let i = 0; i < 260; i++) {
    const az = rnd(i) * Math.PI * 2;
    const el = 0.12 + rnd(i + 91) * 1.1;
    const r = 780;
    starPos.push(Math.cos(az) * Math.cos(el) * r, Math.sin(el) * r, Math.sin(az) * Math.cos(el) * r);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      color: 0xdfe6ef,
      size: 1.6,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      fog: false,
    })
  );
  stars.frustumCulled = false;
  scene.add(stars);

  // 月
  const moonTex = radial(256, 'rgba(255,250,236,0.98)', 'rgba(255,226,182,0.22)', 0.16);
  const moon = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: moonTex, transparent: true, depthWrite: false, fog: false })
  );
  moon.scale.setScalar(120);
  moon.position.copy(MOON_DIR).multiplyScalar(760);
  scene.add(moon);

  // 海
  const seaMat = new THREE.ShaderMaterial({
    uniforms: {
      uDeep: { value: new THREE.Color(0x101a2a) },
      uSky: { value: new THREE.Color(0x5a6f88) },
      uMoon: { value: new THREE.Color(0xffe6bc) },
      uTime: { value: 0 },
      uFog: { value: FOG_COLOR.clone() },
      uFogNear: { value: 90 },
      uFogFar: { value: 430 },
    },
    vertexShader: SEA_VERT,
    fragmentShader: SEA_FRAG,
    fog: false,
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400, 1, 1), seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, 0, -600);
  sea.frustumCulled = false;
  scene.add(sea);

  // 低空掠过水面时的水雾
  const spray = makeSpray();
  scene.add(spray.points);

  const stage = {
    renderer,
    scene,
    camera,
    sea,
    sky,
    moon,
    spray,
    time: 0,
    setSize() {
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    },
    update(dt, rider, speed) {
      this.time += dt;
      seaMat.uniforms.uTime.value = this.time;
      sky.position.copy(camera.position);
      stars.position.copy(camera.position);
      spray.update(dt, rider, speed);
    },
    render() {
      renderer.render(scene, camera);
    },
  };
  return stage;
}

/* 水雾：一小把向上抛的白点，只在贴着海面飞的时候出现 */
function makeSpray() {
  const N = 120;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3);
  const alpha = new Float32Array(N);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: { uTex: { value: radial(64, 'rgba(255,255,255,0.9)', 'rgba(210,230,255,0.28)', 0.4) } },
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      varying float vA;
      void main() {
        vA = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = 26.0 / max(-mv.z, 1.0) * 8.0 * (0.6 + aAlpha);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex;
      varying float vA;
      void main() {
        vec4 t = texture2D(uTex, gl_PointCoord);
        gl_FragColor = vec4(t.rgb, t.a * vA);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  const life = new Float32Array(N);
  const vel = new Float32Array(N * 3);
  let cursor = 0;
  let acc = 0;

  return {
    points,
    update(dt, rider, speed) {
      const overSea = rider.y < 4.2 && rider.x > 26;
      acc += dt * (overSea ? 46 : 0);
      while (acc > 1) {
        acc -= 1;
        const i = cursor;
        cursor = (cursor + 1) % N;
        pos[i * 3] = rider.x - 1.2;
        pos[i * 3 + 1] = 0.3 + Math.random() * 0.5;
        pos[i * 3 + 2] = 1.4 + Math.random() * 2;
        vel[i * 3] = (Math.random() - 0.5) * 5 - speed * 0.06;
        vel[i * 3 + 1] = 2.6 + Math.random() * 3.4;
        vel[i * 3 + 2] = 2.4 + Math.random() * 3;
        life[i] = 0.75 + Math.random() * 0.5;
      }
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) {
          alpha[i] = 0;
          continue;
        }
        life[i] -= dt;
        vel[i * 3 + 1] -= 9 * dt;
        pos[i * 3] += vel[i * 3] * dt;
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
        pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        if (pos[i * 3 + 1] < 0.05) {
          pos[i * 3 + 1] = 0.05;
          vel[i * 3 + 1] *= -0.24;
        }
        alpha[i] = Math.max(0, Math.min(1, life[i] * 1.6));
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aAlpha.needsUpdate = true;
    },
  };
}
