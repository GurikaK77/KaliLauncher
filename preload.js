'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const call = async (channel, arg) => {
  const res = await ipcRenderer.invoke(channel, arg);
  if (!res || !res.ok) throw new Error((res && res.error) || 'Unknown error');
  return res.data;
};

contextBridge.exposeInMainWorld('rocket', {
  getConfig: () => call('config:get'),
  setConfig: (patch) => call('config:set', patch),
  getVersion: () => call('app:version'),
  installUpdate: () => call('update:install'),

  mcVersions: (loader, snapshots) => call('versions:mc', { loader, snapshots }),
  bestLoader: (loader, mc) => call('versions:best', { loader, mc }),

  launch: (opts) => call('launch', opts),
  stop: () => call('launch:stop'),
  isRunning: () => call('launch:state'),

  packsAvailable: () => call('packs:available'),
  packsInstalled: () => call('packs:installed'),
  installPack: (id) => call('packs:install', id),
  updatePack: (id) => call('packs:update', id),
  removePack: (id) => call('packs:remove', id),
  createPack: (options) => call('packs:create', options),

  checkUpdates: () => call('update:check'),
  clearCache: () => call('cache:clear'),
  resetSettings: () => call('config:reset'),

  openPath: (target) => call('open:path', target),
  pickSkin: () => call('pick:skin'),
  clearSkin: () => call('skin:clear'),
  pickJava: () => call('pick:java'),

  on: (event, cb) => {
    const listener = (_e, payload) => cb(payload);
    ipcRenderer.on('evt:' + event, listener);
    return () => ipcRenderer.removeListener('evt:' + event, listener);
  },
});
