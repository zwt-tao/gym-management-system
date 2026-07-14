<template>
  <div class="page">
    <div class="page__toolbar">
      <h1 class="page__title">教练排课日历</h1>
      <div class="week-nav">
        <button class="btn btn--secondary btn--sm" @click="prevWeek">◀ 上一周</button>
        <span class="week-nav__label">{{ weekLabel }}</span>
        <button class="btn btn--secondary btn--sm" @click="nextWeek">▶ 下一周</button>
        <button class="btn btn--secondary btn--sm" @click="goToday">今天</button>
      </div>
    </div>

    <!-- 图例 -->
    <div class="legend">
      <span class="legend__label">难度：</span>
      <span class="legend__item legend__item--beginner">初级</span>
      <span class="legend__item legend__item--intermediate">中级</span>
      <span class="legend__item legend__item--advanced">高级</span>
    </div>

    <!-- 日历主体 -->
    <div class="calendar-wrapper">
      <!-- 表头：星期 + 日期 -->
      <div class="calendar-header">
        <div class="calendar-header__time-col">时间</div>
        <div
          class="calendar-header__day"
          v-for="day in weekDays"
          :key="day.dateStr"
          :class="{ 'calendar-header__day--today': day.isToday }"
        >
          <span class="calendar-header__day-name">{{ day.label }}</span>
          <span class="calendar-header__day-date">{{ day.dateStr }}</span>
        </div>
      </div>

      <!-- 日历体：时间格 + 课程卡片 -->
      <div class="calendar-body">
        <!-- 左侧时间轴 -->
        <div class="time-axis">
          <div class="time-axis__slot" v-for="hour in timeSlots" :key="hour">
            <span class="time-axis__label">{{ hour }}</span>
          </div>
        </div>

        <!-- 7 天列 -->
        <div class="day-columns">
          <div
            class="day-column"
            v-for="day in weekDays"
            :key="day.dateStr"
            :class="{ 'day-column--today': day.isToday }"
          >
            <!-- 网格线 -->
            <div class="day-column__grid-line" v-for="hour in timeSlots" :key="hour"></div>

            <!-- 课程卡片（绝对定位） -->
            <div
              class="course-event"
              v-for="(event, idx) in day.events"
              :key="idx"
              :style="event.style"
              :class="'course-event--' + event.difficulty"
              @click="goToCourse(event.courseId)"
            >
              <span class="course-event__name">{{ event.name }}</span>
              <span class="course-event__coach">{{ event.coachName }}</span>
              <span class="course-event__time">{{ event.startTime }}-{{ event.endTime }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部课程列表 -->
    <section style="max-width: 100%; margin-top: 32px;">
      <h2 class="section-heading">课程清单</h2>
      <div class="table-card">
        <table class="data-table">
          <thead>
            <tr>
              <th>课程名称</th>
              <th>教练</th>
              <th>上课时间</th>
              <th>难度</th>
              <th>报名</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in allCourses" :key="c.id" @click="goToCourse(c.id)" style="cursor:pointer">
              <td>{{ c.name }}</td>
              <td>{{ coachNameMap[c.coachId] || '未知' }}</td>
              <td>{{ c.schedule }}</td>
              <td>
                <span :class="'tag ' + difficultyTag(c.difficulty)">{{ c.difficulty }}</span>
              </td>
              <td>{{ c.enrolledCount }}/{{ c.maxStudents }}</td>
              <td>
                <span :class="'tag tag--' + (c.status === 'active' ? 'green' : 'gray')">
                  {{ c.status === 'active' ? '开课中' : '已停课' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCourses } from '@/api/courses'
import { getCoaches } from '@/api/coaches'
import { difficultyTag, formatDate, fmtDateShort } from '@/utils/helpers'
import { toast } from '@/composables/useToast'

const router = useRouter()
const courses = ref([])
const coaches = ref([])
const loading = ref(true)

// ===== 星期名称映射 =====
const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const dayCharToNum = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '日': 0, '天': 0 }

// ===== 教练 ID → 姓名 =====
const coachNameMap = computed(() => {
  const map = {}
  coaches.value.forEach((c) => { map[c.id] = c.name })
  return map
})


// ===== 排课字符串解析 =====
/*
  输入："每周一、三、五 19:00-20:00"
  输出：[{ day: 1, startTime: "19:00", endTime: "20:00", startMin: 1140, endMin: 1200 }, ...]

  支持的格式：
  - "每周一、三、五 HH:MM-HH:MM"     → 逗号分隔
  - "每周一至周五 HH:MM-HH:MM"       → 范围
  - "每周六 HH:MM-HH:MM"             → 单日
*/
function parseSchedule(scheduleStr) {
  // 1. 提取时间部分（末尾的 HH:MM-HH:MM）
  const timeMatch = scheduleStr.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})\s*$/)
  if (!timeMatch) return []
  const startTime = timeMatch[1]
  const endTime = timeMatch[2]

  // 2. 时间转分钟数
  function toMinutes(t) {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  const startMin = toMinutes(startTime)
  const endMin = toMinutes(endTime)

  // 3. 提取日期部分（去掉"每周"和尾部时间）
  let dayPart = scheduleStr.replace(/^每周/, '').replace(timeMatch[0], '').trim()

  // 4. 解析日期
  let days = []
  if (dayPart.includes('至')) {
    // 范围格式："一至周五" 或 "一至五"
    const parts = dayPart.split('至')
    const startDay = parts[0].replace('周', '').trim()
    const endDay = parts[1].replace('周', '').trim()
    const start = dayCharToNum[startDay]
    const end = dayCharToNum[endDay]
    if (start != null && end != null) {
      for (let d = start; d <= end; d++) {
        days.push(d)
      }
    }
  } else {
    // 逗号分隔格式："一、三、五"
    const chars = dayPart.split(/[、，,]/)
    chars.forEach((ch) => {
      const cleaned = ch.replace('周', '').trim()
      const num = dayCharToNum[cleaned]
      if (num != null) days.push(num)
    })
  }

  // 5. 组装结果
  return days.map((day) => ({
    day,
    startTime,
    endTime,
    startMin,
    endMin,
  }))
}

