<template>
  <div class="history-modal" :class="{ 'active': isOpen }" @click="handleBackdropClick">
    <div class="history-modal-content" @click.stop>
      <div class="history-header">
        <h2>
          <span class="icon">📊</span>
          Riwayat Sistem
        </h2>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>

      <!-- Stats Summary -->
      <div class="history-stats">
        <div class="stat-card">
          <div class="stat-number">{{ stats.total }}</div>
          <div class="stat-label">Total Entri</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ stats.sensors }}</div>
          <div class="stat-label">Data Sensor</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ stats.actions }}</div>
          <div class="stat-label">Aksi User</div>
        </div>
      </div>

      <div class="history-filters">
        <div class="filter-group">
          <label for="filterType">Tipe:</label>
          <select id="filterType" v-model="filterType">
            <option value="all">Semua</option>
            <option value="sensor">Sensor</option>
            <option value="action">Aksi</option>
          </select>
        </div>
        <div class="filter-group">
          <label for="filterCategory">Kategori:</label>
          <select id="filterCategory" v-model="filterCategory">
            <option value="all">Semua</option>
            <option value="temperature">Suhu</option>
            <option value="humidity">Kelembaban</option>
            <option value="light">Cahaya</option>
            <option value="rain">Hujan</option>
            <option value="motor">Motor</option>
            <option value="servo">Servo</option>
            <option value="mode">Mode</option>
          </select>
        </div>
        <div class="filter-group">
          <label for="searchHistory">Cari:</label>
          <input type="text" id="searchHistory" v-model="searchText" placeholder="Cari...">
        </div>
      </div>

      <div class="history-actions">
        <button class="btn btn-secondary" @click="handleExport">
          <span>📥</span> Export CSV
        </button>
        <button class="btn btn-danger" @click="handleClear">
          <span>🗑️</span> Hapus History
        </button>
      </div>

      <div class="history-list">
        <template v-if="filteredHistory.length > 0">
          <div 
            v-for="entry in filteredHistory" 
            :key="entry.id"
            class="history-item"
          >
            <div class="history-item-icon">{{ getCategoryIcon(entry.category) }}</div>
            <div class="history-item-content">
              <div class="history-item-header">
                <span class="history-item-type" :class="entry.type">{{ entry.type }}</span>
                <span class="history-item-category">{{ getCategoryLabel(entry.category) }}</span>
                <span class="history-item-time">{{ formatDate(entry.timestamp) }}</span>
              </div>
              <div class="history-item-description">{{ entry.description }}</div>
              <div v-if="entry.value !== null && entry.value !== undefined" class="history-item-value">
                <span class="value-label">Nilai:</span>
                <span class="value-data">{{ formatValue(entry.value, entry.category) }}</span>
              </div>
            </div>
          </div>
        </template>
        <p v-else class="no-history">
          {{ searchText || filterType !== 'all' || filterCategory !== 'all' 
            ? 'Tidak ada riwayat yang sesuai' 
            : 'Belum ada riwayat' }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true
  },
  getFilteredHistory: {
    type: Function,
    required: true
  },
  clearHistory: {
    type: Function,
    required: true
  },
  exportToCSV: {
    type: Function,
    required: true
  }
});

const emit = defineEmits(['close']);

const filterType = ref('all');
const filterCategory = ref('all');
const searchText = ref('');

const filteredHistory = computed(() => {
  return props.getFilteredHistory({
    type: filterType.value,
    category: filterCategory.value,
    search: searchText.value
  });
});

// Stats calculation
const stats = computed(() => {
  const allHistory = props.getFilteredHistory({ type: 'all', category: 'all', search: '' });
  return {
    total: allHistory.length,
    sensors: allHistory.filter(item => item.type === 'sensor').length,
    actions: allHistory.filter(item => item.type === 'action').length
  };
});

// Category icon mapping
const getCategoryIcon = (category) => {
  const icons = {
    temperature: '🌡️',
    humidity: '💧',
    light: '🔆',
    rain: '🌧️',
    motor: '⚙️',
    servo: '🎚️',
    mode: '🔄'
  };
  return icons[category] || '📌';
};

// Category label mapping
const getCategoryLabel = (category) => {
  const labels = {
    temperature: 'Suhu',
    humidity: 'Kelembaban',
    light: 'Cahaya',
    rain: 'Hujan',
    motor: 'Motor',
    servo: 'Servo',
    mode: 'Mode'
  };
  return labels[category] || category;
};

// Format value based on category
const formatValue = (value, category) => {
  if (value === null || value === undefined) return '-';
  
  switch(category) {
    case 'temperature':
      return `${value}°C`;
    case 'humidity':
      return `${value}%`;
    case 'light':
      return value === 1 ? 'Terang' : 'Gelap';
    case 'rain':
      return value === true ? 'Hujan' : 'Tidak Hujan';
    case 'servo':
      return `${value}°`;
    case 'motor':
      return typeof value === 'number' ? `${value} steps` : value;
    case 'mode':
      return value.toUpperCase();
    default:
      return value;
  }
};

const formatDate = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const handleBackdropClick = () => {
  emit('close');
};

const handleExport = () => {
  const csv = props.exportToCSV();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  const date = new Date().toISOString().split('T')[0];
  link.setAttribute('href', url);
  link.setAttribute('download', `jemuran_history_${date}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const handleClear = () => {
  if (confirm('Apakah Anda yakin ingin menghapus semua riwayat?')) {
    props.clearHistory();
  }
};
</script>
