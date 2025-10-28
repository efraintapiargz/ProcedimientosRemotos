# 🚀 INICIO RÁPIDO

## Sistema Cliente-Servidor Multi-Protocolo para Procedimientos Remotos

### 🎯 Características Principales
- ✅ **3 Protocolos:** gRPC, RMI, .NET Remoting
- ✅ **Crear Procedimientos Dinámicos** en tiempo de ejecución
- ✅ **17+ Procedimientos** (12 estáticos + 5 dinámicos de ejemplo)
- ✅ **Interfaz Gráfica** completa con Electron
- ✅ **Clientes de Consola** interactivos

---

## ⚡ Inicio Ultra-Rápido (30 segundos)

### 🎨 Opción A: Interfaz Gráfica + Todos los Protocolos (Recomendado)

```powershell
# Terminal 1: Iniciar TODOS los servidores
npm run server:all

# Terminal 2: Iniciar GUI
npm run gui
```

**¡Listo!** Ahora puedes:
- Cambiar entre gRPC, RMI y .NET Remoting
- Ejecutar 17+ procedimientos
- Crear nuevos procedimientos dinámicamente

---

## 🎮 Usando el Launcher (Aún más fácil)

```powershell
.\start.bat
```

**Menú:**
```
📡 SERVIDORES:
  1. gRPC (puerto 50051)
  2. RMI (puerto 1099)
  3. .NET Remoting (puerto 8080)
  4. TODOS los servidores ⭐

�️  CLIENTES:
  5. GUI [Recomendado] ⭐
  6. Cliente gRPC (consola)
  7. Cliente unificado (consola)

📝 OTROS:
  8. Ejemplos
  9. Pruebas
```

**Selecciona:** 4 (Todos los servidores) → Nueva terminal → 5 (GUI)

---

## � Opciones de Inicio Detalladas

### Opción 1: Solo gRPC (Básico)

```powershell
# Terminal 1
npm run server:grpc

# Terminal 2
npm run gui
```

### Opción 2: Solo RMI

```powershell
# Terminal 1
npm run server:rmi

# Terminal 2
npm run gui
# En GUI: Protocolo → RMI, Dirección → localhost:1099
```

### Opción 3: Solo .NET Remoting

```powershell
# Terminal 1
npm run server:dotnet

# Terminal 2
npm run gui
# En GUI: Protocolo → .NET Remoting, Dirección → localhost:8080
```

### Opción 4: Todos Simultáneamente (Completo)

```powershell
# Terminal 1
npm run server:all

# Terminal 2
npm run gui
# Cambia entre protocolos dinámicamente
```

---
```
╔════════════════════════════════════════════════════════╗
║   🚀 SERVIDOR gRPC INICIADO CORRECTAMENTE            ║
╠════════════════════════════════════════════════════════╣
║   📡 Escuchando en: 0.0.0.0:50051                    ║
...
```

#### Paso 3: Ejecutar Cliente (Terminal 2)

**IMPORTANTE:** Asegúrate de que el servidor esté corriendo primero.

**Opción A - Script Launcher (Fácil):**
```powershell
.\start.bat
# Selecciona opción 2 o 3
```

**Opción B - Cliente Unificado (Recomendado):**
```powershell
npm run client:unified
```

**Opción C - Cliente gRPC Directo:**
```powershell
npm run client:grpc
```

**Opción D - Ver Ejemplos Automáticos:**
```powershell
npm run example
```

**Opción E - Ejecutar Pruebas:**
```powershell
npm test
```

---

## 📋 Menú del Cliente Unificado

Una vez que ejecutes el cliente unificado, verás un menú como este:

