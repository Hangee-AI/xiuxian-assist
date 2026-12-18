#!/usr/bin/env node
/**
 * W6-11 · 发布快照与发布树回滚工具（只操作发布仓库；不改源码 main/assist）
 * ---------------------------------------------------------------------------
 * 发布链：源码仓库 → scripts/publish.sh → 发布仓库 main（Cloudflare Pages 监听的发布树）
 *        → https://xiuxian1-a10.pages.dev/
 *
 * 用法：
 *   # 1) 记录发布前/后快照（只读：源码 hash + 发布树 hash + 线上 hash）
 *   node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/0.4.0.json
 *
 *   # 2) 只读探测线上现状（可与快照比对）
 *   node scripts/rollback-publish.mjs probe [--json] [--snapshot <file>]
 *
 *   # 3) 回滚发布树到指定快照（默认先 dry-run；不加 --dry-run 才会 push）
 *   node scripts/rollback-publish.mjs rollback --to <发布树 commit> [--dry-run]
 *   node scripts/rollback-publish.mjs rollback --snapshot <快照文件> --dry-run
 *      （--snapshot 模式默认目标 = 快照里的 release_tree.previous，并校验远端仍是快照记录的 head）
 *
 * 安全约束：
 *   - 回滚用「在远端 main 顶端新建一个树等于目标快照的提交」再快进 push，**绝不 force push**，
 *     保留发布仓库完整历史（符合 P-09 §7 禁止 force push main）。
 *   - --dry-run 只在临时目录里读取/构造候选提交，不向任何远端 push；结束前会再次 ls-remote 确认远端未变。
 *   - token 只通过外部 GIT_ASKPASS / 已配置 SSH 提供，本脚本不读取、不打印、不落盘任何 token。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');

export const DEFAULT_ONLINE_URL = 'https://xiuxian1-a10.pages.dev/';
export const DEFAULT_RELEASE_URL = 'https://github.com/Hangee-AI/xiuxian-little-game-.git';
export const RELEASE_BRANCH = 'main';

const CRITICAL_JS = [
  ['scenes_js', 'scenes.js'],
  ['shijing_js', 'shijing.js'],
  ['yujian_js', 'yujian.js'],
];
const PAGES = [
  'scenes.html',
  'shijing.html',
  'yujian.html',
  'petal2d.html',
  'dungeon.html',
  'panorama.html',
];

const short = (s) => (s ? String(s).slice(0, 8) : '(none)');
const sha1 = (buf) => crypto.createHash('sha1').update(buf).digest('hex');
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

export function sanitizeUrl(u) {
  if (!u) return '';
  return String(u)
    .replace(/(https?:\/\/)[^/@\s]+@/g, '$1***@')
    .replace(/(ssh:\/\/)[^/@\s]+@/g, '$1***@');
}

function runGit(args, cwd, opts = {}) {
  const r = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    timeout: opts.timeout ?? 180000,
    env: { ...process.env, ...(opts.env || {}) },
    maxBuffer: 64 * 1024 * 1024,
  });
  if (r.error) throw new Error(`git ${args[0]} 执行失败：${r.error.message}`);
  const stdout = (r.stdout || '').trim();
  const stderr = (r.stderr || '').trim();
  if (r.status !== 0 && !opts.allowFail) {
    throw new Error(
      `git ${args.map((a) => (a.includes('@') ? sanitizeUrl(a) : a)).slice(0, 4).join(' ')} 退出码 ${r.status}：` +
        `${sanitizeUrl(stderr || stdout).split('\n').slice(-3).join(' | ')}`,
    );
  }
  return { status: r.status, stdout, stderr };
}

function readJson(p, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return fallback;
  }
}

function shanghaiNow(d = new Date()) {
  const f = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `${f.format(d).replace(' ', 'T')}+08:00`;
}

function localPkgVersion() {
  const pkg = readJson(path.join(ROOT, 'package.json'), {});
  return pkg.version || null;
}

function curlAvailable() {
  const r = spawnSync('curl', ['--version'], { encoding: 'utf8', timeout: 5000 });
  return r.status === 0;
}

function fetchViaCurl(url, timeoutMs = 20000) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lingxu-http-'));
  const hdrFile = path.join(dir, 'headers.txt');
  const bodyFile = path.join(dir, 'body.bin');
  try {
    const r = spawnSync(
      'curl',
      [
        '-sS',
        '-L',
        '--max-time',
        String(Math.max(1, Math.ceil(timeoutMs / 1000))),
        '-A',
        'lingxu-release-tool/1.0',
        '-D',
        hdrFile,
        '-o',
        bodyFile,
        '-w',
        '%{http_code}\t%{url_effective}',
        url,
      ],
      { encoding: 'utf8', timeout: timeoutMs + 5000, maxBuffer: 1024 * 1024 },
    );
    if (r.status !== 0) {
      throw new Error((r.stderr || r.error?.message || `curl exit ${r.status}`).trim().slice(0, 200));
    }
    const meta = (r.stdout || '').trim().split('\t');
    const status = Number(meta[0] || 0);
    const finalUrl = meta[1] || url;
    const rawHeaders = fs.existsSync(hdrFile) ? fs.readFileSync(hdrFile, 'utf8') : '';
    const headers = {};
    // 跟随重定向会留下多段 header，以最后一段（最终响应）为准
    const blocks = rawHeaders.split(/\r?\n\r?\n/).filter((b) => /^HTTP\//m.test(b));
    const last = blocks[blocks.length - 1] || rawHeaders;
    for (const line of last.split(/\r?\n/)) {
      const i = line.indexOf(':');
      if (i > 0) headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
    }
    const buf = fs.existsSync(bodyFile) ? fs.readFileSync(bodyFile) : Buffer.alloc(0);
    return { status, ok: status >= 200 && status < 300, finalUrl, headers, buf };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

async function fetchViaNode(url, timeoutMs = 20000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'user-agent': 'lingxu-release-tool/1.0' },
    });
    const buf = Buffer.from(await res.arrayBuffer());
    return {
      status: res.status,
      ok: res.ok,
      finalUrl: res.url,
      headers: Object.fromEntries(res.headers.entries()),
      buf,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBuffer(url, timeoutMs = 20000) {
  const hasProxy = !!(process.env.https_proxy || process.env.HTTPS_PROXY || process.env.http_proxy || process.env.HTTP_PROXY);
  // Node 内置 fetch 不读取 HTTP(S)_PROXY；有代理环境时优先走 curl（curl 原生尊重代理变量）
  if (hasProxy && curlAvailable()) return fetchViaCurl(url, timeoutMs);
  try {
    return await fetchViaNode(url, timeoutMs);
  } catch (e) {
    if (curlAvailable()) return fetchViaCurl(url, timeoutMs);
    throw e;
  }
}

/** 只读探测线上：首页、hash 资源、关键 JS sha1、子页 HTML、app-version.json */
export async function probeOnline(baseUrl = DEFAULT_ONLINE_URL, opts = {}) {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const startedAt = new Date().toISOString();
  const out = {
    url: base,
    probed_at: startedAt,
    expected_version: opts.version || localPkgVersion(),
    http_status: 0,
    server: null,
    final_url: null,
    index_html_bytes: 0,
    index_js: null,
    index_css: null,
    index_js_status: 0,
    index_css_status: 0,
    index_js_sha1: null,
    index_css_sha1: null,
    index_js_sha256: null,
    index_css_sha256: null,
    version_match: null,
    pages: {},
    assets: {},
    app_version_json: null,
    error: null,
  };

  try {
    const home = await fetchBuffer(base, opts.timeoutMs);
    out.http_status = home.status;
    out.server = home.headers.server || null;
    out.final_url = home.finalUrl;
    out.index_html_bytes = home.buf.length;
    const html = home.buf.toString('utf8');
    const jsMatch = html.match(/assets\/(index-[A-Za-z0-9_-]+\.js)/);
    const cssMatch = html.match(/assets\/(index-[A-Za-z0-9_-]+\.css)/);
    out.index_js = jsMatch ? jsMatch[1] : null;
    out.index_css = cssMatch ? cssMatch[1] : null;

    if (out.index_js) {
      const r = await fetchBuffer(`${base}assets/${out.index_js}`, opts.timeoutMs);
      out.index_js_status = r.status;
      out.index_js_sha1 = sha1(r.buf);
      out.index_js_sha256 = sha256(r.buf);
      if (out.expected_version) {
        out.version_match = r.buf.toString('utf8').includes(out.expected_version);
      }
    }
    if (out.index_css) {
      const r = await fetchBuffer(`${base}assets/${out.index_css}`, opts.timeoutMs);
      out.index_css_status = r.status;
      out.index_css_sha1 = sha1(r.buf);
      out.index_css_sha256 = sha256(r.buf);
    }

    for (const [key, file] of CRITICAL_JS) {
      const r = await fetchBuffer(`${base}${file}`, opts.timeoutMs);
      const text = r.buf.toString('utf8', 0, Math.min(r.buf.length, 200));
      out[key] = {
        status: r.status,
        bytes: r.buf.length,
        sha1: sha1(r.buf),
        sha1_10: sha1(r.buf).slice(0, 10),
        content_type: r.headers['content-type'] || null,
        looks_html: /^\s*<!doctype html/i.test(text) || /^\s*<html/i.test(text),
      };
    }

    for (const page of PAGES) {
      const r = await fetchBuffer(`${base}${page}`, opts.timeoutMs);
      const text = r.buf.toString('utf8', 0, Math.min(r.buf.length, 400));
      out.pages[page] = {
        status: r.status,
        final_url: r.finalUrl,
        bytes: r.buf.length,
        content_type: r.headers['content-type'] || null,
        looks_html: /^\s*<!doctype html/i.test(text) || /^\s*<html/i.test(text),
        same_as_home: r.buf.equals(home.buf),
      };
    }

    try {
      const r = await fetchBuffer(`${base}app-version.json`, opts.timeoutMs);
      let parsed = null;
      try {
        parsed = JSON.parse(r.buf.toString('utf8'));
      } catch {}
      out.app_version_json = {
        status: r.status,
        bytes: r.buf.length,
        version: parsed?.version ?? null,
        note: 'Android 旧包（与 Web 版本号无关，见 R-18-04）',
      };
    } catch (e) {
      out.app_version_json = { status: 0, error: String(e.message || e) };
    }
  } catch (e) {
    out.error = String(e.message || e);
  }
  return out;
}

