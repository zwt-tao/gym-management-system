<template>
  <div class="page">
    <h1 class="page__title" style="margin-bottom: 24px;">导出报表</h1>

    <!-- ===== 1. 会员报表 ===== -->
    <section class="report-section">
      <div class="report-card">
        <div class="report-card__header">
          <span class="report-card__icon">👤</span>
          <div class="report-card__header-text">
            <h3>会员报表</h3>
            <p>{{ members.length }} 条会员记录</p>
          </div>
          <button class="btn btn--primary" @click="exportMembers">导出 CSV</button>
        </div>
        <div class="report-card__fields">
          <span class="field-tag">姓名</span><span class="field-tag">性别</span>
          <span class="field-tag">手机号</span><span class="field-tag">会员卡类型</span>
          <span class="field-tag">开卡日期</span><span class="field-tag">到期日期</span>
          <span class="field-tag">状态</span><span class="field-tag">入会日期</span>
        </div>
      </div>
    </section>

    <!-- ===== 2. 教练报表 ===== -->
    <section class="report-section">
      <div class="report-card">
        <div class="report-card__header">
          <span class="report-card__icon">🏋️</span>
          <div class="report-card__header-text">
            <h3>教练报表</h3>
            <p>{{ coaches.length }} 条教练记录</p>
          </div>
          <button class="btn btn--primary" @click="exportCoaches">导出 CSV</button>
        </div>
        <div class="report-card__fields">
          <span class="field-tag">姓名</span><span class="field-tag">性别</span>
          <span class="field-tag">手机号</span><span class="field-tag">擅长领域</span>
          <span class="field-tag">教龄(年)</span><span class="field-tag">认证资质</span>
          <span class="field-tag">状态</span><span class="field-tag">入职日期</span>
        </div>
      </div>
    </section>

    <!-- ===== 3. 课程报表 ===== -->
    <section class="report-section">
      <div class="report-card">
        <div class="report-card__header">
          <span class="report-card__icon">📚</span>
          <div class="report-card__header-text">
            <h3>课程报表</h3>
            <p>{{ courses.length }} 条课程记录</p>
          </div>
          <button class="btn btn--primary" @click="exportCourses">导出 CSV</button>
        </div>
        <div class="report-card__fields">
          <span class="field-tag">课程名称</span><span class="field-tag">负责教练</span>
          <span class="field-tag">上课时间</span><span class="field-tag">报名/限额</span>
          <span class="field-tag">难度</span><span class="field-tag">价格</span>
          <span class="field-tag">状态</span>
        </div>
      </div>
    </section>

    <!-- ===== 4. 器材报表 ===== -->
    <section class="report-section">
      <div class="report-card">
        <div class="report-card__header">
          <span class="report-card__icon">🔧</span>
          <div class="report-card__header-text">
            <h3>器材报表</h3>
            <p>{{ equipment.length }} 种器材（共 {{ totalEquipCount }} 台）</p>
          </div>
          <button class="btn btn--primary" @click="exportEquipment">导出 CSV</button>
        </div>
        <div class="report-card__fields">
          <span class="field-tag">名称</span><span class="field-tag">类别</span>
          <span class="field-tag">品牌</span><span class="field-tag">数量</span>
          <span class="field-tag">存放位置</span><span class="field-tag">购入日期</span>
          <span class="field-tag">最近维护</span><span class="field-tag">状态</span>
        </div>
      </div>
    </section>

    <!-- ===== 5. 签到报表（含日期筛选） ===== -->
    <section class="report-section">
      <div class="report-card">
        <div class="report-card__header">
          <span class="report-card__icon">✅</span>
          <div class="report-card__header-text">
            <h3>签到报表</h3>
            <p>{{ filteredAttendances.length }} 条签到记录</p>
          </div>
          <button class="btn btn--primary" @click="exportAttendances">导出 CSV</button>
        </div>
        <div class="report-card__fields">
          <span class="field-tag">会员姓名</span><span class="field-tag">签到日期</span>
          <span class="field-tag">签到时间</span><span class="field-tag">签退时间</span>
        </div>
        <!-- 日期筛选 -->
        <div class="date-filter">
          <div class="form-group">
            <label>开始日期</label>
            <input type="date" v-model="dateRange.start" />
          </div>
          <div class="form-group">
            <label>结束日期</label>
            <input type="date" v-model="dateRange.end" />
          </div>
          <button class="btn btn--secondary btn--sm" @click="resetDateRange" style="align-self: flex-end;">重置</button>
        </div>
      </div>
    </section>

    <!-- ===== 6. 综合报表 ===== -->
    <section class="report-section">
      <div class="report-card report-card--highlight">
        <div class="report-card__header">
          <span class="report-card__icon">📦</span>
          <div class="report-card__header-text">
            <h3>综合报表</h3>
            <p>一键导出全部数据（会员 + 教练 + 课程 + 器材 + 签到）</p>
          </div>
          <button class="btn btn--primary" @click="exportAll">导出全部</button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getMembers } from '@/api/members'