```
╔════════════════════════════════════════════════════════╗
║                    MENÚ PRINCIPAL                      ║
╠════════════════════════════════════════════════════════╣
║  OPERACIONES MATEMÁTICAS:                              ║
║    1. Sumar                                            ║
║    2. Restar                                           ║
║    3. Multiplicar                                      ║
║    4. Dividir                                          ║
║    5. Potencia                                         ║
║    6. Raíz cuadrada                                    ║
║                                                        ║
║  GESTIÓN DE USUARIOS:                                  ║
║    7. Crear usuario                                    ║
║    8. Consultar usuario                                ║
║    9. Listar usuarios                                  ║
║                                                        ║
║  SISTEMA:                                              ║
║   10. Información del servidor                         ║
║   11. Cambiar protocolo                                ║
║   12. Estadísticas del sistema                         ║
║    0. Salir                                            ║
╚════════════════════════════════════════════════════════╝
```

---

## 🎯 Ejemplos Rápidos

### Sumar dos números:
1. Selecciona opción `1`
2. Ingresa primer número: `10`
3. Ingresa segundo número: `5`
4. Resultado: `15`

### Crear un usuario:
1. Selecciona opción `7`
2. Ingresa nombre: `Juan Pérez`
3. Ingresa email: `juan@example.com`
4. Ingresa edad: `30`
5. Usuario creado con ID asignado

### Ver información del servidor:
1. Selecciona opción `12`
2. Verás información completa del servidor

---

## 🧪 Ejecutar Pruebas Automáticas

```powershell
npm test
```

Esto ejecutará todas las pruebas y mostrará un resumen:

```
╔════════════════════════════════════════════════════════╗
║              RESUMEN DE PRUEBAS                        ║
╠════════════════════════════════════════════════════════╣
║  Total de pruebas: 20+                                 ║
║  Exitosas: XX                                          ║
║  Fallidas: 0                                           ║
╚════════════════════════════════════════════════════════╝
```

---

## 📝 Ver Ejemplos Programáticos

```powershell
npm run example
```

Esto ejecutará un script con ejemplos de:
- Operaciones matemáticas
- Manejo de errores
- CRUD de usuarios
- Operaciones en batch
- Información del sistema

---

## 🛑 Detener el Sistema

### Detener el Servidor:
En la terminal del servidor, presiona:
- Windows: `Ctrl + C`

### Salir del Cliente:
- Selecciona opción `0` en el menú
- O presiona `Ctrl + C`

---

## 📚 Documentación Completa

- **README.md** - Descripción general del proyecto
- **USAGE.md** - Guía de uso detallada
- **PROJECT_STRUCTURE.md** - Estructura y características
- **example.js** - Código de ejemplo

---

## 🆘 Solución de Problemas

### ❌ Error: "Cannot find module"
```powershell
npm install
```

### ❌ Error: "Address already in use"
El puerto 50051 está ocupado. Detén el servidor anterior o cambia el puerto.

### ❌ Error de conexión
Asegúrate de que el servidor esté corriendo antes de iniciar el cliente.

---

## 🎓 Características Principales

✅ **Arquitectura Modular** - Factory Pattern para múltiples protocolos  
✅ **gRPC Implementado** - Servidor y cliente completos  
✅ **Dos Servicios** - Calculator y UserService  
✅ **Testing Completo** - 20+ pruebas automatizadas  
✅ **Documentación** - Guías y ejemplos detallados  
✅ **Manejo de Errores** - Validación robusta  
✅ **Interfaz Interactiva** - Menús amigables  

---

## 🔮 Extensibilidad Futura

El sistema está preparado para:
- ✨ Agregar protocolo RMI
- ✨ Agregar .NET Remoting
- ✨ Agregar WebSockets
- ✨ Agregar REST API

---

**¡Listo para empezar!** 🎉

### 🎮 Forma más fácil (Windows)

Simplemente ejecuta:
```powershell
.\start.bat
```

Y sigue el menú interactivo.

### 🔧 Forma tradicional

Abre dos terminales y ejecuta:

**Terminal 1:**
```powershell
npm run server:grpc
```

**Terminal 2:**
```powershell
npm run client:unified
```

---

## ✅ Correcciones Aplicadas

- ✅ Rutas de importación corregidas en `unified-client.js`
- ✅ Deprecation warning de `server.start()` eliminado
- ✅ Script launcher `start.bat` agregado para Windows
- ✅ Sistema completamente funcional
