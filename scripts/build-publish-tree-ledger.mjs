#!/usr/bin/env node
/* 生成发布树逐文件授权台账（L-02 发布树对账）
 * 用法：node scripts/build-publish-tree-ledger.mjs --tree /path/to/publish-tree [--out docs/packaging/L-02-publish-tree-ledger.json]
 * 只读发布树；不修改发布树。输出每个文件的状态（CLEAR / BLOCKED / REMOVED 语义见 status_legend）。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const args = process.argv.slice(2);
const getArg = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const TREE = path.resolve(getArg('--tree', ''));
const ROOT = process.cwd();
const OUT = path.resolve(getArg('--out', path.join(ROOT, 'docs/packaging/L-02-publish-tree-ledger.json')));
if (!TREE || !fs.existsSync(TREE)) {
  console.error('缺少 --tree <发布树目录>');
  process.exit(2);
}

const sha256 = (abs) => crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/packaging/L-02-rights-ledger.json'), 'utf8'));
const baselineByPub = new Map();
for (const a of baseline.assets || []) {
  const pub = a.path.replace(/^public\//, '');
  baselineByPub.set(pub, a);
}

const walk = (dir) => {
  const out = [];
  const rec = (d) => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      if (ent.name === '.git') continue;
      const p = path.join(d, ent.name);
      if (ent.isDirectory()) rec(p);
      else if (ent.isFile()) out.push(path.relative(TREE, p).split(path.sep).join('/'));
    }
  };
  rec(dir);
  return out.sort();
};

const files = walk(TREE);

function classify(rel, st, hash) {
  const base = baselineByPub.get(rel);
  if (base) {
    if (hash === base.sha256 && st.size === base.bytes) {
      return {
        category: base.group || 'baseline',
        clearance: 'CLEAR',
        status: 'baseline_exact_match',
        source: base.source,
        license: `${base.license} ${base.license_version || ''}`.trim(),
        evidence: base.evidence,
        disposition: '与基线 public/assets 逐字节一致；随发布树分发',
      };
    }
    if (base.group === 'h03_scene' && /\.jpg$/i.test(rel)) {
      return {
        category: 'h03_scene',
        clearance: 'CLEAR',
        status: 'baseline_reencoded_by_slim_release',
        source: base.source,
        license: `${base.license} ${base.license_version || ''}`.trim(),
        evidence: `${base.evidence}; scripts/slim-release.py（JPG q80/progressive 重编码）`,
        disposition: '同源同许可；发布树经 slim-release.py 重编码（hash 与源图不同），保留源图 sha 记录',
      };
    }
    if (base.group === 'h04c' && /\.(jpg|png)$/i.test(rel)) {
      return {
        category: 'h04c',
        clearance: 'CLEAR',
        status: 'baseline_reencoded_by_slim_release',
        source: base.source,
        license: `${base.license} ${base.license_version || ''}`.trim(),
        evidence: `${base.evidence}; scripts/slim-release.py（JPG q80 / PNG 256 色）`,
        disposition: '同源同许可；发布树经 slim-release.py 重编码（hash 与源图不同），保留源图 sha 记录',
      };
    }
    return {
      category: base.group || 'baseline',
      clearance: 'BLOCKED',
      status: 'baseline_hash_or_size_mismatch',
      source: base.source,
      license: `${base.license} ${base.license_version || ''}`.trim(),
      evidence: base.evidence,
      disposition: '发布树文件与基线台账不符：需核对是否被误替换/损坏',
    };
  }

  // 根目录代码/配置（非素材）
  if (!rel.startsWith('assets/')) {
    return {
      category: 'root_code_or_config',
      clearance: 'CLEAR',
      status: 'project_code_or_config',
      source: '项目源码/构建产物/配置（含随包第三方代码，见 THIRD_PARTY_LICENSES.txt）',
      license: '项目自有 + 第三方 MIT/OFL（见 THIRD_PARTY_LICENSES.txt）',
      evidence: 'package.json; THIRD_PARTY_LICENSES.txt',
      disposition: rel === 'app-version.json' ? 'Android 旧包说明（R-18-04）；与 Web 版本号无关' : '随发布树分发',
    };
  }

  // 音频
  if (/^assets\/voice\/bgm\/(bgm-[1-6]|battle|ending)\.mp3$/.test(rel)) {
    const isSix = /bgm-6\.mp3$/.test(rel);
    return {
      category: 'legacy_bgm',
      clearance: 'BLOCKED',
      status: 'P0_legacy_bgm_unlicensed',
      source: isSix
        ? '来源未知（make-bgm-library.py 无 bgm-6 映射）；与 assets/music/tiyuan-01.mp3 同字节数且音频内容相关系数 0.987（疑同曲重编码）'
        : 'scripts/make-bgm-library.py 记录：本机剪映导出件（Music/11月9日(n).mp3、战斗.mp3、结束语.mp3）→ loudnorm/循环处理 → 发布树遗留',
      license: '未确认（无剪映会员/单曲商用授权凭证；与 L-02 记录的 4 首 Purple Planet 46s 片段不是同一录音）',
      evidence: 'scripts/make-bgm-library.py; docs/art/LICENSE_LEDGER_H07.md §2; docs/art/LICENSE_VERIFY.md §1; docs/handoff/REPORT_F-07.md §4; 本次线上/发布树哈希取证（REPORT_W6-15）',
      disposition: 'P0：发行前必须从发布树/线上移除，或由用户提供可商用授权凭证后重新入库；移除后 src/bgm.js 自动回退合成古琴',
    };
  }
  if (rel === 'assets/music/tiyuan-01.mp3') {
    return {
      category: 'unknown_music',
      clearance: 'BLOCKED',
      status: 'P0_unknown_music_source',
      source: '来源未注明；src/abyss/audio.js 引用；与 bgm-6 同字节数、音频内容相关系数 0.987（不同 sha256）',
      license: '未确认',
      evidence: 'src/abyss/audio.js:103; scripts/slim-manifest.json; 本次音频比对（REPORT_W6-15）',
      disposition: 'P0：清权前不得随发行包；若心渊页不上线则直接移除',
    };
  }
  if (rel === 'assets/voice/intro-a-full.mp3' || rel === 'assets/voice/intro-b-full.mp3') {
    return {
      category: 'tts_narration',
      clearance: 'BLOCKED',
      status: 'P0_or_P1_tts_terms_missing',
      source: '代码期望的整段旁白（src/pano.js）；scripts/make-narration.py 只产出分句 intro-*-1..3（edge-tts zh-CN-YunjianNeural），无生成整段的脚本记录',
      license: '未确认（TTS 服务/音色商用条款、账号、生成日期无凭证）',
      evidence: 'src/pano.js; scripts/make-narration.py; A-21 A-12/A-13; 本次发布树/线上 200 取证',
      disposition: 'P0/P1：补 TTS 商用条款与生成记录，或替换为可商用/真人录制，或移除（移除后回退字幕+系统语音）',
    };
  }
  if (rel === 'assets/voice/intro-amb.mp3') {
    return {
      category: 'ambient_synth',
      clearance: 'CLEAR',
      status: 'project_generated',
      source: '项目内合成：scripts/make-ambient.py（numpy 棕噪声/松涛/远钟，固定 seed 11，64s 循环）',
      license: '项目自有代码生成（可商用，无需署名）',
      evidence: 'scripts/make-ambient.py; src/pano.js',
      disposition: '保留；建议在完整环境复跑脚本留存生成记录（本环境缺 imageio_ffmpeg，未逐字节复现）',
    };
  }

  // 场景/立绘/结局/其他图片
  if (/^assets\/scenes\/[^/]+\.(jpg|jpeg|webp|png)$/.test(rel)) {
    return {
      category: 'legacy_scene_ai',
      clearance: 'BLOCKED',
      status: 'P1_legacy_scene_generation_record_missing',
      source: '旧版场景/舆图（豆包/即梦 AI 生成，P-04/A-21 I-03；无生成记录归档）',
      license: '未确认（AI 生成平台条款/生成记录未归档）',
      evidence: 'docs/packaging/P-04-assets-ai-legal.md §1.1; A-21 I-03',
      disposition: 'P1：补生成记录与平台条款，或替换为 H-03 v3 图/移除旧兜底；当前部分作为 oldImg 兜底被引用',
    };
  }
  if (/^assets\/npc\/[^/]+\.(png|webp|jpg|jpeg)$/.test(rel)) {
    return {
      category: 'legacy_npc_ai',
      clearance: 'BLOCKED',
      status: 'P1_legacy_npc_generation_record_missing',
      source: '旧版 NPC 立绘（豆包 3:4 白底 + 去背，P-04/A-21 I-04；无生成记录）',
      license: '未确认（AI 生成平台条款/生成记录未归档）',
      evidence: 'docs/packaging/P-04-assets-ai-legal.md §1.1; A-21 I-04; src/npc_pool.js',
      disposition: 'P1：补生成记录与平台条款；确认无真人肖像/撞 IP；不得声称已清权',
    };
  }
  if (/^assets\/cg\/[^/]+\.jpg$/.test(rel)) {
    return {
      category: 'legacy_cg_ai',
      clearance: 'BLOCKED',
      status: 'P1_legacy_cg_generation_record_missing',
      source: '事件 CG（豆包/即梦 AI 生成，P-04/A-21 I-01；无生成记录）',
      license: '未确认（AI 生成平台条款/生成记录未归档）',
      evidence: 'docs/packaging/P-04-assets-ai-legal.md §1.1; A-21 I-01; src/scenes.js CG_LIST',
      disposition: 'P1：补生成记录与平台条款；挑出可能撞 IP 的图替换',
    };
  }
  if (rel === 'assets/cg/README.txt') {
    return {
      category: 'project_doc',
      clearance: 'CLEAR',
      status: 'project_owned_doc',
      source: '项目自有说明文件',
      license: '项目自有',
      evidence: 'assets/cg/README.txt',
      disposition: '保留',
    };
  }
  if (/^assets\/pano\/[^/]+\.jpg$/.test(rel)) {
    return {
      category: 'legacy_pano_ai',
      clearance: 'BLOCKED',
      status: 'P1_legacy_pano_watermark_and_records',
      source: '全景图（豆包/即梦 2:1；docs/24-report.md 记录 OpenCV inpaint 去「豆包AI生成」水印）',
      license: '未确认（生成记录缺失；去水印可能违反平台条款）',
      evidence: 'docs/packaging/P-04-assets-ai-legal.md §1.1; A-21 I-02; docs/24-report.md',
      disposition: 'P1/P0：先确认平台条款是否允许去水印；保留原始带水印母版；不合规则重生成或换无水印授权版',
    };
  }
  if (/^assets\/beasts\/[^/]+\.(jpg|png)$/.test(rel)) {
    return {
      category: 'legacy_beasts_ai',
      clearance: 'BLOCKED',
      status: 'P1_legacy_beasts_generation_record_missing',
      source: '妖兽/画谱卡（豆包 + 去背，P-04/A-21 I-05；无生成记录）',
      license: '未确认',
      evidence: 'docs/packaging/P-04-assets-ai-legal.md §1.1; A-21 I-05; src/realm_content.js',
      disposition: 'P1：补生成记录与平台条款',
    };
  }
  if (/^assets\/hero\/[^/]+\.(png|jpg)$/.test(rel)) {
    return {
      category: 'legacy_hero',
      clearance: 'BLOCKED',
      status: 'P1_hero_source_undocumented',
      source: '主角旧头像/动作图（hero_face/hero_idle/hero_run 等）；仓库未记录生成工具/账号/日期',
      license: '未确认',
      evidence: 'src/scenes.js; src/realm_map.js; src/realm_battle.js; docs/handoff/REPORT_H-04W.md',
      disposition: 'P1：补生成记录/来源，或替换为自有/已清权主角图',
    };
  }
  if (/^assets\/video\/.+\.(mp4|jpg|jpeg|png)$/.test(rel)) {
    return {
      category: 'legacy_video_ai',
      clearance: 'BLOCKED',
      status: 'P1_legacy_video_watermark_and_records',
      source: '开场视频/海报（豆包视频生成；docs/12-intro-video.md 记录裁切/逐帧遮水印；无账号/原始母版）',
      license: '未确认（平台条款与去水印合规性未确认）',
      evidence: 'docs/packaging/P-04-assets-ai-legal.md §1.5; A-21 I-10; docs/12-intro-video.md; scripts/clean-video.py',
      disposition: 'P1/P0：确认平台条款；保留原始带水印母版；不合规则重生成/购买授权/移除',
    };
  }

  // 剑狱
  if (rel.startsWith('assets/dungeon/xianxia/')) {
    return {
      category: 'dungeon_xianxia_cc0',
      clearance: 'CLEAR',
      status: 'cc0_declared_with_license_file',
      source: 'Xianxia Pixel Pack 2.1（manifest.json 声明 source；具体下载 URL 未记录）',
      license: 'CC0-1.0（manifest.json + 同目录 LICENSE.txt 全文）',
      evidence: 'assets/dungeon/xianxia/manifest.json; assets/dungeon/xianxia/LICENSE.txt',
      disposition: '保留；P2：补原始来源 URL/下载日期归档',
    };
  }
  if (rel.startsWith('assets/dungeon/hero3_graded/')) {
    return {
      category: 'dungeon_hero3_graded',
      clearance: 'CLEAR',
      status: 'derived_from_cc0_xianxia',
      source: '由 assets/dungeon/xianxia/hero3 经 scripts/grade-hero-sheets.py 调色/描边派生',
      license: 'CC0-1.0 派生（原素材 CC0；脚本项目自有）',
      evidence: 'scripts/grade-hero-sheets.py; assets/dungeon/xianxia/LICENSE.txt',
      disposition: '保留',
    };
  }
  if (rel.startsWith('assets/dungeon/hero3_meowa/')) {
    return {
      category: 'dungeon_meowa',
      clearance: 'BLOCKED',
      status: 'P1_meowa_account_plan_unknown',
      source: 'Meowa 生成（_batch/*/final_outputs.json 记 job_id/edited.png；无账号/套餐/生成日期）',
      license: '未确认（Meowa 付费档可商用、免费档仅非商业；账号档位未知）',
      evidence: 'scripts/build-meowa-manifest.py; assets/dungeon/hero3_meowa/_batch/*/final_outputs.json; A-21 I-13/R12',
      disposition: 'P1：补账号+套餐/点数记录；若免费档须重生成或替换',
    };
  }
  if (rel.startsWith('assets/dungeon/bgart/') || rel.startsWith('assets/dungeon/cg/')) {
    return {
      category: 'dungeon_meowa_cg_bg',
      clearance: 'BLOCKED',
      status: 'P1_meowa_cg_bg_account_plan_unknown',
      source: 'Meowa 生成素材（scripts/build-meowa-manifest.py 从 assets/meowa/stages 与 C:/mw/cg 汇总；无账号/套餐/日期）',
      license: '未确认（Meowa 付费档可商用、免费档仅非商业）',
      evidence: 'scripts/build-meowa-manifest.py; scripts/embed-meowa-art.py; A-21 I-13/R12',
      disposition: 'P1：补账号+套餐记录；若免费档须重生成或替换',
    };
  }
  if (rel.startsWith('assets/dungeon/hero_sheets/')) {
    return {
      category: 'dungeon_hero_sheets',
      clearance: 'BLOCKED',
      status: 'P1_hero_sheets_origin_undocumented',
      source: '主角动作序列图集（96×96 帧）；仅 _meta.json，无来源/生成脚本/许可记录',
      license: '未确认',
      evidence: 'assets/dungeon/hero_sheets/_meta.json',
      disposition: 'P1：补来源与许可记录；若由 Meowa/第三方生成则按对应条款处理',
    };
  }
  if (rel === 'assets/dungeon/hero.png' || rel === 'assets/dungeon/enemy_swordsman.png') {
    return {
      category: 'dungeon_top_unknown',
      clearance: 'BLOCKED',
      status: 'P1_dungeon_top_asset_origin_undocumented',
      source: '剑狱顶层角色图（512×512 RGBA）；仓库无来源/生成记录',
      license: '未确认',
      evidence: '发布树文件；A-21 I-13（剑狱 AI 素材）',
      disposition: 'P1：补来源/许可记录或替换',
    };
  }

  // 发布树根 assets/ 下的旧 hash 构建产物
  if (/^assets\/(index-[A-Za-z0-9_-]+\.(js|css))$/.test(rel)) {
    return {
      category: 'code_bundle',
      clearance: 'CLEAR',
      status: 'project_code_bundle',
      source: '项目构建产物（可能含 three.js 等 MIT 代码，见 THIRD_PARTY_LICENSES.txt）',
      license: '项目自有 + 第三方 MIT/OFL',
      evidence: 'THIRD_PARTY_LICENSES.txt; package.json',
      disposition: /index-CKLlvKrh\.js|index-C8bpnKBU\.css/.test(rel) ? '当前线上入口 bundle' : '历史 hash 产物（建议下次发布清理）',
    };
  }
  if (rel === 'assets/gate-lite-CvrmtZB1.webp') {
    return {
      category: 'h03_scene',
      clearance: 'CLEAR',
      status: 'baseline_derivative_duplicate',
      source: '与 public/assets/scenes/gate-lite.webp 逐字节一致（H-03 gate-v3 派生）',
      license: 'CreativeML OpenRAIL-M / OpenRAIL++-M（同 H-03）',
      evidence: 'public/assets/scenes/gate-lite.webp sha256 0be091375e4a…; docs/handoff/REPORT_K-19T.md',
      disposition: '旧 hash 产物（当前 index 引用 gate-lite-CvrmtZB1.webp? 以线上 index 为准）；保留或下次发布清理',
    };
  }
  if (rel === 'assets/gate-lite-DLIx-RSd.webp' || rel === 'assets/gate-v2-CywcbLcl.jpg') {
    return {
      category: 'legacy_gate_ai',
      clearance: 'BLOCKED',
      status: 'P1_legacy_gate_ai_unverified',
      source: '旧版标题背景/动态背景（豆包系 AI 生成 + 后处理；无生成记录）',
      license: '未确认',
      evidence: 'docs/packaging/P-04-assets-ai-legal.md §1.1; A-21 I-06',
      disposition: 'P1：历史 hash 产物，建议清理；如仍在用须补生成记录/条款',
    };
  }

  return {
    category: 'unknown',
    clearance: 'BLOCKED',
    status: 'P1_unknown_asset',
    source: '未分类/来源未记录',
    license: '未确认',
    evidence: '无',
    disposition: '禁止随发行包；补来源/许可或移除',
  };
}

