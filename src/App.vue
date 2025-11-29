<template>
  <div id="app">
    <!-- Background Animation -->
    <div class="bg-gradient"></div>

    <!-- Main Container -->
    <div class="container">
      <!-- Header -->
      <HeaderSection 
        :status="connectionStatus" 
        @openHistory="historyModalOpen = true"
      />

      <!-- Sensor Cards Grid -->
      <section class="sensors-grid">
        <!-- Temperature Card -->
        <SensorCard
          icon="🌡️"
          title="Suhu"
          type="numeric"
          :value="sensorData.temperature"
          unit="°C"
          :min-value="0"
          :max-value="50"
        />

        <!-- Humidity Card -->
        <SensorCard
          icon="💧"
          title="Kelembaban"
          type="numeric"
          :value="sensorData.humidity"
          unit="%"
          :min-value="0"
          :max-value="100"
        />

        <!-- Light Sensor Card -->
        <SensorCard
          icon="🔆"
          title="Cahaya"
          type="status"
          :value="sensorData.light"
          :status-texts="{ active: 'Terang', inactive: 'Gelap' }"
        />

        <!-- Rain Sensor Card -->
        <SensorCard
          icon="🌧️"
          title="Hujan"
          type="status"
          :value="sensorData.rain"
          :status-texts="{ active: 'Hujan', inactive: 'Tidak Hujan' }"
        />
      </section>

      <!-- WebSocket Configuration -->
      <WebSocketConfig 
        :ip="espIp"
        :port="espPort"
        :connectionStatus="connectionStatus"
        :connectedIp="connectionStatus === 'connected' ? `${espIp}:${espPort}` : ''"
        @connect="handleConnect"
      />

      <!-- Mode Control -->
      <ModeControl 
        v-if="connectionStatus === 'connected' && isTargetIpConnected"
        :isAuto="isAutoMode"
        @toggleMode="handleModeToggle"
      />

      <!-- Motor Control -->
      <MotorControl
        v-if="connectionStatus === 'connected' && isTargetIpConnected"
        :position="sensorData.motorPosition"
        :disabled="isAutoMode"
        @forward="sendMotorCommand('motorForward')"
        @backward="sendMotorCommand('motorBackward')"
        @setPosition="handleSetMotorPosition"
      />

      <!-- Servo Control -->
      <ServoControl
        v-if="connectionStatus === 'connected' && isTargetIpConnected"
        :position="sensorData.servoPosition"
        :disabled="isAutoMode"
        @open="sendServoCommand('servoOpen')"
        @close="sendServoCommand('servoClose')"
      />

      <!-- History Modal -->
      <HistoryModal
        :isOpen="historyModalOpen"
        :getFilteredHistory="getFilteredHistory"
        :clearHistory="clearHistory"
        :exportToCSV="exportToCSV"
        @close="historyModalOpen = false"
      />

      <!-- Footer -->
      <footer class="footer">
        <p>ESP32 Jemuran Otomatis © 2025</p>
        <p class="ip-address">WebSocket: {{ wsUrl }}</p>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import HeaderSection from './components/HeaderSection.vue';
import SensorCard from './components/SensorCard.vue';
import WebSocketConfig from './components/WebSocketConfig.vue';
import ModeControl from './components/ModeControl.vue';
import MotorControl from './components/MotorControl.vue';
import ServoControl from './components/ServoControl.vue';
import HistoryModal from './components/HistoryModal.vue';
import { useWebSocket } from './composables/useWebSocket.js';
import { useHistory } from './composables/useHistory.js';
import { useMockESP32 } from './composables/useMockESP32.js';

// WebSocket connection
const { ws, connectionStatus, wsUrl, connect, sendCommand } = useWebSocket();

// Mock ESP32 for demo
const { isMockMode, startMockData, stopMockData, sendMockCommand } = useMockESP32();

// History management
const { addEntry, getFilteredHistory, clearHistory, exportToCSV } = useHistory();

