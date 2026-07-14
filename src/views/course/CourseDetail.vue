<template>
  <div class="detail" v-if="course">
    <button class="back-btn" @click="router.push('/courses')">← 返回课程列表</button>

    <div class="profile-card">
      <div class="profile-card__left">
        <div class="profile-avatar"><span>{{ course.name.charAt(0) }}</span></div>
        <div class="profile-basic">
          <h2 class="profile-name">{{ course.name }}</h2>
          <span :class="['tag', difficultyTag(course.difficulty)]">{{ course.difficulty }}</span>
          <span :class="['tag', course.status === 'active' ? 'tag--green' : 'tag--gray']">{{ course.status === 'active' ? '开课中' : '已停课' }}</span>
        </div>
      </div>
      <div class="profile-card__right">
        <span class="course-price">¥{{ course.price }}</span>
        <button class="btn btn--secondary" @click="router.push('/courses')">返回列表</button>
      </div>
    </div>

    <div class="info-grid">
      <div class="info-card">
        <h3 class="info-card__title">📚 基本信息</h3>
        <div class="info-row"><span class="info-row__label">负责教练</span><span class="info-row__value coach-link" @click="goToCoach">{{ coach?.name ?? '未知' }}</span></div>
        <div class="info-row"><span class="info-row__label">上课时间</span><span class="info-row__value">{{ course.schedule }}</span></div>
        <div class="info-row"><span class="info-row__label">难度级别</span><span :class="['tag', difficultyTag(course.difficulty)]">{{ course.difficulty }}</span></div>
        <div class="info-row"><span class="info-row__label">课程状态</span><span :class="['tag', course.status === 'active' ? 'tag--green' : 'tag--gray']">{{ course.status === 'active' ? '开课中' : '已停课' }}</span></div>
      </div>
      <div class="info-card">
        <h3 class="info-card__title">📊 报名情况</h3>
        <div class="info-row"><span class="info-row__label">报名人数</span><span class="info-row__value font-bold">{{ enrollmentCount }} / {{ course.maxStudents }} 人</span></div>
        <div class="info-row"><span class="info-row__label">报名进度</span><span class="info-row__value" style="flex:1; margin-left:20px"><div class="progress-bar"><div class="progress-bar__fill" :style="{ width: enrollPercent + '%' }" :class="enrollmentCount >= course.maxStudents ? 'progress-bar__fill--full' : ''"></div></div></span></div>
        <div class="info-row"><span class="info-row__label">剩余名额</span><span class="info-row__value" :class="remainingSpots <= 3 ? 'text-danger' : 'text-success'">{{ Math.max(0, course.maxStudents - enrollmentCount) }} 个</span></div>
        <div class="info-row"><span class="info-row__label">课程价格</span><span class="info-row__value highlight">¥{{ course.price }} / 期</span></div>
      </div>
    </div>

    <div class="info-card" v-if="course.description">
      <h3 class="info-card__title">📝 课程简介</h3>
      <p class="course-desc">{{ course.description }}</p>
    </div>

    <div class="coach-info" v-if="coach">
      <h3 class="info-card__title">🏋️ 负责教练</h3>
      <div class="coach-card" @click="goToCoach">
        <div class="coach-card__avatar">{{ coach.avatar }}</div>
        <div class="coach-card__info">
          <span class="coach-card__name">{{ coach.name }}</span>
          <span class="coach-card__meta">{{ coach.certification }} · {{ coach.experience }}年教龄</span>
          <div class="coach-card__specialties"><span v-for="s in coach.specialties" :key="s" class="specialty-tag">{{ s }}</span></div>
        </div>
        <span class="coach-card__arrow">→</span>
      </div>
    </div>

    <div class="info-card">
      <h3 class="info-card__title">👤 已报名学员（{{ enrolledMembers.length }} 人）</h3>
      <div v-if="relLoading" class="empty-hint">加载中...</div>
      <div v-else-if="enrolledMembers.length === 0" class="empty-hint">暂无学员报名该课程</div>
      <table class="course-table" v-else>
        <thead>
          <tr><th>学员姓名</th><th>手机号</th><th>会员卡类型</th><th>报名日期</th></tr>
        </thead>
        <tbody>
          <tr v-for="em in enrolledMembers" :key="em.member.id">
            <td><div class="user-cell"><div class="user-cell__avatar member-avatar">{{ em.member.avatar }}</div><span>{{ em.member.name }}</span></div></td>
            <td>{{ em.member.phone }}</td>
            <td>{{ em.member.membershipType }}</td>
            <td>{{ em.enrollDate }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="detail" v-else-if="!loading">
    <button class="back-btn" @click="router.push('/courses')">← 返回课程列表</button>
    <div class="empty-state"><span class="empty-state__icon">🔍</span><p>课程不存在或已删除</p></div>
  </div>

  <div class="detail" v-else><div class="empty-hint">加载中...</div></div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCourseById } from '@/api/courses'
