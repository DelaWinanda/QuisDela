/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import mqtt from "mqtt";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Broker definitions from ESP32 code
const brokerList = [
  {
    server: "kingfisher.lmq.cloudamqp.com",
    port: 8883,
    user: "azfrfvzw:azfrfvzw",
    pass: "HMxpFwhwM9i7bDo2bp8XoBipnq2ZcmxQ",
    clientId: "ESP_CloudAMQP",
    nama: "CloudAMQP",
    useTLS: true,
  },
  {
    server: "pf-ja6x4lxt1nt3206ohn7w.cedalo.cloud",
    port: 8883,
    user: "Esp1",
    pass: "a",
    clientId: "EspClient",
    nama: "Cedalo",
    useTLS: true,
  },
  {
    server: "mqtt.flespi.io",
    port: 8883,
    user: "UJyFksta5S1kfEMf95YVPQIn0X2o9u4OFvWvVeAMuGEORyCzS5elmDywO9xhS5ay",
    pass: "",
    clientId: "ESP32Flespi001",
    nama: "Flespi",
    useTLS: true,
  },
];

// System State
let activeBrokerIndex = 0;
let brokerConnected = false;
let simulatorActive = true; // Enabled by default to ensure wonderful interactive testing
let relayState = {
  relay1: false,
  relay2: false,
  relay3: false,
  relay4: false,
};
let sensorData = {
  suhu: 28.5,
  kelembaban: 62.0,
  lastUpdated: new Date().toLocaleTimeString(),
};
let variasi1Active = false;
let variasi2Active = false;
let variasiInterval: NodeJS.Timeout | null = null;
let currentVariasiStep = 0;

interface LogEntry {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warn' | 'error' | 'mqtt_in' | 'mqtt_out';
  broker: string;
  message: string;
}

// Memory logs
let logs: LogEntry[] = [];

function addLog(type: LogEntry['type'], brokerName: string, message: string) {
  const log: LogEntry = {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toLocaleTimeString(),
    type,
    broker: brokerName,
    message,
  };
  logs.unshift(log);
  if (logs.length > 200) {
    logs.pop();
  }
  broadcastToSSE({ type: "log", data: log });
}

// SSE Connection Clients
let sseClients: any[] = [];

function broadcastToSSE(data: any) {
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach((client) => client.write(payload));
}

// Inisialisasi simulator awal
addLog("info", "SISTEM", "Sistem Web & Simulator ESP32 dimulai.");

// MQTT Client Manager
let mqttClient: mqtt.MqttClient | null = null;

function connectToMQTTBroker(index: number) {
  // Clear old connection
  if (mqttClient) {
    addLog("info", "SYSTEM", `Memutus koneksi dari broker lama [${brokerList[activeBrokerIndex].nama}]...`);
    mqttClient.end();
    mqttClient = null;
    brokerConnected = false;
    broadcastStatus();
  }

  activeBrokerIndex = index;
  const config = brokerList[index];

  const protocol = config.useTLS ? "mqtts" : "mqtt";
  const brokerUrl = `${protocol}://${config.server}:${config.port}`;

  addLog("info", "MQTT", `Mencoba menghubungkan [${config.nama}] di ${brokerUrl}...`);

  // Parse username/password split check
  let username = config.user;
  let password = config.pass;

  try {
    mqttClient = mqtt.connect(brokerUrl, {
      username: username,
      password: password,
      clientId: `WebDashboard_${Math.random().toString(16).substr(2, 6)}`,
      rejectUnauthorized: false, // insecure mode mirror ESP32 secureClient.setInsecure()
      connectTimeout: 10000,
      reconnectPeriod: 5000,
      protocolVersion: 4, // Force MQTT 3.1.1 for guaranteed compatibility with ESP32 PubSubClient library
    });

    mqttClient.on("connect", () => {
      brokerConnected = true;
      addLog("success", config.nama, `TERHUBUNG ke broker ${config.nama}!`);
      
      // Subscribe to topics
      if (mqttClient) {
        mqttClient.subscribe([
          "kontrol/relay1",
          "kontrol/relay2",
          "kontrol/relay3",
          "kontrol/relay4",
          "kontrol/variasi1",
          "kontrol/variasi2",
          "kontrol/broker",
          "status/broker",
          "sensor/suhu",
          "sensor/kelembaban"
        ], (err) => {
          if (!err) {
            addLog("info", config.nama, "Topik kontrol & sensor terdaftar (subscribed)!");
          } else {
            addLog("error", config.nama, `Gagal subscribe topik: ${err.message}`);
          }
        });
      }

      broadcastStatus();
    });

    mqttClient.on("message", (topic, payload) => {
      const message = payload.toString().trim();
      addLog("mqtt_in", config.nama, `Pesan Masuk [${topic}]: ${message}`);

      handleIncomingMQTTMessage(topic, message);
    });

    mqttClient.on("error", (error) => {
      brokerConnected = false;
      addLog("error", config.nama, `Koneksi error: ${error.message}`);
      broadcastStatus();
    });

    mqttClient.on("close", () => {
      if (brokerConnected) {
        brokerConnected = false;
        addLog("warn", config.nama, `Koneksi terputus dari broker.`);
        broadcastStatus();
      }
    });

  } catch (err: any) {
    brokerConnected = false;
    addLog("error", "SYSTEM", `Gagal inisialisasi MQTT: ${err.message}`);
    broadcastStatus();
  }
}

