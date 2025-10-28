/**
 * Proceso Principal de Electron
 * Gestiona la ventana de la aplicación y la comunicación con el backend
 */

import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { ProtocolFactory, SystemConfig } from '../core/protocol-factory.js';
import { GrpcProtocolAdapter } from '../grpc/grpc-adapter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Registrar protocolos disponibles
ProtocolFactory.registerProtocol('grpc', new GrpcProtocolAdapter());

let mainWindow;
let rpcClient = null;
let currentProtocol = 'grpc';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'Sistema de Procedimientos Remotos - RPC Client',
    backgroundColor: '#1e1e1e',
    autoHideMenuBar: true
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  // Abrir DevTools en modo desarrollo
  if (process.argv.includes('--enable-logging')) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    if (rpcClient) {
      rpcClient.close();
    }
    mainWindow = null;
  });
}

app.whenReady().then(() => {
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

// ============================================
// IPC Handlers - Comunicación con el Renderer
// ============================================

// Conectar al servidor
ipcMain.handle('connect', async (event, { protocol, address }) => {
  try {
    currentProtocol = protocol;
    SystemConfig.setDefaultAddress(address);
    
    if (rpcClient) {
      rpcClient.close();
    }
    
    rpcClient = ProtocolFactory.createClient(protocol, address);
    rpcClient.connect();
    
    return { 
      success: true, 
      message: `Conectado exitosamente al servidor ${protocol.toUpperCase()} en ${address}` 
    };
  } catch (error) {
    return { 
      success: false, 
      message: `Error al conectar: ${error.message}` 
    };
  }
});

// Invocar procedimiento remoto
ipcMain.handle('invoke', async (event, { procedure, params }) => {
  try {
    if (!rpcClient) {
      return { 
        success: false, 
        message: 'No hay conexión activa. Por favor conecta primero.' 
      };
    }
    
    const result = await rpcClient.invoke(procedure, params);
    
    if (result.isSuccess()) {
      return { 
        success: true, 
        data: result.getData(),
        message: 'Operación exitosa'
      };
    } else {
      return { 
        success: false, 
        message: result.getError() 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: `Error al invocar procedimiento: ${error.message}` 
    };
  }
});

// Obtener información del servidor
ipcMain.handle('getServerInfo', async () => {
  try {
    if (!rpcClient) {
      return { 
        success: false, 
        message: 'No hay conexión activa' 
      };
    }
    
    const result = await rpcClient.getServerInfo();
    
    if (result.isSuccess()) {
      return { 
        success: true, 
        data: result.getData() 
      };
    } else {
      return { 
        success: false, 
        message: result.getError() 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: `Error al obtener información: ${error.message}` 
    };
  }
});

// Desconectar del servidor
ipcMain.handle('disconnect', async () => {
  try {
    if (rpcClient) {
      rpcClient.close();
      rpcClient = null;
    }
    return { 
      success: true, 
      message: 'Desconectado correctamente' 
    };
  } catch (error) {
    return { 
      success: false, 
      message: `Error al desconectar: ${error.message}` 
    };
  }
});

// Obtener protocolos disponibles
ipcMain.handle('getProtocols', async () => {
  try {
    const protocols = ProtocolFactory.getAvailableProtocols();
    return { 
      success: true, 
      protocols 
    };
  } catch (error) {
    return { 
      success: false, 
      message: error.message 
    };
  }
});

// Verificar estado de conexión
ipcMain.handle('checkConnection', async () => {
  return { 
    connected: rpcClient !== null,
    protocol: currentProtocol 
  };
});

console.log('🚀 Aplicación Electron iniciada');
