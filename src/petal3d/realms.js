/* 风回原 · 十二洞天
 * 岛上十二处「古人歇过脚的地方」，每一处都是一小段沉默的风景。
 * 和六个风物不同：洞天只认路，不认飞法——飞到跟前就亮，
 * 光柱立在很远就能望见；找齐了，见闻册的另一半也就满了。
 * 奖励走花瓣（大额），落风结算自然折成灵石与药材，主游戏不用改一个字。
 */
import * as THREE from 'three';
import { groundH } from './land.js';
import { beamTexture, glowTexture } from './tex.js';
import { REALMS, REALM_IDS } from './realmData.js';

const PH = new Map(REALMS.map((r) => [r.id, (r.x * 0.031 + r.z * 0.077) % (Math.PI * 2)]));

export class Realms {
  constructor(scene) {
    this.beamTex = beamTexture();
    this.glowTex = glowTexture();
    this.root = new THREE.Group();
    scene.add(this.root);

    this.groups = [];

    for (const r of REALMS) {
      // 河谷加深后有两处落在水面下：碑立在水中，别沉进河床
      const gy = r.id === 'spring' ? 1.6 : groundH(r.x, r.z) + 0.5;
      const g = new THREE.Group();
      g.position.set(r.x, gy, r.z);
      g.rotation.y = (r.x * 0.017 + r.z * 0.043) % (Math.PI * 2);

      // 石碑：矮一点，风化得圆一些
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.7, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x6d6f72, roughness: 0.95, metalness: 0 })
      );
      body.position.y = 0.85;
      body.rotation.z = 0.03;
      g.add(body);
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.22, 0.42),
        new THREE.MeshStandardMaterial({ color: 0x565a5e, roughness: 0.95, metalness: 0 })
      );
      cap.position.y = 1.78;
      g.add(cap);
      const face = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 1.1, 0.06),
        new THREE.MeshStandardMaterial({
          color: 0xbfe3d2,
          emissive: 0x5fae86,
          emissiveIntensity: 1.1,
          roughness: 0.5,
        })
      );
      face.position.set(0, 1.0, 0.17);
      g.add(face);

      // 光柱 + 地面光晕（发现后熄掉）
      const beam = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.beamTex,
          color: 0xcfeada,
          transparent: true,
          opacity: 0.13,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      beam.scale.set(3.6, 30, 1);
      beam.position.y = 14;
      g.add(beam);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: 0xaef0d0,
          transparent: true,
          opacity: 0.1,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      halo.scale.setScalar(6);
      halo.position.y = 1.6;
      g.add(halo);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.2, 2.5, 40),
        new THREE.MeshBasicMaterial({
          color: 0xaef0d0,
          transparent: true,
          opacity: 0.16,
          side: THREE.DoubleSide,
          depthWrite: false,
          fog: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.12;
      g.add(ring);

      this.root.add(g);
      this.groups.push({ id: r.id, x: r.x, z: r.z, y: gy, g, beam, halo, ring, face });
    }
  }

  /** 发现之后：光柱熄灭，碑文转暗，但石碑永远留着。 */
  setSeen(id) {
    const grp = this.groups.find((g) => g.id === id);
    if (!grp) return;
    grp.beam.material.opacity = 0;
    grp.halo.material.opacity = 0.04;
    grp.ring.material.opacity = 0.05;
    grp.face.material.emissiveIntensity = 0.25;
  }

  /** 重开一局：把本趟之前就见过的碑调暗（跨世记忆）。 */
  syncSeen(ids) {
    for (const id of REALM_IDS) {
      if (ids.has(id)) this.setSeen(id);
    }
  }

  update(t, px, pz) {
    this.root.position.set(-px, 0, -pz);
    for (const grp of this.groups) {
      const d = Math.hypot(grp.x - px, grp.z - pz);
      grp.g.visible = d < 1100;
      if (!grp.g.visible) continue;
      const ph = PH.get(grp.id) || 0;
      const breathe = 0.8 + Math.sin(t * 1.6 + ph) * 0.2;
      if (grp.beam.material.opacity > 0.01) grp.beam.material.opacity = 0.13 * breathe;
      if (grp.ring.material.opacity > 0.01) grp.ring.material.opacity = 0.16 * breathe;
      grp.g.position.y = grp.y + Math.sin(t * 0.7 + ph) * 0.06;
    }
  }
}
