/**
 * NPC 立绘图库（类型池）
 * ------------------------------------------------------------------
 * 用法：出图存到 public/assets/npc/<file>，文件名与这里一致即可自动出现。
 * NPC 不是写死的：每个"岗位"（role）从池子里按存档种子抽一个，抽到谁就一直是谁。
 * 图没出（404）时立绘位置自动隐藏，文字照常显示——所以可以边出图边玩。
 *
 * 字段：
 *   id     唯一键（存档里记这个，改图别改 id）
 *   file   public/assets/npc/ 下的文件名
 *   name   出场名（可被剧本覆盖）
 *   role   岗位：dan 丹房 / sword 剑冢 / library 藏经阁 / elder 长老 / wander 奇遇路人
 *   tags   气质标签：gentle 温柔 / cold 清冷 / sharp 明艳 / dark 邪 / old 年长 / young 年少 / rough 粗豪
 *   gender 'f' | 'm'
 *   age    年龄段：young / mid / old
 */

export const NPC_POOL = [
  // ---------- 丹房：守炉的人 ----------
  { id: 'dan_01', file: 'elder_danfeng.png', name: '陈执事', role: 'dan', tags: ['old', 'gentle'], gender: 'm', age: 'old' , art: true },
  { id: 'dan_02', file: 'dan_old_woman.png', name: '柳婆婆', role: 'dan', tags: ['old', 'gentle', 'motherly'], art: true, gender: 'f', age: 'old' },
  { id: 'dan_03', file: 'dan_mid_man.png', name: '火候师兄', role: 'dan', tags: ['mid', 'rough'], art: true, gender: 'm', age: 'mid' },

  // ---------- 剑冢：看剑的人 ----------
  { id: 'sword_01', file: 'sword_keeper.png', name: '守剑人', role: 'sword', tags: ['mid', 'cold'], art: true, gender: 'm', age: 'mid' },
  { id: 'sword_02', file: 'sword_girl.png', name: '无名剑侍', role: 'sword', tags: ['young', 'cold'], art: true, gender: 'f', age: 'young' },

  // ---------- 藏经阁：抄经的人 ----------
  { id: 'lib_01', file: 'lib_old_clerk.png', name: '抄经老执事', role: 'library', tags: ['old', 'gentle'], gender: 'm', age: 'old' , art: true },
  { id: 'lib_02', file: 'lib_young_scholar.png', name: '抄书弟子', role: 'library', tags: ['young', 'gentle'], art: true, gender: 'f', age: 'young' },

  // ---------- 宗门长老（测灵根 / 主持） ----------
  { id: 'elder_01', file: 'zongzhu.png', name: '掌门', role: 'elder', tags: ['mid', 'cold'], gender: 'm', age: 'mid' , art: true },
  { id: 'elder_02', file: 'elder_measure.png', name: '测灵长老', role: 'elder', tags: ['old', 'cold'], art: true, gender: 'm', age: 'old' },
  { id: 'elder_03', file: 'elder_woman.png', name: '执法长老', role: 'elder', tags: ['mid', 'cold', 'sharp'], gender: 'f', age: 'mid', art: true },

  // ---------- 道侣候选（奇遇 / 好感线） ----------
  { id: 'lv_01', file: 'dao_lv_wenrou.png', name: '青梧', role: 'wander', tags: ['young', 'gentle'], gender: 'f', age: 'young', art: true, pid: 'qingwu' },
  { id: 'lv_02', file: 'dao_lv_mingyan.png', name: '沈红绡', role: 'wander', tags: ['young', 'sharp'], gender: 'f', age: 'young', art: true },
  { id: 'lv_03', file: 'dao_lv_swordgirl.png', name: '白棠', role: 'wander', tags: ['young', 'cold'], gender: 'f', age: 'young', art: true, pid: 'baitang' },

  // ---------- 奇遇路人（男女老少） ----------
  { id: 'w_01', file: 'w_young_boy.png', name: '小弟子', role: 'wander', tags: ['young', 'rough'], gender: 'm', age: 'young', art: true },
  { id: 'w_02', file: 'w_herb_girl.png', name: '采药丫头', role: 'wander', tags: ['young', 'gentle'], gender: 'f', age: 'young' , art: true },
  { id: 'w_03', file: 'w_old_tea.png', name: '山脚阿婆', role: 'wander', tags: ['old', 'gentle'], gender: 'f', age: 'old', art: true },
  { id: 'w_04', file: 'w_farm_woman.png', name: '农妇', role: 'wander', tags: ['mid', 'rough'], gender: 'f', age: 'mid', art: true },
  { id: 'w_05', file: 'w_rogue_cultivator.png', name: '落魄散修', role: 'wander', tags: ['mid', 'rough'], gender: 'm', age: 'mid', art: true },
  { id: 'w_06', file: 'w_storyteller.png', name: '说书人', role: 'wander', tags: ['mid', 'sharp'], gender: 'm', age: 'mid', art: true },
  { id: 'w_07', file: 'w_demon_woman.png', name: '魔道女子', role: 'wander', tags: ['young', 'dark', 'sharp'], gender: 'f', age: 'young', art: true },
  { id: 'w_08', file: 'w_mute_swordsman.png', name: '哑剑客', role: 'wander', tags: ['mid', 'cold'], gender: 'm', age: 'mid', art: true },
  { id: 'w_09', file: 'w_blind_cook.png', name: '盲厨子', role: 'wander', tags: ['old', 'gentle'], gender: 'm', age: 'old', art: true },
  { id: 'w_10', file: 'w_child_ghost.png', name: '小童', role: 'wander', tags: ['young', 'dark'], gender: 'm', age: 'young', art: true },
  { id: 'w_11', file: 'w_demon_boy.png', name: '妖修少年', role: 'wander', tags: ['young', 'dark'], gender: 'm', age: 'young', art: true },
  { id: 'w_12', file: 'w_old_priest.png', name: '游方老道', role: 'wander', tags: ['old', 'gentle'], gender: 'm', age: 'old', art: true },
  { id: 'w_13', file: 'w_caravan_woman.png', name: '商队女子', role: 'wander', tags: ['mid', 'sharp'], gender: 'f', age: 'mid', art: true },
  { id: 'w_14', file: 'w_mask_man.png', name: '面具客', role: 'wander', tags: ['mid', 'dark', 'cold'], gender: 'm', age: 'mid', art: true },
  { id: 'w_15', file: 'w_monk.png', name: '游方僧', role: 'wander', tags: ['mid', 'gentle'], gender: 'm', age: 'mid', art: true },
  { id: 'lv_04', file: 'dao_lv_elder_sister.png', name: '师叔', role: 'wander', tags: ['mid', 'sharp'], gender: 'f', age: 'mid', art: true },

  // ===== 第二批（用户实出，写实国风） =====
  { id: 'a01', file: 'a_01.png', name: '丹峰长老', role: 'elder', tags: ['old', 'cold'], gender: 'm', age: 'old' , art: true },
  { id: 'a02', file: 'a_02.png', name: '执法长老', role: 'elder', tags: ['mid', 'cold', 'sharp'], gender: 'f', age: 'mid' , art: true },
  { id: 'a05', file: 'a_05.png', name: '掌事姑姑', role: 'elder', tags: ['mid', 'gentle'], gender: 'f', age: 'mid' , art: true },
  { id: 'a09', file: 'a_09.png', name: '赤足老道', role: 'wander', tags: ['old', 'gentle'], gender: 'm', age: 'old' , art: true },
  { id: 'a10', file: 'a_10.png', name: '药庐仙子', role: 'wander', tags: ['young', 'gentle'], gender: 'f', age: 'young' , art: true },
  { id: 'lib01', file: 'lib_old_clerk.png', name: '抄经老执事', role: 'library', tags: ['old', 'gentle'], gender: 'm', age: 'old' , art: true },
  { id: 'zz', file: 'zongzhu.png', name: '掌门', role: 'elder', tags: ['mid', 'cold'], gender: 'm', age: 'mid' , art: true },
  { id: 'e01', file: 'e_01.png', name: '山脚阿婆', role: 'wander', tags: ['old', 'gentle'], gender: 'f', age: 'old' , art: true },
  { id: 'd01', file: 'd_01.png', name: '魔道客', role: 'wander', tags: ['mid', 'dark', 'cold'], gender: 'm', age: 'mid' , art: true },
  { id: 'b01', file: 'b_01.png', name: '背剑少年', role: 'wander', tags: ['young', 'cold'], gender: 'm', age: 'young' , art: true },
  { id: 'b02', file: 'b_02.png', name: '符纸丫头', role: 'wander', tags: ['young', 'sharp'], gender: 'f', age: 'young' , art: true },
  { id: 'b05', file: 'b_05.png', name: '挑水弟子', role: 'wander', tags: ['young', 'rough'], gender: 'm', age: 'young' , art: true },
  { id: 'b06', file: 'b_06.png', name: '剑修师姐', role: 'wander', tags: ['young', 'cold'], gender: 'f', age: 'young' , art: true },
  { id: 'b07', file: 'b_07.png', name: '符修弟子', role: 'wander', tags: ['young', 'gentle'], gender: 'm', age: 'young' , art: true },
  { id: 'b08', file: 'b_08.png', name: '洒扫女童', role: 'wander', tags: ['young', 'gentle'], gender: 'f', age: 'young' , art: true },
  { id: 'b09', file: 'b_09.png', name: '体修师兄', role: 'wander', tags: ['young', 'rough'], gender: 'm', age: 'young' , art: true },
  { id: 'b10', file: 'b_10.png', name: '阵修师姐', role: 'wander', tags: ['young', 'cold'], gender: 'f', age: 'young' , art: true },
  { id: 'c01', file: 'c_01.png', name: '青梧', role: 'wander', tags: ['young', 'gentle'], gender: 'f', age: 'young' , art: true },
  { id: 'c03', file: 'c_03.png', name: '白棠', role: 'wander', tags: ['young', 'cold'], gender: 'f', age: 'young' , art: true },
  { id: 'c04', file: 'c_04.png', name: '绛衣', role: 'wander', tags: ['young', 'dark', 'sharp'], gender: 'f', age: 'young' , art: true },
  { id: 'c06', file: 'c_06.png', name: '师叔', role: 'wander', tags: ['mid', 'sharp'], gender: 'f', age: 'mid' , art: true },
  { id: 'c07', file: 'c_07.png', name: '赭衣刀客', role: 'wander', tags: ['young', 'rough'], gender: 'f', age: 'young' , art: true },
  { id: 'c08', file: 'c_08.png', name: '书斋女子', role: 'wander', tags: ['young', 'gentle'], gender: 'f', age: 'young' , art: true },
  { id: 'c09', file: 'c_09.png', name: '蒙面客', role: 'wander', tags: ['young', 'dark', 'cold'], gender: 'f', age: 'young' , art: true },
  { id: 'c10', file: 'c_10.png', name: '紫衣夫人', role: 'wander', tags: ['young', 'sharp'], gender: 'f', age: 'young' , art: true },
  { id: 'whg', file: 'w_herb_girl.png', name: '采药丫头', role: 'wander', tags: ['young', 'gentle'], gender: 'f', age: 'young' , art: true },

  // ===== 第三批（写实国风 · 白底抠透明 420×630 WebP） =====
  // 以后再加图：照格式补一行 { id, file, gender, art: true } 即可，
  // ART_FACES 会自动按 file 去重，随机人物一人一张，永远不会撞脸。
  { id: 'n48', file: 'n48.webp', name: '玄袍客', role: 'wander', tags: ['dark', 'cold'], gender: 'm', age: 'mid', art: true },
  { id: 'n49', file: 'n49.webp', name: '紫衣娘子', role: 'wander', tags: ['dark', 'sharp'], gender: 'f', age: 'young', art: true },
  { id: 'n50', file: 'n50.webp', name: '兜帽老道', role: 'wander', tags: ['old', 'cold'], gender: 'm', age: 'old', art: true },
  { id: 'n51', file: 'n51.webp', name: '散发翁', role: 'wander', tags: ['old', 'rough'], gender: 'm', age: 'old', art: true },
  { id: 'n52', file: 'n52.webp', name: '捧炉翁', role: 'wander', tags: ['old', 'gentle'], gender: 'm', age: 'old', art: true },
  { id: 'n53', file: 'n53.webp', name: '红衣娘子', role: 'wander', tags: ['young', 'sharp'], gender: 'f', age: 'young', art: true },
  { id: 'n54', file: 'n54.webp', name: '青面笠客', role: 'wander', tags: ['dark', 'cold'], gender: 'm', age: 'mid', art: true },
  { id: 'n55', file: 'n55.webp', name: '白衣剑侍', role: 'wander', tags: ['young', 'cold'], gender: 'f', age: 'young', art: true },
  { id: 'n56', file: 'n56.webp', name: '斋堂婆子', role: 'wander', tags: ['old', 'gentle'], gender: 'f', age: 'old', art: true },
  { id: 'n57', file: 'n57.webp', name: '抱筒小童', role: 'wander', tags: ['young', 'rough'], gender: 'm', age: 'young', art: true },
  { id: 'n58', file: 'n58.webp', name: '樵夫', role: 'wander', tags: ['mid', 'rough'], gender: 'm', age: 'mid', art: true },
  { id: 'n59', file: 'n59.webp', name: '提篮丫头', role: 'wander', tags: ['young', 'gentle'], gender: 'f', age: 'young', art: true },
  { id: 'n60', file: 'n60.webp', name: '提灯客', role: 'wander', tags: ['dark', 'rough'], gender: 'm', age: 'mid', art: true },
  { id: 'n61', file: 'n61.webp', name: '挑担脚夫', role: 'wander', tags: ['mid', 'rough'], gender: 'm', age: 'mid', art: true },
  { id: 'n62', file: 'n62.webp', name: '背笈书生', role: 'wander', tags: ['young', 'gentle'], gender: 'm', age: 'young', art: true },
  { id: 'n63', file: 'n63.webp', name: '布衣少年', role: 'wander', tags: ['young', 'rough'], gender: 'm', age: 'young', art: true },
  { id: 'n64', file: 'n64.webp', name: '灰袍管事', role: 'wander', tags: ['mid', 'gentle'], gender: 'm', age: 'mid', art: true },
  { id: 'n65', file: 'n65.webp', name: '负薪老翁', role: 'wander', tags: ['old', 'rough'], gender: 'm', age: 'old', art: true },
  { id: 'n66', file: 'n66.webp', name: '合十老僧', role: 'wander', tags: ['old', 'gentle'], gender: 'm', age: 'old', art: true },
  { id: 'n67', file: 'n67.webp', name: '皮甲少年', role: 'wander', tags: ['young', 'rough'], gender: 'm', age: 'young', art: true },
  { id: 'n68', file: 'n68.webp', name: '紫发仙子', role: 'wander', tags: ['young', 'cold'], gender: 'f', age: 'young', art: true },
  { id: 'n69', file: 'n69.webp', name: '雾中女子', role: 'wander', tags: ['dark', 'cold'], gender: 'f', age: 'young', art: true },
  { id: 'n70', file: 'n70.webp', name: '抱琴客', role: 'wander', tags: ['mid', 'gentle'], gender: 'm', age: 'mid', art: true },
  { id: 'n71', file: 'n71.webp', name: '黑衣剑客', role: 'wander', tags: ['young', 'cold'], gender: 'm', age: 'young', art: true },
  { id: 'n72', file: 'n72.webp', name: '蓝袍剑修', role: 'wander', tags: ['mid', 'cold'], gender: 'm', age: 'mid', art: true },
  { id: 'n73', file: 'n73.webp', name: '胖炉工', role: 'wander', tags: ['mid', 'rough'], gender: 'm', age: 'mid', art: true },
  { id: 'n74', file: 'n74.webp', name: '采药童子', role: 'wander', tags: ['young', 'gentle'], gender: 'm', age: 'young', art: true },
  { id: 'n75', file: 'n75.webp', name: '披裘客', role: 'wander', tags: ['mid', 'rough'], gender: 'm', age: 'mid', art: true },
  { id: 'n76', file: 'n76.webp', name: '拄杖翁', role: 'wander', tags: ['old', 'cold'], gender: 'm', age: 'old', art: true },
  { id: 'n77', file: 'n77.webp', name: '粉衣娘子', role: 'wander', tags: ['young', 'sharp'], gender: 'f', age: 'young', art: true },
  { id: 'n78', file: 'n78.webp', name: '灰衣女修', role: 'wander', tags: ['mid', 'gentle'], gender: 'f', age: 'mid', art: true },
  { id: 'n79', file: 'n79.webp', name: '黄衣琵琶', role: 'wander', tags: ['young', 'sharp'], gender: 'f', age: 'young', art: true },
  { id: 'n80', file: 'n80.webp', name: '白衣琵琶', role: 'wander', tags: ['young', 'gentle'], gender: 'f', age: 'young', art: true },
];

