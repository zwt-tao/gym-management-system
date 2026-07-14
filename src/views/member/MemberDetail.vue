<template>
  <div class="detail" v-if="member">
    <button class="back-btn" @click="router.push('/members')">
      ← 返回会员列表
    </button>

    <!-- ===== 会员基本信息卡片 ===== -->
    <div class="profile-card">
      <div class="profile-card__left">
        <div class="profile-avatar">{{ member.avatar }}</div>
        <div class="profile-basic">
          <h2 class="profile-name">{{ member.name }}</h2>
          <span :class="['tag', member.gender === 'male' ? 'tag--blue' : 'tag--pink']">
            {{ member.gender === 'male' ? '男' : '女' }}
          </span>
          <span :class="['tag', member.status === 'active' ? 'tag--green' : 'tag--gray']">
            {{ member.status === 'active' ? '有效' : '已过期' }}
          </span>
        </div>
      </div>
      <div class="profile-card__right">
        <button class="btn btn--primary" :disabled="loading" @click="handleRenew">续费会员卡</button>
        <button class="btn btn--secondary" @click="router.push('/members')">返回列表</button>
      </div>
    </div>

    <!-- ===== 详细信息网格 ===== -->
    <div class="info-grid">
      <div class="info-card">
        <h3 class="info-card__title">📋 基本信息</h3>
        <div class="info-row"><span class="info-row__label">手机号</span><span class="info-row__value">{{ member.phone }}</span></div>
        <div class="info-row"><span class="info-row__label">性别</span><span class="info-row__value">{{ member.gender === 'male' ? '男' : '女' }}</span></div>
        <div class="info-row"><span class="info-row__label">入会日期</span><span class="info-row__value">{{ member.joinDate }}</span></div>
      </div>
      <div class="info-card">
        <h3 class="info-card__title">💳 会员卡信息</h3>
        <div class="info-row"><span class="info-row__label">会员卡类型</span><span class="info-row__value highlight">{{ member.membershipType }}</span></div>
        <div class="info-row"><span class="info-row__label">开卡日期</span><span class="info-row__value">{{ member.startDate }}</span></div>
        <div class="info-row"><span class="info-row__label">到期日期</span><span class="info-row__value" :class="{ 'text-danger': daysRemaining <= 7 }">{{ member.endDate }}</span></div>
        <div class="info-row"><span class="info-row__label">剩余天数</span><span class="info-row__value" :class="daysRemainingClass">{{ daysRemaining > 0 ? daysRemaining + ' 天' : '已过期' }}</span></div>
      </div>
    </div>

    <!-- ===== 已报名课程 ===== -->
    <div class="info-card">
      <h3 class="info-card__title">📚 已报名课程（{{ enrolledCourses.length }} 门）</h3>
      <div v-if="relLoading" class="empty-hint">加载中...</div>
      <div v-else-if="enrolledCourses.length === 0" class="empty-hint">该会员暂未报名任何课程</div>
      <table class="course-table" v-else>
        <thead>
          <tr><th>课程名称</th><th>教练</th><th>时间</th><th>难度</th><th>报名日期</th></tr>
        </thead>
        <tbody>
          <tr v-for="ec in enrolledCourses" :key="ec.course.id">
            <td class="course-name-cell">{{ ec.course.name }}</td>
            <td>{{ ec.coachName }}</td>
            <td>{{ ec.course.schedule }}</td>
            <td><span :class="['tag', difficultyTag(ec.course.difficulty)]">{{ ec.course.difficulty }}</span></td>
            <td>{{ ec.enrollDate }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="detail" v-else-if="!loading">
    <button class="back-btn" @click="router.push('/members')">← 返回会员列表</button>
    <div class="empty-state"><span class="empty-state__icon">🔍</span><p>会员不存在或已被删除</p></div>
  </div>

  <div class="detail" v-else>
    <div class="empty-hint">加载中...</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMemberById, updateMember } from '@/api/members'
