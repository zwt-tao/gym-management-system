import { ref, type Ref } from 'vue'
import { useRouter, type Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { loginAPI, registerAPI } from '@/api/auth'

/*
  认证业务逻辑封装 — 登录/注册/退出
  组件里只需：const { login, register, logout } = useAuth()

  注意：此模块已从 mock 切换到真实后端 API。
  登录流程：loginAPI() → axios POST /api/login → Express 服务器 → JSON 文件存储
*/

export interface UseAuthReturn {
  login: (username: string, password: string) => Promise<void>
  register: (formData: { username: string; password: string; nickname: string }) => Promise<void>
  logout: () => void
  loading: Ref<boolean>
  error: Ref<string>
  success: Ref<string>
  clearMessages: () => void
}

export function useAuth(): UseAuthReturn {
  const router: Router = useRouter()
  const authStore = useAuthStore()

  const loading = ref(false)
  const error = ref('')
  const success = ref('')

  /* 提取 API 错误消息 */
  function getErrorMessage(err: unknown): string {
    return (
      (err as { response?: { data?: { error?: string } }; message?: string })?.response?.data
        ?.error ||
      (err as Error).message ||
      '操作失败'
    )
  }

  /*
    登录流程：
    1. 调后端 API 验证账号密码
    2. 成功 → 存 store（token + userInfo → localStorage 持久化）
    3. 失败 → 显示错误（401 时后端返回 { error: '账号或密码错误' }）
  */
  async function login(username: string, password: string): Promise<void> {
    error.value = ''
    loading.value = true

    try {
      const result = await loginAPI(username, password)
      authStore.login(result)
      router.push('/dashboard')
    } catch (err: unknown) {
      error.value = getErrorMessage(err)
    } finally {
      loading.value = false
    }
  }

  /*
    注册流程：
    1. 调后端 API 创建用户（默认 role=staff）
    2. 成功 → 显示提示，切回登录模式
    3. 失败 → 显示错误
  */
  async function register(formData: {
    username: string
    password: string
    nickname: string
  }): Promise<void> {
    error.value = ''
    success.value = ''
    loading.value = true

    try {
      await registerAPI(formData)
      success.value = '注册成功！请使用新账号登录'
    } catch (err: unknown) {
      error.value = getErrorMessage(err)
    } finally {
      loading.value = false
    }
  }

  /* 退出流程 */
  function logout(): void {
    authStore.logout()
    router.push('/login')
  }

  /* 清除提示信息（切换登录/注册模式时调用） */
  function clearMessages(): void {
    error.value = ''
    success.value = ''
  }

  return { login, register, logout, loading, error, success, clearMessages }
}
