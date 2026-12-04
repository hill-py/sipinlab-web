<script setup>
defineProps({
  title: { type: String, default: 'Data tidak ditemukan' },
  message: { type: String, default: '' },
})
</script>

<template>
  <div class="empty">
    <p class="empty-title">{{ title }}</p>
    <p v-if="message" class="text-muted">{{ message }}</p>
    <slot />
  </div>
</template>

<style scoped>
.empty {
  text-align: center;
  padding: var(--space-6) var(--space-4);
}
.empty-title {
  font-weight: 700;
  margin: 0 0 var(--space-1);
}
.empty p {
  margin: 0 0 var(--space-3);
}
</style>
