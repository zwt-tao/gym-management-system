import { getMemberCount, getMembersByStatus } from './members'
import { getCoachCount } from './coaches'
import { getCourseCount } from './courses'
import { getEquipmentCount } from './equipment'

/*
  仪表盘聚合数据 — 从各实体 mock 数据中提取统计数据
  模拟后台 Dashboard API 的行为
*/

/* 获取统计卡片数据 */
export function getDashboardStats() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        memberCount: getMemberCount(),
        coachCount: getCoachCount(),
        courseCount: getCourseCount(),
        equipmentCount: getEquipmentCount(),
        activeMemberCount: getMembersByStatus('active').length,
      })
    }, 300)
  })
}

/* 获取最近动态 — 已迁移至 @/mock/activities，此处保留空占位以防后续扩展 */
