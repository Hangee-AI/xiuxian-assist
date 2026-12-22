/* R-26 F-01 · 浏览器可执行文件查找（Chrome / Chromium / Edge 通用）
 *
 * 优先级：
 *   1. 调用方显式传入（--browser <path>）
 *   2. 环境变量 LX_BROWSER → CHROME_BIN → CHROME_PATH
 *   3. 当前平台的常见安装路径（Linux / macOS / Windows：Chrome 与 Edge 都找）
 * 返回空串表示没找到；调用方负责打印提示并退出（提示文案见 docs/handoff/TEST_ENV.md）。
 */
import fs from 'node:fs';
import path from 'node:path';

export function browserCandidates(platform = process.platform, env = process.env) {
  if (platform === 'win32') {
    const pf = env.PROGRAMFILES || 'C:\\Program Files';
    const pf86 = env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
    const local = env.LOCALAPPDATA || '';
    return [
      path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      local && path.join(local, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      local && path.join(local, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    ].filter(Boolean);
  }
  if (platform === 'darwin') {
    return [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
    ];
  }
  return [
    '/usr/local/bin/chromium',
    '/usr/local/bin/chromium-browser',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/opt/google/chrome/chrome',
  ];
}

export function resolveBrowser(explicit = '', opts = {}) {
  const exists = opts.exists || fs.existsSync;
  const env = opts.env || process.env;
  const platform = opts.platform || process.platform;
  const list = [explicit, env.LX_BROWSER, env.CHROME_BIN, env.CHROME_PATH, ...browserCandidates(platform, env)].filter(Boolean);
  for (const p of list) {
    try { if (exists(p)) return p; } catch { /* ignore */ }
  }
  // 环境变量里可能写的是命令名（如 google-chrome / msedge），交给 PATH 解析：原样返回第一个显式值
  const named = [explicit, env.LX_BROWSER, env.CHROME_BIN, env.CHROME_PATH].find((v) => v && !/[\\/]/.test(v));
  return named || '';
}

export const BROWSER_HINT = '找不到 Chrome/Chromium/Edge。请设置环境变量 CHROME_BIN 或 CHROME_PATH 指向浏览器可执行文件，或加 --browser <path>；说明见 docs/handoff/TEST_ENV.md。';