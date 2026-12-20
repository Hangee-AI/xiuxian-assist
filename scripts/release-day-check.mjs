#!/usr/bin/env node
/**
 * W6-11 · 发布日检查（P-29 可执行版）
 * ---------------------------------------------------------------------------
 * 只读检查：不构建、不发布、不写线上。把 P-29 的 72h/24h/当天/+48h 收成四段：
 *   pre-24h（发布前 24h）→ pre-1h（发布前 1h）→ during（发布中）→ post-1h（发布后 1h）
 *
 * 用法：
 *   node scripts/release-day-check.mjs
 *   node scripts/release-day-check.mjs --phase pre-1h
 *   node scripts/release-day-check.mjs --snapshot docs/packaging/release-snapshots/<file>.json --md report.md
 *   node scripts/release-day-check.mjs --manual docs/.../manual.json --strict
 *
 * 状态语义（唯一口径）：
 *   PASS   自动验证通过 / 手填已确认通过
 *   FAIL   ★ 阻断项失败：不得发布或不得公告；已上线则按 ROLLBACK-PLAYBOOK 触发 R3/R4
 *          （非 ★ 的 FAIL 显示为 WARN，仅记录，由 lead 决定是否放行）
 *   SKIP   当前环境缺少前置（如 clone 快照没有 dist/public/node_modules）——**不算通过**，
 *          必须在 lead 完整工作区复跑；--strict 下视为失败
 *   MANUAL 手填项待责任人确认；发布/公告前必须逐项勾选；--strict 下未勾选视为失败
 *   N/A    不适用（手填 N/A 并写原因），不算失败
 * 退出码：0 = 无阻断 FAIL（且非 strict 失败）；1 = 存在阻断 FAIL 或 strict 不通过；2 = 参数/运行错误
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_ONLINE_URL,
  probeOnline,
  compareOnlineToSnapshot,
  sanitizeUrl,
} from './rollback-publish.mjs';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const PHASES = ['pre-24h', 'pre-1h', 'during', 'post-1h'];
const PHASE_LABEL = {
  'pre-24h': '发布前 24h',
  'pre-1h': '发布前 1h',
  during: '发布中',
  'post-1h': '发布后 1h',
};

// W6-18 / P0-2：无商用授权凭证的遗留音频（W6-15 判 BLOCKED），发布树不得包含。
// intro-amb.mp3 为项目脚本合成，保留。
const FORBIDDEN_PUBLISH_AUDIO = [
  'assets/voice/bgm/bgm-1.mp3',
  'assets/voice/bgm/bgm-2.mp3',
  'assets/voice/bgm/bgm-3.mp3',
  'assets/voice/bgm/bgm-4.mp3',
  'assets/voice/bgm/bgm-5.mp3',
  'assets/voice/bgm/bgm-6.mp3',
  'assets/voice/bgm/battle.mp3',
  'assets/voice/bgm/ending.mp3',
  'assets/music/tiyuan-01.mp3',
  'assets/voice/intro-a-full.mp3',
  'assets/voice/intro-b-full.mp3',
];

const TEST_SCRIPTS = [
  'test-ledger.mjs',
  'test-endings.mjs',
  'test-first-hour.mjs',
  'test-breaking.mjs',
  'test-heartdemon.mjs',
  'test-risk.mjs',
  'test-goals.mjs',
  'test-actions.mjs',
  'test-alchemy.mjs',
  'test-duel.mjs',
  'test-save.mjs',
  'test-codex.mjs',
  'test-shijing.mjs',
  'test-yujian.mjs',
  'test-economy.mjs',
  'test-fates.mjs',
  'test-probe-html.mjs',
  'check-chain.mjs',
];

// ── 手填清单（每条带责任人占位、验证命令或观察点、不通过动作；结构与 P-29 对齐）
// ref 指向 P-29 编号；W6-11 另加 1H-* / +1-* 便于发布日现场勾选。
const MANUAL_ITEMS = [
  // 发布前 24h
  { id: '24-01', phase: 'pre-24h', ref: 'P-29 24-01', blocking: true, title: '代码冻结：除 P0 外无新提交，终版 commit 已记录', owner: 'R-LEAD', verify: '`git log -1 --oneline`；冻结记录写入发布记录表', onFail: '回退到冻结 commit 或延期' },
  { id: '24-02', phase: 'pre-24h', ref: 'P-29 24-02', blocking: true, title: '终版构建重跑并记录产物 hash/大小（由 lead 在完整工作区执行）', owner: 'R-BUILD', verify: '`npm run build:all && npm run clean:dist && npm run release:check`（本卡不代跑；退出码 0）', onFail: '失败不发布；回退上次成功构建' },
  { id: '24-03', phase: 'pre-24h', ref: 'P-29 24-03', blocking: false, title: '产物核对：主入口/子页/字体/许可齐全，资源无 404，标题版本与 package.json 一致', owner: 'R-BUILD', verify: '`ls dist/index.html dist/scenes.html dist/backhill.html dist/backhill.js dist/shijing.html dist/dungeon.html dist/panorama.html` + `npm run release:check`', onFail: '缺文件修复或回退；修不好延期' },
  { id: '24-04', phase: 'pre-24h', ref: 'P-29 24-04', blocking: true, title: '全流程预览：首局路线 15 分钟 + V1/V2 关键项', owner: 'R-CONTENT', verify: '浏览器 1440×900 / 390×844：开场→首张卡→账本→大限入口；console error=0', onFail: 'P0 阻断；P1 记录由 lead 决定是否延期' },
  { id: '24-05', phase: 'pre-24h', ref: 'P-29 24-05 / 72-09', blocking: true, title: '存档回归：新/旧/坏档、多槽、备份、刷新续玩；SAVE_VERSION 不降低', owner: 'R-TECH', verify: '`node scripts/test-save.mjs` + 手测三档/导出导入；`grep SAVE_VERSION src/*.js`', onFail: '修复并重测；不能降版本；修不好延期' },
  { id: '24-06', phase: 'pre-24h', ref: 'P-29 24-06', blocking: false, title: '弱网/离线/移动：弱网不白屏、断网有提示、390×844 5 分钟', owner: 'R-TECH', verify: 'DevTools Network Offline / Slow 3G 各一次；390×844 观察无横向滚动', onFail: 'P0 修复或延期' },
  { id: '24-07', phase: 'pre-24h', ref: 'P-29 24-07', blocking: true, title: '冒烟单定稿：P-09 §5.2 十项 + 云游/后山/复盘入口', owner: 'R-LEAD', verify: '对照 `docs/packaging/P-09-launch-runbook.md` §5.2，每项可判定', onFail: '未定稿 → No-Go' },
  { id: '24-08', phase: 'pre-24h', ref: 'P-29 24-08 / 72-13', blocking: false, title: '公告定稿并过禁用词/旧数字审计', owner: 'R-PKG + R-COMM', verify: '`python3 docs/review/P-20/tools/check-w5-packaging.py`（自动 PACKAGING-01）+ 人工查未定日期/价格/未实现功能', onFail: '未复核不发；可先不宣发' },
  { id: '24-09', phase: 'pre-24h', ref: 'P-29 24-09', blocking: true, title: '值守排班：T-0 前 2 小时至 T+48h，R-LEAD/R-CS/R-TECH 可联系', owner: 'R-LEAD', verify: '排班表 + 内部联系方式已发并确认收到', onFail: '缺关键角色 → 补位记录；补不了延期' },
  { id: '24-10', phase: 'pre-24h', ref: 'P-29 24-10', blocking: false, title: '客服/退款路径核对：P-22 §4 与 P-26 §3 模板在手且入口可用', owner: 'R-CS', verify: '实测客服入口/发信一封；退款仅引 Steam 统一政策', onFail: '未核对不发客服入口；争议升级 lead' },
  { id: '24-11', phase: 'pre-24h', ref: 'P-29 24-11', blocking: true, title: '已知问题清单（版本/现象/绕过/负责人）随公告', owner: 'R-CONTENT + R-CS', verify: '清单文件/公告附录；无则写「无」', onFail: '未建清单不公告' },
  { id: '24-12', phase: 'pre-24h', ref: 'P-29 24-12', blocking: false, title: '危机升级链：R-LEAD 统一对外发言人；P-26 §4 流程确认', owner: 'R-LEAD', verify: '内部可见、值守知晓（@ 全员确认）', onFail: '未确认不启动对外宣发' },
  { id: '72-04', phase: 'pre-24h', ref: 'P-29 72-04', blocking: true, title: '密钥与隐私检查：无 token/keystore/玩家个人信息', owner: 'R-BUILD', verify: '自动 `SECRETS-01` + `git diff --cached --name-only` 人工复核', onFail: '清理并轮换泄露凭证；未完成不发布' },
  { id: '72-10', phase: 'pre-24h', ref: 'P-29 72-10', blocking: true, title: '授权台账复核：在包素材按 P-24 复核；包内 BGM 文件 0', owner: 'R-LEGAL + R-PKG', verify: '完整工作区 `find public/assets/voice -type f` 仅 1 个 CC0 sfx；BGM 0；对照 P-24 §1/§2', onFail: '未结清素材替换/下线；不得列入在包素材' },
  { id: '72-11', phase: 'pre-24h', ref: 'P-29 72-11', blocking: true, title: 'AI 披露统一：商店/媒体/客服/公告用 P-02 §4-Q7 / P-04 §2 全文', owner: 'R-PKG', verify: '逐字比对 P-02 §4-Q7 / P-04 §2 原文（含运行时无模型、无真人配音/克隆等）', onFail: '改回统一原文；不得缩写或省略' },
  { id: '72-12', phase: 'pre-24h', ref: 'P-29 72-12', blocking: true, title: '商店/宣发素材实机核验：14 条卖点 × 1440/390 = 28 张存在且尺寸正确', owner: 'R-PKG', verify: '对照 P-20/P-27 清单与 `docs/review/P-20` 截图；禁用词检查通过', onFail: '缺图/假图/旧图立即撤下；未过检不发布' },
  { id: '72-17', phase: 'pre-24h', ref: 'P-29 72-17', blocking: false, title: '定价/折扣/地区只用 lead 拍板值；未拍板保持待定', owner: 'R-LEAD', verify: '核对 P-22 §9 待定项；不自行填价', onFail: '保持占位，不自行填价' },
  { id: '72-18', phase: 'pre-24h', ref: 'P-29 72-18', blocking: true, title: '公告三版（发布/延期/回滚）+ 客服/退款/差评/危机模板分发', owner: 'R-COMM + R-CS', verify: '内部可见、值守确认收到', onFail: '未备齐不对外发公告' },
  { id: '72-19', phase: 'pre-24h', ref: 'P-29 72-19', blocking: false, title: '客服渠道可收信/可访问，实测一封', owner: 'R-CS', verify: '实测发信/表单；未定邮箱不编造', onFail: '公告只导向可用渠道；未就绪标 N/A' },
  { id: '72-20', phase: 'pre-24h', ref: 'P-29 72-20', blocking: true, title: '回滚点与权限（网页）：源码/发布树/线上快照已记录，CF 权限可用', owner: 'R-PLAT + R-LEAD', verify: '自动 `ROLLBACK-01`；人工确认 Cloudflare Pages 控制台/API 权限可用', onFail: '无回滚点或权限不可用 → 不发布' },
  { id: '72-22', phase: 'pre-24h', ref: 'P-29 72-22', blocking: true, title: '回滚演练（只读 dry-run）：确认执行人与验证 URL', owner: 'R-LEAD + R-PLAT', verify: '`node scripts/rollback-publish.mjs rollback --snapshot <快照> --dry-run`；确认远端 main 未变', onFail: '演练不通 → 修流程/延期' },
  { id: '72-23', phase: 'pre-24h', ref: 'P-29 72-23', blocking: false, title: '三档与移动：1440×900 / 390×844 关键页走查；390 无横向滚动/重叠', owner: 'R-TECH', verify: '截图/记录（P-20 28 张已覆盖主要卖点）；`scrollWidth==innerWidth`', onFail: 'P0 修复或延期' },
  { id: '72-24', phase: 'pre-24h', ref: 'P-29 72-24', blocking: false, title: '音频现状核对：设置可关/调音量；BGM 0 不报错；开箱 CC0 音效正常', owner: 'R-TECH', verify: '浏览器观察静音/耳机/缺失文件场景；console error=0', onFail: '修兜底或回退音频接线' },
  { id: '72-25', phase: 'pre-24h', ref: 'P-29 72-25', blocking: true, title: 'T-24h Go/No-Go 签核：所有 ★ 为绿，风险清单确认', owner: 'R-LEAD', verify: '本脚本 `--strict` 输出 + 风险清单签字', onFail: '任一 ★ 红 → 延期或降范围' },

  // 发布前 1h
  { id: '1H-01', phase: 'pre-1h', ref: 'P-29 0-01 / 72-25', blocking: true, title: 'Go 确认：T-24h 阻断项全绿，发布范围冻结', owner: 'R-LEAD', verify: '24h 签核记录 + `node scripts/release-day-check.mjs --phase pre-1h` 无阻断 FAIL', onFail: '任一红 → 不发布' },
  { id: '1H-02', phase: 'pre-1h', ref: 'P-29 72-03 / 24-01', blocking: true, title: '工作区干净、发布源 commit 记录', owner: 'R-BUILD', verify: '自动 `REPO-02`；`git status --short; git rev-parse HEAD`', onFail: '清理或切回目标提交' },
  { id: '1H-03', phase: 'pre-1h', ref: 'P-29 72-20 / 72-22', blocking: true, title: '发布前快照最新（源码/发布树/线上 hash）且 dry-run 通过', owner: 'R-PLAT', verify: '`node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/<date>-<ver>-live.json`；`... rollback --snapshot <file> --dry-run`', onFail: '无可用快照/演练不通 → 不发布' },
  { id: '1H-04', phase: 'pre-1h', ref: 'P-29 72-20', blocking: true, title: '线上基线健康且与快照一致（回滚点可信）', owner: 'R-TECH', verify: '自动 `ONLINE-01`；`node scripts/rollback-publish.mjs probe --snapshot <file>`', onFail: '基线异常先查因，不叠加发布' },
  { id: '1H-05', phase: 'pre-1h', ref: 'P-29 24-02 / 24-03', blocking: false, title: '候选构建产物可发布（dist 完整、hash 资源存在）', owner: 'R-BUILD', verify: '自动 `DIST-01`（需 lead 完整工作区）；`npm run release:check`', onFail: '失败不发布' },
  { id: '1H-06', phase: 'pre-1h', ref: 'P-09 §1', blocking: true, title: '发布锁空闲（无他人发布；旧锁 >10 分钟由脚本自动清）', owner: 'R-BUILD', verify: '自动 `PUBLISH-01`；`ls -la ../.publish.lock`（不得手删他人锁）', onFail: '等待/重试，不抢锁' },
  { id: '1H-07', phase: 'pre-1h', ref: 'P-29 0-07', blocking: false, title: '公告待发（已审计、未提前泄露）+ 社群/媒体时点对齐', owner: 'R-COMM', verify: '定时/草稿确认；对照 24-08 审计记录', onFail: '未确认不发' },
  { id: '1H-08', phase: 'pre-1h', ref: 'P-29 24-09', blocking: true, title: '值守与回滚执行人在线（R-LEAD/R-BUILD/R-TECH/R-CS）', owner: 'R-LEAD', verify: '内部群 @ 确认 + 电话可达；值守排班表在手', onFail: '缺位补位或延期' },
  { id: '1H-09', phase: 'pre-1h', ref: 'P-09 §5.1', blocking: true, title: '发布命令与提交说明就绪', owner: 'R-BUILD', verify: '`bash scripts/publish.sh "release: v1.0.0-rc.1 — <一句话>"`（[1/5]..[5/5] 全过）', onFail: '命令/分支不符先改，不盲发' },
  { id: '1H-10', phase: 'pre-1h', ref: 'W6-11 灰度方案', blocking: false, title: '灰度/预览决策确认（CF Pages 无原生百分比灰度；preview 分支预发或直接全量）', owner: 'R-PLAT', verify: '对照 `docs/packaging/GRAY-RELEASE.md`；如需预发按其中「灰度 1 步」执行', onFail: '按 lead 决策执行；无 preview 条件则直接全量并加强发布后 1h 值守' },
  { id: '1H-11', phase: 'pre-1h', ref: 'P-29 24-10 / 24-11', blocking: false, title: '客服/退款/已知问题模板在手', owner: 'R-CS', verify: '打开 P-22/P-26 模板与 24-11 清单', onFail: '未就绪不发公告' },
  { id: '1H-12', phase: 'pre-1h', ref: 'P-29 §1 红线', blocking: true, title: '红线复查：不 force push main、不提交 token/keystore、不手工删发布锁', owner: 'R-BUILD', verify: '自动 `SECRETS-01` + 人工复核发布命令', onFail: '违规则停手，由 lead 决策' },

  // 发布中
  { id: '0-01', phase: 'during', ref: 'P-29 0-01', blocking: true, title: 'Go 确认：T-24h / T-1h 阻断项全绿', owner: 'R-LEAD', verify: '签核记录/群内明确「执行」后才运行 publish.sh', onFail: '任一红 → 不发布' },
  { id: '0-02', phase: 'during', ref: 'P-29 0-02', blocking: true, title: '执行发布（仅 lead / 授权执行人）', owner: 'R-BUILD + R-PLAT', verify: '`bash scripts/publish.sh "release: <版本说明>"`；观察 [1/5]..[5/5] 成功、push 输出；等待 CF 生效约 1 分钟', onFail: '失败不公告；按回滚预案处置' },
  { id: '0-03', phase: 'during', ref: 'P-29 0-03 / 0-09', blocking: true, title: '记录发布树 commit 与线上 hash（发布后快照）', owner: 'R-BUILD + R-PLAT', verify: '`git ls-remote <发布仓库> refs/heads/main`；`node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/<ver>-post.json`', onFail: '记录缺失不公告' },
  { id: '0-04', phase: 'during', ref: 'P-29 0-03 / P-09 §5.2', blocking: true, title: '线上冒烟：`/` `/scenes` `/shijing` `/yujian` 可开；标题版本与 package.json 一致；资源 200；console 0', owner: 'R-TECH', verify: '自动 `ONLINE-01`（或 `probe --snapshot <post>`）+ 浏览器冒烟单 10 项', onFail: '失败立即回滚（ROLLBACK-PLAYBOOK R3/R4）' },
  { id: '0-05', phase: 'during', ref: 'P-29 0-04', blocking: false, title: '首屏/移动复核：1440×900 与 390×844 无横向滚动/重叠、按钮可点', owner: 'R-TECH', verify: 'DevTools 两视口截图；`document.documentElement.scrollWidth===innerWidth`', onFail: 'P0 回滚；P1 记录并决定热修' },
  { id: '0-06', phase: 'during', ref: 'P-29 0-05', blocking: true, title: '存档与缓存：新档可玩、旧档可读、断网有提示', owner: 'R-TECH', verify: '手测三档/刷新续玩/旧档导入/断网刷新观察', onFail: '回滚或热修' },
  { id: '0-07', phase: 'during', ref: 'P-29 0-06', blocking: false, title: '防白屏/兜底：缺素材不破版；BGM 缺失不报错', owner: 'R-TECH', verify: '浏览器 console error=0；断网刷新观察兜底提示', onFail: '回滚或热修' },
  { id: '0-08', phase: 'during', ref: 'P-29 0-07', blocking: false, title: '公告发出（仅通过 24-08 审计的版本）', owner: 'R-COMM', verify: '核对公告含反馈渠道与存档提示；发后记录链接', onFail: '发错立即更正并记录（不悄悄删）' },
  { id: '0-09', phase: 'during', ref: 'P-29 0-08', blocking: false, title: '媒体/商店素材仅用 READY 文件；视频 PENDING 不冒充成片', owner: 'R-PKG', verify: '引用 P-20/P-25 清单；逐条核对 READY 状态', onFail: '撤回未就绪素材' },
  { id: '0-10', phase: 'during', ref: 'P-29 0-09', blocking: false, title: '值守上线，记录首小时可观察项（工单/评论/报错）', owner: 'R-CS + R-TECH', verify: '值守日志开始记录（时间/渠道/现象/级别）', onFail: '按回滚判定线升级' },
  { id: '0-11', phase: 'during', ref: 'P-29 0-10', blocking: false, title: '商店/平台字段核对：价格/日期保持待定，不误填', owner: 'R-PKG + R-PLAT', verify: '后台截图/记录；与 P-22 §9 一致', onFail: '立即改回待定并记录' },

  // 发布后 1h
  { id: '+1H-01', phase: 'post-1h', ref: 'P-29 0-03 / §5', blocking: true, title: '线上持续健康：复查无 5xx/资源 404/版本回退', owner: 'R-TECH', verify: '`node scripts/release-day-check.mjs --phase post-1h --snapshot <post快照>`；`probe --snapshot <post>`', onFail: '阻断 FAIL → 按回滚判定线触发 R3/R4' },
  { id: '+1H-02', phase: 'post-1h', ref: 'P-29 0-09 / +48-01', blocking: false, title: '首小时监控：console/uncaught/network fail=0，反馈/工单/评论归类 P0/P1/P2', owner: 'R-CS + R-TECH', verify: '观察点：反馈渠道、评论、工单、CF 分析；写入值守日志', onFail: 'P0 立即升级 lead；P1 记负责人' },
  { id: '+1H-03', phase: 'post-1h', ref: 'P-29 §5 / P-09 §7.2', blocking: true, title: 'P0/P1 分诊与回滚 vs 热修决策', owner: 'R-LEAD', verify: '对照 `docs/packaging/ROLLBACK-PLAYBOOK.md` 判定线 + `docs/packaging/HOTFIX-SOP.md`', onFail: '任一 P0 触发 R3/R4；P1 走热修或记录绕过' },
  { id: '+1H-04', phase: 'post-1h', ref: 'P-29 0-05 / +48-04', blocking: false, title: '存档兼容：无新增坏档投诉；旧档可读', owner: 'R-TECH', verify: '`node scripts/test-save.mjs` + 手测旧档/导入；观察反馈渠道', onFail: '修复或回滚' },
  { id: '+1H-05', phase: 'post-1h', ref: 'P-29 +48-02 / +48-03', blocking: false, title: 'P0/P1 修复或回滚有验证记录', owner: 'R-TECH + R-LEAD', verify: '每条 P0/P1 有现象/复现/负责人/处置/验证证据', onFail: '未解决持续回滚/下线相关入口' },
  { id: '+1H-06', phase: 'post-1h', ref: 'P-29 0-07 / +48-07', blocking: false, title: '公告/已知问题同步：如有 P1/修复，发补充说明（不删错帖）', owner: 'R-COMM', verify: '公告链接 + 时间记录；与值守日志一致', onFail: '补发更正' },
  { id: '+1H-07', phase: 'post-1h', ref: 'P-29 §0 / P-09 §11', blocking: true, title: '发布记录表回填：版本/源码 commit/发布树/线上 hash/问题/公告/执行人', owner: 'R-BUILD', verify: '按 P-09 §11 模板写入发布记录；引用本次快照 JSON', onFail: '未记录不关闭发布窗口' },
  { id: '+1H-08', phase: 'post-1h', ref: 'P-29 +48-01', blocking: false, title: '48h 延续值守交接（R-CS/R-TECH/R-LEAD 可联系）', owner: 'R-LEAD', verify: '交接记录 + 联系表；下一班已知已知问题清单', onFail: '缺交接升级 lead' },
  { id: '+1H-09', phase: 'post-1h', ref: 'P-29 +48-05 / +48-06', blocking: false, title: '客服/退款口径与授权/AI 披露抽查一致', owner: 'R-CS + R-LEGAL + R-PKG', verify: '抽查首小时回复与公告：无未结清素材、AI 披露一致、无私下承诺', onFail: '纠正口径并复审' },
  { id: '+1H-10', phase: 'post-1h', ref: 'P-29 +48-08', blocking: false, title: '发布复盘启动：记录版本/commit/问题/是否回滚，安排 T+48 复盘', owner: 'R-LEAD', verify: '复盘文档草稿/待办清单；更新 P-29/P-26/P-24', onFail: '未复盘不关闭本轮' },
];

function parseArgs(argv) {
  const opts = { _: [] };
  const valueFlags = new Set(['--phase', '--url', '--snapshot', '--manual', '--md', '--publish-tree']);
  const boolFlags = new Set(['--strict', '--json', '--skip-tests', '--no-online', '--help', '-h']);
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
      const v = argv[i + 1];
      if (v === undefined) throw new Error(`参数 ${a} 缺少值`);
      opts[a.slice(2)] = v;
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
  console.log(`灵墟 W6-11 发布日检查（只读）

用法：
  node scripts/release-day-check.mjs [--phase all|pre-24h|pre-1h|during|post-1h]
    [--url https://xiuxian1-a10.pages.dev/] [--snapshot <快照json>]
    [--manual <手填json>] [--publish-tree <发布树目录>] [--skip-tests] [--no-online] [--strict]
    [--json] [--md <输出md>]

说明：
  - 自动项：仓库/密钥/版本/语法/内容校验/回归测试/打包审计/构建产物/发布链/回滚快照/线上探测。
  - 手填项：P-29 的 24h / 1h / 发布中 / 发布后 1h 清单（含负责人占位与验证命令/观察点）。
  - 手填 JSON 格式：{"24-01": true, "24-02": {"status":"PASS","owner":"lead","note":"..."}, "24-08":"N/A"}
    可用状态：PASS / FAIL / N/A。
  - 语义：SKIP 不算通过；--strict 下 SKIP/未填 MANUAL 也算失败。
  - 退出码：0 可继续；1 阻断 FAIL 或 strict 不通过；2 参数/运行错误。
`);
}

function run(cmd, args, opts = {}) {
  const t0 = Date.now();
  const r = spawnSync(cmd, args, {
    cwd: opts.cwd || ROOT,
    encoding: 'utf8',
    timeout: opts.timeout ?? 120000,
    env: { ...process.env, ...(opts.env || {}) },
    maxBuffer: 32 * 1024 * 1024,
  });
  return {
    status: r.status ?? (r.error ? 127 : 1),
    stdout: r.stdout || '',
    stderr: r.stderr || (r.error ? String(r.error.message || r.error) : ''),
    ms: Date.now() - t0,
  };
}

function git(args, opts = {}) {
  const r = run('git', args, opts);
  if (r.status !== 0 && !opts.allowFail) {
    throw new Error(`git ${args.join(' ')} 失败：${(r.stderr || r.stdout).trim().slice(0, 200)}`);
  }
  return (r.stdout || '').trim();
}

function readJson(p, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return fallback;
  }
}

function findLatestSnapshot(explicit) {
  if (explicit) {
    const p = path.resolve(ROOT, explicit);
    if (!fs.existsSync(p)) throw new Error(`快照文件不存在：${explicit}`);
    return p;
  }
  const dir = path.join(ROOT, 'docs', 'packaging', 'release-snapshots');
  if (!fs.existsSync(dir)) return null;
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({ p: path.join(dir, f), m: fs.statSync(path.join(dir, f)).mtimeMs }))
    .sort((a, b) => b.m - a.m);
  return files[0]?.p || null;
}

function walkFiles(dir, base = '', out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (['.git', 'node_modules', 'dist', 'dist-share', 'out', 'release', '.trae-html-share-packages'].includes(name)) continue;
    const abs = path.join(dir, name);
    const rel = base ? `${base}/${name}` : name;
    let st;
    try {
      st = fs.lstatSync(abs);
    } catch {
      continue;
    }
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) walkFiles(abs, rel, out);
    else if (st.isFile()) out.push({ abs, rel, size: st.size });
  }
  return out;
}

function scanSecrets() {
  const patterns = [
    ['github_pat', new RegExp('github_pat_' + '[A-Za-z0-9_]{20,}')],
    ['ghp', new RegExp('ghp_' + '[A-Za-z0-9]{20,}')],
    ['private-key', new RegExp('-----BEGIN ' + '[A-Z ]*PRIVATE KEY-----')],
    ['x-access-token', new RegExp('x-access-token:' + '[A-Za-z0-9_]{16,}@')],
  ];
  const badNames = ['.publish-token', '.env', 'id_rsa'];
  const hits = [];
  const files = walkFiles(ROOT);
  for (const f of files) {
    const base = path.basename(f.rel);
    if (badNames.includes(base) || /\.(jks|keystore)$/i.test(base)) {
      hits.push(`文件名：${f.rel}`);
      continue;
    }
    if (f.size > 2 * 1024 * 1024) continue;
    let buf;
    try {
      buf = fs.readFileSync(f.abs);
    } catch {
      continue;
    }
    if (buf.subarray(0, 4096).includes(0)) continue; // 跳过二进制
    const text = buf.toString('utf8');
    for (const [name, re] of patterns) {
      if (re.test(text)) hits.push(`${name}：${f.rel}`);
    }
  }
  return { scanned: files.length, hits };
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`参数错误：${e.message}`);
    process.exit(2);
  }
  if (opts.help) {
    printHelp();
    process.exit(0);
  }
  const phaseArg = opts.phase || 'all';
  if (phaseArg !== 'all' && !PHASES.includes(phaseArg)) {
    console.error(`未知阶段：${phaseArg}（可选 all / ${PHASES.join(' / ')}）`);
    process.exit(2);
  }
  const activePhases = phaseArg === 'all' ? PHASES : [phaseArg];
  const phaseSet = new Set(activePhases);
  const onlineEnabled = !opts['no-online'];
  const skipTests = !!opts['skip-tests'];
  const strict = !!opts.strict;
  const url = opts.url || DEFAULT_ONLINE_URL;
  const startedAt = new Date();
  const results = [];
  const manualResults = [];

  // 0) 基础环境与输入
  let snapshotFile = null;
  let snapshot = null;
  try {
    snapshotFile = findLatestSnapshot(opts.snapshot);
    if (snapshotFile) snapshot = readJson(snapshotFile);
  } catch (e) {
    console.error(`失败：${e.message}`);
    process.exit(2);
  }
  let manualMap = {};
  if (opts.manual) {
    const mp = path.resolve(ROOT, opts.manual);
    if (!fs.existsSync(mp)) {
      console.error(`手填文件不存在：${opts.manual}`);
      process.exit(2);
    }
    manualMap = readJson(mp, {});
    if (!manualMap || typeof manualMap !== 'object') {
      console.error('手填文件必须是 JSON 对象');
      process.exit(2);
    }
  }
  const pkg = readJson(path.join(ROOT, 'package.json'), {});
  const pkgVersion = pkg.version || null;
  const branch = git(['rev-parse', '--abbrev-ref', 'HEAD'], { allowFail: true }) || '(detached)';
  const head = git(['rev-parse', 'HEAD'], { allowFail: true }) || '(unknown)';
  const nodeVersion = process.version;

  // 线上探测只做一次（除 --no-online）
  let online = null;
  let onlineMismatches = [];
  if (onlineEnabled) {
    try {
      online = await probeOnline(url, { version: pkgVersion || snapshot?.version || null });
      if (snapshot) onlineMismatches = compareOnlineToSnapshot(online, snapshot);
    } catch (e) {
      online = { error: String(e.message || e), http_status: 0, pages: {}, url };
    }
  }

  const add = (r) => {
    if (!r.phases.some((p) => phaseSet.has(p))) return;
    results.push({
      owner: 'R-BUILD',
      blocking: true,
      ...r,
    });
  };

  // ══════════════ 自动项 ══════════════
  add({
    id: 'ENV-01',
    phases: ['pre-24h', 'pre-1h', 'during', 'post-1h'],
    blocking: false,
    title: 'Node 版本 >= 18（可运行本脚本）',
    detail: `${nodeVersion} · repo=${ROOT}`,
    run: () => {
      const major = Number(String(nodeVersion).replace(/^v/, '').split('.')[0]);
      return { status: major >= 18 ? 'PASS' : 'FAIL', detail: `${nodeVersion}` };
    },
  });

  add({
    id: 'REPO-01',
    phases: ['pre-24h', 'pre-1h', 'during', 'post-1h'],
    title: 'Git 仓库/分支/HEAD 可读并留档',
    detail: `${branch} @ ${head}`,
    run: () => {
      const ok = !!head && head !== '(unknown)';
      return { status: ok ? 'PASS' : 'FAIL', detail: `branch=${branch} head=${head.slice(0, 12)}` };
    },
  });

  add({
    id: 'REPO-02',
    phases: ['pre-24h', 'pre-1h', 'during', 'post-1h'],
    title: '工作区干净（git status --porcelain 为空）',
    detail: '',
    run: () => {
      const out = git(['status', '--porcelain'], { allowFail: true });
      if (!out) return { status: 'PASS', detail: '工作区无未提交/未跟踪改动' };
      const items = out.split('\n').filter(Boolean);
      return {
        status: 'FAIL',
        detail: `${items.length} 项未提交/未跟踪：${items.slice(0, 5).join('; ')}${items.length > 5 ? ' …' : ''}`,
      };
    },
  });

  add({
    id: 'REPO-03',
    phases: ['pre-24h', 'pre-1h'],
    title: '源码基线与快照记录一致（source_main 是当前 HEAD 祖先）',
    detail: '',
    run: () => {
      if (!snapshot?.source?.source_main) {
        return { status: 'SKIP', detail: '未提供快照（--snapshot），无法比对源码基线' };
      }
      const src = snapshot.source.source_main;
      const r = run('git', ['merge-base', '--is-ancestor', src, 'HEAD'], { cwd: ROOT });
      if (r.status === 0) {
        return { status: 'PASS', detail: `source_main=${src.slice(0, 12)} 是 HEAD 祖先（HEAD=${head.slice(0, 12)}）` };
      }
      return {
        status: 'FAIL',
        blocking: false,
        detail: `source_main=${src.slice(0, 12)} 不是 HEAD=${head.slice(0, 12)} 的祖先（分支可能不同基线）`,
      };
    },
  });

  add({
    id: 'SECRETS-01',
    phases: ['pre-24h', 'pre-1h'],
    title: '密钥/隐私扫描：无 token、keystore、私钥、.publish-token 入库',
    detail: '',
    run: () => {
      const { scanned, hits } = scanSecrets();
      if (hits.length === 0) return { status: 'PASS', detail: `扫描 ${scanned} 个文件，0 处命中` };
      return { status: 'FAIL', detail: `${hits.length} 处命中：${hits.slice(0, 6).join('; ')}` };
    },
  });

  add({
    id: 'VERSION-01',
    phases: ['pre-24h', 'pre-1h', 'during', 'post-1h'],
    title: '版本号一致：package.json 版本 = 快照/期望版本；legal-config 读取 package.json',
    detail: '',
    run: () => {
      const expected = snapshot?.version || opts.expectVersion || null;
      const legal = fs.existsSync(path.join(ROOT, 'src/legal-config.js'))
        ? fs.readFileSync(path.join(ROOT, 'src/legal-config.js'), 'utf8')
        : '';
      const readsPkg = /pkg\.version/.test(legal);
      if (!pkgVersion) return { status: 'FAIL', detail: 'package.json 缺少 version' };
      if (expected && pkgVersion !== expected) {
        return { status: 'FAIL', detail: `package.json=${pkgVersion} 期望=${expected}` };
      }
      if (!readsPkg) return { status: 'FAIL', detail: 'src/legal-config.js 未读取 pkg.version' };
      return {
        status: 'PASS',
        detail: `package.json=${pkgVersion}${expected ? ` = 快照 ${expected}` : ''}；legal-config 读取 pkg.version；app-version.json 为 Android 旧包（R-18-04）`,
      };
    },
  });

  add({
    id: 'SYNTAX-01',
    phases: ['pre-24h', 'pre-1h'],
    title: '语法校验：node --check 全部 src/*.js',
    detail: '',
    run: () => {
      const files = fs
        .readdirSync(path.join(ROOT, 'src'))
        .filter((f) => f.endsWith('.js'))
        .sort();
      const bad = [];
      for (const f of files) {
        const r = run(process.execPath, ['--check', path.join(ROOT, 'src', f)], { timeout: 30000 });
        if (r.status !== 0) bad.push(`${f}: ${(r.stderr || r.stdout).trim().split('\n')[0]}`);
      }
      if (bad.length) return { status: 'FAIL', detail: `${bad.length}/${files.length} 失败：${bad.slice(0, 5).join('; ')}` };
      return { status: 'PASS', detail: `${files.length} 个 src/*.js 全部通过 node --check` };
    },
  });

  add({
    id: 'CONTENT-01',
    phases: ['pre-24h', 'pre-1h'],
    title: '内容校验：validate-content ERROR 0（WARN 记录）',
    detail: '',
    run: () => {
      const r = run(process.execPath, ['scripts/validate-content.mjs'], { timeout: 120000 });
      const text = `${r.stdout}\n${r.stderr}`;
      const summary = (text.match(/汇总：.*/) || text.match(/ERROR \d+.*WARN \d+/g) || ['']).pop() || '';
      const ok = r.status === 0 && /ERROR 0/.test(text);
      return {
        status: ok ? 'PASS' : 'FAIL',
        detail: ok ? summary.trim() : `退出码 ${r.status}；${summary.trim() || text.trim().slice(-180)}`,
      };
    },
  });

  add({
    id: 'TESTS-01',
    phases: ['pre-24h', 'pre-1h'],
    title: '回归门禁：test-* + check-chain 全过（FAIL 0）',
    detail: '',
    run: () => {
      if (skipTests) {
        return { status: 'SKIP', detail: '按 --skip-tests 跳过；24h 内必须至少完整跑过一次' };
      }
      const failed = [];
      const summaries = [];
      for (const script of TEST_SCRIPTS) {
        const sp = path.join(ROOT, 'scripts', script);
        if (!fs.existsSync(sp)) {
          failed.push(`${script}（脚本缺失）`);
          continue;
        }
        const r = run(process.execPath, [sp], { timeout: 120000 });
        const out = `${r.stdout}\n${r.stderr}`.trim();
        const last = out.split('\n').filter(Boolean).pop() || '';
        const failCount = (out.match(/FAIL\s+([1-9]\d*)/) || [])[1];
        const ok = r.status === 0 && !failCount;
        if (!ok) failed.push(`${script}（exit=${r.status}${failCount ? ` FAIL=${failCount}` : ''}）`);
        else summaries.push(`${script.replace(/\.mjs$/, '').replace(/^test-/, '')}=${last.replace(/^=+\s*/, '').replace(/\s*=+$/, '').slice(0, 30)}`);
      }
      if (failed.length) {
        return { status: 'FAIL', detail: `${failed.length}/${TEST_SCRIPTS.length} 失败：${failed.join('; ')}` };
      }
      return { status: 'PASS', detail: `${TEST_SCRIPTS.length}/${TEST_SCRIPTS.length} 全过（${summaries.slice(0, 6).join(' | ')} …）` };
    },
  });

  add({
    id: 'PACKAGING-01',
    phases: ['pre-24h'],
    title: '包装自检：check-w5-packaging.py 禁用词/旧数字/截图存在性',
    detail: '',
    run: () => {
      const py = path.join(ROOT, 'docs/review/P-20/tools/check-w5-packaging.py');
      if (!fs.existsSync(py)) return { status: 'SKIP', detail: '脚本不存在（可能未合入）' };
      const bin = ['python3', 'python'].find((b) => run(b, ['--version'], { timeout: 10000 }).status === 0);
      if (!bin) return { status: 'SKIP', detail: '环境无 python3/python' };
      const r = run(bin, [py], { timeout: 120000 });
      const last = `${r.stdout}\n${r.stderr}`.trim().split('\n').filter(Boolean).slice(-2).join(' | ');
      const ok = r.status === 0 && /issues:\s*0/.test(`${r.stdout}\n${r.stderr}`);
      return { status: ok ? 'PASS' : 'FAIL', detail: last || `退出码 ${r.status}` };
    },
  });

  add({
    id: 'RIGHTS-01',
    phases: ['pre-24h', 'pre-1h'],
    blocking: true,
    title: '发布树不含未授权音频：8 首 BGM + tiyuan-01 + intro-a/b-full（intro-amb 保留）',
    detail: '',
    run: () => {
      const tree = opts['publish-tree']
        ? path.resolve(ROOT, opts['publish-tree'])
        : path.resolve(ROOT, '..', '.publish-tree');
      const dirs = [];
      if (fs.existsSync(tree)) dirs.push({ label: tree, abs: tree, prefix: '' });
      const share = path.join(ROOT, 'dist-share');
      if (fs.existsSync(share)) dirs.push({ label: 'dist-share', abs: share, prefix: 'dist-share/' });
      if (!dirs.length) {
        return {
          status: 'SKIP',
          detail: `未找到发布树目录 ${tree}（也无 dist-share）；须在 lead 完整工作区重建发布前复跑`,
        };
      }
      const found = [];
      for (const d of dirs) {
        for (const rel of FORBIDDEN_PUBLISH_AUDIO) {
          if (fs.existsSync(path.join(d.abs, rel))) found.push(`${d.prefix}${rel}`);
        }
      }
      if (found.length) {
        return {
          status: 'FAIL',
          detail: `发布树含 ${found.length} 个未授权音频（P0-2，须从发布树移除后重建）：${found.join('；')}`,
        };
      }
      return {
        status: 'PASS',
        detail: `已检查 ${dirs.map((d) => d.label).join(' / ')}：不含 ${FORBIDDEN_PUBLISH_AUDIO.length} 个未授权音频；intro-amb 保留`,
      };
    },
  });

  let distInfo = null;
  add({
    id: 'DIST-01',
    phases: ['pre-24h', 'pre-1h'],
    title: '构建产物就绪：dist 首页/hash 资源/关键子页齐全（需 lead 完整工作区）',
    detail: '',
    run: () => {
      const distIndex = path.join(ROOT, 'dist/index.html');
      const publicDir = path.join(ROOT, 'public');
      if (!fs.existsSync(distIndex) || !fs.existsSync(publicDir)) {
        const missing = [];
        if (!fs.existsSync(distIndex)) missing.push('dist/index.html');
        if (!fs.existsSync(publicDir)) missing.push('public/');
        return {
          status: 'SKIP',
          detail: `轻量 clone 缺少 ${missing.join(' / ')}（无素材与构建产物）；不算通过，须在 lead 完整工作区跑 \`npm run build:all\` 后复跑本项`,
        };
      }
      const html = fs.readFileSync(distIndex, 'utf8');
      const refs = [...html.matchAll(/(?:src|href)="\.\/assets\/([^"]+)"/g)].map((m) => m[1]);
      const missing = refs.filter((rel) => !fs.existsSync(path.join(ROOT, 'dist/assets', rel)));
      for (const f of [
        'dist/scenes.js',
        'dist/scenes.html',
        'dist/shijing.js',
        'dist/shijing.html',
        'dist/backhill.html',
        'dist/backhill.js',
        'dist/yujian.js',
        'dist/yujian.html',
        'dist/dungeon.html',
        'dist/panorama.html',
      ]) {
        if (!fs.existsSync(path.join(ROOT, f))) missing.push(f);
      }
      let detail = `dist/index.html 引用 ${refs.length} 个资源`;
      if (fs.existsSync(path.join(ROOT, 'dist/scenes.js'))) {
        const buf = fs.readFileSync(path.join(ROOT, 'dist/scenes.js'));
        const h = crypto.createHash('sha1').update(buf).digest('hex');
        distInfo = { scenes_sha1: h, scenes_sha1_10: h.slice(0, 10), scenes_bytes: buf.length };
        detail += `；dist/scenes.js sha1[10]=${h.slice(0, 10)} (${buf.length} B)`;
      }
      if (missing.length) {
        return { status: 'FAIL', detail: `缺失 ${missing.length} 项：${missing.slice(0, 6).join(', ')}` };
      }
      return { status: 'PASS', detail };
    },
  });

  add({
    id: 'PUBLISH-01',
    phases: ['pre-24h', 'pre-1h'],
    title: '发布链静态检查：publish.sh 锁/无硬编码 token；回滚脚本与发布日脚本存在；发布锁空闲',
    detail: '',
    run: () => {
      const pub = path.join(ROOT, 'scripts/publish.sh');
      if (!fs.existsSync(pub)) return { status: 'FAIL', detail: 'scripts/publish.sh 不存在' };
      const text = fs.readFileSync(pub, 'utf8');
      const missing = [];
      if (!text.includes('.publish.lock')) missing.push('并发锁 .publish.lock');
      if (!text.includes('GIT_TERMINAL_PROMPT=0')) missing.push('GIT_TERMINAL_PROMPT=0');
      if (!text.includes('dist/index.html')) missing.push('同步 dist/index.html');
      for (const f of ['scripts/rollback-publish.mjs', 'scripts/release-day-check.mjs']) {
        if (!fs.existsSync(path.join(ROOT, f))) missing.push(f);
      }
      if (missing.length) return { status: 'FAIL', detail: `缺少：${missing.join('、')}` };
      const lock = path.resolve(ROOT, '..', '.publish.lock');
      if (fs.existsSync(lock)) {
        const age = Math.floor((Date.now() - fs.statSync(lock).mtimeMs) / 1000);
        if (age < 600) return { status: 'FAIL', detail: `发布锁正在被占用（${age}s < 600s）：${lock}` };
        return { status: 'FAIL', blocking: false, detail: `发现旧发布锁（${age}s > 600s），publish.sh 会自动清理；确认无人正在发布` };
      }
      return { status: 'PASS', detail: 'publish.sh 关键约束齐全；回滚/发布日脚本存在；无发布锁占用' };
    },
  });

  add({
    id: 'ROLLBACK-01',
    phases: ['pre-24h', 'pre-1h'],
    title: '回滚快照有效：源码/发布树 head+previous/线上 hash 齐全且未过期',
    detail: '',
    run: () => {
      if (!snapshotFile || !snapshot) {
        return { status: 'FAIL', detail: '未找到发布快照；先跑 `node scripts/rollback-publish.mjs snapshot --out ...`' };
      }
      const need = [
        ['version', snapshot.version],
        ['source.source_main', snapshot.source?.source_main],
        ['release_tree.head', snapshot.release_tree?.head],
        ['release_tree.previous', snapshot.release_tree?.previous],
        ['online.index_js', snapshot.online?.index_js],
        ['online.scenes_js.sha1', snapshot.online?.scenes_js?.sha1],
      ];
      const missing = need.filter(([, v]) => !v).map(([k]) => k);
      if (missing.length) return { status: 'FAIL', detail: `快照缺字段：${missing.join(', ')}` };
      if (snapshot.release_tree.head === snapshot.release_tree.previous) {
        return { status: 'FAIL', detail: '快照 head 与 previous 相同，无上一发布树可回滚' };
      }
      const ageH = (Date.now() - new Date(snapshot.recorded_at).getTime()) / 3600000;
      if (ageH > 24) {
        return {
          status: 'FAIL',
          blocking: false,
          detail: `快照已 ${ageH.toFixed(1)}h 未更新（>24h）：发布前请重录 \`snapshot\``,
        };
      }
      return {
        status: 'PASS',
        detail: `${path.relative(ROOT, snapshotFile)} · head=${snapshot.release_tree.head.slice(0, 8)} previous=${snapshot.release_tree.previous.slice(0, 8)} · ${ageH.toFixed(2)}h 前`,
      };
    },
  });

  add({
    id: 'ONLINE-01',
    phases: ['pre-24h', 'pre-1h', 'during', 'post-1h'],
    title: '线上健康与一致性：首页/资源/关键 JS sha1/子页 200；版本一致；与快照逐项一致',
    detail: '',
    run: () => {
      if (!onlineEnabled) return { status: 'SKIP', detail: '按 --no-online 跳过' };
      if (!online || online.error) {
        return { status: 'FAIL', detail: `探测失败：${online?.error || 'unknown'}` };
      }
      const problems = [];
      if (online.http_status !== 200) problems.push(`首页 HTTP ${online.http_status}`);
      if (!/cloudflare/i.test(online.server || '')) problems.push(`server=${online.server || '-'}（非 cloudflare）`);
      if (!online.index_js || online.index_js_status !== 200) problems.push(`index JS ${online.index_js || '缺失'} status=${online.index_js_status}`);
      if (!online.index_css || online.index_css_status !== 200) problems.push(`index CSS ${online.index_css || '缺失'} status=${online.index_css_status}`);
      if (online.version_match === false) problems.push(`index JS 未包含版本 ${online.expected_version}`);
      for (const key of ['scenes_js', 'shijing_js', 'yujian_js']) {
        const v = online[key];
        if (!v || v.status !== 200 || v.bytes < 1000 || v.looks_html) {
          problems.push(`${key} status=${v?.status} bytes=${v?.bytes} html=${v?.looks_html}`);
        }
      }
      for (const [page, v] of Object.entries(online.pages || {})) {
        if (!v || v.status !== 200 || !v.looks_html || v.same_as_home) {
          problems.push(`${page} status=${v?.status} html=${v?.looks_html} sameAsHome=${v?.same_as_home}`);
        }
      }
      if (snapshot) {
        const bad = onlineMismatches.filter((m) => !m.ok);
        if (bad.length) {
          problems.push(
            `与快照不一致 ${bad.length} 项：${bad.slice(0, 5).map((m) => `${m.name}(${String(m.actual).slice(0, 12)}≠${String(m.expected).slice(0, 12)})`).join('; ')}`,
          );
        }
      }
      if (problems.length) return { status: 'FAIL', detail: problems.join('；') };
      const hashes = `scenes=${online.scenes_js.sha1_10} shijing=${online.shijing_js.sha1_10} yujian=${online.yujian_js.sha1_10}`;
      return {
        status: 'PASS',
        detail: `${online.url} HTTP 200 · ${online.index_js} v${online.expected_version} · ${hashes}${snapshot ? ' · 与快照一致' : ' · 未提供快照（未比对 hash）'}`,
      };
    },
  });

  add({
    id: 'ONLINE-02',
    phases: ['during', 'post-1h'],
    title: '线上 /scenes.js 与本地 dist/scenes.js 逐字节一致（需 lead 完整工作区）',
    detail: '',
    run: () => {
      if (!onlineEnabled) return { status: 'SKIP', detail: '按 --no-online 跳过' };
      const localDist = path.join(ROOT, 'dist/scenes.js');
      if (!fs.existsSync(localDist)) {
        return { status: 'SKIP', detail: '轻量 clone 无 dist/scenes.js；须在 lead 完整工作区复跑' };
      }
      const h = crypto.createHash('sha1').update(fs.readFileSync(localDist)).digest('hex');
      const live = online?.scenes_js?.sha1 || null;
      if (!live) return { status: 'FAIL', detail: '线上 scenes.js 不可读' };
      if (h !== live) return { status: 'FAIL', detail: `本地 ${h.slice(0, 10)} ≠ 线上 ${live.slice(0, 10)}` };
      return { status: 'PASS', detail: `本地/线上 scenes.js 一致 sha1[10]=${h.slice(0, 10)}` };
    },
  });

  // 执行自动项（按登记顺序）
  for (const item of results) {
    if (typeof item.run !== 'function') continue;
    try {
      const res = await item.run();
      item.status = res.status;
      item.detail = res.detail;
      if (res.blocking === false) item.blocking = false;
    } catch (e) {
      item.status = 'FAIL';
      item.detail = `执行异常：${String(e.message || e)}`;
    }
    delete item.run;
  }

  // 手填项
  for (const item of MANUAL_ITEMS) {
    if (!phaseSet.has(item.phase)) continue;
    let status = 'MANUAL';
    let note = '';
    const raw = manualMap[item.id];
    if (raw === true) status = 'PASS';
    else if (typeof raw === 'string') {
      if (['PASS', 'FAIL', 'N/A'].includes(raw)) status = raw;
      else note = raw;
    } else if (raw && typeof raw === 'object') {
      status = ['PASS', 'FAIL', 'N/A'].includes(raw.status) ? raw.status : 'MANUAL';
      note = [raw.owner ? `owner=${raw.owner}` : '', raw.note || ''].filter(Boolean).join('; ');
    }
    manualResults.push({ ...item, status, note });
  }

  // 汇总
  const count = (arr, fn) => arr.filter(fn).length;
  const autoPass = count(results, (r) => r.status === 'PASS');
  const autoFailBlocking = count(results, (r) => r.status === 'FAIL' && r.blocking);
  const autoFailAdvisory = count(results, (r) => r.status === 'FAIL' && !r.blocking);
  const autoSkip = count(results, (r) => r.status === 'SKIP');
  const manPass = count(manualResults, (r) => r.status === 'PASS');
  const manFail = count(manualResults, (r) => r.status === 'FAIL');
  const manNa = count(manualResults, (r) => r.status === 'N/A');
  const manPending = count(manualResults, (r) => r.status === 'MANUAL');
  const blockingFail = autoFailBlocking + count(manualResults, (r) => r.status === 'FAIL' && r.blocking);
  const strictFailures =
    blockingFail +
    autoFailAdvisory +
    autoSkip +
    manPending +
    count(manualResults, (r) => r.status === 'FAIL' && !r.blocking);
  const exitCode = blockingFail > 0 || (strict && strictFailures > 0) ? 1 : 0;

  const report = {
    schema: 'lingxu.release-day-check.v1',
    generated_at: startedAt.toISOString(),
    phase: phaseArg,
    phases: activePhases,
    strict,
    env: {
      repo: ROOT,
      branch,
      head,
      node: nodeVersion,
      package_version: pkgVersion,
      online_url: url,
      snapshot: snapshotFile ? path.relative(ROOT, snapshotFile) : null,
      manual: opts.manual ? path.resolve(ROOT, opts.manual) : null,
    },
    summary: {
      auto: { pass: autoPass, fail_blocking: autoFailBlocking, fail_advisory: autoFailAdvisory, skip: autoSkip, total: results.length },
      manual: { pass: manPass, fail: manFail, na: manNa, pending: manPending, total: manualResults.length },
      blocking_fail: blockingFail,
      strict_failures: strictFailures,
      exit_code: exitCode,
    },
    auto: results,
    manual: manualResults,
    failure_semantics: {
      PASS: '自动验证通过 / 手填已确认',
      FAIL_BLOCKING: '★ 阻断：不得发布或公告；已上线按 ROLLBACK-PLAYBOOK R3/R4 处理',
      WARN_ADVISORY: '非 ★ 失败：记录并由 lead 决定是否放行',
      SKIP: '环境缺少前置，不算通过；须在 lead 完整工作区复跑（--strict 下失败）',
      MANUAL: '待责任人确认；发布前必须勾选（--strict 下失败）',
      'N/A': '不适用（写明原因），不算失败',
    },
  };

  // ── 输出 ──
  const statusTag = (st, blocking) => {
    if (st === 'FAIL' && !blocking) return 'WARN';
    return st;
  };
  const displayPhase = (r) =>
    phaseArg === 'all' ? r.phases[0] : r.phases.find((p) => phaseSet.has(p)) || r.phases[0];
  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`灵墟 W6-11 发布日检查（P-29 可执行版）· ${startedAt.toISOString()}`);
    console.log(`仓库: ${branch} @ ${head.slice(0, 12)} · Node ${nodeVersion} · 阶段: ${phaseArg} · strict=${strict}`);
    console.log(`线上: ${url} · 快照: ${snapshotFile ? path.relative(ROOT, snapshotFile) : '(无)'}`);
    console.log('');
    console.log('── 自动项 ──');
    for (const r of results) {
      const tag = statusTag(r.status, r.blocking);
      const mark = r.blocking ? '★' : ' ';
      console.log(`[${tag.padEnd(6)}] ${PHASE_LABEL[displayPhase(r)] || displayPhase(r)} · ${r.id} ${mark} ${r.title}`);
      if (r.detail) console.log(`         ${r.detail}`);
    }
    console.log('');
    console.log('── 手填项（负责人占位 / 验证命令或观察点 / 不通过动作）──');
    for (const r of manualResults) {
      const mark = r.blocking ? '★' : ' ';
      console.log(`[${r.status.padEnd(6)}] ${PHASE_LABEL[r.phase]} · ${r.id} ${mark} ${r.title}`);
      console.log(`         负责人: ${r.owner} · ${r.ref} · 验证/观察: ${r.verify} · 不通过: ${r.onFail}${r.note ? ` · 备注: ${r.note}` : ''}`);
    }
    console.log('');
    console.log(
      `汇总: 自动 PASS=${autoPass} FAIL(阻断)=${autoFailBlocking} WARN(非阻断)=${autoFailAdvisory} SKIP=${autoSkip} / ${results.length}；手填 PASS=${manPass} FAIL=${manFail} N/A=${manNa} MANUAL=${manPending} / ${manualResults.length}`,
    );
    console.log('失败项语义：FAIL(★)=阻断不得发布/公告，已上线走回滚；WARN=记录由 lead 定；SKIP=不算通过，须完整工作区复跑；MANUAL=待责任人勾选；--strict 下 SKIP/未勾选 MANUAL/非阻断 FAIL 均视为不通过。');
    if (exitCode === 0) {
      console.log(strict ? '判定：STRICT PASS（无阻断 FAIL，且无 SKIP/未勾选手填）' : '判定：可继续（无阻断 FAIL；注意仍有 SKIP/MANUAL 需人工完成）');
    } else {
      const reasons = [];
      if (blockingFail) reasons.push(`阻断 FAIL ${blockingFail} 项`);
      if (strict && strictFailures) reasons.push(`strict 未满足 ${strictFailures} 项（SKIP/非阻断/未勾选手填）`);
      console.log(`判定：No-Go / 不可发布（${reasons.join('；')}）`);
    }
  }

  if (opts.md) {
    const mdPath = path.resolve(ROOT, opts.md);
    const L = [];
    L.push('# 灵墟 W6-11 发布日检查报告（脚本生成）');
    L.push('');
    L.push(`- 生成时间：${report.generated_at}`);
    L.push(`- 阶段：\`${phaseArg}\` · strict=\`${strict}\``);
    L.push(`- 仓库：\`${branch}\` @ \`${head}\``);
    L.push(`- 版本：\`${pkgVersion}\` · Node ${nodeVersion}`);
    L.push(`- 线上：${url}`);
    L.push(`- 快照：${report.env.snapshot ? `\`${report.env.snapshot}\`` : '（无）'}`);
    L.push('');
    L.push('## 汇总');
    L.push('');
    L.push(`- 自动项：PASS ${autoPass} / FAIL(阻断) ${autoFailBlocking} / WARN(非阻断) ${autoFailAdvisory} / SKIP ${autoSkip} / 共 ${results.length}`);
    L.push(`- 手填项：PASS ${manPass} / FAIL ${manFail} / N/A ${manNa} / MANUAL ${manPending} / 共 ${manualResults.length}`);
    L.push(`- 退出码：**${exitCode}**（0=可继续；1=阻断或 strict 不通过）`);
    L.push('');
    L.push('### 失败项语义');
    L.push('');
    L.push('| 状态 | 语义 |');
    L.push('|---|---|');
    for (const [k, v] of Object.entries(report.failure_semantics)) L.push(`| ${k} | ${v} |`);
    L.push('');
    L.push('## 自动项');
    L.push('');
    L.push('| 阶段 | 编号 | 级别 | 状态 | 检查项 | 责任人 | 证据/原因 |');
    L.push('|---|---|---|---|---|---|---|');
    for (const r of results) {
      const tag = statusTag(r.status, r.blocking);
      L.push(
        `| ${PHASE_LABEL[displayPhase(r)]} | ${r.id} | ${r.blocking ? '★' : '—'} | ${tag} | ${r.title} | ${r.owner} | ${String(r.detail || '').replace(/\|/g, '\\|')} |`,
      );
    }
    L.push('');
    L.push('## 手填项');
    L.push('');
    L.push('| 阶段 | 编号 | 级别 | 状态 | 检查项 | 负责人 | 验证命令/观察点 | 不通过动作 |');
    L.push('|---|---|---|---|---|---|---|---|');
    for (const r of manualResults) {
      L.push(
        `| ${PHASE_LABEL[r.phase]} | ${r.id} | ${r.blocking ? '★' : '—'} | ${r.status} | ${r.title} | ${r.owner} | ${r.verify.replace(/\|/g, '\\|')} | ${r.onFail.replace(/\|/g, '\\|')} |`,
      );
    }
    L.push('');
    L.push('> 手填项默认 `MANUAL`，发布前由责任人逐项确认；可用 `--manual <json>` 回填（格式见脚本头注释）。');
    L.push('');
    fs.mkdirSync(path.dirname(mdPath), { recursive: true });
    fs.writeFileSync(mdPath, `${L.join('\n')}\n`, 'utf8');
    if (!opts.json) console.log(`已写入 Markdown：${path.relative(ROOT, mdPath)}`);
  }

  process.exit(exitCode);
}

main().catch((e) => {
  console.error(`运行失败：${sanitizeUrl(String(e.message || e))}`);
  process.exit(2);
});
