# Guía de Uso del Sistema

## 🚀 Inicio Rápido

### 1. Instalación de dependencias

```bash
npm install
```

### 2. Iniciar el servidor

En una terminal, ejecuta:

```bash
npm run server:grpc
```

Deberías ver:

```
╔════════════════════════════════════════════════════════╗
║   🚀 SERVIDOR gRPC INICIADO CORRECTAMENTE            ║
╠════════════════════════════════════════════════════════╣
║   📡 Escuchando en: 0.0.0.0:50051                    ║
...
```

### 3. Ejecutar el cliente

**Opción A: Cliente gRPC directo**

```bash
npm run client:grpc
```

**Opción B: Cliente unificado (recomendado)**

```bash
npm run client:unified
```

El cliente unificado permite cambiar entre protocolos dinámicamente.

### 4. Ejecutar pruebas

```bash
npm test
```

## 📚 Ejemplos de Uso

### Uso Programático

```javascript
import { ProtocolFactory } from './src/core/protocol-factory.js';
import { GrpcProtocolAdapter } from './src/grpc/grpc-adapter.js';

// Registrar el protocolo
ProtocolFactory.registerProtocol('grpc', new GrpcProtocolAdapter());

// Crear cliente
const client = ProtocolFactory.createClient('grpc', 'localhost:50051');
client.connect();

// Invocar procedimiento remoto
const result = await client.invoke('add', { a: 10, b: 5 });

if (result.isSuccess()) {
  console.log(`Resultado: ${result.getData().result}`); // 15
} else {
  console.error(`Error: ${result.getError()}`);
}

// Cerrar conexión
client.close();
```

### Operaciones Disponibles

#### Calculadora

1. **add** - Suma dos números
   ```javascript
   await client.invoke('add', { a: 10, b: 5 });
   // Resultado: { result: 15, message: "..." }
   ```

2. **subtract** - Resta dos números
   ```javascript
   await client.invoke('subtract', { a: 20, b: 8 });
   // Resultado: { result: 12, message: "..." }
   ```

3. **multiply** - Multiplica dos números
   ```javascript
   await client.invoke('multiply', { a: 6, b: 7 });
   // Resultado: { result: 42, message: "..." }
   ```

4. **divide** - Divide dos números
   ```javascript
   await client.invoke('divide', { a: 100, b: 4 });
   // Resultado: { result: 25, message: "..." }
   ```

5. **power** - Calcula la potencia
   ```javascript
   await client.invoke('power', { a: 2, b: 10 });
   // Resultado: { result: 1024, message: "..." }
   ```

6. **squareRoot** - Calcula la raíz cuadrada
   ```javascript
   await client.invoke('squareRoot', { value: 144 });
   // Resultado: { result: 12, message: "..." }
   ```

#### Gestión de Usuarios

1. **createUser** - Crea un usuario
   ```javascript
   await client.invoke('createUser', {
     name: 'Juan Pérez',
     email: 'juan@example.com',
     age: 30
   });
   ```

2. **getUser** - Obtiene un usuario por ID
   ```javascript
   await client.invoke('getUser', { id: 1 });
   ```

3. **listUsers** - Lista todos los usuarios
   ```javascript
   await client.invoke('listUsers', {});
   ```

4. **updateUser** - Actualiza un usuario
   ```javascript
   await client.invoke('updateUser', {
     id: 1,
     name: 'Juan Pérez Actualizado',
     email: 'juan.nuevo@example.com',
     age: 31
   });
   ```

5. **deleteUser** - Elimina un usuario
   ```javascript
   await client.invoke('deleteUser', { id: 1 });
   ```

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENTE                              │
│  ┌───────────────────────────────────────────────────┐  │
│  │         ProtocolFactory                           │  │
│  │  - Gestiona múltiples protocolos                 │  │
│  │  - Permite cambio dinámico                       │  │
│  └───────────────────────────────────────────────────┘  │
│                        ▼                                │
│  ┌──────────────┬──────────────┬──────────────┐        │
│  │   gRPC       │     RMI      │  .NET Remote │        │
│  │   Adapter    │   Adapter    │    Adapter   │        │
│  └──────────────┴──────────────┴──────────────┘        │
└─────────────────────────────────────────────────────────┘
                        ▼
              ┌─────────────────┐
              │   Red / Internet │
              └─────────────────┘
                        ▼
┌─────────────────────────────────────────────────────────┐
│                    SERVIDOR                             │
│  ┌───────────────────────────────────────────────────┐  │
│  │         Servicios Implementados                   │  │
│  │  ┌─────────────┬─────────────────────────┐       │  │
│  │  │ Calculator  │    UserService          │       │  │
│  │  │  - Add      │    - CreateUser         │       │  │
│  │  │  - Subtract │    - GetUser            │       │  │
│  │  │  - Multiply │    - ListUsers          │       │  │
│  │  │  - Divide   │    - UpdateUser         │       │  │
│  │  │  - Power    │    - DeleteUser         │       │  │
│  │  │  - Sqrt     │                         │       │  │
│  │  └─────────────┴─────────────────────────┘       │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## 🔧 Configuración Avanzada

### Cambiar el puerto del servidor

Edita `SystemConfig` en `src/core/protocol-factory.js`:

```javascript
SystemConfig.setDefaultPort(8080);
```

### Agregar nuevos procedimientos

1. Modifica el archivo `.proto` correspondiente
2. Implementa el procedimiento en `server.js`
3. Agrega el método en `client.js`
4. Actualiza el adaptador en `grpc-adapter.js`

### Agregar un nuevo protocolo

1. Crea un nuevo adaptador que extienda `ProtocolAdapter`
2. Implementa `createClient()` y `createServer()`
3. Registra el protocolo en `ProtocolFactory`

```javascript
import { MyNewProtocolAdapter } from './mynewprotocol/adapter.js';

ProtocolFactory.registerProtocol('mynewprotocol', new MyNewProtocolAdapter());
```

## 🐛 Solución de Problemas

### Error: "Cannot find module"

Asegúrate de haber instalado las dependencias:

```bash
npm install
```

### Error: "Address already in use"

El puerto 50051 ya está en uso. Detén el servidor anterior o cambia el puerto.

### Error de conexión

Verifica que el servidor esté corriendo antes de iniciar el cliente.

## 📊 Métricas y Logging

El servidor registra automáticamente:
- Todas las invocaciones de procedimientos remotos
- Parámetros de entrada
- Resultados de salida
- Errores

Ejemplo de log:

```
[Calculator] Add: 10 + 5 = 15
[UserService] CreateUser: Usuario creado con ID 1
[Calculator] Divide: Error - División por cero
```

## 🧪 Testing

Las pruebas automáticas verifican:
- Operaciones matemáticas básicas
- Gestión de usuarios (CRUD completo)
- Manejo de errores
- Información del servidor
- Procedimientos inexistentes

Para ejecutar:

```bash
npm test
```

## 🔐 Seguridad

**Nota:** Esta implementación usa credenciales inseguras (`createInsecure()`). Para producción, implementa:

- TLS/SSL para comunicación cifrada
- Autenticación de clientes
- Validación de entrada
- Rate limiting
- Logging de auditoría

## 📝 Licencia

ISC
