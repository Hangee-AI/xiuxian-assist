/* 灵墟 · 统一衬线字体
 * NotoSerifSC-subset.woff2 当前不在仓库（见 MISSING-ASSETS.md），
 * 因此默认不注入 @font-face，避免每个页面都请求 404；各页 CSS 的 --serif 已给系统衬线兜底。
 * 补齐字体文件后，把 FONT_URL 设为 './assets/fonts/NotoSerifSC-subset.woff2' 即可恢复。
 */
const STYLE_ID = 'lingxu-serif-font';
const FONT_URL = '';

export function ensureSerifFont() {
  if (!FONT_URL || typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const href = new URL(FONT_URL, document.baseURI).href;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `@font-face{font-family:"Lingxu Serif";src:url("${href}") format("woff2");font-weight:200 900;font-style:normal;font-display:swap}`;
  document.head.appendChild(style);
}
