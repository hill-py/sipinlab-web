import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useToastStore = defineStore('toast', () => {
  const items = ref([])
  let nomor = 0

  function tampil(message, type = 'info', durasi = 3000) {
    const id = ++nomor
    items.value.push({ id, message, type })
    setTimeout(() => {
      items.value = items.value.filter((t) => t.id !== id)
    }, durasi)
  }

  const success = (message) => tampil(message, 'success')
  const error = (message) => tampil(message, 'danger', 4500)

  return { items, tampil, success, error }
})
