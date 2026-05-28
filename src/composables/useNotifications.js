import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { activities } from '@/mock/activities'

/*
  通知系统 — 基于活动日志的未读/已读管理

  核心思路：
  - 不创建独立的「通知表」，直接复用 activities（全局活动日志）
  - 只记录一个「上次查看时间」（lastReadTime），存入 localStorage
  - 未读通知 = activities 中时间晚于 lastReadTime 的记录

  用户体验流程：
  1. 某处发生操作 → addActivity() → activities.unshift()
  2. HeaderBar 铃铛数字自动 +1（computed 响应）
  3. 用户点击铃铛 → 弹出下拉面板，显示通知列表
  4. 面板关闭 → 更新 lastReadTime → 铃铛数字归零
*/

const STORAGE_KEY = 'gym_last_read_time'

/* 读取上次查看通知的时间 */
function getLastReadTime() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw || ''  // 首次使用返回空字符串 → 所有活动都算未读
  } catch {
    return ''
  }
}

/* 保存本次查看时间 */
function setLastReadTime(time) {
  try {
    localStorage.setItem(STORAGE_KEY, time)
  } catch {
    // 静默失败
  }
}

/*
  路由映射 — 根据活动类型决定点击通知后跳转到哪个页面
  这样用户看到「新增会员张三」的通知，点击就能直接跳转到会员列表
*/
const typeRouteMap = {
  member: '/members',
  coach: '/coaches',
  course: '/courses',
  equipment: '/equipment',
  attendance: '/attendance',
  system: '/dashboard',
}

export function useNotifications() {
  const router = useRouter()

  // ===== 状态 =====
  const lastReadTime = ref(getLastReadTime())
  const panelVisible = ref(false)

  // ===== 计算属性 =====

  /* 所有活动按时间倒序（最新在前） */
  const allNotifications = computed(() => {
    return activities.map((a) => ({
      ...a,
      isUnread: !lastReadTime.value || a.time > lastReadTime.value,
    }))
  })

  /* 未读数量 — HeaderBar 铃铛上的数字 */
  const unreadCount = computed(() => {
    if (!lastReadTime.value) return activities.length
    return activities.filter((a) => a.time > lastReadTime.value).length
  })

  /* 最近 10 条通知（用于下拉面板） */
  const recentNotifications = computed(() => {
    return allNotifications.value.slice(0, 10)
  })

  // ===== 方法 =====

  /* 切换面板显示/隐藏 */
  function togglePanel() {
    panelVisible.value = !panelVisible.value
  }

  /* 打开面板 */
  function openPanel() {
    panelVisible.value = true
  }

  /* 关闭面板并标记已读 */
  function closePanel() {
    panelVisible.value = false
    markAllRead()
  }

  /* 标记全部已读 — 将 lastReadTime 更新为最新活动的时间 */
  function markAllRead() {
    if (activities.length > 0) {
      const latestTime = activities[0].time  // activities 按时间倒序，第一条就是最新的
      lastReadTime.value = latestTime
      setLastReadTime(latestTime)
    } else {
      const now = new Date().toISOString().replace('T', ' ').slice(0, 16)
      lastReadTime.value = now
      setLastReadTime(now)
    }
  }

  /* 点击某条通知 — 跳转到对应页面 */
  function handleNotificationClick(notification) {
    const targetPath = typeRouteMap[notification.type] || '/dashboard'
    panelVisible.value = false
    markAllRead()
    router.push(targetPath)
  }

  /* 获取通知图标 */
  function getNotificationIcon(type) {
    const iconMap = {
      member: '👤',
      coach: '🏋️',
      course: '📚',
      equipment: '🔧',
      attendance: '✅',
      system: '💪',
    }
    return iconMap[type] || '📋'
  }

  return {
    lastReadTime,
    panelVisible,
    allNotifications,
    unreadCount,
    recentNotifications,
    togglePanel,
    openPanel,
    closePanel,
    markAllRead,
    handleNotificationClick,
    getNotificationIcon,
  }
}
