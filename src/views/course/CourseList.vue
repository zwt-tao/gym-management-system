<template>
  <div class="page">
    <div class="page__toolbar">
      <h2 class="page__title">课程管理</h2>
      <div class="page__actions">
        <div class="search-box">
          <span class="search-box__icon">🔍</span>
          <input
            v-model="searchQuery"
            class="search-box__input"
            placeholder="搜索课程名称..."
            @input="currentPage = 1"
          />
        </div>
        <button class="btn btn--primary" @click="openAddDialog">+ 新增课程</button>
      </div>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>课程名称</th>
            <th>教练</th>
            <th>上课时间</th>
            <th>难度</th>
            <th>价格(元)</th>
            <th>报名/限额</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="paginatedList.length === 0">
            <td colspan="9" class="data-table__empty">暂无数据</td>
          </tr>
          <tr v-for="course in paginatedList" :key="course.id">
            <td>{{ course.id }}</td>
            <td class="course-name-cell">{{ course.name }}</td>
            <td>{{ getCoachName(course.coachId) }}</td>
            <td>{{ course.schedule }}</td>
            <td>
              <span :class="['tag', difficultyTag(course.difficulty)]">
                {{ course.difficulty }}
              </span>
            </td>
            <td>¥{{ course.price }}</td>
            <td>
              <div class="enroll-bar">
                <div class="enroll-bar__bg">
                  <div class="enroll-bar__fill" :style="{ width: enrollPercent(course) + '%' }"></div>
                </div>
                <span class="enroll-bar__text">{{ getEnrollmentCount(course.id) }}/{{ course.maxStudents }}</span>
              </div>
            </td>
            <td>
              <span :class="['tag', course.status === 'active' ? 'tag--green' : 'tag--gray']">
                {{ course.status === 'active' ? '开课中' : '已停课' }}
              </span>
            </td>
            <td>
              <div class="action-btns">
                <button class="action-btn action-btn--enroll" @click="openEnrollDialog(course)">学员</button>
                <button class="action-btn action-btn--edit" @click="openEditDialog(course)">编辑</button>
                <button class="action-btn action-btn--delete" @click="handleDelete(course)">删除</button>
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
        <h3 class="modal__title">{{ isEditing ? '编辑课程' : '新增课程' }}</h3>
        <form class="modal__form" @submit.prevent="handleSubmit">
          <div class="form-group">
            <label>课程名称</label>
            <input v-model="form.name" type="text" required placeholder="请输入课程名称" />
          </div>
          <div class="form-group">
            <label>教练</label>
            <select v-model="form.coachId" required>
              <option :value="null" disabled>请选择教练</option>
              <option v-for="c in coaches" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>上课时间</label>
            <input v-model="form.schedule" type="text" required placeholder="如：每周一、三、五 19:00-20:00" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>最大人数</label>
              <input v-model.number="form.maxStudents" type="number" min="1" required />
            </div>
            <div class="form-group">
              <label>难度</label>
              <select v-model="form.difficulty">
                <option value="初级">初级</option>
                <option value="中级">中级</option>
                <option value="高级">高级</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>价格（元）</label>
            <input v-model.number="form.price" type="number" min="0" required />
          </div>
          <div class="form-group">
            <label>课程简介</label>
            <textarea v-model="form.description" rows="3" placeholder="请输入课程简介"></textarea>
          </div>
          <div class="form-group">
            <label>状态</label>
            <select v-model="form.status">
              <option value="active">开课中</option>
              <option value="inactive">已停课</option>
            </select>
          </div>
          <div class="modal__btns">
            <button type="button" class="btn btn--secondary" @click="closeDialog">取消</button>
            <button type="submit" class="btn btn--primary">{{ isEditing ? '保存修改' : '确认新增' }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- 学员报名管理弹窗 -->
    <div class="modal-overlay" v-if="enrollDialogVisible" @click.self="closeEnrollDialog">
      <div class="modal modal--enroll">
        <h3 class="modal__title">{{ enrollTarget?.name }} — 学员管理</h3>
        <p class="modal__subtitle">
          已报名 {{ getEnrollmentCount(enrollTarget?.id) }} / {{ enrollTarget?.maxStudents }} 人
          <span v-if="getEnrollmentCount(enrollTarget?.id) >= enrollTarget?.maxStudents" class="enroll-full-tag">已满员</span>
        </p>

        <!-- 已报名学员列表 -->
        <div class="enroll-section">
          <h4 class="enroll-section__title">已报名学员</h4>
          <div v-if="enrolledMembers.length === 0" class="enroll-empty">暂无学员报名</div>
          <div class="enroll-member-list">
            <div class="enroll-member" v-for="m in enrolledMembers" :key="m.id">
              <div class="enroll-member__avatar">{{ m.avatar }}</div>
              <div class="enroll-member__info">
                <span class="enroll-member__name">{{ m.name }}</span>
                <span class="enroll-member__phone">{{ m.phone }}</span>
              </div>
              <button class="enroll-member__remove" @click="handleUnenroll(m)" title="取消报名">移除</button>
            </div>
          </div>
        </div>

        <!-- 添加新学员 -->
        <div class="enroll-section">
          <h4 class="enroll-section__title">添加学员</h4>
          <div class="enroll-add-row">
            <select v-model="selectedMemberId" class="enroll-add__select">
              <option :value="null" disabled>请选择会员</option>
              <option v-for="m in availableMembers" :key="m.id" :value="m.id">
                {{ m.name }}（{{ m.phone }}）
              </option>
            </select>
            <button
              class="btn btn--primary btn--sm"
              :disabled="!selectedMemberId || getEnrollmentCount(enrollTarget?.id) >= enrollTarget?.maxStudents"
              @click="handleEnroll"
            >
              添加报名
            </button>
          </div>
        </div>

        <div class="modal__btns">
          <button type="button" class="btn btn--secondary" @click="closeEnrollDialog">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { courses } from '@/mock/courses'
import { coaches } from '@/mock/coaches'
import { members } from '@/mock/members'
import { addActivity } from '@/mock/activities'
import {
  enrollments,
  getEnrollmentCount,
  getEnrollmentsByCourse,
  isEnrolled,
  enrollMember,
  unenrollMember,
} from '@/mock/enrollments'

const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = 8
const dialogVisible = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const defaultForm = () => ({
  name: '', coachId: null, schedule: '', maxStudents: 30,
  difficulty: '初级', price: 0, description: '', status: 'active',
})
const form = ref(defaultForm())

const filteredList = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return courses
  return courses.filter((c) => c.name.toLowerCase().includes(q))
})

