<template>
  <section class="card control-panel">
    <h2 class="panel-title">
      <span class="icon">⚙️</span>
      Kontrol Motor Stepper
    </h2>
    <div class="motor-position">
      <div class="position-label">
        <span>Posisi Motor</span>
        <span class="position-value">{{ position }}</span>
        <span class="position-max">/ 2000 steps</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
    </div>
    <div class="control-buttons">
      <button 
        class="btn btn-primary" 
        :disabled="disabled"
        @click="$emit('backward')"
      >
        <span>◀</span>
        Mundur
      </button>
      <button 
        class="btn btn-primary"
        :disabled="disabled"
        @click="$emit('forward')"
      >
        Maju
        <span>▶</span>
      </button>
    </div>
    <div class="position-slider">
      <label for="motorSlider">Set Posisi:</label>
      <input 
        type="range" 
        id="motorSlider" 
        v-model.number="sliderValue"
        min="0" 
        max="2000" 
        step="200"
        :disabled="disabled"
      >
      <button 
        class="btn btn-secondary"
        :disabled="disabled"
        @click="$emit('setPosition', sliderValue)"
      >
        Set
      </button>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

const props = defineProps({
  position: {
    type: Number,
    default: 0
  },
  disabled: {
    type: Boolean,
    default: false
  }
});

defineEmits(['forward', 'backward', 'setPosition']);

const sliderValue = ref(0);

// Sync slider with position
watch(() => props.position, (newPos) => {
  sliderValue.value = newPos;
}, { immediate: true });

const progressPercent = computed(() => {
  return (props.position / 2000) * 100;
});
</script>