const entries = [];
const counts = { total: 0, CLEAR: 0, BLOCKED: 0, REMOVED: 0, assets: 0, root: 0 };
const catCounts = {};
const p0 = [];
for (const rel of files) {
  const abs = path.join(TREE, rel);
  const st = fs.statSync(abs);
  const hash = sha256(abs);
  const c = classify(rel, st, hash);
  const entry = { path: rel, bytes: st.size, sha256: hash, ...c };
  entries.push(entry);
  counts.total += 1;
  counts[c.clearance] = (counts[c.clearance] || 0) + 1;
  if (rel.startsWith('assets/')) counts.assets += 1; else counts.root += 1;
  catCounts[c.category] = catCounts[c.category] || { count: 0, bytes: 0, clearance: c.clearance };
  catCounts[c.category].count += 1;
  catCounts[c.category].bytes += st.size;
  if (/P0_/.test(c.status)) p0.push({ path: rel, bytes: st.size, sha256: hash, status: c.status, disposition: c.disposition });
}

// 基线 130 在发布树中的去向
const publishSet = new Set(files);
const baselineNotInTree = [];
for (const a of baseline.assets || []) {
  const pub = a.path.replace(/^public\//, '');
  if (!publishSet.has(pub)) {
    let reason;
    if (a.group === 'h03_scene' && /\.png$/i.test(pub)) reason = 'H-03 源 PNG：publish.sh 明确排除源图，仅发布 JPG/WebP';
    else if (a.group === 'texture') reason = 'CC0 贴图：未被运行时代码引用，publish.sh 未同步（仓库内保留）';
    else if (a.group === 'h04x') reason = 'H-04X 结局 CG：publish.sh 目录白名单漏了 endings（已在本卡修复脚本，待 lead 重建发布）';
    else reason = '未同步到发布树（需核对 publish.sh）';
    baselineNotInTree.push({ path: a.path, publish_path: pub, group: a.group, bytes: a.bytes, reason });
  }
}

// 音频清单
const audio = entries.filter((e) => /\.(mp3|wav|ogg|m4a)$/i.test(e.path)).map((e) => ({
  path: e.path, bytes: e.bytes, sha256: e.sha256, category: e.category, clearance: e.clearance, status: e.status, source: e.source, license: e.license, disposition: e.disposition,
}));

const out = {
  task: 'W6-15 / L-02 publish-tree audit',
  generated_at: new Date().toISOString(),
  release_tree: {
    repo: 'Hangee-AI/xiuxian-little-game-',
    commit: 'efbdd46a7f1e293e99862fe0fa92d02efb710552',
    source: 'origin/main @ efbdd46 (publish tree cloned to /tmp/publish-tree for audit)',
  },
  scope: 'all files in release tree (751 = 733 under assets/** + 18 root code/config files)',
  status_legend: {
    CLEAR: '来源/许可已核对且有证据；可按当前用途随包',
    BLOCKED: '来源/许可/凭证未闭环；1.0 前必须移除/替换/补证，不得对外称已授权',
    REMOVED: '已从包内移除，仅留台账记录',
  },
  counts,
  category_counts: catCounts,
  p0_files: p0,
  baseline_not_in_publish_tree: baselineNotInTree,
  audio_inventory: audio,
  missing_required_files: [
    {
      path: 'THIRD_PARTY_LICENSES.txt',
      status: 'BLOCKED',
      reason: '发布树 efbdd46 根目录无该文件（线上 /THIRD_PARTY_LICENSES.txt 返回 SPA HTML 而非文本）',
      disposition: '仓库已生成 THIRD_PARTY_LICENSES.txt 并接入 scripts/publish.sh；需 lead 重建发布后核对',
    },
    {
      path: 'assets/endings/*',
      status: 'BLOCKED',
      reason: 'H-04X 8 张结局 CG 未同步到发布树（publish.sh 白名单漏 endings）；线上请求返回 SPA HTML',
      disposition: 'scripts/publish.sh 已补 endings；需 lead 重建发布后核对',
    },
  ],
  files: entries,
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({
  out: path.relative(ROOT, OUT),
  counts,
  p0_count: p0.length,
  baseline_not_in_tree: baselineNotInTree.length,
  audio_count: audio.length,
  categories: Object.fromEntries(Object.entries(catCounts).map(([k, v]) => [k, v.count])),
}, null, 2));
