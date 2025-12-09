import { contextBridge, ipcRenderer } from 'electron';

// Define IPC and app API
interface ElectronAPI {
  send: (channel: string, data: unknown) => void;
  receive: (channel: string, handler: (...args: unknown[]) => void) => void;
  appVersion: () => Promise<string>;
  installUpdate: () => void;
}

const electronAPI: ElectronAPI = {
  send: (channel: string, data: unknown) => ipcRenderer.send(channel, data),
  receive: (channel: string, handler: (...args: unknown[]) => void) =>
    ipcRenderer.on(channel, (event, ...args) => handler(...args)),
  appVersion: () => ipcRenderer.invoke('app:version'),
  installUpdate: () => ipcRenderer.send('app:install-update'),
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
