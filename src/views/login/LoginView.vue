<template>
  <div class="login-page">
    <!-- 健身大图背景（和仪表盘风格统一） -->
    <img
      class="login-page__bg-img"
      src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80"
      alt=""
    />
    <div class="login-page__overlay"></div>

    <!-- 毛玻璃卡片 -->
    <div class="login-card">
      <!-- Logo -->
      <div class="login-card__header">
        <div class="login-card__logo">💪</div>
        <h1 class="login-card__title">FITNESS PRO</h1>
        <p class="login-card__subtitle">健身房管理系统</p>
      </div>

      <!-- 登录 / 注册 切换标签 -->
      <div class="login-card__tabs">
        <button
          :class="['login-card__tab', { 'login-card__tab--active': mode === 'login' }]"
          @click="switchMode('login')"
        >
          登录
        </button>
        <button
          :class="['login-card__tab', { 'login-card__tab--active': mode === 'register' }]"
          @click="switchMode('register')"
        >
          注册
        </button>
      </div>

      <!-- ========== 登录表单 ========== -->
      <form v-if="mode === 'login'" class="login-form" @submit.prevent="handleLogin">
        <div class="login-form__group">
          <input
            v-model="loginForm.username"
            type="text"
            class="login-form__input"
            placeholder="请输入账号"
            autocomplete="username"
            :disabled="loading"
          />
        </div>
        <div class="login-form__group">
          <input
            v-model="loginForm.password"
            type="password"
            class="login-form__input"
            placeholder="请输入密码"
            autocomplete="current-password"
            :disabled="loading"
          />
        </div>

        <!-- 成功提示（注册成功后切过来显示） -->
        <p v-if="success" class="login-form__success">{{ success }}</p>
        <!-- 错误提示 -->
        <p v-if="error" class="login-form__error">{{ error }}</p>

        <button
          type="submit"
          class="login-form__btn"
          :disabled="loading || !loginForm.username || !loginForm.password"
        >
          <span v-if="loading" class="login-form__spinner"></span>
          {{ loading ? '登录中...' : '登 录' }}
        </button>
      </form>

      <!-- ========== 注册表单 ========== -->
      <form v-if="mode === 'register'" class="login-form" @submit.prevent="handleRegister">
        <div class="login-form__group">
          <input
            v-model="registerForm.nickname"
            type="text"
            class="login-form__input"
            placeholder="请输入昵称"
            :disabled="loading"
          />
        </div>
        <div class="login-form__group">
          <input
            v-model="registerForm.username"
            type="text"
            class="login-form__input"
            placeholder="请设置账号"
            autocomplete="off"
            :disabled="loading"
          />
        </div>
        <div class="login-form__group">
          <input
            v-model="registerForm.password"
            type="password"
            class="login-form__input"
            placeholder="请设置密码（至少6位）"
            autocomplete="new-password"
            :disabled="loading"
          />
        </div>
        <div class="login-form__group">
          <input
            v-model="registerForm.confirmPassword"
            type="password"
            class="login-form__input"
            placeholder="请再次输入密码"
            autocomplete="new-password"
            :disabled="loading"
          />
        </div>

        <!-- 错误 / 成功提示 -->
        <p v-if="error" class="login-form__error">{{ error }}</p>
        <p v-if="success" class="login-form__success">{{ success }}</p>

        <button
          type="submit"
          class="login-form__btn"
          :disabled="loading || !isRegisterFormValid"
        >
          <span v-if="loading" class="login-form__spinner"></span>
          {{ loading ? '注册中...' : '注 册' }}
        </button>
      </form>

      <!-- 底部提示 -->
      <p class="login-card__hint">
        {{ mode === 'login' ? '演示账号：admin / coach01 / staff01，密码均为 123456' : '注册后可在登录页使用新账号登录' }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const { login, register, loading, error, success, clearMessages } = useAuth()

// 当前模式：login | register
const mode = ref('login')

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: '',
})

// 注册表单数据
const registerForm = reactive({
  nickname: '',
  username: '',
  password: '',
  confirmPassword: '',
})

// 注册表单是否有效（简单的客户端校验）
const isRegisterFormValid = computed(() => {
  return (
    registerForm.nickname.trim() &&
    registerForm.username.trim() &&
    registerForm.password.length >= 6 &&
    registerForm.password === registerForm.confirmPassword
  )
})

