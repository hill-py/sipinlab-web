import api from './api'

export async function getKategori() {
  const { data } = await api.get('/kategori')
  return data.data
}

export async function createKategori(payload) {
  const { data } = await api.post('/kategori', payload)
  return data
}

export async function updateKategori(id, payload) {
  const { data } = await api.put(`/kategori/${id}`, payload)
  return data
}

export async function deleteKategori(id) {
  const { data } = await api.delete(`/kategori/${id}`)
  return data
}
