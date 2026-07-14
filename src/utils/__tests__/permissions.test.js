import { describe, it, expect, beforeEach, vi } from 'vitest'

/*
  单元测试：权限系统

  因为 permissions.js 依赖 Pinia store（useAuthStore）和 localStorage，
  测试中通过 mock 来隔离外部依赖，只测纯逻辑。
*/

// Mock Pinia store
vi.mock('@/stores/auth', () => ({
  useAuthStore: vi.fn(),
}))

// Mock localStorage
const localStorageMock = (() => {
  let store = {}
  return {
    getItem: vi.fn((key) => store[key] || null),
    setItem: vi.fn((key, value) => { store[key] = value }),
    removeItem: vi.fn((key) => { delete store[key] }),
  }
})()

vi.stubGlobal('localStorage', localStorageMock)

import { useAuthStore } from '@/stores/auth'

describe('权限系统', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.getItem.mockReturnValue(null)
  })

  function mockRole(role) {
    useAuthStore.mockReturnValue({
      userRole: role,
    })
  }

  it('超级管理员可以访问所有模块', async () => {
    mockRole('super_admin')
    const { canAccessRoute } = await import('@/utils/permissions')

    expect(canAccessRoute('/dashboard')).toBe(true)
    expect(canAccessRoute('/members')).toBe(true)
    expect(canAccessRoute('/coaches')).toBe(true)
    expect(canAccessRoute('/settings')).toBe(true)
  })

  it('教练不能访问教练管理和器材管理', async () => {
    mockRole('coach')
    const { canAccessRoute } = await import('@/utils/permissions')

    expect(canAccessRoute('/dashboard')).toBe(true)
    expect(canAccessRoute('/members')).toBe(true)
    expect(canAccessRoute('/coaches')).toBe(false)
    expect(canAccessRoute('/equipment')).toBe(false)
  })

  it('前台员工不能创建教练', async () => {
    mockRole('staff')
    const { canCreate } = await import('@/utils/permissions')

    expect(canCreate('members')).toBe(true)
    expect(canCreate('coaches')).toBe(false)
  })

  it('超级管理员可以在所有模块执行 CRUD', async () => {
    mockRole('super_admin')
    const { canCreate, canUpdate, canDelete } = await import('@/utils/permissions')

    expect(canCreate('members')).toBe(true)
    expect(canUpdate('members')).toBe(true)
    expect(canDelete('members')).toBe(true)

    expect(canCreate('coaches')).toBe(true)
    expect(canUpdate('coaches')).toBe(true)
    expect(canDelete('coaches')).toBe(true)
  })

  it('未登录用户不能访问任何受保护路由', async () => {
    mockRole('')
    const { canAccessRoute } = await import('@/utils/permissions')

    expect(canAccessRoute('/dashboard')).toBe(false)
  })

  it('角色中文名正确映射', async () => {
    const { roleLabel } = await import('@/utils/permissions')

    expect(roleLabel('super_admin')).toBe('超级管理员')
    expect(roleLabel('coach')).toBe('教练')
    expect(roleLabel('staff')).toBe('前台员工')
  })

  it('导航菜单根据角色过滤', async () => {
    mockRole('coach')
    const { getNavItems } = await import('@/utils/permissions')

    const items = getNavItems()
    const keys = items.map((i) => i.key)

    // 教练不具备的菜单
    expect(keys).not.toContain('coaches')
    expect(keys).not.toContain('equipment')

    // 教练具备的菜单
    expect(keys).toContain('dashboard')
    expect(keys).toContain('members')
    expect(keys).toContain('schedule')
  })
})