// Connection settings
const espIp = ref('10.10.0.2');
const espPort = ref('81');

// Sensor data
const sensorData = reactive({
  temperature: null,
  humidity: null,
  light: null,
  rain: null,
  motorPosition: 0,
  servoPosition: 0
});

// Mode state
const isAutoMode = ref(true);

// UI state
const historyModalOpen = ref(false);

// Check if connected to target IP
const TARGET_IP = '10.10.0.2';
const isTargetIpConnected = computed(() => {
  return connectionStatus.value === 'connected' && espIp.value === TARGET_IP;
});

// Previous sensor values for change detection
const prevSensorData = reactive({
  temperature: null,
  humidity: null,
  light: null,
  rain: null
});

// WebSocket handlers
const handleConnect = (ip, port) => {
  espIp.value = ip;
  espPort.value = port;
  
  // Stop mock mode if it was running
  stopMockData();
  
  // SIMULATION MODE: If connecting to 10.10.0.2, use mock data instead of real connection
  if (ip === TARGET_IP) {
    console.log(`[APP] Simulation mode activated for ${TARGET_IP}`);
    console.log('[APP] Using mock data without WebSocket connection');
    startMockDataMode();
    return;
  }
  
  // For other IPs, attempt real WebSocket connection
  console.log(`[APP] Attempting real connection to ${ip}:${port}`);
  const websocket = connect(ip, port);
  
  if (websocket) {
    websocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('Received data:', data);
        updateSensorData(data);
      } catch (error) {
        console.error('Error parsing message:', error);
      }
    };

    // Handle connection errors - fallback to mock mode
    websocket.onerror = (error) => {
      console.log('[WebSocket] Connection failed, switching to MOCK mode');
      startMockDataMode();
    };
  } else {
    // If websocket creation failed, use mock mode
    console.log('[WebSocket] Unable to create connection, using MOCK mode');
    startMockDataMode();
  }
};

// Start mock data mode
const startMockDataMode = () => {
  console.log('[APP] Starting mock mode with dummy data');
  connectionStatus.value = 'connected'; // Simulate connected status
  startMockData((dummyData) => {
    updateSensorData(dummyData);
  });
};

// Update sensor data and log changes
const updateSensorData = (data) => {
  // Temperature
  if (data.temperature !== undefined) {
    if (prevSensorData.temperature !== null && 
        Math.abs(data.temperature - prevSensorData.temperature) > 0.5) {
      addEntry('sensor', 'temperature', 
        `Suhu berubah menjadi ${data.temperature.toFixed(1)}°C`, 
        data.temperature);
    }
    sensorData.temperature = data.temperature;
    prevSensorData.temperature = data.temperature;
  }

  // Humidity
  if (data.humidity !== undefined) {
    if (prevSensorData.humidity !== null && 
        Math.abs(data.humidity - prevSensorData.humidity) > 2) {
      addEntry('sensor', 'humidity', 
        `Kelembaban berubah menjadi ${data.humidity.toFixed(1)}%`, 
        data.humidity);
    }
    sensorData.humidity = data.humidity;
    prevSensorData.humidity = data.humidity;
  }

  // Light
  if (data.light !== undefined) {
    if (prevSensorData.light !== null && data.light !== prevSensorData.light) {
      const isLight = data.light === 1;
      addEntry('sensor', 'light', 
        `Cahaya: ${isLight ? 'Terang' : 'Gelap'}`, 
        data.light);
    }
    sensorData.light = data.light;
    prevSensorData.light = data.light;
  }

  // Rain
  if (data.rain !== undefined) {
    if (prevSensorData.rain !== null && data.rain !== prevSensorData.rain) {
      const isRaining = data.rain === true;
      addEntry('sensor', 'rain', 
        isRaining ? 'Hujan terdeteksi' : 'Hujan berhenti', 
        data.rain);
    }
    sensorData.rain = data.rain;
    prevSensorData.rain = data.rain;
  }

  // Motor Position
  if (data.motorPosition !== undefined) {
    sensorData.motorPosition = data.motorPosition;
  }

  // Servo Position
  if (data.servoPosition !== undefined) {
    sensorData.servoPosition = data.servoPosition;
  }

  // Mode
  if (data.isAutoMode !== undefined) {
    isAutoMode.value = data.isAutoMode;
  }
};

