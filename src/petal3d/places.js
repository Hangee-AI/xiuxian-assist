/* 风回原 3D · 山门地标
 * 山门（西南谷口）。世界真坐标的静态建筑，跟着 land.root 一起平移，远了就藏。
 * 剑冢与渡劫台已交给 assets.js 的 SwordZone / TribZone 做重点区。
 */
import * as THREE from 'three';
import { islandH, PLACES } from './island.js';

const stoneMat = () =>
  new THREE.MeshStandardMaterial({
    color: 0x8d9384,
    roughness: 0.94,
    metalness: 0.02,
    flatShading: true,
  });
const darkStoneMat = () =>
  new THREE.MeshStandardMaterial({ color: 0x555b54, roughness: 0.95, flatShading: true });
const goldMat = () =>
  new THREE.MeshStandardMaterial({
    color: 0xd9b072,
    metalness: 0.75,
    roughness: 0.32,
    emissive: 0x3b2a12,
    emissiveIntensity: 0.5,
  });
const lampMat = () =>
  new THREE.MeshStandardMaterial({
    color: 0x6b5330,
    emissive: 0xffc178,
    emissiveIntensity: 1.6,
    roughness: 0.6,
  });
export class Places {
  constructor(scene) {
    this.root = new THREE.Group();
    scene.add(this.root);
    this.groups = [];

    for (const place of PLACES) {
      if (place.id !== 'gate') continue; // 剑冢 / 渡劫台由 SwordZone / TribZone 接管
      const g = new THREE.Group();
      const gy = islandH(place.x, place.z);
      g.position.set(place.x, gy, place.z);
      g.rotation.y = place.rot || 0;
      this.buildGate(g, place);
      this.root.add(g);
      this.groups.push({ id: place.id, g, x: place.x, z: place.z, y: gy });
    }
  }

  /** 山门：三进石牌坊 + 旗幡 + 灯道，做成能当封面的入口。 */
  buildGate(g, place) {
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x36464b, roughness: 0.88, metalness: 0.08, flatShading: true,
    });
    const bannerMat = new THREE.MeshStandardMaterial({
      color: 0x6d2f30, roughness: 0.94, side: THREE.DoubleSide,
      emissive: 0x2a0d0d, emissiveIntensity: 0.32,
    });

    const arch = (z, w, h, depth) => {
      const a = new THREE.Group();
      const plinthGeo = new THREE.BoxGeometry(2.6, 1.1, 2.6);
      const pillarGeo = new THREE.CylinderGeometry(0.72, 0.95, h, 8);
      for (const s of [-1, 1]) {
        const plinth = new THREE.Mesh(plinthGeo, darkStoneMat());
        plinth.position.set((s * w) / 2, 0.55, 0);
        a.add(plinth);
        const p = new THREE.Mesh(pillarGeo, stoneMat());
        p.position.set((s * w) / 2, h / 2 + 1.0, 0);
        a.add(p);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.6, 2.0), roofMat);
        cap.position.set((s * w) / 2, h + 1.35, 0);
        a.add(cap);

        const banner = new THREE.Mesh(
          new THREE.PlaneGeometry(1.6, h * 0.5),
          bannerMat
        );
        banner.position.set(s * (w / 2 - 1.5), h * 0.58 + 0.8, depth * 0.62);
        a.add(banner);
        const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.62), lampMat());
        lampBox.position.set(s * (w / 2 - 1.5), h * 0.42, depth * 0.66);
        a.add(lampBox);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(w + 3.2, 1.0, depth + 0.4), darkStoneMat());
      beam.position.y = h + 1.9;
      a.add(beam);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 2.6, 4), roofMat);
      roof.rotation.y = Math.PI / 4;
      roof.scale.z = depth * 0.58;
      roof.position.y = h + 3.4;
      a.add(roof);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), goldMat());
      orb.position.y = h + 4.7;
      a.add(orb);
      a.position.z = z;
      return a;
    };

    // 抬高的石台，三进门一道比一道高
    const base = new THREE.Mesh(new THREE.BoxGeometry(30, 1.0, 96), darkStoneMat());
    base.position.set(0, -0.5, 4);
    g.add(base);
    g.add(arch(38, 13, 9, 1.4));
    g.add(arch(2, 16, 12, 1.6));
    g.add(arch(-38, 19, 15, 1.8));

    // 16 级云阶，从南面草甸一路抬到山门
    for (let i = 0; i < 16; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(16, 0.5, 2.3), stoneMat());
      step.position.set(0, -1.0 + i * 0.05, 53 + i * 2.3);
      g.add(step);
    }

    const lantern = () => {
      const l = new THREE.Group();
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 0.6, 8), darkStoneMat());
      b.position.y = 0.3;
      l.add(b);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 2.1, 6), stoneMat());
      p.position.y = 1.65;
      l.add(p);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.7), lampMat());
      box.position.y = 3.0;
      l.add(box);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.5, 4), roofMat);
      cap.position.y = 3.6;
      cap.rotation.y = Math.PI / 4;
      l.add(cap);
      return l;
    };
    for (const z of [86, 68, 50, 32, 14, -4]) {
      for (const s of [-1, 1]) {
        const l = lantern();
        l.position.set(s * 11, 0, z);
        g.add(l);
      }
    }
    for (const s of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.0, 84), stoneMat());
      wall.position.set(s * 14.5, 1.0, 6);
      g.add(wall);
    }
  }

  /** 每帧：跟 land.root 一起平移；远处整组隐藏。 */
  update(px, pz) {
    this.root.position.set(-px, 0, -pz);
    for (const grp of this.groups) {
      const d = Math.hypot(grp.x - px, grp.z - pz);
      grp.g.visible = d < 950;
    }
  }
}
