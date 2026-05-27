import { reactive } from 'vue'
import { loadData } from '@/utils/storage'

/*
  课程 mock 数据 — 模拟数据库中的课程表
  coachId 关联 coaches 表中的教练
  数据优先从 localStorage 读取（持久化），首次访问时使用下面的默认数据
*/

const defaults = [
  {
    id: 1,
    name: '燃脂搏击操',
    coachId: 3,
    schedule: '每周一、三、五 19:00-20:00',
    maxStudents: 30,
    enrolledCount: 28,
    difficulty: '中级',
    price: 2000,
    status: 'active',
    description: '结合拳击、跆拳道等动作的高强度有氧课程',
  },
  {
    id: 2,
    name: '瑜伽入门',
    coachId: 2,
    schedule: '每周二、四、六 08:00-09:00',
    maxStudents: 25,
    enrolledCount: 18,
    difficulty: '初级',
    price: 1500,
    status: 'active',
    description: '适合零基础学员，从呼吸和基础体式开始',
  },
  {
    id: 3,
    name: '动感单车',
    coachId: 4,
    schedule: '每周一至周五 18:00-18:45',
    maxStudents: 20,
    enrolledCount: 20,
    difficulty: '初级',
    price: 1200,
    status: 'active',
    description: '沉浸式骑行体验，配合音乐节奏燃烧卡路里',
  },
  {
    id: 4,
    name: '高级力量训练',
    coachId: 1,
    schedule: '每周二、四 19:00-20:30',
    maxStudents: 15,
    enrolledCount: 10,
    difficulty: '高级',
    price: 2500,
    status: 'active',
    description: '针对有基础学员的力量提升课程',
  },
  {
    id: 5,
    name: '普拉提塑形',
    coachId: 2,
    schedule: '每周三、五 10:00-11:00',
    maxStudents: 20,
    enrolledCount: 14,
    difficulty: '中级',
    price: 1800,
    status: 'active',
    description: '核心肌群强化训练，改善体态和柔韧性',
  },
  {
    id: 6,
    name: '拳击基础',
    coachId: 3,
    schedule: '每周六 14:00-16:00',
    maxStudents: 20,
    enrolledCount: 7,
    difficulty: '初级',
    price: 1600,
    status: 'inactive',
    description: '基础拳击动作教学和实战对抗',
  },
]

export const courses = reactive(loadData('courses', defaults))

/* 获取课程总数 */
export function getCourseCount() {
  return courses.length
}
