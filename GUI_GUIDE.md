# 🎨 Guía de la Interfaz Gráfica (GUI)

## Sistema de Procedimientos Remotos - Cliente GUI

La interfaz gráfica proporciona una forma visual e intuitiva de interactuar con el sistema de procedimientos remotos, sin necesidad de usar la consola o terminal.

## 🚀 Iniciar la Interfaz Gráfica

### Opción 1: Script Launcher
```powershell
.\start.bat
# Selecciona opción 4
```

### Opción 2: Comando directo
```powershell
npm run gui
```

### Opción 3: Con logging para desarrollo
```powershell
npm run gui:dev
```

---

## 📋 Características de la GUI

### ✨ Funcionalidades Principales

1. **Selector de Protocolo**
   - Cambiar entre gRPC, RMI, .NET Remoting
   - Configuración de dirección del servidor
   - Conexión/Desconexión visual

2. **Área de Parámetros**
   - Campos dinámicos según el servicio seleccionado
   - Validación automática de tipos
   - Placeholders informativos

3. **Botón de Ejecución**
   - Estado visual durante la ejecución
   - Habilitación condicional (requiere conexión)
   - Feedback inmediato

4. **Área de Respuesta**
   - Formato JSON legible
   - Colores según resultado (éxito/error)
   - Información de tiempo de ejecución
   - Botón para copiar respuesta

5. **Historial de Operaciones**
   - Últimas 20 operaciones
   - Timestamp de cada operación
   - Indicadores visuales de éxito/error
   - Tiempo de ejecución

---

## 🎯 Cómo Usar la GUI

### Paso 1: Iniciar el Servidor

**Antes de usar la GUI, asegúrate de tener el servidor corriendo:**

En una terminal separada:
```powershell
npm run server:grpc
```

### Paso 2: Conectar al Servidor

1. Selecciona el **Protocolo** (por defecto: gRPC)
2. Ingresa la **Dirección** del servidor (por defecto: `localhost:50051`)
3. Haz clic en **Conectar**
4. El indicador de estado cambiará a verde cuando esté conectado

### Paso 3: Seleccionar un Servicio

En el panel lateral izquierdo:
- Selecciona un servicio del menú desplegable
- Los parámetros se actualizarán automáticamente

**Servicios Disponibles:**

#### Calculator Service
- ➕ **Suma** - Suma dos números
- ➖ **Resta** - Resta dos números
- ✖️ **Multiplicación** - Multiplica dos números
- ➗ **División** - Divide dos números (valida división por cero)
- 🔢 **Potencia** - Calcula a^b
- √ **Raíz Cuadrada** - Calcula √n (valida números negativos)

#### User Service
- ➕ **Crear Usuario** - Registra un nuevo usuario
- 🔍 **Obtener Usuario** - Busca usuario por ID
- 📋 **Listar Usuarios** - Muestra todos los usuarios
- ✏️ **Actualizar Usuario** - Modifica datos de usuario
- 🗑️ **Eliminar Usuario** - Elimina usuario por ID

#### Sistema
- ℹ️ **Información del Servidor** - Detalles del servidor

### Paso 4: Ingresar Parámetros

Los campos de entrada aparecerán según el servicio seleccionado:
- Los campos numéricos aceptan decimales
- Los campos de texto validan formato (email, etc.)
- Todos los campos requeridos deben completarse

### Paso 5: Ejecutar Procedimiento

1. Completa todos los parámetros requeridos
2. Haz clic en **Ejecutar Procedimiento**
3. El botón mostrará "Ejecutando..." durante la operación
4. La respuesta aparecerá en el área de respuesta

---

## 📊 Ejemplo de Uso: Suma

1. **Conectar al servidor**
   - Protocolo: gRPC
   - Dirección: localhost:50051
   - Clic en "Conectar"

2. **Seleccionar servicio**
   - Servicio: "➕ Suma"

3. **Ingresar parámetros**
   - Primer número (a): 25
   - Segundo número (b): 17

4. **Ejecutar**
   - Clic en "Ejecutar Procedimiento"

5. **Ver respuesta**
   ```json
   {
     "result": 42,
     "message": "Suma exitosa: 25 + 17 = 42"
   }
   ```

---

## 🎨 Interfaz de Usuario

### Panel Lateral (Izquierda)

**Sección Conexión:**
- Selector de protocolo
- Campo de dirección
- Botones Conectar/Desconectar

**Sección Servicio:**
- Selector de servicio con categorías

**Acciones Rápidas:**
- Limpiar respuesta
- Información del servidor

### Panel Principal (Centro/Derecha)

**Card de Parámetros:**
- Campos dinámicos según servicio
- Badge indicando el tipo de servicio
- Botón de ejecución grande

**Card de Respuesta:**
- Área de texto con respuesta formateada
- Botón para copiar
- Colores según estado (verde=éxito, rojo=error)

**Card de Historial:**
- Lista de últimas operaciones
- Timestamps y duraciones
- Botón para limpiar historial

---

## 🔔 Notificaciones Toast

