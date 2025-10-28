# Sistema Cliente-Servidor Multi-Protocolo para Procedimientos Remotos

Sistema modular para la **creación, implementación y prueba de procedimientos remotos** usando JavaScript. Soporta múltiples protocolos de comunicación: **gRPC, RMI y .NET Remoting**.

## 🌟 **NUEVO**: Procedimientos Dinámicos

✨ **Ahora puedes crear procedimientos remotos en tiempo de ejecución** sin reiniciar el servidor.  
� Ver [DYNAMIC_PROCEDURES.md](DYNAMIC_PROCEDURES.md) para la guía completa.

## �📚 Documentación

- **[🚀 INICIO RÁPIDO](QUICKSTART.md)** - Comienza en 3 pasos
- **[🎨 GUÍA DE LA GUI](GUI_GUIDE.md)** - Interfaz gráfica completa
- **[📝 PROCEDIMIENTOS DINÁMICOS](DYNAMIC_PROCEDURES.md)** - Crear procedimientos en caliente ⭐ NUEVO
- **[📘 GUÍA DE USO](USAGE.md)** - Documentación detallada
- **[📁 ESTRUCTURA DEL PROYECTO](PROJECT_STRUCTURE.md)** - Arquitectura completa
- **[📝 example.js](example.js)** - Ejemplos de código

## 📋 Características

### ✅ Implementado y Funcional

- ✅ **Arquitectura modular** que permite cambiar entre diferentes protocolos
- ✅ **Protocolo gRPC** completamente implementado
- ✅ **Protocolo RMI** (Remote Method Invocation) ⭐ NUEVO
- ✅ **Protocolo .NET Remoting** ⭐ NUEVO
- ✅ **Procedimientos Dinámicos** - Crear en tiempo de ejecución ⭐ NUEVO
- ✅ **Interfaz Gráfica (GUI)** completa con Electron
- ✅ **Clientes de consola** interactivos
- ✅ **12 procedimientos remotos** de ejemplo pre-implementados
- ✅ **5 procedimientos dinámicos** de ejemplo incluidos
- ✅ **Gestión de usuarios** (CRUD completo)
- ✅ **Manejo de errores** y respuestas
- ✅ **Suite de pruebas** automatizadas

### 🎯 Capacidades Principales

1. **Crear Procedimientos Dinámicamente**
   - Sin reiniciar servidor
   - Código JavaScript en caliente
   - Gestión completa (CRUD)

2. **Ejecutar Procedimientos**
   - Via GUI visual
   - Via clientes de consola
   - Via código programático

3. **Multi-Protocolo**
   - gRPC (puerto 50051)
   - RMI (puerto 1099)
   - .NET Remoting (puerto 8080)

## 🏗️ Estructura del Proyecto

```
RMI/
├── src/
│   ├── grpc/                 # Implementación gRPC
│   │   ├── protos/          # Definiciones de servicios (.proto)
│   │   ├── server.js        # Servidor gRPC
│   │   └── client.js        # Cliente gRPC
│   ├── rmi/                 # Implementación RMI (futuro)
│   ├── dotnet-remoting/     # Implementación .NET Remoting (futuro)
│   ├── core/                # Capa de abstracción
│   │   ├── protocol-factory.js
│   │   └── interfaces.js
│   └── test/                # Pruebas
├── package.json
└── README.md
```

## 🚀 Instalación

```bash
npm install
```

## 🎯 Scripts Disponibles

### 🎮 Launcher Interactivo (Windows)
```powershell
.\start.bat
```
Menú interactivo para iniciar servidor, cliente, GUI, ejemplos o pruebas.

### 📜 Scripts NPM - Servidores

| Comando | Descripción | Puerto |
|---------|-------------|--------|
| `npm run server:grpc` | Inicia el servidor gRPC | 50051 |
| `npm run server:rmi` | Inicia el servidor RMI ⭐ NUEVO | 1099 |
| `npm run server:dotnet` | Inicia el servidor .NET Remoting ⭐ NUEVO | 8080 |
| `npm run server:all` | Inicia TODOS los servidores simultáneamente | - |

### 📜 Scripts NPM - Clientes

| Comando | Descripción |
|---------|-------------|
| `npm run gui` | 🎨 Inicia la interfaz gráfica (Electron) |
| `npm run gui:dev` | Inicia GUI en modo desarrollo con DevTools |
| `npm run client:grpc` | Ejecuta el cliente gRPC interactivo |
| `npm run client:unified` | Ejecuta el cliente unificado multi-protocolo |
| `npm run example` | Ejecuta ejemplos programáticos |
| `npm test` | Ejecuta la suite completa de pruebas |

## 📖 Uso

### 🎯 Inicio Rápido (3 Opciones)

#### Opción 1: Interfaz Gráfica (Recomendado) 🎨

```bash
# Terminal 1: Servidor (cualquier protocolo)
npm run server:grpc

# Terminal 2: GUI
npm run gui
```

#### Opción 2: Todos los Protocolos Simultáneamente

```bash
# Terminal 1: TODOS los servidores
npm run server:all

# Terminal 2: GUI
npm run gui
```

#### Opción 3: Cliente de Consola

```bash
# Terminal 1: Servidor
npm run server:grpc

# Terminal 2: Cliente interactivo
npm run client:grpc
```

---

### 🆕 Crear Procedimientos Dinámicamente

#### Via GUI

