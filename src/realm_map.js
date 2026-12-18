/* 灵墟 · 秘境探索
 * ------------------------------------------------------------
 * 推门之后是一张要走的地图：
 *   雾里只看得见身边几格；妖兽会走动，奇遇散在石室里；
 *   找齐信物，内殿的门才开。打不过就退，退不出去就把命留在里面。
 * 这一层管地图、移动、奇遇、野怪和战利品；斗法本身交给 realm_battle。
 */
import * as life from './life.js';
import * as vitals from './vitals.js';
import * as items from './items.js';
import { powerOf } from './power.js';
import {
  BEASTS, ELITES, BOSS, foeByKey, randomBeast,
  ENCOUNTERS, FALLBACK_ENCOUNTER, nextEncounter, randomLoot, grantRewards,
} from './realm_content.js';
import { setCut, preload } from './realm_art.js';
import { w7Icon } from './icons-w7.js';

export const W = 15;
export const H = 11;
export const VISION = 4;

const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
/* 每间石室给一个气质：颜色、地面碎屑、走进来的那行字都跟着它走。 */
const ROOM_THEMES = [
  { key: 'moss', name: '苔痕石室' },
  { key: 'water', name: '滴水耳室' },
  { key: 'ash', name: '积灰偏殿' },
  { key: 'bone', name: '旧骨廊房' },
  { key: 'rune', name: '残符石室' },
  { key: 'ember', name: '余烬内殿' },
];
const ri = (n) => Math.floor(Math.random() * n);
const idx = (x, y) => y * W + x;
const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = ri(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/* ------------------------------ 生成 ------------------------------ */

function carve(g, r) {
  for (let y = r.y; y < r.y + r.h; y += 1) {
    for (let x = r.x; x < r.x + r.w; x += 1) g[y][x] = '.';
  }
}

function corridor(g, a, b) {
  let x = a.cx;
  let y = a.cy;
  while (x !== b.cx) {
    g[y][x] = '.';
    x += Math.sign(b.cx - x);
  }
  while (y !== b.cy) {
    g[y][x] = '.';
    y += Math.sign(b.cy - y);
  }
  g[y][x] = '.';
}

/** 从头算一遍脚程：房间中心离门口多远，按真正要走的格数算，不按直线距离。 */
function distanceMap(g, sx, sy) {
  const dist = new Array(W * H).fill(-1);
  const start = idx(sx, sy);
  if (g[sy][sx] === '#') return dist;
  dist[start] = 0;
  const q = [start];
  for (let head = 0; head < q.length; head += 1) {
    const cur = q[head];
    const cx = cur % W;
    const cy = Math.floor(cur / W);
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!inb(nx, ny)) continue;
      const ni = idx(nx, ny);
      if (dist[ni] !== -1 || g[ny][nx] === '#') continue;
      dist[ni] = dist[cur] + 1;
      q.push(ni);
    }
  }
  return dist;
}

/** 房间 + 走廊。
 *  15×11 上用 3×2 的格子先占位，每格只放一间 3~4 格见方的石室。
 *  这样不会挤成一整片空地，门口和内殿之间也一定隔得开。 */
export function generate() {
  const g = Array.from({ length: H }, () => new Array(W).fill('#'));
  const cols = [{ x: 1, w: 4 }, { x: 6, w: 4 }, { x: 11, w: 3 }];
  const rows = [{ y: 1, h: 4 }, { y: 6, h: 4 }];
  const rooms = [];
  for (const row of rows) {
    for (const col of cols) {
      const w = 3 + ri(Math.min(2, col.w - 2));
      const h = 3 + ri(Math.min(2, row.h - 2));
      const x = col.x;
      const y = row.y;
      const r = { x, y, w, h, cx: x + Math.floor(w / 2), cy: y + Math.floor(h / 2) };
      rooms.push(r);
      carve(g, r);
    }
  }
  const at = (r, c) => rooms[r * 3 + c];
  // 一条绕全图的环，再随机接两条近路：既有明确方向，也有回头路
  corridor(g, at(0, 0), at(0, 1));
  corridor(g, at(0, 1), at(0, 2));
  corridor(g, at(0, 2), at(1, 2));
  corridor(g, at(1, 2), at(1, 1));
  corridor(g, at(1, 1), at(1, 0));
  if (Math.random() < 0.7) corridor(g, at(0, 0), at(1, 0));
  if (Math.random() < 0.4) corridor(g, at(0, 1), at(1, 1));

  const entrance = { x: rooms[0].cx, y: rooms[0].cy };
  g[entrance.y][entrance.x] = 'E';

  // 用脚程而不是直线距离挑内殿：有的房间看着远，中间却只隔一道墙。
  const dist = distanceMap(g, entrance.x, entrance.y);
  const reachableRooms = rooms.slice(1).filter((r) => dist[idx(r.cx, r.cy)] > 0);
  const farRoom = reachableRooms.sort(
    (a, b) => dist[idx(b.cx, b.cy)] - dist[idx(a.cx, a.cy)]
  )[0];
  const bossRoom = farRoom || rooms[rooms.length - 1];
  const boss = { x: bossRoom.cx, y: bossRoom.cy };
  if (boss.x === entrance.x && boss.y === entrance.y) {
    boss.x = Math.min(W - 2, boss.x + 1);
  }
  g[boss.y][boss.x] = 'B';

  // 每间石室自己的气质；内殿固定用余烬，门口那间留给苔痕
  const roomThemes = shuffle(ROOM_THEMES.slice());
  const bossIdx = rooms.indexOf(bossRoom);
  if (bossIdx >= 0) roomThemes[bossIdx] = ROOM_THEMES[ROOM_THEMES.length - 1];
  if (rooms[0] && roomThemes[0]) roomThemes[0] = ROOM_THEMES[0];
  const roomOf = new Array(W * H).fill(-1);
  rooms.forEach((room, n) => {
    for (let y = room.y; y < room.y + room.h; y += 1) {
      for (let x = room.x; x < room.x + room.w; x += 1) {
        if (g[y][x] !== '#') roomOf[idx(x, y)] = n;
      }
    }
  });

  const floors = [];
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      if (g[y][x] !== '.') continue;
      const d = dist[idx(x, y)];
      if (d >= 0) floors.push({ x, y, d });
    }
  }
  const reserved = new Set([idx(entrance.x, entrance.y), idx(boss.x, boss.y)]);
  // 从最深处往下排，信物优先落在要走一段路才到的地方
  const ranked = [...floors].sort((a, b) => b.d - a.d);
  const deep = shuffle(ranked.slice(0, Math.max(8, Math.ceil(ranked.length * 0.55))));
  const any = shuffle([...ranked]);
  const put = (mark, n, pool) => {
    let placed = 0;
    for (const p of pool) {
      if (placed >= n) break;
      const i = idx(p.x, p.y);
      if (reserved.has(i) || g[p.y][p.x] !== '.') continue;
      g[p.y][p.x] = mark;
      reserved.add(i);
      placed += 1;
    }
    return placed;
  };

  // 信物优先放在离门远的地方；不够再从近处补，绝不让人凑不齐
  put('R', 3, deep.concat(any));
  put('H', 2, any);
  const encounterTotal = put('Q', 4, any);
  put('C', 2, any);

  const spots = shuffle(floors.filter((p) => !reserved.has(idx(p.x, p.y)) && p.d >= 4));
  const beasts = [];
  const addBeast = (def, elite) => {
    const p = spots.pop();
    if (!p) return false;
    beasts.push({
      uid: `${def.key}_${beasts.length}`,
      key: def.key,
      name: def.name,
      art: def.art,
      element: def.element,
      kind: def.element,
      loot: def.loot,
      danger: def.danger,
      hp: def.hp,
      atk: def.atk,
      elite: !!elite,
      alive: true,
      awake: false,
      cool: 0,
      moveEvery: elite ? 3 : 2,
      x: p.x,
      y: p.y,
    });
    return true;
  };
  for (let i = 0; i < 5; i += 1) {
    const def = randomBeast();
    if (!addBeast(def, false)) break;
  }
  addBeast(ELITES[ri(ELITES.length)], true);

  return {
    tiles: g.flat(),
    x: entrance.x,
    y: entrance.y,
    beasts,
    boss,
    bossRoom: { x: bossRoom.x, y: bossRoom.y, w: bossRoom.w, h: bossRoom.h },
    roomOf,
    roomThemes,
    encounterTotal,
  };
}

/* ------------------------------ 存取 ------------------------------ */

export function runOf(state) {
  const r = state && state.realmRun;
  return r && r.active && Array.isArray(r.tiles) && r.tiles.length === W * H ? r : null;
}

export function start(state, opts = {}) {
  const l = life.ensure(state);
  const map = generate();
  const run = {
    active: true,
    w: W,
    h: H,
    tiles: map.tiles,
    x: map.x,
    y: map.y,
    px: map.x,
    py: map.y,
    seen: new Array(W * H).fill(false),
    found: 0,
    need: l.bag.sword === 'duanshui' ? 2 : 3,
    beasts: map.beasts,
    boss: map.boss,
    bossRoom: map.bossRoom,
    bossOpen: false,
    bossDone: false,
    roomOf: map.roomOf,
    roomThemes: map.roomThemes,
    lastRoom: map.roomOf ? map.roomOf[idx(map.x, map.y)] : -1,
    steps: 0,
    kills: 0,
    busy: false,
    modal: null,
    usedEncounters: [],
    encounters: 0,
    encounterTotal: map.encounterTotal || 0,
    // 新开的一趟本身就是干净的；这个标记只用于修旧档里“踩过的问号还留着”的情况
    qFixed: true,
    escapeCd: 0,
    scent: !!opts.scent,
    smelt: [],
    startedYear: l.year,
    log: ['门在你身后合上。石壁里有水滴的声音。', `先找到信物。内殿的门，要 ${l.bag.sword === 'duanshui' ? 2 : 3} 件才开。`],
  };
  markSeen(run);
  if (run.scent) scentCheck(run);
  if (opts.insight) revealOneRelic(run);
  state.realmRun = run;
  preload([
    ...BEASTS.map((b) => `./assets/beasts/${b.art}`),
    ...ELITES.map((b) => `./assets/beasts/${b.art}`),
    './assets/hero/hero_idle.png',
    './assets/hero/hero_run.png',
    './assets/hero/hero_face.png',
  ]);
  return run;
}

