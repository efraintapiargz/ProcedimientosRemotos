import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';
import path from 'path';
import { fileURLToPath } from 'url';
import { dynamicProcedureManager } from '../core/dynamic-procedure-manager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración para cargar los archivos proto
const PROTO_PATH_CALCULATOR = path.join(__dirname, 'protos', 'calculator.proto');
const PROTO_PATH_USERSERVICE = path.join(__dirname, 'protos', 'userservice.proto');

const packageDefinitionOptions = {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
};

// Cargar definiciones de proto
const calculatorPackageDef = protoLoader.loadSync(PROTO_PATH_CALCULATOR, packageDefinitionOptions);
const userServicePackageDef = protoLoader.loadSync(PROTO_PATH_USERSERVICE, packageDefinitionOptions);
const PROTO_PATH_DYNAMIC = path.join(__dirname, 'protos', 'dynamic.proto');
const dynamicPackageDef = protoLoader.loadSync(PROTO_PATH_DYNAMIC, packageDefinitionOptions);

const calculatorProto = grpc.loadPackageDefinition(calculatorPackageDef).calculator;
const userServiceProto = grpc.loadPackageDefinition(userServicePackageDef).userservice;
const dynamicProto = grpc.loadPackageDefinition(dynamicPackageDef).dynamic;

// Base de datos en memoria para usuarios (ejemplo)
const usersDatabase = new Map();
let userIdCounter = 1;
let activeConnections = 0;

// ============================================
// IMPLEMENTACIÓN DEL SERVICIO CALCULATOR
// ============================================

const calculatorService = {
  Add: (call, callback) => {
    const { a, b } = call.request;
    const result = a + b;
    console.log(`[Calculator] Add: ${a} + ${b} = ${result}`);
    callback(null, { 
      result, 
      message: `Suma exitosa: ${a} + ${b} = ${result}` 
    });
  },

  Subtract: (call, callback) => {
    const { a, b } = call.request;
    const result = a - b;
    console.log(`[Calculator] Subtract: ${a} - ${b} = ${result}`);
    callback(null, { 
      result, 
      message: `Resta exitosa: ${a} - ${b} = ${result}` 
    });
  },

  Multiply: (call, callback) => {
    const { a, b } = call.request;
    const result = a * b;
    console.log(`[Calculator] Multiply: ${a} * ${b} = ${result}`);
    callback(null, { 
      result, 
      message: `Multiplicación exitosa: ${a} * ${b} = ${result}` 
    });
  },

  Divide: (call, callback) => {
    const { a, b } = call.request;
    
    if (b === 0) {
      console.log(`[Calculator] Divide: Error - División por cero`);
      return callback({
        code: grpc.status.INVALID_ARGUMENT,
        message: 'No se puede dividir por cero'
      });
    }
    
    const result = a / b;
    console.log(`[Calculator] Divide: ${a} / ${b} = ${result}`);
    callback(null, { 
      result, 
      message: `División exitosa: ${a} / ${b} = ${result}` 
    });
  },

  Power: (call, callback) => {
    const { a, b } = call.request;
    const result = Math.pow(a, b);
    console.log(`[Calculator] Power: ${a} ^ ${b} = ${result}`);
    callback(null, { 
      result, 
      message: `Potencia exitosa: ${a} ^ ${b} = ${result}` 
    });
  },

  SquareRoot: (call, callback) => {
    const { value } = call.request;
    
    if (value < 0) {
      console.log(`[Calculator] SquareRoot: Error - Número negativo`);
      return callback({
        code: grpc.status.INVALID_ARGUMENT,
        message: 'No se puede calcular la raíz cuadrada de un número negativo'
      });
    }
    
    const result = Math.sqrt(value);
    console.log(`[Calculator] SquareRoot: √${value} = ${result}`);
    callback(null, { 
      result, 
      message: `Raíz cuadrada exitosa: √${value} = ${result}` 
    });
  },

  GetServerInfo: (call, callback) => {
    const info = {
      serverName: 'RMI Multi-Protocol Server',
      version: '1.0.0',
      timestamp: Date.now(),
      protocol: 'gRPC',
      activeConnections
    };
    console.log(`[Calculator] GetServerInfo: ${JSON.stringify(info)}`);
    callback(null, info);
  }
};

