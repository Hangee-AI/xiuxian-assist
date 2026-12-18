/* W7-B4 · 统一图标（40 枚）· 由 scripts/art/build-w7-b4-icons.py 生成，勿手改。
 * 统一 viewBox 0 0 32 32；线宽 1.75；圆头圆角；透明底；线性 + 低透明填色。
 * 深色 / 高对比两套通过 CSS 变量与 html[data-contrast="high"] 自动切换。 */
export const W7_ICON_META = [
  { name: 'fate-jiangu', label: '剑骨', category: '命格' },
  { name: 'fate-yaoren', label: '药人之体', category: '命格' },
  { name: 'fate-tiansha', label: '天煞孤星', category: '命格' },
  { name: 'fate-fuyuan', label: '福缘深厚', category: '命格' },
  { name: 'fate-shoucai', label: '守财奴', category: '命格' },
  { name: 'fate-canjuan', label: '残卷命格', category: '命格' },
  { name: 'fate-zaohui', label: '早慧', category: '命格' },
  { name: 'fate-wancheng', label: '晚成', category: '命格' },
  { name: 'fate-qingzhong', label: '情种', category: '命格' },
  { name: 'fate-danxin', label: '丹心', category: '命格' },
  { name: 'fate-jianghu', label: '江湖客', category: '命格' },
  { name: 'fate-kuxiu', label: '苦修者', category: '命格' },
  { name: 'fate-wuzi', label: '无字命', category: '命格' },
  { name: 'fate-chengye', label: '承业', category: '命格' },
  { name: 'realm-zhuji', label: '筑基', category: '境界' },
  { name: 'realm-jindan', label: '金丹', category: '境界' },
  { name: 'realm-yuanying', label: '元婴', category: '境界' },
  { name: 'realm-huashen', label: '化神', category: '境界' },
  { name: 'act-seclude', label: '静修', category: '行动' },
  { name: 'act-travel', label: '游历', category: '行动' },
  { name: 'act-visit', label: '访友', category: '行动' },
  { name: 'act-work', label: '营生', category: '行动' },
  { name: 'act-explore', label: '探秘境', category: '行动' },
  { name: 'act-rest', label: '休养', category: '行动' },
  { name: 'ledger-debt', label: '借出去的钱', category: '账本' },
  { name: 'ledger-favor', label: '人情', category: '账本' },
  { name: 'ledger-grudge', label: '仇', category: '账本' },
  { name: 'ledger-pact', label: '约', category: '账本' },
  { name: 'skill-dan', label: '丹道', category: '技能' },
  { name: 'skill-fu', label: '制符', category: '技能' },
  { name: 'skill-zhen', label: '阵法', category: '技能' },
  { name: 'skill-sword', label: '剑意', category: '技能' },
  { name: 'res-lingshi', label: '灵石', category: '资源' },
  { name: 'res-herb', label: '草药', category: '资源' },
  { name: 'res-tally', label: '信物', category: '资源' },
  { name: 'res-material', label: '材料', category: '资源' },
  { name: 'res-scroll', label: '神功 / 残页', category: '资源' },
  { name: 'codex-beast', label: '百妖', category: '图鉴' },
  { name: 'codex-mount', label: '坐骑', category: '图鉴' },
  { name: 'codex-people', label: '众生', category: '图鉴' },
];
export const W7_ICON_NAMES = W7_ICON_META.map((x) => x.name);
const W7_ICON_BODIES = {
  'fate-jiangu': `<path d="M16 3 L19 8 V20 L16 23 L13 20 V8 Z" class="w7-fill"/> <path d="M10 23 H22"/> <path d="M16 23 V27"/> <circle cx="10" cy="23" r="1.6" class="w7-solid"/> <circle cx="22" cy="23" r="1.6" class="w7-solid"/> <path d="M16 27 C13.5 27 13 28.5 14.5 29 M16 27 C18.5 27 19 28.5 17.5 29"/> <path d="M16 9 V18"/>`,
  'fate-yaoren': `<path d="M16 4 C13.5 4 12.5 6.5 12.5 8.5 C12.5 10.5 14 11.5 15.5 12 C11 13.5 8.5 16.5 8.5 20.5 C8.5 25 12 28 16 28 C20 28 23.5 25 23.5 20.5 C23.5 16.5 21 13.5 16.5 12 C18 11.5 19.5 10.5 19.5 8.5 C19.5 6.5 18.5 4 16 4 Z" class="w7-fill"/> <path d="M10.5 17 C13 18.5 19 18.5 21.5 17"/> <path d="M16 4 C16.5 2 18.5 1.5 20 2.5"/> <path d="M20 2.5 C22 1.5 24 2.5 24.5 4.5 C22 5 20.5 5.5 19.5 7"/>`,
  'fate-tiansha': `<path d="M16 3 L18.2 8.8 L24 11 L18.2 13.2 L16 19 L13.8 13.2 L8 11 L13.8 8.8 Z" class="w7-fill"/> <path d="M4 27 L11 21 L15 24 L21 17 L28 27"/> <path d="M16 23.5 V27"/> <circle cx="26" cy="6" r="1" class="w7-solid" stroke="none"/>`,
  'fate-fuyuan': `<path d="M6 17 C4.2 17 3.2 15.4 3.8 13.8 C4.4 12.2 6 11.6 7.5 11.8 C8 8 11 5 14.8 5 C18.8 5 22 7.6 23 11.4 C26 10.8 28.6 12.8 28.6 15.6 C28.6 18.3 26.4 20.4 23.6 20.4 H8" class="w7-fill"/> <path d="M16 20.4 V23"/> <path d="M12 25 C12 23.4 14 22.8 15 24.2 C16 22.8 18 23.4 18 25 C18 26.6 16 27.6 15 29 C14 27.6 12 26.6 12 25 Z" class="w7-fill"/>`,
  'fate-shoucai': `<circle cx="16" cy="17" r="9.5" class="w7-fill"/> <rect x="13" y="14" width="6" height="6" rx="0.8"/> <path d="M16 7.5 V10 M16 24 V26.5"/> <path d="M13 4 H19 M16 4 V7.5"/> <path d="M16 26.5 L13.5 29 M16 26.5 L18.5 29"/>`,
  'fate-canjuan': `<path d="M9 5 H24 V19 L19 25 H9 Z" class="w7-fill"/> <path d="M6 5 V25"/> <path d="M12 10 H19 M12 14 H17"/> <path d="M19 25 L20 21 L23 22"/> <path d="M9 5 C7 5 6 5 6 7"/>`,
  'fate-zaohui': `<path d="M10 27 H22 M16 19 V27"/> <path d="M9 18 C9 21.5 12 24 16 24 C20 24 23 21.5 23 18 Z" class="w7-fill"/> <path d="M16 17 C13.8 14.2 14.8 11 16 8 C17.2 11 18.2 14.2 16 17 Z" class="w7-solid"/> <path d="M10 13 C8.5 12 8.5 10 9.5 8.5 M22 13 C23.5 12 23.5 10 22.5 8.5"/>`,
  'fate-wancheng': `<path d="M13 27 C13 22 12 18 12 15 C12 12 14 10 16 10 C18 10 20 12 20 15 C20 18 19 22 19 27" class="w7-fill"/> <path d="M8 27 H24"/> <path d="M16 12 C16 8.5 19 5.5 23 4.5"/> <path d="M23 4.5 C25 5.5 26 7.5 25 9.5 C23 9 21.5 8 21 6.5" class="w7-fill"/> <path d="M13 20 C11 19.5 9.5 20.5 9 22"/>`,
  'fate-qingzhong': `<circle cx="11.5" cy="12" r="5" class="w7-fill"/> <circle cx="20.5" cy="12" r="5" class="w7-fill"/> <path d="M16 17 V28"/> <path d="M13 22.5 L16 25.5 L19 22.5"/> <path d="M13 28.5 H19"/> <path d="M16 7 C14 4.5 11 4.5 10 7 M16 7 C18 4.5 21 4.5 22 7"/>`,
  'fate-danxin': `<path d="M16 27 C8 21 5 16 7 11.5 C9 8 13 8.5 16 12 C19 8.5 23 8 25 11.5 C27 16 24 21 16 27 Z" class="w7-fill"/> <path d="M16 21.5 C13.5 19 14 15.5 16 13 C18 15.5 18.5 19 16 21.5 Z" class="w7-solid"/>`,
  'fate-jianghu': `<path d="M6 17 C8 8 11 5 16 5 C21 5 24 8 26 17 Z" class="w7-fill"/> <path d="M4 17 H28"/> <path d="M6 23 C9 21 12 25 15 23 C18 21 21 25 24 23"/> <path d="M8 27 C10.5 25.5 13 28 15.5 26.5 C18 25 20.5 28 23 26.5"/>`,
  'fate-kuxiu': `<path d="M6 18 C6 12.5 10 9.5 16 9.5 C22 9.5 26 12.5 26 18 C26 22.5 22 25 16 25 C10 25 6 22.5 6 18 Z" class="w7-fill"/> <path d="M8.5 18 C11 20 21 20 23.5 18"/> <path d="M21 6 L26 11"/> <circle cx="21.5" cy="5.5" r="2.2" class="w7-solid"/> <path d="M5 28 H27"/>`,
  'fate-wuzi': `<path d="M11 27 V12 C11 7 12.5 4 16 4 C19.5 4 21 7 21 12 V27 Z" class="w7-fill"/> <path d="M7 27 H25"/> <path d="M12.5 17 C14 15.5 15.5 18 17 16.5 C18.5 15 20 17 21 16"/> <path d="M19 4 L20.5 6.5 L18.5 8.5"/> <path d="M9 22 C7.5 22 7 20.5 8 19.5"/>`,
  'fate-chengye': `<rect x="9" y="13" width="14" height="13" rx="1.5" class="w7-fill"/> <path d="M13 13 V7 C13 5.5 14 5 15 5 H17 C18 5 19 5.5 19 7 V13"/> <path d="M12.5 18 H19.5 M16 17 V22.5"/> <path d="M23 19 C25.5 19 26.5 21 25.5 23 M25.5 23 L24 22 M25.5 23 L27 22"/>`,
  'realm-zhuji': `<path d="M4 27 H28 M8 22.5 H24 M11.5 18 H20.5" /> <path d="M8 27 V22.5 H24 V27" class="w7-fill"/> <path d="M16 18 V9"/> <circle cx="16" cy="6.5" r="2.6" class="w7-solid"/>`,
  'realm-jindan': `<circle cx="16" cy="16" r="7.5" class="w7-fill"/> <path d="M12 16 C12 13 14.8 11.2 17.4 12.4 C20 13.6 20.4 17.4 17.8 19.2 C15.2 21 12 19.2 12 16 Z"/> <path d="M5 16 C5 10 10 5 16 5 M27 16 C27 22 22 27 16 27"/> <circle cx="16" cy="16" r="1.2" class="w7-solid" stroke="none"/>`,
  'realm-yuanying': `<circle cx="16" cy="14" r="4" class="w7-solid"/> <path d="M16 29 C12 26 10 22.5 10 19 C12 20 14 21.5 16 23.5 C18 21.5 20 20 22 19 C22 22.5 20 26 16 29 Z" class="w7-fill"/> <path d="M7.5 20 C7.5 15.5 9.5 12.5 12.5 11.5 C11.5 14.5 11.5 17.5 12.5 20.5"/> <path d="M24.5 20 C24.5 15.5 22.5 12.5 19.5 11.5 C20.5 14.5 20.5 17.5 19.5 20.5"/> <path d="M16 4 V6.5 M9.5 6 L11 8 M22.5 6 L21 8"/>`,
  'realm-huashen': `<circle cx="16" cy="10" r="3.2" class="w7-solid"/> <path d="M11 26 C11 20 13 15.5 16 15.5 C19 15.5 21 20 21 26 Z" class="w7-fill"/> <path d="M9 5 L7.5 4 M16 3 V2.2 M23 5 L24.5 4"/> <path d="M5 28 C8 26 11 29 14.5 27 C18 25 21 29 27 27"/>`,
  'act-seclude': `<path d="M8 18 H24 L22 25 C21 26.2 19 27 16 27 C13 27 11 26.2 10 25 Z" class="w7-fill"/> <path d="M10.5 27 V29 M21.5 27 V29 M16 27 V29"/> <path d="M13 17 V11 M16 17 V9 M19 17 V11"/> <path d="M16 9 C14 7.5 18 5.5 16 3.5"/>`,
  'act-travel': `<path d="M10 28 L16 4"/> <circle cx="20" cy="11" r="4.2" class="w7-fill"/> <path d="M16.5 13.5 L13.5 17.5 M18 7.5 C20 6 23 7.5 23.5 10"/> <path d="M4 25 C7.5 23 10.5 26 14 24"/> <path d="M21 24 C24 22.5 26.5 25 29 23.5"/>`,
  'act-visit': `<path d="M6.5 15 H14 L13 20 C12.5 21.5 11.5 22 10.5 22 C9.5 22 8.5 21.5 8 20 Z" class="w7-fill"/> <path d="M18 17 H25.5 L24.5 22 C24 23.5 23 24 22 24 C21 24 20 23.5 19.5 22 Z" class="w7-fill"/> <path d="M10 12 C8 10 12 9 10 6.5 M19.5 13.5 C17.5 11.5 21.5 10.5 19.5 8"/> <path d="M7 15 C7 16.5 8 17 9 17 M20.5 17 C20.5 18.5 21.5 19 22.5 19"/>`,
  'act-work': `<path d="M16 9 V26 M11 27 H21"/> <path d="M5 9 H27"/> <path d="M6.5 9 L4 16 M9.5 9 L12 16 M22.5 9 L20 16 M25.5 9 L28 16"/> <path d="M4 16 H12 C11 20 5 20 4 16 Z" class="w7-fill"/> <path d="M20 16 H28 C27 20 21 20 20 16 Z" class="w7-fill"/> <circle cx="16" cy="6" r="2" class="w7-solid"/>`,
  'act-explore': `<path d="M3 27 L11.5 9 L15.5 17 L20 7 L29 27 Z" class="w7-fill"/> <path d="M13 27 V20 C13 17.2 14.5 15.5 16 15.5 C17.5 15.5 19 17.2 19 20 V27"/> <path d="M16 27 V29"/> <path d="M22 11 L24 9"/>`,
  'act-rest': `<path d="M5.5 15 H26.5 C25.5 22 21.5 26 16 26 C10.5 26 6.5 22 5.5 15 Z" class="w7-fill"/> <path d="M12 26 H20"/> <path d="M12 11.5 C10 9 14 7 12 4 M20 11.5 C18 9 22 7 20 4"/> <path d="M10 20 C13 18.5 19 18.5 22 20"/>`,
  'ledger-debt': `<circle cx="11" cy="19" r="6" class="w7-fill"/> <rect x="9" y="17" width="4" height="4" rx="0.5"/> <path d="M18 7 H27 V22 H18 Z" class="w7-fill"/> <path d="M20.5 12 H24.5 M20.5 16 H24.5"/> <path d="M11 13 C15 12 18 13 18 15"/>`,
  'ledger-favor': `<path d="M8 6 H24 V26 H8 Z" class="w7-fill"/> <path d="M12 9 V23 M16 9 V23 M20 9 V23"/> <path d="M6.5 16 H25.5"/> <circle cx="16" cy="16" r="2.6" class="w7-solid"/> <path d="M16 18.6 V22"/>`,
  'ledger-grudge': `<path d="M6 6 L10 7 L23 23 L21 25 L5 10 Z" class="w7-fill"/> <path d="M26 6 L22 7 L9 23 L11 25 L27 10 Z" class="w7-fill"/> <path d="M7 21 L11 25 M25 21 L21 25"/> <path d="M14 15 L18 17"/>`,
  'ledger-pact': `<path d="M6 8 H26 V24 H6 Z" class="w7-fill"/> <path d="M16 8 L14 12 L18 15 L14 18 L17 22 L16 24"/> <circle cx="10" cy="16" r="1.3" class="w7-solid" stroke="none"/> <circle cx="22" cy="16" r="1.3" class="w7-solid" stroke="none"/> <path d="M16 4 C17.5 2.5 20 3 20 5 M16 4 C14.5 2.5 12 3 12 5"/>`,
  'skill-dan': `<circle cx="16" cy="11" r="4.2" class="w7-solid"/> <path d="M14.5 9.5 C15.5 8.5 17 8.8 17.8 9.8"/> <path d="M7 18 H25 L23 25 C22 26.5 19.5 27.5 16 27.5 C12.5 27.5 10 26.5 9 25 Z" class="w7-fill"/> <path d="M10 27.5 V28.5 M22 27.5 V28.5"/> <path d="M11 15 C12 16 12 17 11 18 M21 15 C20 16 20 17 21 18"/>`,
  'skill-fu': `<path d="M10 4 H22 V25 L16 29 L10 25 Z" class="w7-fill"/> <path d="M16 7 V25"/> <path d="M12 11 L16 14 L20 11 M12 18 L16 21 L20 18"/> <path d="M15 5.5 H17"/>`,
  'skill-zhen': `<path d="M10 4 H22 L28 10 V22 L22 28 H10 L4 22 V10 Z" class="w7-fill"/> <path d="M16 8 L24 16 L16 24 L8 16 Z"/> <circle cx="16" cy="16" r="2" class="w7-solid"/> <path d="M16 4 V8 M16 24 V28 M4 16 H8 M24 16 H28"/>`,
  'skill-sword': `<path d="M25 3 L28 6 L13 21 L10 18 Z" class="w7-fill"/> <path d="M8 17 L15 24"/> <path d="M11 20 L5 26"/> <circle cx="4.5" cy="26.5" r="1.8" class="w7-solid"/> <path d="M6 12 C9 7 15 5 21 7"/> <path d="M4 19 C6 21 9 21 11 19"/>`,
  'res-lingshi': `<path d="M16 3.5 L25 10.5 L22.5 26.5 L9.5 26.5 L7 10.5 Z" class="w7-fill"/> <path d="M7 10.5 L16 15 L25 10.5 M16 3.5 V15 M16 15 L22.5 26.5 M16 15 L9.5 26.5"/> <path d="M13 10 L16 7.5 L19 10"/>`,
  'res-herb': `<path d="M16 28 V8"/> <path d="M16 20 C11 20 8 17 7 13 C12 13 15 15.5 16 19.5 Z" class="w7-fill"/> <path d="M16 16 C21 16 24 13 25 9 C20 9 17 11.5 16 15.5 Z" class="w7-fill"/> <path d="M16 11 C13 8 13 5 16 3 C19 5 19 8 16 11 Z" class="w7-fill"/> <path d="M16 28 C13.5 29.5 11.5 29 10.5 28 M16 28 C18.5 29.5 20.5 29 21.5 28"/>`,
  'res-tally': `<path d="M10 4 H22 L24 8 V19 C24 23.5 20 27 16 28.5 C12 27 8 23.5 8 19 V8 Z" class="w7-fill"/> <circle cx="16" cy="10" r="2"/> <path d="M12 15 H20"/> <path d="M16 28.5 V29 M13 29 H19"/>`,
  'res-material': `<path d="M9 12 C8 15 6.5 18 6.5 21.5 C6.5 25.5 10 28 16 28 C22 28 25.5 25.5 25.5 21.5 C25.5 18 24 15 23 12 Z" class="w7-fill"/> <path d="M9 12 H23"/> <path d="M12 12 C11 8.5 12.5 6.5 13.5 9 C14.5 6 17.5 6 18.5 9 C19.5 6.5 21 8.5 20 12"/> <path d="M11 19 C13.5 20.5 18.5 20.5 21 19"/>`,
  'res-scroll': `<path d="M8 9 H24 V23 H8 Z" class="w7-fill"/> <path d="M6 7 V25 M26 7 V25"/> <path d="M8 9 C6 9 6 12 8 12 M24 20 C26 20 26 23 24 23"/> <path d="M7 16 H25"/> <circle cx="16" cy="16" r="2.6" class="w7-solid"/> <path d="M16 18.6 V21"/>`,
  'codex-beast': `<path d="M8 7 L11.5 13 M24 7 L20.5 13"/> <path d="M8 12 H24 L22 23.5 C20 26.5 18 28 16 28 C14 28 12 26.5 10 23.5 Z" class="w7-fill"/> <path d="M11 17 L14.5 19 L12 21 Z" class="w7-solid"/> <path d="M21 17 L17.5 19 L20 21 Z" class="w7-solid"/> <path d="M13 24 L14 26 M19 24 L18 26"/>`,
  'codex-mount': `<path d="M13 27 C10 23 10 17.5 12 14.5 C13 12.5 15 11.5 16 11.5 C17 11.5 19 12.5 20 14.5 C22 17.5 22 23 19 27 Z" class="w7-fill"/> <path d="M11.5 14.5 L7.5 12.5 M20.5 14.5 L24.5 12.5"/> <path d="M13 12 C11 8.5 8 6.5 4.5 6.5 M8.5 8 C8 5 10 4 12 4"/> <path d="M19 12 C21 8.5 24 6.5 27.5 6.5 M23.5 8 C24 5 22 4 20 4"/> <path d="M15 21 H17"/>`,
  'codex-people': `<circle cx="12.5" cy="10" r="3.2" class="w7-solid"/> <path d="M5 28 C5 21 8 16 12.5 16 C17 16 20 21 20 28 Z" class="w7-fill"/> <circle cx="23" cy="8.5" r="2.6" class="w7-fill"/> <path d="M19.5 28 C19.5 22 21 17 23 17 C25.5 17 27.5 20 28 25 V28 Z" class="w7-fill"/>`,
};