export function end(state) {
  if (state) state.realmRun = null;
}

/* ------------------------------ 视野 ------------------------------ */

function los(run, tx, ty) {
  let x0 = run.x;
  let y0 = run.y;
  const dx = Math.abs(tx - x0);
  const dy = Math.abs(ty - y0);
  const sx = x0 < tx ? 1 : -1;
  const sy = y0 < ty ? 1 : -1;
  let err = dx - dy;
  while (!(x0 === tx && y0 === ty)) {
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
    if (x0 === tx && y0 === ty) return true;
    if (run.tiles[idx(x0, y0)] === '#') return false;
  }
  return true;
}

function visibleSet(run) {
  const vis = new Set();
  for (let dy = -VISION; dy <= VISION; dy += 1) {
    for (let dx = -VISION; dx <= VISION; dx += 1) {
      if (dx * dx + dy * dy > VISION * VISION + 1) continue;
      const x = run.x + dx;
      const y = run.y + dy;
      if (!inb(x, y)) continue;
      if (los(run, x, y)) vis.add(idx(x, y));
    }
  }
  vis.add(idx(run.x, run.y));
  return vis;
}

function markSeen(run) {
  for (const i of visibleSet(run)) run.seen[i] = true;
}

function revealAround(run, x, y, r = 2) {
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      const nx = x + dx;
      const ny = y + dy;
      if (inb(nx, ny) && Math.abs(dx) + Math.abs(dy) <= r) run.seen[idx(nx, ny)] = true;
    }
  }
}

function revealOneRelic(run) {
  const relics = [];
  run.tiles.forEach((t, i) => { if (t === 'R') relics.push(i); });
  if (!relics.length) return;
  const i = relics[ri(relics.length)];
  run.seen[i] = true;
  revealAround(run, i % W, Math.floor(i / W), 1);
}

function scentCheck(run) {
  if (!run.scent) return;
  for (const b of run.beasts) {
    if (!b.alive) continue;
    const d = Math.abs(b.x - run.x) + Math.abs(b.y - run.y);
    if (d <= 3 && !run.smelt.includes(b.uid)) {
      run.smelt.push(b.uid);
      pushLog(run, `风里有腥味。${b.name}就在近处。`);
    }
  }
}

/* ------------------------------ 移动 ------------------------------ */

function pushLog(run, text) {
  // 撞墙、拍殿门这种事，站在同一个地方按同一句提醒就够了，别把日志刷满
  if (run.log[run.log.length - 1] === text) return;
  run.log.push(text);
  if (run.log.length > 5) run.log.shift();
}

function beastAt(run, x, y) {
  return run.beasts.find((b) => b.alive && b.x === x && b.y === y) || null;
}

function walkableForPlayer(run, x, y) {
  if (!inb(x, y)) return false;
  const t = run.tiles[idx(x, y)];
  if (t === '#') return false;
  if (t === 'B' && !run.bossOpen) return false;
  return true;
}

function walkableForBeast(run, x, y) {
  if (!inb(x, y)) return false;
  const t = run.tiles[idx(x, y)];
  return t === '.' || t === 'E';
}

function stepToward(run, b) {
  const start = idx(b.x, b.y);
  const target = idx(run.x, run.y);
  const prev = new Array(W * H).fill(-1);
  const q = [start];
  prev[start] = start;
  for (let head = 0; head < q.length; head += 1) {
    const cur = q[head];
    const cx = cur % W;
    const cy = Math.floor(cur / W);
    if (cur === target) break;
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!inb(nx, ny)) continue;
      const ni = idx(nx, ny);
      if (prev[ni] !== -1) continue;
      if (ni !== target && !walkableForBeast(run, nx, ny)) continue;
      if (ni !== target && beastAt(run, nx, ny)) continue;
      prev[ni] = cur;
      q.push(ni);
    }
  }
  if (prev[target] === -1) return null;
  let cur = target;
  while (prev[cur] !== start && prev[cur] !== -1) cur = prev[cur];
  if (prev[cur] === -1) return null;
  return { x: cur % W, y: Math.floor(cur / W) };
}

function randomBeastStep(run, b) {
  const opts = [];
  for (const [dx, dy] of DIRS) {
    const nx = b.x + dx;
    const ny = b.y + dy;
    if (!walkableForBeast(run, nx, ny)) continue;
    if (beastAt(run, nx, ny)) continue;
    opts.push({ x: nx, y: ny });
  }
  return opts.length ? opts[ri(opts.length)] : null;
}

/** 妖兽动一轮。返回撞上玩家的那只。 */
function monsterTurn(state, run) {
  if (run.escapeCd > 0) {
    run.escapeCd -= 1;
    return null;
  }
  for (const b of run.beasts) {
    if (!b.alive) continue;
    if (b.cool > 0) { b.cool -= 1; continue; }
    if (b.moveEvery && run.steps % b.moveEvery !== 0) continue;
    const d = Math.abs(b.x - run.x) + Math.abs(b.y - run.y);
    // 殿门一开，整座石室的野物都醒了：不再靠得近才追，也不再装作没看见
    if (run.bossOpen) b.awake = true;
    if (d <= 5 || run.bossOpen) b.awake = true;
    if (d <= 1) {
      if (b.awake) return b;
      continue;
    }
    let next = null;
    const chase = run.bossOpen ? 12 : 7;
    if (d <= chase && b.awake) next = stepToward(run, b);
    else if (Math.random() < (run.bossOpen ? 0.26 : 0.18)) next = randomBeastStep(run, b);
    if (!next) continue;
    b.x = next.x;
    b.y = next.y;
    if (b.x === run.x && b.y === run.y) return b;
  }
  return null;
}

/**
 * 走一格。返回 {ok, kind, ...}：
 *   floor / relic / herb / chest / encounter / beast / boss / exit / locked / blocked
 */
export function move(state, dx, dy) {
  const r = runOf(state);
  if (!r || r.busy || r.modal) return { ok: false, blocked: true, kind: 'blocked' };
  const nx = r.x + dx;
  const ny = r.y + dy;
  if (!inb(nx, ny) || r.tiles[idx(nx, ny)] === '#') {
    pushLog(r, '石壁挡住了。');
    return { ok: false, blocked: true, kind: 'blocked' };
  }
  const t = r.tiles[idx(nx, ny)];
  if (t === 'B' && !r.bossOpen) {
    pushLog(r, '殿门上有三道锁，纹丝不动。先找齐信物。');
    return { ok: false, blocked: true, kind: 'locked' };
  }

  r.px = r.x;
  r.py = r.y;
  r.x = nx;
  r.y = ny;
  r.steps += 1;
  markSeen(r);
  scentCheck(r);

  // 换了石室就说一声：环境不是一张死地图，走进哪间，玩家该有数
  const roomIdx = r.roomOf ? r.roomOf[idx(nx, ny)] : -1;
  if (roomIdx >= 0 && roomIdx !== r.lastRoom) {
    r.lastRoom = roomIdx;
    const theme = r.roomThemes && r.roomThemes[roomIdx];
    if (theme) pushLog(r, `你走进${theme.name}。`);
  }

  const out = { ok: true, kind: 'floor', tile: t, x: nx, y: ny, prevX: r.px, prevY: r.py };

  // 踩到妖兽：它先动手
  const onBeast = beastAt(r, nx, ny);
  if (onBeast) {
    r.busy = true;
    pushLog(r, `${onBeast.name}挡在面前。`);
    out.kind = 'beast';
    out.beast = onBeast;
    return out;
  }

  const i = idx(nx, ny);
  if (t === 'R') {
    r.tiles[i] = '.';
    r.found += 1;
    pushLog(r, `信物。冷得像刚从水里捞出来。（${r.found}/${r.need}）`);
    life.log(state, 'deed', `第 ${life.ensure(state).year} 年，你在秘境里找到一件信物。`, 'nvzi');
    out.kind = 'relic';
    if (r.found === r.need) {
      r.bossOpen = true;
      // 终局压力：内殿开了，石室里所有野物同时苏醒，回头路不再安全
      for (const b of r.beasts) b.awake = true;
      revealAround(r, r.boss.x, r.boss.y, 2);
      pushLog(r, '三道锁同时响了。地图深处，内殿的门开了。');
      pushLog(r, '石室里的野物跟着醒了。');
      out.bossOpened = true;
    } else if (r.found > r.need) {
      items.add(state, 'jade', 1);
      pushLog(r, '多出来的一件信物在你手里化成了玉。');
      out.extra = true;
    }
  } else if (t === 'H') {
    r.tiles[i] = '.';
    life.addItem(state, 'herb', 2);
    pushLog(r, '一丛灵草。根上还带着湿土。');
    out.kind = 'herb';
  } else if (t === 'Q') {
    // 奇遇只看一次：踩过就把问号从地图上抹掉，不能回头再刷
    r.tiles[i] = '.';
    r.encounters = (r.encounters || 0) + 1;
    const enc = nextEncounter(r.usedEncounters);
    r.usedEncounters.push(enc.key);
    r.modal = { kind: 'encounter', key: enc.key };
    out.kind = 'encounter';
    out.encounter = enc;
    if (r.encounterTotal && r.encounters >= r.encounterTotal) {
      life.ensure(state).wu += 1;
      pushLog(r, '这一层石室都看过了。你记下几句残诀。（悟 +1）');
      out.allEncounters = true;
    } else {
      pushLog(r, `石室里的光晃了一下。（奇遇 ${r.encounters}/${r.encounterTotal || '?'}）`);
    }
  } else if (t === 'C') {
    r.tiles[i] = '.';
    const loot = randomLoot(2);
    const notes = grantRewards(state, { items: loot });
    pushLog(r, `一只旧匣子。${notes.join(' · ')}。`);
    out.kind = 'chest';
    out.lootNotes = notes;
  } else if (t === 'E') {
    if (r.found >= r.need) {
      r.modal = { kind: 'exit' };
      out.kind = 'exit';
      out.canFinish = true;
    } else {
      pushLog(r, `门在你身后。还差 ${r.need - r.found} 件信物。`);
    }
  } else if (t === 'B' && r.bossOpen && !r.bossDone) {
    r.busy = true;
    pushLog(r, '内殿里没有灯。你走进去，看见一个人背对着你。');
    out.kind = 'boss';
    return out;
  }

  // 奇遇/出口会停下来，不让妖兽在你看字的时候偷袭
  if (!r.modal && out.kind !== 'boss') {
    const ambush = monsterTurn(state, r);
    if (ambush) {
      r.busy = true;
      out.kind = 'beast';
      out.beast = ambush;
      out.ambush = true;
      pushLog(r, `${ambush.name}从背后摸上来。`);
    }
  }
  return out;
}

