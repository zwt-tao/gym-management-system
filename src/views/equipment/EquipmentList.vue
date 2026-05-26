<template>
  <div class="page">
    <div class="page__toolbar">
      <h2 class="page__title">器材管理</h2>
      <div class="page__actions">
        <div class="search-box">
          <span class="search-box__icon">🔍</span>
          <input
            v-model="searchQuery"
            class="search-box__input"
            placeholder="搜索器材名称或品牌..."
            @input="currentPage = 1"
          />
        </div>
        <button class="btn btn--primary" @click="openAddDialog">+ 新增器材</button>
      </div>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>器材名称</th>
            <th>类别</th>
            <th>品牌</th>
            <th>数量</th>
            <th>购入日期</th>
            <th>最近维护</th>
            <th>存放位置</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="paginatedList.length === 0">
            <td colspan="10" class="data-table__empty">暂无数据</td>
          </tr>
          <tr v-for="item in paginatedList" :key="item.id">
            <td>{{ item.id }}</td>
            <td class="name-cell">{{ item.name }}</td>
            <td><span class="category-tag">{{ item.category }}</span></td>
            <td>{{ item.brand }}</td>
            <td>{{ item.quantity }}</td>
            <td>{{ item.purchaseDate }}</td>
            <td>{{ item.lastMaintenance }}</td>
            <td>{{ item.location }}</td>
            <td>
              <span :class="['tag', statusTag(item.status)]">
                {{ statusLabel(item.status) }}
              </span>
            </td>
            <td>
              <div class="action-btns">
                <button class="action-btn action-btn--edit" @click="openEditDialog(item)">编辑</button>
                <button class="action-btn action-btn--delete" @click="handleDelete(item)">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination" v-if="totalPages > 1">
      <button :disabled="currentPage === 1" @click="currentPage--">上一页</button>
      <span class="pagination__info">{{ currentPage }} / {{ totalPages }}</span>
      <button :disabled="currentPage === totalPages" @click="currentPage++">下一页</button>
    </div>

    <div class="modal-overlay" v-if="dialogVisible" @click.self="closeDialog">
      <div class="modal">
        <h3 class="modal__title">{{ isEditing ? '编辑器材' : '新增器材' }}</h3>
        <form class="modal__form" @submit.prevent="handleSubmit">
          <div class="form-group">
            <label>器材名称</label>
            <input v-model="form.name" type="text" required placeholder="请输入器材名称" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>类别</label>
              <select v-model="form.category">
                <option value="有氧器械">有氧器械</option>
                <option value="力量器械">力量器械</option>
                <option value="自由器械">自由器械</option>
              </select>
            </div>
            <div class="form-group">
              <label>品牌</label>
              <input v-model="form.brand" type="text" required placeholder="请输入品牌" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>数量</label>
              <input v-model.number="form.quantity" type="number" min="1" required />
            </div>
            <div class="form-group">
              <label>状态</label>
              <select v-model="form.status">
                <option value="normal">正常</option>
                <option value="maintenance">维护中</option>
                <option value="scrapped">已报废</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>购入日期</label>
            <input v-model="form.purchaseDate" type="date" required />
          </div>
          <div class="form-group">
            <label>最近维护日期</label>
            <input v-model="form.lastMaintenance" type="date" required />
          </div>
          <div class="form-group">
            <label>存放位置</label>
            <input v-model="form.location" type="text" required placeholder="如：有氧运动区" />
          </div>
          <div class="modal__btns">
            <button type="button" class="btn btn--secondary" @click="closeDialog">取消</button>
            <button type="submit" class="btn btn--primary">{{ isEditing ? '保存修改' : '确认新增' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { equipment } from '@/mock/equipment'
import { addActivity } from '@/mock/activities'

const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = 8
const dialogVisible = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const defaultForm = () => ({
  name: '', category: '有氧器械', brand: '', quantity: 1,
  purchaseDate: '', lastMaintenance: '', location: '', status: 'normal',
})
const form = ref(defaultForm())

const filteredList = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return equipment
  return equipment.filter(
    (e) => e.name.toLowerCase().includes(q) || e.brand.toLowerCase().includes(q)
  )
})

const totalPages = computed(() => Math.ceil(filteredList.value.length / pageSize) || 1)

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredList.value.slice(start, start + pageSize)
})

function statusTag(status) {
  if (status === 'normal') return 'tag--green'
  if (status === 'maintenance') return 'tag--orange'
  return 'tag--red'
}

