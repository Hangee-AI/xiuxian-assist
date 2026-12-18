#!/usr/bin/env node
/**
 * W6-11 · 灰度/预览一步：把候选发布树提交推到发布仓库的 preview-* 分支
 * ---------------------------------------------------------------------------
 * 只推 preview-* / gray-* 分支，**永不触碰 main**；Cloudflare Pages 若开启 Git 集成，
 * 非生产分支会自动生成 preview 部署（不改变生产域名内容）。
 *
 * 用法：
 *   # 只读演练（不 push）
 *   node scripts/preview-publish.mjs --commit <发布树commit> --branch preview-w6-11 --dry-run
 *   # 实际推 preview 分支并等待 preview URL（不改变生产 main）
 *   node scripts/preview-publish.mjs --commit <发布树commit> --branch preview-w6-11 --wait
 *
 * 平台限制：Cloudflare Pages 没有原生「百分比/分路径」流量灰度；preview 是整站副本，
 * 验证通过后仍需把候选合到 main 全量切换。详见 docs/packaging/GRAY-RELEASE.md。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DEFAULT_RELEASE_URL, RELEASE_BRANCH, sanitizeUrl, probeOnline } from './rollback-publish.mjs';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const SAFE_BRANCH = /^(preview|gray)-[A-Za-z0-9._-]+$/;

function runGit(args, cwd = ROOT, opts = {}) {
  const r = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    timeout: opts.timeout ?? 180000,
    env: { ...process.env, ...(opts.env || {}) },
    maxBuffer: 32 * 1024 * 1024,
  });
  if (r.error) throw new Error(`git ${args[0]} 执行失败：${r.error.message}`);
  const stdout = (r.stdout || '').trim();
  const stderr = (r.stderr || '').trim();
  if (r.status !== 0 && !opts.allowFail) {
    throw new Error(`git ${args.slice(0, 4).join(' ')} 退出码 ${r.status}：${sanitizeUrl(stderr || stdout).slice(0, 240)}`);
  }
  return { status: r.status, stdout, stderr };
}

function parseArgs(argv) {
  const opts = { _: [] };
  const value = new Set(['--commit', '--branch', '--release-url', '--from-dir', '--project', '--preview-url', '--timeout']);
  const bool = new Set(['--dry-run', '--force', '--wait', '--help', '-h']);
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith('--') && a.includes('=')) {
      const [k, v] = [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)];
      if (value.has(k)) opts[k.slice(2)] = v;
      else if (bool.has(k)) opts[k.slice(2)] = v !== 'false';
      else throw new Error(`未知参数：${k}`);
    } else if (value.has(a)) {
      if (argv[i + 1] === undefined) throw new Error(`参数 ${a} 缺少值`);
      opts[a.slice(2)] = argv[i + 1];
      i += 1;
    } else if (bool.has(a)) {
      opts[a === '-h' ? 'help' : a.slice(2)] = true;
    } else if (a.startsWith('-')) throw new Error(`未知参数：${a}`);
    else opts._.push(a);
  }
  return opts;
}

function help() {
  console.log(`灵墟 W6-11 灰度/预览一步脚本（只推 preview-*/gray-*，不碰 main）

用法：
  node scripts/preview-publish.mjs [--commit <发布树commit>] [--branch preview-w6-11]
    [--release-url <发布仓库>] [--from-dir <本地发布树 clone，如 ../.publish-tree>]
    [--project xiuxian1-a10] [--preview-url <URL>]
    [--dry-run] [--force] [--wait] [--timeout 180]

说明：
  - --dry-run 只校验候选/打印推送计划，不 push。
  - --from-dir 用于「候选发布树只在本地 .publish-tree 未推 main」的场景：直接在该目录取 commit 并推 preview 分支。
  - --branch 必须以 preview- 或 gray- 开头；main/assist/production 一律拒绝。
  - --wait 默认轮询 https://<branch>.<project>.pages.dev/；若实际 preview URL 不同请用 --preview-url。
  - 需要 token 时仍用外部临时 GIT_ASKPASS / 已配置 SSH；脚本不读取也不打印 token。
