/**
 * Adaptador gRPC para el sistema de procedimientos remotos
 * Implementa las interfaces base usando gRPC como protocolo de transporte
 */

import { ProtocolAdapter, RemoteClient, RemoteProcedureResult } from '../core/interfaces.js';
import { CalculatorClient, UserServiceClient } from './client.js';

/**
 * Cliente gRPC que implementa la interfaz RemoteClient
 */
class GrpcRemoteClient extends RemoteClient {
  constructor(address) {
    super(address);
    this.calculatorClient = null;
    this.userServiceClient = null;
    this.connected = false;
  }

  connect() {
    try {
      this.calculatorClient = new CalculatorClient(this.address);
      this.userServiceClient = new UserServiceClient(this.address);
      this.connected = true;
      console.log(`✅ Conectado al servidor gRPC en ${this.address}`);
    } catch (error) {
      throw new Error(`Error al conectar con el servidor gRPC: ${error.message}`);
    }
  }

  async invoke(procedureName, params) {
    if (!this.connected) {
      this.connect();
    }

    try {
      // Procedimientos de Calculator
      if (procedureName === 'add') {
        const result = await this.calculatorClient.add(params.a, params.b);
        return RemoteProcedureResult.success(result);
      }
      if (procedureName === 'subtract') {
        const result = await this.calculatorClient.subtract(params.a, params.b);
        return RemoteProcedureResult.success(result);
      }
      if (procedureName === 'multiply') {
        const result = await this.calculatorClient.multiply(params.a, params.b);
        return RemoteProcedureResult.success(result);
      }
      if (procedureName === 'divide') {
        const result = await this.calculatorClient.divide(params.a, params.b);
        return RemoteProcedureResult.success(result);
      }
      if (procedureName === 'power') {
        const result = await this.calculatorClient.power(params.a, params.b);
        return RemoteProcedureResult.success(result);
      }
      if (procedureName === 'squareRoot') {
        const result = await this.calculatorClient.squareRoot(params.value);
        return RemoteProcedureResult.success(result);
      }

      // Procedimientos de UserService
      if (procedureName === 'createUser') {
        const result = await this.userServiceClient.createUser(params.name, params.email, params.age);
        return RemoteProcedureResult.success(result);
      }
      if (procedureName === 'getUser') {
        const result = await this.userServiceClient.getUser(params.id);
        return RemoteProcedureResult.success(result);
      }
      if (procedureName === 'listUsers') {
        const result = await this.userServiceClient.listUsers();
        return RemoteProcedureResult.success(result);
      }
      if (procedureName === 'updateUser') {
        const result = await this.userServiceClient.updateUser(params.id, params.name, params.email, params.age);
        return RemoteProcedureResult.success(result);
      }
      if (procedureName === 'deleteUser') {
        const result = await this.userServiceClient.deleteUser(params.id);
        return RemoteProcedureResult.success(result);
      }

      throw new Error(`Procedimiento no encontrado: ${procedureName}`);
    } catch (error) {
      return RemoteProcedureResult.failure(error.message);
    }
  }

  async getServerInfo() {
    if (!this.connected) {
      this.connect();
    }

    try {
      const info = await this.calculatorClient.getServerInfo();
      return RemoteProcedureResult.success(info);
    } catch (error) {
      return RemoteProcedureResult.failure(error.message);
    }
  }

  close() {
    if (this.calculatorClient) {
      this.calculatorClient.close();
    }
    if (this.userServiceClient) {
      this.userServiceClient.close();
    }
    this.connected = false;
    console.log('✅ Conexión gRPC cerrada');
  }
}

/**
 * Adaptador de protocolo gRPC
 */
export class GrpcProtocolAdapter extends ProtocolAdapter {
  constructor() {
    super('grpc');
  }

  createClient(address) {
    return new GrpcRemoteClient(address);
  }

  createServer(port) {
    throw new Error('createServer no está implementado en el adaptador gRPC. Use el servidor standalone.');
  }

  getProtocolName() {
    return 'gRPC (Google Remote Procedure Call)';
  }
}
