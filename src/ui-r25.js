/* R25-B-1 · 两套核心屏方向原型（A 一页命簿 / B 山门一景）
 * 纯静态原型：不读存档、不写存档、不改主流程；只演示信息架构与 1280/390 适配。
 * 入口落点全部经 R25Routes.resolve(profile, key)，不写死 shijing.html / yujian.html。
 */
(function () {
  'use strict';

  var root = document.getElementById('r25');
  var screenRoot = document.getElementById('screen-root');
  var sheetRoot = document.getElementById('sheet-root');
  var toastEl = document.getElementById('toast');
  if (!root || !screenRoot) return;

  var qs = new URLSearchParams(location.search);
  var state = {
    dir: qs.get('dir') === 'B' ? 'B' : 'A',
    screen: ['title', 'event', 'map', 'notes'].indexOf(qs.get('screen')) >= 0 ? qs.get('screen') : 'title',
    // R-26 A-07：默认走 main（shijing/yujian 已发布）；b6（backhill）线上未发布，只在评审时显式 ?routes=b6 切过去
    routes: qs.get('routes') === 'b6' ? 'b6' : 'main',
    embed: qs.get('embed') === '1',
    choice: null,
    place: null,
    sheet: null,
    mapExpanded: false
  };

  /* ---------------- 资产占位（C 组替换接口） ----------------
   * 原型只用现有资产占位；样式变量与 data-art-slot 留给美术组统一替换。
   */
  function cssUrl(name, fallback) {
    try {
      var raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      var m = /^url\(["']?(.*?)["']?\)$/.exec(raw);
      if (m && m[1]) return m[1];
      var plain = raw.replace(/^["']|["']$/g, '');
      return plain || fallback;
    } catch (e) { return fallback; }
  }

  var ART = {
    titleLand: cssUrl('--r25-art-title-land', './public/assets/art/w7/keyart-title-16x9.webp'),
    titlePort: cssUrl('--r25-art-title-port', './public/assets/art/w7/keyart-title-9x16.webp'),
    map: cssUrl('--r25-art-map', './public/assets/scenes/sect-map-hi.jpg'),
    event: cssUrl('--r25-art-event', './public/assets/scenes/gate-v3.jpg'),
    npc: cssUrl('--r25-art-npc', './public/assets/npc/a_01.png')
  };

  function fallbackPath(path) {
    return path.replace('./public/assets/', './assets/').replace('../public/assets/', './assets/');
  }

  function imgTag(src, alt, cls) {
    var fb = fallbackPath(src);
    return '<img class="' + (cls || 'art-img') + '" src="' + src + '" data-fallback="' + fb +
      '" alt="' + (alt || '') + '" decoding="async" onerror="this.onerror=null;this.src=this.dataset.fallback">';
  }

  function artTitle() {
    var narrow = typeof window !== 'undefined' && window.innerWidth <= 620;
    return narrow ? ART.titlePort : ART.titleLand;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------------- 内容样例（取自现有事件/地点，不改数据） ---------------- */

  var EVENT = {
    kicker: '因果到期 · 欠',
    age: '三十四岁',
    title: '陈执事把账本翻到那一页',
    who: '陈执事',
    note: '八年前那碗药钱 · 已到期',
    body: '八年前那碗药的账，还在。陈执事把账本推到你面前，指了指那一行：「说好炼出一炉丹再还。」他自己没催，炉火替他催了。账本页角卷起，炉台边搁着那只缺口的药碗，碗底还留着一圈黑。',
    hint: '读卡不耗年 · 选完才走',
    opts: [
      {
        t: '递上一炉自己炼的丹',
        sub: '丹 −1 · 了结此账 · 恩 +16',
        tone: 'good',
        stamp: '已清',
        res: '陈执事掰开丹，看了断面，点了点头：「火候还差一点，但这是你自己炼的。」他把那页账折起来。',
        diff: ['丹 −1', '恩 +16', '道行 +10']
      },
      {
        t: '再欠几年',
        sub: '寿元 −1 · 恩 −4 · 五年后再来',
        tone: 'warn',
        stamp: '缓',
        res: '你低头看那行字，说再宽限几年。陈执事把笔搁下：「随你。炉火不等人，账本也不等。」',
        diff: ['寿元 −1', '恩 −4', '五年后再来']
      },
      {
        t: '装作不记得',
        sub: '恩 −12 · 记一笔恶 · 此账作废',
        tone: 'bad',
        stamp: '断',
        res: '你说不记得有这回事。陈执事看了你很久，把账本合上。后来炉火很旺，他没再抬头。',
        diff: ['恩 −12', '记一笔恶', '此账作废']
      }
    ]
  };

  var MAP = {
    nextId: 'plaza',
    groups: [
      {
        title: '此处',
        extra: false,
        items: [
          { id: 'gate', name: '山门 · 出宗门', sub: '你在这里', route: 'panorama.html?pano=gate', here: true },
          { id: 'plaza', name: '宗门广场 · 测灵根', sub: '测灵根', desc: '把手按在测灵石上，定下你的灵根。', route: 'panorama.html?pano=plaza', next: true },
          { id: 'library', name: '藏经阁', sub: '抄一卷经', route: 'panorama.html?pano=library' },
          { id: 'alchemy', name: '炼丹房', sub: '炼丹 · 制符', route: 'panorama.html?pano=alchemy' }
        ]
      },
      {
        title: '修行',
        extra: true,
        items: [
          { id: 'sword', name: '剑冢', sub: '择一柄剑', route: 'panorama.html?pano=sword' },
          { id: 'tribulation', name: '渡劫台', sub: '渡劫三问', route: 'panorama.html?pano=tribulation' },
          { id: 'cave', name: '洞府 · 你的地方', sub: '回自己的地方', route: 'panorama.html?pano=cave' },
          { id: 'shop', name: '宗门百宝阁', sub: '换些东西', route: 'panorama.html?pano=shop' },
          { id: 'fu', name: '符山 · 朱砂崖', sub: '制符', route: 'panorama.html?pano=fu' },
          { id: 'zhen', name: '阵眼 · 旧阵窟', sub: '阵法', route: 'panorama.html?pano=zhen' }
        ]
      },
      {
        title: '山中远行',
        extra: true,
        items: [
          { id: 'forest', name: '外围迷雾森林', sub: '采药', route: 'panorama.html?pano=forest' },
          { id: 'backhill', name: '后山秘境', sub: '三界门径', routeKey: 'backhill' },
          { id: 'yunjian', name: '御剑云游', sub: '三区见闻', routeKey: 'yunjian' }
        ]
      }
    ]
  };

  var NEAR = [
    { id: 'plaza', name: '宗门广场', sub: '测灵根', route: 'panorama.html?pano=plaza', next: true },
    { id: 'library', name: '藏经阁', sub: '抄经', route: 'panorama.html?pano=library' },
    { id: 'alchemy', name: '炼丹房', sub: '炼丹 · 制符', route: 'panorama.html?pano=alchemy' },
    { id: 'sword', name: '剑冢', sub: '择剑', route: 'panorama.html?pano=sword' }
  ];

  function allPlaces() {
    var out = [];
    MAP.groups.forEach(function (g) { out = out.concat(g.items); });
    return out;
  }

  function findPlace(id) {
    var list = allPlaces();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function routeTarget(item) {
    if (!item) return '';
    if (item.route) return item.route;
    if (item.routeKey && window.R25Routes) {
      return window.R25Routes.resolve(state.routes, item.routeKey);
    }
    return '';
  }

  function routeProfileLabel() {
    if (window.R25Routes && window.R25Routes.profiles[state.routes]) {
      return window.R25Routes.profiles[state.routes].label;
    }
    return state.routes;
  }

  /* ---------------- 通用片段 ---------------- */

  function seal() {
    return '<span class="seal" aria-hidden="true">墟</span>';
  }

  function nextLine(text) {
    return '<p class="next-line"><i aria-hidden="true"></i>' + esc(text) + '</p>';
  }

  function statusBar(opts) {
    opts = opts || {};
    return '<div class="ev-status"><span>年 ' + (opts.age || '34') + '</span><span>寿元 ' + (opts.left || '46') +
      '</span><span>' + (opts.realm || '筑基') + '</span></div>';
  }

  function optionRowA(o, i) {
    return '<button class="ev-opt" type="button" data-opt="' + i + '">' +
      '<span class="ev-opt-num" aria-hidden="true">' + (i + 1) + '</span>' +
      '<span class="ev-opt-main"><b>' + esc(o.t) + '</b><em>' + esc(o.sub) + '</em></span>' +
      '<span class="ev-opt-arrow" aria-hidden="true">›</span>' +
      '</button>';
  }

  function optionTileB(o, i) {
    var nums = ['壹', '贰', '叁', '肆'];
    return '<button class="ev-tile tone-' + o.tone + '" type="button" data-opt="' + i + '">' +
      '<span class="ev-tile-num" aria-hidden="true">' + (nums[i] || (i + 1)) + '</span>' +
      '<b>' + esc(o.t) + '</b>' +
      '<em>' + esc(o.sub) + '</em>' +
      '</button>';
  }

  function ledgerBlock(compact) {
    return '<div class="ev-ledger' + (compact ? ' compact' : '') + '">' +
      '<div class="ledger-row"><span>谁来了</span><b>' + esc(EVENT.who) + '</b></div>' +
      '<div class="ledger-row"><span>欠的是哪一笔</span><b>' + esc(EVENT.note) + '</b></div>' +
      '<i class="ledger-thread" aria-hidden="true"></i>' +
      '</div>';
  }

  function resultBlock(choice) {
    var o = EVENT.opts[choice];
    if (!o) return '';
    return '<div class="ev-result">' +
      '<div class="ev-result-head"><span class="ev-stamp">' + esc(o.stamp) + '</span>' +
      '<span class="ev-result-kicker">已录 · ' + esc(EVENT.age) + '</span></div>' +
      '<p class="ev-result-text">' + esc(o.res) + '</p>' +
      '<div class="ev-diff">' + o.diff.map(function (d) { return '<span>' + esc(d) + '</span>'; }).join('') + '</div>' +
      '<button class="btn-primary ev-next" type="button" data-go="map">' +
      '<span class="btn-main">继续 · 回舆图</span>' +
      '<span class="btn-sub">下一步：看看山门还有什么事</span>' +
      '</button>' +
      '</div>';
  }

  /* ---------------- 标题页 ---------------- */

  function titleA() {
    return '<section class="screen title-screen title-a" aria-label="标题页 · 方案 A 一页命簿">' +
      '<div class="art-bg" data-art-slot="title">' + imgTag(artTitle(), '山门主视觉', 'art-img') + '</div>' +
      '<div class="title-a-veil" aria-hidden="true"></div>' +
      '<div class="title-a-rail" aria-hidden="true">残卷命簿 · 因果自记</div>' +
      '<div class="title-a-inner">' +
        '<p class="brand-line">' + seal() + '<span class="brand-en">LINGXU · 仙途</span></p>' +
        '<h1 class="title-cn">灵墟</h1>' +
        '<p class="title-sub">入此墟者，各凭灵根，各结因果</p>' +
        nextLine('下一步：落第一笔，写下你来处') +
        '<div class="title-a-actions">' +
          '<button class="btn-primary" type="button" data-go="event">' +
            '<span class="btn-main">新开一世</span>' +
            '<span class="btn-sub">先看 12 秒序章 · Esc 可跳过</span>' +
          '</button>' +
          '<button class="btn-quiet" type="button" data-open-sheet="menu">' +
            '<span class="btn-main">卷册</span>' +
            '<span class="btn-sub">后山 · 云游 · 命簿 · 设置</span>' +
          '</button>' +
        '</div>' +
        '<p class="title-a-status">第一世 · 尚无命簿</p>' +
      '</div>' +
      '<footer class="title-a-foot">' +
        '<span>壹 · 山门</span>' +
        '<span>建议全屏 · 键鼠 / 触屏</span>' +
        '<button class="link-quiet" type="button" data-open-sheet="menu">12+ · 健康忠告与协议</button>' +
      '</footer>' +
      '</section>';
  }

  function titleB() {
    return '<section class="screen title-screen title-b" aria-label="标题页 · 方案 B 山门一景">' +
      '<div class="art-bg" data-art-slot="title">' + imgTag(artTitle(), '山门主视觉', 'art-img') + '</div>' +
      '<div class="title-b-veil" aria-hidden="true"></div>' +
      '<header class="title-b-top">' +
        '<span class="brand-line">' + seal() + '<span>灵墟 · 仙途</span></span>' +
        '<button class="link-quiet" type="button" data-open-sheet="menu">12+ · 健康忠告与协议</button>' +
      '</header>' +
      '<div class="title-b-hero">' +
        '<p class="kicker">第一世 · 尚无命簿</p>' +
        '<h1 class="title-cn">灵墟</h1>' +
        '<p class="title-sub">入此墟者，各凭灵根，各结因果</p>' +
      '</div>' +
      '<div class="title-b-dock">' +
        nextLine('下一步 · 推门入山，落第一笔') +
        '<div class="title-b-actions">' +
          '<button class="btn-primary b-primary" type="button" data-go="event">' +
            '<span class="btn-main">推门 · 新开一世</span>' +
            '<span class="btn-sub">12 秒序章 · Esc 跳过</span>' +
          '</button>' +
          '<button class="btn-quiet b-more" type="button" data-open-sheet="menu">' +
            '<span class="btn-main">卷册</span>' +
            '<span class="btn-sub">后山 · 云游 · 设置</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '</section>';
  }

  /* ---------------- 事件卡 ---------------- */

  function eventA() {
    var chosen = state.choice;
    return '<section class="screen event-screen event-a" aria-label="事件卡 · 方案 A 一页命簿">' +
      '<div class="art-bg event-art" data-art-slot="event">' + imgTag(ART.event, '事件场景', 'art-img') + '</div>' +
      '<div class="event-veil" aria-hidden="true"></div>' +
      '<div class="event-a-wrap">' +
        '<header class="ev-bar">' + statusBar({ age: '34', left: '46', realm: '筑基' }) +
          '<button class="btn-back" type="button" data-go="map">‹ 回舆图 · Esc</button>' +
        '</header>' +
        '<article class="ev-a-card' + (chosen !== null ? ' done' : '') + '">' +
          '<div class="ev-kicker">' + esc(EVENT.kicker) + '</div>' +
          '<div class="ev-age">' + esc(EVENT.age) + '</div>' +
          '<h1 class="ev-title">' + esc(EVENT.title) + '</h1>' +
          ledgerBlock(false) +
          '<p class="ev-body">' + esc(EVENT.body) + '</p>' +
          (chosen === null
            ? '<div class="ev-opts">' + EVENT.opts.map(optionRowA).join('') + '</div>' +
              '<p class="ev-hint">' + esc(EVENT.hint) + '</p>'
            : resultBlock(chosen)) +
        '</article>' +
      '</div>' +
      '</section>';
  }

  function eventB() {
    var chosen = state.choice;
    return '<section class="screen event-screen event-b" aria-label="事件卡 · 方案 B 山门一景">' +
      '<div class="art-bg event-art" data-art-slot="event">' + imgTag(ART.event, '事件场景', 'art-img') + '</div>' +
      '<div class="event-b-veil" aria-hidden="true"></div>' +
      '<header class="ev-b-top">' +
        statusBar({ age: '34', left: '46', realm: '筑基' }) +
        '<button class="btn-back" type="button" data-go="map">‹ 回舆图 · Esc</button>' +
      '</header>' +
      '<div class="event-b-heading">' +
        '<div class="ev-kicker">' + esc(EVENT.kicker) + '</div>' +
        '<h1 class="ev-title">' + esc(EVENT.title) + '</h1>' +
      '</div>' +
      '<article class="ev-b-sheet' + (chosen !== null ? ' done' : '') + '">' +
        '<div class="ev-b-portrait" data-art-slot="npc">' +
          imgTag(ART.npc, '陈执事立绘占位', 'portrait-img') +
          '<span>' + esc(EVENT.who) + '</span>' +
        '</div>' +
        '<div class="ev-b-content">' +
          ledgerBlock(true) +
          '<p class="ev-body">' + esc(EVENT.body) + '</p>' +
          (chosen === null
            ? '<div class="ev-opts b-opts">' + EVENT.opts.map(optionTileB).join('') + '</div>' +
              '<p class="ev-hint">' + esc(EVENT.hint) + '</p>'
            : resultBlock(chosen)) +
        '</div>' +
      '</article>' +
      '</section>';
  }

  /* ---------------- 舆图 ---------------- */

  function mapRow(item) {
    var cls = 'map-row' + (item.here ? ' is-here' : '') + (item.next ? ' is-next' : '');
    var mark = item.here ? '此' : item.next ? '下' : '·';
    var go = item.routeKey ? '远行 ›' : '去 ›';
    return '<button class="' + cls + '" type="button" data-place="' + esc(item.id) + '">' +
      '<span class="map-row-mark" aria-hidden="true">' + mark + '</span>' +
      '<span class="map-row-main"><b>' + esc(item.name) + '</b><em>' + esc(item.sub) + '</em></span>' +
      '<span class="map-row-go">' + go + '</span>' +
      '</button>';
  }

  function mapGroups() {
    return MAP.groups.map(function (g) {
      return '<section class="map-group' + (g.extra ? ' extra' : '') + '">' +
        '<h3>' + esc(g.title) + '</h3>' +
        '<div class="map-rows">' + g.items.map(mapRow).join('') + '</div>' +
        '</section>';
    }).join('');
  }

  function mapA() {
    var next = findPlace(MAP.nextId);
    return '<section class="screen map-screen map-a' + (state.mapExpanded ? ' map-expanded' : '') + '" aria-label="舆图 · 方案 A 一页命簿">' +
      '<div class="art-bg map-art" data-art-slot="map">' + imgTag(ART.map, '宗门舆图', 'art-img') + '</div>' +
      '<div class="map-veil" aria-hidden="true"></div>' +
      '<div class="map-a-wrap">' +
        '<header class="map-head">' +
          '<div><p class="kicker">舆图 · 宗门</p><h1>此刻在山门</h1></div>' +
          '<div class="map-head-right">' +
            statusBar({ age: '16', left: '80', realm: '练气' }) +
            '<button class="btn-back" type="button" data-go="title">回标题</button>' +
          '</div>' +
        '</header>' +
        '<div class="map-next">' +
          '<div class="map-next-copy">' +
            '<p class="kicker">下一步 · 只做一件事</p>' +
            '<h2>' + esc(next.name) + '</h2>' +
            '<p>' + esc(next.desc || next.sub) + '</p>' +
          '</div>' +
          '<button class="btn-primary" type="button" data-place="' + esc(next.id) + '">' +
            '<span class="btn-main">前往</span>' +
            '<span class="btn-sub">' + esc(routeTarget(next)) + '</span>' +
          '</button>' +
        '</div>' +
        '<div class="map-groups">' + mapGroups() + '</div>' +
        '<button class="map-expand" type="button" data-toggle-expand>' +
          (state.mapExpanded ? '收起其余去处' : '展开其余 9 处') +
        '</button>' +
        '<footer class="map-foot">点一处地方，看它是什么，再决定去不去。</footer>' +
      '</div>' +
      '</section>';
  }

  function nearCard(item) {
    return '<button class="near-card' + (item.next ? ' is-next' : '') + '" type="button" data-place="' + esc(item.id) + '">' +
      '<span class="near-mark">' + (item.next ? '下一步' : '近') + '</span>' +
      '<b>' + esc(item.name) + '</b>' +
      '<em>' + esc(item.sub) + '</em>' +
      '<span class="near-go">前往 ›</span>' +
      '</button>';
  }

  function mapB() {
    var next = findPlace(MAP.nextId);
    return '<section class="screen map-screen map-b" aria-label="舆图 · 方案 B 山门一景">' +
      '<div class="art-bg map-art" data-art-slot="map">' + imgTag(ART.map, '宗门舆图', 'art-img') + '</div>' +
      '<div class="map-veil" aria-hidden="true"></div>' +
      '<header class="map-b-top">' +
        '<div><p class="kicker">舆图 · 宗门</p><span class="map-b-place">你在这里 · 山门</span></div>' +
        '<div class="map-head-right">' +
          statusBar({ age: '16', left: '80', realm: '练气' }) +
          '<button class="btn-back" type="button" data-go="title">回标题</button>' +
        '</div>' +
      '</header>' +
      '<div class="map-b-hero">' +
        '<p class="kicker">此刻 · 山门</p>' +
        '<h1>山门</h1>' +
        '<p>下一步：去宗门广场，把手按在测灵石上。</p>' +
        '<button class="btn-primary" type="button" data-place="' + esc(next.id) + '">' +
          '<span class="btn-main">去宗门广场 · 测灵根</span>' +
          '<span class="btn-sub">' + esc(routeTarget(next)) + '</span>' +
        '</button>' +
      '</div>' +
      '<div class="map-b-near">' +
        '<div class="near-head">' +
          '<div><p class="kicker">近处四处</p><h2>抬脚就到</h2></div>' +
          '<button class="btn-quiet near-all" type="button" data-open-sheet="all-places">全部去处 · 13</button>' +
        '</div>' +
        '<div class="near-grid">' + NEAR.map(nearCard).join('') + '</div>' +
        '<p class="map-b-foot">点一处地方，看它是什么，再决定去不去。</p>' +
      '</div>' +
      '</section>';
  }

  /* ---------------- 说明页 ---------------- */

  function notesScreen() {
    return '<section class="screen notes-screen" aria-label="两套方向说明">' +
      '<div class="notes-inner">' +
        '<p class="kicker">R25-B-1 · 两套核心屏方向 · 一页说明</p>' +
        '<h1>不是换颜色，是换结构</h1>' +
        '<p class="notes-lead">两套都保留暗黑水墨基调，但把入口、层级、390 排版重新搭了一遍。现有资产只作占位，样式变量与 data-art-slot 留给 C 组统一替换。</p>' +
        '<div class="notes-cols">' +
          '<article class="notes-card">' +
            '<p class="notes-tag">方案 A</p><h2>一页命簿</h2>' +
            '<p><b>思路：</b>把游戏当成一本会记账的旧命簿：一屏只翻一页，主操作只有一个，其余收进「卷册」。舆图从 13 个热点改成「下一步 + 目录」，不再让玩家找点。</p>' +
            '<ul><li>标题：1 个主按钮 + 1 个「卷册」</li><li>事件卡：单列阅读，选项整行，无叠层浮窗</li><li>舆图：下一步置顶，常去 4 处，其余可展开</li></ul>' +
          '</article>' +
          '<article class="notes-card">' +
            '<p class="notes-tag">方案 B</p><h2>山门一景</h2>' +
            '<p><b>思路：</b>把每一屏当成一处实景：全幅画面打底，信息收进底部「案台」；舆图只突出「你在这里」和近处四处，远行收进抽屉。</p>' +
            '<ul><li>标题：全幅山门 + 底部推门条</li><li>事件卡：场景题字 + 底部案台，选项三块牌</li><li>舆图：当前位置主卡 + 近处 4 格 + 全部去处</li></ul>' +
          '</article>' +
        '</div>' +
        '<div class="notes-table" role="table" aria-label="两套方向对照">' +
          '<div class="notes-row notes-head" role="row"><span>问题</span><span>方案 A · 一页命簿</span><span>方案 B · 山门一景</span></div>' +
          '<div class="notes-row" role="row"><b>10 秒看懂下一步</b><span>主按钮 + 一行「下一步」固定在上半屏；舆图顶部直接给唯一推荐去处。</span><span>标题底部一条推门动作；舆图主卡直接写「下一步」。场景感更强，但文字提示要更克制。</span></div>' +
          '<div class="notes-row" role="row"><b>一屏一件事</b><span>一页一卡、一题一选；选项不叠面板，结果原地落章。</span><span>一景一案台；画面负责氛围，案台只放当前这一件事。</span></div>' +
          '<div class="notes-row" role="row"><b>入口收敛</b><span>标题 8 次入口 + 提示条 + 合规 → 主操作 1 + 卷册 1；卷册内分四组。</span><span>同上；标题只留推门与卷册，合规收进卷册。</span></div>' +
          '<div class="notes-row" role="row"><b>层级压平</b><span>主操作 / 卷册 / 一行状态，三层封顶；事件卡四段式，无套娃面板。</span><span>画面 / 案台 / 抽屉三层；少用固定浮层。</span></div>' +
          '<div class="notes-row" role="row"><b>390 不挤</b><span>单列流式、无固定叠层；选项整行 ≥56px，正文 16–17px，舆图默认只露 4 处。</span><span>画面占上 30%，案台在下；近处 2×2，全部去处进底部抽屉，不遮主卡。</span></div>' +
          '<div class="notes-row" role="row"><b>B6 入口切换</b><span>后山 / 云游走 R25Routes 配置：main=shijing/yujian，B6=backhill/yunjian，界面不写死。</span><span>同上，路由配置共用。</span></div>' +
        '</div>' +
        '<div class="notes-rec">' +
          '<h2>推荐：A 作骨架，吸收 B 的演出</h2>' +
          '<p>主推 <b>方案 A「一页命簿」</b>：叙事 RPG 的主循环是读与选，A 的单列阅读、单一主按钮、目录式舆图在 390 最稳、最可扩展，也最容易把命簿/人物/账本等旧面板逐批压平。<b>方案 B「山门一景」</b>的场景优先更适合做标题、换章、因果到期、结局这类「演出时刻」的皮肤；建议落地时以 A 为骨架，在关键节点局部启用 B 的全幅场景层。</p>' +
        '</div>' +
      '</div>' +
      '</section>';
  }

  /* ---------------- 抽屉 / 弹层 ---------------- */

  function sheetHeader(title, kicker) {
    return '<div class="sheet-head"><div><p class="kicker">' + esc(kicker || '卷册') + '</p><h2>' + esc(title) + '</h2></div>' +
      '<button class="sheet-close" type="button" data-close-sheet aria-label="关闭">×</button></div>';
  }

  function menuItem(label, sub, attrs) {
    return '<button class="menu-item" type="button" ' + (attrs || '') + '>' +
      '<span><b>' + esc(label) + '</b>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</span>' +
      '<span class="menu-arrow" aria-hidden="true">›</span>' +
      '</button>';
  }

  function menuSheet() {
    var bh = window.R25Routes ? window.R25Routes.resolve(state.routes, 'backhill') : '';
    var yj = window.R25Routes ? window.R25Routes.resolve(state.routes, 'yunjian') : '';
    return '<div class="sheet-panel" role="dialog" aria-modal="true" aria-label="卷册">' +
      sheetHeader('卷册', '所有入口，收在一处') +
      '<div class="sheet-body">' +
        '<div class="sheet-group"><h3>续</h3>' +
          menuItem('继续命途', '尚无命簿 · 点「新开一世」开始第一世', 'disabled aria-disabled="true"') +
          menuItem('新开一世', '先看 12 秒序章，再落第一笔', 'data-go="event"') +
        '</div>' +
        '<div class="sheet-group"><h3>山中远行</h3>' +
          menuItem('后山秘境', '三界门径', 'data-route-key="backhill"') +
          menuItem('御剑云游', '三区见闻', 'data-route-key="yunjian"') +
        '</div>' +
        '<div class="sheet-group"><h3>命簿与存档</h3>' +
          menuItem('命簿', '这一世记下的账与事', 'data-demo="命簿"') +
          menuItem('存档', '三档存档 · 导出 / 导入', 'data-demo="存档"') +
          menuItem('分享卡', '把这一世截成一页', 'data-demo="分享卡"') +
        '</div>' +
        '<div class="sheet-group"><h3>设置与说明</h3>' +
          menuItem('设置', '字号 · 对比度 · 动效 · 音量', 'data-demo="设置"') +
          menuItem('说明', '玩法与制作名单', 'data-demo="说明"') +
          menuItem('制作名单', '素材与授权', 'data-demo="制作名单"') +
        '</div>' +
        '<div class="sheet-group"><h3>合规</h3>' +
          menuItem('适龄提示 12+ · 健康游戏忠告', '用户协议 · 隐私政策 · 第三方授权', 'data-demo="合规与授权"') +
        '</div>' +
        '<p class="route-note">原型路由 · 当前配置：<b>' + esc(routeProfileLabel()) + '</b><br>' +
          '后山秘境 → <code>' + esc(bh) + '</code><br>御剑云游 → <code>' + esc(yj) + '</code></p>' +
      '</div>' +
      '</div>';
  }

  function allPlacesSheet() {
    return '<div class="sheet-panel" role="dialog" aria-modal="true" aria-label="全部去处">' +
      sheetHeader('全部去处 · 13', '舆图') +
      '<div class="sheet-body">' +
        MAP.groups.map(function (g) {
          return '<div class="sheet-group"><h3>' + esc(g.title) + '</h3>' +
            '<div class="sheet-rows">' + g.items.map(function (it) {
              return '<button class="sheet-row" type="button" data-place="' + esc(it.id) + '">' +
                '<span><b>' + esc(it.name) + '</b><em>' + esc(it.sub) + '</em></span>' +
                '<span class="menu-arrow" aria-hidden="true">›</span></button>';
            }).join('') + '</div></div>';
        }).join('') +
      '</div>' +
      '</div>';
  }

  function placeSheet() {
    var item = findPlace(state.place);
    if (!item) return '';
    var target = routeTarget(item);
    var routeNote = item.routeKey
      ? '<p class="route-note">原型路由 · 当前配置：<b>' + esc(routeProfileLabel()) + '</b><br>' +
        esc(item.name) + ' → <code>' + esc(target) + '</code></p>'
      : '<p class="route-note">前往：<code>' + esc(target) + '</code></p>';
    return '<div class="sheet-panel place-panel" role="dialog" aria-modal="true" aria-label="去处详情">' +
      sheetHeader(item.name, item.here ? '你在这里' : item.next ? '下一步' : '去处') +
      '<div class="sheet-body">' +
        '<p class="place-desc">' + esc(item.desc || item.sub) + '</p>' +
        routeNote +
        '<div class="sheet-actions">' +
          '<button class="btn-primary" type="button" data-place-go="' + esc(item.id) + '">' +
            '<span class="btn-main">前往</span><span class="btn-sub">原型内演示</span>' +
          '</button>' +
          '<button class="btn-quiet" type="button" data-close-sheet>' +
            '<span class="btn-main">先不去</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '</div>';
  }

  function renderSheet() {
    if (!state.sheet) {
      sheetRoot.hidden = true;
      sheetRoot.innerHTML = '';
      return;
    }
    var html = '';
    if (state.sheet === 'menu') html = menuSheet();
    else if (state.sheet === 'all-places') html = allPlacesSheet();
    else if (state.sheet === 'place') html = placeSheet();
    sheetRoot.innerHTML = '<div class="sheet-backdrop" data-close-sheet></div>' + html;
    sheetRoot.hidden = false;
  }

  /* ---------------- 渲染 / 事件 ---------------- */

  function render() {
    root.dataset.dir = state.dir;
    root.dataset.screen = state.screen;
    var html = '';
    if (state.screen === 'title') html = state.dir === 'A' ? titleA() : titleB();
    else if (state.screen === 'event') html = state.dir === 'A' ? eventA() : eventB();
    else if (state.screen === 'map') html = state.dir === 'A' ? mapA() : mapB();
    else html = notesScreen();
    screenRoot.innerHTML = html;
    renderSheet();
    if (state.embed && window.parent && window.parent !== window) {
      try { window.parent.postMessage({ type: 'r25-screen', screen: state.screen }, '*'); } catch (e) { /* ignore */ }
    }
  }

  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }

  function go(screen) {
    state.screen = screen;
    state.choice = null;
    state.place = null;
    state.sheet = null;
    if (screen !== 'map') state.mapExpanded = false;
    render();
    try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
  }

  function openSheet(name) {
    state.sheet = name;
    renderSheet();
  }

  function closeSheet() {
    state.sheet = null;
    state.place = null;
    renderSheet();
  }

  function selectPlace(id) {
    state.place = id;
    state.sheet = 'place';
    renderSheet();
  }

  screenRoot.addEventListener('click', function (ev) {
    var t = ev.target;
    var goBtn = t.closest('[data-go]');
    if (goBtn) { go(goBtn.dataset.go); return; }
    var openBtn = t.closest('[data-open-sheet]');
    if (openBtn) { openSheet(openBtn.dataset.openSheet); return; }
    var optBtn = t.closest('[data-opt]');
    if (optBtn) {
      state.choice = Number(optBtn.dataset.opt);
      render();
      return;
    }
    var placeBtn = t.closest('[data-place]');
    if (placeBtn) { selectPlace(placeBtn.dataset.place); return; }
    var expandBtn = t.closest('[data-toggle-expand]');
    if (expandBtn) {
      state.mapExpanded = !state.mapExpanded;
      render();
      return;
    }
  });

  sheetRoot.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t.closest('[data-close-sheet]')) { closeSheet(); return; }
    var goBtn = t.closest('[data-go]');
    if (goBtn) { go(goBtn.dataset.go); return; }
    var routeBtn = t.closest('[data-route-key]');
    if (routeBtn) {
      var key = routeBtn.dataset.routeKey;
      var target = window.R25Routes ? window.R25Routes.resolve(state.routes, key) : '';
      toast('原型：将前往 ' + target + '（' + routeProfileLabel() + '）');
      return;
    }
    var demoBtn = t.closest('[data-demo]');
    if (demoBtn) {
      toast('原型：打开「' + demoBtn.dataset.demo + '」');
      return;
    }
    var row = t.closest('.sheet-row[data-place]');
    if (row) { selectPlace(row.dataset.place); return; }
    var placeGo = t.closest('[data-place-go]');
    if (placeGo) {
      var item = findPlace(placeGo.dataset.placeGo);
      var target2 = routeTarget(item);
      closeSheet();
      toast('原型：将前往 ' + target2);
      return;
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (state.sheet) { closeSheet(); return; }
      if (state.screen === 'event' || state.screen === 'map') go('title');
    }
  });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (state.screen === 'title') render();
    }, 180);
  });

  render();
})();
