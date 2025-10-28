/**
 * Script de prueba rápida de procedimientos dinámicos
 * Demuestra todas las capacidades del sistema
 */

import { dynamicProcedureManager } from './src/core/dynamic-procedure-manager.js';

console.log('╔════════════════════════════════════════════════════════╗');
console.log('║   🧪 PRUEBA DE PROCEDIMIENTOS DINÁMICOS              ║');
console.log('╚════════════════════════════════════════════════════════╝');
console.log('');

// 1. Listar procedimientos pre-cargados
console.log('📋 1. PROCEDIMIENTOS DE EJEMPLO PRE-CARGADOS:');
console.log('─'.repeat(60));
const procedures = dynamicProcedureManager.listProcedures();
procedures.forEach((proc, index) => {
  console.log(`${index + 1}. ${proc.name} (${proc.service})`);
  console.log(`   Descripción: ${proc.description}`);
  console.log(`   Parámetros: ${proc.parameters.map(p => `${p.name}:${p.type}`).join(', ')}`);
  console.log('');
});

// 2. Ejecutar procedimientos de ejemplo
console.log('▶️  2. EJECUTANDO PROCEDIMIENTOS DE EJEMPLO:');
console.log('─'.repeat(60));

async function testProcedures() {
  // Test Factorial
  console.log('🔢 Factorial(5):');
  const fact = await dynamicProcedureManager.executeProcedure('Factorial', { n: 5 });
  console.log(`   Resultado: ${fact.result}`);
  console.log(`   Tiempo: ${fact.executionTime}ms`);
  console.log('');

  // Test Fibonacci
  console.log('🔢 Fibonacci(10):');
  const fib = await dynamicProcedureManager.executeProcedure('Fibonacci', { n: 10 });
  console.log(`   Resultado: ${fib.result}`);
  console.log(`   Tiempo: ${fib.executionTime}ms`);
  console.log('');

  // Test IsPrime
  console.log('🔢 IsPrime(17):');
  const prime = await dynamicProcedureManager.executeProcedure('IsPrime', { n: 17 });
  console.log(`   Resultado: ${prime.result}`);
  console.log(`   Tiempo: ${prime.executionTime}ms`);
  console.log('');

  // Test ReverseString
  console.log('🔤 ReverseString("Hello World"):');
  const reverse = await dynamicProcedureManager.executeProcedure('ReverseString', { str: 'Hello World' });
  console.log(`   Resultado: ${reverse.result}`);
  console.log(`   Tiempo: ${reverse.executionTime}ms`);
  console.log('');

  // Test CountVowels
  console.log('🔤 CountVowels("Hello World"):');
  const vowels = await dynamicProcedureManager.executeProcedure('CountVowels', { str: 'Hello World' });
  console.log(`   Resultado: ${vowels.result}`);
  console.log(`   Tiempo: ${vowels.executionTime}ms`);
  console.log('');

  // 3. Crear un nuevo procedimiento
  console.log('➕ 3. CREANDO NUEVO PROCEDIMIENTO:');
  console.log('─'.repeat(60));
  
  const newProc = dynamicProcedureManager.createProcedure({
    name: 'SumArray',
    description: 'Suma todos los elementos de un array',
    parameters: [
      { name: 'numbers', type: 'array', description: 'Array de números' }
    ],
    returnType: 'number',
    service: 'Array',
    code: `
      return numbers.reduce((sum, num) => sum + num, 0);
    `
  });

  if (newProc.success) {
    console.log(`✅ ${newProc.message}`);
    console.log('');

    // Ejecutar el nuevo procedimiento
    console.log('▶️  4. EJECUTANDO NUEVO PROCEDIMIENTO:');
    console.log('─'.repeat(60));
    console.log('🔢 SumArray([1, 2, 3, 4, 5]):');
    const sumResult = await dynamicProcedureManager.executeProcedure('SumArray', { 
      numbers: [1, 2, 3, 4, 5] 
    });
    console.log(`   Resultado: ${sumResult.result}`);
    console.log(`   Tiempo: ${sumResult.executionTime}ms`);
    console.log('');
  }

  // 5. Obtener estadísticas
  console.log('📊 5. ESTADÍSTICAS:');
  console.log('─'.repeat(60));
  const stats = dynamicProcedureManager.getStatistics();
  console.log(`Total de procedimientos: ${stats.totalProcedures}`);
  console.log('Por servicio:');
  Object.entries(stats.byService).forEach(([service, count]) => {
    console.log(`   - ${service}: ${count} procedimientos`);
  });
  console.log('');

  // 6. Exportar procedimiento
  console.log('💾 6. EXPORTAR PROCEDIMIENTO:');
  console.log('─'.repeat(60));
  const exported = dynamicProcedureManager.exportProcedure('Factorial');
  console.log('JSON del procedimiento Factorial:');
  console.log(exported);
  console.log('');

  // 7. Resumen final
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║   ✅ PRUEBAS COMPLETADAS EXITOSAMENTE                 ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('🎯 Características demostradas:');
  console.log('   ✅ Listar procedimientos');
  console.log('   ✅ Ejecutar procedimientos existentes');
  console.log('   ✅ Crear nuevos procedimientos dinámicamente');
  console.log('   ✅ Ejecutar procedimientos recién creados');
  console.log('   ✅ Obtener estadísticas');
  console.log('   ✅ Exportar procedimientos a JSON');
  console.log('');
  console.log('📚 Para más información:');
  console.log('   - Ver DYNAMIC_PROCEDURES.md');
  console.log('   - Ver IMPLEMENTATION_COMPLETE.md');
  console.log('   - Ejecutar: npm run server:grpc');
  console.log('   - Ejecutar: npm run gui');
  console.log('');
}

// Ejecutar pruebas
testProcedures().catch(error => {
  console.error('❌ Error en las pruebas:', error);
  process.exit(1);
});
