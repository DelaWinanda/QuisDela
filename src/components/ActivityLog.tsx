/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Activity, Trash2, Search, ArrowDownLeft, ArrowUpRight, HelpCircle, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { LogEntry } from '../types';

interface ActivityLogProps {
  logs: LogEntry[];
  onClearLogs: () => void;
}

export default function ActivityLog({
  logs,
  onClearLogs,
}: ActivityLogProps) {
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredLogs = logs.filter((log) => {
    // Search query constraint
    const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          log.broker.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    // Log type constraint
    if (filterType === 'all') return true;
    if (filterType === 'relay') return log.message.toLowerCase().includes('relay') || log.message.toLowerCase().includes('lampu') || log.message.toLowerCase().includes('variasi');
    if (filterType === 'mqtt') return log.type === 'mqtt_in' || log.type === 'mqtt_out';
    if (filterType === 'error') return log.type === 'error' || log.type === 'warn';
    if (filterType === 'system') return log.type === 'info' || log.type === 'success';

    return true;
  });

  const getLogStyle = (type: LogEntry['type']) => {
    switch (type) {
      case 'success':
        return {
          icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />,
          bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
          label: 'SUCCESS'
        };
      case 'error':
        return {
          icon: <AlertCircle className="w-3.5 h-3.5 text-rose-400" />,
          bg: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
          label: 'ERROR'
        };
      case 'warn':
        return {
          icon: <AlertCircle className="w-3.5 h-3.5 text-amber-400" />,
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
          label: 'WARNING'
        };
      case 'mqtt_in':
        return {
          icon: <ArrowDownLeft className="w-3.5 h-3.5 text-cyan-400 font-bold" />,
          bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/25',
          label: 'MQTT RX'
        };
      case 'mqtt_out':
        return {
          icon: <ArrowUpRight className="w-3.5 h-3.5 text-orange-400 font-bold" />,
          bg: 'bg-orange-500/10 text-orange-400 border-orange-500/25',
          label: 'MQTT TX'
        };
      case 'info':
      default:
        return {
          icon: <Info className="w-3.5 h-3.5 text-indigo-400" />,
          bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25',
          label: 'INFO'
        };
    }
  };

  return (
    <div id="activity-log-card" className="bg-[#0b0f19]/80 rounded-2xl border border-slate-800/80 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.4)] flex flex-col h-[520px] transition-all duration-300 hover:border-slate-700/80 relative overflow-hidden">
      {/* Decorative gradient blur */}
      <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4 shrink-0 z-10">
        <div className="flex items-center gap-2">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
            <Activity className="w-5 h-5 text-indigo-400 animate-[pulse_2s_infinite]" />
          </div>
          <div>
            <h2 className="font-sans font-bold text-white text-base">Log Aktivitas (Live Stream)</h2>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">Status koneksi broker / log control</p>
          </div>
        </div>

        {/* Clear logs button */}
        <button
          onClick={onClearLogs}
          disabled={logs.length === 0}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-900/50 bg-[#0d1222]/50 hover:bg-slate-900/80 px-3 py-1.5 rounded-lg disabled:opacity-30 disabled:hover:text-slate-400 disabled:hover:border-slate-800 transition-colors cursor-pointer self-start sm:self-center font-bold"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>KOSONGKAN</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4 shrink-0 z-10">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari log..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-[#0d1222]/50 border border-slate-800 rounded-lg pl-9 pr-4 py-2 focus:bg-[#131a30]/50 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-white placeholder-slate-500"
          />
        </div>

        {/* Filters Select */}
        <div className="flex gap-1 bg-[#0d1222]/80 p-1 border border-slate-800/60 rounded-lg shrink-0 overflow-x-auto">
          <button
            onClick={() => setFilterType('all')}
            className={`text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              filterType === 'all' ? 'bg-slate-800 text-indigo-400 shadow-xs' : 'text-slate-400 hover:text-indigo-400'
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => setFilterType('relay')}
            className={`text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              filterType === 'relay' ? 'bg-slate-800 text-indigo-400 shadow-xs' : 'text-slate-400 hover:text-indigo-400'
            }`}
          >
            Relay
          </button>
          <button
            onClick={() => setFilterType('mqtt')}
            className={`text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              filterType === 'mqtt' ? 'bg-slate-800 text-indigo-400 shadow-xs' : 'text-slate-400 hover:text-indigo-400'
            }`}
          >
            MQTT RX-TX
          </button>
          <button
            onClick={() => setFilterType('error')}
            className={`text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              filterType === 'error' ? 'bg-slate-800 text-indigo-400 shadow-xs' : 'text-slate-400 hover:text-indigo-400'
            }`}
          >
            Error
          </button>
        </div>
      </div>

      {/* Terminal logs list */}
      <div className="flex-1 bg-[#04060b] rounded-xl border border-slate-900/90 overflow-y-auto p-4 font-mono text-xs text-slate-100 flex flex-col space-y-2.5 z-10">
        {filteredLogs.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-650 gap-1 italic">
            <span>-- Tidak ada log yang cocok --</span>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const style = getLogStyle(log.type);
            return (
              <div key={log.id} className="pb-2 border-b border-slate-900/40 flex items-start gap-2.5 hover:bg-slate-900/10 px-1 py-0.5 rounded transition-colors group">
                <span className="text-[10px] text-slate-500 shrink-0 mt-0.5 select-none">{log.timestamp}</span>
                
                {/* Badge of type */}
                <span className={`text-[9px] shrink-0 font-bold px-1.5 py-0.2 rounded-sm border ${style.bg} select-none`}>
                  {style.label}
                </span>

                {/* Sender/Broker broker label */}
                <span className="text-[10px] text-indigo-400 font-bold shrink-0">
                  [{log.broker}]
                </span>

                {/* Content message text */}
                <p className="flex-1 text-slate-300 leading-relaxed font-mono select-text break-words">
                  {log.message}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