import { getCoachById } from '@/api/coaches'
import { getMembers } from '@/api/members'
import { getEnrollments } from '@/api/enrollments'
import { difficultyTag } from '@/utils/helpers'
import { toast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()

const course = ref(null)
const coach = ref(null)
const loading = ref(true)
const relLoading = ref(false)
const enrolledMembers = ref([])
const enrollmentCount = ref(0)

const courseId = computed(() => Number(route.params.id))
const enrollPercent = computed(() => {
  if (!course.value) return 0
  return Math.round((enrollmentCount.value / course.value.maxStudents) * 100)
})
const remainingSpots = computed(() => {
  if (!course.value) return 0
  return Math.max(0, course.value.maxStudents - enrollmentCount.value)
})

onMounted(async () => {
  try {
    course.value = await getCourseById(courseId.value)
  } catch (err) {
    toast.error('加载课程信息失败：' + (err?.response?.data?.error || err.message))
    course.value = null
  }
  loading.value = false

  if (course.value) {
    relLoading.value = true
    try {
      const [membersData, enrollmentsData] = await Promise.all([
        getMembers(), getEnrollments(),
      ])
      // 教练信息
      if (course.value.coachId) {
        try {
          coach.value = await getCoachById(course.value.coachId)
        } catch {
          coach.value = null
          toast.error('加载教练信息失败')
        }
      }
      // 报名统计
      const courseEnrollments = enrollmentsData.filter((e) => e.courseId === courseId.value)
      enrollmentCount.value = courseEnrollments.length
      enrolledMembers.value = courseEnrollments
        .map((e) => {
          const member = membersData.find((m) => m.id === e.memberId)
          return member ? { member, enrollDate: e.enrollDate } : null
        })
        .filter(Boolean)
        .sort((a, b) => new Date(b.enrollDate) - new Date(a.enrollDate))
    } catch (err) {
      toast.error('加载课程详情数据失败：' + (err?.response?.data?.error || err.message))
    }
    relLoading.value = false
  }
})

function goToCoach() {
  if (coach.value) router.push(`/coaches/${coach.value.id}`)
}
</script>

<style scoped>
.detail { max-width: 1000px; }
.profile-card { display: flex; justify-content: space-between; align-items: center; background: var(--card-bg); border-radius: var(--radius-lg); padding: 28px 32px; margin-bottom: 20px; box-shadow: var(--shadow-sm); }
.profile-card__left { display: flex; align-items: center; gap: 20px; }
.profile-avatar { width: 72px; height: 72px; border-radius: 18px; background: linear-gradient(135deg, #059669, #34d399); color: #fff; font-size: 28px; font-weight: 700; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 20px rgba(5, 150, 105, 0.3); }
.profile-basic { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.profile-name { font-size: 24px; font-weight: 700; }
.profile-card__right { display: flex; align-items: center; gap: 20px; }
.course-price { font-size: 28px; font-weight: 700; color: var(--color-primary); }
.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
.info-card { background: var(--card-bg); border-radius: var(--radius-md); padding: 24px; box-shadow: var(--shadow-sm); margin-bottom: 20px; }
.info-card__title { font-size: 16px; font-weight: 600; margin-bottom: 16px; }
.info-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
.info-row:last-child { border-bottom: none; }
.info-row__label { font-size: 14px; color: var(--text-secondary); }
.info-row__value { font-size: 14px; font-weight: 500; }
.highlight { color: var(--color-primary); font-weight: 600; }
.font-bold { font-weight: 600; }
.coach-link { color: #6366f1; cursor: pointer; }
.coach-link:hover { text-decoration: underline; }
.progress-bar { flex: 1; height: 8px; background: #e5e7eb; border-radius: 4px; overflow: hidden; min-width: 100px; }
.progress-bar__fill { height: 100%; background: var(--color-primary); border-radius: 4px; transition: width var(--transition-normal); }
.progress-bar__fill--full { background: #ef4444; }
.course-desc { font-size: 14px; color: var(--text-secondary); line-height: 1.8; }
.coach-info { margin-bottom: 20px; }
.coach-info .info-card__title { margin-bottom: 12px; }
.coach-card { display: flex; align-items: center; gap: 16px; background: var(--card-bg); border-radius: var(--radius-md); padding: 20px 24px; box-shadow: var(--shadow-sm); cursor: pointer; transition: box-shadow var(--transition-fast); }
.coach-card:hover { box-shadow: var(--shadow-md); }
.coach-card__avatar { width: 52px; height: 52px; border-radius: 14px; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; font-size: 20px; font-weight: 600; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.coach-card__info { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.coach-card__name { font-size: 16px; font-weight: 600; }
.coach-card__meta { font-size: 13px; color: var(--text-secondary); }
.coach-card__specialties { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.specialty-tag { display: inline-block; padding: 2px 8px; background: #eef2ff; color: #4f46e5; border-radius: 4px; font-size: 12px; font-weight: 500; }
.coach-card__arrow { font-size: 18px; color: var(--text-muted); }
.course-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
.course-table th, .course-table td { padding: 12px 16px; text-align: left; font-size: 14px; border-bottom: 1px solid var(--border-color); }
.course-table th { background: #f9fafb; font-weight: 600; color: var(--text-secondary); font-size: 13px; }
.course-table tbody tr:hover { background: #fafbfc; }
.member-avatar { background: linear-gradient(135deg, #f97316, #fb923c) !important; width: 34px; height: 34px; border-radius: 8px; }
</style>
