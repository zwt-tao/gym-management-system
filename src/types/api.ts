/*
  健身房管理系统 — 数据类型定义

  这些接口描述了后端 JSON 文件存储中的数据结构，
  也对应前端 API 调用的返回类型。

  为什么单独放在 types/ 目录：
  - 多文件引用同一类型，避免重复定义
  - 后面如果切换到真实数据库（MySQL/MongoDB），类型定义改一处即可
*/

// ==================== 用户（认证） ====================

export interface User {
  id: number
  username: string
  password: string
  nickname: string
  role: UserRole
  avatar: string
}

export type UserRole = 'super_admin' | 'coach' | 'staff'

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  userInfo: Omit<User, 'password'>
}

export interface RegisterRequest {
  username: string
  password: string
  nickname: string
}

// ==================== 会员 ====================

export interface Member {
  id: number
  name: string
  phone: string
  gender: 'male' | 'female'
  membershipType: MembershipType
  startDate: string // ISO date string
  endDate: string // ISO date string
  status: MemberStatus
  joinDate: string
  avatar: string
}

export type MembershipType = '月卡' | '季卡' | '半年卡' | '年卡'
export type MemberStatus = 'active' | 'expired' | 'frozen'

// ==================== 教练 ====================

export interface Coach {
  id: number
  name: string
  phone: string
  gender: 'male' | 'female'
  specialties: string[]
  experience: number // 教龄（年）
  certification: string
  status: CoachStatus
  joinDate: string
  avatar: string
}

export type CoachStatus = 'active' | 'inactive'

// ==================== 课程 ====================

export interface Course {
  id: number
  name: string
  coachId: number
  schedule: string // 如 "每周一、三、五 19:00-20:00"
  maxStudents: number
  enrolledCount: number
  difficulty: Difficulty
  price: number
  status: CourseStatus
  description: string
}

export type Difficulty = '初级' | '中级' | '高级'
export type CourseStatus = 'active' | 'inactive'

// ==================== 器材 ====================

export interface Equipment {
  id: number
  name: string
  category: string // 如 "有氧器械"、"力量器械"、"自由器械"
  brand: string
  purchaseDate: string
  status: EquipmentStatus
  lastMaintenance: string
  location: string
  quantity: number
}

export type EquipmentStatus = 'normal' | 'maintenance' | 'scrapped'

// ==================== 报名关系 ====================

export interface Enrollment {
  id: number
  memberId: number
  courseId: number
  enrollDate: string
}

// ==================== 签到 ====================

export interface Attendance {
  id: number
  memberId: number
  memberName: string
  date: string
  checkInTime: string
  checkOutTime: string | null
}

// ==================== 活动日志 ====================

export interface Activity {
  id: number
  type: ActivityType
  content: string
  time: string
  icon: string
}

export type ActivityType = 'member' | 'coach' | 'course' | 'equipment' | 'attendance' | 'system'

// ==================== 仪表盘 ====================

export interface DashboardStats {
  memberCount: number
  coachCount: number
  courseCount: number
  equipmentCount: number
  todayCheckins: number
}

// ==================== 通用 API 响应 ====================

export interface ApiError {
  error: string
}

// ==================== CRUD 操作类型（用于 useCrud 泛型） ====================

export interface CrudApi<T> {
  getAll: () => Promise<T[]>
  getById?: (id: number) => Promise<T>
  create: (data: Partial<T>) => Promise<T>
  update: (id: number, data: Partial<T>) => Promise<T>
  delete: (id: number) => Promise<void | T>
}

export interface CrudConfig<T> {
  filter?: (item: T, query: string) => boolean
  getDefaultForm?: () => Partial<T>
  pageSize?: number
}
