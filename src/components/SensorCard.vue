<template>
  <div class="card sensor-card">
    <div class="card-header">
      <span class="sensor-icon">{{ icon }}</span>
      <h3>{{ title }}</h3>
    </div>
    
    <!-- Numeric sensor (temperature/humidity) -->
    <template v-if="type === 'numeric'">
      <div class="sensor-value">
        <span class="value">{{ displayValue }}</span>
        <span class="unit">{{ unit }}</span>
      </div>
      <div class="gauge-container">
        <div class="gauge">
          <div class="gauge-fill" :style="{ '--gauge-value': gaugePercent + '%' }"></div>
        </div>
        <div class="gauge-labels">
          <span>{{ minValue }}{{ unit }}</span>
          <span>{{ maxValue }}{{ unit }}</span>
        </div>
      </div>
    </template>
    
    <!-- Status sensor (light/rain) -->
    <template v-else-if="type === 'status'">
      <div class="sensor-value">
        <span class="status-badge" :class="{ 'active': isActive, 'inactive': !isActive }">
          {{ statusText }}
        </span>
      </div>
      <div class="status-indicator">
        <div class="indicator-light" :class="{ 'on': isActive }"></div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  icon: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    validator: (value) => ['numeric', 'status'].includes(value)
  },
  value: {
    type: [Number, Boolean],
    default: null
  },
  unit: {
    type: String,
    default: ''
  },
  minValue: {
    type: Number,
    default: 0
  },
  maxValue: {
    type: Number,
    default: 100
  },
  statusTexts: {
    type: Object,
    default: () => ({ active: 'Aktif', inactive: 'Tidak Aktif' })
  }
});

const displayValue = computed(() => {
  if (props.value === null || props.value === undefined) return '--';
  return typeof props.value === 'number' ? props.value.toFixed(1) : props.value;
});

const gaugePercent = computed(() => {
  if (props.value === null || props.value === undefined) return 0;
  const percent = ((props.value - props.minValue) / (props.maxValue - props.minValue)) * 100;
  return Math.min(Math.max(percent, 0), 100);
});

const isActive = computed(() => {
  return props.value === true || props.value === 1;
});

const statusText = computed(() => {
  return isActive.value ? props.statusTexts.active : props.statusTexts.inactive;
});
</script>
