/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Cpu, RotateCw, Sparkles, ServerCrash, Layers } from 'lucide-react';
import { RelayState, SensorData } from '../types';

interface ESP32SimulatorControlProps {
  simulatorActive: boolean;
  activeBrokerName: string;
  relayState: RelayState;
  sensorData: SensorData;
  onToggleSimulator: (active: boolean) => void;
}

export default function ESP32SimulatorControl({
  simulatorActive,
  activeBrokerName,
  relayState,
  sensorData,
  onToggleSimulator,
}: ESP32SimulatorControlProps) {
  return (
    <div id="simulator-card" className="bg-[#0b0f19]/80 rounded-2xl border border-slate-800/80 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.4)] relative overflow-hidden transition-all duration-300 hover:border-slate-700/80">
      {/* Decorative gradient blur in corner */}
      <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
            <Cpu className="w-5 h-5 animate-[spin_10s_linear_infinite] text-amber-400" id="cpu-icon" />
          </div>
          <div>
            <h2 className="font-sans font-bold text-white text-base">Virtual ESP32 Board Panel</h2>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">Simulasi sirkuit mikrokontroler lokal</p>
          </div>
        </div>

        {/* Master toggler toggle switch */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1 hidden sm:inline">Status Virtual:</span>
          <button
            onClick={() => onToggleSimulator(!simulatorActive)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              simulatorActive ? 'bg-amber-500' : 'bg-slate-800'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                simulatorActive ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Virtual ESP32 Graphic / Interactive display */}
        <div className="md:col-span-2 bg-[#05060a] rounded-xl border border-slate-800/90 p-5 text-slate-400 font-mono relative overflow-hidden flex flex-col justify-between h-[210px]">
          {/* Subtle PCB layout grid line */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#111827_1px,transparent_1px),linear-gradient(to_bottom,#111827_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] opacity-35" />
          
          <div className="flex justify-between items-start z-10">
            <div>
              <div className="flex items-center gap-1.5 text-white">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-ping" />
                <span className="text-xs font-bold font-mono tracking-tight text-amber-400">ESP-WROOM-32</span>
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block font-semibold">Broker Tujuan: {activeBrokerName}</span>
            </div>
            
            <div className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
              simulatorActive ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-slate-800 text-slate-500 border-slate-800/30'
            }`}>
              {simulatorActive ? 'Simulator Active' : 'Simulator Standby'}
            </div>
          </div>

          {/* Virtual Pin diagnostics displaying ESP32 GPIO map */}
          <div className="grid grid-cols-4 gap-3 text-center my-4 z-10">
            {/* PIN Relay 1 */}
            <div className={`p-2 rounded-lg border flex flex-col items-center justify-center transition-all ${
              relayState.relay1 && simulatorActive
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.15)] bg-emerald-500/5'
                : 'bg-slate-950/60 border-slate-800 text-slate-500'
            }`}>
              <span className="text-[9px] text-slate-500 block uppercase font-bold font-sans">RELAY1</span>
              <span className="text-[10px] font-bold mt-1 text-slate-400">D23</span>
              <div className={`w-2 h-2 rounded-full mt-1.5 ${
                relayState.relay1 && simulatorActive ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-slate-800'
              }`} />
            </div>

            {/* PIN Relay 2 */}
            <div className={`p-2 rounded-lg border flex flex-col items-center justify-center transition-all ${
              relayState.relay2 && simulatorActive
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.15)] bg-emerald-500/5'
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}>
              <span className="text-[9px] text-slate-500 block uppercase font-bold font-sans">RELAY2</span>
              <span className="text-[10px] font-bold mt-1 text-slate-400">D19</span>
              <div className={`w-2 h-2 rounded-full mt-1.5 ${
                relayState.relay2 && simulatorActive ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-slate-800'
              }`} />
            </div>

            {/* PIN Relay 3 */}
            <div className={`p-2 rounded-lg border flex flex-col items-center justify-center transition-all ${
              relayState.relay3 && simulatorActive
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.15)] bg-emerald-500/5'
                : 'bg-slate-950/60 border-slate-800 text-slate-500'
            }`}>
              <span className="text-[9px] text-slate-500 block uppercase font-bold font-sans">RELAY3</span>
              <span className="text-[10px] font-bold mt-1 text-slate-400">D18</span>
              <div className={`w-2 h-2 rounded-full mt-1.5 ${
                relayState.relay3 && simulatorActive ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-slate-800'
              }`} />
            </div>

            {/* PIN Relay 4 */}
            <div className={`p-2 rounded-lg border flex flex-col items-center justify-center transition-all ${
              relayState.relay4 && simulatorActive
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.15)] bg-emerald-500/5'
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}>
              <span className="text-[9px] text-slate-500 block uppercase font-bold font-sans">RELAY4</span>
              <span className="text-[10px] font-bold mt-1 text-slate-400">D5</span>
              <div className={`w-2 h-2 rounded-full mt-1.5 ${
                relayState.relay4 && simulatorActive ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-slate-800'
              }`} />
            </div>
          </div>

          <div className="flex justify-between items-center text-[9px] text-slate-500 border-t border-slate-800 pt-2 z-10 font-bold font-mono uppercase tracking-wider">
            <span>DHT11 Bus: Pin D4</span>
            <span>WiFi SSID: "Beli Dong"</span>
          </div>
        </div>

        {/* Board diagnostics / status columns */}
        <div className="bg-slate-900/30 p-4 rounded-xl border border-slate-800/80 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Status Sirkuit Virtual</span>
            </h3>
            
            <div className="mt-3 space-y-2 text-[11px] font-mono text-slate-400 font-bold">
              <div className="flex justify-between">
                <span>VCC (Power):</span>
                <span className={`font-bold ${simulatorActive ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {simulatorActive ? '3.3 V (OK)' : 'OFF'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Suhu Chip:</span>
                <span className={`font-bold ${simulatorActive ? 'text-amber-400' : 'text-slate-500'}`}>
                  {simulatorActive ? '38.4 °C' : '--'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>WiFi IP:</span>
                <span className={`font-bold ${simulatorActive ? 'text-indigo-400' : 'text-slate-500'}`}>
                  {simulatorActive ? '192.168.1.18' : '--'}
                </span>
              </div>
            </div>
          </div>

          {/* Dynamic text help notes */}
          <div className="mt-4 pt-3 border-t border-slate-800/60">
            <p className="text-[11px] text-slate-500 italic leading-relaxed font-sans font-medium">
              {simulatorActive
                ? 'Semua perintah MQTT yang dikirim dari browser atau suara akan diterima dan dikonfirmasi balik oleh sirkuit virtual ESP32 ini!'
                : 'Simulator mati. Tombol saklar di dashboard hanya beroperasi sebagai publisher saja.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
