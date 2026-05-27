import { reactive } from 'vue'
import { loadData, saveData } from '@/utils/storage'

/*
  签到数据 — 记录会员每次进出场馆的时间
  每条记录 = 一次"签到-签退"会话

  字段说明：
  - memberId/memberName：签到会员的信息（冗余存储 memberName，避免关联查询）
  - date：签到日期（yyyy-mm-dd），方便按天筛选
  - checkInTime：签到时间（yyyy-mm-dd HH:MM）
  - checkOutTime：签退时间，null 表示还在场馆内
*/

const defaults = [
  // 今天的一些模拟签到（用 2026-05-27）
  { id: 1, memberId: 1, memberName: '李明',   date: '2026-05-27', checkInTime: '2026-05-27 08:15', checkOutTime: null },
  { id: 2, memberId: 2, memberName: '王芳',   date: '2026-05-27', checkInTime: '2026-05-27 09:30', checkOutTime: '2026-05-27 11:00' },
  { id: 3, memberId: 5, memberName: '刘洋',   date: '2026-05-27', checkInTime: '2026-05-27 14:00', checkOutTime: null },
  { id: 4, memberId: 7, memberName: '周杰',   date: '2026-05-27', checkInTime: '2026-05-27 16:20', checkOutTime: null },
]

export const attendances = reactive(loadData('attendances', defaults))

/* 获取今天的日期字符串 */
function todayStr() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

/* 获取当前时间字符串 */
function nowStr() {
  const now = new Date()
  return `${todayStr()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

/* 生成自增 ID */
function _nextId() {
  return attendances.length > 0 ? Math.max(...attendances.map((a) => a.id)) + 1 : 1
}

/* 签到：某会员进场 */
export function checkIn(memberId, memberName) {
  // 防止重复签到（今天已经签到且未签退的不能重复签）
  const alreadyIn = attendances.find(
    (a) => a.memberId === memberId && a.date === todayStr() && !a.checkOutTime
  )
  if (alreadyIn) return null

  const record = {
    id: _nextId(),
    memberId,
    memberName,
    date: todayStr(),
    checkInTime: nowStr(),
    checkOutTime: null,
  }
  attendances.push(record)
  saveData('attendances', attendances)
  return record
}

/* 签退：某会员离场 */
export function checkOut(attendanceId) {
  const record = attendances.find((a) => a.id === attendanceId)
  if (!record || record.checkOutTime) return false

  record.checkOutTime = nowStr()
  saveData('attendances', attendances)
  return true
}

/* 获取今日所有签到记录（按签到时间倒序） */
export function getTodayAttendances() {
  const date = todayStr()
  return attendances
    .filter((a) => a.date === date)
    .sort((a, b) => b.checkInTime.localeCompare(a.checkInTime))
}

/* 获取某会员的所有签到记录 */
export function getMemberAttendances(memberId) {
  return attendances
    .filter((a) => a.memberId === memberId)
    .sort((a, b) => b.checkInTime.localeCompare(a.checkInTime))
}

/* 今日签到总人次（含已签退的） */
export function getTodayTotal() {
  return attendances.filter((a) => a.date === todayStr()).length
}

/* 当前在场人数（已签到但未签退的） */
export function getCurrentInGym() {
  return attendances.filter((a) => !a.checkOutTime).length
}

/* 检查某会员今天是否在场馆内 */
export function isInGym(memberId) {
  return attendances.some(
    (a) => a.memberId === memberId && a.date === todayStr() && !a.checkOutTime
  )
}
