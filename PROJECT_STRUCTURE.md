# 🎯 Sistema Cliente-Servidor Multi-Protocolo para Procedimientos Remotos

¡El sistema ha sido creado exitosamente! 🎉

## 📁 Estructura del Proyecto

```
RMI/
├── 📦 package.json                    # Configuración del proyecto y dependencias
├── 📖 README.md                       # Documentación principal
├── 📘 USAGE.md                        # Guía de uso detallada
├── 🎨 GUI_GUIDE.md                    # Guía de la interfaz gráfica ⭐ NUEVO
├── 🚀 QUICKSTART.md                   # Inicio rápido
├── 📁 PROJECT_STRUCTURE.md            # Este archivo
├── 📝 example.js                      # Ejemplos de uso programático
├── 🎮 start.bat                       # Launcher interactivo (Windows)
├── 🚫 .gitignore                      # Archivos ignorados por git
│
├── 📂 src/                            # Código fuente
│   │
│   ├── 📂 gui/                        # Interfaz Gráfica (Electron) ⭐ NUEVO
│   │   ├── main.js                    # Proceso principal de Electron
│   │   ├── preload.cjs                # Script de preload (seguridad)
│   │   ├── index.html                 # Interfaz HTML
│   │   ├── styles.css                 # Estilos modernos y responsivos
│   │   ├── renderer.js                # Lógica de la interfaz
│   │   └── 📂 assets/                 # Recursos (iconos, imágenes)
│   │
│   ├── 📂 core/                       # Capa de abstracción y patrones
│   │   ├── interfaces.js              # Interfaces base (RemoteClient, RemoteServer, etc.)
│   │   └── protocol-factory.js        # Factory pattern para gestión de protocolos
│   │
│   ├── 📂 grpc/                       # Implementación gRPC
│   │   ├── 📂 protos/                 # Definiciones de servicios Protocol Buffers
│   │   │   ├── calculator.proto       # Servicio de calculadora
│   │   │   └── userservice.proto      # Servicio de gestión de usuarios
│   │   ├── server.js                  # Servidor gRPC
│   │   ├── client.js                  # Cliente gRPC con interfaz interactiva
│   │   └── grpc-adapter.js            # Adaptador gRPC para el sistema modular
│   │
│   ├── 📂 rmi/                        # [FUTURO] Implementación RMI
│   │
│   ├── 📂 dotnet-remoting/            # [FUTURO] Implementación .NET Remoting
│   │
│   ├── 📂 test/                       # Suite de pruebas
│   │   └── test-runner.js             # Runner de pruebas automatizadas
│   │
│   └── unified-client.js              # Cliente unificado multi-protocolo
│
└── 📂 node_modules/                   # Dependencias instaladas
```

## 🚀 Comandos Disponibles

### Iniciar el Servidor
```bash
npm run server:grpc
```

### Clientes

**Interfaz Gráfica (Recomendado) 🎨**
```bash
npm run gui
```
- Interfaz visual moderna con Electron
- Selector de protocolos
- Formularios dinámicos
- Historial de operaciones
- Notificaciones visuales

**Interfaz Gráfica con DevTools**
```bash
npm run gui:dev
```

**Cliente gRPC directo (interfaz de consola completa)**
```bash
npm run client:grpc
```

**Cliente unificado (consola multi-protocolo)**
```bash
npm run client:unified
```

**Ejecutar ejemplos programáticos**
```bash
npm run example
```

### Testing
```bash
npm test
```

## 🎓 Características Implementadas

### ✅ Arquitectura Modular
- Factory Pattern para gestión de protocolos
- Interfaces base para extensibilidad
- Adaptadores intercambiables

### ✅ Interfaz Gráfica (GUI) ⭐ NUEVO
- Aplicación de escritorio con Electron
- Diseño moderno con tema oscuro
- Selector visual de protocolos
- Formularios dinámicos según servicio
- Área de respuesta formateada (JSON)
- Historial de operaciones (últimas 20)
- Notificaciones toast
- Botones con feedback visual
- Indicadores de estado de conexión
- Responsive design
- Copy-to-clipboard integrado

### ✅ Protocolo gRPC
- Servidor completo con dos servicios
- Cliente interactivo con menú
- Manejo robusto de errores

### ✅ Servicios Implementados

#### 1️⃣ **Calculator Service**
- ➕ Add (Suma)
- ➖ Subtract (Resta)
- ✖️ Multiply (Multiplicación)
- ➗ Divide (División con validación)
- 🔢 Power (Potencia)
- √ SquareRoot (Raíz cuadrada con validación)
- ℹ️ GetServerInfo (Información del servidor)

#### 2️⃣ **UserService**
- ➕ CreateUser (Crear usuario)
- 🔍 GetUser (Obtener usuario por ID)
- 📋 ListUsers (Listar todos los usuarios)
- ✏️ UpdateUser (Actualizar usuario)
- 🗑️ DeleteUser (Eliminar usuario)

### ✅ Testing Automatizado
- 20+ pruebas automatizadas
- Cobertura completa de operaciones
- Validación de manejo de errores
- Pruebas de operaciones CRUD

### ✅ Documentación Completa
- README con overview del sistema
- USAGE.md con guía detallada
- Ejemplos de código
- Diagramas de arquitectura

## 🎯 Próximos Pasos

### Para Ejecutar el Sistema:

1. **Terminal 1 - Iniciar el servidor:**
   ```bash
   npm run server:grpc
   ```

2. **Terminal 2 - Iniciar el cliente:**
   ```bash
   npm run client:unified
   ```
   O para ver el ejemplo:
   ```bash
   npm run example
   ```

3. **Para ejecutar las pruebas:**
   ```bash
   npm test
   ```

## 🔧 Extensibilidad

El sistema está diseñado para ser fácilmente extensible:

### Agregar Nuevos Procedimientos
1. Editar el archivo `.proto`
2. Implementar en `server.js`
3. Agregar método en `client.js`
4. Actualizar el adaptador

### Agregar Nuevos Protocolos
1. Crear nuevo adaptador extendiendo `ProtocolAdapter`
2. Implementar `createClient()` y `createServer()`
3. Registrar en `ProtocolFactory`

### Agregar Nuevos Servicios
1. Crear nuevo archivo `.proto`
2. Implementar servicio en servidor
3. Crear cliente correspondiente
4. Actualizar adaptador

## 📊 Características Técnicas

- **Lenguaje:** JavaScript (ES6+ Modules)
- **Runtime:** Node.js
- **Protocolo Principal:** gRPC
- **Serialización:** Protocol Buffers
- **Patrón de Diseño:** Factory, Adapter, Strategy
- **Testing:** Suite personalizada
- **Documentación:** Markdown completa

## 🎨 Interfaz

- Menús interactivos con emojis
- Mensajes de error claros
- Logging detallado en servidor
- Feedback visual en cada operación

## 💡 Ventajas del Sistema

1. **Modularidad:** Fácil cambio entre protocolos
2. **Extensibilidad:** Agregar servicios sin modificar core
3. **Mantenibilidad:** Código organizado y documentado
4. **Testabilidad:** Suite completa de pruebas
5. **Robustez:** Manejo exhaustivo de errores
6. **Escalabilidad:** Arquitectura preparada para crecimiento

## 📚 Documentación

- **README.md:** Vista general y características
- **USAGE.md:** Guía completa de uso
- **example.js:** Ejemplos prácticos
- **Comentarios en código:** Documentación inline

---

✨ **¡El sistema está listo para usar!** ✨

Para comenzar, ejecuta:
```bash
npm run server:grpc
```

Y en otra terminal:
```bash
npm run client:unified
```
