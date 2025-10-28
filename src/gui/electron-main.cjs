/**
 * Proceso Principal de Electron (CommonJS)
 * Gestiona la ventana de la aplicación y la comunicación con el backend
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow;
let rpcClient = null;
let currentProtocol = 'grpc';
let procedureManager = null;

// Variables para módulos ES que cargaremos dinámicamente
let ProtocolFactory, SystemConfig, GrpcProtocolAdapter, DynamicProcedureManager;

// Cargar módulos ES de forma asíncrona
async function loadESModules() {
  const protocolFactoryModule = await import('../core/protocol-factory.js');
  const grpcAdapterModule = await import('../grpc/grpc-adapter.js');
  const dynamicProcModule = await import('../core/dynamic-procedure-manager.js');
  
  ProtocolFactory = protocolFactoryModule.ProtocolFactory;
  SystemConfig = protocolFactoryModule.SystemConfig;
  GrpcProtocolAdapter = grpcAdapterModule.GrpcProtocolAdapter;
  DynamicProcedureManager = dynamicProcModule.DynamicProcedureManager;
  
  // Crear instancia del gestor de procedimientos dinámicos
  procedureManager = new DynamicProcedureManager();
  
  // Registrar protocolos disponibles
  ProtocolFactory.registerProtocol('grpc', new GrpcProtocolAdapter());
}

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

app.whenReady().then(async () => {
  // Cargar módulos ES primero
  await loadESModules();
  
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
      if (rpcClient.disconnect) {
        await rpcClient.disconnect();
      } else if (rpcClient.close) {
        rpcClient.close();
      }
    }
    
    // Obtener el adaptador y crear el cliente
    const adapter = ProtocolFactory.getAdapter(protocol);
    if (!adapter) {
      throw new Error(`Protocolo no soportado: ${protocol}. Protocolos disponibles: ${ProtocolFactory.getAvailableProtocols().join(', ')}`);
    }
    
    // Crear el cliente usando el adaptador
    rpcClient = adapter.createClient(address);
    
    // Conectar el cliente
    if (typeof rpcClient.connect === 'function') {
      await rpcClient.connect();
    }
    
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
    // Verificar si es un procedimiento dinámico
    if (procedure.startsWith('dynamic:')) {
      const procedureName = procedure.replace('dynamic:', '');
      
      if (!procedureManager) {
        return {
          success: false,
          message: 'ProcedureManager no está inicializado'
        };
      }
      
      // Ejecutar procedimiento dinámico
      const result = await procedureManager.executeProcedure(procedureName, params);
      
      if (result.success) {
        return {
          success: true,
          data: result.result,
          message: 'Procedimiento dinámico ejecutado exitosamente'
        };
      } else {
        return {
          success: false,
          message: result.error || 'Error al ejecutar procedimiento dinámico'
        };
      }
    }
    
    // Procedimiento remoto normal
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
      // Los adaptadores pueden tener disconnect() o close()
      if (typeof rpcClient.disconnect === 'function') {
        await rpcClient.disconnect();
      } else if (typeof rpcClient.close === 'function') {
        await rpcClient.close();
      }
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

// ============================================
// Procedimientos Dinámicos
// ============================================

// Crear procedimiento dinámico
ipcMain.handle('createDynamicProcedure', async (event, procedure) => {
  try {
    if (!procedureManager) {
      throw new Error('ProcedureManager no está inicializado');
    }

    const result = procedureManager.createProcedure(procedure);
    
    if (result.success) {
      console.log(`✅ Procedimiento dinámico creado: ${procedure.name}`);
      return { success: true, message: 'Procedimiento creado exitosamente' };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error('Error al crear procedimiento:', error);
    return { success: false, error: error.message };
  }
});

// Listar procedimientos dinámicos
ipcMain.handle('listDynamicProcedures', async () => {
  try {
    if (!procedureManager) {
      throw new Error('ProcedureManager no está inicializado');
    }

    const procedures = procedureManager.listProcedures();
    console.log(`📋 Listando ${procedures.length} procedimientos dinámicos`);
    return { success: true, procedures };
  } catch (error) {
    console.error('Error al listar procedimientos:', error);
    return { success: false, error: error.message, procedures: [] };
  }
});

// Eliminar procedimiento dinámico
ipcMain.handle('deleteDynamicProcedure', async (event, name) => {
  try {
    if (!procedureManager) {
      throw new Error('ProcedureManager no está inicializado');
    }

    const result = procedureManager.deleteProcedure(name);
    
    if (result.success) {
      console.log(`🗑️ Procedimiento eliminado: ${name}`);
      return { success: true, message: 'Procedimiento eliminado exitosamente' };
    } else {
      return { success: false, error: result.message || 'Procedimiento no encontrado' };
    }
  } catch (error) {
    console.error('Error al eliminar procedimiento:', error);
    return { success: false, error: error.message };
  }
});

console.log('🚀 Aplicación Electron iniciada');
