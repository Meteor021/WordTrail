'use strict';

const { app, BrowserWindow, ipcMain, dialog, shell, Notification, Menu, screen, net } = require('electron');
const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const path = require('node:path');
const { lookupWiktionary, findExamples, translateText } = require('./online');
const { reviewPronunciation } = require('./review-pronunciation');
const { sync, snapshotHash, authorizeGitHub, AUTH_REQUIRED, DEVICE_URL } = require('./github-sync');

const APP_NAME = '词迹 WordTrail';
app.setName(APP_NAME);
if (process.env.WORDTRAIL_USER_DATA) {
  app.setPath('userData', path.resolve(process.env.WORDTRAIL_USER_DATA));
} else {
  app.setPath('userData', path.join(app.getPath('appData'), 'WordTrail'));
}
try {
  fsSync.mkdirSync(app.getPath('userData'), { recursive: true });
} catch (err) {
  console.error('Could not create user data directory:', err);
}
app.setAppUserModelId('com.wordtrail.desktop');

const DATA_FILE = path.join(app.getPath('userData'), 'data.json');
const DICT_FILE = path.join(__dirname, 'data', 'dict.json');

let mainWindow = null;
let dictCache = null;
let dataSaveQueue = Promise.resolve();
let pendingDataWrites = 0;

function createWindow() {
  const workArea = screen.getPrimaryDisplay().workAreaSize;
  const width = Math.min(1220, Math.max(960, workArea.width - 40));
  const height = Math.min(820, Math.max(660, workArea.height - 40));

  mainWindow = new BrowserWindow({
    width,
    height,
    minWidth: 960,
    minHeight: 660,
    center: true,
    show: false,
    title: APP_NAME,
    backgroundColor: '#f4efe5',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('dict:load', async () => {
  if (dictCache) return dictCache;
  const raw = await fs.readFile(DICT_FILE, 'utf8');
  dictCache = JSON.parse(raw);
  return dictCache;
});

ipcMain.handle('data:load', async () => {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    console.error('Failed to load data:', err);
    return { __error: String(err.message || err) };
  }
});

ipcMain.handle('data:save', (_event, data, markSynced = false) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid data payload');
  }
  const syncBase = markSynced && data.wordTrailGitHubSync
    ? { sha: data.wordTrailGitHubSync.sha, hash: snapshotHash(data) }
    : null;
  if (syncBase) data.wordTrailGitHubSync = syncBase;
  pendingDataWrites += 1;
  const save = dataSaveQueue.then(async () => {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    const tmp = `${DATA_FILE}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data), 'utf8');
    await fs.rename(tmp, DATA_FILE);
    return syncBase || true;
  }).finally(() => { pendingDataWrites -= 1; });
  dataSaveQueue = save.catch(() => {});
  return save;
});

app.on('before-quit', (event) => {
  if (!pendingDataWrites) return;
  event.preventDefault();
  dataSaveQueue.then(() => app.quit());
});

ipcMain.handle('data:export', async (_event, { defaultName, content } = {}) => {
  if (typeof content !== 'string') throw new Error('Nothing to export');
  const safeName = String(defaultName || 'wordtrail-export.txt').replace(/[\\/:*?"<>|]/g, '-');
  const ext = path.extname(safeName).toLowerCase();
  const allFilters = [
    { name: 'JSON 备份', extensions: ['json'] },
    { name: 'Markdown', extensions: ['md'] },
    { name: 'CSV', extensions: ['csv'] },
    { name: '文本', extensions: ['txt'] },
  ];
  const filters = allFilters.filter((f) => f.extensions.includes(ext.slice(1)));
  if (!filters.length) filters.push(...allFilters);
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: '导出',
    defaultPath: path.join(app.getPath('documents'), safeName),
    filters,
  });
  if (canceled || !filePath) return { canceled: true };
  await fs.writeFile(filePath, content, 'utf8');
  return { canceled: false, filePath };
});

ipcMain.handle('data:import', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: '导入 WordTrail 备份',
    properties: ['openFile'],
    filters: [{ name: 'JSON 备份', extensions: ['json'] }],
  });
  if (canceled || !filePaths.length) return { canceled: true };
  const raw = await fs.readFile(filePaths[0], 'utf8');
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error('备份文件不是有效的 JSON');
  }
  if (!data || typeof data !== 'object' || !data.words || typeof data.words !== 'object') {
    throw new Error('这不是有效的 WordTrail 备份');
  }
  return { canceled: false, data };
});

ipcMain.handle('dict:wiktionary', (_event, text) => lookupWiktionary(text));
ipcMain.handle('example:find', (_event, word, excludeIds) => findExamples(word, excludeIds));
ipcMain.handle('translate:online', (_event, text) => translateText(text));
ipcMain.handle('review:pronunciation', (_event, request) => reviewPronunciation(request));
let syncing = false;
let githubAuthorization;
const systemFetch = (url, options) => net.fetch(url, options);

ipcMain.handle('github:authorize', async (event) => {
  if (event.sender !== mainWindow?.webContents) throw new Error('无法从此窗口发起授权。');
  if (githubAuthorization || syncing) throw new Error('请等待当前的 GitHub 操作完成。');
  const controller = new AbortController();
  githubAuthorization = controller;
  const cancel = () => controller.abort();
  event.sender.once('destroyed', cancel);
  try {
    // GitHub CLI does not inherit the operating system proxy used by Electron.
    const routes = await event.sender.session.resolveProxy(DEVICE_URL).catch(() => '');
    const [mode, address] = routes.split(';')[0].trim().split(/\s+/);
    const scheme = { PROXY: 'http', HTTPS: 'https', SOCKS5: 'socks5' }[mode];
    const login = await authorizeGitHub({
      signal: controller.signal,
      systemFetch,
      proxy: scheme && address ? `${scheme}://${address}` : undefined,
      onCode: (code) => {
        if (controller.signal.aborted || event.sender.isDestroyed()) return;
        event.sender.send('github:auth-code', code);
        shell.openExternal(DEVICE_URL).catch(() => {});
      },
    });
    return { login };
  } catch (error) {
    if (controller.signal.aborted) return { cancelled: true };
    throw error;
  } finally {
    event.sender.removeListener('destroyed', cancel);
    githubAuthorization = undefined;
  }
});

