import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

/*
  创建 Axios 实例
  不直接用 axios，而是创建一个配置好的副本
  这样全局默认的 axios 不受影响，多个后端地址时可以创建多个实例
*/
const request = axios.create({
  // 有了真实后端时，把这里改成后端地址即可
  // No baseURL — all API paths already start with /api/
  // Dev: Vite proxy forwards /api → localhost:3000
  // Prod: Express serves both static files and API on same origin
  baseURL: '',
  // 超时时间：10 秒没响应就报错
  timeout: 10000,
})

/*
  请求拦截器 —— 每次发请求前自动执行
  作用：从 Pinia store 取出 token，挂到请求头里
  后端通过这个 token 知道"是谁在请求"
*/
request.interceptors.request.use(
  (config) => {
    // Pinia 不能在模块顶层调用，只能在函数内部调用
    // 因为模块加载时 Pinia 可能还没初始化
    const authStore = useAuthStore()
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

/*
  响应拦截器 —— 每次收到响应后自动执行
  作用：统一处理错误
  - 401：token 过期或无效 → 退出登录，跳转登录页
  - 其他错误：透传给调用方自行处理
*/
request.interceptors.response.use(
  // 状态码 2xx：直接返回 response，调用方取 response.data 即可
  (response) => {
    return response
  },
  (error) => {
    if (error.response) {
      const { status, config } = error.response
      // 401 且不是登录请求 → token 过期，清除状态并跳转
      if (status === 401 && !config.url.includes('/api/login')) {
        const authStore = useAuthStore()
        authStore.logout()
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default request
