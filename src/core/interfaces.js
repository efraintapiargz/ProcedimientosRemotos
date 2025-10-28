/**
 * Interfaces base para el sistema de procedimientos remotos
 * Estas interfaces definen el contrato que deben cumplir todas las implementaciones
 */

/**
 * Interfaz base para clientes de procedimientos remotos
 */
export class RemoteClient {
  constructor(address) {
    if (this.constructor === RemoteClient) {
      throw new Error('RemoteClient es una clase abstracta y no puede ser instanciada');
    }
    this.address = address;
  }

  /**
   * Conecta al servidor remoto
   */
  connect() {
    throw new Error('Método connect() debe ser implementado');
  }

  /**
   * Invoca un procedimiento remoto
   * @param {string} procedureName - Nombre del procedimiento a invocar
   * @param {object} params - Parámetros del procedimiento
   * @returns {Promise<any>} - Resultado de la invocación
   */
  async invoke(procedureName, params) {
    throw new Error('Método invoke() debe ser implementado');
  }

  /**
   * Cierra la conexión con el servidor
   */
  close() {
    throw new Error('Método close() debe ser implementado');
  }

  /**
   * Obtiene información del servidor
   */
  async getServerInfo() {
    throw new Error('Método getServerInfo() debe ser implementado');
  }
}

/**
 * Interfaz base para servidores de procedimientos remotos
 */
export class RemoteServer {
  constructor(port) {
    if (this.constructor === RemoteServer) {
      throw new Error('RemoteServer es una clase abstracta y no puede ser instanciada');
    }
    this.port = port;
    this.procedures = new Map();
  }

  /**
   * Registra un procedimiento remoto
   * @param {string} name - Nombre del procedimiento
   * @param {function} handler - Función que implementa el procedimiento
   */
  registerProcedure(name, handler) {
    this.procedures.set(name, handler);
  }

  /**
   * Inicia el servidor
   */
  start() {
    throw new Error('Método start() debe ser implementado');
  }

  /**
   * Detiene el servidor
   */
  stop() {
    throw new Error('Método stop() debe ser implementado');
  }

  /**
   * Obtiene información del servidor
   */
  getInfo() {
    return {
      port: this.port,
      procedureCount: this.procedures.size,
      protocols: this.getSupportedProtocols()
    };
  }

  /**
   * Retorna los protocolos soportados por esta implementación
   */
  getSupportedProtocols() {
    throw new Error('Método getSupportedProtocols() debe ser implementado');
  }
}

/**
 * Interfaz para adaptadores de protocolo
 */
export class ProtocolAdapter {
  constructor(protocolName) {
    if (this.constructor === ProtocolAdapter) {
      throw new Error('ProtocolAdapter es una clase abstracta y no puede ser instanciada');
    }
    this.protocolName = protocolName;
  }

  /**
   * Crea un cliente para este protocolo
   * @param {string} address - Dirección del servidor
   * @returns {RemoteClient}
   */
  createClient(address) {
    throw new Error('Método createClient() debe ser implementado');
  }

  /**
   * Crea un servidor para este protocolo
   * @param {number} port - Puerto del servidor
   * @returns {RemoteServer}
   */
  createServer(port) {
    throw new Error('Método createServer() debe ser implementado');
  }

  /**
   * Retorna el nombre del protocolo
   */
  getProtocolName() {
    return this.protocolName;
  }
}

/**
 * Enumeración de protocolos soportados
 */
export const Protocols = {
  GRPC: 'grpc',
  RMI: 'rmi',
  DOTNET_REMOTING: 'dotnet-remoting',
  WEBSOCKET: 'websocket'
};

/**
 * Interfaz para resultados de procedimientos remotos
 */
export class RemoteProcedureResult {
  constructor(success, data, error = null) {
    this.success = success;
    this.data = data;
    this.error = error;
    this.timestamp = Date.now();
  }

  static success(data) {
    return new RemoteProcedureResult(true, data);
  }

  static failure(error) {
    return new RemoteProcedureResult(false, null, error);
  }

  isSuccess() {
    return this.success;
  }

  getData() {
    if (!this.success) {
      throw new Error(`No se puede obtener datos de una operación fallida: ${this.error}`);
    }
    return this.data;
  }

  getError() {
    return this.error;
  }
}
