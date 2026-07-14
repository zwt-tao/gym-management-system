<template>
  <!--
    顶部栏 — 毛玻璃质感
    backdrop-filter: blur() 实现半透明模糊效果
  -->
  <header class="header">
    <!-- 左侧：汉堡菜单 + 当前页面标题 -->
    <div class="header__left">
      <button class="header__hamburger" @click="$emit('toggleSidebar')" title="菜单">
        <span></span><span></span><span></span>
      </button>
      <h1 class="header__title">{{ pageTitle }}</h1>
    </div>

    <!-- 右侧：操作区 -->
    <div class="header__right">
      <!-- 主题切换 -->
      <button
        class="header__icon-btn"
        :title="isDark ? '切换亮色模式' : '切换暗色模式'"
        @click="toggleTheme"
      >
        <span class="header__icon">{{ isDark ? '☀️' : '🌙' }}</span>
      </button>

      <!-- 通知铃铛 + 下拉面板 -->
      <div class="notify-wrapper">
        <button
          class="header__icon-btn"
          :class="{ 'header__icon-btn--active': panelVisible }"
          title="消息通知"
          @click.stop="togglePanel"
        >
          <span class="header__icon">🔔</span>
          <span class="header__badge" v-if="unreadCount > 0">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
        </button>

        <!-- 通知下拉面板 -->
        <Transition name="notify-drop">
          <div class="notify-panel" v-if="panelVisible" @click.stop>
            <div class="notify-panel__header">
              <span class="notify-panel__title">消息通知</span>
              <button
                class="notify-panel__read-btn"
                @click="markAllRead"
                v-if="unreadCount > 0"
              >
                全部已读
              </button>
            </div>

            <div class="notify-panel__list">
              <div
                class="notify-panel__item"
                :class="{ 'notify-panel__item--unread': n.isUnread }"
                v-for="n in recentNotifications"
                :key="n.id"
                @click="handleNotificationClick(n)"
              >
                <span class="notify-panel__item-icon">{{ getNotificationIcon(n.type) }}</span>
                <div class="notify-panel__item-body">
                  <p class="notify-panel__item-text">{{ n.content }}</p>
                  <span class="notify-panel__item-time">{{ n.time }}</span>
                </div>
                <span class="notify-panel__item-dot" v-if="n.isUnread"></span>
              </div>

              <div class="notify-panel__empty" v-if="recentNotifications.length === 0">
                <span class="notify-panel__empty-icon">🔔</span>
                <p>暂无通知</p>
              </div>
            </div>
          </div>
        </Transition>

        <!-- 点击外部关闭的透明遮罩 -->
        <div class="notify-backdrop" v-if="panelVisible" @click="closePanel"></div>
      </div>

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
import { useNotifications } from '@/composables/useNotifications'
import { useTheme } from '@/composables/useTheme'
import { roleLabel } from '@/utils/permissions'

defineEmits(['toggleSidebar'])

const route = useRoute()
const authStore = useAuthStore()
const { logout } = useAuth()
const { isDark, toggleTheme } = useTheme()
const {
  panelVisible,
  unreadCount,
  recentNotifications,
  togglePanel,
  closePanel,
  markAllRead,
  handleNotificationClick,
  getNotificationIcon,
} = useNotifications()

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

/* ===== 通知系统 ===== */

/* 铃铛激活态 */
.header__icon-btn--active {
  background-color: rgba(0, 0, 0, 0.06);
}

/* 通知容器（相对定位，为下拉面板提供定位基准） */
.notify-wrapper {
  position: relative;
}

/* 通知下拉面板 */
.notify-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 380px;
  max-height: 480px;
  background: var(--card-bg);
  border-radius: var(--radius-md);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  z-index: 300;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 面板头部 */
.notify-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
}
.notify-panel__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}
.notify-panel__read-btn {
  border: none;
  background: none;
  color: var(--color-primary);
  font-size: 13px;
  cursor: pointer;
  padding: 2px 0;
}
.notify-panel__read-btn:hover {
  opacity: 0.7;
}

/* 通知列表 */
.notify-panel__list {
  flex: 1;
  overflow-y: auto;
  max-height: 400px;
}

/* 单条通知 */
.notify-panel__item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 20px;
  cursor: pointer;
  transition: background-color var(--transition-fast);
  border-bottom: 1px solid #f3f4f6;
  position: relative;
}
.notify-panel__item:hover {
  background-color: #f9fafb;
}
.notify-panel__item--unread {
  background-color: #fafeff;
}

/* 通知图标 */
.notify-panel__item-icon {
  font-size: 18px;
  flex-shrink: 0;
  margin-top: 1px;
}

/* 通知内容 */
.notify-panel__item-body {
  flex: 1;
  min-width: 0;
}
.notify-panel__item-text {
  font-size: 13px;
  color: var(--text-primary);
  line-height: 1.5;
  margin-bottom: 4px;
}
.notify-panel__item-time {
  font-size: 11px;
  color: var(--text-muted);
}

/* 未读蓝点 */
.notify-panel__item-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #3b82f6;
  flex-shrink: 0;
  margin-top: 6px;
}

/* 空状态 */
.notify-panel__empty {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-muted);
  font-size: 14px;
}
.notify-panel__empty-icon {
  font-size: 36px;
  display: block;
  margin-bottom: 8px;
}

/* 点击外部关闭的遮罩 */
.notify-backdrop {
  position: fixed;
  inset: 0;
  z-index: 299;
  /* 无背景色，纯透明 — 只用于捕获点击事件 */
}

/* ===== 下拉面板过渡动画 ===== */
.notify-drop-enter-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.notify-drop-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.notify-drop-enter-from {
  opacity: 0;
  transform: translateY(-8px);
}
.notify-drop-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ===== 汉堡菜单按钮（移动端可见） ===== */
.header__hamburger {
  display: none; /* 桌面端隐藏 */
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 36px;
  height: 36px;
  padding: 6px;
  border: none;
  background: transparent;
  border-radius: var(--radius-sm);
  cursor: pointer;
  margin-right: 8px;
}
.header__hamburger:hover {
  background: rgba(0, 0, 0, 0.06);
}
.header__hamburger span {
  display: block;
  width: 100%;
  height: 2px;
  background: var(--text-primary);
  border-radius: 1px;
  transition: transform 0.2s ease;
}

@media (max-width: 768px) {
  .header__hamburger {
    display: flex;
  }
}
</style>
