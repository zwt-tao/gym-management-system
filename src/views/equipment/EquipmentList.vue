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
            @input="handleSearch"
          />
        </div>
        <button v-if="canCreate('equipment')" class="btn btn--primary" @click="openAddDialog">+ 新增器材</button>
      </div>
    </div>

    <!-- 加载 / 错误状态 -->
    <div v-if="loading" class="empty-hint">加载中...</div>
    <div v-else-if="error" class="empty-hint" style="color:#ef4444">{{ error }}</div>

    <div v-else class="table-card">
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
            <td class="name-cell name-cell--link" @click="goToDetail(item.id)">{{ item.name }}</td>
            <td><span class="category-tag">{{ item.category }}</span></td>
            <td>{{ item.brand }}</td>
            <td>{{ item.quantity }}</td>
            <td>{{ item.purchaseDate }}</td>
            <td>{{ item.lastMaintenance }}</td>
            <td>{{ item.location }}</td>
            <td>
              <span :class="['tag', equipmentStatusTag(item.status)]">
                {{ equipmentStatusLabel(item.status) }}
              </span>
            </td>
            <td>
              <div class="action-btns">
                <button v-if="canUpdate('equipment')" class="action-btn action-btn--edit" @click="openEditDialog(item)">编辑</button>
                <button v-if="canDelete('equipment')" class="action-btn action-btn--delete" @click="handleDelete(item)">删除</button>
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
import { useRouter } from 'vue-router'
import { getEquipment, createEquipment, updateEquipment, deleteEquipment } from '@/api/equipment'
import { addActivity } from '@/api/activities'
import { useCrud } from '@/composables/useCrud'
import { canCreate, canUpdate, canDelete } from '@/utils/permissions'

const router = useRouter()

const {
  searchQuery, currentPage, totalPages, paginatedList,
  dialogVisible, isEditing, editingId, form,
  loading, error,
  handleSearch, openAddDialog, openEditDialog, closeDialog,
  addItem, updateItem, deleteItem,
} = useCrud({
  getAll: () => getEquipment(),
  create: (data) => createEquipment(data),
  update: (id, data) => updateEquipment(id, data),
  delete: (id) => deleteEquipment(id),
}, {
  filter(item, q) {
    return item.name.toLowerCase().includes(q) || item.brand.toLowerCase().includes(q)
  },
  getDefaultForm() {
    return { name: '', category: '有氧器械', brand: '', quantity: 1, purchaseDate: '', lastMaintenance: '', location: '', status: 'normal' }
  },
})

function goToDetail(id) {
  router.push(`/equipment/${id}`)
}

import { equipmentStatusTag, equipmentStatusLabel } from '@/utils/helpers'

async function handleSubmit() {
  let result
  if (isEditing.value) {
    result = await updateItem(editingId.value, form.value)
    if (result) addActivity('equipment', `器材「${form.value.name}」信息已更新`, '🔧')
  } else {
    result = await addItem(form.value)
    if (result) addActivity('equipment', `新器材「${result.name}」已入库（${result.quantity}台）`, '🔧')
  }
  if (result) closeDialog()
}

async function handleDelete(item) {
  const removed = await deleteItem(item)
  if (removed) {
    addActivity('equipment', `器材「${removed.name}」已移除`, '🔧')
  }
}
</script>

<style scoped>
/* 器材特有样式 */
.name-cell { font-weight: 500; }
.name-cell--link { cursor: pointer; }
.name-cell--link:hover { color: var(--color-primary); }
.category-tag { display: inline-block; padding: 2px 10px; background: #eff6ff; color: #2563eb; border-radius: 4px; font-size: 12px; font-weight: 500; }
</style>