const totalPages = computed(() => Math.ceil(filteredList.value.length / pageSize) || 1)

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredList.value.slice(start, start + pageSize)
})

function getCoachName(coachId) {
  const coach = coaches.find((c) => c.id === coachId)
  return coach ? coach.name : '未知'
}

function difficultyTag(level) {
  if (level === '初级') return 'tag--green'
  if (level === '高级') return 'tag--red'
  return 'tag--orange'
}

function enrollPercent(course) {
  return Math.round((getEnrollmentCount(course.id) / course.maxStudents) * 100)
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  form.value = defaultForm()
  dialogVisible.value = true
}

function openEditDialog(course) {
  isEditing.value = true
  editingId.value = course.id
  form.value = { ...course }
  dialogVisible.value = true
}

function closeDialog() {
  dialogVisible.value = false
}

function handleSubmit() {
  if (isEditing.value) {
    const idx = courses.findIndex((c) => c.id === editingId.value)
    if (idx !== -1) {
      courses[idx] = { ...courses[idx], ...form.value }
      addActivity('course', `课程「${form.value.name}」信息已更新`, '📚')
    }
  } else {
    const newId = courses.length > 0 ? Math.max(...courses.map((c) => c.id)) + 1 : 1
    courses.push({ id: newId, ...form.value })
    addActivity('course', `新课程「${form.value.name}」已开设`, '📚')
  }
  closeDialog()
}

/* ===== 学员报名管理 ===== */
const enrollDialogVisible = ref(false)
const enrollTarget = ref(null)
const selectedMemberId = ref(null)

// 当前课程已报名的会员列表
const enrolledMembers = computed(() => {
  if (!enrollTarget.value) return []
  const enrollmentRecords = getEnrollmentsByCourse(enrollTarget.value.id)
  return enrollmentRecords
    .map((e) => members.find((m) => m.id === e.memberId))
    .filter(Boolean)
})

// 可以报名但尚未报名的活跃会员
const availableMembers = computed(() => {
  if (!enrollTarget.value) return []
  return members.filter(
    (m) => m.status === 'active' && !isEnrolled(m.id, enrollTarget.value.id)
  )
})

function openEnrollDialog(course) {
  enrollTarget.value = course
  selectedMemberId.value = null
  enrollDialogVisible.value = true
}

function closeEnrollDialog() {
  enrollDialogVisible.value = false
  enrollTarget.value = null
  selectedMemberId.value = null
}

