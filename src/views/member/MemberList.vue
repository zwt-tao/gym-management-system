<template>
  <div class="page">
    <!-- 顶部操作栏 -->
    <div class="page__toolbar">
      <h2 class="page__title">会员管理</h2>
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
        <button v-if="canCreate('members')" class="btn btn--primary" @click="openAddDialog">+ 新增会员</button>
      </div>
    </div>

    <!-- 加载 / 错误状态 -->
    <div v-if="loading" class="empty-hint">加载中...</div>
    <div v-else-if="error" class="empty-hint" style="color:#ef4444">{{ error }}</div>

    <!-- 数据表格 -->
    <div v-else class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>姓名</th>
            <th>手机号</th>
            <th>性别</th>
            <th>会员卡类型</th>
            <th>开卡日期</th>
            <th>到期日期</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredList.length === 0">
            <td colspan="9" class="data-table__empty">暂无数据</td>
          </tr>
          <tr v-for="member in paginatedList" :key="member.id">
            <td>{{ member.id }}</td>
            <td>
              <div class="user-cell user-cell--clickable" @click="goToDetail(member.id)">
                <div class="user-cell__avatar">{{ member.avatar }}</div>
                <span class="user-cell__name-link">{{ member.name }}</span>
              </div>
            </td>
            <td>{{ member.phone }}</td>
            <td>
              <span :class="['tag', member.gender === 'male' ? 'tag--blue' : 'tag--pink']">
                {{ member.gender === 'male' ? '男' : '女' }}
              </span>
            </td>
            <td>{{ member.membershipType }}</td>
            <td>{{ member.startDate }}</td>
            <td>{{ member.endDate }}</td>
            <td>
              <span :class="['tag', member.status === 'active' ? 'tag--green' : 'tag--gray']">
                {{ member.status === 'active' ? '有效' : '已过期' }}
              </span>
            </td>
            <td>
              <div class="action-btns">
                <button class="action-btn action-btn--detail" @click="goToDetail(member.id)">详情</button>
                <button v-if="canUpdate('members')" class="action-btn action-btn--edit" @click="openEditDialog(member)">编辑</button>
                <button v-if="canDelete('members')" class="action-btn action-btn--delete" @click="handleDelete(member)">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div class="pagination" v-if="totalPages > 1">
      <button :disabled="currentPage === 1" @click="currentPage--">上一页</button>
      <span class="pagination__info">{{ currentPage }} / {{ totalPages }}</span>
      <button :disabled="currentPage === totalPages" @click="currentPage++">下一页</button>
    </div>

    <!-- 新增/编辑弹窗 -->
    <div class="modal-overlay" v-if="dialogVisible" @click.self="closeDialog">
      <div class="modal">
        <h3 class="modal__title">{{ isEditing ? '编辑会员' : '新增会员' }}</h3>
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
            <label>会员卡类型</label>
            <select v-model="form.membershipType">
              <option value="月卡">月卡</option>
              <option value="季卡">季卡</option>
              <option value="年卡">年卡</option>
            </select>
          </div>
          <div class="form-group">
            <label>开卡日期</label>
            <input v-model="form.startDate" type="date" required />
          </div>
          <div class="form-group">
            <label>到期日期</label>
            <input v-model="form.endDate" type="date" required />
          </div>
          <div class="form-group">
            <label>状态</label>
            <select v-model="form.status">
              <option value="active">有效</option>
              <option value="expired">已过期</option>
            </select>
          </div>
          <div class="modal__btns">
            <button type="button" class="btn btn--secondary" @click="closeDialog">取消</button>
            <button type="submit" class="btn btn--primary" :disabled="loading">{{ isEditing ? '保存修改' : '确认新增' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { getMembers, createMember, updateMember, deleteMember } from '@/api/members'
import { addActivity } from '@/api/activities'
import { useCrud } from '@/composables/useCrud'
import { canCreate, canUpdate, canDelete } from '@/utils/permissions'
import { toast } from '@/composables/useToast'
import { validatePhone, validateDateRange, validateRequired } from '@/utils/validators'

const router = useRouter()

const {
  searchQuery, filteredList, currentPage, totalPages, paginatedList,
  dialogVisible, isEditing, editingId, form,
  loading, error,
  handleSearch, openAddDialog, openEditDialog, closeDialog,
  addItem, updateItem, deleteItem,
} = useCrud({
  getAll: () => getMembers(),
  create: (data) => createMember(data),
  update: (id, data) => updateMember(id, data),
  delete: (id) => deleteMember(id),
}, {
  filter(item, q) {
    return item.name.toLowerCase().includes(q) || item.phone.includes(q)
  },
  getDefaultForm() {
    return { name: '', phone: '', gender: 'male', membershipType: '月卡', startDate: '', endDate: '', status: 'active' }
  },
})

function goToDetail(id) {
  router.push(`/members/${id}`)
}

async function handleSubmit() {
  const f = form.value

  // 表单校验
  const requiredCheck = validateRequired(f, [
    { key: 'name', label: '姓名' },
    { key: 'phone', label: '手机号' },
    { key: 'startDate', label: '开卡日期' },
    { key: 'endDate', label: '到期日期' },
  ])
  if (!requiredCheck.valid) { toast.warning(requiredCheck.message); return }

  const phoneCheck = validatePhone(f.phone)
  if (!phoneCheck.valid) { toast.warning(phoneCheck.message); return }

  const dateCheck = validateDateRange(f.startDate, f.endDate)
  if (!dateCheck.valid) { toast.warning(dateCheck.message); return }

  let result
  if (isEditing.value) {
    result = await updateItem(editingId.value, { ...f, avatar: f.name.charAt(0) })
    if (result) addActivity('member', `会员「${f.name}」信息已更新`, '👤')
  } else {
    result = await addItem({ ...f, joinDate: f.startDate, avatar: f.name.charAt(0) })
    if (result) addActivity('member', `新增会员「${f.name}」，办理了${f.membershipType}`, '👤')
  }
  if (result) closeDialog()
}

async function handleDelete(member) {
  const removed = await deleteItem(member)
  if (removed) {
    addActivity('member', `会员「${removed.name}」已被删除`, '👤')
  }
}
</script>

<style scoped>
/* 会员特有：头像用橙色系渐变（覆盖全局 .user-cell__avatar 的默认背景） */
.user-cell__avatar {
  background: linear-gradient(135deg, #f97316, #fb923c);
}
</style>