/** 点到哪走到哪：只走已经看见过的格子。 */
export function findPath(run, sx, sy, tx, ty) {
  if (!inb(tx, ty) || !run.seen[idx(tx, ty)] || !walkableForPlayer(run, tx, ty)) return null;
  const prev = new Array(W * H).fill(-1);
  const q = [idx(sx, sy)];
  prev[idx(sx, sy)] = idx(sx, sy);
  for (let head = 0; head < q.length; head += 1) {
    const cur = q[head];
    const cx = cur % W;
    const cy = Math.floor(cur / W);
    if (cx === tx && cy === ty) break;
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!inb(nx, ny)) continue;
      const ni = idx(nx, ny);
      if (prev[ni] !== -1 || !run.seen[ni] || !walkableForPlayer(run, nx, ny)) continue;
      prev[ni] = cur;
      q.push(ni);
    }
  }
  const target = idx(tx, ty);
  if (prev[target] === -1) return null;
  const path = [];
  let cur = target;
  while (cur !== idx(sx, sy)) {
    path.push({ x: cur % W, y: Math.floor(cur / W) });
    cur = prev[cur];
    if (cur === -1) return null;
  }
  return path.reverse();
}

/* ------------------------------ 奇遇结算 ------------------------------ */

function itemName(id) {
  return (items.BY_ID[id] && items.BY_ID[id].name)
    || (life.ITEMS[id] && life.ITEMS[id].name)
    || id;
}

function giveItem(state, id, n) {
  if (!n) return;
  if (n > 0) {
    if (items.BY_ID[id]) items.add(state, id, n);
    else life.addItem(state, id, n);
  } else if (items.BY_ID[id]) {
    items.take(state, id, -n);
  } else {
    life.takeItem(state, id, -n);
  }
}

function optionGate(state, run, opt) {
  const need = opt.need;
  if (!need) return { ok: true };
  if (typeof need === 'function') {
    const r = need(state, run);
    return r === true || (r && r.ok) ? { ok: true } : { ok: false, why: (r && r.why) || '现在还不行。' };
  }
  const l = life.ensure(state);
  if (need.lingshi && (l.lingshi || 0) < need.lingshi) return { ok: false, why: `还差 ${need.lingshi - (l.lingshi || 0)} 块灵石。` };
  if (need.years && life.yearsLeft(state) <= need.years) return { ok: false, why: '你剩的年头不够。' };
  if (need.sword && !l.bag.sword) return { ok: false, why: '你手里没有剑。' };
  if (need.item) {
    const [id, n] = need.item;
    const want = Math.abs(n);
    if (items.count(state, id) < want) return { ok: false, why: `身上没有${itemName(id)}。` };
  }
  return { ok: true };
}

function applyEffects(state, run, fx) {
  if (!fx) return [];
  const l = life.ensure(state);
  const notes = [];
  if (fx.years) {
    life.spend(state, fx.years);
    notes.push(`折寿 ${fx.years} 年`);
  }
  if (fx.span) {
    l.span += fx.span;
    notes.push(`寿元 ${fx.span > 0 ? '+' : ''}${fx.span} 年`);
  }
  if (fx.heal) {
    const n = vitals.heal(state, Math.round(vitals.hpMax(state) * fx.heal));
    if (n > 0) notes.push(`气血 +${n}`);
  }
  if (fx.hurt) {
    const out = vitals.hurt(state, Math.round(vitals.hpMax(state) * fx.hurt));
    if (out.dmg > 0) notes.push(`气血 −${out.dmg}`);
  }
  if (fx.merit) {
    const n = life.gainMerit(state, fx.merit);
    if (n) notes.push(`道行 ${n > 0 ? '+' : ''}${n}`);
  }
  if (fx.wu) {
    l.wu += fx.wu;
    notes.push(`悟 ${fx.wu > 0 ? '+' : ''}${fx.wu}`);
  }
  if (fx.karma) {
    l.karma = Math.max(0, (l.karma || 0) + fx.karma);
    notes.push(`业 ${fx.karma > 0 ? '+' : ''}${fx.karma}`);
  }
  if (fx.lingshi) {
    if (fx.lingshi > 0) life.addLingshi(state, fx.lingshi);
    else life.spendLingshi(state, -fx.lingshi);
    notes.push(`灵石 ${fx.lingshi > 0 ? '+' : ''}${fx.lingshi}`);
  }
  if (fx.item) {
    const [id, n] = fx.item;
    giveItem(state, id, n);
    notes.push(`${itemName(id)} ${n > 0 ? '+' : ''}${n}`);
  }
  if (fx.items) {
    for (const [id, n] of Object.entries(fx.items)) {
      if (!n) continue;
      giveItem(state, id, n);
      notes.push(`${itemName(id)} ${n > 0 ? '+' : ''}${n}`);
    }
  }
  if (fx.randomLoot) {
    const loot = randomLoot(fx.randomLoot);
    const more = grantRewards(state, { items: loot });
    notes.push(...more);
  }
  if (fx.reveal) {
    const spots = [];
    run.tiles.forEach((t, i) => {
      if ((t === 'R' || t === 'Q' || t === 'C' || t === 'B') && !run.seen[i]) spots.push(i);
    });
    shuffle(spots);
    for (let i = 0; i < Math.max(1, fx.reveal) && spots.length; i += 1) {
      const p = spots.pop();
      run.seen[p] = true;
      revealAround(run, p % W, Math.floor(p / W), 2);
    }
    notes.push('雾里亮起几处地方');
  }
  return notes;
}

/* ------------------------------ 面板 ------------------------------ */

/* W7-B4：原 ✦ / ? / 匣 / 门 / 殿 / 药 字形符号全部换成统一图标。 */
const SYMBOL = { R: 'res-tally', Q: 'fate-fuyuan', C: 'res-material', E: 'act-travel', B: 'realm-huashen', H: 'res-herb' };

function questOf(run) {
  if (run.bossDone) return { title: '内殿已破', text: '该看的都看了。回到「门」，把信物带出去。' };
  if (run.bossOpen) return { title: '内殿的门开了', text: '全图的野物都醒了。「殿」在等你，它长着你的脸。' };
  return { title: '找齐信物', text: `还差 ${Math.max(0, run.need - run.found)} 件。信物会亮，妖兽会动。` };
}

function dangerSet(run) {
  const set = new Set();
  for (const b of run.beasts) {
    if (!b.alive || !b.awake) continue;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) + Math.abs(dy) > 2) continue;
        const x = b.x + dx;
        const y = b.y + dy;
        if (inb(x, y)) set.add(idx(x, y));
      }
    }
  }
  return set;
}

function inBossRoom(run, x, y) {
  const r = run.bossRoom;
  return r && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
}