import { getCoaches } from '@/api/coaches'
import { getCourses } from '@/api/courses'
import { getEquipment } from '@/api/equipment'
import { getAttendances } from '@/api/attendances'
import { exportCSV, exportAllCSV } from '@/utils/export'
import { toast } from '@/composables/useToast'

const members = ref([])
const coaches = ref([])
const courses = ref([])
const equipment = ref([])
const attendances = ref([])
const loading = ref(true)

// ===== 通用列定义 =====

const memberColumns = [
  { key: 'name', label: '姓名' },
  { key: 'gender', label: '性别', transform: (r) => r.gender === 'male' ? '男' : '女' },
  { key: 'phone', label: '手机号' },
  { key: 'membershipType', label: '会员卡类型' },
  { key: 'startDate', label: '开卡日期' },
  { key: 'endDate', label: '到期日期' },
  { key: 'status', label: '状态', transform: (r) => r.status === 'active' ? '活跃' : r.status === 'expired' ? '已过期' : '冻结' },
  { key: 'joinDate', label: '入会日期' },
]

const coachColumns = [
  { key: 'name', label: '姓名' },
  { key: 'gender', label: '性别', transform: (r) => r.gender === 'male' ? '男' : '女' },
  { key: 'phone', label: '手机号' },
  { key: 'specialties', label: '擅长领域', transform: (r) => (r.specialties || []).join('、') },
  { key: 'experience', label: '教龄(年)' },
  { key: 'certification', label: '认证资质' },
  { key: 'status', label: '状态', transform: (r) => r.status === 'active' ? '在职' : '离职' },
  { key: 'joinDate', label: '入职日期' },
]

const courseColumns = [
  { key: 'name', label: '课程名称' },
  { key: 'coachName', label: '负责教练', transform: (r) => coachNameMap.value[r.coachId] || '未知' },
  { key: 'schedule', label: '上课时间' },
  { key: 'enrolledCount', label: '已报名人数' },
  { key: 'maxStudents', label: '人数上限' },
  { key: 'difficulty', label: '难度' },
  { key: 'price', label: '价格(元)' },
  { key: 'status', label: '状态', transform: (r) => r.status === 'active' ? '开课中' : '已停课' },
]

const equipmentColumns = [
  { key: 'name', label: '名称' },
  { key: 'category', label: '类别' },
  { key: 'brand', label: '品牌' },
  { key: 'quantity', label: '数量' },
  { key: 'location', label: '存放位置' },
  { key: 'purchaseDate', label: '购入日期' },
  { key: 'lastMaintenance', label: '最近维护' },
  { key: 'status', label: '状态', transform: (r) => r.status === 'normal' ? '正常' : r.status === 'maintenance' ? '维护中' : '已报废' },
]

const attendanceColumns = [
  { key: 'memberName', label: '会员姓名' },
  { key: 'date', label: '签到日期' },
  { key: 'checkInTime', label: '签到时间' },
  { key: 'checkOutTime', label: '签退时间', transform: (r) => r.checkOutTime || '在场未签退' },
]

