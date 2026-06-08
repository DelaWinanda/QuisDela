/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Sparkles, CheckCircle, HelpCircle } from 'lucide-react';
import { SensorData } from '../types';

interface VoiceCommandProps {
  sensorData: SensorData;
  onPublish: (topic: string, message: string) => void;
  onSwitchBroker: (index: number) => void;
  addLogMessage: (type: 'info' | 'success' | 'warn' | 'error', message: string) => void;
}

export default function VoiceCommand({
  sensorData,
  onPublish,
  onSwitchBroker,
  addLogMessage,
}: VoiceCommandProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [replyText, setReplyText] = useState('');
  const [errorText, setErrorText] = useState('');
  const recognitionRef = useRef<any>(null);

  // Suggested command list in Indonesian since Arduino log + user input are Indonesian
  const commandsList = [
    { text: '"Nyalakan lampu [1-4]"', action: 'Mengaktifkan Relay 1 s/d 4' },
    { text: '"Matikan relay [1-4]"', action: 'Mematikan Relay 1 s/d 4' },
    { text: '"Jalankan variasi [satu/dua]"', action: 'Memulai efek running light' },
    { text: '"Hentikan variasi"', action: 'Mematikan semua efek' },
    { text: '"Hubungkan broker [satu/dua/tiga]"', action: 'Berpindah broker MQTT' },
    { text: '"Sebutkan suhu dan kelembaban"', action: 'Membacakan data sensor DHT11' },
  ];

  // Helper function to speak response (Speech Synthesis) in Indonesian "id-ID"
  const speakIndonesian = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel(); // Stop playing anything else
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    
    // Attempt to select an Indonesian voice if available
    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find(v => v.lang.startsWith('id') || v.lang.startsWith('in'));
    if (idVoice) utterance.voice = idVoice;

    window.speechSynthesis.speak(utterance);
    setReplyText(text);
  };

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorText('Maaf, Browser Anda tidak mendukung Web Speech API (Gunakan Chrome/Edge)');
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false; // complete listen on pause
    rec.interimResults = false;
    rec.lang = 'id-ID'; // Listen in Indonesian

    rec.onstart = () => {
      setIsListening(true);
      setTranscript('Mulai mendengarkan...');
      setErrorText('');
    };

    rec.onerror = (event: any) => {
      if (event.error === 'not-allowed') {
        setErrorText('Akses mikrofon ditolak! Harap berikan izin mikrofon.');
      } else {
        setErrorText(`Error suara: ${event.error}`);
      }
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    rec.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript || '';
      setTranscript(resultText);
      processVoiceCommand(resultText);
    };

    recognitionRef.current = rec;

    // Load voices to make sure SpeechSynthesis is ready
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          recognitionRef.current.abort();
          setTimeout(() => recognitionRef.current.start(), 200);
        }
      }
    }
  };

  // Process Indonesian phrases to controls
  const processVoiceCommand = (rawText: string) => {
    const text = rawText.toLowerCase().trim();
    addLogMessage('info', `Kontrol Suara: Menerima transkrip: "${rawText}"`);

    // --- Relay 1 ---
    if (text.includes('nyalakan lampu satu') || text.includes('nyalakan relay satu') || text.includes('nyalakan lampu 1') || text.includes('nyalakan relay 1') || text.includes('relay 1 on')) {
      onPublish('kontrol/relay1', 'ON');
      onPublish('kontrol/variasi1', 'STOP');
      onPublish('kontrol/variasi2', 'STOP');
      speakIndonesian('Siap, menyalakan lampu satu.');
    } else if (text.includes('matikan lampu satu') || text.includes('matikan relay satu') || text.includes('matikan lampu 1') || text.includes('matikan relay 1') || text.includes('relay 1 off')) {
      onPublish('kontrol/relay1', 'OFF');
      speakIndonesian('Siap, mematikan lampu satu.');
    }

    // --- Relay 2 ---
    else if (text.includes('nyalakan pompa') || text.includes('nyalakan relay dua') || text.includes('nyalakan lampu 2') || text.includes('nyalakan relay 2') || text.includes('relay 2 on')) {
      onPublish('kontrol/relay2', 'ON');
      onPublish('kontrol/variasi1', 'STOP');
      onPublish('kontrol/variasi2', 'STOP');
      speakIndonesian('Siap, menyalakan pompa air.');
    } else if (text.includes('matikan pompa') || text.includes('matikan relay dua') || text.includes('matikan lampu 2') || text.includes('matikan relay 2') || text.includes('relay 2 off')) {
      onPublish('kontrol/relay2', 'OFF');
      speakIndonesian('Siap, mematikan pompa air.');
    }

    // --- Relay 3 ---
    else if (text.includes('nyalakan kipas') || text.includes('nyalakan relay tiga') || text.includes('nyalakan lampu 3') || text.includes('nyalakan relay 3') || text.includes('relay 3 on')) {
      onPublish('kontrol/relay3', 'ON');
      onPublish('kontrol/variasi1', 'STOP');
      onPublish('kontrol/variasi2', 'STOP');
      speakIndonesian('Siap, menghidupkan kipas angin.');
    } else if (text.includes('matikan kipas') || text.includes('matikan relay tiga') || text.includes('matikan lampu 3') || text.includes('matikan relay 3') || text.includes('relay 3 off')) {
      onPublish('kontrol/relay3', 'OFF');
      speakIndonesian('Siap, mematikan kipas angin.');
    }

    // --- Relay 4 ---
    else if (text.includes('nyalakan pintu') || text.includes('nyalakan lampu empat') || text.includes('nyalakan relay empat') || text.includes('nyalakan lampu 4') || text.includes('nyalakan relay 4') || text.includes('relay 4 on')) {
      onPublish('kontrol/relay4', 'ON');
      onPublish('kontrol/variasi1', 'STOP');
      onPublish('kontrol/variasi2', 'STOP');
      speakIndonesian('Siap, membuka kunci pintu.');
    } else if (text.includes('matikan pintu') || text.includes('matikan lampu empat') || text.includes('matikan relay empat') || text.includes('matikan lampu 4') || text.includes('matikan relay 4') || text.includes('relay 4 off')) {
      onPublish('kontrol/relay4', 'OFF');
      speakIndonesian('Siap, mengunci kembali pintu.');
    }

    // --- All Control ---
    else if (text.includes('nyalakan semua') || text.includes('semua on')) {
      onPublish('kontrol/relay1', 'ON');
      onPublish('kontrol/relay2', 'ON');
      onPublish('kontrol/relay3', 'ON');
      onPublish('kontrol/relay4', 'ON');
      onPublish('kontrol/variasi1', 'STOP');
      onPublish('kontrol/variasi2', 'STOP');
      speakIndonesian('Siap, menyalakan semua saklar relay.');
    } else if (text.includes('matikan semua') || text.includes('semua off')) {
      onPublish('kontrol/relay1', 'OFF');
      onPublish('kontrol/relay2', 'OFF');
      onPublish('kontrol/relay3', 'OFF');
      onPublish('kontrol/relay4', 'OFF');
      onPublish('kontrol/variasi1', 'STOP');
      onPublish('kontrol/variasi2', 'STOP');
      speakIndonesian('Siap, mematikan seluruh relay.');
    }

    // --- Variations ---
    else if (text.includes('jalankan variasi satu') || text.includes('variasi satu start') || text.includes('jalankan variasi 1')) {
      onPublish('kontrol/variasi1', 'START');
      speakIndonesian('Mulai menjalankan variasi satu. Efek running light maju.');
    } else if (text.includes('jalankan variasi dua') || text.includes('variasi dua start') || text.includes('jalankan variasi 2')) {
      onPublish('kontrol/variasi2', 'START');
      speakIndonesian('Mulai menjalankan variasi dua. Efek running light mundur.');
    } else if (text.includes('hentikan variasi') || text.includes('stop variasi') || text.includes('matikan variasi')) {
      onPublish('kontrol/variasi1', 'STOP');
      onPublish('kontrol/variasi2', 'STOP');
      speakIndonesian('Berhasil menghentikan semua efek variasi.');
    }

    // --- Switch Brokers ---
    else if (text.includes('broker satu') || text.includes('broker 1') || text.includes('cloudamqp')) {
      onSwitchBroker(0);
      speakIndonesian('Baik, mengalihkan sambungan ke broker satu, CloudAMQP.');
    } else if (text.includes('broker dua') || text.includes('broker 2') || text.includes('cedalo')) {
      onSwitchBroker(1);
      speakIndonesian('Baik, mengalihkan sambungan ke broker dua, Cedalo.');
    } else if (text.includes('broker tiga') || text.includes('broker 3') || text.includes('flespi')) {
      onSwitchBroker(2);
      speakIndonesian('Baik, mengalihkan sambungan ke broker tiga, flespi.');
    }

    // --- Report Sensors (DHT11) ---
    else if (text.includes('suhu') || text.includes('kelembaban') || text.includes('sensor') || text.includes('kondisi sekarang') || text.includes('cuaca')) {
      const resp = `Suhu lingkungan saat ini adalah ${sensorData.suhu.toFixed(1)} derajat Celcius, dengan kelembaban ${sensorData.kelembaban.toFixed(0)} persen.`;
      speakIndonesian(resp);
    }

    // --- Unknown ---
    else {
      speakIndonesian('Maaf, perintah tidak dikenali. Silakan coba katakan: nyalakan lampu satu, atau sebutkan suhu.');
    }
  };

  return (
    <div id="voice-control-card" className="bg-[#0b0f19]/80 rounded-2xl border border-slate-800/80 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.4)] relative overflow-hidden transition-all duration-300 hover:border-slate-700/80">
      {/* Background radial highlight */}
      <div className="absolute -top-16 -left-16 w-36 h-36 bg-violet-500/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2.5 bg-violet-500/10 text-violet-400 rounded-xl border border-violet-500/20">
            <Mic className="w-5 h-5 text-violet-400" id="mic-icon" />
          </div>
          <div>
            <h2 className="font-sans font-bold text-white text-base">Kendali Perintah Suara</h2>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">Web Speech Recognition (Indonesian)</p>
          </div>
        </div>
        <span className="text-[10px] bg-violet-500/10 text-violet-400 border border-violet-500/20 font-mono font-bold px-2.5 py-0.5 rounded-full uppercase">
          Speech AI
        </span>
      </div>

      {/* Mic Main Trigger Component */}
      <div className="flex flex-col sm:flex-row items-center justify-between p-5 bg-[#131a2b]/30 border border-slate-800/80 rounded-xl mb-6 gap-4">
        <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
          <button
            onClick={toggleListening}
            className={`w-14 h-14 rounded-full flex items-center justify-center cursor-pointer transition-all ${
              isListening
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 ring-4 ring-rose-500/20 animate-pulse'
                : 'bg-violet-600 text-white hover:bg-violet-500 shadow-md shadow-violet-600/20 hover:scale-105 hover:shadow-violet-500/40'
            }`}
          >
            {isListening ? <Mic className="w-5 h-5 animate-bounce" /> : <Mic className="w-5 h-5" />}
          </button>

          <div>
            <span className="text-[9px] text-slate-500 block uppercase font-mono font-bold leading-none tracking-wider">Status Pendengar</span>
            <span className={`text-sm font-extrabold block mt-1 ${isListening ? 'text-rose-450' : 'text-slate-350'}`}>
              {isListening ? 'Mendengarkan, Silakan Bicara...' : 'Klik Mikrofon untuk Bicara'}
            </span>
            <p className="text-[11px] text-slate-500 mt-1 max-w-sm">
              Ucapkan perintah seperti "Nyalakan lampu satu" atau "Sebutkan suhu sekarang" dalam bahasa Indonesia.
            </p>
          </div>
        </div>

        {/* CSS Audio Waveform bouncing when listening */}
        {isListening && (
          <div className="flex items-center gap-1.5 h-8 px-4 shrink-0 justify-center">
            <span className="w-1 bg-violet-400 rounded-full h-4 animate-[bounce_0.6s_infinite] delay-100" />
            <span className="w-1 bg-violet-400 rounded-full h-8 animate-[bounce_0.6s_infinite] delay-300" />
            <span className="w-1 bg-violet-400 rounded-full h-5 animate-[bounce_0.6s_infinite] delay-150" />
            <span className="w-1 bg-violet-400 rounded-full h-7 animate-[bounce_0.6s_infinite] delay-200" />
            <span className="w-1 bg-violet-400 rounded-full h-3 animate-[bounce_0.6s_infinite] delay-75" />
          </div>
        )}
      </div>

      {/* Transcripts visual stream */}
      {(transcript || replyText || errorText) && (
        <div className="p-4 bg-slate-950/40 border border-slate-800/60 rounded-xl space-y-3 mb-6">
          {errorText && (
            <div className="text-xs text-rose-400 font-medium font-mono">⚠️ {errorText}</div>
          )}
          
          {transcript && (
            <div>
              <span className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider block">Mendengar Suara:</span>
              <p className="text-xs text-slate-300 font-medium italic mt-0.5">
                "{transcript}"
              </p>
            </div>
          )}

          {replyText && (
            <div className="pt-2.5 border-t border-slate-800 flex gap-2 items-start text-violet-300">
              <Volume2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider block">Respon Asisten Suara:</span>
                <p className="text-xs font-semibold mt-0.5 text-violet-200">
                  {replyText}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Guide commands board */}
      <div>
        <h3 className="text-xs font-bold text-white mb-3 flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-slate-500" />
          <span>Panduan Kata Kunci Perintah Suara:</span>
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {commandsList.map((cmd) => (
            <div key={cmd.text} className="p-3 bg-[#0d1222]/50 rounded-lg border border-slate-800 hover:bg-[#131a30]/50 hover:border-slate-800 flex flex-col justify-center transition-all duration-200">
              <span className="text-xs font-mono font-bold text-violet-400">{cmd.text}</span>
              <span className="text-[10px] text-slate-500 mt-0.5 font-medium">{cmd.action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