export function w7Icon(name, size = 18, cls = '') {
  const body = W7_ICON_BODIES[name];
  if (!body) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}" class="w7-ico${cls ? ` ${cls}` : ''}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}
export function w7Has(name) { return !!W7_ICON_BODIES[name]; }

/* 命格 14 */
export function w7FateIcon(id, size = 20, cls = '') {
  return w7Icon(`fate-${id}`, size, cls);
}

/* 境界 4（练气沿用静修吐纳入图标） */
const W7_REALM = { '练气': 'act-seclude', '筑基': 'realm-zhuji', '金丹': 'realm-jindan', '元婴': 'realm-yuanying', '化神': 'realm-huashen' };
export function w7RealmIcon(name, size = 16, cls = '') {
  return w7Icon(W7_REALM[name] || 'act-seclude', size, cls);
}

/* 行动 6 */
export function w7ActionIcon(id, size = 18, cls = '') {
  return w7Icon(`act-${id}`, size, cls);
}

/* 账本 4 类 */
export function w7LedgerIcon(kind, size = 16, cls = '') {
  return w7Icon(`ledger-${kind}`, size, cls);
}

/* 技能 / 旧位图图标映射 */
const W7_SKILL = {
  dan: 'skill-dan', fu: 'skill-fu', zhen: 'skill-zhen', sword: 'skill-sword',
  pill: 'skill-dan', talisman: 'skill-fu',
  attack: 'skill-sword', guard: 'skill-zhen', borrow: 'fate-fuyuan', charm: 'skill-fu', retreat: 'act-travel',
};
export function w7SkillIcon(key, size = 18, cls = '') {
  return w7Icon(W7_SKILL[key] || 'skill-dan', size, cls);
}

