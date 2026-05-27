import { reactive } from 'vue'
import { loadData } from '@/utils/storage'

/*
  教练 mock 数据 — 模拟数据库中的教练表
  数据优先从 localStorage 读取（持久化），首次访问时使用下面的默认数据
*/

const defaults = [
  {
    id: 1,
    name: '张教练',
    phone: '13800002001',
    gender: 'male',
    specialties: ['增肌', '减脂', '体能训练'],
    experience: 8,
    certification: 'NSCA-CPT',
    status: 'active',
    joinDate: '2024-03-01',
    avatar: '张',
  },
  {
    id: 2,
    name: '刘教练',
    phone: '13800002002',
    gender: 'female',
    specialties: ['瑜伽', '普拉提', '冥想'],
    experience: 5,
    certification: 'RYT-500',
    status: 'active',
    joinDate: '2025-01-15',
    avatar: '刘',
  },
  {
    id: 3,
    name: '王教练',
    phone: '13800002003',
    gender: 'male',
    specialties: ['拳击', '搏击操', 'HIIT'],
    experience: 10,
    certification: 'ACE-CPT',
    status: 'active',
    joinDate: '2023-06-01',
    avatar: '王',
  },
  {
    id: 4,
    name: '陈教练',
    phone: '13800002004',
    gender: 'female',
    specialties: ['动感单车', '有氧操', '产后恢复'],
    experience: 4,
    certification: 'AFAA',
    status: 'active',
    joinDate: '2025-09-01',
    avatar: '陈',
  },
  {
    id: 5,
    name: '赵教练',
    phone: '13800002005',
    gender: 'male',
    specialties: ['康复训练', '体态矫正', '拉伸'],
    experience: 12,
    certification: 'NASM-CES',
    status: 'inactive',
    joinDate: '2023-01-01',
    avatar: '赵',
  },
]

export const coaches = reactive(loadData('coaches', defaults))

/* 获取教练总数 */
export function getCoachCount() {
  return coaches.length
}
