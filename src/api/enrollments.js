import request from './request'

const BASE = '/api/enrollments'

export function getEnrollments(params = {}) {
  return request.get(BASE, { params }).then((r) => r.data)
}

export function createEnrollment(data) {
  return request.post(BASE, data).then((r) => r.data)
}

export function deleteEnrollment(id) {
  return request.delete(`${BASE}/${id}`).then((r) => r.data)
}

/* 获取某门课程的所有报名 */
export function getEnrollmentsByCourse(courseId) {
  return request.get(BASE, { params: { q: '' } }).then((r) =>
    r.data.filter((e) => e.courseId === courseId)
  )
}

/* 检查会员是否已报名某课程 */
export function isEnrolled(memberId, courseId) {
  return request.get(BASE, { params: { q: '' } }).then((r) =>
    r.data.some((e) => e.memberId === memberId && e.courseId === courseId)
  )
}
