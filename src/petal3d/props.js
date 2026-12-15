/* 风回原 3D · 六处风物
 * 每一处都真在花甸里立着：断崖剑痕、云海石灯、花海空鞘、断弦瑶琴、松枝酒葫芦、风里的手札。
 * 没遇见之前有一线光柱指路，飞法对了就亮起来。
 */
import * as THREE from 'three';
import { groundH } from './land.js';
import { EGG_POS } from './island.js';
import { beamTexture, glowTexture, paperTexture, lanternTexture } from './tex.js';

const stoneMat = () =>
  new THREE.MeshStandardMaterial({
    color: 0x4e6064,
    roughness: 0.9,
    metalness: 0.04,
    emissive: 0x18272b,
    emissiveIntensity: 0.9,
    flatShading: true,
  });
const darkStoneMat = () =>
  new THREE.MeshStandardMaterial({
    color: 0x2c3a3b,
    roughness: 0.94,
    emissive: 0x101c1e,
    emissiveIntensity: 0.8,
    flatShading: true,
  });
const goldMat = () =>
  new THREE.MeshStandardMaterial({
    color: 0xd9b072,
    metalness: 0.75,
    roughness: 0.32,
    emissive: 0x3b2a12,
    emissiveIntensity: 0.5,
  });
const woodMat = () =>
  new THREE.MeshStandardMaterial({ color: 0x4a3527, roughness: 0.8, flatShading: true });

export class Props {
  constructor(scene, eggs) {
    this.root = new THREE.Group();
    scene.add(this.root);
    this.items = {};
    this.beamTex = beamTexture();
    this.glowTex = glowTexture();
    this.gold = new THREE.Color(0xffdca2);

    for (const egg of eggs) {
      const pos = EGG_POS[egg.id] || { x: 0, z: 0 };
      const x = pos.x;
      const z = pos.z;
      const gy = groundH(x, z);
      const group = new THREE.Group();
      group.position.set(x, gy, z);
      this.root.add(group);
      const beacon = this.makeBeacon();
      group.add(beacon.sp);
      group.add(beacon.halo);
      group.add(beacon.ring);

      const item = {
        id: egg.id,
        group,
        x,
        z,
        baseY: gy,
        focusY: gy + 1,
        ready: false,
        seen: false,
        beacon,
        anim: null,
        light: null,
      };
      this.items[egg.id] = item;

      if (egg.id === 'cliff') this.buildCliff(group, item);
      else if (egg.id === 'lamp') this.buildLamp(group, item);
      else if (egg.id === 'sheath') this.buildSheath(group, item);
      else if (egg.id === 'qin') this.buildQin(group, item);
      else if (egg.id === 'gourd') this.buildGourd(group, item);
      else this.buildNote(group, item);
    }
  }

  makeBeacon() {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.beamTex,
        color: 0xffe4b2,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    sp.scale.set(4.4, 28, 1);
    sp.position.y = 13;

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xffdfa6,
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    halo.scale.setScalar(5);
    halo.position.y = 2;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.0, 2.35, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffdca0,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;

    return { sp, halo, ring };
  }

