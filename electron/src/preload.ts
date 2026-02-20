import { contextBridge, ipcRenderer } from 'electron';
require('./rt/electron-rt');
//////////////////////////////
// User Defined Preload scripts below
console.log('User Preload!');

contextBridge.exposeInMainWorld('ElectronUpdater', {
    checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
    checkForUpdatesSilent: () => ipcRenderer.invoke('check-for-updates-silent'),
    onUpdateAvailable: (callback) => ipcRenderer.on('update-available', (_event, info) => callback(info)),
    onUpdateNotAvailable: (callback) => ipcRenderer.on('update-not-available', (_event, info) => callback(info)),
    onUpdateError: (callback) => ipcRenderer.on('update-error', (_event, err) => callback(err)),
    onDownloadProgress: (callback) => ipcRenderer.on('update-download-progress', (_event, progress) => callback(progress)),
    onUpdateDownloaded: (callback) => ipcRenderer.on('update-downloaded', (_event, info) => callback(info)),
    quitAndInstall: () => ipcRenderer.invoke('quit-and-install'),
});

contextBridge.exposeInMainWorld('PicoOps', {
    flashFirmware: (buffer: ArrayBuffer, filename: string) => ipcRenderer.invoke('flash-firmware', buffer, filename),
});

contextBridge.exposeInMainWorld('FileOps', {
    saveProject: (data: string, defaultName: string) => ipcRenderer.invoke('save-project-file', data, defaultName),
});

contextBridge.exposeInMainWorld('ElectronBLE', {
    selectDevice: (deviceId: string) => ipcRenderer.send('ble-device-selected', deviceId),
    removeListener: () => ipcRenderer.removeAllListeners('ble-device-list'),
});

contextBridge.exposeInMainWorld('electronAPI', { // Matching the name used in serialStore
    runPygame: (args: { code: string }) => ipcRenderer.invoke('run-pygame', args),
    stopPygame: () => ipcRenderer.invoke('stop-pygame'),
    onPygameLog: (callback: (data: string) => void) => {
        ipcRenderer.on('pygame-log', (_event, data) => callback(data));
    },
    onPygameClose: (callback: (code: number) => void) => {
        ipcRenderer.on('pygame-close', (_event, code) => callback(code));
    }
});