`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    help();
    process.exit(0);
  }
  const branch = opts.branch || 'preview-w6-11';
  if (!SAFE_BRANCH.test(branch)) {
    console.error(`拒绝：--branch 必须匹配 ${SAFE_BRANCH}（不得为 main/assist/production）`);
    process.exit(2);
  }
  const releaseUrl = opts['release-url'] || DEFAULT_RELEASE_URL;
  const commitRef = opts.commit || 'HEAD';
  const dryRun = !!opts['dry-run'];
  const project = opts.project || 'xiuxian1-a10';
  const previewUrl = opts['preview-url'] || `https://${branch}.${project}.pages.dev/`;
  const timeoutSec = Number(opts.timeout || 180);
  const fromDir = opts['from-dir'] ? path.resolve(ROOT, opts['from-dir']) : null;
  const tmp = fromDir ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'lingxu-preview-'));
  const workDir = fromDir || tmp;

  try {
    if (fromDir && !fs.existsSync(path.join(fromDir, '.git'))) {
      throw new Error(`--from-dir 不是 git 仓库：${fromDir}`);
    }
    const before = runGit(['ls-remote', '--heads', releaseUrl, `refs/heads/${RELEASE_BRANCH}`], ROOT).stdout.split(/\s+/)[0];
    if (!before) throw new Error('无法读取发布仓库 main HEAD');
    console.log(`preview 发布计划（${dryRun ? 'DRY-RUN · 不 push' : 'REAL · 只推 preview 分支，不动 main'}）`);
    console.log(`  发布仓库 : ${sanitizeUrl(releaseUrl)}`);
    console.log(`  生产 main: ${before}（保持不变）`);
    console.log(`  预览分支 : ${branch}`);
    console.log(fromDir ? `  本地发布树: ${fromDir}` : '  拉取发布仓库元数据（只读 partial clone）…');
    if (!fromDir) {
      runGit(['clone', '-q', '--filter=blob:none', '--no-checkout', '--depth', '100', releaseUrl, workDir], ROOT, {
        timeout: 240000,
      });
    }

    let commit;
    const has = spawnSync('git', ['cat-file', '-e', `${commitRef}^{commit}`], { cwd: workDir, encoding: 'utf8' });
    if (has.status === 0) {
      commit = runGit(['rev-parse', `${commitRef}^{commit}`], workDir).stdout;
    } else {
      runGit(['fetch', '-q', '--filter=blob:none', 'origin', commitRef], workDir, { timeout: 240000 });
      commit = runGit(['rev-parse', 'FETCH_HEAD^{commit}'], workDir).stdout;
    }
    const subject = runGit(['show', '-s', '--format=%s', commit], workDir, { allowFail: true }).stdout;
    console.log(`  候选提交 : ${commit} · ${subject}`);

    const oldBranch = runGit(['ls-remote', '--heads', releaseUrl, `refs/heads/${branch}`], ROOT, {
      allowFail: true,
      timeout: 60000,
    }).stdout.split(/\s+/)[0] || null;
    console.log(`  分支旧值 : ${oldBranch || '(不存在，将新建)'}`);
    console.log(`  推送引用 : ${commit}:refs/heads/${branch}${opts.force ? '（--force）' : ''}`);
    console.log(`  预览地址 : ${previewUrl}（如项目名不同请在 CF Pages 控制台确认，或用 --preview-url）`);

    if (dryRun) {
      const after = runGit(['ls-remote', '--heads', releaseUrl, `refs/heads/${RELEASE_BRANCH}`]).stdout.split(/\s+/)[0];
      console.log(`  DRY-RUN：未 push；main 仍为 ${after}（${after === before ? '未变' : '被外部改动'}）`);
      return after === before ? 0 : 1;
    }

    runGit(['push', ...(opts.force ? ['--force'] : []), releaseUrl, `${commit}:refs/heads/${branch}`], workDir, {
      timeout: 300000,
    });
    const remoteBranch = runGit(['ls-remote', '--heads', releaseUrl, `refs/heads/${branch}`], ROOT).stdout.split(/\s+/)[0];
    if (remoteBranch !== commit) throw new Error(`push 后分支 ${branch}=${remoteBranch}，期望 ${commit}`);
    const mainAfter = runGit(['ls-remote', '--heads', releaseUrl, `refs/heads/${RELEASE_BRANCH}`], ROOT).stdout.split(/\s+/)[0];
    if (mainAfter !== before) throw new Error(`生产 main 意外变化：${before} → ${mainAfter}`);
    console.log(`  ✅ 已推预览分支 ${branch} = ${commit}；main 保持 ${mainAfter}`);

    if (opts.wait) {
      console.log(`等待 Cloudflare Pages 预览部署：${previewUrl}（最多 ${timeoutSec}s，每 15s 探测）…`);
      const t0 = Date.now();
      let ok = false;
      while (Date.now() - t0 < timeoutSec * 1000) {
        const p = await probeOnline(previewUrl, { version: null, timeoutMs: 15000 });
        if (p.http_status === 200 && p.index_js) {
          console.log(`  ✅ 预览可访问：${previewUrl} · ${p.index_js} · /scenes.js ${p.scenes_js?.sha1_10 || '-'}`);
          ok = true;
          break;
        }
        await sleep(15000);
      }
      if (!ok) {
        console.log('  ⚠ 超时未探测到预览 200：请到 Cloudflare Pages 控制台确认项目是否启用分支预览（Git 集成）');
        return 1;
      }
      console.log(`  下一步：node scripts/release-day-check.mjs --phase pre-1h --url ${previewUrl} --no-online  # 或人工按发布日清单验证预览`);
    } else {
      console.log('  下一步：等 CF 构建完成，打开预览地址验证；通过后再合并/发布到 main。');
    }
    return 0;
  } finally {
    if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main()
  .then((code) => process.exit(code))
  .catch((e) => {
    console.error(`失败：${sanitizeUrl(String(e.message || e))}`);
    process.exit(1);
  });