function publishMQTT(topic: string, message: string) {
  const currentBroker = brokerList[activeBrokerIndex];
  if (mqttClient && brokerConnected) {
    mqttClient.publish(topic, message, { qos: 0, retain: false });
    addLog("mqtt_out", currentBroker.nama, `Pesan Keluar [${topic}]: ${message}`);
  } else {
    // If not connected, just log it. (Useful in simulator mode)
    addLog("mqtt_out", `${currentBroker.nama} (Offline)`, `Pesan lokal: [${topic}] -> ${message}`);
  }
}

// Handle incoming messages
function handleIncomingMQTTMessage(topic: string, message: string) {
  // Relay manual
  if (topic === "kontrol/relay1") {
    relayState.relay1 = message === "ON";
    addLog("info", "RELAY", `Relay 1 diubah menjadi ${message}`);
    broadcastStatus();
  } else if (topic === "kontrol/relay2") {
    relayState.relay2 = message === "ON";
    addLog("info", "RELAY", `Relay 2 diubah menjadi ${message}`);
    broadcastStatus();
  } else if (topic === "kontrol/relay3") {
    relayState.relay3 = message === "ON";
    addLog("info", "RELAY", `Relay 3 diubah menjadi ${message}`);
    broadcastStatus();
  } else if (topic === "kontrol/relay4") {
    relayState.relay4 = message === "ON";
    addLog("info", "RELAY", `Relay 4 diubah menjadi ${message}`);
    broadcastStatus();
  }

  // Broker switch
  else if (topic === "kontrol/broker") {
    const target = parseInt(message, 10) - 1;
    if (target >= 0 && target < brokerList.length && target !== activeBrokerIndex) {
      addLog("info", "SYSTEM", `Instruksi pindah broker ke: ${brokerList[target].nama}`);
      setTimeout(() => {
        connectToMQTTBroker(target);
      }, 500);
    }
  }

  // variasi
  else if (topic === "kontrol/variasi1") {
    if (message === "START") {
      startVariasi(1);
    } else if (message === "STOP") {
      stopVariasi();
    }
  } else if (topic === "kontrol/variasi2") {
    if (message === "START") {
      startVariasi(2);
    } else if (message === "STOP") {
      stopVariasi();
    }
  }

  // Sensors (if published by actual physical ESP32 device)
  else if (topic === "sensor/suhu") {
    const tempVal = parseFloat(message);
    if (!isNaN(tempVal)) {
      sensorData.suhu = tempVal;
      sensorData.lastUpdated = new Date().toLocaleTimeString();
      broadcastStatus();
    }
  } else if (topic === "sensor/kelembaban") {
    const humVal = parseFloat(message);
    if (!isNaN(humVal)) {
      sensorData.kelembaban = humVal;
      sensorData.lastUpdated = new Date().toLocaleTimeString();
      broadcastStatus();
    }
  }
}

// Running Light Variations (50ms interval simulation)
function startVariasi(num: number) {
  stopVariasi();
  addLog("info", "VARIASI", `Memulai Variasi ${num}`);
  currentVariasiStep = 0;

  if (num === 1) {
    variasi1Active = true;
    variasi2Active = false;
  } else {
    variasi1Active = false;
    variasi2Active = true;
  }

  // 150ms instead of 50ms to prevent network/state overhead flooding but feel extremely fast & smooth!
  const delay = 150; 
  
  variasiInterval = setInterval(() => {
    // Reset all
    relayState.relay1 = false;
    relayState.relay2 = false;
    relayState.relay3 = false;
    relayState.relay4 = false;

    if (num === 1) {
      // Maju: 1 -> 2 -> 3 -> 4
      if (currentVariasiStep === 0) relayState.relay1 = true;
      if (currentVariasiStep === 1) relayState.relay2 = true;
      if (currentVariasiStep === 2) relayState.relay3 = true;
      if (currentVariasiStep === 3) relayState.relay4 = true;
    } else {
      // Mundur: 4 -> 3 -> 2 -> 1
      if (currentVariasiStep === 0) relayState.relay4 = true;
      if (currentVariasiStep === 1) relayState.relay3 = true;
      if (currentVariasiStep === 2) relayState.relay2 = true;
      if (currentVariasiStep === 3) relayState.relay1 = true;
    }

    broadcastStatus();

    currentVariasiStep = (currentVariasiStep + 1) % 4;
  }, delay);

  broadcastStatus();
}

function stopVariasi() {
  if (variasiInterval) {
    clearInterval(variasiInterval);
    variasiInterval = null;
  }
  variasi1Active = false;
  variasi2Active = false;
  
  // Turn all off
  relayState.relay1 = false;
  relayState.relay2 = false;
  relayState.relay3 = false;
  relayState.relay4 = false;

  addLog("info", "VARIASI", "Variasi running light dihentikan.");
  broadcastStatus();
}

