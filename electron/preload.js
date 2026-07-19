/** Secure renderer bridge for v2.3.0. */
const { contextBridge, ipcRenderer } = require('electron');

const event = (channel, callback) => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
};

contextBridge.exposeInMainWorld('electronAPI', {
    getAppInfo: () => ipcRenderer.invoke('get-app-info'),
    getServicesStatus: () => ipcRenderer.invoke('get-services-status'),
    saveFile: (options, content) => ipcRenderer.invoke('save-file', typeof options === 'string' ? { filename: options, content } : options),
    openFile: (options) => ipcRenderer.invoke('open-file', options),
    readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
    switchTab: (tabId) => ipcRenderer.invoke('switch-tab', tabId),
    pythonStart: () => ipcRenderer.invoke('python-start'),
    pythonStop: () => ipcRenderer.invoke('python-stop'),
    pythonRestart: () => ipcRenderer.invoke('python-restart'),
    onPythonStatus: (callback) => event('python-status', callback),
    onNewSimulation: (callback) => event('new-simulation', callback),
    onSaveResults: (callback) => event('save-results', callback),
    onOpenTopology: (callback) => event('open-topology', callback),
    onRunBB84: (callback) => event('run-bb84', callback),
    onRunE91: (callback) => event('run-e91', callback),
    onClearResults: (callback) => event('clear-results', callback),
    onShowHelp: (callback) => event('show-help', callback),
    onSwitchTab: (callback) => event('switch-tab', callback)
});
