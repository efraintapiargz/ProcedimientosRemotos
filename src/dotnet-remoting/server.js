import net from 'net';
import { RemotingFormatter } from './dotnet-adapter.js';
import { dynamicProcedureManager } from '../core/dynamic-procedure-manager.js';

/**
 * Servidor .NET Remoting
 * Simula el comportamiento de Microsoft .NET Remoting
 */
export class DotNetRemotingServer {
  constructor(port = 8080, channelType = 'tcp') {
    this.port = port;
    this.channelType = channelType;
    this.server = null;
    this.clients = new Set();
    this.remoteObjects = new Map();
    
    // Registrar servicios
    this._registerServices();
  }

  _registerServices() {
    // Servicio Calculator (MarshalByRefObject)
    this.remoteObjects.set('Calculator', {
      Add: (a, b) => ({ result: a + b, message: `Suma: ${a} + ${b} = ${a + b}` }),
      Subtract: (a, b) => ({ result: a - b, message: `Resta: ${a} - ${b} = ${a - b}` }),
      Multiply: (a, b) => ({ result: a * b, message: `Multiplicación: ${a} * ${b} = ${a * b}` }),
      Divide: (a, b) => {
        if (b === 0) throw new Error('División por cero');
        return { result: a / b, message: `División: ${a} / ${b} = ${a / b}` };
      },
      Power: (a, b) => ({ result: Math.pow(a, b), message: `Potencia: ${a} ^ ${b} = ${Math.pow(a, b)}` }),
      SquareRoot: (value) => {
        if (value < 0) throw new Error('No se puede calcular raíz de número negativo');
        return { result: Math.sqrt(value), message: `Raíz cuadrada: √${value} = ${Math.sqrt(value)}` };
      },
      GetServerInfo: () => ({
        serverName: '.NET Remoting Multi-Protocol Server',
        version: '4.8.0',
        protocol: '.NET Remoting',
        channel: this.channelType.toUpperCase(),
        timestamp: Date.now()
      })
    });

    // Servicio UserService (SingleCall)
    const users = new Map();
    let userId = 1;

    this.remoteObjects.set('UserService', {
      CreateUser: (name, email, age) => {
        const id = userId++;
        const user = { id, name, email, age };
        users.set(id, user);
        return { success: true, message: `Usuario ${name} creado`, user };
      },
      GetUser: (id) => {
        const user = users.get(parseInt(id));
        if (!user) throw new Error(`Usuario ${id} no encontrado`);
        return user;
      },
      ListUsers: () => {
        return { users: Array.from(users.values()) };
      },
      UpdateUser: (id, name, email, age) => {
        const user = users.get(parseInt(id));
        if (!user) throw new Error(`Usuario ${id} no encontrado`);
        Object.assign(user, { name, email, age });
        return { success: true, message: 'Usuario actualizado', user };
      },
      DeleteUser: (id) => {
        if (!users.delete(parseInt(id))) {
          throw new Error(`Usuario ${id} no encontrado`);
        }
        return { success: true, message: 'Usuario eliminado' };
      }
    });

    console.log('✅ Servicios .NET Remoting registrados');
  }

