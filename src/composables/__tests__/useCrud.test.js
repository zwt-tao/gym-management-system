import { describe, it, expect, vi } from 'vitest'
import { useCrud } from '@/composables/useCrud'

/*
  单元测试：useCrud 通用逻辑

  useCrud 封装了列表页的搜索 + 分页 + 增删改逻辑，
  通过 mock API 来测试核心数据流，不依赖真实后端。
*/

// 创建 mock API
function createMockApi(initialData) {
  const data = [...initialData]
  let nextId = data.length + 1

  return {
    getAll: vi.fn(async () => [...data]),
    create: vi.fn(async (item) => {
      const newItem = { id: nextId++, ...item }
      data.push(newItem)
      return newItem
    }),
    update: vi.fn(async (id, updates) => {
      const idx = data.findIndex((i) => i.id === id)
      if (idx !== -1) {
        data[idx] = { ...data[idx], ...updates }
        return data[idx]
      }
      throw new Error('Not found')
    }),
    delete: vi.fn(async (id) => {
      const idx = data.findIndex((i) => i.id === id)
      if (idx !== -1) data.splice(idx, 1)
    }),
  }
}

describe('useCrud', () => {
  const mockMembers = [
    { id: 1, name: '张三', phone: '13800000001' },
    { id: 2, name: '李四', phone: '13800000002' },
    { id: 3, name: '王五', phone: '13800000003' },
  ]

  it('初始化时自动加载数据', async () => {
    const api = createMockApi(mockMembers)
    const crud = useCrud(api, { filter: (item, q) => item.name.includes(q) })

    // 等待异步数据加载
    await vi.waitFor(() => {
      expect(crud.list.value).toHaveLength(3)
    })
  })

  it('搜索过滤符合条件的数据', async () => {
    const api = createMockApi(mockMembers)
    const crud = useCrud(api, { filter: (item, q) => item.name.includes(q) })

    await vi.waitFor(() => expect(crud.list.value).toHaveLength(3))

    crud.searchQuery.value = '张'
    crud.handleSearch()

    expect(crud.filteredList.value).toHaveLength(1)
    expect(crud.filteredList.value[0].name).toBe('张三')
  })

  it('分页正确切分数据（pageSize=2）', async () => {
    const api = createMockApi(mockMembers)
    const crud = useCrud(api, { filter: (item, q) => item.name.includes(q), pageSize: 2 })

    await vi.waitFor(() => expect(crud.list.value).toHaveLength(3))

    expect(crud.totalPages.value).toBe(2)
    expect(crud.paginatedList.value).toHaveLength(2)  // 第 1 页 2 条

    crud.currentPage.value = 2
    expect(crud.paginatedList.value).toHaveLength(1)  // 第 2 页 1 条
  })

  it('搜索后重置页码为 1', async () => {
    const api = createMockApi(mockMembers)
    const crud = useCrud(api, { filter: (item, q) => item.name.includes(q), pageSize: 2 })

    await vi.waitFor(() => expect(crud.list.value).toHaveLength(3))

    crud.currentPage.value = 2
    crud.searchQuery.value = '张'
    crud.handleSearch()
    expect(crud.currentPage.value).toBe(1)
  })

  it('新增项追加到列表中', async () => {
    const api = createMockApi(mockMembers)
    const crud = useCrud(api, { pageSize: 8 })

    await vi.waitFor(() => expect(crud.list.value).toHaveLength(3))

    await crud.addItem({ name: '赵六', phone: '13800000004' })
    expect(crud.list.value).toHaveLength(4)
    expect(api.create).toHaveBeenCalledTimes(1)
  })

  it('更新项替换列表中的旧数据', async () => {
    const api = createMockApi(mockMembers)
    const crud = useCrud(api, { pageSize: 8 })

    await vi.waitFor(() => expect(crud.list.value).toHaveLength(3))

    await crud.updateItem(1, { name: '张三丰' })
    const updated = crud.list.value.find((i) => i.id === 1)
    expect(updated.name).toBe('张三丰')
  })

  it('弹窗状态管理正确', () => {
    const api = createMockApi([])
    const crud = useCrud(api, {
      getDefaultForm: () => ({ name: '', phone: '' }),
    })

    // 新增弹窗
    crud.openAddDialog()
    expect(crud.dialogVisible.value).toBe(true)
    expect(crud.isEditing.value).toBe(false)

    // 关闭
    crud.closeDialog()
    expect(crud.dialogVisible.value).toBe(false)

    // 编辑弹窗
    crud.openEditDialog({ id: 1, name: 'test', phone: '123' })
    expect(crud.dialogVisible.value).toBe(true)
    expect(crud.isEditing.value).toBe(true)
    expect(crud.editingId.value).toBe(1)
  })
})
