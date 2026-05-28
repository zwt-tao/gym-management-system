import request from './request'

const BASE = '/api/attendances'

export function getAttendances(params = {}) {
  return request.get(BASE, { params }).then((r) => r.data)
}

export function createAttendance(data) {
  return request.post(BASE, data).then((r) => r.data)
}

export function updateAttendance(id, data) {
  return request.put(`${BASE}/${id}`, data).then((r) => r.data)
}

/* 今日签到总数 */
export function getTodayTotal() {
  const today = new Date().toISOString().slice(0, 10)
  return request.get(BASE).then((r) => r.data.filter((a) => a.date === today).length)
}

/* 当前在场人数 */
export function getCurrentInGym() {
  const today = new Date().toISOString().slice(0, 10)
  return request.get(BASE).then((r) =>
    r.data.filter((a) => a.date === today && !a.checkOutTime).length
  )
}

/* 会员是否在场 */
export function isInGym(memberId) {
  const today = new Date().toISOString().slice(0, 10)
  return request.get(BASE).then((r) =>
    r.data.some((a) => a.memberId === memberId && a.date === today && !a.checkOutTime)
  )
}