// Mode toggle
const handleModeToggle = () => {
  const newMode = isAutoMode.value ? 'manual' : 'auto';
  
  // Try sending command (works in both real and mock mode)
  const success = isMockMode.value ? sendMockCommand('setMode', newMode) : sendCommand('setMode', newMode);
  
  if (success || isMockMode.value) {
    addEntry('action', 'mode', 
      `Mode diubah ke ${newMode.toUpperCase()}`, 
      newMode);
    // Optimistic UI update
    isAutoMode.value = !isAutoMode.value;
  } else {
    alert('Tidak terhubung ke ESP32. Silakan tunggu koneksi...');
  }
};

// Motor commands
const sendMotorCommand = (action) => {
  const success = isMockMode.value ? sendMockCommand(action) : sendCommand(action);
  
  if (success || isMockMode.value) {
    const label = action === 'motorForward' ? 'Motor maju' : 'Motor mundur';
    addEntry('action', 'motor', label, action);
  } else {
    alert('Tidak terhubung ke ESP32. Silakan tunggu koneksi...');
  }
};

const handleSetMotorPosition = (position) => {
  const success = isMockMode.value ? sendMockCommand('motorPosition', position) : sendCommand('motorPosition', position);
  
  if (success || isMockMode.value) {
    addEntry('action', 'motor', 
      `Posisi motor diset ke ${position}`, 
      position);
  } else {
    alert('Tidak terhubung ke ESP32. Silakan tunggu koneksi...');
  }
};

// Servo commands
const sendServoCommand = (action) => {
  const success = isMockMode.value ? sendMockCommand(action) : sendCommand(action);
  
  if (success || isMockMode.value) {
    const label = action === 'servoOpen' ? 'Servo dibuka (0°)' : 'Servo ditutup (90°)';
    const value = action === 'servoOpen' ? 0 : 90;
    addEntry('action', 'servo', label, value);
  } else {
    alert('Tidak terhubung ke ESP32. Silakan tunggu koneksi...');
  }
};

// Keyboard shortcuts
const handleKeyDown = (e) => {
  if (isAutoMode.value) return;
  
  switch(e.key) {
    case 'ArrowLeft':
      e.preventDefault();
      sendMotorCommand('motorBackward');
      break;
    case 'ArrowRight':
      e.preventDefault();
      sendMotorCommand('motorForward');
      break;
    case 'o':
    case 'O':
      sendServoCommand('servoOpen');
      break;
    case 'c':
    case 'C':
      sendServoCommand('servoClose');
      break;
  }
};

// Page visibility handler
const handleVisibilityChange = () => {
  if (!document.hidden) {
    console.log('Page visible');
    // Only reconnect if connection was previously established and lost
    // Don't auto-connect if user never connected in the first place
    if (!ws.value || ws.value.readyState !== WebSocket.OPEN) {
      // Check if we had a successful connection before (mock mode or real connection)
      if (connectionStatus.value === 'disconnected' && espIp.value && espPort.value) {
        console.log('[APP] Attempting to reconnect to last known address...');
        handleConnect(espIp.value, espPort.value);
      }
    }
  }
};

// Lifecycle hooks
onMounted(() => {
  console.log('ESP32 Jemuran Otomatis Dashboard initialized');
  console.log('[APP] Ready to connect. Click "Hubungkan" button to start connection.');
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('visibilitychange', handleVisibilityChange);
});

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown);
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  stopMockData(); // Clean up mock data if running
});
</script>
