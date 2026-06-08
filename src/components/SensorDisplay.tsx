/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Thermometer, Droplets, Info, Sparkles } from 'lucide-react';
import { SensorData } from '../types';

interface SensorDisplayProps {
  sensorData: SensorData;
  simulatorActive: boolean;
  onSetSimulatedSensors: (suhu: number, kelembaban: number) => void;
}

export default function SensorDisplay({
  sensorData,
  simulatorActive,
  onSetSimulatedSensors,
}: SensorDisplayProps) {
  const { suhu, kelembaban, lastUpdated } = sensorData;

  // Visual percentages for gauge graphics
  const tempPercent = Math.min(100, Math.max(0, ((suhu - 0) / 50) * 100)); // assume 0 to 50C range
  const humPercent = kelembaban; // 0 to 100%

  return (
    <div id="sensor-card" className="bg-[#0b0f19]/80 rounded-2xl border border-slate-800/80 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.4)] relative overflow-hidden transition-all duration-300 hover:border-slate-700/80">
      {/* Decorative gradient blur in corner */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-slate-800/20 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
            <Thermometer className="w-5 h-5 text-indigo-400" id="thermometer-icon" />
          </div>
          <div>
            <h2 className="font-sans font-bold text-white text-base">Sensor Lingkungan</h2>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">Topik: sensor/suhu & sensor/kelembaban</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono font-bold">Aktualisasi</span>
          <span className="text-xs text-indigo-400 font-medium font-mono bg-slate-950/80 px-2 py-0.5 rounded-md border border-slate-800 mt-1">
            {lastUpdated || '--:--:--'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        {/* Temperature gauge */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/90 rounded-2xl p-5 flex flex-col items-center justify-center relative overflow-hidden group min-h-[140px]">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-orange-500/8 blur-2xl rounded-full pointer-events-none"></div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1.5">Suhu Udara</span>
          <div className="text-4xl font-light text-white tracking-tighter flex items-baseline">
            {suhu.toFixed(1)}
            <span className="text-lg text-orange-400 ml-1 font-semibold">°C</span>
          </div>

          {/* Visual bar */}
          <div className="w-full bg-slate-800/80 rounded-full h-1.5 mt-4 overflow-hidden">
            <div 
              style={{ width: `${tempPercent}%` }} 
              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-1000 ease-out"
            />
          </div>

          <div className="w-full flex justify-between text-[8px] text-slate-500 font-mono mt-1 px-0.5">
            <span>0°C</span>
            <span>28°C</span>
            <span>50°C</span>
          </div>
        </div>

        {/* Humidity gauge */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/90 rounded-2xl p-5 flex flex-col items-center justify-center relative overflow-hidden group min-h-[140px]">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-500/8 blur-2xl rounded-full pointer-events-none"></div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1.5">Kelembaban</span>
          <div className="text-4xl font-light text-white tracking-tighter flex items-baseline">
            {kelembaban.toFixed(1)}
            <span className="text-lg text-cyan-400 ml-1 font-semibold">% RH</span>
          </div>

          {/* Visual bar */}
          <div className="w-full bg-slate-800/80 rounded-full h-1.5 mt-4 overflow-hidden">
            <div 
              style={{ width: `${humPercent}%` }} 
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-1000 ease-out"
            />
          </div>

          <div className="w-full flex justify-between text-[8px] text-slate-500 font-mono mt-1 px-0.5">
            <span>0%</span>
            <span>65%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Simulator Control Sliders (Interactive only when simulator is on) */}
      {simulatorActive && (
        <div className="mt-4 p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl relative overflow-hidden">
          <div className="flex items-center gap-1.5 text-amber-500 text-[11px] font-bold mb-3 uppercase tracking-wider font-mono">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin-slow" />
            <span>Virtual Slider (DHT11 Live Simulator)</span>
          </div>

          <div className="space-y-3">
            {/* Suhu slider */}
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-mono">
                <span>Atur Suhu:</span>
                <span className="font-bold text-amber-400">{suhu.toFixed(1)} °C</span>
              </div>
              <input
                type="range"
                min="5"
                max="45"
                step="0.5"
                value={suhu}
                onChange={(e) => onSetSimulatedSensors(parseFloat(e.target.value), kelembaban)}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
              />
            </div>

            {/* Kelembaban slider */}
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-mono">
                <span>Atur Kelembaban:</span>
                <span className="font-bold text-amber-400">{kelembaban.toFixed(1)} %</span>
              </div>
              <input
                type="range"
                min="20"
                max="98"
                step="0.5"
                value={kelembaban}
                onChange={(e) => onSetSimulatedSensors(suhu, parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
