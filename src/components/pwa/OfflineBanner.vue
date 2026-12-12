<script setup>
import { useOnlineStatus } from '@/composables/useOnlineStatus'
import AppIcon from '@/components/base/AppIcon.vue'

const { online } = useOnlineStatus()
</script>

<template>
  <div v-if="!online" class="offline" role="status">
    <AppIcon name="wifiOff" :size="18" />
    Anda sedang luring. Data yang tampil berasal dari tembolok (cache) terakhir; perubahan data
    belum dapat disimpan.
  </div>
</template>

<style scoped>
.offline {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-warning-soft);
  color: var(--color-warning);
  font-weight: 600;
  text-align: center;
}
</style>
