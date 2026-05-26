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
        <button class="btn btn--primary" @click="openAddDialog">+ 新增会员</button>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="table-card">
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
                <button class="action-btn action-btn--edit" @click="openEditDialog(member)">编辑</button>
                <button class="action-btn action-btn--delete" @click="handleDelete(member)">删除</button>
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
            <button type="submit" class="btn btn--primary">{{ isEditing ? '保存修改' : '确认新增' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { members } from '@/mock/members'
import { addActivity } from '@/mock/activities'

const router = useRouter()
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = 8
const dialogVisible = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  name: '',
  phone: '',
  gender: 'male',
  membershipType: '月卡',
  startDate: '',
  endDate: '',
  status: 'active',
})

const filteredList = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return members
  return members.filter(
    (m) => m.name.toLowerCase().includes(q) || m.phone.includes(q)
  )
})

const totalPages = computed(() => Math.ceil(filteredList.value.length / pageSize) || 1)

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredList.value.slice(start, start + pageSize)
})

function goToDetail(id) {
  router.push(`/members/${id}`)
}

function handleSearch() {
  currentPage.value = 1
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  form.value = { name: '', phone: '', gender: 'male', membershipType: '月卡', startDate: '', endDate: '', status: 'active' }
  dialogVisible.value = true
}

function openEditDialog(member) {
  isEditing.value = true
  editingId.value = member.id
  form.value = { ...member }
  dialogVisible.value = true
}

function closeDialog() {
  dialogVisible.value = false
}

function handleSubmit() {
  const f = form.value
  if (isEditing.value) {
    const idx = members.findIndex((m) => m.id === editingId.value)
    if (idx !== -1) {
      members[idx] = { ...members[idx], ...f, avatar: f.name.charAt(0) }
      addActivity('member', `会员「${f.name}」信息已更新`, '👤')
    }
  } else {
    const newId = members.length > 0 ? Math.max(...members.map((m) => m.id)) + 1 : 1
    members.push({
      id: newId,
      ...f,
      joinDate: f.startDate,
      avatar: f.name.charAt(0),
    })
    addActivity('member', `新增会员「${f.name}」，办理了${f.membershipType}`, '👤')
  }
  closeDialog()
}

function handleDelete(member) {
  if (!confirm(`确定要删除会员「${member.name}」吗？此操作不可撤销。`)) return
  const idx = members.findIndex((m) => m.id === member.id)
  if (idx !== -1) {
    const name = members[idx].name
    members.splice(idx, 1)
    addActivity('member', `会员「${name}」已被删除`, '👤')
  }
  if (paginatedList.value.length === 0 && currentPage.value > 1) {
    currentPage.value--
  }
}
</script>

<style scoped>
.page { max-width: 1200px; }
.page__toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
.page__title { font-size: 22px; font-weight: 600; color: var(--text-primary); }
.page__actions { display: flex; gap: 12px; align-items: center; }

.search-box { position: relative; }
.search-box__icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 14px; }
.search-box__input {
  height: 38px; padding: 0 12px 0 36px; border: 1px solid var(--border-color); border-radius: var(--radius-sm);
  font-size: 14px; outline: none; width: 220px; transition: border-color var(--transition-fast);
}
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

.user-cell { display: flex; align-items: center; gap: 10px; }
.user-cell--clickable { cursor: pointer; }
.user-cell--clickable:hover .user-cell__name-link { color: var(--color-primary); }
.user-cell__name-link { transition: color var(--transition-fast); }
.user-cell__avatar {
  width: 34px; height: 34px; border-radius: 8px; background: linear-gradient(135deg, #f97316, #fb923c);
  color: #fff; font-size: 13px; font-weight: 600; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

.tag { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
.tag--green { background: #ecfdf5; color: #059669; }
.tag--gray { background: #f3f4f6; color: #6b7280; }
.tag--blue { background: #eff6ff; color: #2563eb; }
.tag--pink { background: #fdf2f8; color: #db2777; }

.action-btns { display: flex; gap: 6px; }
.action-btn { padding: 4px 12px; border: none; border-radius: 4px; font-size: 13px; cursor: pointer; transition: opacity var(--transition-fast); }
.action-btn:hover { opacity: 0.8; }
.action-btn--detail { background: #fefce8; color: #a16207; }
.action-btn--edit { background: #eff6ff; color: #2563eb; }
.action-btn--delete { background: #fef2f2; color: #dc2626; }

.pagination { display: flex; justify-content: center; align-items: center; gap: 16px; margin-top: 20px; }
.pagination button { padding: 6px 16px; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--card-bg); cursor: pointer; font-size: 13px; }
.pagination button:disabled { opacity: 0.4; cursor: not-allowed; }
.pagination__info { font-size: 13px; color: var(--text-secondary); }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 200; }
.modal { background: var(--card-bg); border-radius: var(--radius-lg); padding: 32px; width: 480px; max-width: 92vw; max-height: 85vh; overflow-y: auto; box-shadow: var(--shadow-lg); }
.modal__title { font-size: 18px; font-weight: 600; margin-bottom: 24px; }
.modal__form { display: flex; flex-direction: column; gap: 16px; }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group label { font-size: 13px; font-weight: 500; color: var(--text-secondary); }
.form-group input, .form-group select { height: 40px; padding: 0 12px; border: 1px solid var(--border-color); border-radius: var(--radius-sm); font-size: 14px; outline: none; }
.form-group input:focus, .form-group select:focus { border-color: var(--color-primary); }
.modal__btns { display: flex; gap: 12px; justify-content: flex-end; margin-top: 8px; }
</style>
