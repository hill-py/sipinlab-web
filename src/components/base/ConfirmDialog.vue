<script setup>
import BaseButton from './BaseButton.vue'
import AppIcon from './AppIcon.vue'

defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Konfirmasi Hapus' },
  message: { type: String, default: 'Apakah Anda yakin ingin melanjutkan?' },
  confirmText: { type: String, default: 'Hapus' },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="backdrop" @click.self="emit('cancel')">
      <div class="dialog" role="dialog" aria-modal="true" :aria-label="title">
        <div class="dialog-head">
          <span class="icon-wrap">
            <AppIcon name="alert" :size="20" />
          </span>
          <h3>{{ title }}</h3>
        </div>
        <p class="dialog-body">{{ message }}</p>
        <div class="dialog-actions">
          <BaseButton variant="secondary" :disabled="loading" @click="emit('cancel')">
            Batal
          </BaseButton>
          <BaseButton variant="danger" :loading="loading" @click="emit('confirm')">
            {{ confirmText }}
          </BaseButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  background: rgb(15 23 42 / 50%);
  display: grid;
  place-items: center;
  padding: var(--space-4);
  z-index: 60;
}
.dialog {
  width: 100%;
  max-width: 420px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  box-shadow: 0 20px 32px rgb(15 23 42 / 24%);
}
.dialog-head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-2);
}
.icon-wrap {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--color-danger-soft);
  color: var(--color-danger);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.dialog-head h3 {
  font-size: var(--font-size-md);
  margin: 0;
}
.dialog-body {
  color: var(--color-text-muted);
  margin: 0 0 var(--space-5);
  line-height: 1.5;
}
.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
