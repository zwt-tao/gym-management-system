/*
  公共工具函数 — 消除跨文件的重复代码

  使用方式：
    import { difficultyTag, equipmentStatusTag, formatDate } from '@/utils/helpers'
*/

/* 课程难度 → CSS 类名 */
export function difficultyTag(level) {
  if (level === '初级') return 'tag--green'
  if (level === '高级') return 'tag--red'
  return 'tag--orange'
}

/* 器材状态 → CSS 类名 */
export function equipmentStatusTag(status) {
  if (status === 'normal') return 'tag--green'
  if (status === 'maintenance') return 'tag--orange'
  return 'tag--red'
}

/* 器材状态 → 中文标签 */
export function equipmentStatusLabel(status) {
  if (status === 'normal') return '正常'
  if (status === 'maintenance') return '维护中'
  return '已报废'
}

/* 日期 → yyyy-mm-dd */
export function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/* 日期 → yyyy-mm-dd HH:MM */
export function formatDateTime(date) {
  const d = date instanceof Date ? date : new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}`
}

/* 今天 yyyy-mm-dd */
export function todayStr() {
  return formatDate(new Date())
}

/* 现在 yyyy-mm-dd HH:MM */
export function nowStr() {
  return formatDateTime(new Date())
}

/* 日期 → M/D 格式（简洁版，用于日历表头） */
export function fmtDateShort(date) {
  const d = date instanceof Date ? date : new Date(date)
  return `${d.getMonth() + 1}/${d.getDate()}`
}
