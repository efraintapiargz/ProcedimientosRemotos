# 🎯 Procedimientos Dinámicos - Guía Completa

## 📋 Índice
- [¿Qué son los Procedimientos Dinámicos?](#qué-son-los-procedimientos-dinámicos)
- [Características](#características)
- [Uso desde la GUI](#uso-desde-la-gui)
- [Uso Programático](#uso-programático)
- [Ejemplos](#ejemplos)
- [API Completa](#api-completa)

---

## ¿Qué son los Procedimientos Dinámicos?

Los **Procedimientos Dinámicos** permiten crear, registrar y ejecutar nuevas funciones remotas **en tiempo de ejecución**, sin necesidad de:
- ❌ Reiniciar el servidor
- ❌ Modificar archivos `.proto`
- ❌ Recompilar código
- ❌ Desplegar nuevas versiones

## ✨ Características

### 1. Creación en Caliente
```javascript
// Crear un procedimiento desde código JavaScript
dynamicProcedureManager.createProcedure({
  name: 'Factorial',
  description: 'Calcula el factorial de un número',
  parameters: [
    { name: 'n', type: 'number', description: 'Número entero positivo' }
  ],
  returnType: 'number',
  service: 'Math',
  code: `
    if (n < 0) throw new Error('No se permiten números negativos');
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  `
});
```

### 2. Ejecución Inmediata
```javascript
// Ejecutar el procedimiento recién creado
const result = await dynamicProcedureManager.executeProcedure('Factorial', { n: 5 });
console.log(result); // { success: true, result: 120, executionTime: 1 }
```

### 3. Gestión Completa
- ✅ **Crear** procedimientos nuevos
- ✅ **Listar** todos los procedimientos
- ✅ **Obtener** información de un procedimiento
- ✅ **Actualizar** procedimientos existentes
- ✅ **Eliminar** procedimientos
- ✅ **Exportar/Importar** en formato JSON

---

## 🖥️ Uso desde la GUI

### 1. Abrir el Editor de Procedimientos

```powershell
npm run gui
```

En la interfaz gráfica:
1. Conectarse a un servidor (gRPC, RMI o .NET Remoting)
2. Click en **"📝 Crear Procedimiento"** en el menú lateral
3. Se abrirá el editor de procedimientos

### 2. Crear un Procedimiento

**Panel del Editor:**
```
┌─────────────────────────────────────────┐
│ 📝 EDITOR DE PROCEDIMIENTOS DINÁMICOS   │
├─────────────────────────────────────────┤
│ Nombre:        [Factorial            ]  │
│ Descripción:   [Calcula factorial... ]  │
│ Servicio:      [Math                 ]  │
│ Tipo Retorno:  [number               ]  │
│                                          │
│ Parámetros:                              │
│  ┌──────────────────────────────────┐   │
│  │ Nombre: n                         │   │
│  │ Tipo: number                      │   │
│  │ Descripción: Número entero        │   │
│  └──────────────────────────────────┘   │
│  [+ Agregar Parámetro]                   │
│                                          │
│ Código JavaScript:                       │
│  ┌──────────────────────────────────┐   │
│  │ if (n < 0) {                      │   │
│  │   throw new Error('...');         │   │
│  │ }                                 │   │
│  │ // ... código aquí                │   │
│  └──────────────────────────────────┘   │
│                                          │
│ [💾 Guardar] [▶️ Probar] [🗑️ Cancelar]  │
└─────────────────────────────────────────┘
```

### 3. Ejecutar el Procedimiento

Una vez creado:
1. Aparecerá en la lista de procedimientos disponibles
2. Seleccionarlo del dropdown
3. Ingresar parámetros
4. Click en **"Ejecutar Procedimiento"**

---

## 💻 Uso Programático

### Via gRPC

```javascript
import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';

// 1. Cargar el servicio DynamicProcedureService
const packageDefinition = protoLoader.loadSync('src/grpc/protos/dynamic.proto');
const dynamicProto = grpc.loadPackageDefinition(packageDefinition).dynamic;

const client = new dynamicProto.DynamicProcedureService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

// 2. Crear procedimiento
client.CreateProcedure({
  name: 'Fibonacci',
  description: 'Calcula el n-ésimo número de Fibonacci',
  parameters: [
    { name: 'n', type: 'number', description: 'Posición en la secuencia' }
  ],
  returnType: 'number',
  service: 'Math',
  code: `
    if (n <= 0) throw new Error('n debe ser mayor que 0');
    if (n === 1 || n === 2) return 1;
    let a = 1, b = 1;
    for (let i = 3; i <= n; i++) {
      const temp = a + b;
      a = b;
      b = temp;
    }
    return b;
  `
}, (err, response) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Procedimiento creado:', response);
  }
});

// 3. Ejecutar procedimiento
client.ExecuteProcedure({
  name: 'Fibonacci',
  params: { n: '10' }
}, (err, response) => {
  if (response.success) {
    console.log('Resultado:', JSON.parse(response.result)); // 55
  }
});

// 4. Listar todos los procedimientos
client.ListProcedures({}, (err, response) => {
  console.log('Total de procedimientos:', response.total);
  response.procedures.forEach(proc => {
    console.log(`- ${proc.name}: ${proc.description}`);
  });
});
```

### Via API JavaScript Directa

```javascript
import { dynamicProcedureManager } from './src/core/dynamic-procedure-manager.js';

// Crear
const createResult = dynamicProcedureManager.createProcedure({
  name: 'IsPrime',
  description: 'Verifica si un número es primo',
  parameters: [{ name: 'n', type: 'number' }],
  returnType: 'boolean',
  service: 'Math',
  code: `
    if (n <= 1) return false;
    if (n <= 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;
    for (let i = 5; i * i <= n; i += 6) {
      if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
  `
});

// Ejecutar
const execResult = await dynamicProcedureManager.executeProcedure('IsPrime', { n: 17 });
console.log(execResult.result); // true

// Listar
const procedures = dynamicProcedureManager.listProcedures();
console.log('Procedimientos:', procedures);

// Obtener información
const info = dynamicProcedureManager.getProcedure('IsPrime');
console.log('Info:', info);

// Exportar a JSON
const json = dynamicProcedureManager.exportProcedure('IsPrime');
console.log('JSON:', json);

// Importar desde JSON
dynamicProcedureManager.importProcedure(json);

// Eliminar
dynamicProcedureManager.deleteProcedure('IsPrime');
```

---

## 📚 Ejemplos Incluidos

El sistema incluye **5 procedimientos de ejemplo** pre-cargados:

### 1. Factorial
```javascript
// Uso
executeProcedure('Factorial', { n: 5 }); // 120
```

### 2. Fibonacci
```javascript
// Uso
executeProcedure('Fibonacci', { n: 10 }); // 55
```

### 3. IsPrime
```javascript
// Uso
executeProcedure('IsPrime', { n: 17 }); // true
```

### 4. ReverseString
```javascript
// Uso
executeProcedure('ReverseString', { str: 'Hello' }); // 'olleH'
```

### 5. CountVowels
```javascript
// Uso
executeProcedure('CountVowels', { str: 'Hello World' }); // 3
```

---

## 🔧 API Completa

### DynamicProcedureManager

#### `createProcedure(config)`
Crea un nuevo procedimiento.

**Parámetros:**
```javascript
{
  name: string,          // Nombre único
  description: string,   // Descripción
  parameters: Array<{    // Parámetros
    name: string,
    type: string,
    description: string
  }>,
  returnType: string,    // Tipo de retorno
  code: string,          // Código JavaScript
  service: string        // Servicio (opcional)
}
```

**Retorna:**
```javascript
{
  success: boolean,
  message: string,
  procedure: { ... }
}
```

#### `executeProcedure(name, params)`
Ejecuta un procedimiento.

**Parámetros:**
- `name`: Nombre del procedimiento
- `params`: Objeto con los parámetros

**Retorna:**
```javascript
{
  success: boolean,
  result: any,
  executionTime: number,
  metadata: { ... }
}
```

#### `listProcedures()`
Lista todos los procedimientos.

**Retorna:**
```javascript
[
  {
    name: string,
    description: string,
    parameters: [...],
    returnType: string,
    service: string,
    createdAt: string
  },
  ...
]
```

#### `getProcedure(name)`
Obtiene información de un procedimiento.

#### `deleteProcedure(name)`
Elimina un procedimiento.

#### `updateProcedure(name, config)`
Actualiza un procedimiento existente.

#### `exportProcedure(name)`
Exporta un procedimiento a JSON.

#### `importProcedure(jsonString)`
Importa un procedimiento desde JSON.

#### `getStatistics()`
Obtiene estadísticas de procedimientos.

**Retorna:**
```javascript
{
  totalProcedures: number,
  byService: { [service]: count },
  procedures: [...]
}
```

---

## 🎯 Casos de Uso

### 1. Prototipado Rápido
Crear y probar lógica de negocio sin reiniciar el servidor.

### 2. Personalización por Cliente
Cada cliente puede definir sus propios procedimientos personalizados.

### 3. A/B Testing
Probar diferentes implementaciones de la misma función.

### 4. Hot-fixes
Corregir bugs en producción sin downtime.

### 5. Extensibilidad
Permitir que usuarios/desarrolladores extiendan el sistema dinámicamente.

---

## ⚠️ Consideraciones de Seguridad

### Sandbox de Ejecución
El código se ejecuta en un contexto limitado (`vm.createContext`) con acceso solo a:
- `console`
- `Math`
- `Date`
- `JSON`
- Tipos básicos (`Array`, `Object`, `String`, `Number`, `Boolean`)

### Validación
- ✅ Nombres únicos
- ✅ Código válido JavaScript
- ✅ Parámetros tipados
- ✅ Manejo de errores

### Recomendaciones
- 🔒 Implementar autenticación para crear procedimientos
- 🔒 Limitar recursos (timeout, memoria)
- 🔒 Auditar creación de procedimientos
- 🔒 Validar entrada de usuarios

---

## 🚀 Próximos Pasos

- [ ] Persistencia de procedimientos (base de datos)
- [ ] Versionado de procedimientos
- [ ] Rollback de cambios
- [ ] Métricas de uso
- [ ] Rate limiting
- [ ] Compartir procedimientos entre servidores
- [ ] Editor visual de flujos

---

## 📞 Soporte

Para más información, consultar:
- [README.md](../README.md) - Documentación principal
- [GUI_GUIDE.md](../GUI_GUIDE.md) - Guía de la interfaz gráfica
- [USAGE.md](../USAGE.md) - Guía de uso detallada