function broadcastStatus() {
  const status = {
    activeBroker: activeBrokerIndex,
    brokerConnected,
    simulatorActive,
    relayState,
    sensorData,
    variasi1: variasi1Active,
    variasi2: variasi2Active,
  };
  broadcastToSSE({ type: "status", data: status });
}

// Backend Simulator Interval (Every 5 seconds, reports DHT temp if simulator is active)
setInterval(() => {
  if (simulatorActive) {
    // Inject small random noise to temperature and humidity to make gauges alive!
    const tempNoise = (Math.random() - 0.5) * 0.4;
    const humNoise = (Math.random() - 0.5) * 0.8;
    
    sensorData.suhu = Math.round((sensorData.suhu + tempNoise) * 10) / 10;
    // Bind humidity between 30% and 95%
    sensorData.kelembaban = Math.max(30, Math.min(95, Math.round((sensorData.kelembaban + humNoise) * 10) / 10));
    sensorData.lastUpdated = new Date().toLocaleTimeString();

    // Publish these values to the active broker so the real clients hear them
    const tempStr = sensorData.suhu.toFixed(1);
    const humStr = sensorData.kelembaban.toFixed(1);

    publishMQTT("sensor/suhu", tempStr);
    publishMQTT("sensor/kelembaban", humStr);

    addLog("info", "SIMULATOR", `Virtual ESP32 membaca Sensor: ${tempStr}°C | Kelembaban: ${humStr}%`);
    broadcastStatus();
  }
}, 5000);

// Connect initial broker at index 0
connectToMQTTBroker(0);

// API Endpoints
app.get("/api/status", (req, res) => {
  res.json({
    activeBroker: activeBrokerIndex,
    brokerConnected,
    simulatorActive,
    relayState,
    sensorData,
    variasi1: variasi1Active,
    variasi2: variasi2Active,
    brokers: brokerList.map((b) => ({ nama: b.nama, server: b.server, port: b.port })),
    logs,
  });
});

app.post("/api/publish", (req, res) => {
  const { topic, message } = req.body;
  if (!topic || message === undefined) {
    return res.status(400).json({ error: "Topic and message are required" });
  }
  publishMQTT(topic, message);
  
  // Locally handle if we want the web dashboard to immediately feel fast or if offline
  handleIncomingMQTTMessage(topic, message);
  
  res.json({ success: true });
});

app.post("/api/switch-broker", (req, res) => {
  const { brokerIndex } = req.body;
  const idx = parseInt(brokerIndex, 10);
  if (isNaN(idx) || idx < 0 || idx >= brokerList.length) {
    return res.status(400).json({ error: "Invalid broker index" });
  }

  // 1. Publish command to current broker. Physical ESP32 is listening and will switch its broker.
  publishMQTT("kontrol/broker", (idx + 1).toString());

  // 2. Set 1500ms delay to allow packet transmission and routing of the command to physical ESP32 before server closes connection.
  addLog("info", "SYSTEM", `Dilepas pesan ganti broker ke: ${brokerList[idx].nama}. Menunggu pengiriman ke fisik ESP32...`);
  
  setTimeout(() => {
    connectToMQTTBroker(idx);
  }, 1500);

  // Return the new index immediately so UI updates immediately
  res.json({ success: true, activeBroker: idx });
});

app.post("/api/toggle-simulator", (req, res) => {
  const { active } = req.body;
  simulatorActive = !!active;
  addLog("info", "SYSTEM", `Simulator Virtual ESP32 diubah ke: ${simulatorActive ? 'AKTIF' : 'NON-AKTIF'}`);
  broadcastStatus();
  res.json({ success: true, simulatorActive });
});

app.post("/api/set-simulated-sensors", (req, res) => {
  const { suhu, kelembaban } = req.body;
  if (suhu !== undefined) sensorData.suhu = parseFloat(suhu);
  if (kelembaban !== undefined) sensorData.kelembaban = parseFloat(kelembaban);
  sensorData.lastUpdated = new Date().toLocaleTimeString();

  // publish instantly
  publishMQTT("sensor/suhu", sensorData.suhu.toFixed(1));
  publishMQTT("sensor/kelembaban", sensorData.kelembaban.toFixed(1));

  broadcastStatus();
  res.json({ success: true, sensorData });
});

app.post("/api/clear-logs", (req, res) => {
  logs = [];
  addLog("info", "SYSTEM", "Log riwayat dikosongkan.");
  broadcastStatus();
  res.json({ success: true });
});

// SSE Event Stream Endpoint
app.get("/api/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // Send initial data state
  res.write(`data: ${JSON.stringify({ type: "init", data: {
    activeBroker: activeBrokerIndex,
    brokerConnected,
    simulatorActive,
    relayState,
    sensorData,
    variasi1: variasi1Active,
    variasi2: variasi2Active,
    logs,
  } })}\n\n`);

  sseClients.push(res);

  req.on("close", () => {
    sseClients = sseClients.filter((client) => client !== res);
  });
});

// Start Express server and tie with Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
