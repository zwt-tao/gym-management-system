import { reactive } from 'vue'
import { loadData } from '@/utils/storage'

/*
  会员 mock 数据 — 模拟数据库中的会员表
  使用 reactive() 包装，后续 CRUD 操作可以直接 push/splice
  数据优先从 localStorage 读取（持久化），首次访问时使用下面的默认数据
  有了真实后端后，删除此文件即可
*/

const defaults = [
  {
    id: 1,
    name: '李明',
    phone: '13800001001',
    gender: 'male',
    membershipType: '年卡',
    startDate: '2026-01-15',
    endDate: '2027-01-14',
    status: 'active',
    joinDate: '2026-01-15',
    avatar: '李',
  },
  {
    id: 2,
    name: '王芳',
    phone: '13800001002',
    gender: 'female',
    membershipType: '季卡',
    startDate: '2026-03-01',
    endDate: '2026-05-29',
    status: 'active',
    joinDate: '2026-03-01',
    avatar: '王',
  },
  {
    id: 3,
    name: '张伟',
    phone: '13800001003',
    gender: 'male',
    membershipType: '月卡',
    startDate: '2026-04-20',
    endDate: '2026-05-19',
    status: 'expired',
    joinDate: '2026-04-20',
    avatar: '张',
  },
  {
    id: 4,
    name: '陈静',
    phone: '13800001004',
    gender: 'female',
    membershipType: '年卡',
    startDate: '2026-02-10',
    endDate: '2027-02-09',
    status: 'active',
    joinDate: '2026-02-10',
    avatar: '陈',
  },
  {
    id: 5,
    name: '刘洋',
    phone: '13800001005',
    gender: 'male',
    membershipType: '季卡',
    startDate: '2026-05-01',
    endDate: '2026-07-31',
    status: 'active',
    joinDate: '2026-05-01',
    avatar: '刘',
  },
  {
    id: 6,
    name: '赵雪',
    phone: '13800001006',
    gender: 'female',
    membershipType: '月卡',
    startDate: '2026-05-10',
    endDate: '2026-06-09',
    status: 'active',
    joinDate: '2026-05-10',
    avatar: '赵',
  },
  {
    id: 7,
    name: '周杰',
    phone: '13800001007',
    gender: 'male',
    membershipType: '年卡',
    startDate: '2025-11-01',
    endDate: '2026-10-31',
    status: 'active',
    joinDate: '2025-11-01',
    avatar: '周',
  },
]

export const members = reactive(loadData('members', defaults))

/* 获取会员总数 */
export function getMemberCount() {
  return members.length
}

/* 按状态筛选会员 */
export function getMembersByStatus(status) {
  return members.filter((m) => m.status === status)
}