ipcMain.handle('github:cancel-authorization', (event) => {
  if (event.sender === mainWindow?.webContents) githubAuthorization?.abort();
});

ipcMain.handle('wordtrail:sync', async (_event, snapshot) => {
  if (syncing) throw new Error('同步正在进行中。');
  if (githubAuthorization) throw new Error('请先完成或取消 GitHub 授权。');
  syncing = true;
  try {
    await dataSaveQueue;
    try { JSON.parse(await fs.readFile(DATA_FILE, 'utf8')); }
    catch (err) { if (err.code !== 'ENOENT') throw new Error('本地存档无法读取，请先恢复备份。'); }
    return await sync(snapshot, async ({ localCount, remoteCount }) => {
      const answer = await dialog.showMessageBox(mainWindow, {
        type: 'question',
        title: '选择词库版本',
        message: `本机有 ${localCount} 个词，GitHub 有 ${remoteCount} 个词。要使用哪份词库？`,
        detail: '使用 GitHub 版本会替换本机词库。需要保留本机词库时，可以先取消，再到设置中导出备份。使用本机版本会在 GitHub 新增一条提交。',
        buttons: ['取消', '使用本机版本', '使用 GitHub 版本'],
        defaultId: 0,
        cancelId: 0,
      });
      return ['cancel', 'local', 'remote'][answer.response];
    }, { systemFetch });
  } catch (error) {
    if (error.code === AUTH_REQUIRED) return { reauthorize: true, message: error.message };
    throw error;
  } finally { syncing = false; }
});

ipcMain.handle('app:notify', (_event, { title, body } = {}) => {
  if (!Notification.isSupported()) return false;
  const n = new Notification({
    title: String(title || APP_NAME).slice(0, 80),
    body: String(body || '').slice(0, 240),
    icon: path.join(__dirname, 'assets', 'icon.png'),
    silent: false,
  });
  n.show();
  return true;
});

ipcMain.handle('app:openDataFolder', async () => {
  await fs.mkdir(app.getPath('userData'), { recursive: true });
  return shell.openPath(app.getPath('userData'));
});

ipcMain.handle('app:openExternal', async (_event, url) => {
  const target = String(url || '');
  if (!/^https:\/\//i.test(target)) throw new Error('Only https links are allowed');
  await shell.openExternal(target);
  return true;
});

ipcMain.handle('app:info', () => ({
  version: app.getVersion(),
  dataPath: DATA_FILE,
  userData: app.getPath('userData'),
}));