/** 将线上探测结果与快照里的 online 字段逐项比对 */
export function compareOnlineToSnapshot(online, snapshot) {
  const exp = snapshot?.online || {};
  const rows = [];
  const add = (name, actual, expected) => {
    if (expected === undefined || expected === null) return;
    rows.push({ name, actual: actual ?? null, expected, ok: actual === expected });
  };
  add('index_js', online.index_js, exp.index_js);
  add('index_css', online.index_css, exp.index_css);
  add('index_js_sha1', online.index_js_sha1, exp.index_js_sha1);
  add('index_css_sha1', online.index_css_sha1, exp.index_css_sha1);
  add('scenes_js.sha1', online.scenes_js?.sha1, exp.scenes_js?.sha1);
  add('shijing_js.sha1', online.shijing_js?.sha1, exp.shijing_js?.sha1);
  add('yujian_js.sha1', online.yujian_js?.sha1, exp.yujian_js?.sha1);
  for (const page of PAGES) {
    add(`pages.${page}.status`, online.pages?.[page]?.status, exp.pages?.[page]?.status);
    add(`pages.${page}.bytes`, online.pages?.[page]?.bytes, exp.pages?.[page]?.bytes);
  }
  return rows;
}

function releaseMetaFromDir(dir) {
  const remote = runGit(['remote', 'get-url', 'origin'], dir, { allowFail: true }).stdout || null;
  const head = runGit(['rev-parse', 'HEAD'], dir).stdout;
  const log = runGit(
    ['log', '-8', '--format=%H%x09%cI%x09%s'],
    dir,
  ).stdout;
  const recent = log
    ? log.split('\n').map((ln) => {
        const [commit, date, subject] = ln.split('\t');
        return { commit, date, subject };
      })
    : [];
  return {
    remote: sanitizeUrl(remote || ''),
    branch: RELEASE_BRANCH,
    head,
    previous: recent[1]?.commit || null,
    recent,
  };
}

