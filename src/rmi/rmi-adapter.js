import { ProtocolAdapter } from '../core/interfaces.js';
import net from 'net';
import { EventEmitter } from 'events';

/**
 * Adaptador para el protocolo RMI (Remote Method Invocation)
 * Simulación de Java RMI en Node.js
 */
export class RmiAdapter extends ProtocolAdapter {
  constructor() {
    super();
    this.client = null;
    this.registry = new Map();
  }

  async connect(address, options = {}) {
    // Si no se proporciona dirección, usar la pendiente
    const targetAddress = address || this._pendingAddress;
    
    if (!targetAddress) {
      throw new Error('Se requiere una dirección para conectar');
    }
    
    return new Promise((resolve, reject) => {
      const [host, port] = targetAddress.split(':');
      
      this.client = net.createConnection({
        host: host || 'localhost',
        port: parseInt(port) || 1099
      }, () => {
        this.connected = true;
        console.log(`🔗 Conectado al servidor RMI en ${targetAddress}`);
        resolve({ success: true, message: 'Conectado al servidor RMI' });
      });

      this.client.on('error', (err) => {
        this.connected = false;
        reject(new Error(`Error de conexión RMI: ${err.message}`));
      });

      this.client.on('close', () => {
        this.connected = false;
        console.log('🔌 Conexión RMI cerrada');
      });

      // Buffer para mensajes parciales
      let buffer = '';
      this.client.on('data', (data) => {
        buffer += data.toString();
        const messages = buffer.split('\n');
        buffer = messages.pop() || '';

        messages.forEach(msg => {
          if (msg.trim()) {
            try {
              const response = JSON.parse(msg);
              this.emit('response', response);
            } catch (e) {
              console.error('Error parsing RMI response:', e);
            }
          }
        });
      });
    });
  }

  async invoke(serviceName, methodName, params) {
    if (!this.connected) {
      throw new Error('No conectado al servidor RMI');
    }

    return new Promise((resolve, reject) => {
      const requestId = Date.now() + Math.random();
      
      const request = {
        id: requestId,
        type: 'rmi_call',
        service: serviceName,
        method: methodName,
        params: params,
        timestamp: new Date().toISOString()
      };

      // Listener para la respuesta
      const responseHandler = (response) => {
        if (response.id === requestId) {
          this.removeListener('response', responseHandler);
          
          if (response.success) {
            resolve(response);
          } else {
            reject(new Error(response.error || 'Error en invocación RMI'));
          }
        }
      };

      this.on('response', responseHandler);

      // Enviar request
      this.client.write(JSON.stringify(request) + '\n');

      // Timeout
      setTimeout(() => {
        this.removeListener('response', responseHandler);
        reject(new Error('Timeout en invocación RMI'));
      }, 30000);
    });
  }

  async disconnect() {
    if (this.client) {
      this.client.end();
      this.client = null;
      this.connected = false;
    }
  }

  /**
   * Crea un cliente RMI (retorna una nueva instancia del adaptador)
   */
  createClient(address) {
    const client = new RmiAdapter();
    // Guardar la dirección para usar en connect()
    client._pendingAddress = address;
    return client;
  }

  listServices() {
    return ['Calculator', 'UserService', 'Custom'];
  }

  listMethods(serviceName) {
    const methods = {
      Calculator: [
        { name: 'Add', params: ['a', 'b'] },
        { name: 'Subtract', params: ['a', 'b'] },
        { name: 'Multiply', params: ['a', 'b'] },
        { name: 'Divide', params: ['a', 'b'] },
        { name: 'Power', params: ['a', 'b'] },
        { name: 'SquareRoot', params: ['value'] },
        { name: 'GetServerInfo', params: [] }
      ],
      UserService: [
        { name: 'CreateUser', params: ['name', 'email', 'age'] },
        { name: 'GetUser', params: ['id'] },
        { name: 'ListUsers', params: [] },
        { name: 'UpdateUser', params: ['id', 'name', 'email', 'age'] },
        { name: 'DeleteUser', params: ['id'] }
      ]
    };

    return methods[serviceName] || [];
  }
}

/**
 * Registro RMI - Mantiene referencias a objetos remotos
 */
export class RmiRegistry extends EventEmitter {
  constructor() {
    super();
    this.remoteObjects = new Map();
  }

  bind(name, remoteObject) {
    this.remoteObjects.set(name, remoteObject);
    console.log(`📝 Objeto remoto '${name}' registrado en RMI Registry`);
  }

  unbind(name) {
    this.remoteObjects.delete(name);
    console.log(`🗑️ Objeto remoto '${name}' eliminado del RMI Registry`);
  }

  lookup(name) {
    return this.remoteObjects.get(name);
  }

  list() {
    return Array.from(this.remoteObjects.keys());
  }
}

/**
 * Serializador RMI - Convierte objetos a formato transmisible
 */
export class RmiSerializer {
  static serialize(obj) {
    return JSON.stringify({
      type: typeof obj,
      value: obj,
      serialized: true,
      timestamp: Date.now()
    });
  }

  static deserialize(data) {
    try {
      const parsed = JSON.parse(data);
      return parsed.value;
    } catch (e) {
      return data;
    }
  }
}
