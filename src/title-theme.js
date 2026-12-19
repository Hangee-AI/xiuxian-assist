/* R-21 H4（2026-12-19）：W7-C1 标题页主题曲《入墟》下线（文件保留，不再引用）。
 * 标题页改回 0.4.0 旧曲库：由 src/bgm.js 播 bgm-1..6.mp3（随机/设置指定）。
 * 本文件保留为兼容适配层——src/main.js 仍 import { startTitleTheme }（本轮按文件边界不改 main.js）；
 * 不再加载任何 W7 主题曲文件，标题页声音统一由 src/bgm.js 承担。 */
import * as bgm from './bgm.js';

/** 旧主题曲 URL 已停用；保留空串避免外部诊断/旧测试读不到导出。 */
export const TITLE_THEME_URL = '';

/** 标题页起播：走 0.4.0 旧曲库（主菜单/日常曲）。 */
export function startTitleTheme() {
  if (typeof window === 'undefined') return;
  try {
    bgm.start({ scene: 'title', pick: 'random' });
  } catch { /* 音频不可用不影响标题页 */ }
}

/** 诊断/验收用：透传 bgm 状态并标注本模块已停用。 */
export function titleThemeState() {
  let st = {};
  try { st = bgm.debugState ? bgm.debugState() : {}; } catch { /* ignore */ }
  return {
    ...st,
    deprecated: true,
    reason: 'R-21 H4：W7-C1 主题曲已下线，标题页改用 0.4.0 旧 BGM 曲库（bgm-1..6.mp3）',
    url: TITLE_THEME_URL,
  };
}

if (typeof window !== 'undefined') {
  window.__lingxuTitleTheme = {
    start: startTitleTheme,
    state: titleThemeState,
    unlock: () => { try { window.__lingxuBgm?.unlock?.(); } catch { /* ignore */ } },
  };
}
