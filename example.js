/**
 * Ejemplo de uso programático del sistema de procedimientos remotos
 * Este archivo demuestra cómo usar el sistema sin la interfaz interactiva
 */

import { ProtocolFactory, SystemConfig, SystemUtils } from './src/core/protocol-factory.js';
import { GrpcProtocolAdapter } from './src/grpc/grpc-adapter.js';

// Registrar protocolos disponibles
ProtocolFactory.registerProtocol('grpc', new GrpcProtocolAdapter());

async function main() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║    📘 EJEMPLO DE USO PROGRAMÁTICO DEL SISTEMA         ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  // Crear cliente usando el factory
  const client = ProtocolFactory.createClient('grpc', 'localhost:50051');
  
  try {
    // Conectar al servidor
    console.log('🔌 Conectando al servidor...');
    client.connect();
    console.log('✅ Conexión establecida\n');

    // ============================================
    // EJEMPLO 1: Operaciones Matemáticas
    // ============================================
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 EJEMPLO 1: Operaciones Matemáticas');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Suma
    let result = await client.invoke('add', { a: 25, b: 17 });
    if (result.isSuccess()) {
      const data = result.getData();
      console.log(`✅ Suma: 25 + 17 = ${data.result}`);
    }

    // Multiplicación
    result = await client.invoke('multiply', { a: 8, b: 9 });
    if (result.isSuccess()) {
      const data = result.getData();
      console.log(`✅ Multiplicación: 8 × 9 = ${data.result}`);
    }

    // Potencia
    result = await client.invoke('power', { a: 3, b: 4 });
    if (result.isSuccess()) {
      const data = result.getData();
      console.log(`✅ Potencia: 3⁴ = ${data.result}`);
    }

    // Raíz cuadrada
    result = await client.invoke('squareRoot', { value: 256 });
    if (result.isSuccess()) {
      const data = result.getData();
      console.log(`✅ Raíz cuadrada: √256 = ${data.result}`);
    }

    // ============================================
    // EJEMPLO 2: Manejo de Errores
    // ============================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('⚠️  EJEMPLO 2: Manejo de Errores');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Intentar división por cero
    result = await client.invoke('divide', { a: 10, b: 0 });
    if (!result.isSuccess()) {
      console.log(`❌ División por cero: ${result.getError()}`);
    }

    // Intentar raíz cuadrada de número negativo
    result = await client.invoke('squareRoot', { value: -16 });
    if (!result.isSuccess()) {
      console.log(`❌ Raíz de negativo: ${result.getError()}`);
    }

    // ============================================
    // EJEMPLO 3: Gestión de Usuarios
    // ============================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👥 EJEMPLO 3: Gestión de Usuarios (CRUD)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // CREATE: Crear usuarios
    console.log('📝 Creando usuarios...');
    const user1 = await client.invoke('createUser', {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      age: 28
    });
    
    const user2 = await client.invoke('createUser', {
      name: 'Bob Smith',
      email: 'bob@example.com',
      age: 35
    });

    if (user1.isSuccess() && user2.isSuccess()) {
      console.log(`✅ Usuario 1 creado: ID=${user1.getData().user.id}`);
      console.log(`✅ Usuario 2 creado: ID=${user2.getData().user.id}`);
    }

    // READ: Leer usuarios
    console.log('\n📖 Listando usuarios...');
    const userList = await client.invoke('listUsers', {});
    if (userList.isSuccess()) {
      const data = userList.getData();
      console.log(`✅ Total de usuarios: ${data.count}`);
      data.users.forEach(u => {
        console.log(`   • ${u.name} (${u.email}) - ${u.age} años`);
      });
    }

    // UPDATE: Actualizar usuario
    console.log('\n✏️  Actualizando usuario...');
    const userId = user1.getData().user.id;
    const updateResult = await client.invoke('updateUser', {
      id: userId,
      name: 'Alice Johnson Updated',
      email: 'alice.new@example.com',
      age: 29
    });
    
    if (updateResult.isSuccess()) {
      console.log(`✅ Usuario ${userId} actualizado`);
    }

    // Verificar actualización
    const updatedUser = await client.invoke('getUser', { id: userId });
    if (updatedUser.isSuccess()) {
      const u = updatedUser.getData();
      console.log(`✅ Datos actualizados: ${u.name} (${u.email})`);
    }

    // DELETE: Eliminar usuario
    console.log('\n🗑️  Eliminando usuario...');
    const deleteResult = await client.invoke('deleteUser', { id: user2.getData().user.id });
    if (deleteResult.isSuccess()) {
      console.log('✅ Usuario eliminado correctamente');
    }

    // ============================================
    // EJEMPLO 4: Información del Servidor
    // ============================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🖥️  EJEMPLO 4: Información del Servidor');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const serverInfo = await client.getServerInfo();
    if (serverInfo.isSuccess()) {
      const info = serverInfo.getData();
      console.log('📋 Información del servidor:');
      console.log(`   • Nombre: ${info.serverName}`);
      console.log(`   • Versión: ${info.version}`);
      console.log(`   • Protocolo: ${info.protocol}`);
      console.log(`   • Conexiones activas: ${info.activeConnections}`);
      console.log(`   • Timestamp: ${new Date(parseInt(info.timestamp)).toLocaleString()}`);
    }

    // ============================================
    // EJEMPLO 5: Estadísticas del Sistema
    // ============================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 EJEMPLO 5: Estadísticas del Sistema');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const stats = SystemUtils.getSystemStats();
    console.log('🔧 Configuración del sistema:');
    console.log(`   • Protocolos disponibles: ${stats.availableProtocols.join(', ')}`);
    console.log(`   • Protocolo por defecto: ${stats.defaultProtocol}`);
    console.log(`   • Puerto: ${stats.defaultPort}`);
    console.log(`   • Dirección: ${stats.defaultAddress}`);

    // ============================================
    // EJEMPLO 6: Operaciones en Batch
    // ============================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔄 EJEMPLO 6: Operaciones en Batch');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const operations = [
      { name: 'add', params: { a: 100, b: 200 } },
      { name: 'subtract', params: { a: 500, b: 250 } },
      { name: 'multiply', params: { a: 12, b: 12 } },
      { name: 'divide', params: { a: 1000, b: 8 } }
    ];

    console.log('⚡ Ejecutando operaciones en batch...');
    const results = await Promise.all(
      operations.map(op => client.invoke(op.name, op.params))
    );

    results.forEach((res, index) => {
      if (res.isSuccess()) {
        const data = res.getData();
        console.log(`✅ Operación ${index + 1}: ${data.message}`);
      }
    });

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Todos los ejemplos ejecutados correctamente');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error(`\n❌ Error fatal: ${error.message}`);
    console.error(error.stack);
  } finally {
    // Cerrar conexión
    console.log('🔌 Cerrando conexión...');
    client.close();
    console.log('✅ Ejemplo completado\n');
  }
}

// Ejecutar ejemplo
main().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
