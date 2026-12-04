<script setup>
const props = defineProps({ meta: { type: Object, required: true } })
const emit = defineEmits(['change'])

function pindah(halaman) {
  if (halaman >= 1 && halaman <= props.meta.last_page) emit('change', halaman)
}
</script>

<template>
  <div v-if="meta.total > 0" class="pagination">
    <span class="text-muted">
      Menampilkan {{ meta.from }}-{{ meta.to }} dari {{ meta.total }} data
    </span>
    <div class="pages">
      <button :disabled="meta.current_page === 1" @click="pindah(meta.current_page - 1)">
        Sebelumnya
      </button>
      <span class="current">{{ meta.current_page }} / {{ meta.last_page }}</span>
      <button
        :disabled="meta.current_page === meta.last_page"
        @click="pindah(meta.current_page + 1)"
      >
        Berikutnya
      </button>
    </div>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-4);
  flex-wrap: wrap;
}
.pages {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.pages button {
  height: 32px;
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  cursor: pointer;
}
.pages button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.current {
  font-weight: 600;
  min-width: 56px;
  text-align: center;
}
</style>
