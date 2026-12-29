const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pokeAPI', {
  inicializarGrupo: (grupoId) => ipcRenderer.invoke('proxy:inicializar-grupo', String(grupoId)),
  salvarProxy: (grupoId, proxy) => ipcRenderer.invoke('proxy:salvar-grupo', String(grupoId), proxy)
});
