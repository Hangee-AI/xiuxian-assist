/* 灵墟 · 共享画质档位
 * ------------------------------------------------------------
 * 后山 hub 与秘境四图共用同一份三档定义，避免两边各写一套。
 * hub 用 pixel/bloom/shadow/rain/env；秘境用 pixel/bloom/shadow/dof，
 * 后续逐图对齐时只在这里调数值，不再散落在各页面里。
 */

export const QUALITY_TIERS = Object.freeze([
  Object.freeze({ name: '高', pixel: 1.75, bloom: 1, shadow: 2048, rain: 1, env: 0.55 }),
  Object.freeze({ name: '中', pixel: 1.25, bloom: 0.88, shadow: 1024, rain: 0.72, env: 0.35 }),
  Object.freeze({ name: '低', pixel: 0.9, bloom: 0.76, shadow: 768, rain: 0.5, env: 0 }),
]);

/* 秘境档位沿用 core.js 的基线：high 标准 DOF / medium 弱 DOF / low 关 DOF。 */
export const REALM_TIERS = Object.freeze([
  Object.freeze({ pixel: 1.6, shadow: 2048, bloom: 1, dof: Object.freeze({ aperture: 0.00075, maxblur: 0.004 }) }),
  Object.freeze({ pixel: 1.25, shadow: 1024, bloom: 0.9, dof: Object.freeze({ aperture: 0.0006, maxblur: 0.0035 }) }),
  Object.freeze({ pixel: 0.95, shadow: 768, bloom: 0.78, dof: null }),
]);

export function tierAt(index, tiers = QUALITY_TIERS) {
  const i = Math.max(0, Math.min(tiers.length - 1, Math.round(Number(index) || 0)));
  return tiers[i];
}

/** ?q=low 时高档像素比降到 1，其余档位保持基线。 */
export function realmTierAt(index, low = false) {
  const t = tierAt(index, REALM_TIERS);
  return low && index === 0 ? { ...t, pixel: 1 } : t;
}

/**
 * 生成环境探针控制器。换档/换天候时复用，不重复烘 PMREM。
 * @param {object} o
 * @param {THREE.Scene} o.scene 目标场景
 * @param {(night:boolean)=>any} o.ensureEnv 按天候返回 PMREM render target
 * @param {()=>boolean} o.isNight 当前是否夜雨
 */
export function createEnvController({ scene, ensureEnv, isNight }) {
  let envNight = null;
  return {
    apply(index) {
      const q = tierAt(index);
      if (!q || !(q.env > 0)) {
        scene.environment = null;
        scene.environmentIntensity = 0;
        envNight = null;
        return;
      }
      const night = !!isNight();
      if (envNight !== night) {
        const rt = ensureEnv(night);
        scene.environment = rt ? rt.texture : null;
        envNight = night;
      }
      scene.environmentIntensity = q.env;
    },
    reset() {
      envNight = null;
    },
  };
}
