<template>
  <div class="detail" v-if="member">
    <!-- 返回按钮 -->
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
        <button class="btn btn--primary" @click="handleRenew">续费会员卡</button>
        <button class="btn btn--secondary" @click="router.push('/members')">返回列表</button>
      </div>
    </div>

    <!-- ===== 详细信息网格 ===== -->
    <div class="info-grid">
      <div class="info-card">
        <h3 class="info-card__title">📋 基本信息</h3>
        <div class="info-row">
          <span class="info-row__label">手机号</span>
          <span class="info-row__value">{{ member.phone }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">性别</span>
          <span class="info-row__value">{{ member.gender === 'male' ? '男' : '女' }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">入会日期</span>
          <span class="info-row__value">{{ member.joinDate }}</span>
        </div>
      </div>

      <div class="info-card">
        <h3 class="info-card__title">💳 会员卡信息</h3>
        <div class="info-row">
          <span class="info-row__label">会员卡类型</span>
          <span class="info-row__value highlight">{{ member.membershipType }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">开卡日期</span>
          <span class="info-row__value">{{ member.startDate }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">到期日期</span>
          <span class="info-row__value" :class="{ 'text-danger': daysRemaining <= 7 }">
            {{ member.endDate }}
          </span>
        </div>
        <div class="info-row">
          <span class="info-row__label">剩余天数</span>
          <span class="info-row__value" :class="daysRemainingClass">
            {{ daysRemaining > 0 ? daysRemaining + ' 天' : '已过期' }}
          </span>
        </div>
      </div>
    </div>

    <!-- ===== 已报名课程 ===== -->
    <div class="info-card">
      <h3 class="info-card__title">📚 已报名课程（{{ enrolledCourses.length }} 门）</h3>
      <div v-if="enrolledCourses.length === 0" class="empty-hint">该会员暂未报名任何课程</div>
      <table class="course-table" v-else>
        <thead>
          <tr>
            <th>课程名称</th>
            <th>教练</th>
            <th>时间</th>
            <th>难度</th>
            <th>报名日期</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="ec in enrolledCourses" :key="ec.course.id">
            <td class="course-name-cell">{{ ec.course.name }}</td>
            <td>{{ ec.coachName }}</td>
            <td>{{ ec.course.schedule }}</td>
            <td>
              <span :class="['tag', difficultyTag(ec.course.difficulty)]">
                {{ ec.course.difficulty }}
              </span>
            </td>
            <td>{{ ec.enrollDate }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 会员不存在 -->
  <div class="detail" v-else>
    <button class="back-btn" @click="router.push('/members')">← 返回会员列表</button>
    <div class="empty-state">
      <span class="empty-state__icon">🔍</span>
      <p>会员不存在或已被删除</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { members } from '@/mock/members'
import { coaches } from '@/mock/coaches'
import { courses } from '@/mock/courses'
import { getEnrollmentsByCourse } from '@/mock/enrollments'
import { addActivity } from '@/mock/activities'

const route = useRoute()
const router = useRouter()

const memberId = Number(route.params.id)
const member = computed(() => members.find((m) => m.id === memberId) || null)

/* 剩余天数 */
const daysRemaining = computed(() => {
  if (!member.value || member.value.status !== 'active') return 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const end = new Date(member.value.endDate)
  return Math.max(0, Math.ceil((end - today) / (1000 * 60 * 60 * 24)))
})

const daysRemainingClass = computed(() => {
  if (!member.value || member.value.status !== 'active') return 'text-muted'
  if (daysRemaining.value <= 2) return 'text-danger'
  if (daysRemaining.value <= 7) return 'text-warning'
  return 'text-success'
})

/* 已报名课程 */
const enrolledCourses = computed(() => {
  if (!member.value) return []
  return courses
    .filter((c) => {
      const enrollments = getEnrollmentsByCourse(c.id)
      return enrollments.some((e) => e.memberId === memberId)
    })
    .map((c) => {
      const enrollments = getEnrollmentsByCourse(c.id)
      const enrollment = enrollments.find((e) => e.memberId === memberId)
      const coach = coaches.find((co) => co.id === c.coachId)
      return {
        course: c,
        coachName: coach ? coach.name : '未知',
        enrollDate: enrollment ? enrollment.enrollDate : '未知',
      }
    })
})

function difficultyTag(level) {
  if (level === '初级') return 'tag--green'
  if (level === '高级') return 'tag--red'
  return 'tag--orange'
}

/* 续费：延长会员卡 1 年 */
function handleRenew() {
  if (!member.value) return
  const oldEnd = member.value.endDate
  const end = new Date(oldEnd)
  end.setFullYear(end.getFullYear() + 1)
  const year = end.getFullYear()
  const month = String(end.getMonth() + 1).padStart(2, '0')
  const day = String(end.getDate()).padStart(2, '0')
  member.value.endDate = `${year}-${month}-${day}`
  member.value.status = 'active'
  addActivity('member', `会员「${member.value.name}」续费年卡至 ${member.value.endDate}`, '👤')
}
</script>

<style scoped>
.detail { max-width: 1000px; }

.back-btn {
  display: inline-block;
  padding: 6px 0;
  border: none; background: none;
  color: var(--color-primary); font-size: 14px;
  cursor: pointer; margin-bottom: 20px;
}
.back-btn:hover { opacity: 0.7; }

/* ===== 顶部个人信息卡片 ===== */
.profile-card {
  display: flex; justify-content: space-between; align-items: center;
  background: var(--card-bg); border-radius: var(--radius-lg);
  padding: 28px 32px; margin-bottom: 20px;
  box-shadow: var(--shadow-sm);
}
.profile-card__left { display: flex; align-items: center; gap: 20px; }
.profile-avatar {
  width: 72px; height: 72px; border-radius: 18px;
  background: linear-gradient(135deg, #f97316, #fb923c);
  color: #fff; font-size: 28px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 20px rgba(249, 115, 22, 0.3);
}
.profile-basic { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.profile-name { font-size: 24px; font-weight: 700; }
.profile-card__right { display: flex; gap: 10px; }

/* ===== 信息网格 ===== */
.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }

.info-card {
  background: var(--card-bg); border-radius: var(--radius-md);
  padding: 24px; box-shadow: var(--shadow-sm);
}
.info-card__title { font-size: 16px; font-weight: 600; margin-bottom: 16px; }
.info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
.info-row:last-child { border-bottom: none; }
.info-row__label { font-size: 14px; color: var(--text-secondary); }
.info-row__value { font-size: 14px; font-weight: 500; }
.highlight { color: var(--color-primary); font-weight: 600; }

/* ===== 课程表格 ===== */
.course-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
.course-table th, .course-table td { padding: 12px 16px; text-align: left; font-size: 14px; border-bottom: 1px solid var(--border-color); }
.course-table th { background: #f9fafb; font-weight: 600; color: var(--text-secondary); font-size: 13px; }
.course-table tbody tr:hover { background: #fafbfc; }
.course-name-cell { font-weight: 500; color: var(--text-primary); }

/* ===== 状态色 ===== */
.text-success { color: #059669; font-weight: 600; }
.text-warning { color: #f59e0b; font-weight: 600; }
.text-danger  { color: #ef4444; font-weight: 600; }
.text-muted   { color: var(--text-muted); }

/* ===== 标签 ===== */
.tag { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
.tag--green { background: #ecfdf5; color: #059669; }
.tag--gray  { background: #f3f4f6; color: #6b7280; }
.tag--blue  { background: #eff6ff; color: #2563eb; }
.tag--pink  { background: #fdf2f8; color: #db2777; }
.tag--orange { background: #fff7ed; color: #ea580c; }
.tag--red   { background: #fef2f2; color: #dc2626; }

/* ===== 按钮 ===== */
.btn { height: 38px; padding: 0 20px; border: none; border-radius: var(--radius-sm); font-size: 14px; font-weight: 500; cursor: pointer; transition: all var(--transition-fast); }
.btn--primary { background: var(--color-primary); color: #fff; }
.btn--primary:hover { background: var(--color-primary-hover); }
.btn--secondary { background: var(--border-color); color: var(--text-primary); }
.btn--secondary:hover { background: #d1d5db; }

.empty-hint { text-align: center; padding: 32px 0; color: var(--text-muted); font-size: 14px; }
.empty-state { text-align: center; padding: 60px 0; color: var(--text-secondary); }
.empty-state__icon { font-size: 48px; display: block; margin-bottom: 12px; }
</style>
