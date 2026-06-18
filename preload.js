const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('darkGPT', {
  sendPrompt: (prompt, model) => ipcRenderer.invoke('send-prompt', prompt, model),
  // Plugin API
  loadPlugins: () => ipcRenderer.invoke('load-plugins'),
  getPluginCode: (pluginName) => ipcRenderer.invoke('get-plugin-code', pluginName),
  addPlugin: (pluginName, pluginCode) => ipcRenderer.invoke('add-plugin', pluginName, pluginCode),
  executePlugin: (pluginName, input) => ipcRenderer.invoke('execute-plugin', pluginName, input),
  deletePlugin: (pluginName) => ipcRenderer.invoke('delete-plugin', pluginName)
});
