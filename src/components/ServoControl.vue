<template>
  <section class="card control-panel">
    <h2 class="panel-title">
      <span class="icon">🎚️</span>
      Kontrol Servo
    </h2>
    <div class="servo-status">
      <div class="servo-indicator">
        <div class="servo-visual">
          <div 
            class="servo-arm" 
            :style="{ transform: `rotate(${position}deg)` }"
          ></div>
        </div>
        <span class="servo-label">{{ position }}°</span>
      </div>
    </div>
    <div class="control-buttons">
      <button 
        class="btn btn-success"
        :disabled="disabled"
        @click="$emit('open')"
      >
        <span>📂</span>
        Buka (0°)
      </button>
      <button 
        class="btn btn-danger"
        :disabled="disabled"
        @click="$emit('close')"
      >
        <span>📁</span>
        Tutup (90°)
      </button>
    </div>
  </section>
</template>

<script setup>
defineProps({
  position: {
    type: Number,
    default: 0
  },
  disabled: {
    type: Boolean,
    default: false
  }
});

defineEmits(['open', 'close']);
</script>
