/**
 * Renderer Process
 * Gestiona la interfaz de usuario y la interacción con el usuario
 */

// Estado de la aplicación
let isConnected = false;
let history = [];

// Referencias a elementos DOM
const elements = {
    protocolSelect: document.getElementById('protocolSelect'),
    serverAddress: document.getElementById('serverAddress'),
    connectBtn: document.getElementById('connectBtn'),
    disconnectBtn: document.getElementById('disconnectBtn'),
    serviceSelect: document.getElementById('serviceSelect'),
    parametersContainer: document.getElementById('parametersContainer'),
    executeBtn: document.getElementById('executeBtn'),
    responseContainer: document.getElementById('responseContainer'),
    historyContainer: document.getElementById('historyContainer'),
    clearBtn: document.getElementById('clearBtn'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),
    serverInfoBtn: document.getElementById('serverInfoBtn'),
    copyResponseBtn: document.getElementById('copyResponseBtn'),
    statusIndicator: document.getElementById('statusIndicator'),
    connectionStatus: document.getElementById('connectionStatus'),
    serviceBadge: document.getElementById('serviceBadge'),
    footerInfo: document.getElementById('footerInfo')
};

// Definición de parámetros para cada servicio
const serviceParameters = {
    add: [
        { id: 'a', label: 'Primer número (a)', type: 'number', placeholder: '0' },
        { id: 'b', label: 'Segundo número (b)', type: 'number', placeholder: '0' }
    ],
    subtract: [
        { id: 'a', label: 'Minuendo (a)', type: 'number', placeholder: '0' },
        { id: 'b', label: 'Sustraendo (b)', type: 'number', placeholder: '0' }
    ],
    multiply: [
        { id: 'a', label: 'Factor 1 (a)', type: 'number', placeholder: '0' },
        { id: 'b', label: 'Factor 2 (b)', type: 'number', placeholder: '0' }
    ],
    divide: [
        { id: 'a', label: 'Dividendo (a)', type: 'number', placeholder: '0' },
        { id: 'b', label: 'Divisor (b)', type: 'number', placeholder: '0' }
    ],
    power: [
        { id: 'a', label: 'Base (a)', type: 'number', placeholder: '0' },
        { id: 'b', label: 'Exponente (b)', type: 'number', placeholder: '0' }
    ],
    squareRoot: [
        { id: 'value', label: 'Número', type: 'number', placeholder: '0' }
    ],
    createUser: [
        { id: 'name', label: 'Nombre', type: 'text', placeholder: 'Nombre completo' },
        { id: 'email', label: 'Email', type: 'email', placeholder: 'usuario@example.com' },
        { id: 'age', label: 'Edad', type: 'number', placeholder: '0' }
    ],
    getUser: [
        { id: 'id', label: 'ID del Usuario', type: 'number', placeholder: '1' }
    ],
    listUsers: [],
    updateUser: [
        { id: 'id', label: 'ID del Usuario', type: 'number', placeholder: '1' },
        { id: 'name', label: 'Nuevo Nombre', type: 'text', placeholder: 'Nombre completo' },
        { id: 'email', label: 'Nuevo Email', type: 'email', placeholder: 'usuario@example.com' },
        { id: 'age', label: 'Nueva Edad', type: 'number', placeholder: '0' }
    ],
    deleteUser: [
        { id: 'id', label: 'ID del Usuario', type: 'number', placeholder: '1' }
    ],
    serverInfo: []
};

// ============================================
// Event Listeners
// ============================================

// Cambiar puerto automáticamente según el protocolo seleccionado
elements.protocolSelect.addEventListener('change', () => {
    const protocol = elements.protocolSelect.value;
    const portMap = {
        'grpc': '50051',
        'rmi': '1099',
        'dotnet-remoting': '8080'
    };
    
    const currentAddress = elements.serverAddress.value;
    const host = currentAddress.split(':')[0] || 'localhost';
    const newPort = portMap[protocol] || '50051';
    
    elements.serverAddress.value = `${host}:${newPort}`;
});

elements.connectBtn.addEventListener('click', handleConnect);
elements.disconnectBtn.addEventListener('click', handleDisconnect);
elements.serviceSelect.addEventListener('change', handleServiceChange);
elements.executeBtn.addEventListener('click', handleExecute);
elements.clearBtn.addEventListener('click', clearResponse);
elements.clearHistoryBtn.addEventListener('click', clearHistory);
elements.serverInfoBtn.addEventListener('click', handleServerInfo);
elements.copyResponseBtn.addEventListener('click', copyResponse);

