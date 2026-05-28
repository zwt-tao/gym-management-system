import request from './request'

export function getDashboardStats() {
  return request.get('/api/dashboard/stats').then((r) => r.data)
}
