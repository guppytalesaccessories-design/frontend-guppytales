import axios from 'axios'

// default to env variable, fallback to localhost:4000
export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'
console.log(API_BASE)

const api = axios.create({ baseURL: API_BASE })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
