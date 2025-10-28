import { EventEmitter } from 'events';

/**
 * Gestor de procedimientos dinámicos
 * Permite crear, registrar y ejecutar procedimientos en tiempo de ejecución
 */
export class DynamicProcedureManager extends EventEmitter {
  constructor() {
    super();
    this.procedures = new Map();
    this.procedureMetadata = new Map();
  }

  /**
   * Crea y registra un nuevo procedimiento dinámicamente
   * @param {Object} config - Configuración del procedimiento
   * @param {string} config.name - Nombre único del procedimiento
   * @param {string} config.description - Descripción del procedimiento
   * @param {Array} config.parameters - Array de parámetros {name, type, description}
   * @param {string} config.returnType - Tipo de retorno
   * @param {string} config.code - Código JavaScript del procedimiento
   * @param {string} config.service - Servicio al que pertenece
   * @returns {Object} Resultado de la creación
   */
  createProcedure(config) {
    try {
      const { name, description, parameters, returnType, code, service } = config;

      // Validar que no exista ya
      if (this.procedures.has(name)) {
        throw new Error(`El procedimiento '${name}' ya existe`);
      }

      // Validar parámetros
      if (!name || !code) {
        throw new Error('Nombre y código son requeridos');
      }

      // Crear función desde el código
      const procedureFunction = this._compileProcedure(code, parameters);

      // Guardar procedimiento
      this.procedures.set(name, procedureFunction);

      // Guardar metadata
      this.procedureMetadata.set(name, {
        name,
        description: description || '',
        parameters: parameters || [],
        returnType: returnType || 'any',
        service: service || 'Custom',
        createdAt: new Date().toISOString(),
        code
      });

      // Emitir evento
      this.emit('procedureCreated', { name, service });

      console.log(`✅ Procedimiento '${name}' creado exitosamente`);

      return {
        success: true,
        message: `Procedimiento '${name}' creado exitosamente`,
        procedure: this.procedureMetadata.get(name)
      };
    } catch (error) {
      console.error(`❌ Error al crear procedimiento: ${error.message}`);
      return {
        success: false,
        message: error.message,
        error: error.toString()
      };
    }
  }

  /**
   * Compila código JavaScript en una función ejecutable
   * @private
   */
  _compileProcedure(code, parameters = []) {
    try {
      // Extraer nombres de parámetros
      const paramNames = parameters.map(p => p.name || p);

      // Usar Function constructor (simple y funcional)
      return new Function(...paramNames, code);
    } catch (error) {
      throw new Error(`Error al compilar código: ${error.message}`);
    }
  }

  /**
   * Ejecuta un procedimiento dinámico
   * @param {string} name - Nombre del procedimiento
   * @param {Object} params - Parámetros del procedimiento
   * @returns {Promise<any>} Resultado de la ejecución
   */
  async executeProcedure(name, params = {}) {
    try {
      if (!this.procedures.has(name)) {
        throw new Error(`Procedimiento '${name}' no encontrado`);
      }

      const procedure = this.procedures.get(name);
      const metadata = this.procedureMetadata.get(name);

      // Extraer valores de parámetros en el orden correcto
      const paramValues = metadata.parameters.map(p => params[p.name]);

      // Ejecutar procedimiento
      const startTime = Date.now();
      const result = await procedure(...paramValues);
      const executionTime = Date.now() - startTime;

      this.emit('procedureExecuted', { name, executionTime, success: true });

      return {
        success: true,
        result,
        executionTime,
        metadata
      };
    } catch (error) {
      this.emit('procedureExecuted', { name, success: false, error: error.message });

      return {
        success: false,
        error: error.message,
        metadata: this.procedureMetadata.get(name)
      };
    }
  }

  /**
   * Lista todos los procedimientos dinámicos
   */
  listProcedures() {
    return Array.from(this.procedureMetadata.values());
  }

  /**
   * Obtiene información de un procedimiento específico
   */
  getProcedure(name) {
    return this.procedureMetadata.get(name);
  }

