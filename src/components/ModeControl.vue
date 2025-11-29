<template>
  <section class="card mode-control">
    <div class="mode-header">
      <h2>Mode Operasi</h2>
      <button 
        class="mode-toggle" 
        :class="{ 'manual': !isAuto }"
        @click="$emit('toggleMode')"
      >
        <span class="mode-label">{{ isAuto ? 'AUTO' : 'MANUAL' }}</span>
      </button>
    </div>
    <p class="mode-description">
      {{ description }}
    </p>
  </section>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  isAuto: {
    type: Boolean,
    required: true
  }
});

defineEmits(['toggleMode']);

const description = computed(() => {
  return props.isAuto
    ? 'Sistem berjalan otomatis berdasarkan sensor cuaca'
    : 'Kontrol manual untuk motor dan servo diaktifkan';
});
</script>
