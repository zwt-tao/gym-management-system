<template>
  <div class="page">
    <div class="page__toolbar">
      <h2 class="page__title">签到管理</h2>
      <div class="page__actions">
        <span class="today-badge">{{ todayDisplay }}</span>
      </div>
    </div>

    <!-- ===== 统计卡片 ===== -->
    <div class="stats-row">
      <div class="stat-mini stat-mini--blue">
        <span class="stat-mini__value">{{ todayTotal }}</span>
        <span class="stat-mini__label">今日签到人次</span>
      </div>
      <div class="stat-mini stat-mini--green">
        <span class="stat-mini__value">{{ currentInGym }}</span>
        <span class="stat-mini__label">当前在场</span>
      </div>
      <div class="stat-mini stat-mini--gray">
        <span class="stat-mini__value">{{ todayTotal - currentInGym }}</span>
        <span class="stat-mini__label">已签退</span>
      </div>
    </div>

    <div class="checkin-layout">
      <!-- ===== 左侧：会员搜索 + 签到 ===== -->
      <div class="checkin-left">
        <div class="panel">
          <h3 class="panel__title">🔍 会员签到</h3>
          <div class="search-box" style="margin-bottom: 12px;">
            <span class="search-box__icon">🔍</span>
            <input
              v-model="memberSearch"
              class="search-box__input"
              placeholder="输入会员姓名或手机号搜索..."
              @input="searchMembers"
            />
          </div>

          <!-- 加载中 -->
          <div v-if="dataLoading" class="empty-hint">加载中...</div>

          <!-- 搜索结果 -->
          <div v-else-if="memberSearch.trim() && searchedMembers.length > 0" class="member-results">
            <div
              v-for="m in searchedMembers"
              :key="m.id"
              class="member-row"
              :class="{ 'member-row--in': isInGym(m.id) }"
            >
              <div class="member-row__avatar">{{ m.avatar }}</div>
              <div class="member-row__info">
                <span class="member-row__name">{{ m.name }}</span>
                <span class="member-row__phone">{{ m.phone }} · {{ m.membershipType }}</span>
              </div>
              <span v-if="isInGym(m.id)" class="member-row__status">在场</span>
              <button
                v-else-if="canCreate('attendance')"
                class="btn btn--primary btn--sm"
                :disabled="m.status !== 'active'"
                @click="doCheckIn(m)"
              >
                {{ m.status === 'active' ? '签到' : '已过期' }}
              </button>
            </div>
          </div>
          <div v-else-if="memberSearch.trim() && searchedMembers.length === 0" class="empty-hint">
            未找到匹配的会员
          </div>
          <div v-else class="empty-hint">
            输入姓名或手机号搜索会员，点击签到
          </div>
        </div>
      </div>

      <!-- ===== 右侧：今日签到记录 ===== -->
      <div class="checkin-right">
        <div class="panel">
          <h3 class="panel__title">📋 今日签到记录</h3>
          <div v-if="dataLoading" class="empty-hint">加载中...</div>
          <div v-else-if="todayList.length === 0" class="empty-hint">暂无签到记录</div>
          <div class="checkin-list" v-else>
            <div
              v-for="record in todayList"
              :key="record.id"
              class="checkin-item"
              :class="{ 'checkin-item--active': !record.checkOutTime }"
            >
              <div class="checkin-item__left">
                <span class="checkin-item__name">{{ record.memberName }}</span>
                <span class="checkin-item__time">
                  {{ record.checkInTime.slice(11, 16) }}
                  <template v-if="record.checkOutTime">
                    → {{ record.checkOutTime.slice(11, 16) }}
                  </template>
                </span>
              </div>
              <div class="checkin-item__right">
                <span v-if="record.checkOutTime" class="checkin-item__tag checkin-item__tag--out">已签退</span>
                <span v-else class="checkin-item__tag checkin-item__tag--in">在场</span>
                <button
                  v-if="!record.checkOutTime && canUpdate('attendance')"
                  class="action-btn action-btn--delete"
                  @click="doCheckOut(record)"
                >
                  签退
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getMembers } from '@/api/members'
import { getAttendances, createAttendance, updateAttendance } from '@/api/attendances'
import { addActivity } from '@/api/activities'
import { canCreate, canUpdate } from '@/utils/permissions'
import { todayStr, nowStr } from '@/utils/helpers'
import { toast } from '@/composables/useToast'

