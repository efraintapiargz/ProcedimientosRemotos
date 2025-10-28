import { ProtocolAdapter } from '../core/interfaces.js';
import net from 'net';
import { EventEmitter } from 'events';

/**
 * Adaptador para el protocolo .NET Remoting
 * Simulación de .NET Remoting en Node.js
 */
export class DotNetRemotingAdapter extends ProtocolAdapter {
  constructor() {
    super();
    this.client = null;
    this.channels = {
      tcp: true,
      http: true
    };
  }

  async connect(address, options = {}) {
    // Si no se proporciona dirección, usar la pendiente
    const targetAddress = address || this._pendingAddress;
    
    if (!targetAddress) {
      throw new Error('Se requiere una dirección para conectar');
    }
    
    return new Promise((resolve, reject) => {
      const [host, port] = targetAddress.split(':');
      const channelType = options.channel || 'tcp';
      
      this.client = net.createConnection({
        host: host || 'localhost',
        port: parseInt(port) || 8080
      }, () => {
        this.connected = true;
        console.log(`🔗 Conectado al servidor .NET Remoting (${channelType.toUpperCase()}) en ${targetAddress}`);
        
        // Handshake inicial
        this._sendHandshake(channelType);
        
        resolve({ 
          success: true, 
          message: `Conectado al servidor .NET Remoting (${channelType})`,
          channel: channelType
        });
      });

      this.client.on('error', (err) => {
        this.connected = false;
        reject(new Error(`Error de conexión .NET Remoting: ${err.message}`));
      });

      this.client.on('close', () => {
        this.connected = false;
        console.log('🔌 Conexión .NET Remoting cerrada');
      });

      // Buffer para mensajes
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
              console.error('Error parsing .NET Remoting response:', e);
            }
          }
        });
      });
    });
  }

  _sendHandshake(channelType) {
    const handshake = {
      type: 'handshake',
      protocol: '.NET Remoting',
      channel: channelType,
      version: '4.8',
      timestamp: new Date().toISOString()
    };
    this.client.write(JSON.stringify(handshake) + '\n');
  }

  async invoke(serviceName, methodName, params) {
    if (!this.connected) {
      throw new Error('No conectado al servidor .NET Remoting');
    }

    return new Promise((resolve, reject) => {
      const requestId = Date.now() + Math.random();
      
      // Empaquetar en formato .NET Remoting
      const request = {
        id: requestId,
        type: 'remoting_call',
        messageType: 'MethodCall',
        typeName: serviceName,
        methodName: methodName,
        args: this._marshalArguments(params),
        timestamp: new Date().toISOString()
      };

      // Listener para la respuesta
      const responseHandler = (response) => {
        if (response.id === requestId) {
          this.removeListener('response', responseHandler);
          
          if (response.success) {
            // Demarshaling de la respuesta
            const result = this._unmarshalResult(response);
            resolve(result);
          } else {
            reject(new Error(response.error || 'Error en invocación .NET Remoting'));
          }
        }
      };

      this.on('response', responseHandler);

      // Enviar request
      this.client.write(JSON.stringify(request) + '\n');

      // Timeout
      setTimeout(() => {
        this.removeListener('response', responseHandler);
        reject(new Error('Timeout en invocación .NET Remoting'));
      }, 30000);
    });
  }

  /**
   * Marshaling - Convierte argumentos JavaScript a formato .NET
   */
  _marshalArguments(params) {
    const marshaled = {};
    for (const [key, value] of Object.entries(params)) {
      marshaled[key] = {
        value,
        type: this._getNetType(value),
        isMarshaled: true
      };
    }
    return marshaled;
  }

  /**
   * Unmarshaling - Convierte respuesta .NET a JavaScript
   */
  _unmarshalResult(response) {
    if (response.returnValue && response.returnValue.isMarshaled) {
      return response.returnValue.value;
    }
    return response.result || response.returnValue;
  }

  /**
   * Mapea tipos JavaScript a tipos .NET
   */
  _getNetType(value) {
    const type = typeof value;
    const typeMap = {
      'number': Number.isInteger(value) ? 'System.Int32' : 'System.Double',
      'string': 'System.String',
      'boolean': 'System.Boolean',
      'object': value === null ? 'System.Object' : 'System.Object'
    };
    return typeMap[type] || 'System.Object';
  }

  async disconnect() {
    if (this.client) {
      // Enviar mensaje de desconexión
      this.client.write(JSON.stringify({ type: 'disconnect' }) + '\n');
      this.client.end();
      this.client = null;
      this.connected = false;
    }
  }

  /**
   * Crea un cliente .NET Remoting (retorna una nueva instancia del adaptador)
   */
  createClient(address) {
    const client = new DotNetRemotingAdapter();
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
 * Formateador de mensajes .NET Remoting
 */
export class RemotingFormatter {
  static formatRequest(typeName, methodName, args) {
    return {
      __TypeName: typeName,
      __MethodName: methodName,
      __Args: args,
      __Context: {
        Protocol: '.NET Remoting',
        Channel: 'TCP',
        Timestamp: Date.now()
      }
    };
  }

  static formatResponse(result, success = true, error = null) {
    return {
      __ReturnValue: result,
      __Success: success,
      __Exception: error,
      __Timestamp: Date.now()
    };
  }
}

/**
 * Cliente Proxy - Crea proxies para objetos remotos
 */
export class RemotingProxy {
  constructor(adapter, serviceName) {
    this.adapter = adapter;
    this.serviceName = serviceName;
  }

  async invoke(methodName, ...args) {
    const params = {};
    const methods = this.adapter.listMethods(this.serviceName);
    const method = methods.find(m => m.name === methodName);
    
    if (method) {
      method.params.forEach((param, index) => {
        params[param] = args[index];
      });
    }

    return await this.adapter.invoke(this.serviceName, methodName, params);
  }
}
