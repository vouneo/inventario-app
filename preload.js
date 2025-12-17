const { contextBridge, ipcRenderer } = require('electron');

// Exponer funciones seguras al frontend
contextBridge.exposeInMainWorld('api', {
  // Ópticas
  getOpticas: () => ipcRenderer.invoke('get-opticas'),
  addOptica: (nombre) => ipcRenderer.invoke('add-optica', nombre),
  deleteOptica: (id) => ipcRenderer.invoke('delete-optica', id),

  // Tipos de cristal
  getTiposCristal: () => ipcRenderer.invoke('get-tipos-cristal'),
  addTipoCristal: (nombre) => ipcRenderer.invoke('add-tipo-cristal', nombre),
  deleteTipoCristal: (id) => ipcRenderer.invoke('delete-tipo-cristal', id),

  // Registros
  addRegistro: (data) => ipcRenderer.invoke('add-registro', data),
  getRegistrosFecha: (fecha) => ipcRenderer.invoke('get-registros-fecha', fecha),
  getRegistrosRango: (fechaInicio, fechaFin) => ipcRenderer.invoke('get-registros-rango', fechaInicio, fechaFin),
  deleteRegistro: (id) => ipcRenderer.invoke('delete-registro', id),
  getEstadisticas: (fechaInicio, fechaFin) => ipcRenderer.invoke('get-estadisticas', fechaInicio, fechaFin)
});