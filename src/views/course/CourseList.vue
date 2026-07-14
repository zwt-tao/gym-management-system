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
            @input="handleSearch"
          />
        </div>
        <button v-if="canCreate('courses')" class="btn btn--primary" @click="openAddDialog">+ 新增课程</button>
      </div>
    </div>

    <!-- 加载 / 错误状态 -->
    <div v-if="loading" class="empty-hint">加载中...</div>
    <div v-else-if="error" class="empty-hint" style="color:#ef4444">{{ error }}</div>

    <template v-else>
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
              <td class="course-name-cell course-name-cell--link" @click="goToDetail(course.id)">{{ course.name }}</td>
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
                  <span class="enroll-bar__text">{{ getEnrollCount(course.id) }}/{{ course.maxStudents }}</span>
                </div>
              </td>
              <td>
                <span :class="['tag', course.status === 'active' ? 'tag--green' : 'tag--gray']">
                  {{ course.status === 'active' ? '开课中' : '已停课' }}
                </span>
              </td>
              <td>
                <div class="action-btns">
                  <button v-if="canEnroll('courses')" class="action-btn action-btn--enroll" @click="openEnrollDialog(course)">学员</button>
                  <button v-if="canUpdate('courses')" class="action-btn action-btn--edit" @click="openEditDialog(course)">编辑</button>
                  <button v-if="canDelete('courses')" class="action-btn action-btn--delete" @click="handleDelete(course)">删除</button>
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
    </template>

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
              <option v-for="c in coachList" :key="c.id" :value="c.id">{{ c.name }}</option>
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
            <button type="submit" class="btn btn--primary" :disabled="loading">{{ isEditing ? '保存修改' : '确认新增' }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- 学员报名管理弹窗 -->
    <div class="modal-overlay" v-if="enrollDialogVisible" @click.self="closeEnrollDialog">
      <div class="modal modal--enroll">
        <h3 class="modal__title">{{ enrollTarget?.name }} — 学员管理</h3>
        <p class="modal__subtitle">
          已报名 {{ getEnrollCount(enrollTarget?.id) }} / {{ enrollTarget?.maxStudents }} 人
          <span v-if="getEnrollCount(enrollTarget?.id) >= enrollTarget?.maxStudents" class="enroll-full-tag">已满员</span>
        </p>

        <!-- 已报名学员列表 -->
        <div class="enroll-section">
          <h4 class="enroll-section__title">已报名学员</h4>
          <div v-if="enrollLoading" class="enroll-empty">加载中...</div>
          <div v-else-if="enrolledMembers.length === 0" class="enroll-empty">暂无学员报名</div>
          <div v-else class="enroll-member-list">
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
              :disabled="!selectedMemberId || getEnrollCount(enrollTarget?.id) >= enrollTarget?.maxStudents"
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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCourses, createCourse, updateCourse, deleteCourse } from '@/api/courses'
import { getCoaches } from '@/api/coaches'
import { getMembers } from '@/api/members'
import { getEnrollments, createEnrollment, deleteEnrollment } from '@/api/enrollments'
import { addActivity } from '@/api/activities'
import { useCrud } from '@/composables/useCrud'
import { canCreate, canUpdate, canDelete, canEnroll } from '@/utils/permissions'
import { difficultyTag } from '@/utils/helpers'
import { toast } from '@/composables/useToast'

const router = useRouter()

const {
  searchQuery, currentPage, totalPages, paginatedList,
  dialogVisible, isEditing, editingId, form,
  loading, error,
  handleSearch, openAddDialog, openEditDialog, closeDialog,
  addItem, updateItem, deleteItem,
} = useCrud({
  getAll: () => getCourses(),
  create: (data) => createCourse(data),
  update: (id, data) => updateCourse(id, data),
  delete: (id) => deleteCourse(id),
}, {
  filter(item, q) {
    return item.name.toLowerCase().includes(q)
  },
  getDefaultForm() {
    return { name: '', coachId: null, schedule: '', maxStudents: 30, difficulty: '初级', price: 0, description: '', status: 'active' }
  },
})

/* 教练列表（表单下拉用） */
const coachList = ref([])
onMounted(async () => {
  try { coachList.value = await getCoaches() } catch (err) {
    toast.error('加载教练列表失败：' + (err?.response?.data?.error || err.message))
  }
})

function getCoachName(coachId) {
  const coach = coachList.value.find((c) => c.id === coachId)
  return coach ? coach.name : '未知'
}

function goToDetail(id) {
  router.push(`/courses/${id}`)
}

