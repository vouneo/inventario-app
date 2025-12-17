const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Database = require('./database');

let mainWindow;
let db;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    backgroundColor: '#1a1a1a',
    icon: path.join(__dirname, 'icon.png')
  });

  mainWindow.loadFile('index.html');

  // Descomentar para ver la consola en desarrollo
  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  db = new Database(path.join(app.getPath('userData'), 'inventario.db'));
  
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers - ÓPTICAS
ipcMain.handle('get-opticas', async () => {
  return db.getOpticas();
});

ipcMain.handle('add-optica', async (event, nombre) => {
  try {
    return { success: true, data: db.addOptica(nombre) };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-optica', async (event, id) => {
  return db.deleteOptica(id);
});

// IPC Handlers - TIPOS DE CRISTAL
ipcMain.handle('get-tipos-cristal', async () => {
  return db.getTiposCristal();
});

ipcMain.handle('add-tipo-cristal', async (event, nombre) => {
  try {
    return { success: true, data: db.addTipoCristal(nombre) };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-tipo-cristal', async (event, id) => {
  return db.deleteTipoCristal(id);
});

// IPC Handlers - REGISTROS
ipcMain.handle('add-registro', async (event, data) => {
  return db.addRegistro(data);
});

ipcMain.handle('get-registros-fecha', async (event, fecha) => {
  return db.getRegistrosPorFecha(fecha);
});

ipcMain.handle('get-registros-rango', async (event, fechaInicio, fechaFin) => {
  return db.getRegistrosPorRango(fechaInicio, fechaFin);
});

ipcMain.handle('delete-registro', async (event, id) => {
  return db.deleteRegistro(id);
});

ipcMain.handle('get-estadisticas', async (event, fechaInicio, fechaFin) => {
  return db.getEstadisticasPorRango(fechaInicio, fechaFin);
});