function handleEnroll() {
  if (!selectedMemberId.value || !enrollTarget.value) return
  const member = members.find((m) => m.id === selectedMemberId.value)
  if (!member) return
  enrollMember(selectedMemberId.value, enrollTarget.value.id)
  addActivity('course', `会员「${member.name}」报名了课程「${enrollTarget.value.name}」`, '📚')
  selectedMemberId.value = null
}

function handleUnenroll(member) {
  if (!enrollTarget.value) return
  unenrollMember(member.id, enrollTarget.value.id)
  addActivity('course', `会员「${member.name}」取消了课程「${enrollTarget.value.name}」`, '📚')
}

function handleDelete(course) {
  if (!confirm(`确定要删除课程「${course.name}」吗？此操作不可撤销。`)) return
  const idx = courses.findIndex((c) => c.id === course.id)
  if (idx !== -1) {
    const name = courses[idx].name
    courses.splice(idx, 1)
    addActivity('course', `课程「${name}」已取消`, '📚')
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
.search-box__input { height: 38px; padding: 0 12px 0 36px; border: 1px solid var(--border-color); border-radius: var(--radius-sm); font-size: 14px; outline: none; width: 220px; transition: border-color var(--transition-fast); }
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

.course-name-cell { font-weight: 500; color: var(--text-primary); }

.tag { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
.tag--green { background: #ecfdf5; color: #059669; }
.tag--gray { background: #f3f4f6; color: #6b7280; }
.tag--orange { background: #fff7ed; color: #ea580c; }
.tag--red { background: #fef2f2; color: #dc2626; }

.enroll-bar { display: flex; align-items: center; gap: 8px; min-width: 120px; }
.enroll-bar__bg { flex: 1; height: 6px; background: #f3f4f6; border-radius: 3px; overflow: hidden; }
.enroll-bar__fill { height: 100%; background: var(--color-primary); border-radius: 3px; transition: width var(--transition-normal); }
.enroll-bar__text { font-size: 12px; color: var(--text-secondary); white-space: nowrap; }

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
.form-group input, .form-group select, .form-group textarea { padding: 0 12px; border: 1px solid var(--border-color); border-radius: var(--radius-sm); font-size: 14px; outline: none; font-family: inherit; }
.form-group input, .form-group select { height: 40px; }
.form-group textarea { padding: 10px 12px; resize: vertical; }
.form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: var(--color-primary); }
.form-row { display: flex; gap: 12px; }
.modal__btns { display: flex; gap: 12px; justify-content: flex-end; margin-top: 8px; }

/* ===== 学员报名管理弹窗 ===== */
.modal--enroll { width: 560px; }
.modal__subtitle { font-size: 14px; color: var(--text-secondary); margin-bottom: 20px; }
.enroll-full-tag { display: inline-block; padding: 1px 8px; background: #fef2f2; color: #dc2626; border-radius: 4px; font-size: 12px; font-weight: 600; margin-left: 8px; }
.enroll-section { margin-bottom: 20px; }
.enroll-section__title { font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 10px; }
.enroll-empty { font-size: 13px; color: var(--text-muted); padding: 16px 0; text-align: center; }
.enroll-member-list { display: flex; flex-direction: column; gap: 6px; max-height: 200px; overflow-y: auto; }
.enroll-member { display: flex; align-items: center; gap: 12px; padding: 10px 14px; background: #f9fafb; border-radius: var(--radius-sm); }
.enroll-member__avatar {
  width: 32px; height: 32px; border-radius: 8px;
  background: linear-gradient(135deg, #f97316, #fb923c);
  color: #fff; font-size: 12px; font-weight: 600;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.enroll-member__info { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.enroll-member__name { font-size: 14px; font-weight: 500; }
.enroll-member__phone { font-size: 12px; color: var(--text-secondary); }
.enroll-member__remove {
  padding: 4px 10px; border: none; border-radius: 4px;
  background: #fef2f2; color: #dc2626; font-size: 12px;
  cursor: pointer; transition: opacity var(--transition-fast);
}
.enroll-member__remove:hover { opacity: 0.8; }
.enroll-add-row { display: flex; gap: 10px; }
.enroll-add__select { flex: 1; height: 38px; padding: 0 12px; border: 1px solid var(--border-color); border-radius: var(--radius-sm); font-size: 14px; outline: none; }
.enroll-add__select:focus { border-color: var(--color-primary); }
.btn--sm { height: 38px; padding: 0 16px; font-size: 13px; }

.action-btn--enroll { background: #ecfdf5; color: #059669; }
</style>
