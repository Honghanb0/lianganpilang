/**
 * 量安辟浪 v2.3.0
 * Electron + Python + WebGL. 3D rendering runs entirely in the renderer.
 */
const { app, BrowserWindow, Menu, Tray, nativeImage, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const ProcessManager = require('./utils/processManager.js');

let mainWindow;
let tray;
let isQuitting = false;
let processManager;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1440, height: 900, minWidth: 1024, minHeight: 720,
        show: false,
        webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
    });
    mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
    mainWindow.once('ready-to-show', () => mainWindow.show());
    mainWindow.on('close', event => {
        if (!isQuitting && tray) { event.preventDefault(); mainWindow.hide(); }
    });
    mainWindow.on('closed', () => { mainWindow = null; });
}

function createProcessManager() {
    const scriptPath = app.isPackaged
        ? path.join(process.resourcesPath, 'app', 'python-core', 'main.py')
        : path.join(__dirname, '..', 'python-core', 'main.py');
    processManager = new ProcessManager({ scriptPath, port: 8765, isPackaged: app.isPackaged });
}

async function startPythonBackend() {
    try {
        const result = await processManager.start();
        mainWindow?.webContents.send('python-status', { running: true, url: result.url });
        return result;
    } catch (error) {
        mainWindow?.webContents.send('python-status', { running: false, error: error.message });
        return { success: false, error: error.message };
    }
}

async function stopPythonBackend() {
    if (processManager) await processManager.stop();
    mainWindow?.webContents.send('python-status', { running: false });
}

function switchTab(tabId) { mainWindow?.webContents.send('switch-tab', tabId); }

function createMenu() {
    const send = (channel) => () => mainWindow?.webContents.send(channel);
    const template = [
        { label: '文件', submenu: [
            { label: '新建仿真', accelerator: 'CmdOrCtrl+N', click: send('new-simulation') },
            { label: '打开拓扑', accelerator: 'CmdOrCtrl+O', click: send('open-topology') },
            { label: '保存结果', accelerator: 'CmdOrCtrl+S', click: send('save-results') },
            { type: 'separator' }, { label: '退出', accelerator: 'CmdOrCtrl+Q', click: () => { isQuitting = true; app.quit(); } }
        ] },
        { label: '仿真', submenu: [
            { label: '运行 BB84 协议', accelerator: 'CmdOrCtrl+R', click: send('run-bb84') },
            { label: '运行 E91 协议', click: send('run-e91') },
            { type: 'separator' }, { label: '清除结果', click: send('clear-results') }
        ] },
        { label: '视图', submenu: [
            { label: '协议仿真', click: () => switchTab('protocol') },
            { label: '拓扑编辑', click: () => switchTab('topology') },
            { label: '攻击模拟', click: () => switchTab('attack') },
            { label: '可视化（WebGL）', click: () => switchTab('visualization') },
            { type: 'separator' },
            { label: '重新加载', accelerator: 'CmdOrCtrl+Shift+R', click: () => mainWindow?.reload() },
            { label: '开发者工具', accelerator: 'F12', click: () => mainWindow?.webContents.toggleDevTools() },
            { label: '全屏', accelerator: 'F11', click: () => mainWindow?.setFullScreen(!mainWindow.isFullScreen()) }
        ] },
        { label: '服务', submenu: [{ label: 'Python 后端', submenu: [
            { label: '启动', click: startPythonBackend }, { label: '停止', click: stopPythonBackend },
            { label: '重启', click: async () => { await stopPythonBackend(); await startPythonBackend(); } }
        ] }] },
        { label: '帮助', submenu: [{ label: '关于', click: () => dialog.showMessageBox(mainWindow, {
            type: 'info', title: '关于量安辟浪', message: '量安辟浪 v2.3.0',
            detail: '量子加密通信仿真平台\n\n架构：Electron + Python + WebGL\n\nWebGL：3D 拓扑可视化与量子态动画'
        }) }] }
    ];
    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createTray() {
    tray = new Tray(nativeImage.createEmpty());
    tray.setToolTip('量安辟浪 v2.3.0');
    tray.setContextMenu(Menu.buildFromTemplate([
        { label: '显示', click: () => { mainWindow?.show(); mainWindow?.focus(); } },
        { label: '退出', click: () => { isQuitting = true; app.quit(); } }
    ]));
    tray.on('double-click', () => { mainWindow?.show(); mainWindow?.focus(); });
}

function setupIPC() {
    ipcMain.handle('get-app-info', () => ({ version: app.getVersion(), platform: process.platform, arch: process.arch, electron: process.versions.electron, node: process.versions.node, pythonAvailable: !!processManager?.getStatus().running, renderer: 'webgl' }));
    ipcMain.handle('get-services-status', () => ({ python: processManager ? processManager.getStatus() : { running: false } }));
    ipcMain.handle('python-start', startPythonBackend);
    ipcMain.handle('python-stop', async () => { await stopPythonBackend(); return { success: true }; });
    ipcMain.handle('python-restart', async () => { await stopPythonBackend(); return startPythonBackend(); });
    ipcMain.handle('switch-tab', (_event, tabId) => { switchTab(tabId); return { success: true }; });
    ipcMain.handle('save-file', async (_event, { filename, content }) => {
        const result = await dialog.showSaveDialog(mainWindow, { defaultPath: filename, filters: [{ name: 'JSON', extensions: ['json'] }, { name: 'Topology', extensions: ['qt-topology', 'topology'] }, { name: 'Text', extensions: ['txt'] }] });
        if (result.canceled || !result.filePath) return { success: false, canceled: true };
        fs.writeFileSync(result.filePath, content, 'utf8'); return { success: true, path: result.filePath };
    });
    ipcMain.handle('read-file', async (_event, filePath) => {
        try {
            // 如果是相对路径（以topologies开头），转换为绝对路径
            let fullPath = filePath;
            if (filePath.startsWith('topologies/')) {
                fullPath = app.isPackaged
                    ? path.join(process.resourcesPath, 'app', filePath)
                    : path.join(__dirname, '..', filePath);
            }
            return { success: true, content: fs.readFileSync(fullPath, 'utf8') };
        } catch (error) {
            return { success: false, error: error.message };
        }
    });
    ipcMain.handle('open-file', async (_event, options = {}) => {
        const result = await dialog.showOpenDialog(mainWindow, { properties: ['openFile'], filters: options.filters || [{ name: 'Topology', extensions: ['json', 'qt-topology', 'topology'] }] });
        if (result.canceled || !result.filePaths[0]) return { success: false, canceled: true };
        try { return { success: true, path: result.filePaths[0], content: fs.readFileSync(result.filePaths[0], 'utf8') }; } catch (error) { return { success: false, error: error.message }; }
    });
}

app.whenReady().then(() => { createProcessManager(); createWindow(); createMenu(); createTray(); setupIPC(); startPythonBackend(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('before-quit', async () => { isQuitting = true; await stopPythonBackend(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
