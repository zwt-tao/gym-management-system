import { reactive } from 'vue'
import { loadData } from '@/utils/storage'

/*
  器材 mock 数据 — 模拟数据库中的器材表
  数据优先从 localStorage 读取（持久化），首次访问时使用下面的默认数据
*/

const defaults = [
  {
    id: 1,
    name: '跑步机',
    category: '有氧器械',
    brand: 'Life Fitness',
    purchaseDate: '2025-06-01',
    status: 'normal',
    lastMaintenance: '2026-04-15',
    location: '有氧运动区',
    quantity: 8,
  },
  {
    id: 2,
    name: '椭圆机',
    category: '有氧器械',
    brand: 'Precor',
    purchaseDate: '2025-08-15',
    status: 'normal',
    lastMaintenance: '2026-05-20',
    location: '有氧运动区',
    quantity: 4,
  },
  {
    id: 3,
    name: '史密斯机',
    category: '力量器械',
    brand: 'Life Fitness',
    purchaseDate: '2025-06-01',
    status: 'normal',
    lastMaintenance: '2026-03-20',
    location: '力量训练区',
    quantity: 2,
  },
  {
    id: 4,
    name: '卧推架',
    category: '力量器械',
    brand: 'Hammer Strength',
    purchaseDate: '2025-04-10',
    status: 'normal',
    lastMaintenance: '2026-04-01',
    location: '力量训练区',
    quantity: 3,
  },
  {
    id: 5,
    name: '划船机',
    category: '有氧器械',
    brand: 'Concept2',
    purchaseDate: '2025-09-01',
    status: 'maintenance',
    lastMaintenance: '2026-02-10',
    location: '有氧运动区',
    quantity: 3,
  },
  {
    id: 6,
    name: '哑铃套装',
    category: '自由器械',
    brand: 'Rogue',
    purchaseDate: '2025-03-15',
    status: 'normal',
    lastMaintenance: '2026-05-01',
    location: '自由器械区',
    quantity: 10,
  },
  {
    id: 7,
    name: '龙门架',
    category: '力量器械',
    brand: 'Life Fitness',
    purchaseDate: '2025-07-20',
    status: 'normal',
    lastMaintenance: '2026-01-15',
    location: '力量训练区',
    quantity: 2,
  },
  {
    id: 8,
    name: '动感单车',
    category: '有氧器械',
    brand: 'Spinning',
    purchaseDate: '2025-10-01',
    status: 'scrapped',
    lastMaintenance: '2025-12-20',
    location: '有氧运动区',
    quantity: 5,
  },
]

export const equipment = reactive(loadData('equipment', defaults))

/* 获取器材总数（按数量累加） */
export function getEquipmentCount() {
  return equipment.reduce((sum, e) => sum + e.quantity, 0)
}
