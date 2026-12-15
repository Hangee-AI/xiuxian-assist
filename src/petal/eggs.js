/* 风回原的六处风物。
 * at 是里程（里），不是像素；条件由 main.js 按当时的飞法判断：
 *   low     贴草飞
 *   dash    正借着风
 *   verylow 压到草尖上
 *   calm    六秒没借风，慢慢滑
 *   high    飞得高
 *   always  飞到尽头自然会遇见
 * 没够着的时候只说一句风里的话，不打断这一趟；回见闻里能翻到找法。
 */
export const EGGS = [
  {
    id: 'cliff',
    at: 260,
    cond: 'low',
    title: '断崖剑痕',
    line: '刻得很浅，像怕吵醒谁。',
    hint: '海边断崖上有一道剑痕。贴着草飞过去，才看得清。',
    miss: '风里有一道浅浅的亮。低一点才看得清。',
    y: 470,
  },
  {
    id: 'lamp',
    at: 420,
    cond: 'dash',
    title: '云海石灯',
    line: '灯早灭了，风还替它亮。',
    hint: '云海里立着一盏石灯。借一阵风掠过去，它就亮。',
    miss: '那盏灯还没亮。借一阵风试试。',
    y: 506,
  },
  {
    id: 'sheath',
    at: 580,
    cond: 'verylow',
    title: '花海空鞘',
    line: '鞘口朝东，等人回来。',
    hint: '花海最深处躺着一只空鞘。得压到草尖上才看得见。',
    miss: '草尖下面像有什么。再低些。',
    y: 620,
  },
  {
    id: 'qin',
    at: 720,
    cond: 'calm',
    title: '断弦瑶琴',
    line: '弦断了一根，曲子停在半空。',
    hint: '花海里有块平石，石上横着一张琴。别借风，慢慢滑过去。',
    miss: '琴没响。你飞得太急了。',
    y: 626,
  },
  {
    id: 'gourd',
    at: 820,
    cond: 'high',
    title: '松枝酒葫芦',
    line: '还剩半口，凉的。',
    hint: '崖顶的松枝上挂着一只酒葫芦。得飞得高些。',
    miss: '头顶的松枝晃了一下，像是挂着什么。',
    y: 206,
  },
  {
    id: 'note',
    at: 900,
    cond: 'always',
    title: '风里的手札',
    line: '纸被风翻到最后一页，只写着：回来就好。',
    hint: '听说飞到尽头的人，会接到一页纸。',
    miss: '',
    y: 300,
  },
];

export const EGG_IDS = EGGS.map((e) => e.id);
export const EGG_TITLES = Object.fromEntries(EGGS.map((e) => [e.id, e.title]));