// ============================================
// IMPLEMENTACIÓN DEL SERVICIO USERSERVICE
// ============================================

const userService = {
  CreateUser: (call, callback) => {
    const { name, email, age } = call.request;
    const id = userIdCounter++;
    const user = { id, name, email, age };
    
    usersDatabase.set(id, user);
    console.log(`[UserService] CreateUser: Usuario creado con ID ${id}`);
    
    callback(null, {
      success: true,
      message: `Usuario ${name} creado exitosamente`,
      user
    });
  },

  GetUser: (call, callback) => {
    const { id } = call.request;
    const user = usersDatabase.get(id);
    
    if (!user) {
      console.log(`[UserService] GetUser: Usuario ${id} no encontrado`);
      return callback({
        code: grpc.status.NOT_FOUND,
        message: `Usuario con ID ${id} no encontrado`
      });
    }
    
    console.log(`[UserService] GetUser: Usuario ${id} encontrado`);
    callback(null, user);
  },

  ListUsers: (call, callback) => {
    const users = Array.from(usersDatabase.values());
    console.log(`[UserService] ListUsers: Retornando ${users.length} usuarios`);
    
    callback(null, {
      users,
      count: users.length
    });
  },

  UpdateUser: (call, callback) => {
    const { id, name, email, age } = call.request;
    const existingUser = usersDatabase.get(id);
    
    if (!existingUser) {
      console.log(`[UserService] UpdateUser: Usuario ${id} no encontrado`);
      return callback({
        code: grpc.status.NOT_FOUND,
        message: `Usuario con ID ${id} no encontrado`
      });
    }
    
    const updatedUser = { id, name, email, age };
    usersDatabase.set(id, updatedUser);
    console.log(`[UserService] UpdateUser: Usuario ${id} actualizado`);
    
    callback(null, {
      success: true,
      message: `Usuario ${id} actualizado exitosamente`,
      user: updatedUser
    });
  },

  DeleteUser: (call, callback) => {
    const { id } = call.request;
    const user = usersDatabase.get(id);
    
    if (!user) {
      console.log(`[UserService] DeleteUser: Usuario ${id} no encontrado`);
      return callback({
        code: grpc.status.NOT_FOUND,
        message: `Usuario con ID ${id} no encontrado`
      });
    }
    
    usersDatabase.delete(id);
    console.log(`[UserService] DeleteUser: Usuario ${id} eliminado`);
    
    callback(null, {
      success: true,
      message: `Usuario ${id} eliminado exitosamente`,
      user
    });
  }
};

// ============================================
// IMPLEMENTACIÓN DEL SERVICIO DYNAMIC PROCEDURES
// ============================================

