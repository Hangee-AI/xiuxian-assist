/* 《灵墟》Electron 桌面壳（Windows 10/11 x64 优先）
 *
 * 职责：
 *   1. 用自定义 app:// 协议把 dist/ 当站点喂给渲染进程（见 docs/DESKTOP.md §5）
 *   2. 单实例、窗口尺寸、全屏、外链交给系统浏览器、禁新窗口、精简菜单
 *   3. 存档（localStorage / IndexedDB）固定落在 userData：%APPDATA%\LingXu
 *
 * 安全基线：contextIsolation=true、nodeIntegration=false、sandbox=true、
 * webSecurity 保持默认 true（本文件不出现 webSecurity:false）。
 */
'use strict';

const {
  app, BrowserWindow, Menu, clipboard, dialog, ipcMain, protocol, session, shell,
} = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');

const APP_SCHEME = 'app';
const APP_HOST = 'lingxu';
const START_URL = `${APP_SCHEME}://${APP_HOST}/index.html`;

// 存档位置固定，不跟 productName 走；卸载时不删，重装仍能续上命簿。
const USER_DATA_DIR = path.join(app.getPath('appData'), 'LingXu');
app.setPath('userData', USER_DATA_DIR);

// dist 在仓库根（开发时）或 app.asar 内（打包后），app.getAppPath() 两种都指得到。
const DIST_DIR = path.join(app.getAppPath(), 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.wasm': 'application/wasm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.ply': 'application/octet-stream',
  '.spz': 'application/octet-stream',
};

let mainWindow = null;

function contentType(file) {
  return MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
}

// URL 路径 → dist 内的绝对路径；越界（../、绝对路径注入）返回 null。
function resolveDistPath(urlPath) {
  let rel;
  try {
    rel = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  rel = rel.replace(/^[/\\]+/, '');
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  const full = path.resolve(DIST_DIR, rel);
  if (full !== DIST_DIR && !full.startsWith(DIST_DIR + path.sep)) return null;
  return full;
}

// bytes=start-end / bytes=start- / bytes=-suffix；不合法或整段返回 null。
function parseRange(header, size) {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header).trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  let start;
  let end;
  if (m[1] === '') {
    const suffix = Number(m[2]);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(size - suffix, 0);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  if (start < 0 || start > end || start >= size) return null;
  return { start, end };
}

function notFound(message) {
  return new Response(message, {
    status: 404,
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}

async function handleAppRequest(request) {
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return new Response('bad request', { status: 400 });
  }
  if (url.host !== APP_HOST) return notFound('unknown host');

  const file = resolveDistPath(url.pathname);
  if (!file) return new Response('forbidden', { status: 403 });

  let target = file;
  let stat;
  try {
    stat = await fs.promises.stat(target);
    if (stat.isDirectory()) {
      target = path.join(target, 'index.html');
      stat = await fs.promises.stat(target);
    }
  } catch {
    return notFound('not found');
  }
  if (!stat.isFile()) return notFound('not found');

  const type = contentType(target);
  // 统一 no-cache：整包升级后页面与素材同名替换，不希望读旧缓存。
  const baseHeaders = {
    'content-type': type,
    'accept-ranges': 'bytes',
    'cache-control': 'no-cache',
  };

  if (request.method === 'HEAD') {
    return new Response(null, {
      status: 200,
      headers: { ...baseHeaders, 'content-length': String(stat.size) },
    });
  }

  const range = parseRange(request.headers.get('range'), stat.size);
  if (range) {
    const stream = fs.createReadStream(target, { start: range.start, end: range.end });
    return new Response(Readable.toWeb(stream), {
      status: 206,
      headers: {
        ...baseHeaders,
        'content-length': String(range.end - range.start + 1),
        'content-range': `bytes ${range.start}-${range.end}/${stat.size}`,
      },
    });
  }

  const stream = fs.createReadStream(target);
  return new Response(Readable.toWeb(stream), {
    status: 200,
    headers: { ...baseHeaders, 'content-length': String(stat.size) },
  });
}

function openExternal(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol === 'http:' || u.protocol === 'https:' || u.protocol === 'mailto:') {
      shell.openExternal(rawUrl);
    }
  } catch {
    /* 非法 URL 直接丢 */
  }
}

