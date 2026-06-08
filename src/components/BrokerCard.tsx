/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Database, ShieldCheck, Share2, Server, Wifi, AlertTriangle } from 'lucide-react';

interface BrokerConfigItem {
  server: string;
  port: number;
  nama: string;
}

interface BrokerCardProps {
  activeBroker: number;
  brokerConnected: boolean;
  brokers: BrokerConfigItem[];
  onSwitchBroker: (index: number) => void;
}

export default function BrokerCard({
  activeBroker,
  brokerConnected,
  brokers,
  onSwitchBroker,
}: BrokerCardProps) {
  
  // Local static list supporting standard details mirroring the ESP32 code
  const detailedBrokers = [
    {
      nama: "CloudAMQP",
      server: "kingfisher.lmq.cloudamqp.com",
      port: 8883,
      userPrefix: "azfrfvzw",
      clientId: "ESP_CloudAMQP",
      desc: "Enterprise RabbitMQ/MQTT cloud cluster with full TLS secure profiles.",
    },
    {
      nama: "Cedalo",
      server: "pf-ja6x4lxt1nt3206ohn7w.cedalo.cloud",
      port: 8883,
      userPrefix: "Esp1",
      clientId: "EspClient",
      desc: "Industrial Mosquitto instance hosted with live management streams.",
    },
    {
      nama: "Flespi",
      server: "mqtt.flespi.io",
      port: 8883,
      userPrefix: "UJyFksta...",
      clientId: "ESP32Flespi001",
      desc: "Super-fast low-latency IoT telematics gateway broker.",
    }
  ];

  return (
    <div id="broker-card" className="bg-[#0b0f19]/80 rounded-2xl border border-slate-800/80 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.4)] transition-all duration-300 hover:border-slate-700/80">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-2">
          <div className={`p-2.5 rounded-xl border ${brokerConnected ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' : 'bg-rose-500/10 text-rose-400 border-rose-500/25'}`}>
            <Database className="w-5 h-5" id="database-icon" />
          </div>
          <div>
            <h2 className="font-sans font-bold text-white text-base">Multi-Broker MQTT</h2>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">Topik pengaturan: kontrol/broker</p>
          </div>
        </div>

        {/* Status indicator badge */}
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            {brokerConnected ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </>
            ) : (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </>
            )}
          </span>
          <span className={`text-[10px] font-bold uppercase font-mono tracking-widest px-2 py-0.5 rounded-md border ${
            brokerConnected 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
              : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
          }`}>
            {brokerConnected ? "CONNECTED" : "OFFLINE"}
          </span>
        </div>
      </div>

      {/* Main warning if disconnected */}
      {!brokerConnected && (
        <div className="mb-6 p-4 bg-rose-950/40 border border-rose-900/50 rounded-xl flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-bold text-rose-200 block">Koneksi Outbound Offline</span>
            <p className="text-[11px] text-rose-300/80 mt-0.5 leading-relaxed">
              Server gagal melakukan handshake TLS ke broker. Ini wajar jika broker sedang down atau server dilarang mengakses port TLS 8883 oleh ISP. 
              <span className="font-bold block mt-1.5 text-amber-300">💡 Aktifkan "Simulator Virtual ESP32" di bawah untuk memantau visual sistem dengan lancar!</span>
            </p>
          </div>
        </div>
      )}

      {/* Brokers Selector Grid */}
      <div className="space-y-3">
        {detailedBrokers.map((broker, idx) => {
          const isSelected = activeBroker === idx;
          return (
            <div
              key={broker.nama}
              className={`p-4 rounded-xl border transition-all relative ${
                isSelected
                  ? 'border-indigo-500/80 bg-indigo-500/5 shadow-[0_2px_12px_rgba(99,102,241,0.15)]'
                  : 'border-slate-800 bg-slate-900/20 hover:bg-slate-900/40 hover:border-slate-700/80'
              }`}
            >
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                <div className="flex gap-3">
                  <div className={`p-2 rounded-lg shrink-0 flex items-center justify-center border ${
                    isSelected 
                      ? 'bg-indigo-500/20 text-white border-indigo-500/40' 
                      : 'bg-slate-800/80 text-slate-400 border-slate-700/30'
                  }`}>
                    <Server className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{broker.nama}</span>
                      {isSelected && (
                        <span className="text-[9px] bg-indigo-500/20 text-indigo-300 font-bold px-1.5 py-0.2 rounded font-mono uppercase tracking-wider">
                          AKTIF
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 font-mono block mt-0.5 max-w-xs sm:max-w-md md:max-w-lg truncate">
                      {broker.server}:{broker.port}
                    </span>
                  </div>
                </div>

                {!isSelected ? (
                  <button
                    onClick={() => onSwitchBroker(idx)}
                    className="self-start sm:self-center text-xs font-semibold px-3 py-1.5 bg-slate-800 border border-slate-700 hover:border-slate-600 hover:bg-slate-700 rounded-lg text-slate-200 transition-all cursor-pointer"
                  >
                    Hubungkan
                  </button>
                ) : (
                  <div className="flex items-center gap-1 text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 self-start sm:self-center">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                    <span>TLS Sec (8883)</span>
                  </div>
                )}
              </div>

              {/* Collapsed detailed credentials */}
              <div className="mt-3 pt-3 border-t border-slate-800/60 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px] font-mono text-slate-400">
                <div>
                  <span className="text-slate-500 block font-sans text-[9px]">Username:</span>
                  <span className="font-semibold text-slate-300">{broker.userPrefix}</span>
                </div>
                <div>
                  <span className="text-slate-500 block font-sans text-[9px]">Client ID:</span>
                  <span className="font-semibold text-slate-300">{broker.clientId}</span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-slate-500 block font-sans text-[9px]">TLS Mode:</span>
                  <span className="font-semibold text-emerald-400">Secure/SkipHS</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