// ===== 所有课程 + 解析后的排课事件 =====
const allCourses = computed(() => {
  return courses.value
    .filter((c) => c.status === 'active')
    .map((c) => ({
      ...c,
      parsed: parseSchedule(c.schedule),
    }))
})

// ===== 当前周偏移量（0 = 本周，-1 = 上周，1 = 下周） =====
const weekOffset = ref(0)

/* 获取某周的周一日期 */
function getMonday(offset = 0) {
  const now = new Date()
  const day = now.getDay() || 7 // 周日 = 7
  const monday = new Date(now)
  monday.setDate(now.getDate() - day + 1 + offset * 7)
  monday.setHours(0, 0, 0, 0)
  return monday
}

/* 今天的日期字符串 */
const todayStr = formatDate(new Date())

/* 周标签 */
const weekLabel = computed(() => {
  const mon = getMonday(weekOffset.value)
  const sun = new Date(mon)
  sun.setDate(mon.getDate() + 6)
  return `${formatDate(mon)} ~ ${formatDate(sun)}`
})

// ===== 日历配置 =====
const START_HOUR = 6    // 日历起始时间
const END_HOUR = 22     // 日历结束时间
const SLOT_HEIGHT = 80  // 每小时的高度(px)

/* 时间槽标签（06:00, 07:00, ..., 22:00） */
const timeSlots = computed(() => {
  const slots = []
  for (let h = START_HOUR; h <= END_HOUR; h++) {
    slots.push(String(h).padStart(2, '0') + ':00')
  }
  return slots
})

/* 7 天完整数据（含课程事件） */
const weekDays = computed(() => {
  const mon = getMonday(weekOffset.value)
  const pxPerMin = SLOT_HEIGHT / 60
  const baseMin = START_HOUR * 60
  const days = []

  for (let i = 0; i < 7; i++) {
    const date = new Date(mon)
    date.setDate(mon.getDate() + i)
    const dateStr = fmtDateShort(date)
    const dateFull = formatDate(date)
    const dayOfWeek = date.getDay()  // 0=周日 1=周一 ... 6=周六
    const events = []

    // 为该天的每个时间槽匹配课程
    allCourses.value.forEach((course) => {
      course.parsed.forEach((p) => {
        if (p.day === dayOfWeek) {
          const top = (p.startMin - baseMin) * pxPerMin
          const height = Math.max((p.endMin - p.startMin) * pxPerMin, 28) // 最短 28px
          events.push({
            courseId: course.id,
            name: course.name,
            coachName: coachNameMap.value[course.coachId] || '未知',
            startTime: p.startTime,
            endTime: p.endTime,
            difficulty: course.difficulty,
            style: { top: top + 'px', height: height + 'px' },
          })
        }
      })
    })

    resolveConflicts(events)

    days.push({
      label: dayNames[dayOfWeek],
      dateStr,
      dateFull,
      isToday: dateFull === todayStr,
      dayOfWeek,
      events,
    })
  }

  return days
})