function fetchReleaseMeta(releaseUrl, releaseDir, cloneTimeout = 180000) {
  if (releaseDir) {
    return releaseMetaFromDir(path.resolve(releaseDir));
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lingxu-release-meta-'));
  try {
    runGit(
      ['clone', '-q', '--filter=blob:none', '--no-checkout', '--depth', '8', releaseUrl, tmp],
      ROOT,
      { timeout: cloneTimeout },
    );
    const meta = releaseMetaFromDir(tmp);
    // 以远端 refs/heads/main 为准，防止浅克隆默认分支偏差
    const ls = runGit(['ls-remote', '--heads', releaseUrl, `refs/heads/${RELEASE_BRANCH}`], ROOT, {
      allowFail: true,
      timeout: 60000,
    }).stdout;
    const remoteHead = ls.split(/\s+/)[0] || null;
    if (remoteHead) {
      meta.head = remoteHead;
      if (meta.recent[0] && meta.recent[0].commit !== remoteHead) {
        // 本地浅克隆不是最新时，拉取远端 main 的最近 8 条提交
        runGit(['fetch', '-q', '--filter=blob:none', '--depth', '8', 'origin', RELEASE_BRANCH], tmp, {
          timeout: cloneTimeout,
        });
        const log = runGit(['log', '-8', '--format=%H%x09%cI%x09%s', 'FETCH_HEAD'], tmp).stdout;
        meta.recent = log
          .split('\n')
          .filter(Boolean)
          .map((ln) => {
            const [commit, date, subject] = ln.split('\t');
            return { commit, date, subject };
          });
        meta.previous = meta.recent[1]?.commit || null;
      }
    }
    meta.remote = sanitizeUrl(releaseUrl);
    return meta;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function parseArgs(argv) {
  const opts = { _: [] };
  const valueFlags = new Set([
    '--to',
    '--snapshot',
    '--out',
    '--url',
    '--release-url',
    '--release-dir',
    '--source-ref',
    '--source-commit',
    '--expect-head',
    '--version',
    '--target-url',
  ]);
  const boolFlags = new Set([
    '--dry-run',
    '--allow-head-move',
    '--json',
    '--keep',
    '--help',
    '-h',
    '--wait-online',
  ]);
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith('--') && a.includes('=')) {
      const idx = a.indexOf('=');
      const k = a.slice(0, idx);
      const v = a.slice(idx + 1);
      if (valueFlags.has(k)) opts[k.slice(2)] = v;
      else if (boolFlags.has(k)) opts[k.slice(2)] = v !== 'false';
      else throw new Error(`未知参数：${k}`);
    } else if (valueFlags.has(a)) {
      const next = argv[i + 1];
      if (next === undefined) throw new Error(`参数 ${a} 缺少值`);
      opts[a.slice(2)] = next;
      i += 1;
    } else if (boolFlags.has(a)) {
      opts[a === '-h' ? 'help' : a.slice(2)] = true;
    } else if (a.startsWith('-')) {
      throw new Error(`未知参数：${a}`);
    } else {
      opts._.push(a);
    }
  }
  return opts;
}

function printHelp() {
  console.log(`灵墟 W6-11 发布快照 / 回滚工具

命令：
  snapshot  [--out <json>] [--url <线上URL>] [--release-url <发布仓库>] [--release-dir <本地clone>]
            [--source-ref <ref>] [--source-commit <sha>]
      只读记录：源 main/assist hash、发布树 head/previous、线上 hash 与关键页状态。

  probe     [--url <线上URL>] [--json] [--snapshot <快照json>]
      只读探测线上现状；带 --snapshot 时逐项比对（不一致退出 1）。

  rollback  [--to <发布树commit>] [--snapshot <快照json>] [--dry-run]
            [--release-url <发布仓库>] [--release-dir <本地clone>] [--allow-head-move]
      在发布仓库 main 顶端新建一个「树 = 目标快照」的提交并快进 push（不 force）。
      --dry-run 不 push，只打印计划并再次确认远端未变。
      带 --snapshot 且未给 --to 时，目标自动取 snapshot.release_tree.previous，
      并校验远端 main 仍等于 snapshot.release_tree.head（不一致则拒绝，需 --allow-head-move）。

环境变量：GIT_ASKPASS / GIT_SSH_COMMAND / 已有 SSH 配置；脚本不读取、不打印 token。
`);
}

function snapshotPathDefault(version) {
  const now = new Date();
  const stamp = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(
    now.getUTCDate(),
  ).padStart(2, '0')}`;
  return path.join(ROOT, 'docs', 'packaging', 'release-snapshots', `${stamp}-${version || 'snapshot'}.json`);
}

async function cmdSnapshot(opts) {
  const url = opts.url || DEFAULT_ONLINE_URL;
  const releaseUrl = opts['release-url'] || DEFAULT_RELEASE_URL;
  const pkgVersion = opts.version || localPkgVersion();

  const originMain = runGit(['rev-parse', 'origin/main'], ROOT, { allowFail: true }).stdout || null;
  const head = runGit(['rev-parse', 'HEAD'], ROOT, { allowFail: true }).stdout || null;
  const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD'], ROOT, { allowFail: true }).stdout || null;
  const sourceRef = opts['source-ref'] || 'origin/main';
  let sourceMain = runGit(['rev-parse', sourceRef], ROOT, { allowFail: true }).stdout || originMain || head;
  if (opts['source-commit']) {
    sourceMain = runGit(['rev-parse', opts['source-commit']], ROOT, { allowFail: true }).stdout || opts['source-commit'];
  }

  console.error('[1/3] 读取发布树元数据（只读）…');
  const release = fetchReleaseMeta(releaseUrl, opts['release-dir']);
  console.error('[2/3] 探测线上（只读）…');
  const online = await probeOnline(url, { version: pkgVersion });
  if (online.http_status !== 200) {
    throw new Error(`线上首页返回 ${online.http_status}${online.error ? `（${online.error}）` : ''}，拒绝写入不完整快照`);
  }

  const now = new Date();
  const snapshot = {
    schema: 'lingxu.release-snapshot.v1',
    recorded_at: now.toISOString(),
    recorded_at_cst: shanghaiNow(now),
    version: pkgVersion,
    source: {
      repo: 'Hangee-AI/xiuxian-assist',
      branches: 'main / assist',
      source_ref: opts['source-commit'] ? `commit:${opts['source-commit']}` : sourceRef,
      source_main: sourceMain,
      origin_main_head: originMain,
      working_branch: branch,
      working_head: head,
      note:
        opts['source-commit'] && originMain && sourceMain !== originMain
          ? `线上产物对应源码 ${short(sourceMain)}；origin/main 当前为 ${short(
              originMain,
            )}（仅追加文档/派单时属正常，需在报告说明）`
          : '记录时 origin/main 与快照源一致',
    },
    release_tree: {
      ...release,
      rollback_command: release.previous
        ? `node scripts/rollback-publish.mjs rollback --to ${release.previous} --dry-run`
        : null,
    },
    online,
    recommendation: {
      verify_now: `node scripts/rollback-publish.mjs probe --snapshot <本文件>`,
      rollback_previous_dry_run: release.previous
        ? `node scripts/rollback-publish.mjs rollback --snapshot <本文件> --dry-run`
        : null,
      rollback_previous_push: release.previous
        ? `node scripts/rollback-publish.mjs rollback --snapshot <本文件>`
        : null,
    },
  };

  const outPath = opts.out ? path.resolve(opts.out) : snapshotPathDefault(pkgVersion);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  console.error('[3/3] 已写入快照');
  console.log(`snapshot: ${path.relative(ROOT, outPath)}`);
  console.log(`  version        : ${snapshot.version}`);
  console.log(`  source_main    : ${snapshot.source.source_main} (origin/main ${snapshot.source.origin_main_head})`);
  console.log(`  release_tree   : ${snapshot.release_tree.head} (previous ${snapshot.release_tree.previous})`);
  console.log(
    `  online         : ${online.index_js} / ${online.index_css} · /scenes.js ${online.scenes_js?.sha1_10} · /shijing.js ${online.shijing_js?.sha1_10} · /yujian.js ${online.yujian_js?.sha1_10}`,
  );
  return 0;
}

async function cmdProbe(opts) {
  const url = opts.url || DEFAULT_ONLINE_URL;
  const online = await probeOnline(url, { version: opts.version || localPkgVersion() });
  let mismatches = [];
  if (opts.snapshot) {
    const snap = readJson(path.resolve(opts.snapshot));
    if (!snap) throw new Error(`快照文件无法解析：${opts.snapshot}`);
    mismatches = compareOnlineToSnapshot(online, snap).filter((r) => !r.ok);
  }
  if (opts.json) {
    console.log(JSON.stringify({ online, mismatches }, null, 2));
  } else {
    console.log(`URL             : ${online.url}`);
    console.log(`HTTP            : ${online.http_status} · server=${online.server || '-'}`);
    console.log(`index           : ${online.index_js || '-'} (${online.index_js_status}) / ${online.index_css || '-'} (${online.index_css_status})`);
    console.log(`version_match   : ${online.version_match} (期望 ${online.expected_version})`);
    for (const [key, file] of CRITICAL_JS) {
      const v = online[key];
      console.log(`${file.padEnd(15)} : ${v?.status} · ${v?.bytes ?? 0} B · sha1[10]=${v?.sha1_10 || '-'} · html=${v?.looks_html}`);
    }
    for (const page of PAGES) {
      const v = online.pages?.[page];
      console.log(`${page.padEnd(15)} : ${v?.status} · ${v?.bytes ?? 0} B · html=${v?.looks_html}`);
    }
    if (opts.snapshot) {
      console.log(mismatches.length ? `快照比对：${mismatches.length} 项不一致` : '快照比对：全部一致');
      for (const m of mismatches) {
        console.log(`  FAIL ${m.name}: 实际=${m.actual} 期望=${m.expected}`);
      }
    }
  }
  const bad = online.http_status !== 200 || mismatches.length > 0;
  return bad ? 1 : 0;
}

async function cmdRollback(opts) {
  let snap = null;
  if (opts.snapshot) {
    snap = readJson(path.resolve(opts.snapshot));
    if (!snap) throw new Error(`快照文件无法解析：${opts.snapshot}`);
  }
  let targetRef = opts.to || snap?.release_tree?.previous || null;
  if (!targetRef) {
    throw new Error('缺少目标：请用 --to <发布树commit>，或用 --snapshot <快照json>（自动取 previous）');
  }
  if (targetRef === 'previous' && snap?.release_tree?.previous) targetRef = snap.release_tree.previous;

  const releaseUrl = opts['release-url'] || snap?.release_tree?.remote || DEFAULT_RELEASE_URL;
  const expectedHead = opts['expect-head'] || snap?.release_tree?.head || null;
  const dryRun = !!opts['dry-run'];
  const allowHeadMove = !!opts['allow-head-move'];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lingxu-rollback-'));
  const log = (s) => console.log(s);

  try {
    log(`rollback 计划（${dryRun ? 'DRY-RUN · 不 push' : 'REAL · 将 push 发布仓库 main'}）`);
    log(`  发布仓库 : ${sanitizeUrl(releaseUrl)}`);
    const before = runGit(['ls-remote', '--heads', releaseUrl, `refs/heads/${RELEASE_BRANCH}`], ROOT, {
      timeout: 60000,
    }).stdout;
    const currentHead = before.split(/\s+/)[0];
    if (!currentHead) throw new Error('无法读取发布仓库 main HEAD');
    log(`  远端 main: ${currentHead}`);
    if (expectedHead && currentHead !== expectedHead && !allowHeadMove) {
      throw new Error(
        `远端 main 已变（${short(currentHead)} ≠ 快照 ${short(expectedHead)}）。请重新 snapshot；确认要覆盖时加 --allow-head-move`,
      );
    }

    log('  拉取发布仓库元数据（partial clone，无 blobs，只读）…');
    runGit(
      ['clone', '-q', '--filter=blob:none', '--no-checkout', '--depth', '100', releaseUrl, tmp],
      ROOT,
      { timeout: 240000 },
    );

    const ensureCommit = (ref) => {
      const has = spawnSync('git', ['cat-file', '-e', `${ref}^{commit}`], { cwd: tmp, encoding: 'utf8' });
      if (has.status === 0) return runGit(['rev-parse', `${ref}^{commit}`], tmp).stdout;
      runGit(['fetch', '-q', '--filter=blob:none', 'origin', ref], tmp, { timeout: 240000 });
      return runGit(['rev-parse', 'FETCH_HEAD^{commit}'], tmp).stdout;
    };

    let currentFull;
    try {
      currentFull = ensureCommit(currentHead);
    } catch {
      currentFull = ensureCommit(RELEASE_BRANCH);
    }
    let targetFull;
    try {
      targetFull = ensureCommit(targetRef);
    } catch (e) {
      throw new Error(`目标快照 ${targetRef} 不存在或无法拉取：${e.message}`);
    }
    log(`  当前提交 : ${currentFull}`);
    log(`  目标快照 : ${targetFull}`);
    if (targetFull === currentFull) {
      log('  目标与当前发布树相同，无需回滚（no-op）。');
      return 0;
    }

    const targetTree = runGit(['rev-parse', `${targetFull}^{tree}`], tmp).stdout;
    const currentTree = runGit(['rev-parse', `${currentFull}^{tree}`], tmp).stdout;
    let changed = [];
    try {
      const diff = runGit(
        ['diff-tree', '--no-commit-id', '--name-status', '-r', currentFull, targetFull],
        tmp,
        { timeout: 60000, allowFail: true },
      ).stdout;
      changed = diff ? diff.split('\n').filter(Boolean) : [];
    } catch {}
    log(`  恢复后树 : ${targetTree}（与当前树 ${currentTree === targetTree ? '相同' : '不同'}）`);
    log(`  文件差异 : ${changed.length} 个路径（不拉取大文件，仅树级统计）`);
    for (const ln of changed.slice(0, 12)) log(`    ${ln}`);
    if (changed.length > 12) log(`    … 其余 ${changed.length - 12} 项`);

    const msgSubject = `rollback(release): restore tree ${short(targetFull)} (was ${short(currentFull)})`;
    const msgBody =
      `W6-11 回滚：将发布树恢复为目标快照 ${targetFull} 的文件树；\n` +
      `基于当前 ${currentFull} 新建提交快进推送（不 force push，保留历史）。\n` +
      `目标树 ${targetTree}`;
    const authorEnv = {
      GIT_AUTHOR_NAME: process.env.GIT_AUTHOR_NAME || 'lead',
      GIT_AUTHOR_EMAIL: process.env.GIT_AUTHOR_EMAIL || 'lead@local',
      GIT_COMMITTER_NAME: process.env.GIT_COMMITTER_NAME || 'lead',
      GIT_COMMITTER_EMAIL: process.env.GIT_COMMITTER_EMAIL || 'lead@local',
    };
    const newCommit = runGit(
      ['commit-tree', targetTree, '-p', currentFull, '-m', msgSubject, '-m', msgBody],
      tmp,
      { env: authorEnv },
    ).stdout;
    log(`  候选提交 : ${newCommit}`);
    log(`  推送引用 : ${newCommit}:refs/heads/${RELEASE_BRANCH}（快进，无 force）`);

    if (dryRun) {
      const after = runGit(['ls-remote', '--heads', releaseUrl, `refs/heads/${RELEASE_BRANCH}`], ROOT, {
        timeout: 60000,
      }).stdout.split(/\s+/)[0];
      log(`  DRY-RUN：未执行 push；远端 main 仍为 ${after}（${after === currentHead ? '未变' : '被外部改动'}）`);
      log('  实际回滚：去掉 --dry-run 后重跑本命令。');
      if (opts['wait-online']) {
        log('  [提示] --dry-run 不等待线上变化。');
      }
      return after === currentHead ? 0 : 1;
    }

    log('  执行 push（快进到发布仓库 main）…');
    runGit(['push', releaseUrl, `${newCommit}:refs/heads/${RELEASE_BRANCH}`], tmp, { timeout: 300000 });
    const after = runGit(['ls-remote', '--heads', releaseUrl, `refs/heads/${RELEASE_BRANCH}`], ROOT, {
      timeout: 60000,
    }).stdout.split(/\s+/)[0];
    if (after !== newCommit) {
      throw new Error(`push 后远端 main=${after}，与候选提交 ${newCommit} 不一致`);
    }
    log(`  ✅ 已回滚：发布仓库 main = ${newCommit}（树 = 目标快照 ${targetFull}）`);
    log('  下一步（线上回滚 3 步）：');
    log('    1) 等 Cloudflare Pages 生效约 60s（可每 15s 轮询一次首页资源 hash）');
    log('    2) curl -sSL https://xiuxian1-a10.pages.dev/ | grep -oE "assets/index-[^\\"]+"');
    log('    3) node scripts/rollback-publish.mjs probe --url https://xiuxian1-a10.pages.dev/');
    return 0;
  } finally {
    if (!opts.keep) fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function main() {
  const argv = process.argv.slice(2);
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(`参数错误：${e.message}`);
    process.exit(2);
  }
  if (opts.help || opts._.length === 0) {
    printHelp();
    process.exit(opts.help ? 0 : 2);
  }
  const cmd = opts._[0];
  try {
    let code = 0;
    if (cmd === 'snapshot') code = await cmdSnapshot(opts);
    else if (cmd === 'probe') code = await cmdProbe(opts);
    else if (cmd === 'rollback') code = await cmdRollback(opts);
    else {
      console.error(`未知命令：${cmd}`);
      printHelp();
      code = 2;
    }
    process.exit(code);
  } catch (e) {
    console.error(`失败：${sanitizeUrl(String(e.message || e))}`);
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
