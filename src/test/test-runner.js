/**
 * Script de pruebas automatizadas para el sistema de procedimientos remotos
 */

import { ProtocolFactory, SystemConfig } from '../core/protocol-factory.js';
import { GrpcProtocolAdapter } from '../grpc/grpc-adapter.js';

// Registrar protocolos
ProtocolFactory.registerProtocol('grpc', new GrpcProtocolAdapter());

class TestRunner {
  constructor() {
    this.passedTests = 0;
    this.failedTests = 0;
    this.tests = [];
  }

  async runTest(name, testFn) {
    process.stdout.write(`🧪 ${name}... `);
    try {
      await testFn();
      console.log('✅ PASS');
      this.passedTests++;
      this.tests.push({ name, status: 'PASS', error: null });
    } catch (error) {
      console.log('❌ FAIL');
      console.log(`   Error: ${error.message}`);
      this.failedTests++;
      this.tests.push({ name, status: 'FAIL', error: error.message });
    }
  }

  printSummary() {
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║              RESUMEN DE PRUEBAS                        ║');
    console.log('╠════════════════════════════════════════════════════════╣');
    console.log(`║  Total de pruebas: ${(this.passedTests + this.failedTests).toString().padEnd(33)} ║`);
    console.log(`║  Exitosas: ${this.passedTests.toString().padEnd(41)} ║`);
    console.log(`║  Fallidas: ${this.failedTests.toString().padEnd(41)} ║`);
    console.log('╚════════════════════════════════════════════════════════╝\n');

    if (this.failedTests === 0) {
      console.log('🎉 ¡Todas las pruebas pasaron exitosamente!\n');
    } else {
      console.log('⚠️  Algunas pruebas fallaron. Revise los detalles arriba.\n');
    }
  }
}