// ===== 教练 ID → 姓名映射（用于课程报表） =====
const coachNameMap = computed(() => {
  const map = {}
  coaches.value.forEach((c) => { map[c.id] = c.name })
  return map
})

// ===== 器材总数 =====
const totalEquipCount = computed(() => {
  return equipment.value.reduce((sum, e) => sum + (e.quantity || 0), 0)
})

// ===== 签到日期筛选 =====
const todayStr = new Date().toISOString().slice(0, 10)
const dateRange = ref({
  start: '',
  end: todayStr,
})

const filteredAttendances = computed(() => {
  let list = [...attendances.value]
  if (dateRange.value.start) list = list.filter((a) => a.date >= dateRange.value.start)
  if (dateRange.value.end) list = list.filter((a) => a.date <= dateRange.value.end)
  return list.sort((a, b) => b.checkInTime.localeCompare(a.checkInTime))
})

function resetDateRange() {
  dateRange.value.start = ''
  dateRange.value.end = todayStr
}

// ===== 导出方法 =====

function todayTag() {
  const now = new Date()
  return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
}

function exportMembers() {
  exportCSV(`会员报表_${todayTag()}`, memberColumns, members.value)
}

function exportCoaches() {
  exportCSV(`教练报表_${todayTag()}`, coachColumns, coaches.value)
}

function exportCourses() {
  exportCSV(`课程报表_${todayTag()}`, courseColumns, courses.value)
}

function exportEquipment() {
  exportCSV(`器材报表_${todayTag()}`, equipmentColumns, equipment.value)
}

function exportAttendances() {
  exportCSV(`签到报表_${todayTag()}`, attendanceColumns, filteredAttendances.value)
}

function exportAll() {
  exportAllCSV(`综合报表_${todayTag()}`, {
    '会员数据': { columns: memberColumns, data: members.value },
    '教练数据': { columns: coachColumns, data: coaches.value },
    '课程数据': { columns: courseColumns, data: courses.value },
    '器材数据': { columns: equipmentColumns, data: equipment.value },
    '签到数据': { columns: attendanceColumns, data: filteredAttendances.value },
  })
}

onMounted(async () => {
  try {
    const [m, c, cs, e, a] = await Promise.all([
      getMembers(), getCoaches(), getCourses(), getEquipment(), getAttendances(),
    ])
    members.value = m; coaches.value = c; courses.value = cs; equipment.value = e; attendances.value = a
  } catch (err) {
    toast.error('加载报表数据失败：' + (err?.response?.data?.error || err.message))
  }
  loading.value = false
})
</script>

<style scoped>
/* ===== 报表区块 ===== */
.report-section {
  max-width: 1000px;
  margin-bottom: 20px;
}

/* ===== 报表卡片 ===== */
.report-card {
  background: var(--card-bg);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  padding: 24px;
  transition: box-shadow var(--transition-fast);
}
.report-card:hover {
  box-shadow: var(--shadow-md);
}
.report-card--highlight {
  border: 2px solid var(--color-primary);
  background: linear-gradient(135deg, #fff, #fff7ed);
}

/* 卡片头部 */
.report-card__header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}
.report-card__icon {
  font-size: 28px;
  width: 48px;
  height: 48px;
  border-radius: var(--radius-sm);
  background: #f9fafb;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.report-card__header-text {
  flex: 1;
}
.report-card__header-text h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 2px;
}
.report-card__header-text p {
  font-size: 13px;
  color: var(--text-secondary);
}

/* 导出字段标签 */
.report-card__fields {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.field-tag {
  display: inline-block;
  padding: 3px 10px;
  background: #f3f4f6;
  border-radius: 20px;
  font-size: 12px;
  color: var(--text-secondary);
}

/* ===== 日期筛选 ===== */
.date-filter {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}
.date-filter .form-group {
  flex: 0 0 180px;
}
</style>