  start() {
    this.server = net.createServer((socket) => {
      this.clients.add(socket);
      console.log(`🔗 Cliente .NET Remoting conectado desde ${socket.remoteAddress}:${socket.remotePort}`);

      let buffer = '';
      let clientContext = {};

      socket.on('data', async (data) => {
        buffer += data.toString();
        const messages = buffer.split('\n');
        buffer = messages.pop() || '';

        for (const msg of messages) {
          if (msg.trim()) {
            try {
              const request = JSON.parse(msg);
              
              // Manejar handshake
              if (request.type === 'handshake') {
                clientContext = request;
                socket.write(JSON.stringify({
                  type: 'handshake_ack',
                  success: true,
                  serverInfo: {
                    protocol: '.NET Remoting',
                    version: '4.8',
                    channel: this.channelType
                  }
                }) + '\n');
                continue;
              }

              // Manejar desconexión
              if (request.type === 'disconnect') {
                socket.end();
                continue;
              }

              // Manejar llamadas remotas
              const response = await this._handleRemotingCall(request);
              socket.write(JSON.stringify(response) + '\n');
            } catch (e) {
              socket.write(JSON.stringify({
                success: false,
                error: e.message,
                type: 'error'
              }) + '\n');
            }
          }
        }
      });

      socket.on('close', () => {
        this.clients.delete(socket);
        console.log('🔌 Cliente .NET Remoting desconectado');
      });

      socket.on('error', (err) => {
        console.error('❌ Error en socket .NET Remoting:', err.message);
        this.clients.delete(socket);
      });
    });

    this.server.listen(this.port, () => {
      console.log('');
      console.log('═══════════════════════════════════════════════════════');
      console.log('🚀  SERVIDOR .NET REMOTING INICIADO');
      console.log('═══════════════════════════════════════════════════════');
      console.log(`📡 Puerto: ${this.port}`);
      console.log(`🔗 Dirección: localhost:${this.port}`);
      console.log(`📡 Canal: ${this.channelType.toUpperCase()}`);
      console.log(`📋 Servicios: ${Array.from(this.remoteObjects.keys()).join(', ')}`);
      console.log('═══════════════════════════════════════════════════════');
      console.log('');
    });
  }

  async _handleRemotingCall(request) {
    const { id, type, typeName, methodName, args } = request;

    try {
      if (type === 'remoting_call') {
        const remoteObject = this.remoteObjects.get(typeName);
        
        if (!remoteObject) {
          throw new Error(`Tipo '${typeName}' no encontrado en servidor`);
        }

        const method = remoteObject[methodName];
        
        if (!method) {
          throw new Error(`Método '${methodName}' no encontrado en tipo '${typeName}'`);
        }

        // Demarshaling de argumentos
        const unmarshaledArgs = this._unmarshalArguments(args);

        // Ejecutar método
        const startTime = Date.now();
        const result = await method(...unmarshaledArgs);
        const executionTime = Date.now() - startTime;

        console.log(`[.NET Remoting] ${typeName}.${methodName} ejecutado en ${executionTime}ms`);

        // Marshaling de respuesta
        return {
          id,
          success: true,
          returnValue: {
            value: result,
            type: this._getNetType(result),
            isMarshaled: true
          },
          executionTime,
          timestamp: new Date().toISOString()
        };
      } else if (type === 'list_services') {
        return {
          id,
          success: true,
          services: Array.from(this.remoteObjects.keys())
        };
      } else if (type === 'dynamic_procedure') {
        // Soporte para procedimientos dinámicos
        const result = await dynamicProcedureManager.executeProcedure(methodName, args);
        return {
          id,
          success: result.success,
          returnValue: {
            value: result.result,
            isMarshaled: true
          },
          error: result.error
        };
      }
    } catch (error) {
      console.error(`❌ Error en .NET Remoting: ${error.message}`);
      return RemotingFormatter.formatResponse(null, false, error.message);
    }
  }

  _unmarshalArguments(args) {
    if (!args) return [];
    return Object.values(args).map(arg => {
      if (arg && arg.isMarshaled) {
        return arg.value;
      }
      return arg;
    });
  }

  _getNetType(value) {
    const type = typeof value;
    const typeMap = {
      'number': Number.isInteger(value) ? 'System.Int32' : 'System.Double',
      'string': 'System.String',
      'boolean': 'System.Boolean',
      'object': 'System.Object'
    };
    return typeMap[type] || 'System.Object';
  }

  stop() {
    if (this.server) {
      this.clients.forEach(client => client.destroy());
      this.clients.clear();
      this.server.close();
      console.log('🛑 Servidor .NET Remoting detenido');
    }
  }
}

// Iniciar servidor si se ejecuta directamente
import { fileURLToPath } from 'url';
import { pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const mainModule = process.argv[1] ? pathToFileURL(process.argv[1]).href : null;

if (import.meta.url === mainModule || process.argv[1]?.includes('dotnet-remoting/server.js')) {
  const server = new DotNetRemotingServer(8080, 'tcp');
  server.start();

  // Manejar señales de terminación
  process.on('SIGINT', () => {
    console.log('\n\n⚠️  Señal de interrupción recibida');
    server.stop();
    process.exit(0);
  });
}