function gridHTML(state, run) {
  const vis = visibleSet(run);
  const danger = dangerSet(run);
  const roomOf = run.roomOf || [];
  const cells = [];
  for (let i = 0; i < run.tiles.length; i += 1) {
    const x = i % W;
    const y = Math.floor(i / W);
    const t = run.tiles[i];
    const seen = run.seen[i];
    const lit = vis.has(i);
    const isMe = x === run.x && y === run.y;
    // 地砖按 2×2 成块取色，不再一格一色：看起来是大石板，不是同一块小砖反复盖章。
    // 用坐标哈希而不是线性取模，避免整张图出现斜着重复的色带。
    const sx = Math.floor(x / 2);
    const sy = Math.floor(y / 2);
    const tone = ((Math.imul(sx + 7, 73856093) ^ Math.imul(sy + 13, 19349663)) >>> 0) % 6;
    const dd = Math.max(Math.abs(x - run.x), Math.abs(y - run.y));
    const around = DIRS.map(([dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      return inb(nx, ny) ? run.tiles[idx(nx, ny)] : '#';
    });
    let cls = 'rm-cell';
    let text = '';
    if (!seen) cls += ' unknown';
    else {
      cls += ' seen';
      if (lit) cls += ` lit d${Math.min(4, dd)}`;
      const roomIdx = roomOf[i] ?? -1;
      const theme = roomIdx >= 0 && run.roomThemes ? run.roomThemes[roomIdx] : null;
      if (t === '#') {
        cls += ' wall';
        if (around.some((n) => n !== '#')) {
          cls += ' edge';
          // 靠地的墙上偶尔插一支火把：给雾里的石壁留几个认路的点
          if ((x * 13 + y * 29) % 9 === 0) text = '<i class="rm-torch"><b></b></i>';
        }
      } else {
        cls += ` floor tone${tone}`;
        if (x % 2 === 1) cls += ' slab-r';
        if (y % 2 === 1) cls += ' slab-b';
        if (theme) cls += ` room-${theme.key}`;
        if (around.some((n) => n === '#')) cls += ' nearwall';
        if (t === 'R') cls += ' relic';
        else if (t === 'Q') cls += ' enc';
        else if (t === 'C') cls += ' chest';
        else if (t === 'E') cls += ' exit';
        else if (t === 'B') cls += ' boss';
        else if (t === 'H') cls += ' herb';
        if (inBossRoom(run, x, y)) cls += ' bossroom';
        if (!lit) cls += ' dim';
        if (danger.has(i) && lit) cls += ' danger';
        if (SYMBOL[t]) text = `<span class="rm-glyph">${w7Icon(SYMBOL[t], 22)}</span>`;
        else if (t === '.') {
          // 地面碎屑用位置哈希固定下来：同一趟里不会每走一步就换一张脸
          const h = (x * 31 + y * 17 + (run.startedYear || 0) * 7) % 97;
          if (lit && h < 8) text = '<i class="rm-deco moss"></i>';
          else if (lit && h < 15) text = '<i class="rm-deco puddle"></i>';
          else if (lit && h < 20) text = '<i class="rm-deco rubble"></i>';
          else if (lit && h < 23) text = '<i class="rm-deco bone"></i>';
          else if (h % 9 === 0) text = '<i class="rm-crack"></i>';
        }
      }
    }
    if (isMe) cls += ' here';
    cells.push(`<div class="${cls}" data-i="${i}">${text}</div>`);
  }
  return `<div class="rm-cells">${cells.join('')}</div>`;
}

function beastToken(b) {
  return `<div class="rm-beast${b.elite ? ' elite' : ''}${b.awake ? '' : ' sleeping'}" data-beast="${b.uid}" style="--x:${b.x};--y:${b.y}">
    <img alt="" data-beast-art="${b.art}">
    ${b.elite ? '<i class="rm-beast-mark">煞</i>' : ''}
  </div>`;
}

function actorLayerHTML(run) {
  const vis = visibleSet(run);
  return `<div class="rm-actor-layer">
    <div class="rm-actor me" data-actor="me" style="--x:${run.x};--y:${run.y}">
      <img class="rm-hero-idle" src="./assets/hero/hero_idle.png" alt="">
      <img class="rm-hero-run" src="./assets/hero/hero_run.png" alt="">
      <i class="rm-actor-glow"></i>
    </div>
    ${run.beasts.filter((b) => b.alive && vis.has(idx(b.x, b.y))).map(beastToken).join('')}
  </div>`;
}

function hudHTML(state, run) {
  const l = life.ensure(state);
  const hp = Math.round(vitals.hpOf(state));
  const max = vitals.hpMax(state);
  const pct = Math.max(0, Math.min(100, (hp / Math.max(1, max)) * 100));
  const q = questOf(run);
  return `<div class="rm-top">
    <div class="rm-who">
      <div class="rm-mini" data-rm-mini></div>
      <div><b>${l.name || '无名'}</b><span>${life.rankOf(state).name} · 战力 ${powerOf(state)}</span></div>
    </div>
    <div class="rm-hpbox">
      <div class="rm-hp"><i data-rm-hp style="width:${pct}%"></i><span data-rm-hp-text>气血 ${hp}/${max}</span></div>
      <div class="rm-meta">信物 <b>${run.found}/${run.need}</b> · 奇遇 ${run.encounters || 0}/${run.encounterTotal || 0} · 斩妖 ${run.kills} · 步 ${run.steps} · 灵石 ${l.lingshi || 0}</div>
    </div>
    <button class="rm-x" data-rm-leave aria-label="离开秘境">×</button>
  </div>
  <div class="rm-questbar">
    <span>${q.title}</span>
    <p>${q.text}</p>
  </div>`;
}

function optionHTML(state, run, enc) {
  return enc.options.map((o, i) => {
    const gate = optionGate(state, run, o);
    return `<button class="rm-opt" data-enc-opt="${i}" ${gate.ok ? '' : 'disabled'}>
      <b>${i + 1}. ${o.label}</b>
      <span>${o.cost || ''}${gate.ok ? '' : ` · ${gate.why}`}</span>
    </button>`;
  }).join('');
}

function modalHTML(state, run) {
  if (!run.modal) return '';
  if (run.modal.kind === 'exit') {
    return `<div class="rm-modal">
      <div class="rm-card">
        <div class="rm-card-art" style="background-image:url('./assets/pano/gate-sphere.jpg')"></div>
        <div class="rm-kicker">出口 · 门</div>
        <h3>门就在身后</h3>
        <p>${run.bossDone
          ? '内殿已经空了。你把带出来的东西按了按，确认它们还在。'
          : '信物够了。可内殿的门还开着——现在走，还是再往深处看一眼？'}</p>
        <div class="rm-opts">
          <button class="rm-opt" data-exit-go><b>1. 带信物出去</b><span>结束这一趟</span></button>
          <button class="rm-opt" data-exit-stay><b>2. 再往里走</b><span>${run.bossDone ? '再看一眼空殿' : '内殿的门还开着'}</span></button>
        </div>
      </div>
    </div>`;
  }
  const enc = ENCOUNTERS.find((e) => e.key === run.modal.key) || FALLBACK_ENCOUNTER;
  return `<div class="rm-modal">
    <div class="rm-card">
      <div class="rm-card-art" style="background-image:url('./assets/pano/${enc.art || 'realm.jpg'}')"></div>
      <div class="rm-kicker">${enc.kicker || '奇遇'}</div>
      <h3>${enc.title}</h3>
      <p>${enc.text}</p>
      <div class="rm-opts">${optionHTML(state, run, enc)}</div>
    </div>
  </div>`;
}

export function panel(state) {
  ensureStyles();
  const run = runOf(state);
  if (!run) return '';
  const px = `${((run.x + 0.5) / W) * 100}%`;
  const py = `${((run.y + 0.5) / H) * 100}%`;
  return `<div class="rm-wrap">
    ${hudHTML(state, run)}
    <div class="rm-main">
      <div class="rm-mapbox">
        <div class="rm-grid${run.bossOpen ? ' boss-awake' : ''}" style="--rw:${W};--rh:${H};--px:${px};--py:${py}">
          ${gridHTML(state, run)}
          <div class="rm-stone"></div>
          <div class="rm-light"></div>
          <div class="rm-dust"></div>
          ${actorLayerHTML(run)}
          <div class="rm-vista"></div>
        </div>
      </div>
      <aside class="rm-side">
        <div class="rm-log" data-rm-log>${run.log.map((x) => `<div>${x}</div>`).join('')}</div>
        <div class="rm-legend">
          <div>${w7Icon('res-tally', 14)} 信物 · ${w7Icon('res-herb', 14)} 灵草 · ${w7Icon('fate-fuyuan', 14)} 奇遇（只遇一次）</div>
          <div>${w7Icon('res-material', 14)} 遗物 · ${w7Icon('realm-huashen', 14)} 内殿 · ${w7Icon('act-travel', 14)} 出口</div>
          <div class="rm-legend-dim">妖兽会走动。雾里只看得见身边一圈；殿门一开，全图都会醒。</div>
        </div>
      </aside>
    </div>
    <div class="rm-bottom">
      <div class="rm-pad">
        <span></span><button class="rm-btn" data-rm-move="0,-1" aria-label="上">↑</button><span></span>
        <button class="rm-btn" data-rm-move="-1,0" aria-label="左">←</button><span class="rm-pad-c">·</span><button class="rm-btn" data-rm-move="1,0" aria-label="右">→</button>
        <span></span><button class="rm-btn" data-rm-move="0,1" aria-label="下">↓</button><span></span>
      </div>
      <div class="rm-hint">WASD / 方向键移动<br>也可以点地图上看见的格子</div>
      <button class="rm-leave" data-rm-leave>离开秘境</button>
    </div>
    <div data-rm-modal>${modalHTML(state, run)}</div>
  </div>`;
}

function ensureStyles() {
  if (typeof document === 'undefined' || document.getElementById('rm-style')) return;
  const style = document.createElement('style');
  style.id = 'rm-style';
  style.textContent = `
    .panel.realm-panel { width: min(1040px, calc(100vw - 28px)); max-height: 94vh; padding: 20px 24px 18px; }
    .rm-wrap { max-width: 100%; position: relative; }
    .rm-top { display: flex; align-items: center; gap: 16px; margin-bottom: 8px; }
    .rm-who { display: flex; align-items: center; gap: 8px; min-width: 172px; }
    .rm-mini { width: 36px; height: 43px; flex: 0 0 auto; display: flex; align-items: flex-end; justify-content: center; border: 1px solid rgba(232,201,138,.2); background: radial-gradient(circle at 50% 30%, rgba(232,201,138,.14), rgba(0,0,0,.35)); }
    .rm-mini canvas, .rm-mini img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 12%; image-rendering: pixelated; }
    .rm-who b { display: block; font-family: var(--serif); font-weight: 400; font-size: 15px; letter-spacing: .1em; color: #f2e4c2; }
    .rm-who span { display: block; margin-top: 1px; font-size: 9.5px; letter-spacing: .08em; color: rgba(217,211,198,.44); }
    .rm-hpbox { flex: 1; min-width: 0; }
    .rm-hp { position: relative; height: 14px; border: 1px solid rgba(232,201,138,.22); background: rgba(0,0,0,.45); overflow: hidden; }
    .rm-hp i { display: block; height: 100%; background: linear-gradient(90deg, #8fd0a8, #e8c98a); box-shadow: 0 0 16px rgba(143,208,168,.25); transition: width .3s ease; }
    .rm-hp span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 9px; letter-spacing: .12em; color: #f7f0df; text-shadow: 0 1px 2px #000, 0 0 5px #000, 0 0 9px rgba(0,0,0,.8); }
    .rm-meta { margin-top: 4px; font-size: 10px; letter-spacing: .06em; color: rgba(217,211,198,.44); }
    .rm-meta b { color: var(--gold-hi); font-weight: 500; }
    .rm-x { width: 30px; height: 30px; flex: 0 0 auto; border: 1px solid rgba(232,201,138,.16); background: transparent; color: rgba(217,211,198,.45); font-size: 18px; cursor: pointer; }
    .rm-x:hover { color: var(--gold-hi); border-color: rgba(232,201,138,.5); }
    .rm-questbar { display: flex; align-items: baseline; gap: 10px; margin: 0 0 8px; padding-left: 2px; }
    .rm-questbar span { flex: 0 0 auto; font-family: var(--serif); font-size: 12px; letter-spacing: .14em; color: #d9b978; }
    .rm-questbar p { margin: 0; font-size: 10.5px; color: rgba(217,211,198,.4); }
    .rm-main { display: grid; grid-template-columns: minmax(0, 1fr) 218px; gap: 15px; align-items: start; }
    .rm-mapbox { min-width: 0; }
    .rm-grid { position: relative; width: 100%; aspect-ratio: var(--rw) / var(--rh); background: #04060b; border: 1px solid rgba(232,201,138,.16); box-shadow: inset 0 0 90px rgba(0,0,0,.9), 0 0 0 1px rgba(0,0,0,.7); overflow: hidden; user-select: none; }
    .rm-cells { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(var(--rw), 1fr); grid-template-rows: repeat(var(--rh), 1fr); }
    .rm-cell { position: relative; display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: clamp(9px, 1.2vw, 14px); }
    .rm-cell.unknown { background: #03050a; }
    /* 地面：一整块石板，不再每格一个圆点 */
    .rm-cell.floor {
      background-color: #232b36;
      box-shadow: inset 1px 1px 0 rgba(255,255,255,.012);
    }
    .rm-cell.floor.tone1 { background-color: #1f2731; }
    .rm-cell.floor.tone2 { background-color: #27303b; }
    .rm-cell.floor.tone3 { background-color: #1b232d; }
    .rm-cell.floor.tone4 { background-color: #202833; }
    .rm-cell.floor.tone5 { background-color: #252e39; }
    /* 每两块才有一条缝，拼成 2×2 的石板 */
    .rm-cell.floor.slab-r { background-image: linear-gradient(90deg, transparent calc(100% - 1px), rgba(0,0,0,.32) 0); }
    .rm-cell.floor.slab-b { background-image: linear-gradient(180deg, transparent calc(100% - 1px), rgba(0,0,0,.32) 0); }
    .rm-cell.floor.slab-r.slab-b { background-image:
      linear-gradient(90deg, transparent calc(100% - 1px), rgba(0,0,0,.32) 0),
      linear-gradient(180deg, transparent calc(100% - 1px), rgba(0,0,0,.32) 0); }
    .rm-cell.floor.nearwall { box-shadow: inset 0 0 14px rgba(0,0,0,.66); }
    .rm-cell.wall { background: #04060a; box-shadow: inset 0 0 0 .5px rgba(255,255,255,.008); }
    /* 挨着地面的墙才画出来，像石壁的立面；墙要沉下去，地才浮得起来 */
    .rm-cell.wall.edge {
      background: linear-gradient(160deg, #1a212b 0%, #0e131a 46%, #06090e 100%);
      box-shadow: inset 0 1px 0 rgba(255,255,255,.07), inset 0 -4px 7px rgba(0,0,0,.9), inset -1px 0 0 rgba(0,0,0,.6);
    }
    .rm-cell.lit.floor { background-color: #4a4233; box-shadow: inset 1px 1px 0 rgba(255,232,190,.045); }
    .rm-cell.lit.floor.tone1 { background-color: #433c30; }
    .rm-cell.lit.floor.tone2 { background-color: #514836; }
    .rm-cell.lit.floor.tone3 { background-color: #403a2e; }
    .rm-cell.lit.floor.tone4 { background-color: #473f31; }
    .rm-cell.lit.floor.tone5 { background-color: #4d4534; }
    .rm-cell.lit.floor.nearwall { box-shadow: inset 0 0 16px rgba(0,0,0,.6); }
    .rm-cell.lit.wall.edge { background: linear-gradient(160deg, #303845 0%, #181e27 58%, #0b0f15 100%); }
    .rm-cell.lit.d2 { filter: brightness(.94); }
    .rm-cell.lit.d3 { filter: brightness(.86); }
    .rm-cell.lit.d4 { filter: brightness(.78); }
    .rm-cell.bossroom:not(.wall) { box-shadow: inset 0 0 18px rgba(217,115,106,.16); }
    /* 走过的路是冷的，脚下是热的 */
    .rm-cell.dim { opacity: .78; filter: saturate(.42) brightness(.72); }
    .rm-cell.seen.floor { cursor: pointer; }
    .rm-cell.here { box-shadow: inset 0 0 0 1px rgba(232,201,138,.28), inset 0 0 22px rgba(232,201,138,.12); }
    .rm-cell.danger::after { content: ""; position: absolute; inset: 0; background: radial-gradient(circle, rgba(217,115,106,.2), transparent 68%); pointer-events: none; }
    .rm-glyph { position: relative; z-index: 1; display: flex; align-items: center; justify-content: center; width: 72%; height: 72%; border-radius: 50%; background: radial-gradient(circle, rgba(0,0,0,.58) 0, rgba(0,0,0,.3) 52%, transparent 72%); }
    .rm-glyph .w7-ico { color: inherit; }
    .rm-legend .w7-ico { vertical-align: -0.16em; }
    .rm-cell.relic .rm-glyph { color: #f2d9a3; text-shadow: 0 0 10px rgba(232,201,138,.85); animation: rmPulse 2.4s ease-in-out infinite; }
    .rm-cell.herb .rm-glyph { color: #9fd0a6; text-shadow: 0 0 8px rgba(143,192,154,.55); }
    .rm-cell.enc .rm-glyph { color: #d3c4f2; text-shadow: 0 0 10px rgba(182,168,216,.8); background: radial-gradient(circle, rgba(96,74,140,.42) 0, rgba(46,34,70,.18) 54%, transparent 74%); animation: rmEncPulse 2.4s ease-in-out infinite; }
    @keyframes rmEncPulse { 0%, 100% { opacity: .78; transform: scale(.9); } 50% { opacity: 1; transform: scale(1.1); } }
    .rm-cell.chest .rm-glyph { color: #d8c49a; text-shadow: 0 0 8px rgba(200,180,138,.45); }
    .rm-cell.exit .rm-glyph { color: #9fe4ee; text-shadow: 0 0 10px rgba(143,216,227,.7); }
    .rm-cell.boss .rm-glyph { color: #efa596; text-shadow: 0 0 12px rgba(217,115,106,.8); animation: rmPulse 2s ease-in-out infinite; }
    .rm-crack { position: absolute; left: 18%; top: 32%; width: 52%; height: 1px; background: linear-gradient(90deg, transparent, rgba(0,0,0,.5) 22%, rgba(255,255,255,.06) 48%, rgba(0,0,0,.45) 78%, transparent); transform: rotate(-26deg); }
    /* 每间石室一层很淡的色：苔青、水蓝、灰白、骨黄、符紫、余烬红 */
    .rm-cell.floor::before { content: ""; position: absolute; inset: 0; z-index: 0; pointer-events: none; opacity: .5; }
    .rm-cell.room-moss::before { background: radial-gradient(circle at 72% 22%, rgba(104,142,96,.2), transparent 64%); }
    .rm-cell.room-water::before { background: radial-gradient(circle at 28% 74%, rgba(106,150,178,.2), transparent 64%); }
    .rm-cell.room-ash::before { background: radial-gradient(circle at 50% 50%, rgba(168,166,156,.16), transparent 68%); }
    .rm-cell.room-bone::before { background: radial-gradient(circle at 64% 66%, rgba(190,172,132,.17), transparent 64%); }
    .rm-cell.room-rune::before { background: radial-gradient(circle at 34% 36%, rgba(158,138,196,.19), transparent 64%); }
    .rm-cell.room-ember::before { background: radial-gradient(circle at 50% 80%, rgba(196,104,86,.2), transparent 66%); }
    /* 地面碎屑：只做暗示，不抢符号 */
    .rm-deco { position: absolute; z-index: 1; pointer-events: none; }
    .rm-deco.moss { left: 12%; bottom: 16%; width: 54%; height: 26%; border-radius: 50%;
      background: radial-gradient(ellipse at 42% 58%, rgba(104,142,96,.44), rgba(104,142,96,.16) 54%, transparent 76%); }
    .rm-deco.puddle { left: 20%; bottom: 22%; width: 44%; height: 18%; border-radius: 50%;
      background: radial-gradient(ellipse at 50% 50%, rgba(132,176,200,.24), rgba(80,120,150,.1) 60%, transparent 78%);
      box-shadow: inset 0 0 0 1px rgba(180,215,235,.1), 0 0 8px rgba(120,170,200,.08); }
    .rm-deco.rubble { left: 30%; bottom: 26%; width: 24%; height: 14%; transform: rotate(-14deg);
      border-radius: 40% 60% 52% 48%; background: linear-gradient(140deg, rgba(160,158,148,.34), rgba(70,72,70,.16)); }
    .rm-deco.bone { left: 28%; bottom: 30%; width: 38%; height: 5%; transform: rotate(-19deg);
      background: linear-gradient(90deg, transparent, rgba(206,196,168,.42) 18%, rgba(206,196,168,.42) 82%, transparent);
      box-shadow: 7px 3px 0 -1px rgba(206,196,168,.26); }
    /* 墙上的火把：雾里认路的锚点 */
    .rm-torch { position: absolute; z-index: 2; left: 50%; top: 24%; width: 2px; height: 26%;
      transform: translateX(-50%); background: linear-gradient(180deg, #6a5236, #241b12); }
    .rm-torch b { position: absolute; top: -5px; left: 50%; width: 7px; height: 9px; transform: translateX(-50%);
      border-radius: 50% 50% 46% 46%; background: radial-gradient(circle at 50% 72%, #ffe8b0, #e0924c 56%, rgba(224,146,76,0) 74%);
      box-shadow: 0 0 10px 4px rgba(232,150,80,.32); animation: rmFlame 1.7s ease-in-out infinite; }
    @keyframes rmFlame { 0%,100% { transform: translateX(-50%) scale(.94); opacity: .82; } 50% { transform: translateX(-50%) scale(1.08); opacity: 1; } }
    /* 一层连续的石面颗粒：跨过格子边界，压掉“每格都在重复盖章”的感觉 */
    .rm-stone { position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: .3; mix-blend-mode: soft-light;
      background-image:
        radial-gradient(circle at 20% 30%, rgba(255,255,255,.16) 0 1px, transparent 1.6px),
        radial-gradient(circle at 70% 65%, rgba(0,0,0,.42) 0 1px, transparent 1.8px),
        radial-gradient(circle at 45% 85%, rgba(255,255,255,.1) 0 1px, transparent 1.5px);
      background-size: 37px 29px, 43px 31px, 53px 41px; }
    /* 空气里的尘埃：很轻，只是为了不让人物像贴在一张静态图上 */
    .rm-dust { position: absolute; inset: 0; z-index: 2; pointer-events: none; opacity: .42; mix-blend-mode: screen;
      background-image:
        radial-gradient(1.5px 1.5px at 20% 30%, rgba(255,230,190,.5), transparent 70%),
        radial-gradient(1px 1px at 70% 60%, rgba(220,230,255,.36), transparent 70%),
        radial-gradient(2px 2px at 45% 80%, rgba(255,220,170,.28), transparent 70%);
      background-size: 210px 160px, 160px 190px, 260px 220px;
      animation: rmDrift 38s linear infinite; }
    @keyframes rmDrift {
      from { background-position: 0 0, 0 0, 0 0; }
      to { background-position: 210px 160px, -160px 190px, 260px -220px; }
    }
    /* 殿门开了：灯色转红，雾更沉，整张图进入终局 */
    .rm-grid.boss-awake { border-color: rgba(217,115,106,.3); box-shadow: inset 0 0 90px rgba(52,0,0,.72), 0 0 0 1px rgba(0,0,0,.7); }
    .rm-grid.boss-awake .rm-light { background: radial-gradient(circle at var(--px) var(--py), rgba(255,196,150,.2) 0, rgba(240,130,100,.07) 26%, transparent 56%); }
    .rm-grid.boss-awake .rm-vista { background: radial-gradient(circle at var(--px) var(--py), transparent 0 24%, rgba(58,8,8,.12) 52%, rgba(40,4,4,.46) 78%, rgba(16,2,2,.7) 100%); }
    .rm-grid.boss-awake .rm-dust { opacity: .62; animation-duration: 26s; }
    @keyframes rmPulse { 0%,100% { opacity: .72; transform: scale(.94); } 50% { opacity: 1; transform: scale(1.1); } }
    .rm-actor-layer { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
    .rm-actor, .rm-beast { position: absolute; left: calc(var(--x) * 100% / var(--rw)); top: calc(var(--y) * 100% / var(--rh)); width: calc(100% / var(--rw)); height: calc(100% / var(--rh)); display: flex; align-items: flex-end; justify-content: center; transition: left .11s linear, top .11s linear; }
    .rm-actor { transform: scaleX(var(--face, 1)); }
    .rm-actor img { position: relative; z-index: 2; width: auto; height: 178%; max-width: none; object-fit: contain; image-rendering: pixelated; transform-origin: 50% 100%; filter: drop-shadow(0 4px 4px rgba(0,0,0,.95)) drop-shadow(0 0 9px rgba(232,201,138,.45)); }
    .rm-actor .rm-hero-idle { display: block; animation: rmActorIdle 2.9s ease-in-out infinite; }
    .rm-actor .rm-hero-run { display: none; }
    .rm-actor.walking .rm-hero-idle { display: none; }
    .rm-actor.walking .rm-hero-run { display: block; animation: rmActorWalk .26s steps(2) infinite; }
    @keyframes rmActorIdle { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1px); } }
    @keyframes rmActorWalk { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2px); } }
    .rm-actor-glow { position: absolute; bottom: 1%; width: 120%; height: 30%; border-radius: 50%; background: radial-gradient(ellipse, rgba(232,201,138,.55), transparent 70%); filter: blur(5px); }
    .rm-actor::after { content: ""; position: absolute; bottom: 3%; width: 86%; height: 18%; border: 1px solid rgba(232,201,138,.38); border-radius: 50%; box-shadow: 0 0 14px rgba(232,201,138,.25), inset 0 0 10px rgba(232,201,138,.12); animation: rmHere 2.8s ease-in-out infinite; }
    @keyframes rmHere { 0%,100% { opacity: .55; transform: scale(.92); } 50% { opacity: .95; transform: scale(1.02); } }
    .rm-beast img { position: relative; z-index: 1; width: 122%; height: 122%; object-fit: contain; filter: brightness(1.2) contrast(1.06) drop-shadow(0 4px 4px rgba(0,0,0,.95)); animation: rmBeastIdle 3.6s ease-in-out infinite; }
    .rm-beast::after { content: ""; position: absolute; bottom: 1%; width: 70%; height: 13%; border-radius: 50%; background: radial-gradient(ellipse, rgba(0,0,0,.7), transparent 70%); filter: blur(2px); }
    .rm-beast.elite img { filter: brightness(1.12) drop-shadow(0 0 10px rgba(217,115,106,.65)) drop-shadow(0 4px 4px rgba(0,0,0,.95)); animation-duration: 3s; }
    .rm-beast.sleeping { opacity: .68; }
    .rm-beast.sleeping img { animation-duration: 5.2s; }
    @keyframes rmBeastIdle { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4%); } }
    .rm-beast-mark { position: absolute; z-index: 2; top: 0; right: 0; width: 14px; height: 14px; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(217,115,106,.6); border-radius: 50%; background: #140a0a; color: #e09a8a; font-size: 8px; box-shadow: 0 0 8px rgba(217,115,106,.35); }
    .rm-light { position: absolute; inset: 0; z-index: 1; pointer-events: none; mix-blend-mode: screen; background: radial-gradient(circle at var(--px) var(--py), rgba(255,214,148,.22) 0, rgba(255,214,148,.09) 24%, rgba(255,214,148,.02) 42%, transparent 55%); }
    .rm-vista { position: absolute; inset: 0; z-index: 2; pointer-events: none; background: radial-gradient(circle at var(--px) var(--py), transparent 0 26%, rgba(2,4,8,.08) 52%, rgba(2,4,8,.38) 78%, rgba(2,4,8,.6) 100%); }
    .rm-side { display: flex; flex-direction: column; gap: 9px; min-width: 0; }
    .rm-log { min-height: 150px; max-height: 260px; overflow-y: auto; padding: 9px 11px; border: 1px solid rgba(232,201,138,.13); background: rgba(0,0,0,.24); font-size: 11.5px; line-height: 1.8; color: rgba(217,211,198,.72); }
    .rm-log div { animation: rmLine .22s ease both; }
    @keyframes rmLine { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }
    .rm-legend { font-size: 10px; line-height: 1.95; color: rgba(217,211,198,.52); letter-spacing: .04em; }
    .rm-legend b { color: #e0c184; font-weight: 400; }
    .rm-legend-dim { margin-top: 3px; color: rgba(217,211,198,.34); }
    .rm-bottom { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-top: 10px; }
    .rm-pad { display: grid; grid-template-columns: repeat(3, 32px); grid-template-rows: repeat(3, 28px); gap: 4px; flex: 0 0 auto; }
    .rm-btn { border: 1px solid rgba(232,201,138,.2); background: rgba(255,255,255,.02); color: rgba(232,201,138,.78); font-size: 14px; cursor: pointer; border-radius: 2px; }
    .rm-btn:hover { border-color: rgba(232,201,138,.55); background: rgba(232,201,138,.08); }
    .rm-pad-c { display: flex; align-items: center; justify-content: center; color: rgba(217,211,198,.2); }
    .rm-hint { flex: 1; font-size: 10px; line-height: 1.7; color: rgba(217,211,198,.32); }
    .rm-leave { padding: 7px 14px; border: 1px solid rgba(232,201,138,.18); background: transparent; color: rgba(217,211,198,.55); font-size: 11px; letter-spacing: .08em; cursor: pointer; }
    .rm-leave:hover { color: var(--gold-hi); border-color: rgba(232,201,138,.5); }
    .rm-modal { position: absolute; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(2,3,7,.76); backdrop-filter: blur(3px); animation: rmFade .2s ease both; }
    @keyframes rmFade { from { opacity: 0; } to { opacity: 1; } }
    .rm-card { width: min(520px, 100%); max-height: 88%; overflow-y: auto; padding: 0 22px 18px; border: 1px solid rgba(232,201,138,.3); background: linear-gradient(180deg, rgba(18,21,29,.99), rgba(7,9,14,.99)); box-shadow: 0 24px 90px rgba(0,0,0,.8); }
    .rm-card-art { position: relative; height: 132px; margin: 0 -22px 15px; background-size: cover; background-position: center; box-shadow: inset 0 0 50px rgba(0,0,0,.5); }
    .rm-card-art::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(7,9,14,.05) 0%, rgba(7,9,14,.28) 56%, rgba(18,21,29,.99) 100%); }
    .rm-kicker { font-size: 9.5px; letter-spacing: .3em; color: #c9a86a; }
    .rm-card h3 { margin: 6px 0 9px; font-family: var(--serif); font-weight: 400; font-size: 20px; letter-spacing: .14em; color: var(--gold-hi); }
    .rm-card p { margin: 0 0 15px; font-size: 12.5px; line-height: 1.85; color: rgba(217,211,198,.62); }
    .rm-opts { display: flex; flex-direction: column; gap: 7px; }
    .rm-opt { text-align: left; padding: 9px 11px; border: 1px solid rgba(232,201,138,.16); background: rgba(255,255,255,.015); color: inherit; cursor: pointer; }
    .rm-opt:hover:not(:disabled) { border-color: rgba(232,201,138,.52); background: rgba(232,201,138,.06); }
    .rm-opt:disabled { opacity: .4; cursor: not-allowed; }
    .rm-opt b { display: block; font-family: var(--serif); font-weight: 400; font-size: 13.5px; letter-spacing: .06em; color: #e8d8b4; }
    .rm-opt span { display: block; margin-top: 2px; font-size: 10px; color: rgba(217,211,198,.42); }
    .rm-banner { position: absolute; z-index: 25; left: 50%; top: 34px; transform: translateX(-50%); padding: 9px 20px; text-align: center; border: 1px solid rgba(232,201,138,.3); background: rgba(8,10,16,.92); box-shadow: 0 12px 40px rgba(0,0,0,.65); pointer-events: none; opacity: 0; }
    .rm-banner.on { animation: rmBanner 2.2s ease both; }
    .rm-banner b { display: block; font-family: var(--serif); font-weight: 400; font-size: 16px; letter-spacing: .18em; color: var(--gold-hi); }
    .rm-banner span { display: block; margin-top: 2px; font-size: 10px; color: rgba(217,211,198,.5); }
    @keyframes rmBanner { 0% { opacity: 0; transform: translate(-50%, -8px); } 12%, 78% { opacity: 1; transform: translate(-50%, 0); } 100% { opacity: 0; transform: translate(-50%, -6px); } }
    @media (max-width: 860px) {
      /* 800×600 是 4399 的常见视窗：保持左右两栏，靠视口限住地图高度，
         否则地图按宽度算出来 500 多 px，日志和底部按钮全被挤出面板。 */
      .panel.realm-panel { padding: 12px 14px 10px; }
      .rm-main { grid-template-columns: minmax(0, 1fr) 178px; gap: 10px; }
      .rm-mapbox { display: flex; justify-content: center; min-width: 0; }
      .rm-grid { width: min(100%, calc((100vh - 155px) * 15 / 11)); }
      .rm-side { flex-direction: column; gap: 6px; }
      .rm-log { flex: 1 1 auto; min-height: 0; max-height: none; overflow-y: auto; padding: 6px 8px; font-size: 10px; line-height: 1.55; }
      .rm-legend { font-size: 9px; line-height: 1.75; }
      .rm-questbar { margin-bottom: 4px; }
      .rm-hint { display: none; }
      .rm-who { min-width: 0; }
      .rm-who b { font-size: 13px; }
      .rm-meta { font-size: 9px; }
      .rm-top { gap: 8px; margin-bottom: 4px; }
      .rm-bottom { margin-top: 4px; gap: 8px; }
      /* 小屏把十字键压成一行，省下的高度全给地图 */
      .rm-pad { display: flex; gap: 4px; }
      .rm-pad > span { display: none; }
      .rm-pad .rm-btn { width: 34px; height: 24px; font-size: 12px; }
      .rm-pad .rm-btn:nth-child(2) { order: 2; }
      .rm-pad .rm-btn:nth-child(4) { order: 1; }
      .rm-pad .rm-btn:nth-child(6) { order: 4; }
      .rm-pad .rm-btn:nth-child(8) { order: 3; }
      .rm-btn { font-size: 11px; }
      .rm-leave { padding: 5px 9px; font-size: 10px; }
    }
    @media (max-width: 640px) {
      /* 真正的手机上放不下两栏，退回单栏，允许面板内滚动 */
      .rm-main { grid-template-columns: 1fr; gap: 8px; }
      .rm-mapbox { display: block; }
      .rm-grid { width: 100%; }
      .rm-side { flex-direction: row; flex-wrap: wrap; gap: 8px; }
      .rm-log { flex: 1 1 60%; min-height: 48px; max-height: 78px; font-size: 10px; }
      .rm-legend { flex: 1 1 30%; }
    }
    @media (max-width: 560px) {
      /* 小屏也留一条窄日志：奇遇、拾取、受伤的反馈都在这里，不能整块藏掉 */
      .rm-legend { display: none; }
      .rm-log { display: block; flex: 1 1 100%; min-height: 44px; max-height: 54px; padding: 5px 8px; font-size: 10px; line-height: 1.6; }
      .rm-questbar p { display: none; }
      .rm-grid { border-width: 1px; }
      .rm-cell { font-size: 8px; }
      .rm-bottom { margin-top: 6px; }
      .rm-leave { padding: 6px 10px; font-size: 10px; }
      .rm-pad { grid-template-columns: repeat(3, 30px); grid-template-rows: repeat(3, 26px); }
      .rm-card { padding: 0 16px 14px; }
      .rm-card-art { height: 108px; margin: 0 -16px 12px; }
    }
  `;
  document.head.appendChild(style);
}

/* ------------------------------ 绑定 ------------------------------ */

let activeKey = null;

function refresh(wrap, state) {
  if (!wrap || !wrap.isConnected) return;
  const run = runOf(state);
  if (!run) return;
  const grid = wrap.querySelector('.rm-grid');
  if (grid) {
    // 殿门是在走动中开的，刷新时要同步终局氛围，不能只在首次渲染时判断
    grid.classList.toggle('boss-awake', !!run.bossOpen);
    const cells = wrap.querySelector('.rm-cells');
    if (cells) cells.outerHTML = gridHTML(state, run);
    grid.style.setProperty('--px', `${((run.x + 0.5) / W) * 100}%`);
    grid.style.setProperty('--py', `${((run.y + 0.5) / H) * 100}%`);
    syncBeasts(wrap, run);
    const me = wrap.querySelector('[data-actor="me"]');
    if (me) {
      me.style.setProperty('--x', run.x);
      me.style.setProperty('--y', run.y);
    }
  }
  const hp = Math.round(vitals.hpOf(state));
  const max = vitals.hpMax(state);
  const pct = Math.max(0, Math.min(100, (hp / Math.max(1, max)) * 100));
  const fill = wrap.querySelector('[data-rm-hp]');
  if (fill) fill.style.width = `${pct}%`;
  const hpText = wrap.querySelector('[data-rm-hp-text]');
  if (hpText) hpText.textContent = `气血 ${hp}/${max}`;
  const meta = wrap.querySelector('.rm-meta');
  if (meta) {
    const l = life.ensure(state);
    meta.innerHTML = `信物 <b>${run.found}/${run.need}</b> · 奇遇 ${run.encounters || 0}/${run.encounterTotal || 0} · 斩妖 ${run.kills} · 步 ${run.steps} · 灵石 ${l.lingshi || 0}`;
  }
  const q = questOf(run);
  const qbar = wrap.querySelector('.rm-questbar');
  if (qbar) qbar.innerHTML = `<span>${q.title}</span><p>${q.text}</p>`;
  const log = wrap.querySelector('[data-rm-log]');
  if (log) {
    log.innerHTML = run.log.map((x) => `<div>${x}</div>`).join('');
    log.scrollTop = log.scrollHeight;
  }
  const holder = wrap.querySelector('[data-rm-modal]');
  if (holder) holder.innerHTML = modalHTML(state, run);
}

function syncBeasts(wrap, run) {
  const layer = wrap.querySelector('.rm-actor-layer');
  if (!layer || !run) return;
  const live = new Map();
  const vis = visibleSet(run);
  for (const b of run.beasts) if (b.alive && vis.has(idx(b.x, b.y))) live.set(b.uid, b);
  for (const el of [...layer.querySelectorAll('.rm-beast')]) {
    if (!live.has(el.dataset.beast)) el.remove();
  }
  for (const b of live.values()) {
    let el = layer.querySelector(`[data-beast="${b.uid}"]`);
    if (!el) {
      const tmp = document.createElement('div');
      tmp.innerHTML = beastToken(b);
      el = tmp.firstElementChild;
      layer.appendChild(el);
    }
    el.style.setProperty('--x', b.x);
    el.style.setProperty('--y', b.y);
    el.classList.toggle('elite', !!b.elite);
    el.classList.toggle('sleeping', !b.awake);
    const img = el.querySelector('img');
    if (img && (img.dataset.beastArt !== b.art || !img.dataset.cutSrc)) {
      img.dataset.beastArt = b.art;
      setCut(img, `./assets/beasts/${b.art}`);
    }
  }
}

function showBanner(wrap, title, text) {
  if (!wrap || !wrap.isConnected) return;
  let el = wrap.querySelector('.rm-banner');
  if (!el) {
    el = document.createElement('div');
    el.className = 'rm-banner';
    wrap.appendChild(el);
  }
  el.innerHTML = `<b>${title}</b><span>${text || ''}</span>`;
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
}

function fail(wrap, title, text) {
  showBanner(wrap, title, text);
}

export function bind(root, state, ctx = {}) {
  const wrap = root.querySelector('.rm-wrap');
  if (!wrap) return;
  if (activeKey) document.removeEventListener('keydown', activeKey);

  const run0 = runOf(state);
  if (run0 && run0.busy) {
    run0.busy = false;
    ctx.save?.();
  }
  // 存档里如果留着一张找不到内容的卡，先松开
  if (run0 && run0.modal && run0.modal.kind === 'encounter'
    && !ENCOUNTERS.some((e) => e.key === run0.modal.key)) {
    run0.modal = null;
  }
  // 旧档修一次：只要已经遇过 N 次，就必然有 N 个问号该是空的。
  // 之前只判断 encounterTotal == null，碰到“有计数但问号没抹掉”的旧档会漏修，
  // 玩家就会看到踩过的格子又亮起来、还能再刷一次。用 qFixed 保证只修一次。
  if (run0 && !run0.qFixed) {
    const qNow = run0.tiles.filter((t) => t === 'Q').length;
    const used = Math.max((run0.usedEncounters || []).length, run0.encounters || 0);
    // 旧档可能只记了「遇过几次」却没留下具体 key：按次数把问号抹掉。
    // 再退一步，用总数减剩余问号，也能推断出该抹几个。
    let drop = used;
    if (!drop && run0.encounterTotal > qNow) drop = run0.encounterTotal - qNow;
    if (drop > 0) {
      run0.tiles = run0.tiles.map((t) => {
        if (t === 'Q' && drop > 0) { drop -= 1; return '.'; }
        return t;
      });
    }
    run0.encounterTotal = run0.tiles.filter((t) => t === 'Q').length + Math.max(used, 0);
    run0.encounters = used;
    run0.qFixed = true;
    ctx.save?.();
  }

  // 头像只画一次；之后走位只改 CSS 变量
  const mini = wrap.querySelector('[data-rm-mini]');
  if (mini && !mini.querySelector('img')) {
    try {
      const face = document.createElement('img');
      face.src = './assets/hero/hero_face.png';
      face.alt = '';
      mini.appendChild(face);
    } catch { /* 没有 document 就跳过 */ }
  }
  const me = wrap.querySelector('[data-actor="me"]');
  if (me && !me.querySelector('img')) {
    me.innerHTML = '<img class="rm-hero-idle" src="./assets/hero/hero_idle.png" alt=""><img class="rm-hero-run" src="./assets/hero/hero_run.png" alt=""><i class="rm-actor-glow"></i>';
  }
  syncBeasts(wrap, runOf(state));
  refresh(wrap, state);

  let walking = false;
  let walkTimer = 0;

  // 走一格：让小人抬一下脚；向左走就翻个面，别一直用同一个朝向
  const markWalk = (dx) => {
    const me = wrap.querySelector('[data-actor="me"]');
    if (!me) return;
    if (dx) me.style.setProperty('--face', dx < 0 ? -1 : 1);
    me.classList.add('walking');
    clearTimeout(walkTimer);
    walkTimer = setTimeout(() => me.classList.remove('walking'), 180);
  };

  const save = () => ctx.save?.();
  const sync = () => ctx.sync?.();

  const fightBeast = async (beast, meta = {}) => {
    const run = runOf(state);
    if (!run) return;
    run.busy = true;
    let out = { result: 'flee', rewards: null };
    try {
      out = (await ctx.onBattle?.(beast)) || out;
    } catch (err) {
      console.error('[realm] battle failed', err);
      out = { result: 'flee', rewards: null };
    }
    run.busy = false;
    if (out.result === 'win') {
      beast.alive = false;
      run.kills += 1;
      if (out.rewards) {
        const notes = grantRewards(state, out.rewards);
        if (notes.length) pushLog(run, `拾得 ${notes.join(' · ')}。`);
      }
      const healed = vitals.heal(state, Math.round(vitals.hpMax(state) * 0.08));
      if (healed > 0) pushLog(run, `你收剑调息，气血 +${healed}。`);
      if (run.kills % 2 === 0) {
        life.ensure(state).wu += 1;
        pushLog(run, '杀得多了，剑意进了一层。（悟 +1）');
      }
      showBanner(wrap, '斩', `${beast.name}倒了。`);
    } else if (out.result === 'flee') {
      run.escapeCd = 3;
      beast.cool = 4;
      if (meta.prevX !== undefined && walkableForPlayer(run, meta.prevX, meta.prevY)) {
        run.x = meta.prevX;
        run.y = meta.prevY;
        markSeen(run);
      }
      pushLog(run, '你退开几步。它没有追上来。');
    } else {
      sync();
      save();
      ctx.onDefeat?.();
      return;
    }
    save();
    sync();
    refresh(wrap, state);
  };

  const fightBoss = async () => {
    const run = runOf(state);
    if (!run) return;
    run.busy = true;
    let out = { result: 'flee', rewards: null };
    try {
      out = (await ctx.onBoss?.()) || out;
    } catch (err) {
      console.error('[realm] boss failed', err);
      out = { result: 'flee', rewards: null };
    }
    run.busy = false;
    if (out.result === 'win') {
      run.bossDone = true;
      run.kills += 1;
      if (out.rewards) {
        const notes = grantRewards(state, out.rewards);
        if (notes.length) pushLog(run, `内殿的东西：${notes.join(' · ')}。`);
      }
      pushLog(run, '内殿安静下来。你听见自己的呼吸。');
      showBanner(wrap, '内殿已破', '回门口，把信物带出去。');
    } else if (out.result === 'flee') {
      run.escapeCd = 3;
      if (walkableForPlayer(run, run.px, run.py)) {
        run.x = run.px;
        run.y = run.py;
        markSeen(run);
      }
      pushLog(run, '你退出了内殿。门在你身后合上。');
    } else {
      sync();
      save();
      ctx.onDefeat?.();
      return;
    }
    save();
    sync();
    refresh(wrap, state);
  };

  const step = async (dx, dy) => {
    const run = runOf(state);
    if (!run || run.busy || run.modal) return false;
    const res = move(state, dx, dy);
    if (!res.ok) {
      if (res.kind === 'locked') fail(wrap, '殿门锁着', '先找齐信物。');
      refresh(wrap, state);
      return false;
    }
    if (res.kind !== 'beast' && res.kind !== 'boss') save();
    markWalk(dx);
    refresh(wrap, state);
    if (res.bossOpened) showBanner(wrap, '三道锁开了', '深处，内殿的门开了。');
    else if (res.kind === 'relic') showBanner(wrap, `信物 ${run.found}/${run.need}`, '它还带着水气。');
    else if (res.allEncounters) showBanner(wrap, '奇遇已尽', '这一层的石室都走过了。悟 +1。');
    else if (res.kind === 'chest' && res.lootNotes?.length) showBanner(wrap, '旧匣子', res.lootNotes.join(' · '));
    if (res.kind === 'beast') {
      await fightBeast(res.beast, { prevX: res.prevX, prevY: res.prevY, ambush: res.ambush });
      return false;
    }
    if (res.kind === 'boss') {
      await fightBoss();
      return false;
    }
    if (res.kind === 'encounter' || res.kind === 'exit') return false;
    return true;
  };

  const walkPath = async (path) => {
    walking = true;
    for (const p of path) {
      const run = runOf(state);
      if (!run) break;
      const dx = p.x - run.x;
      const dy = p.y - run.y;
      if (Math.abs(dx) + Math.abs(dy) !== 1) break;
      const ok = await step(dx, dy);
      if (!ok || life.isDead(state) || vitals.hpOf(state) <= 0) break;
      await new Promise((r) => setTimeout(r, 68));
    }
    walking = false;
  };

  const chooseEncounter = async (n) => {
    const run = runOf(state);
    if (!run || !run.modal || run.modal.kind !== 'encounter') return;
    const enc = ENCOUNTERS.find((e) => e.key === run.modal.key) || FALLBACK_ENCOUNTER;
    const opt = enc.options[n];
    if (!opt) return;
    const gate = optionGate(state, run, opt);
    if (!gate.ok) return;
    run.modal = null;
    const fx = typeof opt.apply === 'function' ? opt.apply(state, run, Math.random) : (opt.apply || {});
    if (opt.text) pushLog(run, opt.text);
    const notes = applyEffects(state, run, fx);
    if (notes.length) pushLog(run, notes.join(' · '));
    save();
    sync();
    refresh(wrap, state);

    if (life.isDead(state) || vitals.hpOf(state) <= 0) {
      ctx.onDefeat?.();
      return;
    }
    if (fx.fight) {
      const foe = foeByKey(fx.fight);
      run.busy = true;
      save();
      refresh(wrap, state);
      let out = { result: 'flee', rewards: null };
      try {
        out = (await ctx.onBattle?.(foe)) || out;
      } catch (err) {
        console.error('[realm] encounter fight failed', err);
        out = { result: 'flee', rewards: null };
      }
      run.busy = false;
      if (out.result === 'win') {
        const winFx = fx.win || {};
        if (winFx.text) pushLog(run, winFx.text);
        const winNotes = applyEffects(state, run, winFx);
        if (winNotes.length) pushLog(run, winNotes.join(' · '));
        run.kills += 1;
        showBanner(wrap, '胜', `${foe.name}倒了。`);
      } else if (out.result === 'flee') {
        run.escapeCd = 3;
        pushLog(run, '你退开了。镜子里的人没有追。');
      } else {
        save();
        sync();
        ctx.onDefeat?.();
        return;
      }
      save();
      sync();
      refresh(wrap, state);
    }
    if (life.isDead(state) || vitals.hpOf(state) <= 0) ctx.onDefeat?.();
  };

  const chooseExit = (go) => {
    const run = runOf(state);
    if (!run) return;
    run.modal = null;
    if (go) {
      ctx.onFinish?.({
        relics: run.found,
        kills: run.kills,
        bossDone: run.bossDone,
        steps: run.steps,
        need: run.need,
      });
      return;
    }
    refresh(wrap, state);
  };

  const onKey = (e) => {
    if (!wrap.isConnected) {
      document.removeEventListener('keydown', onKey);
      if (activeKey === onKey) activeKey = null;
      return;
    }
    // 斗法盖在上面时，方向键和数字键归战场，不该让后面的人继续走
    if (document.body.classList.contains('in-realm-battle')) return;
    const run = runOf(state);
    if (run && run.modal) {
      if (run.modal.kind === 'exit') {
        if (e.key === '1') { e.preventDefault(); chooseExit(true); }
        else if (e.key === '2' || e.key === 'Escape') { e.preventDefault(); chooseExit(false); }
      } else {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 9) { e.preventDefault(); chooseEncounter(n - 1); }
      }
      return;
    }
    const k = e.key;
    const dir =
      k === 'ArrowUp' || k === 'w' || k === 'W' ? [0, -1] :
      k === 'ArrowDown' || k === 's' || k === 'S' ? [0, 1] :
      k === 'ArrowLeft' || k === 'a' || k === 'A' ? [-1, 0] :
      k === 'ArrowRight' || k === 'd' || k === 'D' ? [1, 0] : null;
    if (!dir) return;
    e.preventDefault();
    if (walking) return;
    step(dir[0], dir[1]);
  };
  document.addEventListener('keydown', onKey);
  activeKey = onKey;

  wrap.addEventListener('click', (e) => {
    const leave = e.target.closest('[data-rm-leave]');
    if (leave) { ctx.onLeave?.(); return; }
    const go = e.target.closest('[data-exit-go]');
    if (go) { chooseExit(true); return; }
    const stay = e.target.closest('[data-exit-stay]');
    if (stay) { chooseExit(false); return; }
    const opt = e.target.closest('[data-enc-opt]');
    if (opt && !opt.disabled) { chooseEncounter(Number(opt.dataset.encOpt)); return; }
    const mv = e.target.closest('[data-rm-move]');
    if (mv) {
      if (walking) return;
      const [dx, dy] = mv.dataset.rmMove.split(',').map(Number);
      step(dx, dy);
      return;
    }
    const cell = e.target.closest('.rm-cell');
    if (!cell || walking) return;
    const run = runOf(state);
    if (!run || run.modal) return;
    const i = Number(cell.dataset.i);
    if (!run.seen[i]) return;
    const tx = i % W;
    const ty = Math.floor(i / W);
    const path = findPath(run, run.x, run.y, tx, ty);
    if (path && path.length) walkPath(path);
  });
}