import { getCoaches } from '@/api/coaches'
import { getCourses } from '@/api/courses'
import { getEnrollments } from '@/api/enrollments'
import { addActivity } from '@/api/activities'
import { difficultyTag } from '@/utils/helpers'
import { toast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()

const member = ref(null)
const loading = ref(true)
const relLoading = ref(false)
const enrolledCourses = ref([])

const memberId = computed(() => Number(route.params.id))

/* 剩余天数 */
const daysRemaining = computed(() => {
  if (!member.value || member.value.status !== 'active') return 0
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const end = new Date(member.value.endDate)
  return Math.max(0, Math.ceil((end - today) / (1000 * 60 * 60 * 24)))
})

const daysRemainingClass = computed(() => {
  if (!member.value || member.value.status !== 'active') return 'text-muted'
  if (daysRemaining.value <= 2) return 'text-danger'
  if (daysRemaining.value <= 7) return 'text-warning'
  return 'text-success'
})

/* 加载已报名课程 */
async function loadEnrolledCourses() {
  relLoading.value = true
  try {
    const [coursesData, coachesData, enrollmentsData] = await Promise.all([
      getCourses(), getCoaches(), getEnrollments(),
    ])
    const memberEnrollments = enrollmentsData.filter((e) => e.memberId === memberId.value)
    enrolledCourses.value = memberEnrollments
      .map((e) => {
        const course = coursesData.find((c) => c.id === e.courseId)
        if (!course) return null
        const coach = coachesData.find((c) => c.id === course.coachId)
        return { course, coachName: coach ? coach.name : '未知', enrollDate: e.enrollDate }
      })
      .filter(Boolean)
      .sort((a, b) => new Date(b.enrollDate) - new Date(a.enrollDate))
  } catch (err) {
    toast.error('加载已报名课程失败：' + (err?.response?.data?.error || err.message))
  }
  relLoading.value = false
}

onMounted(async () => {
  try {
    member.value = await getMemberById(memberId.value)
    if (member.value) loadEnrolledCourses()
  } catch (err) {
    toast.error('加载会员信息失败：' + (err?.response?.data?.error || err.message))
    member.value = null
  }
  loading.value = false
})

/* 续费：延长会员卡 1 年 */
async function handleRenew() {
  if (!member.value) return
  const oldEnd = member.value.endDate
  const end = new Date(oldEnd); end.setFullYear(end.getFullYear() + 1)
  const newEndDate = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`
  try {
    const updated = await updateMember(member.value.id, { endDate: newEndDate, status: 'active' })
    if (updated) {
      member.value = updated
      addActivity('member', `会员「${member.value.name}」续费年卡至 ${newEndDate}`, '👤')
    }
  } catch (err) {
    toast.error('续费失败：' + (err?.response?.data?.error || err.message))
  }
}
</script>

<style scoped>
.detail { max-width: 1000px; }
.profile-card { display: flex; justify-content: space-between; align-items: center; background: var(--card-bg); border-radius: var(--radius-lg); padding: 28px 32px; margin-bottom: 20px; box-shadow: var(--shadow-sm); }
.profile-card__left { display: flex; align-items: center; gap: 20px; }
.profile-avatar { width: 72px; height: 72px; border-radius: 18px; background: linear-gradient(135deg, #f97316, #fb923c); color: #fff; font-size: 28px; font-weight: 700; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 20px rgba(249, 115, 22, 0.3); }
.profile-basic { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.profile-name { font-size: 24px; font-weight: 700; }
.profile-card__right { display: flex; gap: 10px; }
.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
.info-card { background: var(--card-bg); border-radius: var(--radius-md); padding: 24px; box-shadow: var(--shadow-sm); }
.info-card__title { font-size: 16px; font-weight: 600; margin-bottom: 16px; }
.info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
.info-row:last-child { border-bottom: none; }
.info-row__label { font-size: 14px; color: var(--text-secondary); }
.info-row__value { font-size: 14px; font-weight: 500; }
.highlight { color: var(--color-primary); font-weight: 600; }
.course-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
.course-table th, .course-table td { padding: 12px 16px; text-align: left; font-size: 14px; border-bottom: 1px solid var(--border-color); }
.course-table th { background: #f9fafb; font-weight: 600; color: var(--text-secondary); font-size: 13px; }
.course-table tbody tr:hover { background: #fafbfc; }
.course-name-cell { font-weight: 500; color: var(--text-primary); }
</style>
