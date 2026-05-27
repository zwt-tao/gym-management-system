import { reactive } from 'vue'
import { loadData, saveData } from '@/utils/storage'

/*
  报名数据 — 连接会员和课程
  每条记录表示一个会员报名了一门课程
  enrolledCount 由这里的实际数据自动计算，不再手动维护
  数据优先从 localStorage 读取（持久化），首次访问时使用下面的默认数据
*/

const defaults = [
  // 燃脂搏击操 (id=1, 28人报名)
  { id: 1,  memberId: 1, courseId: 1, enrollDate: '2026-02-10' },
  { id: 2,  memberId: 2, courseId: 1, enrollDate: '2026-03-05' },
  { id: 3,  memberId: 4, courseId: 1, enrollDate: '2026-02-15' },
  { id: 4,  memberId: 5, courseId: 1, enrollDate: '2026-04-01' },
  { id: 5,  memberId: 6, courseId: 1, enrollDate: '2026-04-20' },
  { id: 6,  memberId: 7, courseId: 1, enrollDate: '2026-03-18' },

  // 瑜伽入门 (id=2, 18人报名)
  { id: 7,  memberId: 2, courseId: 2, enrollDate: '2026-03-10' },
  { id: 8,  memberId: 4, courseId: 2, enrollDate: '2026-03-12' },
  { id: 9,  memberId: 6, courseId: 2, enrollDate: '2026-04-15' },

  // 动感单车 (id=3, 20人满员)
  { id: 10, memberId: 1, courseId: 3, enrollDate: '2026-02-20' },
  { id: 11, memberId: 5, courseId: 3, enrollDate: '2026-03-22' },
  { id: 12, memberId: 7, courseId: 3, enrollDate: '2026-04-10' },

  // 高级力量训练 (id=4, 10人报名)
  { id: 13, memberId: 1, courseId: 4, enrollDate: '2026-03-01' },
  { id: 14, memberId: 5, courseId: 4, enrollDate: '2026-04-05' },

  // 普拉提塑形 (id=5, 14人报名)
  { id: 15, memberId: 2, courseId: 5, enrollDate: '2026-04-01' },
  { id: 16, memberId: 4, courseId: 5, enrollDate: '2026-04-08' },
  { id: 17, memberId: 6, courseId: 5, enrollDate: '2026-05-01' },

  // 拳击基础 (id=6, 已停课，7人报名)
  { id: 18, memberId: 7, courseId: 6, enrollDate: '2026-03-15' },
]

export const enrollments = reactive(loadData('enrollments', defaults))

/* 获取某门课程的实际报名人数 */
export function getEnrollmentCount(courseId) {
  return enrollments.filter((e) => e.courseId === courseId).length
}

/* 获取某门课程的所有报名记录 */
export function getEnrollmentsByCourse(courseId) {
  return enrollments.filter((e) => e.courseId === courseId)
}

/* 检查某会员是否已报名某课程 */
export function isEnrolled(memberId, courseId) {
  return enrollments.some((e) => e.memberId === memberId && e.courseId === courseId)
}

/* 报名 */
export function enrollMember(memberId, courseId) {
  if (isEnrolled(memberId, courseId)) return false
  const newId = enrollments.length > 0 ? Math.max(...enrollments.map((e) => e.id)) + 1 : 1
  const now = new Date()
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  enrollments.push({ id: newId, memberId, courseId, enrollDate: date })
  saveData('enrollments', enrollments)
  return true
}

/* 取消报名 */
export function unenrollMember(memberId, courseId) {
  const idx = enrollments.findIndex((e) => e.memberId === memberId && e.courseId === courseId)
  if (idx !== -1) {
    enrollments.splice(idx, 1)
    saveData('enrollments', enrollments)
    return true
  }
  return false
}