  buildCliff(group, item) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 0), stoneMat());
    rock.position.set(0, 1.7, 0);
    rock.scale.set(1.5, 1.15, 1.05);
    rock.rotation.set(0.16, 0.5, -0.1);
    group.add(rock);

    const rock2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8, 0), darkStoneMat());
    rock2.position.set(-1.6, 0.7, -1.1);
    rock2.scale.set(1.25, 0.85, 1.05);
    group.add(rock2);

    const slashMat = new THREE.MeshBasicMaterial({
      map: this.glowTex,
      color: 0xfff0c4,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const slash = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 5.2), slashMat);
    slash.position.set(-0.25, 2.6, -2.5);
    slash.rotation.z = 0.42;
    group.add(slash);
    item.slash = slash;
    item.focusY = item.baseY + 3;
    item.anim = (t, ready) => {
      slashMat.opacity = ready ? 0.62 + Math.sin(t * 2.2) * 0.12 : 0.24 + Math.sin(t * 1.3) * 0.05;
    };
  }

  buildLamp(group, item) {
    const sm = stoneMat();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 0.6, 8), sm);
    base.position.y = 0.3;
    group.add(base);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.2, 6), sm);
    pillar.position.y = 1.7;
    group.add(pillar);

    const glassMat = new THREE.MeshStandardMaterial({
      map: lanternTexture(),
      emissive: new THREE.Color(0xffb96a),
      emissiveIntensity: 0.35,
      roughness: 0.6,
      metalness: 0,
    });
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), glassMat);
    glass.position.y = 3.15;
    group.add(glass);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.72, 4), darkStoneMat());
    roof.position.y = 3.95;
    roof.rotation.y = Math.PI / 4;
    group.add(roof);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), goldMat());
    cap.position.y = 4.35;
    group.add(cap);

    const light = new THREE.PointLight(0xffb877, 0, 26, 1.8);
    light.position.y = 3.15;
    group.add(light);
    item.light = light;

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xffc98a,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    halo.scale.setScalar(11);
    halo.position.y = 3.15;
    group.add(halo);
    item.halo = halo;
    item.focusY = item.baseY + 3.2;

    item.anim = (t, ready) => {
      const flicker = 0.82 + Math.sin(t * 6.1) * 0.09 + Math.sin(t * 2.3) * 0.06;
      glassMat.emissiveIntensity = ready ? 1.55 * flicker : 0.22;
      light.intensity = ready ? 12 * flicker : 0;
      halo.material.opacity = ready ? 0.5 * flicker : 0;
    };
  }

  buildSheath(group, item) {
    const holder = new THREE.Group();
    holder.rotation.y = -0.5;
    holder.position.y = 0.32;
    group.add(holder);

    const sheathMat = new THREE.MeshStandardMaterial({
      color: 0x22322e,
      metalness: 0.25,
      roughness: 0.5,
      flatShading: true,
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 2.5, 8), sheathMat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.18;
    holder.add(body);

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 8), goldMat());
    tip.rotation.x = Math.PI / 2;
    tip.position.set(0, 0.18, -1.4);
    holder.add(tip);

    for (const z of [0.85, -0.1, -0.9]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 6, 12), goldMat());
      ring.position.set(0, 0.18, z);
      holder.add(ring);
    }

    // 鞘口与红穗
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.14), goldMat());
    mouth.position.set(0, 0.18, 1.24);
    holder.add(mouth);

    const tasselMat = new THREE.MeshBasicMaterial({
      color: 0xb8453a,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const tassel = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.8), tasselMat);
    tassel.position.set(0.16, -0.2, 1.2);
    tassel.rotation.z = 0.25;
    holder.add(tassel);
    item.tassel = tassel;
    item.focusY = item.baseY + 0.4;

    item.anim = (t) => {
      holder.rotation.x = Math.sin(t * 0.9) * 0.02;
      tassel.rotation.z = 0.25 + Math.sin(t * 1.6) * 0.12;
    };
  }

  buildQin(group, item) {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 0.55, 9), stoneMat());
    stone.position.y = 0.26;
    group.add(stone);

    const wood = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.24, 0.95), woodMat());
    wood.position.y = 0.66;
    group.add(wood);
    for (const z of [-1.55, 1.55]) {
      const end = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.24, 8), woodMat());
      end.position.set(z, 0.66, 0);
      end.rotation.z = Math.PI / 2;
      end.scale.set(1, 1, 0.55);
      group.add(end);
    }

    // 七弦
    const pts = [];
    for (let i = 0; i < 7; i++) {
      const z = -0.34 + i * 0.113;
      const broken = i === 3;
      pts.push(-1.5, 0.81, z, broken ? 0.4 : 1.5, 0.81, z);
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const strings = new THREE.LineSegments(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0xf2e6c8, transparent: true, opacity: 0.72 })
    );
    group.add(strings);

    // 断下来的那截
    const brokenPts = [0.4, 0.82, 0.0, 0.62, 0.7, 0.35, 0.55, 0.42, 0.55];
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute(brokenPts, 3));
    group.add(
      new THREE.Line(bGeo, new THREE.LineBasicMaterial({ color: 0xf2e6c8, transparent: true, opacity: 0.45 }))
    );

    item.focusY = item.baseY + 0.9;
    item.anim = (t) => {
      strings.material.opacity = 0.6 + Math.sin(t * 2.4) * 0.1;
    };
  }

  buildGourd(group, item) {
    // 一棵老松，枝探出来
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 8.0, 6), woodMat());
    trunk.position.set(1.9, 3.9, -0.7);
    trunk.rotation.z = 0.08;
    group.add(trunk);

    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 3.2, 5), woodMat());
    branch.position.set(0.45, 6.45, -0.5);
    branch.rotation.z = Math.PI / 2 - 0.3;
    group.add(branch);

    const needleMat = new THREE.MeshStandardMaterial({
      color: 0x24402f,
      roughness: 0.9,
      emissive: 0x0d1d13,
      emissiveIntensity: 0.8,
      flatShading: true,
    });
    const tiers = [
      { y: 4.9, r: 2.35, h: 2.5, s: 1.1 },
      { y: 5.9, r: 2.0, h: 2.3, s: 1.0 },
      { y: 6.8, r: 1.6, h: 2.0, s: 0.9 },
      { y: 7.6, r: 1.2, h: 1.7, s: 0.8 },
      { y: 8.3, r: 0.8, h: 1.4, s: 0.7 },
    ];
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      const n = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 7), needleMat);
      n.position.set(1.9 + Math.sin(i * 2.1) * 0.16, t.y, -0.7);
      n.scale.setScalar(t.s);
      n.rotation.y = i * 0.6;
      group.add(n);
    }

    // 葫芦
    const gourd = new THREE.Group();
    gourd.position.set(-0.95, 5.65, -0.1);
    gourd.scale.setScalar(1.25);
    group.add(gourd);

    const gourdMat = new THREE.MeshStandardMaterial({
      color: 0xc79a55,
      roughness: 0.55,
      metalness: 0.05,
      emissive: 0x2a1c0a,
      emissiveIntensity: 0.4,
    });
    const lower = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), gourdMat);
    lower.scale.set(1, 1.15, 1);
    gourd.add(lower);
    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), gourdMat);
    upper.position.y = 0.46;
    gourd.add(upper);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.16, 6), woodMat());
    cork.position.y = 0.74;
    gourd.add(cork);

    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 4), goldMat());
    rope.position.set(-0.98, 6.76, -0.1);
    group.add(rope);

    item.focusY = item.baseY + 5.9;
    item.anim = (t) => {
      gourd.rotation.z = Math.sin(t * 0.9) * 0.09;
      gourd.rotation.x = Math.sin(t * 0.7 + 1) * 0.05;
    };
  }

  buildNote(group, item) {
    const paperMat = new THREE.MeshStandardMaterial({
      map: paperTexture(),
      color: 0xd6c9a8,
      roughness: 0.96,
      metalness: 0,
      emissive: 0x3a3020,
      emissiveIntensity: 0.55,
      transparent: true,
      side: THREE.DoubleSide,
      opacity: 0.97,
    });
    const page = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.8), paperMat);
    page.position.y = 0;
    group.add(page);

    // 后一页，纸有点翘
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 1.72), paperMat);
    back.position.set(0.05, -0.03, -0.03);
    back.rotation.y = 0.14;
    group.add(back);

    const threadMat = new THREE.LineBasicMaterial({ color: 0xb8453a, transparent: true, opacity: 0.7 });
    const threadPts = [0.65, -0.7, 0, 0.95, -1.2, 0.2, 0.7, -1.9, 0.5];
    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(threadPts, 3));
    group.add(new THREE.Line(tGeo, threadMat));

    group.position.y = groundH(item.x, item.z) + 7.2;
    item.focusY = group.position.y;
    item.anim = (t) => {
      page.position.y = Math.sin(t * 1.15) * 0.32;
      page.rotation.y = Math.sin(t * 0.7) * 0.5;
      page.rotation.z = Math.sin(t * 0.9) * 0.08;
    };
  }

  setReady(id, on) {
    const it = this.items[id];
    if (it) it.ready = !!on;
  }

  setSeen(id, on) {
    const it = this.items[id];
    if (it) it.seen = !!on;
  }

  update(t, px, pz) {
    this.root.position.set(-px, 0, -pz);
    for (const it of Object.values(this.items)) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.1 + it.z * 0.01);
      const b = it.beacon;
      if (it.seen) {
        b.sp.material.opacity = 0;
        b.halo.material.opacity = 0;
        b.ring.material.opacity = 0;
      } else {
        b.sp.material.opacity = (it.ready ? 0.34 : 0.1) + pulse * 0.05;
        b.halo.material.opacity = it.ready ? 0.32 + pulse * 0.16 : 0.06;
        b.halo.scale.setScalar((it.ready ? 7.5 : 4.5) + pulse * 1.4);
        b.ring.material.opacity = it.ready ? 0.2 + pulse * 0.14 : 0;
      }
      if (it.anim) it.anim(t, it.ready, it.seen);
    }
  }
}
