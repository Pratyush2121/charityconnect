import axios from 'axios'

const API = axios.create({ baseURL: 'http://localhost:5000/api' })

API.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem('cc_user') || 'null')
    if (user?.token) config.headers.Authorization = `Bearer ${user.token}`
  } catch {}
  return config
})

export default API