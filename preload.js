'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  loadDictionary: () => ipcRenderer.invoke('dict:load'),
  loadData: () => ipcRenderer.invoke('data:load'),
  syncWords: (snapshot) => ipcRenderer.invoke('wordtrail:sync', snapshot),
  saveData: (data, markSynced) => ipcRenderer.invoke('data:save', data, markSynced),
  exportText: (payload) => ipcRenderer.invoke('data:export', payload),
  importBackup: () => ipcRenderer.invoke('data:import'),
  lookupWiktionary: (word) => ipcRenderer.invoke('dict:wiktionary', word),
  findExamples: (word, excludeIds) => ipcRenderer.invoke('example:find', word, excludeIds),
  translateOnline: (text) => ipcRenderer.invoke('translate:online', text),
  reviewPronunciation: (word, phonetic) => ipcRenderer.invoke('review:pronunciation', { word, phonetic }),
  notify: (payload) => ipcRenderer.invoke('app:notify', payload),
  openDataFolder: () => ipcRenderer.invoke('app:openDataFolder'),
  openExternal: (url) => ipcRenderer.invoke('app:openExternal', url),
  appInfo: () => ipcRenderer.invoke('app:info'),
});