// Event listeners para procedimientos dinámicos
document.getElementById('createProcedureBtn').addEventListener('click', openCreateProcedureModal);
document.getElementById('listProceduresBtn').addEventListener('click', listDynamicProcedures);
document.getElementById('closeModalBtn').addEventListener('click', closeCreateProcedureModal);
document.getElementById('cancelProcedureBtn').addEventListener('click', closeCreateProcedureModal);
document.getElementById('saveProcedureBtn').addEventListener('click', saveProcedure);

// ============================================
// Connection Handlers
// ============================================

async function handleConnect() {
    const protocol = elements.protocolSelect.value;
    const address = elements.serverAddress.value.trim();

    if (!address) {
        showToast('Por favor ingresa una dirección de servidor', 'error');
        return;
    }

    try {
        elements.connectBtn.disabled = true;
        elements.connectBtn.innerHTML = '<span class="btn-icon">⏳</span> Conectando...';

        const result = await window.electronAPI.connect(protocol, address);

        if (result.success) {
            isConnected = true;
            updateConnectionUI(true);
            showToast(result.message, 'success');
            elements.footerInfo.textContent = `Conectado a ${protocol.toUpperCase()} - ${address}`;
            
            // Cargar procedimientos dinámicos en el selector
            await loadDynamicProceduresIntoSelect();
        } else {
            showToast(result.message, 'error');
            elements.connectBtn.disabled = false;
            elements.connectBtn.innerHTML = '<span class="btn-icon">🔌</span> Conectar';
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
        elements.connectBtn.disabled = false;
        elements.connectBtn.innerHTML = '<span class="btn-icon">🔌</span> Conectar';
    }
}

/**
 * Carga los procedimientos dinámicos en el selector de servicios
 */
async function loadDynamicProceduresIntoSelect() {
    try {
        const result = await window.electronAPI.listDynamicProcedures();
        
        if (result.success && result.procedures && result.procedures.length > 0) {
            // Buscar si ya existe el grupo de procedimientos dinámicos
            let dynamicGroup = Array.from(elements.serviceSelect.children).find(
                child => child.label === '🔧 Procedimientos Dinámicos'
            );
            
            // Si no existe, crear el grupo
            if (!dynamicGroup) {
                dynamicGroup = document.createElement('optgroup');
                dynamicGroup.label = '🔧 Procedimientos Dinámicos';
                elements.serviceSelect.appendChild(dynamicGroup);
            } else {
                // Limpiar opciones existentes
                dynamicGroup.innerHTML = '';
            }
            
            // Agregar cada procedimiento
            result.procedures.forEach(proc => {
                const option = document.createElement('option');
                option.value = `dynamic:${proc.name}`;
                option.textContent = `${proc.name} - ${proc.description || 'Sin descripción'}`;
                dynamicGroup.appendChild(option);
                
                // Agregar parámetros al diccionario global
                if (!serviceParameters[`dynamic:${proc.name}`]) {
                    serviceParameters[`dynamic:${proc.name}`] = proc.parameters.map(p => ({
                        id: p.name,
                        label: `${p.name} (${p.type})`,
                        type: p.type === 'number' ? 'number' : 'text',
                        placeholder: `Ingrese ${p.name}`
                    }));
                }
            });
            
            console.log(`✅ ${result.procedures.length} procedimientos dinámicos cargados en el selector`);
        }
    } catch (error) {
        console.error('Error al cargar procedimientos dinámicos:', error);
    }
}

async function handleDisconnect() {
    try {
        const result = await window.electronAPI.disconnect();

        if (result.success) {
            isConnected = false;
            updateConnectionUI(false);
            showToast(result.message, 'info');
            elements.footerInfo.textContent = 'Desconectado';
            clearResponse();
        } else {
            showToast(result.message, 'error');
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }
}

function updateConnectionUI(connected) {
    if (connected) {
        elements.statusIndicator.classList.add('connected');
        elements.connectionStatus.textContent = 'Conectado';
        elements.connectBtn.disabled = true;
        elements.disconnectBtn.disabled = false;
        elements.executeBtn.disabled = false;
        elements.protocolSelect.disabled = true;
        elements.serverAddress.disabled = true;
    } else {
        elements.statusIndicator.classList.remove('connected');
        elements.connectionStatus.textContent = 'Desconectado';
        elements.connectBtn.disabled = false;
        elements.connectBtn.innerHTML = '<span class="btn-icon">🔌</span> Conectar';
        elements.disconnectBtn.disabled = true;
        elements.executeBtn.disabled = true;
        elements.protocolSelect.disabled = false;
        elements.serverAddress.disabled = false;
    }
}

// ============================================
// Service Handlers
// ============================================

function handleServiceChange() {
    const service = elements.serviceSelect.value;
    const parameters = serviceParameters[service] || [];

    // Actualizar badge
    if (service.includes('User') || service === 'getUser' || service === 'listUsers' || 
        service === 'createUser' || service === 'updateUser' || service === 'deleteUser') {
        elements.serviceBadge.textContent = 'UserService';
    } else if (service === 'serverInfo') {
        elements.serviceBadge.textContent = 'Sistema';
    } else {
        elements.serviceBadge.textContent = 'Calculator';
    }

    // Generar formulario de parámetros
    renderParameters(parameters);
}

function renderParameters(parameters) {
    if (parameters.length === 0) {
        elements.parametersContainer.innerHTML = `
            <div class="empty-state">
                <p>Este procedimiento no requiere parámetros</p>
            </div>
        `;
        return;
    }

    elements.parametersContainer.innerHTML = parameters.map(param => `
        <div class="form-group">
            <label for="param_${param.id}">${param.label}:</label>
            <input 
                type="${param.type}" 
                id="param_${param.id}" 
                class="form-control" 
                placeholder="${param.placeholder}"
                ${param.type === 'number' ? 'step="any"' : ''}
            >
        </div>
    `).join('');
}

// ============================================
// Execute Handler
// ============================================

async function handleExecute() {
    const service = elements.serviceSelect.value;
    const parameters = serviceParameters[service] || [];

    // Recopilar parámetros
    const params = {};
    for (const param of parameters) {
        const input = document.getElementById(`param_${param.id}`);
        if (input) {
            let value = input.value;
            if (param.type === 'number') {
                value = parseFloat(value);
                if (isNaN(value)) {
                    showToast(`El parámetro "${param.label}" debe ser un número válido`, 'error');
                    return;
                }
            } else if (!value && param.type !== 'number') {
                showToast(`El parámetro "${param.label}" es requerido`, 'error');
                return;
            }
            params[param.id] = value;
        }
    }

    // Ejecutar procedimiento
    try {
        elements.executeBtn.disabled = true;
        elements.executeBtn.innerHTML = '<span class="btn-icon">⏳</span> Ejecutando...';

        const startTime = Date.now();
        let result;

        if (service === 'serverInfo') {
            result = await window.electronAPI.getServerInfo();
        } else {
            result = await window.electronAPI.invoke(service, params);
        }

        const duration = Date.now() - startTime;

        if (result.success) {
            displayResponse(result, service, params, duration, true);
            addToHistory(service, params, result, duration, true);
            showToast('Operación completada exitosamente', 'success');
        } else {
            displayResponse(result, service, params, duration, false);
            addToHistory(service, params, result, duration, false);
            showToast(result.message, 'error');
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    } finally {
        elements.executeBtn.disabled = false;
        elements.executeBtn.innerHTML = '<span class="btn-icon">▶️</span> Ejecutar Procedimiento';
    }
}

async function handleServerInfo() {
    if (!isConnected) {
        showToast('Debes estar conectado para obtener información del servidor', 'error');
        return;
    }

    try {
        const result = await window.electronAPI.getServerInfo();
        
        if (result.success) {
            displayResponse(result, 'serverInfo', {}, 0, true);
            showToast('Información del servidor obtenida', 'success');
        } else {
            showToast(result.message, 'error');
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }
}

// ============================================
// Response Display
// ============================================

function displayResponse(result, service, params, duration, success) {
    const responseClass = success ? 'response-success' : 'response-error';
    
    let html = `
        <div class="${responseClass}">
            <div style="margin-bottom: 1rem;">
                <strong>Procedimiento:</strong> ${service}<br>
                <strong>Estado:</strong> ${success ? '✅ Éxito' : '❌ Error'}<br>
                ${duration > 0 ? `<strong>Duración:</strong> ${duration}ms<br>` : ''}
                <strong>Timestamp:</strong> ${new Date().toLocaleString()}
            </div>
    `;

    if (success && result.data) {
        html += `
            <div style="margin-bottom: 1rem;">
                <strong>Respuesta:</strong>
            </div>
            <div class="response-json">${JSON.stringify(result.data, null, 2)}</div>
        `;
    } else if (result.message) {
        html += `
            <div style="margin-bottom: 1rem;">
                <strong>Mensaje:</strong> ${result.message}
            </div>
        `;
    }

    html += '</div>';
    
    elements.responseContainer.innerHTML = html;
    elements.copyResponseBtn.disabled = false;
}

function clearResponse() {
    elements.responseContainer.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon">📭</div>
            <p>No hay respuesta aún</p>
            <small>Ejecuta un procedimiento para ver la respuesta del servidor</small>
        </div>
    `;
    elements.copyResponseBtn.disabled = true;
}

function copyResponse() {
    const text = elements.responseContainer.innerText;
    navigator.clipboard.writeText(text).then(() => {
        showToast('Respuesta copiada al portapapeles', 'success');
    }).catch(() => {
        showToast('Error al copiar', 'error');
    });
}

// ============================================
// History
// ============================================

function addToHistory(service, params, result, duration, success) {
    const historyItem = {
        service,
        params,
        result,
        duration,
        success,
        timestamp: new Date()
    };

    history.unshift(historyItem);
    if (history.length > 20) history.pop();

    renderHistory();
}

function renderHistory() {
    if (history.length === 0) {
        elements.historyContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <p>Sin historial</p>
            </div>
        `;
        return;
    }

    elements.historyContainer.innerHTML = history.map((item, index) => `
        <div class="history-item ${item.success ? 'history-item-success' : 'history-item-error'}">
            <div class="history-item-header">
                <span>${item.success ? '✅' : '❌'} ${item.service}</span>
                <span class="history-item-time">${item.timestamp.toLocaleTimeString()}</span>
            </div>
            <div style="font-size: 0.8rem; color: var(--text-muted);">
                ${item.duration > 0 ? `${item.duration}ms | ` : ''}
                ${item.success ? 'Éxito' : item.result.message || 'Error'}
            </div>
        </div>
    `).join('');
}

function clearHistory() {
    history = [];
    renderHistory();
    showToast('Historial limpiado', 'info');
}

// ============================================
// Toast Notifications
// ============================================

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div style="font-weight: 600; margin-bottom: 0.3rem;">
            ${type === 'success' ? '✅ Éxito' : type === 'error' ? '❌ Error' : 'ℹ️ Info'}
        </div>
        <div>${message}</div>
    `;

    document.getElementById('toastContainer').appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// Dynamic Procedures Management
// ============================================

function openCreateProcedureModal() {
    document.getElementById('createProcedureModal').style.display = 'block';
}

function closeCreateProcedureModal() {
    document.getElementById('createProcedureModal').style.display = 'none';
    // Limpiar campos
    document.getElementById('procName').value = '';
    document.getElementById('procDesc').value = '';
    document.getElementById('procService').value = 'Custom';
    document.getElementById('procReturnType').value = 'number';
    document.getElementById('procParams').value = '';
    document.getElementById('procCode').value = '';
}

async function saveProcedure() {
    try {
        const name = document.getElementById('procName').value.trim();
        const description = document.getElementById('procDesc').value.trim();
        const service = document.getElementById('procService').value.trim();
        const returnType = document.getElementById('procReturnType').value;
        const paramsText = document.getElementById('procParams').value.trim();
        const code = document.getElementById('procCode').value.trim();

        if (!name) {
            showToast('El nombre del procedimiento es obligatorio', 'error');
            return;
        }

        if (!code) {
            showToast('El código JavaScript es obligatorio', 'error');
            return;
        }

        // Parsear parámetros
        const parameters = [];
        if (paramsText) {
            const lines = paramsText.split('\n');
            for (const line of lines) {
                const trimmed = line.trim();
                if (trimmed) {
                    const [paramName, paramType] = trimmed.split(':').map(s => s.trim());
                    if (paramName && paramType) {
                        parameters.push({ name: paramName, type: paramType });
                    }
                }
            }
        }

        const procedure = {
            name,
            description,
            parameters,
            returnType,
            service,
            code
        };

        const result = await window.electronAPI.createDynamicProcedure(procedure);
        
        if (result.success) {
            showToast(`Procedimiento "${name}" creado exitosamente`, 'success');
            closeCreateProcedureModal();
            // Actualizar lista de servicios si está conectado
            if (isConnected) {
                await loadDynamicProceduresIntoSelect();
            }
        } else {
            showToast(`Error al crear procedimiento: ${result.error}`, 'error');
        }
    } catch (error) {
        console.error('Error al guardar procedimiento:', error);
        showToast(`Error: ${error.message}`, 'error');
    }
}

async function listDynamicProcedures() {
    try {
        const result = await window.electronAPI.listDynamicProcedures();
        
        if (result.success && result.procedures) {
            const procedures = result.procedures;
            
            if (procedures.length === 0) {
                showToast('No hay procedimientos dinámicos creados', 'info');
                return;
            }

            // Crear contenido del modal
            let content = `
                <div style="max-width: 900px; margin: 50px auto; background: #2d2d2d; border-radius: 8px; padding: 30px; box-shadow: 0 10px 40px rgba(0,0,0,0.5);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                        <h2 style="color: #4CAF50; margin: 0;">📋 Procedimientos Dinámicos (${procedures.length})</h2>
                        <button id="closeProcListBtn" style="background: #f44336; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-size: 16px;">✕</button>
                    </div>
                    <div style="max-height: 500px; overflow-y: auto;">
            `;

            procedures.forEach((proc, idx) => {
                const paramsStr = proc.parameters.map(p => `${p.name}: ${p.type}`).join(', ');
                content += `
                    <div style="background: #1e1e1e; border-left: 4px solid #4CAF50; padding: 15px; margin-bottom: 15px; border-radius: 4px;">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
                            <div>
                                <h3 style="color: #4CAF50; margin: 0 0 5px 0;">${proc.name}</h3>
                                <p style="color: #888; margin: 0; font-size: 14px;">${proc.description || 'Sin descripción'}</p>
                            </div>
                            <button class="delete-proc-btn" data-name="${proc.name}" style="background: #f44336; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;">🗑️ Eliminar</button>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-top: 10px;">
                            <div><strong style="color: #b0b0b0;">Servicio:</strong> <span style="color: white;">${proc.service}</span></div>
                            <div><strong style="color: #b0b0b0;">Retorna:</strong> <span style="color: white;">${proc.returnType}</span></div>
                            <div><strong style="color: #b0b0b0;">Parámetros:</strong> <span style="color: white;">${paramsStr || 'Ninguno'}</span></div>
                        </div>
                        <details style="margin-top: 10px;">
                            <summary style="cursor: pointer; color: #4CAF50; user-select: none;">Ver código</summary>
                            <pre style="background: #0d0d0d; padding: 10px; border-radius: 4px; overflow-x: auto; margin-top: 10px; color: #dcdcdc; font-size: 12px;">${proc.code}</pre>
                        </details>
                    </div>
                `;
            });

            content += `
                    </div>
                </div>
            `;

            // Mostrar modal personalizado
            const modal = document.createElement('div');
            modal.id = 'procedureListModal';
            modal.style.cssText = 'display: block; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 9999; overflow-y: auto;';
            modal.innerHTML = content;
            document.body.appendChild(modal);

            // Evento para cerrar modal
            document.getElementById('closeProcListBtn').addEventListener('click', () => {
                modal.remove();
            });

            // Eventos para eliminar procedimientos
            modal.querySelectorAll('.delete-proc-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const procName = e.target.getAttribute('data-name');
                    if (confirm(`¿Estás seguro de eliminar el procedimiento "${procName}"?`)) {
                        await deleteDynamicProcedure(procName);
                        modal.remove();
                        await listDynamicProcedures(); // Recargar lista
                    }
                });
            });

        } else {
            showToast(`Error al listar procedimientos: ${result.error}`, 'error');
        }
    } catch (error) {
        console.error('Error al listar procedimientos:', error);
        showToast(`Error: ${error.message}`, 'error');
    }
}

async function deleteDynamicProcedure(name) {
    try {
        const result = await window.electronAPI.deleteDynamicProcedure(name);
        
        if (result.success) {
            showToast(`Procedimiento "${name}" eliminado`, 'success');
            // Actualizar lista de servicios si está conectado
            if (isConnected) {
                await loadServices();
            }
        } else {
            showToast(`Error al eliminar: ${result.error}`, 'error');
        }
    } catch (error) {
        console.error('Error al eliminar procedimiento:', error);
        showToast(`Error: ${error.message}`, 'error');
    }
}

// ============================================
// Initialization
// ============================================

async function initialize() {
    // Cargar protocolos disponibles
    try {
        const result = await window.electronAPI.getProtocols();
        if (result.success && result.protocols) {
            // Actualizar selector de protocolos si hay más disponibles
            console.log('Protocolos disponibles:', result.protocols);
        }
    } catch (error) {
        console.error('Error al cargar protocolos:', error);
    }

    // Verificar estado de conexión
    try {
        const status = await window.electronAPI.checkConnection();
        if (status.connected) {
            isConnected = true;
            updateConnectionUI(true);
        }
    } catch (error) {
        console.error('Error al verificar conexión:', error);
    }

    // Establecer servicio inicial
    handleServiceChange();
    
    console.log('✅ Interfaz gráfica inicializada');
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
} else {
    initialize();
}