/* 同一张图在图库里被登记过两回（不同岗位、不同批次复用了同一个文件），
   随机抽人一律先过这里：按 file 去重，一屏里就不会冒出两张一样的脸。
   以后往图库加新图，照格式补一条 { file, art: true, gender } 即自动进池、自动去重。 */
export const ART_FACES = (() => {
  const seen = new Set();
  return NPC_POOL.filter((n) => {
    if (!n.art || !n.file || seen.has(n.file)) return false;
    seen.add(n.file);
    return true;
  });
})();

/** 按岗位 + 标签挑一个（tags 全命中优先，否则退而求其次） */
export function candidates(role, tags = []) {
  // 优先只在"有立绘"的人里挑，避免抽到没图的岗位（面板会空一块）
  const base = ART_FACES.length ? ART_FACES : NPC_POOL;
  const byRole = base.filter((n) => n.role === role);
  const pool = byRole.length ? byRole : base;
  const strict = pool.filter((n) => tags.every((t) => n.tags.includes(t)));
  return strict.length ? strict : pool;
}

/** 稳定哈希：同一个存档 + 同一个岗位，永远抽到同一个人 */
export function hashPick(list, seedStr) {
  if (!list.length) return null;
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return list[Math.abs(h) % list.length];
}

export function pickNpc(role, seedStr, tags = []) {
  return hashPick(candidates(role, tags), seedStr);
}