/* 资源 7 */
const W7_RESOURCE = {
  '灵石': 'res-lingshi', '丹药': 'skill-dan', '护身符': 'skill-fu', '草药': 'res-herb',
  '信物': 'res-tally', '材料': 'res-material', '神功': 'res-scroll',
};
export function w7ResourceIcon(label, size = 14, cls = '') {
  return w7Icon(W7_RESOURCE[label] || 'res-lingshi', size, cls);
}

/* 图鉴 10 类 + 新玩法 6 类 */
const W7_CODEX = {
  people: 'codex-people', close: 'fate-qingzhong', sworn: 'ledger-pact', beasts: 'codex-beast',
  recipes: 'skill-dan', adv: 'res-scroll', paths: 'act-travel', mounts: 'codex-mount',
  endings: 'fate-wuzi', minds: 'fate-danxin',
  duel: 'skill-sword', g3_recipe: 'skill-fu', g3_product: 'skill-dan',
  scenery: 'act-explore', relics: 'res-tally', treasure: 'res-material',
};
export function w7CodexIcon(cat, size = 16, cls = '') {
  return w7Icon(W7_CODEX[cat] || 'res-scroll', size, cls);
}

/* 成就分组（7 组，覆盖卡面 5 类口径） */
const W7_ACH_GROUP = {
  start: 'fate-jianghu', rank: 'realm-jindan', years: 'act-rest', endings: 'fate-wuzi',
  bonds: 'fate-qingzhong', meta: 'fate-chengye', play: 'act-explore',
};
export function w7AchGroupIcon(group, size = 16, cls = '') {
  return w7Icon(W7_ACH_GROUP[group] || 'res-tally', size, cls);
}

