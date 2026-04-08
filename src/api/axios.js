import axios from 'axios'

const API = axios.create({ baseURL: 'https://charityconnect-backend-1.onrender.com/api' })

API.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem('cc_user') || 'null')
    if (user?.token) config.headers.Authorization = `Bearer ${user.token}`
  } catch {}
  return config
})

export default API