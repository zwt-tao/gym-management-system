<template>
  <aside class="sidebar">
    <!-- Logo 区域 -->
    <div class="sidebar__brand">
      <div class="sidebar__logo">
        <span class="sidebar__logo-icon">💪</span>
      </div>
      <div class="sidebar__brand-text">
        <span class="sidebar__brand-name">FITNESS PRO</span>
        <span class="sidebar__brand-sub">健身房管理系统</span>
      </div>
    </div>

    <!-- 分割线 -->
    <div class="sidebar__divider"></div>

    <!-- 导航菜单 -->
    <nav class="sidebar__nav">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="sidebar__nav-item"
        active-class="sidebar__nav-item--active"
      >
        <span class="sidebar__nav-icon">{{ item.icon }}</span>
        <span class="sidebar__nav-label">{{ item.label }}</span>
      </router-link>
    </nav>

    <!-- 底部用户信息（数据来自 Pinia store） -->
    <div class="sidebar__footer">
      <div class="sidebar__user" @click="handleLogout" title="点击退出登录">
        <div class="sidebar__user-avatar">{{ authStore.userInfo?.avatar || '?' }}</div>
        <div class="sidebar__user-info">
          <span class="sidebar__user-name">{{ authStore.userName }}</span>
          <span class="sidebar__user-role">点击退出</span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
import { useAuth } from '@/composables/useAuth'

const authStore = useAuthStore()
const { logout } = useAuth()

const navItems = [
  { path: '/dashboard',  icon: '📊', label: '仪表盘' },
  { path: '/members',    icon: '👤', label: '会员管理' },
  { path: '/coaches',    icon: '🏋️', label: '教练管理' },
  { path: '/courses',    icon: '📚', label: '课程管理' },
  { path: '/equipment',  icon: '🔧', label: '器材管理' },
]

function handleLogout() {
  logout()
}
</script>

<style scoped>
/* ===== 侧边栏整体 ===== */
.sidebar {
  width: var(--sidebar-width);
  height: 100vh;
  /*
    半透明浅色背景 — 和顶栏毛玻璃风格统一
    底层内容区的浅灰色透过半透明背景，轻盈不沉闷
  */
  background: rgba(255, 255, 255, 0.72);
  /* 毛玻璃模糊 */
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-right: 1px solid rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 100;
}

/* ===== Logo 品牌区 ===== */
.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 28px 20px 24px;
}
.sidebar__logo {
  width: 42px;
  height: 42px;
  background: linear-gradient(135deg, var(--color-primary), #fb923c);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(249, 115, 22, 0.3);
}
.sidebar__logo-icon {
  font-size: 20px;
  line-height: 1;
}
.sidebar__brand-text {
  display: flex;
  flex-direction: column;
}
.sidebar__brand-name {
  font-size: 15px;
  font-weight: 700;
  color: #1f2937;
  letter-spacing: 1.5px;
}
.sidebar__brand-sub {
  font-size: 11px;
  color: #8b8b9e;
  margin-top: 2px;
}

/* ===== 分割线 ===== */
.sidebar__divider {
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(0, 0, 0, 0.06) 20%,
    rgba(0, 0, 0, 0.06) 80%,
    transparent 100%
  );
  margin: 0 20px;
}

/* ===== 导航菜单 ===== */
.sidebar__nav {
  flex: 1;
  padding: 20px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

/* 每个导航项 */
.sidebar__nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 16px;
  border-radius: 10px;
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
  position: relative;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
  cursor: pointer;
}
.sidebar__nav-item:hover {
  color: #374151;
  background-color: rgba(0, 0, 0, 0.04);
}

/* 激活状态 — 橙色高亮 */
.sidebar__nav-item--active {
  color: var(--color-primary);
  background-color: var(--color-primary-light);
  font-weight: 600;
}

/* 导航图标 */
.sidebar__nav-icon {
  font-size: 18px;
  width: 28px;
  text-align: center;
  line-height: 1;
  flex-shrink: 0;
}
.sidebar__nav-label {
  white-space: nowrap;
}

/* ===== 底部用户区 ===== */
.sidebar__footer {
  padding: 16px 16px 24px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}
.sidebar__user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}
.sidebar__user:hover {
  background-color: rgba(0, 0, 0, 0.04);
}
.sidebar__user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.sidebar__user-info {
  display: flex;
  flex-direction: column;
}
.sidebar__user-name {
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}
.sidebar__user-role {
  font-size: 11px;
  color: #8b8b9e;
}
</style>
