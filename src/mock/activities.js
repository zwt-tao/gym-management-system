import { reactive } from 'vue'

/*
  全局活动日志 — 所有 CRUD 操作都会往这里追加记录
  仪表盘直接读取这个数组，实现"真实动态"
*/

export const activities = reactive([
  {
    id: 1,
    type: 'system',
    content: '系统初始化完成，欢迎使用 FITNESS PRO',
    time: '2026-05-26 09:00',
    icon: '💪',
  },
])

let nextId = 2

/* 追加一条动态，所有引用 activities 的组件自动更新 */
export function addActivity(type, content, icon = '📋') {
  const now = new Date()
  const time = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  activities.unshift({ id: nextId++, type, content, time, icon })
  // 保留最近 50 条，避免无限增长
  if (activities.length > 50) activities.pop()
}
