<template>
  <!--
    顶部栏 — 毛玻璃质感
    backdrop-filter: blur() 实现半透明模糊效果
  -->
  <header class="header">
    <!-- 左侧：当前页面标题 -->
    <div class="header__left">
      <h1 class="header__title">{{ pageTitle }}</h1>
    </div>

    <!-- 右侧：操作区 -->
    <div class="header__right">
      <!-- 通知图标 -->
      <button class="header__icon-btn" title="消息通知">
        <span class="header__icon">🔔</span>
        <span class="header__badge">3</span>
      </button>

      <!-- 用户下拉 -->
      <div class="header__user" title="点击退出登录" @click="handleLogout">
        <div class="header__user-avatar">{{ authStore.userInfo?.avatar || '?' }}</div>
        <div class="header__user-info">
          <span class="header__user-name">{{ authStore.userName }}</span>
          <span class="header__user-role">{{ roleLabel(authStore.userRole) }}</span>
        </div>
        <span class="header__user-arrow">▾</span>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAuth } from '@/composables/useAuth'
import { roleLabel } from '@/utils/permissions'

const route = useRoute()
const authStore = useAuthStore()
const { logout } = useAuth()

// 从路由 meta 里读取当前页面标题
const pageTitle = computed(() => route.meta?.title || '首页')

function handleLogout() {
  logout()
}
</script>

<style scoped>
/* ===== 顶栏整体 ===== */
.header {
  height: var(--header-height);
  background: var(--header-bg);
  /* 毛玻璃核心：backdrop-filter */
  backdrop-filter: var(--header-backdrop);
  -webkit-backdrop-filter: var(--header-backdrop);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  position: sticky;
  top: 0;
  z-index: 50;
}

/* ===== 左侧标题 ===== */
.header__left {
  display: flex;
  align-items: center;
}
.header__title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

/* ===== 右侧操作区 ===== */
.header__right {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* 图标按钮 */
.header__icon-btn {
  position: relative;
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--transition-fast);
}
.header__icon-btn:hover {
  background-color: rgba(0, 0, 0, 0.04);
}
.header__icon {
  font-size: 18px;
  line-height: 1;
}
/* 红点角标 */
.header__badge {
  position: absolute;
  top: 6px;
  right: 6px;
  min-width: 16px;
  height: 16px;
  background-color: #ef4444;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

/* 用户信息区 */
.header__user {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color var(--transition-fast);
}
.header__user:hover {
  background-color: rgba(0, 0, 0, 0.04);
}
.header__user-avatar {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}
.header__user-info {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.header__user-name {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
  line-height: 1.3;
}
.header__user-role {
  font-size: 11px;
  color: var(--text-secondary);
  line-height: 1.3;
}
.header__user-arrow {
  font-size: 12px;
  color: var(--text-secondary);
}
</style>
