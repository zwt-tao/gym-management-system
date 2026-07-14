import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/types/api'

/*
  角色-路由映射：定义每种角色能访问的页面
  用于路由守卫 + 侧边栏菜单过滤
*/
const roleRoutes: Record<UserRole, string[]> = {
  super_admin: [
    'dashboard',
    'members',
    'coaches',
    'courses',
    'equipment',
    'attendance',
    'settings',
    'reports',
    'schedule',
  ],
  coach: ['dashboard', 'members', 'courses', 'attendance', 'settings', 'schedule'],
  staff: [
    'dashboard',
    'members',
    'courses',
    'equipment',
    'attendance',
    'settings',
    'reports',
    'schedule',
  ],
}

/*
  角色-操作映射：定义每种角色在每个模块能执行的操作
  create = 新增实体, update = 编辑实体信息, delete = 删除实体
  enroll = 管理学院报名（教练专属权限）
  read   = 查看（隐式，能访问路由就能查看）
*/
type Action = 'create' | 'update' | 'delete' | 'enroll'

const roleActions: Record<UserRole, Record<string, Action[]>> = {
  super_admin: {
    members: ['create', 'update', 'delete'],
    coaches: ['create', 'update', 'delete'],
    courses: ['create', 'update', 'delete', 'enroll'],
    equipment: ['create', 'update', 'delete'],
    attendance: ['create', 'update'],
  },
  coach: {
    members: [],
    courses: ['enroll'],
    equipment: [],
    attendance: [],
  },
  staff: {
    members: ['create', 'update'],
    coaches: [],
    courses: [],
    equipment: [],
    attendance: ['create', 'update'],
  },
}

const roleLabels: Record<UserRole, string> = {
  super_admin: '超级管理员',
  coach: '教练',
  staff: '前台员工',
}

/* 获取当前角色（双重保障：优先 store，回退到 localStorage） */
function getRole(): string {
  try {
    const store = useAuthStore()
    if (store.userRole) return store.userRole
  } catch {
    // store 不可用时（极少见的初始化竞态），直接从 localStorage 读取
  }
  // 回退方案：直接从 localStorage 解析角色
  try {
    const raw = localStorage.getItem('userInfo')
    if (raw) {
      const parsed = JSON.parse(raw)
      return parsed?.role || ''
    }
  } catch {
    // localStorage 数据损坏，忽略
  }
  return ''
}

/* 检查当前角色能否访问某个路径 */
export function canAccessRoute(path: string): boolean {
  const role = getRole()
  if (!role) return false
  // 去掉开头的 / 后取第一段作为模块名
  const segment = path.replace(/^\//, '').split('/')[0]
  return (roleRoutes[role as UserRole] || []).includes(segment)
}

/* 检查当前角色能否在某个模块执行某个操作 */
export function canDo(module: string, action: Action): boolean {
  const role = getRole()
  return (roleActions[role as UserRole]?.[module] || []).includes(action)
}

/* 快捷方法 */
export function canCreate(module: string): boolean {
  return canDo(module, 'create')
}
export function canUpdate(module: string): boolean {
  return canDo(module, 'update')
}
export function canDelete(module: string): boolean {
  return canDo(module, 'delete')
}
export function canEnroll(module: string): boolean {
  return canDo(module, 'enroll')
}

export interface NavItem {
  path: string
  icon: string
  label: string
  key: string
}

/* 角色能看到的导航菜单项 */
export function getNavItems(): NavItem[] {
  const role = getRole()
  const allowed = roleRoutes[role as UserRole] || []

  const allItems: NavItem[] = [
    { path: '/dashboard', icon: '📊', label: '仪表盘', key: 'dashboard' },
    { path: '/members', icon: '👤', label: '会员管理', key: 'members' },
    { path: '/coaches', icon: '🏋️', label: '教练管理', key: 'coaches' },
    { path: '/courses', icon: '📚', label: '课程管理', key: 'courses' },
    { path: '/schedule', icon: '📅', label: '排课日历', key: 'schedule' },
    { path: '/equipment', icon: '🔧', label: '器材管理', key: 'equipment' },
    { path: '/attendance', icon: '✅', label: '签到管理', key: 'attendance' },
    { path: '/reports', icon: '📋', label: '导出报表', key: 'reports' },
    { path: '/settings', icon: '⚙️', label: '系统设置', key: 'settings' },
  ]

  return allItems.filter((item) => allowed.includes(item.key))
}

/* 角色中文名 */
export function roleLabel(role: UserRole | string): string {
  return roleLabels[role as UserRole] || role
}
