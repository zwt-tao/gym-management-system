import { ref, computed, type Ref, type ComputedRef } from 'vue'
import type { CrudApi, CrudConfig } from '@/types/api'

/*
  封装 CRUD 列表页的通用逻辑：异步 API + 搜索 + 分页 + 弹窗 + 增删改

  泛型 T：实体类型（Member / Coach / Course / Equipment），
  调用方通过 useCrud<Member>(api, config) 获得完整类型推断。

  用法：
  const crud = useCrud<Member>({
    getAll: getMembers,
    create: createMember,
    update: updateMember,
    delete: deleteMember,
  }, {
    filter(item, q) { return item.name.includes(q) },
    getDefaultForm() { return { name: '', phone: '' } },
  })
*/

export interface UseCrudReturn<T> {
  // 状态
  list: Ref<T[]>
  loading: Ref<boolean>
  error: Ref<string>
  searchQuery: Ref<string>
  filteredList: ComputedRef<T[]>
  currentPage: Ref<number>
  totalPages: ComputedRef<number>
  paginatedList: ComputedRef<T[]>
  dialogVisible: Ref<boolean>
  isEditing: Ref<boolean>
  editingId: Ref<number | null>
  form: Ref<Partial<T>>
  // 方法
  handleSearch: () => void
  fetchData: () => Promise<void>
  openAddDialog: () => void
  openEditDialog: (item: T) => void
  closeDialog: () => void
  addItem: (data: Partial<T>) => Promise<T | null>
  updateItem: (id: number, data: Partial<T>) => Promise<T | null>
  deleteItem: (item: T, nameField?: string) => Promise<T | null>
}

export function useCrud<T extends { id: number }>(
  api: CrudApi<T>,
  config: CrudConfig<T> = {},
): UseCrudReturn<T> {
  const {
    filter: filterFn,
    getDefaultForm,
    pageSize = 8,
  } = config

  // ===== 数据状态 =====
  const list = ref<T[]>([]) as Ref<T[]>
  const loading = ref(false)
  const error = ref('')

  // ===== 搜索 =====
  const searchQuery = ref('')

  const filteredList = computed<T[]>(() => {
    const q = searchQuery.value.trim().toLowerCase()
    if (!q || !filterFn) return list.value
    return list.value.filter((item: T) => filterFn(item, q))
  })

  // ===== 分页 =====
  const currentPage = ref(1)
  const totalPages = computed(() => Math.ceil(filteredList.value.length / pageSize) || 1)
  const paginatedList = computed<T[]>(() => {
    const start = (currentPage.value - 1) * pageSize
    return filteredList.value.slice(start, start + pageSize)
  })

  function handleSearch(): void {
    currentPage.value = 1
  }

  // ===== 弹窗 =====
  const dialogVisible = ref(false)
  const isEditing = ref(false)
  const editingId = ref<number | null>(null)
  const form = ref<Partial<T>>(getDefaultForm ? (getDefaultForm() as Partial<T>) : ({} as Partial<T>))

  function openAddDialog(): void {
    isEditing.value = false
    editingId.value = null
    form.value = getDefaultForm ? getDefaultForm() : {}
    dialogVisible.value = true
  }

  function openEditDialog(item: T): void {
    isEditing.value = true
    editingId.value = item.id
    form.value = { ...item }
    dialogVisible.value = true
  }

  function closeDialog(): void {
    dialogVisible.value = false
  }

  // ===== 异步数据操作 =====

  /* 从后端拉取全量数据 */
  async function fetchData(): Promise<void> {
    loading.value = true
    error.value = ''
    try {
      list.value = await api.getAll()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } }; message?: string })?.response
        ?.data?.error
      error.value = msg || (err as Error).message || '加载数据失败'
      list.value = []
    } finally {
      loading.value = false
    }
  }

  /* 新增 */
  async function addItem(data: Partial<T>): Promise<T | null> {
    loading.value = true
    error.value = ''
    try {
      const newItem = await api.create(data)
      list.value.push(newItem)
      return newItem
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } }; message?: string })?.response
        ?.data?.error
      error.value = msg || (err as Error).message || '新增失败'
      return null
    } finally {
      loading.value = false
    }
  }

  /* 更新（后端返回完整对象，直接替换） */
  async function updateItem(id: number, data: Partial<T>): Promise<T | null> {
    loading.value = true
    error.value = ''
    try {
      const updated = await api.update(id, data)
      const idx = list.value.findIndex((item: T) => item.id === id)
      if (idx !== -1) list.value[idx] = updated
      return updated
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } }; message?: string })?.response
        ?.data?.error
      error.value = msg || (err as Error).message || '更新失败'
      return null
    } finally {
      loading.value = false
    }
  }

  /* 删除（含确认弹窗和分页越界处理） */
  async function deleteItem(item: T, nameField = 'name'): Promise<T | null> {
    const name = (item as Record<string, unknown>)[nameField]
    if (!confirm(`确定要删除「${name}」吗？此操作不可撤销。`)) return null

    loading.value = true
    error.value = ''
    try {
      await api.delete(item.id)
      const idx = list.value.findIndex((i: T) => i.id === item.id)
      const removed = list.value[idx]
      list.value.splice(idx, 1)

      // 当前页最后一条被删，回到上一页
      if (paginatedList.value.length === 0 && currentPage.value > 1) {
        currentPage.value--
      }

      return removed
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } }; message?: string })?.response
        ?.data?.error
      error.value = msg || (err as Error).message || '删除失败'
      return null
    } finally {
      loading.value = false
    }
  }

  // 初始化时自动拉取数据
  fetchData()

  return {
    // 状态
    list,
    loading,
    error,
    searchQuery,
    filteredList,
    currentPage,
    totalPages,
    paginatedList,
    dialogVisible,
    isEditing,
    editingId,
    form: form as Ref<Partial<T>>,
    // 方法
    handleSearch,
    fetchData,
    openAddDialog,
    openEditDialog,
    closeDialog,
    addItem,
    updateItem,
    deleteItem,
  }
}
