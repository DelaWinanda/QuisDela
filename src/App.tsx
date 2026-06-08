/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { RefreshCw, Wifi, WifiOff, Clock, Sparkles, Cpu, BookOpen, ChevronRight } from 'lucide-react';
import { RelayState, SensorData, SystemStatus, LogEntry } from './types';

// Component imports
import SensorDisplay from './components/SensorDisplay';
import RelayControl from './components/RelayControl';
import BrokerCard from './components/BrokerCard';
import VoiceCommand from './components/VoiceCommand';
import ActivityLog from './components/ActivityLog';
import ESP32SimulatorControl from './components/ESP32SimulatorControl';

export default function App() {
  const [activeBroker, setActiveBroker] = useState<number>(0);
  const [brokerConnected, setBrokerConnected] = useState<boolean>(false);
  const [simulatorActive, setSimulatorActive] = useState<boolean>(true);
  const [relayState, setRelayState] = useState<RelayState>({
    relay1: false,
    relay2: false,
    relay3: false,
    relay4: false,
  });
  const [sensorData, setSensorData] = useState<SensorData>({
    suhu: 28.5,
    kelembaban: 62.0,
    lastUpdated: '--:--:--',
  });
  const [variasi1, setVariasi1] = useState<boolean>(false);
  const [variasi2, setVariasi2] = useState<boolean>(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [serverOnline, setServerOnline] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  // Loaded brokers schema list
  const brokerNames = ["CloudAMQP", "Cedalo", "Flespi"];

  // Real-time clock for topbar
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB');
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync state via Server-Sent Events (SSE) with fallbacks
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let fallbackPoll: NodeJS.Timeout | null = null;

    const connectSSE = () => {
      if (eventSource) {
        eventSource.close();
      }

      eventSource = new EventSource('/api/events');

      eventSource.onopen = () => {
        setServerOnline(true);
        if (fallbackPoll) clearInterval(fallbackPoll);
      };

      eventSource.onerror = () => {
        setServerOnline(false);
        eventSource?.close();
        
        // Setup polling backup client if SSE stream breaks
        if (!fallbackPoll) {
          fallbackPoll = setInterval(fetchState, 3000);
        }
        
        // Reconnect after 4s
        setTimeout(connectSSE, 4000);
      };

      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'init') {
            const data = payload.data;
            setActiveBroker(data.activeBroker);
            setBrokerConnected(data.brokerConnected);
            setSimulatorActive(data.simulatorActive);
            setRelayState(data.relayState);
            setSensorData(data.sensorData);
            setVariasi1(data.variasi1);
            setVariasi2(data.variasi2);
            setLogs(data.logs);
          } else if (payload.type === 'status') {
            const data = payload.data;
            setActiveBroker(data.activeBroker);
            setBrokerConnected(data.brokerConnected);
            setSimulatorActive(data.simulatorActive);
            setRelayState(data.relayState);
            setSensorData(data.sensorData);
            setVariasi1(data.variasi1);
            setVariasi2(data.variasi2);
          } else if (payload.type === 'log') {
            setLogs((prev) => [payload.data, ...prev].slice(0, 200));
          }
        } catch (err) {
          console.error("Gagal menafsirkan data SSE:", err);
        }
      };
    };

    fetchState();
    connectSSE();

    return () => {
      if (eventSource) eventSource.close();
      if (fallbackPoll) clearInterval(fallbackPoll);
    };
  }, []);

  const fetchState = async () => {
    try {
      const res = await fetch('/api/status');
      if (res.ok) {
        const data = await res.json();
        setActiveBroker(data.activeBroker);
        setBrokerConnected(data.brokerConnected);
        setSimulatorActive(data.simulatorActive);
        setRelayState(data.relayState);
        setSensorData(data.sensorData);
        setVariasi1(data.variasi1);
        setVariasi2(data.variasi2);
        setLogs(data.logs);
        setServerOnline(true);
      } else {
        setServerOnline(false);
      }
    } catch {
      setServerOnline(false);
    }
  };

  // Switch MQTT Broker
  const handleSwitchBroker = async (brokerIndex: number) => {
    try {
      const res = await fetch('/api/switch-broker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brokerIndex }),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveBroker(data.activeBroker);
      }
    } catch (err) {
      console.error("Gagal memindahkan broker:", err);
    }
  };

  // Toggle ESP32 Simulator status
  const handleToggleSimulator = async (active: boolean) => {
    try {
      const res = await fetch('/api/toggle-simulator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active }),
      });
      if (res.ok) {
        const data = await res.json();
        setSimulatorActive(data.simulatorActive);
      }
    } catch (err) {
      console.error("Gagal toggle simulator:", err);
    }
  };

  // Adjust Temperature and Humidity directly inside local board simulator
  const handleSetSimulatedSensors = async (suhu: number, kelembaban: number) => {
    try {
      const res = await fetch('/api/set-simulated-sensors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ suhu, kelembaban }),
      });
      if (res.ok) {
        const data = await res.json();
        setSensorData(data.sensorData);
      }
    } catch (err) {
      console.error("Gagal menyetel dht11 simulator:", err);
    }
  };

  // Clear log entries
  const handleClearLogs = async () => {
    try {
      const res = await fetch('/api/clear-logs', { method: 'POST' });
      if (res.ok) {
        setLogs([]);
      }
    } catch (err) {
      console.error("Gagal mengosongkan log:", err);
    }
  };

  // Generic publish topic service
  const handlePublish = async (topic: string, message: string) => {
    try {
      await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, message }),
      });
    } catch (err) {
      console.error("Gagal mempublikasikan MQTT:", err);
    }
  };

  // Append client-side initiated log messages locally
  const addClientLogMessage = (type: LogEntry['type'], msgStr: string) => {
    const customLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      type: type,
      broker: 'KLIEN',
      message: msgStr,
    };
    setLogs((prev) => [customLog, ...prev]);
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-[#070a13] text-white flex flex-col antialiased">
      {/* Background carbon pattern grids */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#0e1322_1px,transparent_1px),linear-gradient(to_bottom,#0e1322_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-40" />

      {/* Dynamic Upper Topbar Status Bar */}
      <header className="sticky top-0 z-50 bg-[#0b0f19]/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 sm:px-6 shadow-xl select-none">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          {/* Brand Logo Info */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white font-black shadow-lg shadow-orange-950/20 border border-amber-400/25">
              <Cpu className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-sans font-bold text-white text-sm sm:text-base leading-none">ESP32 MQTT Smart Controller</h1>
                <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold px-1.5 py-0.2 rounded-sm font-mono uppercase">V2.1</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1 max-w-[280px] sm:max-w-md truncate">
                TLS Multi-Broker Switching: CloudAMQP, Cedalo, & Flespi
              </p>
            </div>
          </div>

          {/* Connected Live Indicators */}
          <div className="flex items-center flex-wrap gap-2.5 self-start sm:self-center">
            {/* Server Status Pill */}
            <div className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border ${
              serverOnline 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-rose-500/10 text-rose-450 border-rose-500/20'
            }`}>
              {serverOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{serverOnline ? 'Hulu Server Online' : 'Koneksi Server Hilang'}</span>
            </div>

            {/* Micro Clock WIB Indicator */}
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-350 bg-[#0d1222]/50 px-3 py-1 rounded-full border border-slate-800/80 font-mono">
              <Clock className="w-3.5 h-3.5 text-slate-450" />
              <span>{currentTime || '--:--:--'}</span>
            </div>

            {/* Quick manual poll helper */}
            <button
              onClick={fetchState}
              className="p-1 px-2.5 text-[11px] font-bold text-slate-300 bg-slate-900/50 hover:bg-slate-900/85 border border-slate-800/80 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5"
              title="Manual refresh"
            >
              <RefreshCw className="w-3 h-3 text-slate-450" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6 relative z-10">
        
        {/* Top explanatory board about broker mapping and current active MQTT node */}
        <div className="p-4 bg-gradient-to-r from-slate-950 to-[#0e1628] rounded-2xl text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative overflow-hidden border border-slate-800/80 shadow-md">
          {/* Subtle logo shape in back */}
          <div className="absolute top-0 right-0 w-80 h-full opacity-5 pointer-events-none select-none overflow-hidden flex items-center">
            <Cpu className="w-96 h-96 -mr-16 animate-[spin_60s_linear_infinite]" />
          </div>

          <div className="z-10">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider font-mono">Smart IoT Gateway</span>
            </div>
            <h2 className="font-sans font-bold text-base sm:text-lg text-white mt-1">
              Broker Terhubung Sekarang: <span className="font-black text-amber-300 underline underline-offset-4">{brokerNames[activeBroker]}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Sistem ini memantau status mikrokontroler ESP32 secara instan. Perintah ganti broker terbit otomatis ke topik <code className="bg-[#05070c] px-2 py-0.5 rounded font-mono text-amber-450 border border-slate-800">kontrol/broker</code>.
            </p>
          </div>

          <div className="flex items-center gap-2 z-10 shrink-0">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Fisik ESP32:</span>
            {brokerConnected ? (
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 font-mono shadow-[0_0_8px_rgba(16,185,129,0.1)]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                SSL READY (8883)
              </span>
            ) : (
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 font-mono shadow-[0_0_8px_rgba(245,158,11,0.1)]">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                SIMULATOR IN-USE
              </span>
            )}
          </div>
        </div>

        {/* Bento Board Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Col 1 & 2 wrapper for main control dashboards */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* 1. Environment sensors widget and Broker control side-by-side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SensorDisplay 
                sensorData={sensorData}
                simulatorActive={simulatorActive}
                onSetSimulatedSensors={handleSetSimulatedSensors}
              />
              <BrokerCard 
                activeBroker={activeBroker}
                brokerConnected={brokerConnected}
                brokers={[]} // Loaded details handled inside modular BrokerCard itself
                onSwitchBroker={handleSwitchBroker}
              />
            </div>

            {/* 2. Full Width Relay switches board */}
            <RelayControl 
              relayState={relayState}
              variasi1={variasi1}
              variasi2={variasi2}
              onPublish={handlePublish}
            />

            {/* 3. ESP32 diagnostics PCB simulator view */}
            <ESP32SimulatorControl 
              simulatorActive={simulatorActive}
              activeBrokerName={brokerNames[activeBroker]}
              relayState={relayState}
              sensorData={sensorData}
              onToggleSimulator={handleToggleSimulator}
            />
          </div>

          {/* Col 3: Side panels containing logs and speech assist indicators */}
          <div className="space-y-6">
            {/* Voice Control Assistant Card */}
            <VoiceCommand 
              sensorData={sensorData}
              onPublish={handlePublish}
              onSwitchBroker={handleSwitchBroker}
              addLogMessage={addClientLogMessage}
            />

            {/* Unified Terminal Activity Log Card */}
            <ActivityLog 
              logs={logs}
              onClearLogs={handleClearLogs}
            />
          </div>
        </div>
      </main>

      {/* Humble Footer containing info references */}
      <footer className="bg-[#0b0f19] border-t border-slate-800/80 select-none py-6 px-4 mt-12 text-center text-xs text-slate-500 font-medium tracking-wide">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 pb-1">
            <BookOpen className="w-4 h-4 text-slate-600" />
            <span>ESP32 + DHT11 + 4 Relay + Multi Broker MQTT Hub</span>
          </div>
          <div>
            <span>Direncanakan dengan standar 115200 Baudrate & secure TLS profiles.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
