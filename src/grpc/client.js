import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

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

const calculatorProto = grpc.loadPackageDefinition(calculatorPackageDef).calculator;
const userServiceProto = grpc.loadPackageDefinition(userServicePackageDef).userservice;

// ============================================
// CLASE CLIENTE PARA CALCULATOR
// ============================================

class CalculatorClient {
  constructor(address = 'localhost:50051') {
    this.client = new calculatorProto.Calculator(
      address,
      grpc.credentials.createInsecure()
    );
    this.address = address;
  }

  add(a, b) {
    return new Promise((resolve, reject) => {
      this.client.Add({ a, b }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  subtract(a, b) {
    return new Promise((resolve, reject) => {
      this.client.Subtract({ a, b }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  multiply(a, b) {
    return new Promise((resolve, reject) => {
      this.client.Multiply({ a, b }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  divide(a, b) {
    return new Promise((resolve, reject) => {
      this.client.Divide({ a, b }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  power(a, b) {
    return new Promise((resolve, reject) => {
      this.client.Power({ a, b }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  squareRoot(value) {
    return new Promise((resolve, reject) => {
      this.client.SquareRoot({ value }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  getServerInfo() {
    return new Promise((resolve, reject) => {
      this.client.GetServerInfo({}, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  close() {
    grpc.closeClient(this.client);
  }
}

// ============================================
// CLASE CLIENTE PARA USERSERVICE
// ============================================

class UserServiceClient {
  constructor(address = 'localhost:50051') {
    this.client = new userServiceProto.UserService(
      address,
      grpc.credentials.createInsecure()
    );
    this.address = address;
  }

  createUser(name, email, age) {
    return new Promise((resolve, reject) => {
      this.client.CreateUser({ name, email, age }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  getUser(id) {
    return new Promise((resolve, reject) => {
      this.client.GetUser({ id }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  listUsers() {
    return new Promise((resolve, reject) => {
      this.client.ListUsers({}, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  updateUser(id, name, email, age) {
    return new Promise((resolve, reject) => {
      this.client.UpdateUser({ id, name, email, age }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  deleteUser(id) {
    return new Promise((resolve, reject) => {
      this.client.DeleteUser({ id }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  close() {
    grpc.closeClient(this.client);
  }
}

// ============================================
// INTERFAZ DE LÍNEA DE COMANDOS INTERACTIVA
// ============================================

class InteractiveClient {
  constructor() {
    this.calculatorClient = new CalculatorClient();
    this.userServiceClient = new UserServiceClient();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  showMenu() {
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║         🖥️  CLIENTE gRPC - MENÚ PRINCIPAL             ║');
    console.log('╠════════════════════════════════════════════════════════╣');
    console.log('║  SERVICIO CALCULATOR:                                  ║');
    console.log('║    1. Sumar dos números                                ║');
    console.log('║    2. Restar dos números                               ║');
    console.log('║    3. Multiplicar dos números                          ║');
    console.log('║    4. Dividir dos números                              ║');
    console.log('║    5. Potencia (a^b)                                   ║');
    console.log('║    6. Raíz cuadrada                                    ║');
    console.log('║    7. Información del servidor                         ║');
    console.log('║                                                        ║');
    console.log('║  SERVICIO USERSERVICE:                                 ║');
    console.log('║    8. Crear usuario                                    ║');
    console.log('║    9. Obtener usuario por ID                           ║');
    console.log('║   10. Listar todos los usuarios                        ║');
    console.log('║   11. Actualizar usuario                               ║');
    console.log('║   12. Eliminar usuario                                 ║');
    console.log('║                                                        ║');
    console.log('║  OTROS:                                                ║');
    console.log('║   13. Ejecutar pruebas automáticas                     ║');
    console.log('║    0. Salir                                            ║');
    console.log('╚════════════════════════════════════════════════════════╝');
  }

  async handleCalculatorOperations(option) {
    try {
      switch (option) {
        case '1': {
          const a = parseFloat(await this.question('Ingrese el primer número: '));
          const b = parseFloat(await this.question('Ingrese el segundo número: '));
          const result = await this.calculatorClient.add(a, b);
          console.log(`\n✅ ${result.message}`);
          console.log(`📊 Resultado: ${result.result}`);
          break;
        }
        case '2': {
          const a = parseFloat(await this.question('Ingrese el primer número: '));
          const b = parseFloat(await this.question('Ingrese el segundo número: '));
          const result = await this.calculatorClient.subtract(a, b);
          console.log(`\n✅ ${result.message}`);
          console.log(`📊 Resultado: ${result.result}`);
          break;
        }
        case '3': {
          const a = parseFloat(await this.question('Ingrese el primer número: '));
          const b = parseFloat(await this.question('Ingrese el segundo número: '));
          const result = await this.calculatorClient.multiply(a, b);
          console.log(`\n✅ ${result.message}`);
          console.log(`📊 Resultado: ${result.result}`);
          break;
        }
        case '4': {
          const a = parseFloat(await this.question('Ingrese el dividendo: '));
          const b = parseFloat(await this.question('Ingrese el divisor: '));
          const result = await this.calculatorClient.divide(a, b);
          console.log(`\n✅ ${result.message}`);
          console.log(`📊 Resultado: ${result.result}`);
          break;
        }
        case '5': {
          const a = parseFloat(await this.question('Ingrese la base: '));
          const b = parseFloat(await this.question('Ingrese el exponente: '));
          const result = await this.calculatorClient.power(a, b);
          console.log(`\n✅ ${result.message}`);
          console.log(`📊 Resultado: ${result.result}`);
          break;
        }
        case '6': {
          const value = parseFloat(await this.question('Ingrese el número: '));
          const result = await this.calculatorClient.squareRoot(value);
          console.log(`\n✅ ${result.message}`);
          console.log(`📊 Resultado: ${result.result}`);
          break;
        }
        case '7': {
          const info = await this.calculatorClient.getServerInfo();
          console.log('\n📋 Información del Servidor:');
          console.log(`   Nombre: ${info.serverName}`);
          console.log(`   Versión: ${info.version}`);
          console.log(`   Protocolo: ${info.protocol}`);
          console.log(`   Conexiones activas: ${info.activeConnections}`);
          console.log(`   Timestamp: ${new Date(parseInt(info.timestamp)).toLocaleString()}`);
          break;
        }
      }
    } catch (error) {
      console.error(`\n❌ Error: ${error.message}`);
    }
  }

  async handleUserServiceOperations(option) {
    try {
      switch (option) {
        case '8': {
          const name = await this.question('Ingrese el nombre: ');
          const email = await this.question('Ingrese el email: ');
          const age = parseInt(await this.question('Ingrese la edad: '));
          const result = await this.userServiceClient.createUser(name, email, age);
          console.log(`\n✅ ${result.message}`);
          console.log(`👤 Usuario creado: ID=${result.user.id}, Nombre=${result.user.name}`);
          break;
        }
        case '9': {
          const id = parseInt(await this.question('Ingrese el ID del usuario: '));
          const user = await this.userServiceClient.getUser(id);
          console.log('\n👤 Usuario encontrado:');
          console.log(`   ID: ${user.id}`);
          console.log(`   Nombre: ${user.name}`);
          console.log(`   Email: ${user.email}`);
          console.log(`   Edad: ${user.age}`);
          break;
        }
        case '10': {
          const result = await this.userServiceClient.listUsers();
          console.log(`\n📋 Lista de Usuarios (Total: ${result.count}):`);
          if (result.users.length === 0) {
            console.log('   No hay usuarios registrados');
          } else {
            result.users.forEach(user => {
              console.log(`   • ID: ${user.id} | ${user.name} (${user.email}) - ${user.age} años`);
            });
          }
          break;
        }
        case '11': {
          const id = parseInt(await this.question('Ingrese el ID del usuario: '));
          const name = await this.question('Ingrese el nuevo nombre: ');
          const email = await this.question('Ingrese el nuevo email: ');
          const age = parseInt(await this.question('Ingrese la nueva edad: '));
          const result = await this.userServiceClient.updateUser(id, name, email, age);
          console.log(`\n✅ ${result.message}`);
          break;
        }
        case '12': {
          const id = parseInt(await this.question('Ingrese el ID del usuario: '));
          const result = await this.userServiceClient.deleteUser(id);
          console.log(`\n✅ ${result.message}`);
          break;
        }
      }
    } catch (error) {
      console.error(`\n❌ Error: ${error.message}`);
    }
  }

  async runAutomatedTests() {
    console.log('\n🧪 Ejecutando pruebas automáticas...\n');
    
    try {
      // Pruebas de Calculator
      console.log('📝 Probando servicio Calculator...');
      
      const addResult = await this.calculatorClient.add(15, 7);
      console.log(`  ✅ Add(15, 7) = ${addResult.result}`);
      
      const subResult = await this.calculatorClient.subtract(20, 8);
      console.log(`  ✅ Subtract(20, 8) = ${subResult.result}`);
      
      const mulResult = await this.calculatorClient.multiply(6, 7);
      console.log(`  ✅ Multiply(6, 7) = ${mulResult.result}`);
      
      const divResult = await this.calculatorClient.divide(100, 4);
      console.log(`  ✅ Divide(100, 4) = ${divResult.result}`);
      
      const powResult = await this.calculatorClient.power(2, 8);
      console.log(`  ✅ Power(2, 8) = ${powResult.result}`);
      
      const sqrtResult = await this.calculatorClient.squareRoot(144);
      console.log(`  ✅ SquareRoot(144) = ${sqrtResult.result}`);
      
      const serverInfo = await this.calculatorClient.getServerInfo();
      console.log(`  ✅ GetServerInfo() = ${serverInfo.serverName} v${serverInfo.version}`);
      
      // Pruebas de UserService
      console.log('\n📝 Probando servicio UserService...');
      
      const user1 = await this.userServiceClient.createUser('Juan Pérez', 'juan@example.com', 30);
      console.log(`  ✅ CreateUser() = ID: ${user1.user.id}`);
      
      const user2 = await this.userServiceClient.createUser('María García', 'maria@example.com', 25);
      console.log(`  ✅ CreateUser() = ID: ${user2.user.id}`);
      
      const getUser = await this.userServiceClient.getUser(user1.user.id);
      console.log(`  ✅ GetUser(${user1.user.id}) = ${getUser.name}`);
      
      const listUsers = await this.userServiceClient.listUsers();
      console.log(`  ✅ ListUsers() = ${listUsers.count} usuarios encontrados`);
      
      const updateResult = await this.userServiceClient.updateUser(
        user1.user.id, 
        'Juan Pérez Actualizado', 
        'juan.nuevo@example.com', 
        31
      );
      console.log(`  ✅ UpdateUser(${user1.user.id}) = ${updateResult.message}`);
      
      console.log('\n✅ Todas las pruebas completadas exitosamente!');
      
    } catch (error) {
      console.error(`\n❌ Error en las pruebas: ${error.message}`);
    }
  }

  question(prompt) {
    return new Promise((resolve) => {
      this.rl.question(prompt, resolve);
    });
  }

  async start() {
    console.log('\n🔌 Conectando al servidor gRPC...');
    console.log('📡 Dirección: localhost:50051\n');
    
    let running = true;
    
    while (running) {
      this.showMenu();
      const option = await this.question('\n👉 Seleccione una opción: ');
      
      if (option === '0') {
        running = false;
        console.log('\n👋 Cerrando cliente...');
      } else if (['1', '2', '3', '4', '5', '6', '7'].includes(option)) {
        await this.handleCalculatorOperations(option);
      } else if (['8', '9', '10', '11', '12'].includes(option)) {
        await this.handleUserServiceOperations(option);
      } else if (option === '13') {
        await this.runAutomatedTests();
      } else {
        console.log('\n❌ Opción no válida');
      }
      
      if (running) {
        await this.question('\nPresione Enter para continuar...');
      }
    }
    
    this.close();
  }

  close() {
    this.calculatorClient.close();
    this.userServiceClient.close();
    this.rl.close();
    console.log('✅ Conexiones cerradas correctamente\n');
  }
}

// ============================================
// PUNTO DE ENTRADA
// ============================================

const client = new InteractiveClient();
client.start().catch(error => {
  console.error('❌ Error fatal:', error);
  process.exit(1);
});

// Exportar clases para uso programático
export { CalculatorClient, UserServiceClient };