1. Iniciar servidor y GUI
2. Conectarse a un servidor
3. Click en **"📝 Procedimientos Dinámicos"**
4. Completar el formulario:
   - Nombre del procedimiento
   - Parámetros
   - Código JavaScript
5. Click en **"💾 Crear Procedimiento"**
6. ¡Ejecutar inmediatamente!

#### Via gRPC (Programático)

```javascript
import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';

const packageDef = protoLoader.loadSync('src/grpc/protos/dynamic.proto');
const dynamicProto = grpc.loadPackageDefinition(packageDef).dynamic;

const client = new dynamicProto.DynamicProcedureService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

// Crear procedimiento
client.CreateProcedure({
  name: 'Factorial',
  description: 'Calcula el factorial',
  parameters: [{ name: 'n', type: 'number', description: 'Número' }],
  returnType: 'number',
  service: 'Math',
  code: `
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
  `
}, (err, response) => {
  console.log('Creado:', response.success);
});

// Ejecutar procedimiento
client.ExecuteProcedure({
  name: 'Factorial',
  params: { n: '5' }
}, (err, response) => {
  console.log('Resultado:', JSON.parse(response.result)); // 120
});
```

**Ver [DYNAMIC_PROCEDURES.md](DYNAMIC_PROCEDURES.md) para la guía completa**

---

### 🌐 Conectar a Diferentes Protocolos

#### gRPC (Puerto 50051)

```bash
npm run server:grpc
# Conectar desde GUI: localhost:50051, protocolo: gRPC
```

#### RMI (Puerto 1099)

```bash
npm run server:rmi
# Conectar desde GUI: localhost:1099, protocolo: RMI
```

#### .NET Remoting (Puerto 8080)

```bash
npm run server:dotnet
# Conectar desde GUI: localhost:8080, protocolo: .NET Remoting
```

---

### Interfaz Gráfica - Características

La interfaz gráfica proporciona:
- 🖱️ **Selector de protocolos** (gRPC, RMI, .NET Remoting)
- 📝 **Formularios dinámicos** para parámetros
- 📝 **Editor de procedimientos dinámicos** ⭐ NUEVO
- ▶️ **Ejecución con feedback** visual
- 📊 **Área de respuesta** formateada (JSON)
- 📜 **Historial de operaciones**
- 🔔 **Notificaciones toast**
- 🎨 **Diseño moderno** y responsivo

**Ver [GUI_GUIDE.md](GUI_GUIDE.md) para documentación completa de la interfaz gráfica**

---

### Cliente de Consola (Alternativa)

### gRPC

#### 1. Iniciar el servidor:

```bash
npm run server:grpc
```

El servidor escuchará en `localhost:50051`

#### 2. Ejecutar el cliente (en otra terminal):

```bash
npm run client:grpc
```

### Procedimientos Remotos Disponibles

#### Calculadora (gRPC)

1. **Add** - Suma dos números
   ```javascript
   { a: 10, b: 5 } // Resultado: 15
   ```

2. **Subtract** - Resta dos números
   ```javascript
   { a: 10, b: 5 } // Resultado: 5
   ```

3. **Multiply** - Multiplica dos números
   ```javascript
   { a: 10, b: 5 } // Resultado: 50
   ```

4. **Divide** - Divide dos números
   ```javascript
   { a: 10, b: 5 } // Resultado: 2
   ```

5. **GetServerInfo** - Obtiene información del servidor
   ```javascript
   {} // Resultado: { serverName, version, timestamp }
   ```

## 🔧 Cambiar de Protocolo

El sistema está diseñado para ser modular. Para cambiar de protocolo:

```javascript
import { ProtocolFactory } from './core/protocol-factory.js';

// Cambiar entre 'grpc', 'rmi', o 'dotnet-remoting'
const client = ProtocolFactory.createClient('grpc');
```

## 📝 Ejemplos de Uso Programático

### Cliente gRPC

```javascript
import { GrpcClient } from './src/grpc/client.js';

const client = new GrpcClient('localhost:50051');

// Sumar dos números
const result = await client.add(10, 5);
console.log(`Resultado: ${result.result}`); // 15

// Obtener información del servidor
const info = await client.getServerInfo();
console.log(info);
```

## 🛠️ Desarrollo

### Agregar Nuevos Procedimientos Remotos

1. Modifica el archivo `.proto` en `src/grpc/protos/`
2. Implementa el método en el servidor (`src/grpc/server.js`)
3. Agrega el método correspondiente en el cliente (`src/grpc/client.js`)

### Ejemplo: Agregar procedimiento "Power"

**1. En `calculator.proto`:**
```protobuf
rpc Power(OperationRequest) returns (OperationResponse) {}
```

**2. En el servidor:**
```javascript
Power: (call, callback) => {
  const result = Math.pow(call.request.a, call.request.b);
  callback(null, { result });
}
```

**3. En el cliente:**
```javascript
power(a, b) {
  return new Promise((resolve, reject) => {
    this.client.Power({ a, b }, (error, response) => {
      if (error) reject(error);
      else resolve(response);
    });
  });
}
```

## 📦 Dependencias

- `@grpc/grpc-js`: Implementación JavaScript pura de gRPC
- `@grpc/proto-loader`: Cargador de archivos .proto

## 🔜 Próximas Implementaciones

- [ ] RMI (Java RMI sobre HTTP)
- [ ] .NET Remoting (usando edge.js o similar)
- [ ] WebSockets como alternativa
- [ ] REST API para comparación

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor, crea un issue o pull request.

## 📄 Licencia

ISC
