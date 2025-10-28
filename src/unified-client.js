/**
 * Cliente unificado que usa el sistema modular de protocolos
 * Este cliente puede cambiar entre diferentes protocolos de forma transparente
 */

import { ProtocolFactory, SystemConfig, SystemUtils } from './core/protocol-factory.js';
import { GrpcProtocolAdapter } from './grpc/grpc-adapter.js';
import readline from 'readline';

// Registrar protocolos disponibles
ProtocolFactory.registerProtocol('grpc', new GrpcProtocolAdapter());

class UnifiedClient {
  constructor(protocol = null) {
    this.protocol = protocol || SystemConfig.getDefaultProtocol();
    this.client = null;
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  async initialize() {
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║    🌐 CLIENTE UNIFICADO DE PROCEDIMIENTOS REMOTOS     ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    // Mostrar protocolos disponibles
    const protocols = ProtocolFactory.getAvailableProtocols();
    console.log('📋 Protocolos disponibles:');
    protocols.forEach((p, i) => {
      const marker = p === this.protocol ? '✓' : ' ';
      console.log(`   [${marker}] ${i + 1}. ${p.toUpperCase()}`);
    });

    console.log(`\n🔌 Usando protocolo: ${this.protocol.toUpperCase()}`);
    console.log(`📡 Dirección: ${SystemConfig.getDefaultAddress()}\n`);

    // Crear cliente
    this.client = ProtocolFactory.createClient(this.protocol, SystemConfig.getDefaultAddress());
    this.client.connect();
  }

  showMenu() {
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║                    MENÚ PRINCIPAL                      ║');
    console.log('╠════════════════════════════════════════════════════════╣');
    console.log('║  OPERACIONES MATEMÁTICAS:                              ║');
    console.log('║    1. Sumar                                            ║');
    console.log('║    2. Restar                                           ║');
    console.log('║    3. Multiplicar                                      ║');
    console.log('║    4. Dividir                                          ║');
    console.log('║    5. Potencia                                         ║');
    console.log('║    6. Raíz cuadrada                                    ║');
    console.log('║                                                        ║');
    console.log('║  GESTIÓN DE USUARIOS:                                  ║');
    console.log('║    7. Crear usuario                                    ║');
    console.log('║    8. Consultar usuario                                ║');
    console.log('║    9. Listar usuarios                                  ║');
    console.log('║                                                        ║');
    console.log('║  SISTEMA:                                              ║');
    console.log('║   10. Información del servidor                         ║');
    console.log('║   11. Cambiar protocolo                                ║');
    console.log('║   12. Estadísticas del sistema                         ║');
    console.log('║    0. Salir                                            ║');
    console.log('╚════════════════════════════════════════════════════════╝');
  }

  async handleOperation(option) {
    try {
      switch (option) {
        case '1': {
          const a = parseFloat(await this.question('Primer número: '));
          const b = parseFloat(await this.question('Segundo número: '));
          const result = await this.client.invoke('add', { a, b });
          if (result.isSuccess()) {
            const data = result.getData();
            console.log(`\n✅ ${data.message}`);
            console.log(`📊 Resultado: ${data.result}`);
          } else {
            console.log(`\n❌ Error: ${result.getError()}`);
          }
          break;
        }
        case '2': {
          const a = parseFloat(await this.question('Primer número: '));
          const b = parseFloat(await this.question('Segundo número: '));
          const result = await this.client.invoke('subtract', { a, b });
          if (result.isSuccess()) {
            const data = result.getData();
            console.log(`\n✅ ${data.message}`);
            console.log(`📊 Resultado: ${data.result}`);
          } else {
            console.log(`\n❌ Error: ${result.getError()}`);
          }
          break;
        }
        case '3': {
          const a = parseFloat(await this.question('Primer número: '));
          const b = parseFloat(await this.question('Segundo número: '));
          const result = await this.client.invoke('multiply', { a, b });
          if (result.isSuccess()) {
            const data = result.getData();
            console.log(`\n✅ ${data.message}`);
            console.log(`📊 Resultado: ${data.result}`);
          } else {
            console.log(`\n❌ Error: ${result.getError()}`);
          }
          break;
        }
        case '4': {
          const a = parseFloat(await this.question('Dividendo: '));
          const b = parseFloat(await this.question('Divisor: '));
          const result = await this.client.invoke('divide', { a, b });
          if (result.isSuccess()) {
            const data = result.getData();
            console.log(`\n✅ ${data.message}`);
            console.log(`📊 Resultado: ${data.result}`);
          } else {
            console.log(`\n❌ Error: ${result.getError()}`);
          }
          break;
        }
        case '5': {
          const a = parseFloat(await this.question('Base: '));
          const b = parseFloat(await this.question('Exponente: '));
          const result = await this.client.invoke('power', { a, b });
          if (result.isSuccess()) {
            const data = result.getData();
            console.log(`\n✅ ${data.message}`);
            console.log(`📊 Resultado: ${data.result}`);
          } else {
            console.log(`\n❌ Error: ${result.getError()}`);
          }
          break;
        }
        case '6': {
          const value = parseFloat(await this.question('Número: '));
          const result = await this.client.invoke('squareRoot', { value });
          if (result.isSuccess()) {
            const data = result.getData();
            console.log(`\n✅ ${data.message}`);
            console.log(`📊 Resultado: ${data.result}`);
          } else {
            console.log(`\n❌ Error: ${result.getError()}`);
          }
          break;
        }
        case '7': {
          const name = await this.question('Nombre: ');
          const email = await this.question('Email: ');
          const age = parseInt(await this.question('Edad: '));
          const result = await this.client.invoke('createUser', { name, email, age });
          if (result.isSuccess()) {
            const data = result.getData();
            console.log(`\n✅ ${data.message}`);
            console.log(`👤 ID: ${data.user.id}`);
          } else {
            console.log(`\n❌ Error: ${result.getError()}`);
          }
          break;
        }
        case '8': {
          const id = parseInt(await this.question('ID del usuario: '));
          const result = await this.client.invoke('getUser', { id });
          if (result.isSuccess()) {
            const user = result.getData();
            console.log('\n👤 Usuario:');
            console.log(`   ID: ${user.id}`);
            console.log(`   Nombre: ${user.name}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Edad: ${user.age}`);
          } else {
            console.log(`\n❌ Error: ${result.getError()}`);
          }
          break;
        }
        case '9': {
          const result = await this.client.invoke('listUsers', {});
          if (result.isSuccess()) {
            const data = result.getData();
            console.log(`\n📋 Usuarios registrados (${data.count}):`);
            data.users.forEach(u => {
              console.log(`   • ${u.name} (${u.email}) - ${u.age} años [ID: ${u.id}]`);
            });
          } else {
            console.log(`\n❌ Error: ${result.getError()}`);
          }
          break;
        }
        case '10': {
          const result = await this.client.getServerInfo();
          if (result.isSuccess()) {
            const info = result.getData();
            console.log('\n📋 Información del servidor:');
            console.log(`   Nombre: ${info.serverName}`);
            console.log(`   Versión: ${info.version}`);
            console.log(`   Protocolo: ${info.protocol}`);
            console.log(`   Conexiones: ${info.activeConnections}`);
            console.log(`   Timestamp: ${new Date(parseInt(info.timestamp)).toLocaleString()}`);
          } else {
            console.log(`\n❌ Error: ${result.getError()}`);
          }
          break;
        }
        case '11': {
          await this.changeProtocol();
          break;
        }
        case '12': {
          const stats = SystemUtils.getSystemStats();
          console.log('\n📊 Estadísticas del sistema:');
          console.log(`   Protocolos disponibles: ${stats.availableProtocols.join(', ')}`);
          console.log(`   Protocolo actual: ${this.protocol}`);
          console.log(`   Puerto por defecto: ${stats.defaultPort}`);
          console.log(`   Dirección: ${stats.defaultAddress}`);
          console.log(`   Timestamp: ${stats.timestamp}`);
          break;
        }
        default:
          console.log('\n❌ Opción no válida');
      }
    } catch (error) {
      console.error(`\n❌ Error: ${error.message}`);
    }
  }

  async changeProtocol() {
    const protocols = ProtocolFactory.getAvailableProtocols();
    console.log('\n📋 Protocolos disponibles:');
    protocols.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.toUpperCase()}`);
    });

    const choice = await this.question('\nSeleccione protocolo (número): ');
    const index = parseInt(choice) - 1;

    if (index >= 0 && index < protocols.length) {
      const newProtocol = protocols[index];
      console.log(`\n🔄 Cambiando a protocolo ${newProtocol.toUpperCase()}...`);
      
      this.client.close();
      this.protocol = newProtocol;
      this.client = ProtocolFactory.createClient(this.protocol, SystemConfig.getDefaultAddress());
      this.client.connect();
      
      console.log('✅ Protocolo cambiado exitosamente');
    } else {
      console.log('❌ Opción inválida');
    }
  }

  question(prompt) {
    return new Promise((resolve) => {
      this.rl.question(prompt, resolve);
    });
  }

  async start() {
    await this.initialize();

    let running = true;
    while (running) {
      this.showMenu();
      const option = await this.question('\n👉 Opción: ');

      if (option === '0') {
        running = false;
        console.log('\n👋 Cerrando cliente...');
      } else {
        await this.handleOperation(option);
        if (running) {
          await this.question('\nPresione Enter para continuar...');
        }
      }
    }

    this.close();
  }

  close() {
    if (this.client) {
      this.client.close();
    }
    this.rl.close();
    console.log('✅ Cliente cerrado correctamente\n');
  }
}

// Punto de entrada
const client = new UnifiedClient();
client.start().catch(error => {
  console.error('❌ Error fatal:', error);
  process.exit(1);
});
