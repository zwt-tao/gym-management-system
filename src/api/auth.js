import request from './request'

export function loginAPI(username, password) {
  return request.post('/api/login', { username, password }).then((r) => r.data)
}

export function registerAPI(data) {
  return request.post('/api/register', data).then((r) => r.data)
}

export function changePasswordAPI(userId, oldPassword, newPassword) {
  return request.put(`/api/users/${userId}/password`, { oldPassword, newPassword }).then((r) => r.data)
}
