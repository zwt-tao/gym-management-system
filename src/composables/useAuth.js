import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { mockLogin, mockRegister } from '@/mock/users'

/*
  把登录/注册/退出流程封装成可复用的函数
  组件里只需：const { login, register, logout } = useAuth()
*/

export function useAuth() {
  const router = useRouter()
  const authStore = useAuthStore()

  const loading = ref(false)
  const error = ref('')
  const success = ref('')

  /*
    登录流程
  */
  async function login(username, password) {
    error.value = ''
    loading.value = true

    try {
      const result = await mockLogin(username, password)
      authStore.login(result)
      router.push('/dashboard')
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  /*
    注册流程：
    1. 调用 mock 接口创建用户
    2. 成功后显示提示，切换到登录模式
    3. 失败后显示错误信息
  */
  async function register(formData) {
    error.value = ''
    success.value = ''
    loading.value = true

    try {
      await mockRegister(formData)
      success.value = '注册成功！请使用新账号登录'
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  /*
    退出流程
  */
  function logout() {
    authStore.logout()
    router.push('/login')
  }

  /* 清除提示信息（切换登录/注册模式时调用） */
  function clearMessages() {
    error.value = ''
    success.value = ''
  }

  return { login, register, logout, loading, error, success, clearMessages }
}
