/* 灵墟 · 统一衬线字体
 * H-07 起 NotoSerifSC-subset.woff2 已入库（public/assets/fonts，构建后为 dist/assets/fonts）；
 * 来源与许可见 docs/art/LICENSE_LEDGER_H07.md。仍保留系统衬线兜底。
 */
const STYLE_ID = 'lingxu-serif-font';
const FONT_URL = './assets/fonts/NotoSerifSC-subset.woff2';

export function ensureSerifFont() {
  if (!FONT_URL || typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const href = new URL(FONT_URL, document.baseURI).href;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `@font-face{font-family:"Lingxu Serif";src:url("${href}") format("woff2");font-weight:200 900;font-style:normal;font-display:swap}`;
  document.head.appendChild(style);
}
