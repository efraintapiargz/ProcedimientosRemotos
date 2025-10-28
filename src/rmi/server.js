import net from 'net';
import { RmiRegistry, RmiSerializer } from './rmi-adapter.js';
import { dynamicProcedureManager } from '../core/dynamic-procedure-manager.js';

/**
 * Servidor RMI (Remote Method Invocation)
 * Simula el comportamiento de Java RMI
 */
export class RmiServer {
  constructor(port = 1099) {
    this.port = port;
    this.server = null;
    this.registry = new RmiRegistry();
    this.clients = new Set();
    
    // Registrar servicios
    this._registerServices();
  }

  _registerServices() {
    // Servicio Calculator
    this.registry.bind('Calculator', {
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
        serverName: 'RMI Multi-Protocol Server',
        version: '1.0.0',
        protocol: 'RMI',
        timestamp: Date.now()
      })
    });

    // Servicio UserService
    const users = new Map();
    let userId = 1;

    this.registry.bind('UserService', {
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

    console.log('✅ Servicios RMI registrados');
  }

  start() {
    this.server = net.createServer((socket) => {
      this.clients.add(socket);
      console.log(`🔗 Cliente RMI conectado desde ${socket.remoteAddress}:${socket.remotePort}`);

      let buffer = '';

      socket.on('data', async (data) => {
        buffer += data.toString();
        const messages = buffer.split('\n');
        buffer = messages.pop() || '';

        for (const msg of messages) {
          if (msg.trim()) {
            try {
              const request = JSON.parse(msg);
              const response = await this._handleRequest(request);
              socket.write(JSON.stringify(response) + '\n');
            } catch (e) {
              socket.write(JSON.stringify({
                success: false,
                error: e.message
              }) + '\n');
            }
          }
        }
      });

      socket.on('close', () => {
        this.clients.delete(socket);
        console.log('🔌 Cliente RMI desconectado');
      });

      socket.on('error', (err) => {
        console.error('❌ Error en socket RMI:', err.message);
        this.clients.delete(socket);
      });
    });

    this.server.listen(this.port, () => {
      console.log('');
      console.log('═══════════════════════════════════════════════════════');
      console.log('🚀  SERVIDOR RMI INICIADO');
      console.log('═══════════════════════════════════════════════════════');
      console.log(`📡 Puerto: ${this.port}`);
      console.log(`🔗 Dirección: localhost:${this.port}`);
      console.log(`📋 Servicios registrados: ${this.registry.list().join(', ')}`);
      console.log('═══════════════════════════════════════════════════════');
      console.log('');
    });
  }

  async _handleRequest(request) {
    const { id, type, service, method, params } = request;

    try {
      if (type === 'rmi_call') {
        const remoteObject = this.registry.lookup(service);
        
        if (!remoteObject) {
          throw new Error(`Servicio '${service}' no encontrado`);
        }

        const methodFn = remoteObject[method];
        
        if (!methodFn) {
          throw new Error(`Método '${method}' no encontrado en servicio '${service}'`);
        }

        // Ejecutar método
        const startTime = Date.now();
        const result = await methodFn(...Object.values(params));
        const executionTime = Date.now() - startTime;

        console.log(`[RMI] ${service}.${method} ejecutado en ${executionTime}ms`);

        return {
          id,
          success: true,
          result,
          executionTime,
          timestamp: new Date().toISOString()
        };
      } else if (type === 'list_services') {
        return {
          id,
          success: true,
          services: this.registry.list()
        };
      } else if (type === 'dynamic_procedure') {
        // Soporte para procedimientos dinámicos
        const result = await dynamicProcedureManager.executeProcedure(method, params);
        return {
          id,
          success: result.success,
          result: result.result,
          error: result.error
        };
      }
    } catch (error) {
      console.error(`❌ Error en RMI: ${error.message}`);
      return {
        id,
        success: false,
        error: error.message
      };
    }
  }

  stop() {
    if (this.server) {
      this.clients.forEach(client => client.destroy());
      this.clients.clear();
      this.server.close();
      console.log('🛑 Servidor RMI detenido');
    }
  }
}

// Iniciar servidor si se ejecuta directamente
import { fileURLToPath } from 'url';
import { pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const mainModule = process.argv[1] ? pathToFileURL(process.argv[1]).href : null;

if (import.meta.url === mainModule || process.argv[1]?.includes('rmi/server.js')) {
  const server = new RmiServer(1099);
  server.start();

  // Manejar señales de terminación
  process.on('SIGINT', () => {
    console.log('\n\n⚠️  Señal de interrupción recibida');
    server.stop();
    process.exit(0);
  });
}