/* 处理同一时间段多个课程的视觉冲突 */
function resolveConflicts(events) {
  // 按开始时间排序
  events.sort((a, b) => a.style.top.localeCompare(b.style.top))

  // 简单分组：检查是否有时间重叠
  for (let i = 0; i < events.length; i++) {
    let column = 0
    for (let j = 0; j < i; j++) {
      const aTop = parseFloat(events[i].style.top)
      const bTop = parseFloat(events[j].style.top)
      const bHeight = parseFloat(events[j].style.height)
      if (aTop < bTop + bHeight && aTop + parseFloat(events[i].style.height) > bTop) {
        // 有重叠
        if (events[j]._column === column) column++
      }
    }
    events[i]._column = column
    const width = column > 0 ? '48%' : '92%'
    const left = column > 0 ? '50%' : '4%'
    events[i].style.width = width
    events[i].style.left = left
  }
}

// ===== 周导航 =====
function prevWeek() { weekOffset.value-- }
function nextWeek() { weekOffset.value++ }
function goToday() { weekOffset.value = 0 }

function goToCourse(id) {
  router.push(`/courses/${id}`)
}

onMounted(async () => {
  try {
    const [coursesData, coachesData] = await Promise.all([
      getCourses(), getCoaches(),
    ])
    courses.value = coursesData
    coaches.value = coachesData
  } catch (err) {
    toast.error('加载排课数据失败：' + (err?.response?.data?.error || err.message))
  }
  loading.value = false
})
</script>

<style scoped>
/* ===== 周导航 ===== */
.week-nav {
  display: flex;
  align-items: center;
  gap: 12px;
}
.week-nav__label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  min-width: 200px;
  text-align: center;
}

/* ===== 图例 ===== */
.legend {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  max-width: 100%;
}
.legend__label { font-size: 13px; color: var(--text-secondary); }
.legend__item {
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 4px;
  color: #fff;
}
.legend__item--beginner     { background: #059669; }
.legend__item--intermediate { background: #f59e0b; }
.legend__item--advanced     { background: #7c3aed; }

/* ===== 日历容器 ===== */
.calendar-wrapper {
  max-width: 100%;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--card-bg);
}

/* ===== 表头 ===== */
.calendar-header {
  display: flex;
  border-bottom: 1px solid var(--border-color);
  background: #f9fafb;
}
.calendar-header__time-col {
  width: 64px;
  flex-shrink: 0;
  padding: 12px 0;
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
}
.calendar-header__day {
  flex: 1;
  text-align: center;
  padding: 10px 0;
  border-left: 1px solid var(--border-color);
}
.calendar-header__day--today {
  background: rgba(249, 115, 22, 0.06);
}
.calendar-header__day-name {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}
.calendar-header__day-date {
  display: block;
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
}

/* ===== 日历体 ===== */
.calendar-body {
  display: flex;
  overflow-y: auto;
  max-height: 640px;
}

/* 时间轴 */
.time-axis {
  width: 64px;
  flex-shrink: 0;
}
.time-axis__slot {
  height: 80px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 0;
  position: relative;
}
.time-axis__label {
  font-size: 11px;
  color: var(--text-muted);
  position: relative;
  top: -8px;
}

/* 7 天列容器 */
.day-columns {
  display: flex;
  flex: 1;
}

/* 单天列 */
.day-column {
  flex: 1;
  position: relative;
  border-left: 1px solid var(--border-color);
}
.day-column--today {
  background: rgba(249, 115, 22, 0.02);
}

/* 网格线 */
.day-column__grid-line {
  height: 80px;
  border-bottom: 1px solid #f3f4f6;
}
.day-column__grid-line:last-child {
  border-bottom: none;
}

/* ===== 课程事件卡片 ===== */
.course-event {
  position: absolute;
  left: 4%;
  width: 92%;
  border-radius: 6px;
  padding: 6px 8px;
  cursor: pointer;
  overflow: hidden;
  z-index: 10;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
  display: flex;
  flex-direction: column;
  color: #fff;
  font-size: 12px;
}
.course-event:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 20;
}
.course-event__name {
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.course-event__coach {
  font-size: 11px;
  opacity: 0.85;
  margin-top: 1px;
}
.course-event__time {
  font-size: 10px;
  opacity: 0.7;
  margin-top: auto;
}

/* 难度配色 */
.course-event--初级 {
  background: linear-gradient(135deg, #059669, #10b981);
}
.course-event--中级 {
  background: linear-gradient(135deg, #d97706, #f59e0b);
}
.course-event--高级 {
  background: linear-gradient(135deg, #6d28d9, #7c3aed);
}

/* ===== 标题 ===== */
.section-heading {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
}
</style>
