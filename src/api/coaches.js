

import request from './request'

const BASE = '/api/coaches'

export function getCoaches(params = {}) {
  return request.get(BASE, { params }).then((r) => r.data)
}

export function getCoachById(id) {
  return request.get(`${BASE}/${id}`).then((r) => r.data)
}

export function createCoach(data) {
  return request.post(BASE, data).then((r) => r.data)
}

export function updateCoach(id, data) {
  return request.put(`${BASE}/${id}`, data).then((r) => r.data)
}

export function deleteCoach(id) {
  return request.delete(`${BASE}/${id}`).then((r) => r.data)
}