/* 成就单条旧字形 → 新图标（未列出的按分组兜底） */
const W7_ACH_CHAR = {
  '印': 'res-tally', '签': 'res-scroll', '岁': 'act-rest', '剑': 'skill-sword', '丹': 'skill-dan',
  '心': 'fate-danxin', '账': 'ledger-debt', '路': 'act-travel', '基': 'realm-zhuji',
  '金': 'realm-jindan', '婴': 'realm-yuanying', '神': 'realm-huashen', '冠': 'fate-zaohui',
  '立': 'realm-zhuji', '惑': 'fate-zaohui', '命': 'fate-jianghu', '稀': 'fate-wancheng',
  '碑': 'fate-wuzi', '还': 'ledger-debt', '推': 'ledger-pact', '回': 'act-travel',
  '名': 'fate-wuzi', '雷': 'skill-zhen', '出': 'act-travel', '井': 'res-herb', '灯': 'fate-zaohui',
  '魔': 'fate-tiansha', '传': 'fate-chengye', '缘': 'fate-fuyuan', '徒': 'fate-qingzhong',
  '长': 'fate-wancheng', '骑': 'codex-mount', '狱': 'skill-sword', '深': 'act-explore',
  '死': 'fate-wuzi', '载': 'fate-chengye', '世': 'act-explore', '六': 'codex-beast',
  '斗': 'skill-sword', '敌': 'codex-beast', '炉': 'skill-dan', '符': 'skill-fu', '方': 'skill-zhen',
  '成': 'realm-zhuji', '山': 'act-explore', '物': 'res-tally', '景': 'act-explore', '览': 'res-scroll',
  '信': 'res-tally', '破': 'realm-zhuji', '匣': 'res-material', '册': 'res-scroll', '新': 'fate-fuyuan',
};
export function w7AchIcon(iconChar, group = 'start', size = 20, cls = '') {
  return w7Icon(W7_ACH_CHAR[iconChar] || W7_ACH_GROUP[group] || 'res-tally', size, cls);
}
