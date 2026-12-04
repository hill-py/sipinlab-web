import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    Accept: 'application/json',
  },
  timeout: 15000,
})

// Interceptor permintaan: sisipkan token pada setiap request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sipinlab_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor respons: bila token tidak berlaku (401), hapus sesi dan arahkan ke halaman masuk
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const diHalamanMasuk = window.location.pathname === '/login'
    if (status === 401 && !diHalamanMasuk) {
      localStorage.removeItem('sipinlab_token')
      localStorage.removeItem('sipinlab_user')
      window.location.href = '/login?sesi=habis'
    }
    return Promise.reject(error)
  },
)

export default api