La GUI muestra notificaciones emergentes para:
- ✅ Conexión exitosa
- ❌ Errores de conexión
- ✅ Operación completada
- ❌ Errores de validación
- ℹ️ Información general

Las notificaciones desaparecen automáticamente después de 3 segundos.

---

## ⌨️ Atajos y Funcionalidades

### Indicadores Visuales

**Estado de Conexión:**
- 🔴 Rojo = Desconectado
- 🟢 Verde = Conectado (pulsando)

**Estados de Botones:**
- Deshabilitados cuando no se cumplen condiciones
- Cambio de texto durante operaciones ("Ejecutando...")

**Validación de Formularios:**
- Mensajes de error si faltan campos
- Validación de tipos (números, emails)

---

## 🎭 Temas y Personalización

La GUI usa un tema oscuro moderno con:
- Colores suaves para reducir fatiga visual
- Contraste adecuado para legibilidad
- Animaciones suaves y profesionales
- Diseño responsivo (se adapta a ventanas pequeñas)

**Colores principales:**
- Azul: Acciones primarias
- Verde: Éxito
- Rojo: Errores/Desconectar
- Gris: Acciones secundarias
- Cian: Información

---

## 📱 Responsive Design

La interfaz se adapta a diferentes tamaños de ventana:
- **1200px+**: Diseño completo de dos columnas
- **1024px-1199px**: Sidebar reducido
- **768px-1023px**: Layout apilado

**Tamaño mínimo de ventana:**
- Ancho: 900px
- Alto: 600px

---

## 🐛 Solución de Problemas

### La GUI no inicia

**Problema:** Error al ejecutar `npm run gui`

**Solución:**
```powershell
# Reinstalar Electron
npm install electron --save
```

### No puedo conectar al servidor

**Problema:** Error "Cannot connect to server"

**Soluciones:**
1. Verifica que el servidor esté corriendo: `npm run server:grpc`
2. Verifica la dirección y puerto
3. Revisa el firewall de Windows

### Los parámetros no se muestran

**Problema:** Campos de parámetros en blanco

**Solución:**
- Reselecciona el servicio del menú desplegable
- Recarga la ventana (View > Reload en DevTools)

### Error "module not found"

**Problema:** Error al cargar módulos

**Solución:**
```powershell
# Reinstalar dependencias
npm install
```

---

## 🔧 Modo Desarrollo

Para desarrolladores, ejecuta con logging:

```powershell
npm run gui:dev
```

Esto abrirá las DevTools automáticamente donde podrás:
- Ver logs de consola
- Inspeccionar elementos
- Debuggear JavaScript
- Ver errores de red

---

## 🎯 Ventajas de la GUI vs Consola

| Característica | GUI | Consola |
|---------------|-----|---------|
| Facilidad de uso | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Visual feedback | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| Historial visual | ⭐⭐⭐⭐⭐ | ⭐ |
| Validación de entrada | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Curva de aprendizaje | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| Para desarrolladores | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Automatización | ⭐⭐ | ⭐⭐⭐⭐⭐ |

---

## 📸 Capturas de Pantalla (Descripción)

### Pantalla Principal
- Header azul con título y estado de conexión
- Sidebar izquierdo con controles de conexión
- Panel central con formularios y respuestas
- Footer con información de estado

### Panel de Conexión
- Dropdown de protocolos
- Input de dirección con placeholder
- Botones de conectar/desconectar con estados

### Área de Respuesta
- JSON formateado con sintaxis clara
- Información de timestamp y duración
- Botón de copiar al portapapeles

### Historial
- Lista de operaciones recientes
- Badges de éxito/error
- Timestamps de cada operación

---

## 🚀 Próximas Mejoras

- [ ] Soporte para múltiples pestañas
- [ ] Guardar historial en archivo
- [ ] Exportar respuestas a JSON/CSV
- [ ] Temas claro/oscuro
- [ ] Favoritos de operaciones
- [ ] Macros para operaciones repetitivas
- [ ] Gráficos de rendimiento

---

## 📝 Notas Técnicas

**Tecnologías:**
- Electron 27+
- HTML5/CSS3
- JavaScript ES6+
- IPC (Inter-Process Communication)

**Arquitectura:**
- Main Process: `src/gui/main.js`
- Renderer Process: `src/gui/renderer.js`
- Preload Script: `src/gui/preload.cjs`
- Integración con sistema RPC existente

**Seguridad:**
- Context Isolation habilitado
- Node Integration deshabilitado
- IPC handlers seguros
- Validación en ambos procesos

---

## 💡 Consejos de Uso

1. **Mantén el servidor corriendo** antes de abrir la GUI
2. **Usa el historial** para revisar operaciones anteriores
3. **Copia las respuestas** para documentación o debugging
4. **Prueba con diferentes servicios** para explorar capacidades
5. **Revisa las notificaciones** para feedback inmediato

---

## 🆘 Soporte

Si encuentras problemas:
1. Revisa esta documentación
2. Verifica que el servidor esté corriendo
3. Consulta los logs (modo dev)
4. Revisa la documentación principal del proyecto

---

**¡Disfruta de la interfaz gráfica!** 🎉
