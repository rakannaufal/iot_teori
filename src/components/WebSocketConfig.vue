<template>
  <section class="card websocket-config">
    <h2 class="config-title">
      <span class="icon">🔌</span>
      Konfigurasi Koneksi
    </h2>
    
    <!-- Connection Status Indicator -->
    <div class="connection-indicator" :class="{ 
      'connected': connectionStatus === 'connected',
      'disconnected': connectionStatus === 'disconnected' || connectionStatus === 'error',
      'connecting': connectionStatus === 'connecting'
    }">
      <div class="indicator-dot"></div>
      <div class="indicator-text">
        <span class="status-label">{{ statusText }}</span>
        <span class="status-ip" v-if="connectionStatus === 'connected'">{{ connectedIp }}</span>
      </div>
    </div>

    <div class="config-inputs">
      <div class="input-group">
        <label for="espIpAddress">
          IP Address ESP32:
          <span class="hint">Dari Serial Monitor Wokwi</span>
        </label>
        <input 
          type="text" 
          id="espIpAddress" 
          v-model="localIp"
          placeholder="172.17.0.2 atau localhost"
          @keyup.enter="handleConnect"
        >
      </div>
      <div class="input-group">
        <label for="espPort">Port:</label>
        <input 
          type="text" 
          id="espPort" 
          v-model="localPort"
          placeholder="81"
          @keyup.enter="handleConnect"
        >
      </div>
      <button class="btn btn-primary" @click="handleConnect">
        <span>🔄</span>
        Hubungkan
      </button>
    </div>


  </section>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';

const STORAGE_KEY_IP = 'jemuran_last_ip';
const STORAGE_KEY_PORT = 'jemuran_last_port';

const props = defineProps({
  ip: {
    type: String,
    default: '10.10.0.2'
  },
  port: {
    type: String,
    default: '81'
  },
  connectionStatus: {
    type: String,
    default: 'disconnected'
  },
  connectedIp: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['connect']);

const localIp = ref('10.10.0.2');
const localPort = ref('81');
const lastConnected = ref('');

// Status text based on connection status
const statusText = computed(() => {
  switch (props.connectionStatus) {
    case 'connected':
      return '✓ Terhubung';
    case 'connecting':
      return '⟳ Menghubungkan...';
    case 'disconnected':
      return '✗ Terputus';
    case 'error':
      return '⚠ Error Koneksi';
    default:
      return 'Belum Terhubung';
  }
});

// Load saved connection settings
const loadSavedSettings = () => {
  try {
    const savedIp = localStorage.getItem(STORAGE_KEY_IP);
    const savedPort = localStorage.getItem(STORAGE_KEY_PORT);
    
    if (savedIp) {
      localIp.value = savedIp;
      lastConnected.value = `${savedIp}:${savedPort || '81'}`;
    }
    if (savedPort) {
      localPort.value = savedPort;
    }
  } catch (error) {
    console.error('Error loading saved settings:', error);
  }
};

// Save connection settings
const saveSettings = (ip, port) => {
  try {
    localStorage.setItem(STORAGE_KEY_IP, ip);
    localStorage.setItem(STORAGE_KEY_PORT, port);
    lastConnected.value = `${ip}:${port}`;
  } catch (error) {
    console.error('Error saving settings:', error);
  }
};

const handleConnect = () => {
  const ip = localIp.value.trim() || 'localhost';
  const port = localPort.value.trim() || '81';
  
  saveSettings(ip, port);
  emit('connect', ip, port);
};

onMounted(() => {
  loadSavedSettings();
});
</script>

<style scoped>
.connection-indicator {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  transition: all 0.3s ease;
}

.connection-indicator.connected {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.connection-indicator.disconnected {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
}

.connection-indicator.connecting {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
}

.indicator-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: white;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
}

.connecting .indicator-dot {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.5;
    transform: scale(1.2);
  }
}

.indicator-text {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.status-label {
  font-weight: 600;
  font-size: 1rem;
}

.status-ip {
  font-size: 0.85rem;
  opacity: 0.9;
  font-family: 'Courier New', monospace;
}

.wokwi-instructions {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.instruction-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  font-size: 1rem;
}

.instruction-list {
  margin: 0;
  padding-left: 1.5rem;
  font-size: 0.9rem;
  line-height: 1.6;
}

.instruction-list li {
  margin-bottom: 0.4rem;
}

.instruction-list code {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 0.85em;
}

.input-group label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.hint {
  font-size: 0.75rem;
  color: #888;
  font-weight: normal;
}

.last-connected {
  margin-top: 1rem;
  padding: 0.75rem;
  background: #f0f0f0;
  border-radius: 6px;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.last-connected code {
  background: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  color: #667eea;
  font-weight: 600;
}
</style>
