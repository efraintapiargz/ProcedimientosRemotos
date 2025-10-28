/**
 * Preload Script - CommonJS
 * Expone APIs seguras al proceso de renderizado
 */

const { contextBridge, ipcRenderer } = require('electron');

// Exponer API al renderer de forma segura
contextBridge.exposeInMainWorld('electronAPI', {
  // Conectar al servidor
  connect: (protocol, address) => ipcRenderer.invoke('connect', { protocol, address }),
  
  // Invocar procedimiento remoto
  invoke: (procedure, params) => ipcRenderer.invoke('invoke', { procedure, params }),
  
  // Obtener información del servidor
  getServerInfo: () => ipcRenderer.invoke('getServerInfo'),
  
  // Desconectar
  disconnect: () => ipcRenderer.invoke('disconnect'),
  
  // Obtener protocolos disponibles
  getProtocols: () => ipcRenderer.invoke('getProtocols'),
  
  // Verificar conexión
  checkConnection: () => ipcRenderer.invoke('checkConnection'),
  
  // Procedimientos dinámicos
  createDynamicProcedure: (procedure) => ipcRenderer.invoke('createDynamicProcedure', procedure),
  listDynamicProcedures: () => ipcRenderer.invoke('listDynamicProcedures'),
  deleteDynamicProcedure: (name) => ipcRenderer.invoke('deleteDynamicProcedure', name)
});

console.log('✅ Preload script cargado');
