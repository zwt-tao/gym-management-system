import request from './request'

const BASE = '/api/members'

export function getMembers(params = {}) {
  return request.get(BASE, { params }).then((r) => r.data)
}

export function getMemberById(id) {
  return request.get(`${BASE}/${id}`).then((r) => r.data)
}

export function createMember(data) {
  return request.post(BASE, data).then((r) => r.data)
}

export function updateMember(id, data) {
  return request.put(`${BASE}/${id}`, data).then((r) => r.data)
}

export function deleteMember(id) {
  return request.delete(`${BASE}/${id}`).then((r) => r.data)
}
