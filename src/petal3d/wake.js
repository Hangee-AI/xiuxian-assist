/* 风回原 3D · 剑气尾流场
 * petalwake 的灵魂是尾流：不是几张贴图粒子，而是一张跟着人走的世界图，
 * 草、花都来读它。这里用一张 1024 的俯视 RT，以人为中心、按 texel 对齐滚动：
 *   R 通道 —— 正在衰减的尾流（草往两边倒，花低头）
 *   G 通道 —— 慢慢消退的「谢花」痕迹（贴地掠过的地方，回头看得见自己的航迹）
 * 每帧两步：偏移拷贝 + 指数衰减；再用 MAX 混合盖上这一帧的轨迹段
 * （MAX 不随帧率叠加，衰减交给 fade，强度只跟飞行状态走）。
 */
import * as THREE from 'three';

const TEX = 1024; // 图的边长（texel）
const FIELD = 260; // 覆盖的世界边长（米），跟着人走
const MAX_SEG = 4; // 一帧最多盖几段（一般 1 段）

const QUAD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FADE_FRAG = /* glsl */ `
  uniform sampler2D tPrev;
  uniform vec2 uShift;   // 中心移动造成的 uv 偏移
  uniform vec2 uDecay;   // r/g 各自的指数衰减
  uniform vec2 uTrim;    // byte 纹理乘法会卡底，得再往下抠
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv + uShift;
    vec2 v = vec2(0.0);
    if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
      v = texture2D(tPrev, uv).rg * uDecay;
      v = max(v - uTrim, vec2(0.0));
    }
    gl_FragColor = vec4(v, 0.0, 1.0);
  }
`;

const STAMP_VERT = /* glsl */ `
  attribute vec3 aInfo; // across(-1..1), r, g
  varying vec3 vInfo;
  void main() {
    vInfo = aInfo;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const STAMP_FRAG = /* glsl */ `
  varying vec3 vInfo;
  void main() {
    float a = 1.0 - abs(vInfo.x);
    float fall = a * a * (3.0 - 2.0 * a);
    gl_FragColor = vec4(vInfo.yz * fall, 0.0, 1.0);
  }