/* 今天日期展示 */
const todayDisplay = computed(() => {
  const now = new Date()
  const weekNames = ['日', '一', '二', '三', '四', '五', '六']
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${weekNames[now.getDay()]}`
})

/* 数据 */
const membersList = ref([])
const attendancesList = ref([])
const dataLoading = ref(true)

/* 统计数据 */
const today = todayStr()
const todayList = computed(() =>
  attendancesList.value
    .filter((a) => a.date === today)
    .sort((a, b) => b.checkInTime.localeCompare(a.checkInTime))
)
const todayTotal = computed(() => todayList.value.length)
const currentInGym = computed(() =>
  attendancesList.value.filter((a) => !a.checkOutTime).length
)

function isInGym(memberId) {
  return attendancesList.value.some(
    (a) => a.memberId === memberId && a.date === today && !a.checkOutTime
  )
}

/* 会员搜索 */
const memberSearch = ref('')
const searchedMembers = ref([])

function searchMembers() {
  const q = memberSearch.value.trim().toLowerCase()
  if (!q) {
    searchedMembers.value = []
    return
  }
  searchedMembers.value = membersList.value
    .filter((m) => m.name.toLowerCase().includes(q) || m.phone.includes(q))
    .slice(0, 8)
}

/* 签到操作 */
async function doCheckIn(member) {
  try {
    await createAttendance({
      memberId: member.id,
      memberName: member.name,
      date: today,
      checkInTime: nowStr(),
      checkOutTime: null,
    })
    // 刷新签到数据
    attendancesList.value = await getAttendances()
    addActivity('attendance', `会员「${member.name}」签到入场`, '✅')
    memberSearch.value = ''
    searchedMembers.value = []
  } catch (err) {
    toast.error('签到失败：' + (err?.response?.data?.error || err.message))
  }
}

/* 签退操作 */
async function doCheckOut(record) {
  if (!confirm(`确认「${record.memberName}」签退离场？`)) return
  try {
    await updateAttendance(record.id, { checkOutTime: nowStr() })
    attendancesList.value = await getAttendances()
    addActivity('attendance', `会员「${record.memberName}」签退离场`, '👋')
  } catch (err) {
    toast.error('签退失败：' + (err?.response?.data?.error || err.message))
  }
}

onMounted(async () => {
  try {
    const [membersData, attendancesData] = await Promise.all([
      getMembers(), getAttendances(),
    ])
    membersList.value = membersData
    attendancesList.value = attendancesData
  } catch (err) {
    toast.error('加载签到数据失败：' + (err?.response?.data?.error || err.message))
  }
  dataLoading.value = false
})
</script>

<style scoped>
.today-badge {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
  background: #f3f4f6;
  padding: 6px 16px;
  border-radius: 20px;
}

/* 统计卡片 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
.stat-mini {
  background: var(--card-bg);
  border-radius: var(--radius-md);
  padding: 20px;
  text-align: center;
  box-shadow: var(--shadow-sm);
  border-top: 3px solid transparent;
}
.stat-mini--blue  { border-top-color: #3b82f6; }
.stat-mini--green { border-top-color: #10b981; }
.stat-mini--gray  { border-top-color: #9ca3af; }
.stat-mini__value {
  display: block;
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}
.stat-mini__label {
  font-size: 13px;
  color: var(--text-secondary);
}

/* 两栏布局 */
.checkin-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.panel {
  background: var(--card-bg);
  border-radius: var(--radius-md);
  padding: 24px;
  box-shadow: var(--shadow-sm);
}
.panel__title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

/* 会员搜索结果 */
.member-results {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 420px;
  overflow-y: auto;
}
.member-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: #f9fafb;
  border-radius: var(--radius-sm);
  transition: background var(--transition-fast);
}
.member-row:hover { background: #f3f4f6; }
.member-row--in { background: #f0fdf4; border: 1px solid #bbf7d0; }
.member-row__avatar {
  width: 36px; height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #f97316, #fb923c);
  color: #fff; font-size: 14px; font-weight: 600;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.member-row__info {
  flex: 1;
  display: flex; flex-direction: column;
  min-width: 0;
}
.member-row__name { font-size: 14px; font-weight: 500; }
.member-row__phone { font-size: 12px; color: var(--text-secondary); }
.member-row__status {
  font-size: 12px; font-weight: 500;
  color: #10b981;
  padding: 4px 10px;
  background: #d1fae5;
  border-radius: 12px;
}

/* 签到记录列表 */
.checkin-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 500px;
  overflow-y: auto;
}
.checkin-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: #f9fafb;
  border-radius: var(--radius-sm);
  border-left: 4px solid transparent;
}
.checkin-item--active {
  background: #f0fdf4;
  border-left-color: #10b981;
}
.checkin-item__left {
  display: flex; flex-direction: column;
}
.checkin-item__name { font-size: 14px; font-weight: 500; }
.checkin-item__time { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }
.checkin-item__right {
  display: flex;
  align-items: center;
  gap: 10px;
}
.checkin-item__tag {
  font-size: 12px; font-weight: 500;
  padding: 3px 10px;
  border-radius: 12px;
}
.checkin-item__tag--in  { background: #d1fae5; color: #065f46; }
.checkin-item__tag--out { background: #f3f4f6; color: #6b7280; }
</style>
