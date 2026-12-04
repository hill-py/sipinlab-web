import api from './api'

export async function login(email, password) {
  const { data } = await api.post('/login', { email, password, device_name: 'sipinlab-web' })
  return data
}

export async function logout() {
  await api.post('/logout')
}

export async function getMe() {
  const { data } = await api.get('/me')
  return data.data
}
