<template>
  <div class="page">
    <h1 class="page__title" style="margin-bottom: 24px;">系统设置</h1>

    <!-- ===== 1. 账号安全 ===== -->
    <section class="settings-section">
      <div class="settings-card">
        <div class="settings-card__header">
          <span class="settings-card__icon">🔐</span>
          <div>
            <h3 class="settings-card__title">账号安全</h3>
            <p class="settings-card__desc">管理您的登录密码</p>
          </div>
        </div>

        <div class="settings-card__body">
          <!-- 当前账号信息 -->
          <div class="account-info">
            <div class="account-info__avatar">{{ authStore.userInfo?.avatar || '?' }}</div>
            <div class="account-info__text">
              <span class="account-info__name">{{ authStore.userName }}</span>
              <span class="account-info__role">{{ roleLabel(authStore.userRole) }}</span>
            </div>
          </div>

          <!-- 修改密码表单 -->
          <div class="password-form">
            <div class="form-group">
              <label>旧密码</label>
              <input v-model="passwordForm.oldPassword" type="password" placeholder="请输入旧密码" />
            </div>
            <div class="form-group">
              <label>新密码</label>
              <input v-model="passwordForm.newPassword" type="password" placeholder="至少 6 位" />
            </div>
            <div class="form-group">
              <label>确认新密码</label>
              <input v-model="passwordForm.confirmPassword" type="password" placeholder="再次输入新密码" />
            </div>
            <div class="password-form__actions">
              <button
                class="btn btn--primary"
                :disabled="passwordLoading || !passwordForm.oldPassword || !passwordForm.newPassword || !passwordForm.confirmPassword"
                @click="handleChangePassword"
              >
                {{ passwordLoading ? '修改中...' : '修改密码' }}
              </button>
              <span class="password-form__msg" :class="passwordMsgType">{{ passwordMsg }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 2. 数据管理（仅超级管理员） ===== -->
    <section class="settings-section" v-if="canDelete('members')">
      <div class="settings-card settings-card--danger">
        <div class="settings-card__header">
          <span class="settings-card__icon">🗄️</span>
          <div>
            <h3 class="settings-card__title">数据管理</h3>
            <p class="settings-card__desc">管理本地存储数据</p>
          </div>
        </div>

        <div class="settings-card__body">
          <!-- 存储用量 -->
          <div class="storage-info">
            <div class="storage-info__item">
              <span class="storage-info__label">本地存储用量</span>
              <span class="storage-info__value">{{ storageUsage }}</span>
            </div>
            <div class="storage-info__bar">
              <div class="storage-info__bar-fill" :style="{ width: storagePercent + '%' }"></div>
            </div>
          </div>

          <!-- 清除数据 -->
          <div class="danger-zone">
            <div class="danger-zone__text">
              <strong>⚠️ 危险操作</strong>
              <p>清除所有数据将删除所有会员、教练、课程、器材、签到记录及活动日志，数据不可恢复。系统将恢复到初始状态（保留默认账号）。</p>
            </div>
            <button class="btn btn--danger" @click="handleClearData">清除所有数据</button>
          </div>
          <p class="data-msg" :class="dataMsgType" v-if="dataMsg">{{ dataMsg }}</p>
        </div>
      </div>
    </section>

    <!-- ===== 3. 关于系统 ===== -->
    <section class="settings-section">
      <div class="settings-card">
        <div class="settings-card__header">
          <span class="settings-card__icon">ℹ️</span>
          <div>
            <h3 class="settings-card__title">关于系统</h3>
            <p class="settings-card__desc">FITNESS PRO 健身房管理系统</p>
          </div>
        </div>

        <div class="settings-card__body">
          <div class="about-grid">
            <div class="about-item">
              <span class="about-item__label">系统版本</span>
              <span class="about-item__value">v1.0.0</span>
            </div>
            <div class="about-item">
              <span class="about-item__label">前端框架</span>
              <span class="about-item__value">Vue 3（组合式 API）</span>
            </div>
            <div class="about-item">
              <span class="about-item__label">状态管理</span>
              <span class="about-item__value">Pinia</span>
            </div>
            <div class="about-item">
              <span class="about-item__label">路由管理</span>
              <span class="about-item__value">Vue Router 4</span>
            </div>
            <div class="about-item">
              <span class="about-item__label">构建工具</span>
              <span class="about-item__value">Vite</span>
            </div>
            <div class="about-item">
              <span class="about-item__label">数据存储</span>
              <span class="about-item__value">localStorage（前端持久化）</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { roleLabel, canDelete } from '@/utils/permissions'
import { changePasswordAPI } from '@/api/auth'
import { clearAllData } from '@/utils/storage'
import { toast } from '@/composables/useToast'

const authStore = useAuthStore()

// ===== 修改密码 =====
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const passwordLoading = ref(false)
const passwordMsg = ref('')
const passwordMsgType = ref('')

async function handleChangePassword() {
  passwordMsg.value = ''
  passwordMsgType.value = ''

  // 客户端校验
  if (passwordForm.value.newPassword.length < 6) {
    passwordMsg.value = '新密码长度不能少于 6 位'
    passwordMsgType.value = 'msg--error'
    return
  }
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordMsg.value = '两次输入的新密码不一致'
    passwordMsgType.value = 'msg--error'
    return
  }
  if (passwordForm.value.oldPassword === passwordForm.value.newPassword) {
    passwordMsg.value = '新密码不能与旧密码相同'
    passwordMsgType.value = 'msg--error'
    return
  }

  passwordLoading.value = true
  try {
    const userId = authStore.userInfo?.id
    await changePasswordAPI(userId, passwordForm.value.oldPassword, passwordForm.value.newPassword)
    passwordMsg.value = '密码修改成功，下次登录时请使用新密码'
    passwordMsgType.value = 'msg--success'
    passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
  } catch (err) {
    passwordMsg.value = err.message
    passwordMsgType.value = 'msg--error'
  } finally {
    passwordLoading.value = false
  }
}

