import { ref, computed } from 'vue'
import { saveData } from '@/utils/storage'

/*
  封装 CRUD 列表页的通用逻辑：搜索 + 分页 + 弹窗 + 增删改

  四个管理模块（会员/教练/课程/器材）使用完全一致的数据操作模式，
  把通用逻辑抽取出来避免在四个文件中重复写同样的代码。

  用法：
  const crud = useCrud(dataArray, {
    filter(item, query) { ... },
    getDefaultForm() { return { ... } },
    pageSize: 8,
    storageKey: 'members',   // 可选，传入后自动把增删改结果持久化到 localStorage
  })
  // 各页面在 handleSubmit/handleDelete 中自行调用 addActivity 记录日志

  返回值包含所有响应式状态（直接使用，不需要 .value 访问模板外），
  以及方法（addItem/updateItem/deleteItem 直接操作 reactive 数组）。
*/

export function useCrud(dataArray, config = {}) {
  const {
    filter: filterFn,
    getDefaultForm,
    pageSize = 8,
    storageKey,           // 新增：传入后自动把数据持久化到 localStorage
  } = config

  /* 内部辅助：如果配置了 storageKey，就把当前数据写入 localStorage */
  function _save() {
    if (storageKey) {
      saveData(storageKey, dataArray)
    }
  }

  // ===== 搜索 =====
  const searchQuery = ref('')

  const filteredList = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    if (!q) return dataArray
    return dataArray.filter((item) => filterFn(item, q))
  })

  // ===== 分页 =====
  const currentPage = ref(1)
  const totalPages = computed(() => Math.ceil(filteredList.value.length / pageSize) || 1)
  const paginatedList = computed(() => {
    const start = (currentPage.value - 1) * pageSize
    return filteredList.value.slice(start, start + pageSize)
  })

  function handleSearch() {
    currentPage.value = 1
  }

  // ===== 弹窗 =====
  const dialogVisible = ref(false)
  const isEditing = ref(false)
  const editingId = ref(null)
  const form = ref(getDefaultForm ? getDefaultForm() : {})

  function openAddDialog() {
    isEditing.value = false
    editingId.value = null
    form.value = getDefaultForm ? getDefaultForm() : {}
    dialogVisible.value = true
  }

  function openEditDialog(item) {
    isEditing.value = true
    editingId.value = item.id
    form.value = { ...item }
    dialogVisible.value = true
  }

  function closeDialog() {
    dialogVisible.value = false
  }

  // ===== 数据操作 =====

  /* 生成自增 ID */
  function _nextId() {
    return dataArray.length > 0 ? Math.max(...dataArray.map((i) => i.id)) + 1 : 1
  }

  /* 新增 */
  function addItem(data) {
    const item = { id: _nextId(), ...data }
    dataArray.push(item)
    _save()    // 数据变更后立即写入 localStorage
    return item
  }

  /* 更新（浅合并） */
  function updateItem(id, data) {
    const idx = dataArray.findIndex((item) => item.id === id)
    if (idx === -1) return null
    dataArray[idx] = { ...dataArray[idx], ...data }
    _save()    // 数据变更后立即写入 localStorage
    return dataArray[idx]
  }

  /* 删除（含确认弹窗和分页越界处理） */
  function deleteItem(item, nameField = 'name') {
    const name = item[nameField]
    if (!confirm(`确定要删除「${name}」吗？此操作不可撤销。`)) return null

    const idx = dataArray.findIndex((i) => i.id === item.id)
    if (idx === -1) return null

    const removed = dataArray[idx]
    dataArray.splice(idx, 1)
    _save()    // 数据变更后立即写入 localStorage

    // 当前页最后一条被删，回到上一页
    if (paginatedList.value.length === 0 && currentPage.value > 1) {
      currentPage.value--
    }

    return removed
  }

  return {
    // 状态
    searchQuery,
    filteredList,
    currentPage,
    totalPages,
    paginatedList,
    dialogVisible,
    isEditing,
    editingId,
    form,
    // 方法
    handleSearch,
    openAddDialog,
    openEditDialog,
    closeDialog,
    addItem,
    updateItem,
    deleteItem,
  }
}
