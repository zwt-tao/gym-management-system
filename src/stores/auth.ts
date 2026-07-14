import { defineStore } from 'pinia'
import { ref, computed, type Ref, type ComputedRef } from 'vue'
import type { UserRole } from '@/types/api'

/*
  defineStore 的第一个参数 'auth' 是 store 的唯一 ID
  使用组合式 API 风格（和 setup() 写法一致）
*/

export interface UserInfo {
  id: number
  username: string
  nickname: string
  role: UserRole
  avatar: string
}

export interface LoginData {
  token: string
  userInfo: UserInfo
}

export interface AuthStore {
  token: Ref<string>
  userInfo: Ref<UserInfo | null>
  isLoggedIn: ComputedRef<boolean>
  userName: ComputedRef<string>
  userRole: ComputedRef<string>
  login: (loginData: LoginData) => void
  logout: () => void
}

export const useAuthStore = defineStore('auth', () => {
  // ===== 状态（state）=====
  // 从 localStorage 读取，实现刷新不丢失登录状态
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<UserInfo | null>(
    JSON.parse(localStorage.getItem('userInfo') || 'null'),
  )

  // ===== 计算属性（getters）=====
  const isLoggedIn = computed(() => !!token.value)
  const userName = computed(() => userInfo.value?.nickname || '未登录')
  const userRole = computed(() => userInfo.value?.role || '')

  // ===== 方法（actions）=====

  /*
    登录
    调用方传入 { token, userInfo }，store 负责存储 + 持久化
  */
  function login(loginData: LoginData): void {
    token.value = loginData.token
    userInfo.value = loginData.userInfo
    // 持久化到 localStorage（为什么？刷新页面 JS 内存清空，需要从硬盘恢复）
    localStorage.setItem('token', loginData.token)
    localStorage.setItem('userInfo', JSON.stringify(loginData.userInfo))
  }

  /*
    退出登录
    清除所有状态 + 清除持久化数据
  */
  function logout(): void {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  // 暴露给外部使用
  return { token, userInfo, isLoggedIn, userName, userRole, login, logout }
})