// ===== 存储用量 =====
const PREFIX = 'gym_'

function calcStorageUsage() {
  let totalBytes = 0
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(PREFIX)) {
        totalBytes += localStorage.getItem(key).length * 2 // UTF-16
      }
    }
  } catch (err) {
    toast.error('计算存储用量失败：' + err.message)
    return 0
  }
  return totalBytes
}

const storageUsage = computed(() => {
  const bytes = calcStorageUsage()
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
})

const storagePercent = computed(() => {
  const bytes = calcStorageUsage()
  return Math.min((bytes / (5 * 1024 * 1024)) * 100, 100) // 5MB 上限
})

// ===== 清除数据 =====
const dataMsg = ref('')
const dataMsgType = ref('')

async function handleClearData() {
  const confirmed = confirm(
    '⚠️ 确定要清除所有数据吗？\n\n' +
    '此操作将删除：\n' +
    '• 所有会员、教练、课程、器材数据\n' +
    '• 所有签到记录和活动日志\n' +
    '• 所有报名关系\n' +
    '• 注册的用户账号\n\n' +
    '保留：默认管理员账号（admin / coach01 / staff01）\n\n' +
    '此操作不可撤销！输入「确认删除」来继续：'
  )

  if (!confirmed) return

  // 二次确认
  const doubleConfirm = prompt('请输入「确认删除」来执行此操作：')
  if (doubleConfirm !== '确认删除') {
    dataMsg.value = '输入不匹配，操作已取消'
    dataMsgType.value = 'msg--info'
    return
  }

  try {
    clearAllData()
    // 保留登录状态
    dataMsg.value = '数据已清除，页面将在 2 秒后刷新...'
    dataMsgType.value = 'msg--success'
    setTimeout(() => {
      window.location.reload()
    }, 2000)
  } catch (err) {
    dataMsg.value = '清除失败：' + err.message
    dataMsgType.value = 'msg--error'
  }
}
</script>

<style scoped>
/* ===== 设置区块 ===== */
.settings-section {
  max-width: 900px;
  margin-bottom: 24px;
}

/* ===== 设置卡片 ===== */
.settings-card {
  background: var(--card-bg);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}
.settings-card--danger {
  border: 1px solid #fecaca;
}

/* 卡片头部 */
.settings-card__header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
}
.settings-card__icon {
  font-size: 24px;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-sm);
  background: #f9fafb;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.settings-card__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 2px;
}
.settings-card__desc {
  font-size: 13px;
  color: var(--text-secondary);
}

/* 卡片内容区 */
.settings-card__body {
  padding: 24px;
}

/* ===== 账号信息 ===== */
.account-info {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  background: #f9fafb;
  border-radius: var(--radius-sm);
  margin-bottom: 24px;
}
.account-info__avatar {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.account-info__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.account-info__name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}
.account-info__role {
  font-size: 13px;
  color: var(--text-secondary);
}

/* ===== 修改密码表单 ===== */
.password-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.password-form .form-group {
  max-width: 400px;
}
.password-form__actions {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 4px;
}
.password-form__msg {
  font-size: 13px;
}
.password-form__msg.msg--success { color: #059669; }
.password-form__msg.msg--error   { color: #ef4444; }

/* ===== 存储用量 ===== */
.storage-info {
  margin-bottom: 24px;
}
.storage-info__item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}
.storage-info__label {
  font-size: 14px;
  color: var(--text-secondary);
}
.storage-info__value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}
.storage-info__bar {
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
}
.storage-info__bar-fill {
  height: 100%;
  background: var(--color-primary);
  border-radius: 3px;
  transition: width 0.5s ease;
}

/* ===== 危险操作区 ===== */
.danger-zone {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  padding: 20px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: var(--radius-sm);
}
.danger-zone__text strong {
  display: block;
  font-size: 14px;
  color: #dc2626;
  margin-bottom: 6px;
}
.danger-zone__text p {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
}
.btn--danger {
  height: 38px;
  padding: 0 24px;
  border: none;
  border-radius: var(--radius-sm);
  background: #dc2626;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background var(--transition-fast);
  flex-shrink: 0;
}
.btn--danger:hover {
  background: #b91c1c;
}

.data-msg {
  margin-top: 12px;
  font-size: 13px;
}
.data-msg.msg--success { color: #059669; }
.data-msg.msg--error   { color: #ef4444; }
.data-msg.msg--info    { color: #6b7280; }

/* ===== 关于系统 ===== */
.about-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4px;
}
.about-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  transition: background-color var(--transition-fast);
}
.about-item:hover {
  background: #f9fafb;
}
.about-item__label {
  font-size: 14px;
  color: var(--text-secondary);
}
.about-item__value {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}
</style>
