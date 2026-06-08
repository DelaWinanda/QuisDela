/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BrokerConfig {
  id: number; // 0, 1, 2
  server: string;
  port: number;
  user: string;
  pass: string;
  clientId: string;
  nama: string;
  useTLS: boolean;
}

export interface RelayState {
  relay1: boolean;
  relay2: boolean;
  relay3: boolean;
  relay4: boolean;
}

export interface SensorData {
  suhu: number;
  kelembaban: number;
  lastUpdated: string;
}

export interface SystemStatus {
  activeBroker: number;
  brokerConnected: boolean;
  simulatorActive: boolean;
  relayState: RelayState;
  sensorData: SensorData;
  variasi1: boolean;
  variasi2: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warn' | 'error' | 'mqtt_in' | 'mqtt_out';
  broker: string;
  message: string;
}