  /**
   * Elimina un procedimiento dinámico
   */
  deleteProcedure(name) {
    if (!this.procedures.has(name)) {
      return {
        success: false,
        message: `Procedimiento '${name}' no encontrado`
      };
    }

    this.procedures.delete(name);
    this.procedureMetadata.delete(name);
    this.emit('procedureDeleted', { name });

    return {
      success: true,
      message: `Procedimiento '${name}' eliminado exitosamente`
    };
  }

  /**
   * Actualiza un procedimiento existente
   */
  updateProcedure(name, config) {
    if (!this.procedures.has(name)) {
      return {
        success: false,
        message: `Procedimiento '${name}' no encontrado`
      };
    }

    // Eliminar el viejo
    this.deleteProcedure(name);

    // Crear el nuevo con el mismo nombre
    return this.createProcedure({ ...config, name });
  }

  /**
   * Exporta un procedimiento a formato JSON
   */
  exportProcedure(name) {
    const metadata = this.procedureMetadata.get(name);
    if (!metadata) {
      return null;
    }
    return JSON.stringify(metadata, null, 2);
  }

  /**
   * Importa un procedimiento desde JSON
   */
  importProcedure(jsonString) {
    try {
      const config = JSON.parse(jsonString);
      return this.createProcedure(config);
    } catch (error) {
      return {
        success: false,
        message: `Error al importar: ${error.message}`
      };
    }
  }

  /**
   * Obtiene estadísticas de procedimientos dinámicos
   */
  getStatistics() {
    const procedures = this.listProcedures();
    const serviceGroups = {};

    procedures.forEach(proc => {
      const service = proc.service || 'Custom';
      if (!serviceGroups[service]) {
        serviceGroups[service] = 0;
      }
      serviceGroups[service]++;
    });

    return {
      totalProcedures: procedures.length,
      byService: serviceGroups,
      procedures: procedures.map(p => ({
        name: p.name,
        service: p.service,
        createdAt: p.createdAt
      }))
    };
  }
}

// Instancia singleton global
export const dynamicProcedureManager = new DynamicProcedureManager();

// Procedimientos de ejemplo predefinidos
export const exampleProcedures = [
  {
    name: 'Factorial',
    description: 'Calcula el factorial de un número',
    parameters: [{ name: 'n', type: 'number', description: 'Número para calcular factorial' }],
    returnType: 'number',
    service: 'Math',
    code: `
      if (n < 0) {
        throw new Error('El factorial no está definido para números negativos');
      }
      if (n === 0 || n === 1) {
        return 1;
      }
      let result = 1;
      for (let i = 2; i <= n; i++) {
        result *= i;
      }
      return result;
    `
  },
  {
    name: 'Fibonacci',
    description: 'Calcula el n-ésimo número de Fibonacci',
    parameters: [{ name: 'n', type: 'number', description: 'Posición en la secuencia' }],
    returnType: 'number',
    service: 'Math',
    code: `
      if (n <= 0) {
        throw new Error('n debe ser mayor que 0');
      }
      if (n === 1 || n === 2) {
        return 1;
      }
      let a = 1, b = 1;
      for (let i = 3; i <= n; i++) {
        const temp = a + b;
        a = b;
        b = temp;
      }
      return b;
    `
  },
  {
    name: 'IsPrime',
    description: 'Verifica si un número es primo',
    parameters: [{ name: 'n', type: 'number', description: 'Número a verificar' }],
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
  },
  {
    name: 'ReverseString',
    description: 'Invierte una cadena de texto',
    parameters: [{ name: 'str', type: 'string', description: 'Cadena a invertir' }],
    returnType: 'string',
    service: 'String',
    code: `
      return str.split('').reverse().join('');
    `
  },
  {
    name: 'CountVowels',
    description: 'Cuenta las vocales en una cadena',
    parameters: [{ name: 'str', type: 'string', description: 'Cadena a analizar' }],
    returnType: 'number',
    service: 'String',
    code: `
      const vowels = 'aeiouAEIOU';
      let count = 0;
      for (let char of str) {
        if (vowels.includes(char)) {
          count++;
        }
      }
      return count;
    `
  }
];

// Auto-cargar procedimientos de ejemplo al importar el módulo
exampleProcedures.forEach(proc => {
  dynamicProcedureManager.createProcedure(proc);
});
