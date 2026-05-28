import request from './request'
import { formatDateTime } from '@/utils/helpers'

const BASE = '/api/activities'

export function getActivities() {
  return request.get(BASE).then((r) => r.data)
}

export function addActivity(type, content, icon = '📋') {
  const time = formatDateTime(new Date())
  return request.post(BASE, { type, content, time, icon }).then((r) => r.data)
}