/* 报名数据（用于计算报名人数） */
const allEnrollments = ref([])
async function loadEnrollments() {
  try { allEnrollments.value = await getEnrollments() } catch { allEnrollments.value = [] }
}
onMounted(loadEnrollments)

function getEnrollCount(courseId) {
  return allEnrollments.value.filter((e) => e.courseId === courseId).length
}

function enrollPercent(course) {
  if (!course.maxStudents) return 0
  return Math.round((getEnrollCount(course.id) / course.maxStudents) * 100)
}

async function handleSubmit() {
  let result
  if (isEditing.value) {
    result = await updateItem(editingId.value, form.value)
    if (result) addActivity('course', `课程「${form.value.name}」信息已更新`, '📚')
  } else {
    result = await addItem(form.value)
    if (result) addActivity('course', `新课程「${form.value.name}」已开设`, '📚')
  }
  if (result) closeDialog()
}

async function handleDelete(course) {
  const removed = await deleteItem(course)
  if (removed) {
    addActivity('course', `课程「${removed.name}」已取消`, '📚')
  }
}

/* ===== 学员报名管理 ===== */
const enrollDialogVisible = ref(false)
const enrollTarget = ref(null)
const selectedMemberId = ref(null)
const memberList = ref([])
const enrollLoading = ref(false)

// 当前课程已报名的会员列表
const enrolledMembers = computed(() => {
  if (!enrollTarget.value) return []
  const courseEnrollments = allEnrollments.value.filter((e) => e.courseId === enrollTarget.value.id)
  return courseEnrollments
    .map((e) => memberList.value.find((m) => m.id === e.memberId))
    .filter(Boolean)
})

// 可以报名但尚未报名的活跃会员
const availableMembers = computed(() => {
  if (!enrollTarget.value) return []
  const enrolledIds = allEnrollments.value
    .filter((e) => e.courseId === enrollTarget.value.id)
    .map((e) => e.memberId)
  return memberList.value.filter(
    (m) => m.status === 'active' && !enrolledIds.includes(m.id)
  )
})

async function openEnrollDialog(course) {
  enrollTarget.value = course
  selectedMemberId.value = null
  enrollDialogVisible.value = true
  enrollLoading.value = true
  try {
    const [membersData, enrollmentsData] = await Promise.all([
      getMembers(),
      getEnrollments(),
    ])
    memberList.value = membersData
    allEnrollments.value = enrollmentsData
  } catch (err) {
    toast.error('加载报名数据失败：' + (err?.response?.data?.error || err.message))
  }
  enrollLoading.value = false
}

function closeEnrollDialog() {
  enrollDialogVisible.value = false
  enrollTarget.value = null
  selectedMemberId.value = null
}

async function handleEnroll() {
  if (!selectedMemberId.value || !enrollTarget.value) return
  const member = memberList.value.find((m) => m.id === selectedMemberId.value)
  if (!member) return

  try {
    await createEnrollment({ memberId: selectedMemberId.value, courseId: enrollTarget.value.id })
    // 刷新报名数据
    allEnrollments.value = await getEnrollments()
    addActivity('course', `会员「${member.name}」报名了课程「${enrollTarget.value.name}」`, '📚')
    selectedMemberId.value = null
  } catch (err) {
    toast.error('报名失败：' + (err?.response?.data?.error || err.message))
  }
}

async function handleUnenroll(member) {
  if (!enrollTarget.value) return
  const enrollment = allEnrollments.value.find(
    (e) => e.memberId === member.id && e.courseId === enrollTarget.value.id
  )
  if (!enrollment) return

  try {
    await deleteEnrollment(enrollment.id)
    allEnrollments.value = await getEnrollments()
    addActivity('course', `会员「${member.name}」取消了课程「${enrollTarget.value.name}」`, '📚')
  } catch (err) {
    toast.error('取消失败：' + (err?.response?.data?.error || err.message))
  }
}
</script>

<style scoped>
/* 课程特有样式 */

.course-name-cell { font-weight: 500; color: var(--text-primary); }
.course-name-cell--link { cursor: pointer; }
.course-name-cell--link:hover { color: var(--color-primary); }

/* 报名进度条 */
.enroll-bar { display: flex; align-items: center; gap: 8px; min-width: 120px; }
.enroll-bar__bg { flex: 1; height: 6px; background: #f3f4f6; border-radius: 3px; overflow: hidden; }
.enroll-bar__fill { height: 100%; background: var(--color-primary); border-radius: 3px; transition: width var(--transition-normal); }
.enroll-bar__text { font-size: 12px; color: var(--text-secondary); white-space: nowrap; }

/* 学员报名管理弹窗 */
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
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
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
</style>