// 已登录的用户直接跳转
onMounted(() => {
  if (authStore.isLoggedIn) {
    router.replace('/dashboard')
  }
})

// 切换登录/注册模式
function switchMode(targetMode) {
  mode.value = targetMode
  clearMessages()
}

// 提交登录
function handleLogin() {
  if (!loginForm.username || !loginForm.password) return
  login(loginForm.username, loginForm.password)
}

// 提交注册
function handleRegister() {
  if (!isRegisterFormValid.value) return
  register({
    username: registerForm.username.trim(),
    password: registerForm.password,
    nickname: registerForm.nickname.trim(),
  }).then(() => {
    // 注册成功 → 切回登录模式，预填账号
    if (success.value) {
      loginForm.username = registerForm.username
      mode.value = 'login'
    }
  })
}
</script>

<style scoped>
/* ===== 全屏容器 ===== */
.login-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

/* 健身大图背景 */
.login-page__bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
}
/* 暗色叠加层（让文字和卡片可读） */
.login-page__overlay {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(135deg, rgba(15, 15, 26, 0.88) 0%, rgba(24, 24, 42, 0.82) 100%),
    radial-gradient(ellipse at 30% 50%, rgba(249, 115, 22, 0.08) 0%, transparent 50%);
  z-index: 1;
}

/* ===== 毛玻璃卡片 ===== */
.login-card {
  position: relative;
  z-index: 2;
  width: 440px;
  max-width: 92vw;
  /*
    透明感核心：背景半透明 + 强模糊
    和顶部 HeaderBar、侧边栏的毛玻璃语言统一
  */
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(28px);
  -webkit-backdrop-filter: blur(28px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-lg);
  padding: 44px 44px 36px;
  box-shadow:
    0 30px 60px rgba(0, 0, 0, 0.50),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

/* 头部 */
.login-card__header {
  text-align: center;
  margin-bottom: 28px;
}
.login-card__logo {
  font-size: 48px;
  margin-bottom: 8px;
}
.login-card__title {
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 2px;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.3);
}
.login-card__subtitle {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.55);
  margin-top: 4px;
}

/* ===== 登录/注册切换标签 ===== */
.login-card__tabs {
  display: flex;
  gap: 0;
  margin-bottom: 24px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  padding: 3px;
}
.login-card__tab {
  flex: 1;
  height: 38px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: rgba(255, 255, 255, 0.55);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}
.login-card__tab--active {
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  font-weight: 600;
}

/* ===== 表单 ===== */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.login-form__input {
  width: 100%;
  height: 46px;
  padding: 0 16px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 8px;
  color: #ffffff;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s ease, background-color 0.2s ease;
  box-sizing: border-box;
}
.login-form__input::placeholder {
  color: rgba(255, 255, 255, 0.30);
}
.login-form__input:focus {
  border-color: var(--color-primary);
  background: rgba(255, 255, 255, 0.10);
}
.login-form__input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 错误 / 成功提示 */
.login-form__error {
  font-size: 13px;
  color: #ef4444;
  text-align: center;
  padding: 8px 12px;
  background: rgba(239, 68, 68, 0.12);
  border-radius: 6px;
}
.login-form__success {
  font-size: 13px;
  color: #10b981;
  text-align: center;
  padding: 8px 12px;
  background: rgba(16, 185, 129, 0.12);
  border-radius: 6px;
}

/* 提交按钮 */
.login-form__btn {
  height: 46px;
  margin-top: 2px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--color-primary), #fb923c);
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: opacity 0.2s ease, transform 0.15s ease, box-shadow 0.2s ease;
  box-shadow: 0 4px 16px rgba(249, 115, 22, 0.35);
}
.login-form__btn:hover:not(:disabled) {
  box-shadow: 0 6px 22px rgba(249, 115, 22, 0.50);
  transform: translateY(-1px);
}
.login-form__btn:active:not(:disabled) {
  transform: translateY(0);
}
.login-form__btn:disabled {
  opacity: 0.50;
  cursor: not-allowed;
  transform: none;
}

/* loading 旋转器 */
.login-form__spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 底部提示文字 */
.login-card__hint {
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.30);
  margin-top: 22px;
}
</style>
