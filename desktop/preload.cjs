/* 预加载脚本：只暴露窗口信息与存档目录，不给渲染进程任何 Node 能力。
 *
 * 可用的只有 window.lingxuDesktop（冻结对象）：
 *   isDesktop      布尔，渲染层可据此隐藏网页版入口
 *   info()         → { version, electron, chrome, platform, savePath, packaged }
 *   savePath()     → userData 绝对路径
 *   openSaveFolder() → 在系统文件管理器里打开存档目录
 */
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lingxuDesktop', Object.freeze({
  isDesktop: true,
  info: () => ipcRenderer.invoke('lingxu:app-info'),
  savePath: () => ipcRenderer.invoke('lingxu:save-path'),
  openSaveFolder: () => ipcRenderer.invoke('lingxu:open-save-folder'),
}));
