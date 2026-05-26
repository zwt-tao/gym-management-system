<template>
  <div class="detail" v-if="coach">
    <button class="back-btn" @click="router.push('/coaches')">
      ← 返回教练列表
    </button>

    <!-- ===== 教练基本信息卡片 ===== -->
    <div class="profile-card">
      <div class="profile-card__left">
        <div class="profile-avatar">{{ coach.avatar }}</div>
        <div class="profile-basic">
          <h2 class="profile-name">{{ coach.name }}</h2>
          <span :class="['tag', coach.gender === 'male' ? 'tag--blue' : 'tag--pink']">
            {{ coach.gender === 'male' ? '男' : '女' }}
          </span>
          <span :class="['tag', coach.status === 'active' ? 'tag--green' : 'tag--gray']">
            {{ coach.status === 'active' ? '在职' : '离职' }}
          </span>
        </div>
      </div>
      <div class="profile-card__right">
        <button class="btn btn--secondary" @click="router.push('/coaches')">返回列表</button>
      </div>
    </div>

    <!-- ===== 详细信息网格 ===== -->
    <div class="info-grid">
      <div class="info-card">
        <h3 class="info-card__title">👤 基本信息</h3>
        <div class="info-row">
          <span class="info-row__label">手机号</span>
          <span class="info-row__value">{{ coach.phone }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">性别</span>
          <span class="info-row__value">{{ coach.gender === 'male' ? '男' : '女' }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">入职日期</span>
          <span class="info-row__value">{{ coach.joinDate }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">教龄</span>
          <span class="info-row__value highlight">{{ coach.experience }} 年</span>
        </div>
      </div>

      <div class="info-card">
        <h3 class="info-card__title">📜 专业资质</h3>
        <div class="info-row">
          <span class="info-row__label">认证证书</span>
          <span class="info-row__value highlight">{{ coach.certification }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">擅长领域</span>
          <span class="info-row__value">
            <span v-for="s in coach.specialties" :key="s" class="specialty-tag">{{ s }}</span>
          </span>
        </div>
        <div class="info-row">
          <span class="info-row__label">负责课程</span>
          <span class="info-row__value highlight">{{ coachCourses.length }} 门</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">学员总数</span>
          <span class="info-row__value highlight">{{ totalStudents }} 人</span>
        </div>
      </div>
    </div>

    <!-- ===== 负责课程 ===== -->
    <div class="info-card">
      <h3 class="info-card__title">📚 负责课程（{{ coachCourses.length }} 门）</h3>
      <div v-if="coachCourses.length === 0" class="empty-hint">该教练暂未负责任何课程</div>
      <table class="course-table" v-else>
        <thead>
          <tr>
            <th>课程名称</th>
            <th>时间安排</th>
            <th>难度</th>
            <th>报名人数</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in coachCourses" :key="c.id">
            <td class="course-name-cell">{{ c.name }}</td>
            <td>{{ c.schedule }}</td>
            <td>
              <span :class="['tag', difficultyTag(c.difficulty)]">
                {{ c.difficulty }}
              </span>
            </td>
            <td>
              <div class="enroll-bar">
                <span>{{ c.enrolledCount }} / {{ c.maxStudents }}</span>
                <div class="enroll-bar__track">
                  <div
                    class="enroll-bar__fill"
                    :style="{ width: (c.enrolledCount / c.maxStudents * 100) + '%' }"
                    :class="c.enrolledCount >= c.maxStudents ? 'enroll-bar__fill--full' : ''"
                  ></div>
                </div>
              </div>
            </td>
            <td>
              <span :class="['tag', c.status === 'active' ? 'tag--green' : 'tag--gray']">
                {{ c.status === 'active' ? '开课中' : '已停课' }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 教练不存在 -->
  <div class="detail" v-else>
    <button class="back-btn" @click="router.push('/coaches')">← 返回教练列表</button>
    <div class="empty-state">
      <span class="empty-state__icon">🔍</span>
      <p>教练不存在或已离职</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { coaches } from '@/mock/coaches'
import { courses } from '@/mock/courses'
import { getEnrollmentsByCourse } from '@/mock/enrollments'

const route = useRoute()
const router = useRouter()

const coachId = Number(route.params.id)
const coach = computed(() => coaches.find((c) => c.id === coachId) || null)

/* 该教练负责的所有课程 */
const coachCourses = computed(() => {
  if (!coach.value) return []
  return courses
    .filter((c) => c.coachId === coachId)
    .map((c) => ({
      ...c,
      enrolledCount: getEnrollmentsByCourse(c.id).length,
    }))
})

/* 该教练所有课程的去重学员总数 */
const totalStudents = computed(() => {
  const memberIds = new Set()
  coachCourses.value.forEach((c) => {
    getEnrollmentsByCourse(c.id).forEach((e) => memberIds.add(e.memberId))
  })
  return memberIds.size
})

function difficultyTag(level) {
  if (level === '初级') return 'tag--green'
  if (level === '高级') return 'tag--red'
  return 'tag--orange'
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
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff; font-size: 28px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.3);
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
.info-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f3f4f6; flex-wrap: wrap; gap: 8px; }
.info-row:last-child { border-bottom: none; }
.info-row__label { font-size: 14px; color: var(--text-secondary); }
.info-row__value { font-size: 14px; font-weight: 500; }
.highlight { color: #6366f1; font-weight: 600; }

.specialty-tag {
  display: inline-block; padding: 2px 8px;
  background: #eef2ff; color: #4f46e5;
  border-radius: 4px; font-size: 12px; font-weight: 500;
  margin-right: 6px; margin-bottom: 4px;
}

/* ===== 课程表格 ===== */
.course-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
.course-table th, .course-table td { padding: 12px 16px; text-align: left; font-size: 14px; border-bottom: 1px solid var(--border-color); }
.course-table th { background: #f9fafb; font-weight: 600; color: var(--text-secondary); font-size: 13px; }
.course-table tbody tr:hover { background: #fafbfc; }
.course-name-cell { font-weight: 500; color: var(--text-primary); }

/* ===== 报名进度条 ===== */
.enroll-bar { display: flex; align-items: center; gap: 10px; font-size: 13px; }
.enroll-bar__track { flex: 1; height: 6px; background: #e5e7eb; border-radius: 3px; overflow: hidden; min-width: 60px; }
.enroll-bar__fill { height: 100%; background: #6366f1; border-radius: 3px; transition: width var(--transition-normal); }
.enroll-bar__fill--full { background: #ef4444; }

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
