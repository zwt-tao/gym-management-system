<template>
  <div class="page">
    <div class="page__toolbar">
      <h2 class="page__title">教练管理</h2>
      <div class="page__actions">
        <div class="search-box">
          <span class="search-box__icon">🔍</span>
          <input
            v-model="searchQuery"
            class="search-box__input"
            placeholder="搜索姓名或手机号..."
            @input="handleSearch"
          />
        </div>
        <button v-if="canCreate('coaches')" class="btn btn--primary" @click="openAddDialog">+ 新增教练</button>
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
            <th>姓名</th>
            <th>手机号</th>
            <th>性别</th>
            <th>擅长领域</th>
            <th>教龄(年)</th>
            <th>认证</th>
            <th>入职日期</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="paginatedList.length === 0">
            <td colspan="10" class="data-table__empty">暂无数据</td>
          </tr>
          <tr v-for="coach in paginatedList" :key="coach.id">
            <td>{{ coach.id }}</td>
            <td>
              <div class="user-cell user-cell--clickable" @click="goToDetail(coach.id)">
                <div class="user-cell__avatar">{{ coach.avatar }}</div>
                <span class="user-cell__name-link">{{ coach.name }}</span>
              </div>
            </td>
            <td>{{ coach.phone }}</td>
            <td>
              <span :class="['tag', coach.gender === 'male' ? 'tag--blue' : 'tag--pink']">
                {{ coach.gender === 'male' ? '男' : '女' }}
              </span>
            </td>
            <td>
              <div class="specialties">
                <span v-for="s in coach.specialties" :key="s" class="specialty-tag">{{ s }}</span>
              </div>
            </td>
            <td>{{ coach.experience }}</td>
            <td>{{ coach.certification }}</td>
            <td>{{ coach.joinDate }}</td>
            <td>
              <span :class="['tag', coach.status === 'active' ? 'tag--green' : 'tag--gray']">
                {{ coach.status === 'active' ? '在职' : '离职' }}
              </span>
            </td>
            <td>
              <div class="action-btns">
                <button class="action-btn action-btn--detail" @click="goToDetail(coach.id)">详情</button>
                <button v-if="canUpdate('coaches')" class="action-btn action-btn--edit" @click="openEditDialog(coach)">编辑</button>
                <button v-if="canDelete('coaches')" class="action-btn action-btn--delete" @click="handleDelete(coach)">删除</button>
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
        <h3 class="modal__title">{{ isEditing ? '编辑教练' : '新增教练' }}</h3>
        <form class="modal__form" @submit.prevent="handleSubmit">
          <div class="form-group">
            <label>姓名</label>
            <input v-model="form.name" type="text" required placeholder="请输入姓名" />
          </div>
          <div class="form-group">
            <label>手机号</label>
            <input v-model="form.phone" type="text" required placeholder="请输入手机号" />
          </div>
          <div class="form-group">
            <label>性别</label>
            <select v-model="form.gender">
              <option value="male">男</option>
              <option value="female">女</option>
            </select>
          </div>
          <div class="form-group">
            <label>擅长领域（用逗号分隔）</label>
            <input v-model="specialtiesInput" type="text" placeholder="如：增肌, 减脂, 瑜伽" />
          </div>
          <div class="form-group">
            <label>教龄（年）</label>
            <input v-model.number="form.experience" type="number" min="0" required />
          </div>
          <div class="form-group">
            <label>认证</label>
            <input v-model="form.certification" type="text" required placeholder="如：NSCA-CPT" />
          </div>
          <div class="form-group">
            <label>入职日期</label>
            <input v-model="form.joinDate" type="date" required />
          </div>
          <div class="form-group">
            <label>状态</label>
            <select v-model="form.status">
              <option value="active">在职</option>
              <option value="inactive">离职</option>
            </select>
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
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getCoaches, createCoach, updateCoach, deleteCoach } from '@/api/coaches'
import { addActivity } from '@/api/activities'
import { useCrud } from '@/composables/useCrud'
import { canCreate, canUpdate, canDelete } from '@/utils/permissions'

const router = useRouter()
const specialtiesInput = ref('')

const {
  searchQuery, currentPage, totalPages, paginatedList,
  dialogVisible, isEditing, editingId, form,
  loading, error,
  handleSearch, openAddDialog: _openAdd, openEditDialog: _openEdit, closeDialog,
  addItem, updateItem, deleteItem,
} = useCrud({
  getAll: () => getCoaches(),
  create: (data) => createCoach(data),
  update: (id, data) => updateCoach(id, data),
  delete: (id) => deleteCoach(id),
}, {
  filter(item, q) {
    return item.name.toLowerCase().includes(q) || item.phone.includes(q)
  },
  getDefaultForm() {
    return { name: '', phone: '', gender: 'male', specialties: [], experience: 0, certification: '', joinDate: '', status: 'active' }
  },
})

function goToDetail(id) {
  router.push(`/coaches/${id}`)
}

/* 包装 openAddDialog — 额外处理 specialtiesInput */
function openAddDialog() {
  _openAdd()
  specialtiesInput.value = ''
}

/* 包装 openEditDialog — 额外处理 specialtiesInput */
function openEditDialog(coach) {
  _openEdit(coach)
  specialtiesInput.value = coach.specialties.join(', ')
}

async function handleSubmit() {
  const f = { ...form.value, specialties: specialtiesInput.value.split(/[,，]/).map((s) => s.trim()).filter(Boolean) }
  let result
  if (isEditing.value) {
    result = await updateItem(editingId.value, { ...f, avatar: f.name.charAt(0) })
    if (result) addActivity('coach', `教练「${f.name}」信息已更新`, '🏋️')
  } else {
    result = await addItem({ ...f, avatar: f.name.charAt(0) })
    if (result) addActivity('coach', `新教练「${f.name}」加入团队`, '🏋️')
  }
  if (result) closeDialog()
}

async function handleDelete(coach) {
  const removed = await deleteItem(coach)
  if (removed) {
    addActivity('coach', `教练「${removed.name}」已从团队中移除`, '🏋️')
  }
}
</script>

<style scoped>
/* 教练特有：头像用紫色系 */
.user-cell__avatar {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
}

/* 擅长领域标签 */
.specialties { display: flex; flex-wrap: wrap; gap: 4px; }
.specialty-tag { display: inline-block; padding: 2px 8px; background: #fef3c7; color: #92400e; border-radius: 4px; font-size: 12px; }
</style>