async function runAllTests() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║    🧪 EJECUTANDO SUITE DE PRUEBAS AUTOMATIZADAS       ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  const runner = new TestRunner();
  let client = null;

  try {
    // ============================================
    // PRUEBAS DE CONFIGURACIÓN Y FACTORY
    // ============================================
    console.log('📋 Grupo 1: Pruebas de configuración\n');

    await runner.runTest('Protocolo gRPC está registrado', () => {
      const protocols = ProtocolFactory.getAvailableProtocols();
      if (!protocols.includes('grpc')) {
        throw new Error('gRPC no está registrado');
      }
    });

    await runner.runTest('Crear cliente gRPC', () => {
      client = ProtocolFactory.createClient('grpc', 'localhost:50051');
      if (!client) {
        throw new Error('No se pudo crear el cliente');
      }
    });

    await runner.runTest('Conectar al servidor', () => {
      client.connect();
      if (!client.connected) {
        throw new Error('No se pudo conectar');
      }
    });

    // ============================================
    // PRUEBAS DE OPERACIONES MATEMÁTICAS
    // ============================================
    console.log('\n📋 Grupo 2: Operaciones matemáticas\n');

    await runner.runTest('Suma: 10 + 5 = 15', async () => {
      const result = await client.invoke('add', { a: 10, b: 5 });
      if (!result.isSuccess()) throw new Error(result.getError());
      const data = result.getData();
      if (data.result !== 15) throw new Error(`Esperado 15, obtenido ${data.result}`);
    });

    await runner.runTest('Resta: 20 - 8 = 12', async () => {
      const result = await client.invoke('subtract', { a: 20, b: 8 });
      if (!result.isSuccess()) throw new Error(result.getError());
      const data = result.getData();
      if (data.result !== 12) throw new Error(`Esperado 12, obtenido ${data.result}`);
    });

    await runner.runTest('Multiplicación: 6 * 7 = 42', async () => {
      const result = await client.invoke('multiply', { a: 6, b: 7 });
      if (!result.isSuccess()) throw new Error(result.getError());
      const data = result.getData();
      if (data.result !== 42) throw new Error(`Esperado 42, obtenido ${data.result}`);
    });

    await runner.runTest('División: 100 / 4 = 25', async () => {
      const result = await client.invoke('divide', { a: 100, b: 4 });
      if (!result.isSuccess()) throw new Error(result.getError());
      const data = result.getData();
      if (data.result !== 25) throw new Error(`Esperado 25, obtenido ${data.result}`);
    });

    await runner.runTest('Potencia: 2^10 = 1024', async () => {
      const result = await client.invoke('power', { a: 2, b: 10 });
      if (!result.isSuccess()) throw new Error(result.getError());
      const data = result.getData();
      if (data.result !== 1024) throw new Error(`Esperado 1024, obtenido ${data.result}`);
    });

    await runner.runTest('Raíz cuadrada: √144 = 12', async () => {
      const result = await client.invoke('squareRoot', { value: 144 });
      if (!result.isSuccess()) throw new Error(result.getError());
      const data = result.getData();
      if (data.result !== 12) throw new Error(`Esperado 12, obtenido ${data.result}`);
    });

    // ============================================
    // PRUEBAS DE MANEJO DE ERRORES
    // ============================================
    console.log('\n📋 Grupo 3: Manejo de errores\n');

    await runner.runTest('División por cero debe fallar', async () => {
      const result = await client.invoke('divide', { a: 10, b: 0 });
      if (result.isSuccess()) {
        throw new Error('Se esperaba un error pero la operación fue exitosa');
      }
    });

    await runner.runTest('Raíz cuadrada de negativo debe fallar', async () => {
      const result = await client.invoke('squareRoot', { value: -25 });
      if (result.isSuccess()) {
        throw new Error('Se esperaba un error pero la operación fue exitosa');
      }
    });

    // ============================================
    // PRUEBAS DE GESTIÓN DE USUARIOS
    // ============================================
    console.log('\n📋 Grupo 4: Gestión de usuarios\n');

    let userId1, userId2;

    await runner.runTest('Crear usuario 1', async () => {
      const result = await client.invoke('createUser', {
        name: 'Test User 1',
        email: 'test1@example.com',
        age: 25
      });
      if (!result.isSuccess()) throw new Error(result.getError());
      const data = result.getData();
      userId1 = data.user.id;
      if (!userId1) throw new Error('No se obtuvo ID de usuario');
    });

    await runner.runTest('Crear usuario 2', async () => {
      const result = await client.invoke('createUser', {
        name: 'Test User 2',
        email: 'test2@example.com',
        age: 30
      });
      if (!result.isSuccess()) throw new Error(result.getError());
      const data = result.getData();
      userId2 = data.user.id;
      if (!userId2) throw new Error('No se obtuvo ID de usuario');
    });

    await runner.runTest('Obtener usuario por ID', async () => {
      const result = await client.invoke('getUser', { id: userId1 });
      if (!result.isSuccess()) throw new Error(result.getError());
      const user = result.getData();
      if (user.name !== 'Test User 1') {
        throw new Error('Datos de usuario incorrectos');
      }
    });

    await runner.runTest('Listar usuarios (debe haber al menos 2)', async () => {
      const result = await client.invoke('listUsers', {});
      if (!result.isSuccess()) throw new Error(result.getError());
      const data = result.getData();
      if (data.count < 2) {
        throw new Error(`Se esperaban al menos 2 usuarios, se encontraron ${data.count}`);
      }
    });

    await runner.runTest('Actualizar usuario', async () => {
      const result = await client.invoke('updateUser', {
        id: userId1,
        name: 'Test User 1 Updated',
        email: 'test1.updated@example.com',
        age: 26
      });
      if (!result.isSuccess()) throw new Error(result.getError());
    });

    await runner.runTest('Verificar actualización de usuario', async () => {
      const result = await client.invoke('getUser', { id: userId1 });
      if (!result.isSuccess()) throw new Error(result.getError());
      const user = result.getData();
      if (user.name !== 'Test User 1 Updated') {
        throw new Error('Usuario no se actualizó correctamente');
      }
    });

    await runner.runTest('Eliminar usuario', async () => {
      const result = await client.invoke('deleteUser', { id: userId2 });
      if (!result.isSuccess()) throw new Error(result.getError());
    });

    await runner.runTest('Usuario eliminado no debe existir', async () => {
      const result = await client.invoke('getUser', { id: userId2 });
      if (result.isSuccess()) {
        throw new Error('Se esperaba que el usuario no existiera');
      }
    });

    // ============================================
    // PRUEBAS DE INFORMACIÓN DEL SERVIDOR
    // ============================================
    console.log('\n📋 Grupo 5: Información del servidor\n');

    await runner.runTest('Obtener información del servidor', async () => {
      const result = await client.getServerInfo();
      if (!result.isSuccess()) throw new Error(result.getError());
      const info = result.getData();
      if (!info.serverName || !info.version) {
        throw new Error('Información del servidor incompleta');
      }
    });

    // ============================================
    // PRUEBAS DE PROCEDIMIENTOS INEXISTENTES
    // ============================================
    console.log('\n📋 Grupo 6: Manejo de procedimientos inexistentes\n');

    await runner.runTest('Invocar procedimiento inexistente debe fallar', async () => {
      const result = await client.invoke('nonExistentProcedure', {});
      if (result.isSuccess()) {
        throw new Error('Se esperaba un error');
      }
    });

  } catch (error) {
    console.error(`\n❌ Error fatal durante las pruebas: ${error.message}`);
  } finally {
    if (client) {
      client.close();
    }
    runner.printSummary();
    process.exit(runner.failedTests > 0 ? 1 : 0);
  }
}

// Ejecutar pruebas
console.log('Esperando 2 segundos antes de iniciar pruebas...\n');
setTimeout(() => {
  runAllTests();
}, 2000);
