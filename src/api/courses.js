import request from './request'

const BASE = '/api/courses'

export function getCourses(params = {}) {
  return request.get(BASE, { params }).then((r) => r.data)
}

export function getCourseById(id) {
  return request.get(`${BASE}/${id}`).then((r) => r.data)
}

export function createCourse(data) {
  return request.post(BASE, data).then((r) => r.data)
}

export function updateCourse(id, data) {
  return request.put(`${BASE}/${id}`, data).then((r) => r.data)
}

export function deleteCourse(id) {
  return request.delete(`${BASE}/${id}`).then((r) => r.data)
}
