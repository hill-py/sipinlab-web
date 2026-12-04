<script setup>
import { useToastStore } from '@/stores/toast'
import AppIcon from './AppIcon.vue'

const toast = useToastStore()
</script>

<template>
  <div class="toasts" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="t in toast.items" :key="t.id" class="toast" :class="`toast-${t.type}`">
        <AppIcon :name="t.type === 'success' ? 'check' : 'alert'" :size="18" />
        <span>{{ t.message }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: var(--space-5);
  top: calc(var(--topbar-height) + var(--space-3));
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  z-index: 50;
}
.toast {
  display: flex;
  gap: var(--space-2);
  align-items: center;
  min-width: 260px;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-text);
  color: #fff;
  box-shadow: 0 8px 24px rgb(15 23 42 / 20%);
}
.toast-success {
  background: var(--color-success);
}
.toast-danger {
  background: var(--color-danger);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s;
}
</style>
