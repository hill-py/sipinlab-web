import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import * as authService from '@/services/authService'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('sipinlab_token') || '')
  const user = ref(JSON.parse(localStorage.getItem('sipinlab_user') || 'null'))

  const isLoggedIn = computed(() => Boolean(token.value))
  const isAdmin = computed(() => user.value?.role === 'admin')
  const inisial = computed(() => {
    const nama = user.value?.name?.trim() || ''
    if (!nama) return ''
    const kata = nama.split(/\s+/)
    return kata.length > 1
      ? (kata[0][0] + kata[1][0]).toUpperCase()
      : nama.slice(0, 2).toUpperCase()
  })

  async function login(email, password) {
    const hasil = await authService.login(email, password)
    token.value = hasil.token
    user.value = hasil.user
    localStorage.setItem('sipinlab_token', hasil.token)
    localStorage.setItem('sipinlab_user', JSON.stringify(hasil.user))
  }

  async function logout() {
    try {
      await authService.logout()
    } finally {
      token.value = ''
      user.value = null
      localStorage.removeItem('sipinlab_token')
      localStorage.removeItem('sipinlab_user')
      if ('caches' in window) {
        await caches.delete('sipinlab-api')
        await caches.delete('sipinlab-kategori')
      }
    }
  }

  return { token, user, isLoggedIn, isAdmin, inisial, login, logout }
})
