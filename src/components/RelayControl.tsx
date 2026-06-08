/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Power, Play, Square, Activity, HelpCircle } from 'lucide-react';
import { RelayState } from '../types';

interface RelayControlProps {
  relayState: RelayState;
  variasi1: boolean;
  variasi2: boolean;
  onPublish: (topic: string, message: string) => void;
}

const RELAY_CONFIG = [
  { key: 'relay1' as const, topic: 'kontrol/relay1', label: 'Relay 1', desc: 'Lampu Teras', pin: 'GPIO 23' },
  { key: 'relay2' as const, topic: 'kontrol/relay2', label: 'Relay 2', desc: 'Pompa Air', pin: 'GPIO 19' },
  { key: 'relay3' as const, topic: 'kontrol/relay3', label: 'Relay 3', desc: 'Kipas Angin', pin: 'GPIO 18' },
  { key: 'relay4' as const, topic: 'kontrol/relay4', label: 'Relay 4', desc: 'Solenoid Door', pin: 'GPIO 5' },
];

export default function RelayControl({
  relayState,
  variasi1,
  variasi2,
  onPublish,
}: RelayControlProps) {

  // Function to toggle individual relay
  const handleToggle = (topic: string, currentVal: boolean) => {
    // If running lights is active, stopping it makes sense when manual toggles are run
    if (variasi1 || variasi2) {
      onPublish('kontrol/variasi1', 'STOP');
      onPublish('kontrol/variasi2', 'STOP');
    }
    const nextVal = currentVal ? 'OFF' : 'ON';
    onPublish(topic, nextVal);
  };

  const startVariasi = (num: 1 | 2) => {
    onPublish(`kontrol/variasi${num}`, 'START');
  };

  const stopVariasi = () => {
    onPublish('kontrol/variasi1', 'STOP');
    onPublish('kontrol/variasi2', 'STOP');
  };

  return (
    <div id="relay-control-card" className="bg-[#0b0f19]/80 rounded-2xl border border-slate-800/80 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.4)] transition-all duration-300 hover:border-slate-700/80">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
            <Power className="w-5 h-5 text-indigo-400" id="power-icon" />
          </div>
          <div>
            <h2 className="font-sans font-bold text-white text-base">Saklar Relay (4 Chanel)</h2>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">Topik: kontrol/relay1 s/d kontrol/relay4</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs bg-slate-950/80 text-slate-400 px-3 py-1 rounded-full border border-slate-850 font-mono">
          <Activity className="w-3.5 h-3.5 text-emerald-400 font-bold" />
          <span>Active State: Active Low</span>
        </div>
      </div>

      {/* Relays Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {RELAY_CONFIG.map((cfg) => {
          const isActive = relayState[cfg.key];
          return (
            <button
              key={cfg.key}
              onClick={() => handleToggle(cfg.topic, isActive)}
              className={`relative overflow-hidden group flex flex-col justify-between items-start text-left p-4.5 rounded-xl border transition-all duration-300 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-br from-emerald-500/15 via-teal-500/5 to-transparent border-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                  : 'bg-slate-900/25 border-slate-800/80 hover:bg-slate-900/50 hover:border-slate-700/80'
              }`}
            >
              {/* LED glow indicator in card */}
              {isActive && (
                <div className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              )}
              
              <div className="flex justify-between items-center w-full mb-3">
                <span className="text-[10px] text-slate-500 font-mono tracking-wider font-semibold">
                  {cfg.pin}
                </span>
                <span
                  className={`w-3 h-3 rounded-full flex items-center justify-center transition-all ${
                    isActive ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-600'
                  }`}
                >
                  <span className="w-1 h-1 rounded-full bg-white" />
                </span>
              </div>

              <div>
                <h3 className={`font-sans font-bold text-sm tracking-tight ${isActive ? 'text-white' : 'text-slate-300'}`}>
                  {cfg.label}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                  {cfg.desc}
                </p>
              </div>

              <div className="w-full mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between">
                <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded ${
                  isActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-950 text-slate-500 border border-slate-850'
                }`}>
                  {isActive ? 'ON (LOW)' : 'OFF (HIGH)'}
                </span>
                <Power className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-600'} group-hover:scale-110 transition-transform`} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Variasi Running Light Section */}
      <div className="bg-slate-950/40 rounded-xl border border-slate-850/80 p-5">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
          <div>
            <h3 className="font-sans font-bold text-white text-sm flex items-center gap-1.5">
              <span>Efek Variasi Running Light</span>
              <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-bold font-mono px-2 py-0.5 rounded">
                50ms / step
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Jalankan salah satu variasi gerakan relay secara sequensial otomatis.
            </p>
          </div>

          {(variasi1 || variasi2) && (
            <button
              onClick={stopVariasi}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
            >
              <Square className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
              <span>HENTIKAN EFEK</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Variasi 1 Panel */}
          <button
            onClick={() => startVariasi(1)}
            className={`flex items-center justify-between p-4 rounded-lg border text-left cursor-pointer transition-all ${
              variasi1
                ? 'bg-indigo-500/10 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.15)] text-white'
                : 'bg-slate-900/10 border-slate-800/80 hover:border-slate-700/80 hover:bg-slate-900/30 text-slate-300'
            }`}
          >
            <div className="flex gap-3 items-center">
              <div className={`p-2 rounded-lg border ${variasi1 ? 'bg-indigo-500/25 border-indigo-500/50 text-indigo-300' : 'bg-slate-800 text-slate-500 border-slate-700/30'}`}>
                <Play className={`w-4 h-4 ${variasi1 ? 'fill-indigo-300' : ''}`} />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">Variasi 1 (Maju)</span>
                <span className="text-[10px] text-slate-500 font-mono">Urutan: Relay 1 → 2 → 3 → 4</span>
              </div>
            </div>
            {variasi1 && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
            )}
          </button>

          {/* Variasi 2 Panel */}
          <button
            onClick={() => startVariasi(2)}
            className={`flex items-center justify-between p-4 rounded-lg border text-left cursor-pointer transition-all ${
              variasi2
                ? 'bg-indigo-500/10 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.15)] text-white'
                : 'bg-slate-900/10 border-slate-800/80 hover:border-slate-700/80 hover:bg-slate-900/30 text-slate-300'
            }`}
          >
            <div className="flex gap-3 items-center">
              <div className={`p-2 rounded-lg border ${variasi2 ? 'bg-indigo-500/25 border-indigo-500/50 text-indigo-300' : 'bg-slate-800 text-slate-500 border-slate-700/30'}`}>
                <Play className={`w-4 h-4 ${variasi2 ? 'fill-indigo-300' : ''}`} />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">Variasi 2 (Mundur)</span>
                <span className="text-[10px] text-slate-500 font-mono">Urutan: Relay 4 → 3 → 2 → 1</span>
              </div>
            </div>
            {variasi2 && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
