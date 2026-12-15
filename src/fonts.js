/* 灵墟 · 统一衬线字体
 * 只打包一份 Noto Serif SC 子集（OFL 1.1，见 assets/fonts/LICENSE-NotoSerifSC.txt），
 * 用运行时 baseURI 解析，保证 file:// 单文件版与 dist 多页版都能命中。
 */
const STYLE_ID = 'lingxu-serif-font';

export function ensureSerifFont() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const href = new URL('./assets/fonts/NotoSerifSC-subset.woff2', document.baseURI).href;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `@font-face{font-family:"Lingxu Serif";src:url("${href}") format("woff2");font-weight:200 900;font-style:normal;font-display:swap}`;
  document.head.appendChild(style);
}
