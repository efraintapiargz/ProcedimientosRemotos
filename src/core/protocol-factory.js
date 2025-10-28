/**
 * Factory para crear instancias de clientes y servidores según el protocolo
 */

import { Protocols } from './interfaces.js';

// Adaptadores de protocolos (se cargarán dinámicamente)
const protocolAdapters = new Map();

// Auto-registro de adaptadores disponibles
async function autoRegisterProtocols() {
  try {
    // gRPC
    const { GrpcProtocolAdapter } = await import('../grpc/grpc-adapter.js');
    protocolAdapters.set('grpc', new GrpcProtocolAdapter());
    
    // RMI
    const { RmiAdapter } = await import('../rmi/rmi-adapter.js');
    protocolAdapters.set('rmi', new RmiAdapter());
    
    // .NET Remoting
    const { DotNetRemotingAdapter } = await import('../dotnet-remoting/dotnet-adapter.js');
    protocolAdapters.set('dotnet-remoting', new DotNetRemotingAdapter());
    
    console.log('✅ Protocolos auto-registrados: gRPC, RMI, .NET Remoting');
  } catch (error) {
    console.warn('⚠️ Algunos protocolos no pudieron cargarse:', error.message);
  }
}

// Inicializar protocolos
autoRegisterProtocols();

/**
 * Clase Factory para gestionar diferentes protocolos
 */
export class ProtocolFactory {
  /**
   * Registra un adaptador de protocolo
   * @param {string} protocolName - Nombre del protocolo
   * @param {ProtocolAdapter} adapter - Instancia del adaptador
   */
  static registerProtocol(protocolName, adapter) {
    protocolAdapters.set(protocolName, adapter);
    console.log(`✅ Protocolo registrado: ${protocolName}`);
  }

  /**
   * Crea un cliente para el protocolo especificado
   * @param {string} protocol - Nombre del protocolo (grpc, rmi, dotnet-remoting)
   * @param {string} address - Dirección del servidor
   * @returns {RemoteClient} - Instancia del cliente
   */
  static createClient(protocol, address = 'localhost:50051') {
    const adapter = protocolAdapters.get(protocol);
    
    if (!adapter) {
      throw new Error(`Protocolo no soportado: ${protocol}. Protocolos disponibles: ${Array.from(protocolAdapters.keys()).join(', ')}`);
    }

    console.log(`🔌 Creando cliente para protocolo: ${protocol}`);
    return adapter.createClient(address);
  }

  /**
   * Crea un servidor para el protocolo especificado
   * @param {string} protocol - Nombre del protocolo
   * @param {number} port - Puerto del servidor
   * @returns {RemoteServer} - Instancia del servidor
   */
  static createServer(protocol, port = 50051) {
    const adapter = protocolAdapters.get(protocol);
    
    if (!adapter) {
      throw new Error(`Protocolo no soportado: ${protocol}. Protocolos disponibles: ${Array.from(protocolAdapters.keys()).join(', ')}`);
    }

    console.log(`🚀 Creando servidor para protocolo: ${protocol}`);
    return adapter.createServer(port);
  }

  /**
   * Lista los protocolos disponibles
   * @returns {Array<string>} - Array de nombres de protocolos
   */
  static getAvailableProtocols() {
    return Array.from(protocolAdapters.keys());
  }

  /**
   * Verifica si un protocolo está disponible
   * @param {string} protocol - Nombre del protocolo
   * @returns {boolean}
   */
  static isProtocolAvailable(protocol) {
    return protocolAdapters.has(protocol);
  }

  /**
   * Obtiene el adaptador de un protocolo
   * @param {string} protocol - Nombre del protocolo
   * @returns {ProtocolAdapter} - Adaptador del protocolo
   */
  static getAdapter(protocol) {
    return protocolAdapters.get(protocol);
  }

  /**
   * Obtiene información sobre un protocolo
   * @param {string} protocol - Nombre del protocolo
   * @returns {object} - Información del protocolo
   */
  static getProtocolInfo(protocol) {
    const adapter = protocolAdapters.get(protocol);
    
    if (!adapter) {
      throw new Error(`Protocolo no encontrado: ${protocol}`);
    }

    return {
      name: adapter.getProtocolName(),
      available: true,
      adapter: adapter.constructor.name
    };
  }

  /**
   * Limpia todos los protocolos registrados (útil para testing)
   */
  static clearProtocols() {
    protocolAdapters.clear();
  }
}

/**
 * Configuración global del sistema
 */
export class SystemConfig {
  static defaultProtocol = Protocols.GRPC;
  static defaultPort = 50051;
  static defaultAddress = 'localhost:50051';

  static setDefaultProtocol(protocol) {
    if (!ProtocolFactory.isProtocolAvailable(protocol)) {
      throw new Error(`No se puede establecer ${protocol} como protocolo por defecto: no está disponible`);
    }
    this.defaultProtocol = protocol;
  }

  static getDefaultProtocol() {
    return this.defaultProtocol;
  }

  static setDefaultPort(port) {
    this.defaultPort = port;
  }

  static getDefaultPort() {
    return this.defaultPort;
  }

  static setDefaultAddress(address) {
    this.defaultAddress = address;
  }

  static getDefaultAddress() {
    return this.defaultAddress;
  }
}

/**
 * Utilidades para el sistema
 */
export class SystemUtils {
  /**
   * Valida una dirección de servidor
   * @param {string} address - Dirección en formato host:port
   * @returns {boolean}
   */
  static validateAddress(address) {
    const pattern = /^[a-zA-Z0-9.-]+:\d+$/;
    return pattern.test(address);
  }

  /**
   * Parsea una dirección de servidor
   * @param {string} address - Dirección en formato host:port
   * @returns {object} - {host, port}
   */
  static parseAddress(address) {
    if (!this.validateAddress(address)) {
      throw new Error(`Dirección inválida: ${address}. Formato esperado: host:port`);
    }

    const [host, port] = address.split(':');
    return {
      host,
      port: parseInt(port)
    };
  }

  /**
   * Obtiene estadísticas del sistema
   * @returns {object}
   */
  static getSystemStats() {
    return {
      availableProtocols: ProtocolFactory.getAvailableProtocols(),
      defaultProtocol: SystemConfig.getDefaultProtocol(),
      defaultPort: SystemConfig.getDefaultPort(),
      defaultAddress: SystemConfig.getDefaultAddress(),
      timestamp: new Date().toISOString()
    };
  }
}
