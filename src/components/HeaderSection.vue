<template>
  <header class="header">
    <div class="header-content">
      <h1 class="title">
        <span class="icon">☀️</span>
        Jemuran Otomatis
      </h1>
      <div class="connection-status">
        <span 
          class="status-dot" 
          :class="{ 
            'connected': status === 'connected',
            'disconnected': status === 'disconnected' || status === 'error'
          }"
        ></span>
        <span class="status-text">{{ statusText }}</span>
      </div>
      <button class="history-btn" @click="$emit('openHistory')">
        <span>History</span>
      </button>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  status: {
    type: String,
    required: true
  }
});

defineEmits(['openHistory']);

const statusText = computed(() => {
  switch (props.status) {
    case 'connected':
      return 'Terhubung';
    case 'disconnected':
      return 'Terputus';
    case 'connecting':
      return 'Menghubungkan...';
    case 'error':
      return 'Error';
    default:
      return 'Menghubungkan...';
  }
});
</script>