function toggleFullScreen() {
  if (!mainWindow) return;
  mainWindow.setFullScreen(!mainWindow.isFullScreen());
}

function showAbout() {
  const detail = [
    `版本 ${app.getVersion()}`,
    `Electron ${process.versions.electron}`,
    `Chromium ${process.versions.chrome}`,
    `存档 ${USER_DATA_DIR}`,
  ].join('\n');
  const options = {
    type: 'info',
    title: '关于灵墟',
    message: '灵墟 · 修仙人生',
    detail,
    buttons: ['知道了'],
    noLink: true,
  };
  if (mainWindow) dialog.showMessageBox(mainWindow, options);
  else dialog.showMessageBox(options);
}

function buildMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    {
      label: '游戏',
      submenu: [
        { label: '全屏切换', accelerator: 'F11', click: toggleFullScreen },
        { label: '重新载入', accelerator: 'CmdOrCtrl+R', click: () => mainWindow && mainWindow.reload() },
        { type: 'separator' },
        { label: '退出', accelerator: isMac ? 'Cmd+Q' : 'Alt+F4', role: 'quit' },
      ],
    },
    {
      label: '存档',
      submenu: [
        { label: '打开存档文件夹', click: () => openSaveFolder() },
        { label: '复制存档路径', click: () => clipboard.writeText(USER_DATA_DIR) },
      ],
    },
    {
      label: '帮助',
      submenu: [
        { label: '关于灵墟', click: showAbout },
        ...(app.isPackaged ? [] : [
          { type: 'separator' },
          { label: '开发者工具', accelerator: 'CmdOrCtrl+Shift+I', click: () => mainWindow && mainWindow.webContents.toggleDevTools() },
        ]),
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function openSaveFolder() {
  try {
    await fs.promises.mkdir(USER_DATA_DIR, { recursive: true });
    const err = await shell.openPath(USER_DATA_DIR);
    return err ? { ok: false, error: err } : { ok: true, path: USER_DATA_DIR };
  } catch (error) {
    return { ok: false, error: String(error && error.message ? error.message : error) };
  }
}

function registerIpc() {
  ipcMain.handle('lingxu:app-info', () => ({
    version: app.getVersion(),
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    platform: process.platform,
    savePath: USER_DATA_DIR,
    packaged: app.isPackaged,
  }));
  ipcMain.handle('lingxu:save-path', () => USER_DATA_DIR);
  ipcMain.handle('lingxu:open-save-folder', () => openSaveFolder());
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#05060a',
    title: '灵墟',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false,
      spellcheck: false,
      backgroundThrottling: false,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });

  // 渲染进程内的所有跳转都在这里收口：站外一律交给系统浏览器。
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(`${APP_SCHEME}://`)) {
      event.preventDefault();
      openExternal(url);
    }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-attach-webview', (event) => event.preventDefault());

  mainWindow.loadURL(START_URL).catch((error) => {
    dialog.showErrorBox('灵墟启动失败', [
      '读不到本地页面。请确认 dist/index.html 已构建（npm run build）。',
      `dist: ${DIST_DIR}`,
      String(error && error.message ? error.message : error),
    ].join('\n'));
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  // 必须在 ready 之前声明：standard+secure 让 ES module / fetch / worker 正常工作。
  protocol.registerSchemesAsPrivileged([{
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
      codeCache: true,
    },
  }]);

  app.whenReady().then(() => {
    protocol.handle(APP_SCHEME, handleAppRequest);

    // 默认拒绝网页权限；剪贴板写入（导出存档文本）保留。
    session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
      callback(permission === 'clipboard-sanitized-write');
    });
    session.defaultSession.setPermissionCheckHandler((_wc, permission) => (
      permission === 'clipboard-sanitized-write'
    ));

    registerIpc();
    buildMenu();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  }).catch((error) => {
    dialog.showErrorBox('灵墟启动失败', String(error && error.stack ? error.stack : error));
    app.quit();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  // 退出前把 localStorage 的写入刷到磁盘，避免刚存档就关窗丢一局。
  app.on('before-quit', () => {
    try {
      session.defaultSession.flushStorageData();
    } catch {
      /* 会话已销毁时忽略 */
    }
  });
}