function statusLabel(status) {
  if (status === 'normal') return '正常'
  if (status === 'maintenance') return '维护中'
  return '已报废'
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  form.value = defaultForm()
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

function handleSubmit() {
  if (isEditing.value) {
    const idx = equipment.findIndex((e) => e.id === editingId.value)
    if (idx !== -1) {
      equipment[idx] = { ...equipment[idx], ...form.value }
      addActivity('equipment', `器材「${form.value.name}」信息已更新`, '🔧')
    }
  } else {
    const newId = equipment.length > 0 ? Math.max(...equipment.map((e) => e.id)) + 1 : 1
    equipment.push({ id: newId, ...form.value })
    addActivity('equipment', `新器材「${form.value.name}」已入库（${form.value.quantity}台）`, '🔧')
  }
  closeDialog()
}

function handleDelete(item) {
  if (!confirm(`确定要删除器材「${item.name}」吗？此操作不可撤销。`)) return
  const idx = equipment.findIndex((e) => e.id === item.id)
  if (idx !== -1) {
    const name = equipment[idx].name
    equipment.splice(idx, 1)
    addActivity('equipment', `器材「${name}」已移除`, '🔧')
  }
  if (paginatedList.value.length === 0 && currentPage.value > 1) currentPage.value--
}
</script>

<style scoped>
.page { max-width: 1200px; }
.page__toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
.page__title { font-size: 22px; font-weight: 600; color: var(--text-primary); }
.page__actions { display: flex; gap: 12px; align-items: center; }

.search-box { position: relative; }
.search-box__icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 14px; }
.search-box__input { height: 38px; padding: 0 12px 0 36px; border: 1px solid var(--border-color); border-radius: var(--radius-sm); font-size: 14px; outline: none; width: 240px; transition: border-color var(--transition-fast); }
.search-box__input:focus { border-color: var(--color-primary); }

.btn { height: 38px; padding: 0 20px; border: none; border-radius: var(--radius-sm); font-size: 14px; font-weight: 500; cursor: pointer; transition: all var(--transition-fast); }
.btn--primary { background: var(--color-primary); color: #fff; }
.btn--primary:hover { background: var(--color-primary-hover); }
.btn--secondary { background: var(--border-color); color: var(--text-primary); }
.btn--secondary:hover { background: #d1d5db; }

.table-card { background: var(--card-bg); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); overflow: hidden; }
.data-table { width: 100%; border-collapse: collapse; }
.data-table th, .data-table td { padding: 14px 16px; text-align: left; font-size: 14px; border-bottom: 1px solid var(--border-color); }
.data-table th { background: #f9fafb; font-weight: 600; color: var(--text-secondary); font-size: 13px; white-space: nowrap; }
.data-table tbody tr:hover { background: #fafbfc; }
.data-table__empty { text-align: center; color: var(--text-muted); padding: 40px !important; }

.name-cell { font-weight: 500; }

.category-tag { display: inline-block; padding: 2px 10px; background: #eff6ff; color: #2563eb; border-radius: 4px; font-size: 12px; font-weight: 500; }

.tag { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
.tag--green { background: #ecfdf5; color: #059669; }
.tag--orange { background: #fff7ed; color: #ea580c; }
.tag--red { background: #fef2f2; color: #dc2626; }

.action-btns { display: flex; gap: 6px; }
.action-btn { padding: 4px 12px; border: none; border-radius: 4px; font-size: 13px; cursor: pointer; transition: opacity var(--transition-fast); }
.action-btn:hover { opacity: 0.8; }
.action-btn--edit { background: #eff6ff; color: #2563eb; }
.action-btn--delete { background: #fef2f2; color: #dc2626; }

.pagination { display: flex; justify-content: center; align-items: center; gap: 16px; margin-top: 20px; }
.pagination button { padding: 6px 16px; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--card-bg); cursor: pointer; font-size: 13px; }
.pagination button:disabled { opacity: 0.4; cursor: not-allowed; }
.pagination__info { font-size: 13px; color: var(--text-secondary); }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 200; }
.modal { background: var(--card-bg); border-radius: var(--radius-lg); padding: 32px; width: 520px; max-width: 92vw; max-height: 85vh; overflow-y: auto; box-shadow: var(--shadow-lg); }
.modal__title { font-size: 18px; font-weight: 600; margin-bottom: 24px; }
.modal__form { display: flex; flex-direction: column; gap: 16px; }
.form-group { display: flex; flex-direction: column; gap: 6px; flex: 1; }
.form-group label { font-size: 13px; font-weight: 500; color: var(--text-secondary); }
.form-group input, .form-group select { height: 40px; padding: 0 12px; border: 1px solid var(--border-color); border-radius: var(--radius-sm); font-size: 14px; outline: none; }
.form-group input:focus, .form-group select:focus { border-color: var(--color-primary); }
.form-row { display: flex; gap: 12px; }
.modal__btns { display: flex; gap: 12px; justify-content: flex-end; margin-top: 8px; }
</style>