`;

export class WakeField {
  constructor(renderer) {
    this.renderer = renderer;
    const halfOk =
      renderer.extensions.has('EXT_color_buffer_float') ||
      renderer.extensions.has('EXT_color_buffer_half_float');
    this.isByte = !halfOk;
    const mk = () =>
      new THREE.WebGLRenderTarget(TEX, TEX, {
        type: halfOk ? THREE.HalfFloatType : THREE.UnsignedByteType,
        format: THREE.RGBAFormat,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        wrapS: THREE.ClampToEdgeWrapping,
        wrapT: THREE.ClampToEdgeWrapping,
        depthBuffer: false,
        stencilBuffer: false,
        generateMipmaps: false,
      });
    this.rtA = mk();
    this.rtB = mk();

    // 消费者共享的 uniforms：uWakeRegion = (cx, cz, 1/FIELD, 0)
    this.uniforms = {
      uWakeMap: { value: this.rtA.texture },
      uWakeRegion: { value: new THREE.Vector4(0, 0, 1 / FIELD, 0) },
    };

    this.cx = null;
    this.cz = 0;
    this.last = null; // 上一帧玩家位置
    this.tgt = null; // 本帧玩家状态 {x, z, r, g, width}

    // 衰减 pass：全屏 quad，NoBlending 直接覆盖
    this.fadeMat = new THREE.ShaderMaterial({
      uniforms: {
        tPrev: { value: null },
        uShift: { value: new THREE.Vector2() },
        uDecay: { value: new THREE.Vector2() },
        uTrim: { value: new THREE.Vector2() },
      },
      vertexShader: QUAD_VERT,
      fragmentShader: FADE_FRAG,
      depthTest: false,
      depthWrite: false,
    });
    this.fadeScene = new THREE.Scene();
    this.fadeScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.fadeMat));
    this.dummyCam = new THREE.Camera();

    // 盖章 pass：把这一帧的轨迹段画进图里（MAX 混合）
    this.sGeo = new THREE.BufferGeometry();
    this.sPos = new Float32Array(MAX_SEG * 4 * 3);
    this.sInfo = new Float32Array(MAX_SEG * 4 * 3);
    const idx = [];
    for (let i = 0; i < MAX_SEG; i++) {
      const b = i * 4;
      idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    }
    this.sGeo.setAttribute('position', new THREE.BufferAttribute(this.sPos, 3));
    this.sGeo.setAttribute('aInfo', new THREE.BufferAttribute(this.sInfo, 3));
    this.sGeo.setIndex(idx);
    this.sGeo.setDrawRange(0, 0);
    this.sMat = new THREE.ShaderMaterial({
      vertexShader: STAMP_VERT,
      fragmentShader: STAMP_FRAG,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.MaxEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    });
    this.stampScene = new THREE.Scene();
    this.stampScene.add(new THREE.Mesh(this.sGeo, this.sMat));
    // 俯视相机：屏幕右 = +x，屏幕上 = -z（up 决定）
    this.topCam = new THREE.OrthographicCamera(
      -FIELD / 2,
      FIELD / 2,
      FIELD / 2,
      -FIELD / 2,
      0.1,
      160
    );
    this.topCam.up.set(0, 0, -1);

    this.cleared = false;
  }

  /** 每帧喂：世界位置 + 倒草强度 + 谢花强度 + 半宽（米）。 */
  setPlayer(x, z, r, g, width) {
    this.tgt = { x, z, r, g, width };
  }

  clear() {
    const rd = this.renderer;
    const oldColor = rd.getClearColor(new THREE.Color());
    const oldAlpha = rd.getClearAlpha();
    rd.setClearColor(0x000000, 0);
    rd.setRenderTarget(this.rtA);
    rd.clear(true, false, false);
    rd.setRenderTarget(this.rtB);
    rd.clear(true, false, false);
    rd.setRenderTarget(null);
    rd.setClearColor(oldColor, oldAlpha);
    this.cleared = true;
    this.last = null;
    this.cx = null;
    this.uniforms.uWakeMap.value = this.rtA.texture;
  }

  update(dt) {
    if (!this.cleared) this.clear();
    const t = this.tgt;
    if (!t || dt <= 0) return; // 暂停时整个冻结

    const rd = this.renderer;

    // 中心 texel 对齐地跟着人走，图才不会抖
    const wpt = FIELD / TEX;
    if (this.cx === null) {
      this.cx = Math.round(t.x / wpt) * wpt;
      this.cz = Math.round(t.z / wpt) * wpt;
    }
    const ncx = Math.round(t.x / wpt) * wpt;
    const ncz = Math.round(t.z / wpt) * wpt;

    // 1) 偏移拷贝 + 衰减：rtB <- rtA
    const f = this.fadeMat.uniforms;
    f.tPrev.value = this.rtA.texture;
    f.uShift.value.set((ncx - this.cx) / FIELD, -(ncz - this.cz) / FIELD);
    // R 半衰约 0.35 秒（草很快弹回来）；G 慢慢淡，半衰约 43 秒
    f.uDecay.value.set(Math.exp(-dt * 2.0), Math.exp(-dt * 0.016));
    if (this.isByte) f.uTrim.value.set(dt * 0.5, dt * 0.012);
    else f.uTrim.value.set(0, 0);
    rd.setRenderTarget(this.rtB);
    rd.render(this.fadeScene, this.dummyCam);
    this.cx = ncx;
    this.cz = ncz;

    // 2) 盖上这一帧的轨迹段
    let n = 0;
    if (this.last) {
      const dx = t.x - this.last.x;
      const dz = t.z - this.last.z;
      const len = Math.hypot(dx, dz);
      if (len > 0.22) {
        if (len < 90 && (t.r > 0.004 || t.g > 0.004)) {
          const nx = -dz / len;
          const nz = dx / len;
          const w = Math.max(0.6, t.width || 1.4);
          const ux = dx / len;
          const uz = dz / len;
          const bx = this.last.x - ux * w * 0.7; // 两头各延一点，接得圆
          const bz = this.last.z - uz * w * 0.7;
          const ex = t.x + ux * w * 0.7;
          const ez = t.z + uz * w * 0.7;
          const P = this.sPos;
          const I = this.sInfo;
          const push = (i, px, pz, across) => {
            P[i * 3] = px;
            P[i * 3 + 1] = 0;
            P[i * 3 + 2] = pz;
            I[i * 3] = across;
            I[i * 3 + 1] = t.r;
            I[i * 3 + 2] = t.g;
          };
          push(0, bx + nx * w, bz + nz * w, 1);
          push(1, bx - nx * w, bz - nz * w, -1);
          push(2, ex + nx * w, ez + nz * w, 1);
          push(3, ex - nx * w, ez - nz * w, -1);
          n = 1;
        }
        this.last.x = t.x;
        this.last.z = t.z;
      }
    } else {
      this.last = { x: t.x, z: t.z };
    }

    if (n) {
      this.sGeo.setDrawRange(0, n * 6);
      this.sGeo.attributes.position.needsUpdate = true;
      this.sGeo.attributes.aInfo.needsUpdate = true;
      this.topCam.position.set(this.cx, 80, this.cz);
      this.topCam.lookAt(this.cx, 0, this.cz);
      const oldAuto = rd.autoClear;
      rd.autoClear = false;
      rd.render(this.stampScene, this.topCam);
      rd.autoClear = oldAuto;
    }

    rd.setRenderTarget(null);

    // 交换，rtA 永远是最新
    const tmp = this.rtA;
    this.rtA = this.rtB;
    this.rtB = tmp;
    this.uniforms.uWakeMap.value = this.rtA.texture;
    this.uniforms.uWakeRegion.value.set(this.cx, this.cz, 1 / FIELD, 0);
  }
}
