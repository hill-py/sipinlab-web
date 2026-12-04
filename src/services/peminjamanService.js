import api from './api'

export async function getPeminjaman(params = {}) {
  const { data } = await api.get('/peminjaman', { params })
  return data
}
