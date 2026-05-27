import { reactive } from 'vue'
import { loadData, saveData } from '@/utils/storage'

/*
  全局活动日志 — 所有 CRUD 操作都会往这里追加记录
  仪表盘直接读取这个数组，实现"真实动态"
  数据优先从 localStorage 读取（持久化），首次访问时使用下面的默认数据
*/

const defaults = [
  {
    id: 1,
    type: 'system',
    content: '系统初始化完成，欢迎使用 FITNESS PRO',
    time: '2026-05-26 09:00',
    icon: '💪',
  },
]

export const activities = reactive(loadData('activities', defaults))

// 根据已加载的数据计算下一个 ID（而非总是从 2 开始）
let nextId = activities.length > 0
  ? Math.max(...activities.map((a) => a.id)) + 1
  : 1

/* 追加一条动态，所有引用 activities 的组件自动更新 */
export function addActivity(type, content, icon = '📋') {
  const now = new Date()
  const time = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  activities.unshift({ id: nextId++, type, content, time, icon })
  // 保留最近 50 条，避免无限增长
  if (activities.length > 50) activities.pop()
  saveData('activities', activities)
}
