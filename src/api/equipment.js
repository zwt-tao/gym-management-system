import request from './request'

const BASE = '/api/equipment'

export function getEquipment(params = {}) {
  return request.get(BASE, { params }).then((r) => r.data)
}

export function getEquipmentById(id) {
  return request.get(`${BASE}/${id}`).then((r) => r.data)
}

export function createEquipment(data) {
  return request.post(BASE, data).then((r) => r.data)
}

export function updateEquipment(id, data) {
  return request.put(`${BASE}/${id}`, data).then((r) => r.data)
}

export function deleteEquipment(id) {
  return request.delete(`${BASE}/${id}`).then((r) => r.data)
}