const dynamicProcedureService = {
  CreateProcedure: (call, callback) => {
    const { name, description, parameters, returnType, code, service } = call.request;
    
    console.log(`[DynamicProcedure] CreateProcedure: ${name}`);
    
    const result = dynamicProcedureManager.createProcedure({
      name,
      description,
      parameters: parameters.map(p => ({ name: p.name, type: p.type, description: p.description })),
      returnType,
      code,
      service
    });
    
    if (result.success) {
      callback(null, {
        success: true,
        message: result.message,
        procedure: {
          name: result.procedure.name,
          description: result.procedure.description,
          parameters: result.procedure.parameters.map(p => ({ 
            name: p.name, 
            type: p.type, 
            description: p.description || '' 
          })),
          returnType: result.procedure.returnType,
          service: result.procedure.service,
          createdAt: result.procedure.createdAt
        }
      });
    } else {
      callback({
        code: grpc.status.INVALID_ARGUMENT,
        message: result.message
      });
    }
  },

  ExecuteProcedure: async (call, callback) => {
    const { name, params } = call.request;
    
    console.log(`[DynamicProcedure] ExecuteProcedure: ${name}`);
    
    try {
      const result = await dynamicProcedureManager.executeProcedure(name, params);
      
      if (result.success) {
        callback(null, {
          success: true,
          result: JSON.stringify(result.result),
          executionTime: result.executionTime
        });
      } else {
        callback(null, {
          success: false,
          error: result.error
        });
      }
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message
      });
    }
  },

  ListProcedures: (call, callback) => {
    console.log(`[DynamicProcedure] ListProcedures`);
    
    const procedures = dynamicProcedureManager.listProcedures();
    
    callback(null, {
      procedures: procedures.map(p => ({
        name: p.name,
        description: p.description,
        parameters: p.parameters.map(param => ({
          name: param.name,
          type: param.type,
          description: param.description || ''
        })),
        returnType: p.returnType,
        service: p.service,
        createdAt: p.createdAt
      })),
      total: procedures.length
    });
  },

  GetProcedure: (call, callback) => {
    const { name } = call.request;
    
    console.log(`[DynamicProcedure] GetProcedure: ${name}`);
    
    const procedure = dynamicProcedureManager.getProcedure(name);
    
    if (procedure) {
      callback(null, {
        name: procedure.name,
        description: procedure.description,
        parameters: procedure.parameters.map(p => ({
          name: p.name,
          type: p.type,
          description: p.description || ''
        })),
        returnType: procedure.returnType,
        service: procedure.service,
        createdAt: procedure.createdAt
      });
    } else {
      callback({
        code: grpc.status.NOT_FOUND,
        message: `Procedimiento '${name}' no encontrado`
      });
    }
  },

  DeleteProcedure: (call, callback) => {
    const { name } = call.request;
    
    console.log(`[DynamicProcedure] DeleteProcedure: ${name}`);
    
    const result = dynamicProcedureManager.deleteProcedure(name);
    
    callback(null, {
      success: result.success,
      message: result.message
    });
  },

  UpdateProcedure: (call, callback) => {
    const { name, description, parameters, returnType, code, service } = call.request;
    
    console.log(`[DynamicProcedure] UpdateProcedure: ${name}`);
    
    const result = dynamicProcedureManager.updateProcedure(name, {
      name,
      description,
      parameters: parameters.map(p => ({ name: p.name, type: p.type, description: p.description })),
      returnType,
      code,
      service
    });
    
    if (result.success) {
      callback(null, {
        success: true,
        message: result.message,
        procedure: {
          name: result.procedure.name,
          description: result.procedure.description,
          parameters: result.procedure.parameters.map(p => ({ 
            name: p.name, 
            type: p.type, 
            description: p.description || '' 
          })),
          returnType: result.procedure.returnType,
          service: result.procedure.service,
          createdAt: result.procedure.createdAt
        }
      });
    } else {
      callback({
        code: grpc.status.INVALID_ARGUMENT,
        message: result.message
      });
    }
  }
};

// ============================================
// CONFIGURACIÓN DEL SERVIDOR
// ============================================

function startServer() {
  const server = new grpc.Server();
  
  // Registrar servicios
  server.addService(calculatorProto.Calculator.service, calculatorService);
  server.addService(userServiceProto.UserService.service, userService);
  server.addService(dynamicProto.DynamicProcedureService.service, dynamicProcedureService);
  
  const address = '0.0.0.0:50051';
  
  server.bindAsync(
    address,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.error(`Error al iniciar el servidor: ${error.message}`);
        return;
      }
      
      console.log('╔════════════════════════════════════════════════════════╗');
      console.log('║   🚀 SERVIDOR gRPC INICIADO CORRECTAMENTE            ║');
      console.log('╠════════════════════════════════════════════════════════╣');
      console.log(`║   📡 Escuchando en: ${address.padEnd(31)} ║`);
      console.log(`║   📦 Puerto: ${port.toString().padEnd(40)} ║`);
      console.log('║   📋 Servicios disponibles:                           ║');
      console.log('║      • Calculator (Operaciones matemáticas)           ║');
      console.log('║      • UserService (Gestión de usuarios)              ║');
      console.log('║      • DynamicProcedureService (Proc. dinámicos) ⭐   ║');
      console.log('╚════════════════════════════════════════════════════════╝');
      console.log('');
      console.log('✅ Servidor listo para recibir conexiones...');
      console.log('');
      
      // El servidor ya está iniciado automáticamente con bindAsync
      // server.start() ya no es necesario en versiones nuevas de gRPC
    }
  );
  
  // Manejo de señales de terminación
  process.on('SIGINT', () => {
    console.log('\n\n🛑 Apagando servidor...');
    server.tryShutdown(() => {
      console.log('✅ Servidor detenido correctamente');
      process.exit(0);
    });
  });
}

// Iniciar el servidor
startServer();
