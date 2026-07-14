<template>
  <div class="dashboard">
    <!-- ===== 1. 顶部图片横幅（健身主题大图 + 文字叠加） ===== -->
    <section class="hero-banner">
      <img
        class="hero-banner__img"
        src="/images/hero-bg.jpg"
        alt="健身房背景"
        loading="eager"
      />
      <!-- 暗色叠加层，保证文字可读 -->
      <div class="hero-banner__overlay"></div>
      <!-- 横幅文字内容 -->
      <div class="hero-banner__content">
        <h1 class="hero-banner__title">FITNESS PRO</h1>
        <p class="hero-banner__subtitle">专业健身房管理系统</p>
        <p class="hero-banner__desc">
          高效管理会员、教练、课程与器材，让运营更简单
        </p>
      </div>
    </section>

    <!-- ===== 2. 统计卡片 ===== -->
    <section class="dashboard__section">
      <div class="stat-cards" v-if="loading">
        <div class="stat-card" v-for="i in 5" :key="i">
          <div class="stat-card__icon skeleton-icon"></div>
          <div class="stat-card__value skeleton-text skeleton-text--lg"></div>
          <div class="stat-card__label skeleton-text"></div>
        </div>
      </div>
      <div class="stat-cards" v-else>
        <div class="stat-card">
          <div class="stat-card__icon">👤</div>
          <div class="stat-card__value">{{ stats?.memberCount ?? '--' }}</div>
          <div class="stat-card__label">会员总数</div>
          <span v-if="loadError" class="stat-card__error" title="数据加载失败">⚠️</span>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon">🏋️</div>
          <div class="stat-card__value">{{ stats?.coachCount ?? '--' }}</div>
          <div class="stat-card__label">教练总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon">📚</div>
          <div class="stat-card__value">{{ stats?.courseCount ?? '--' }}</div>
          <div class="stat-card__label">课程总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon">🔧</div>
          <div class="stat-card__value">{{ stats?.equipmentCount ?? '--' }}</div>
          <div class="stat-card__label">器材总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon">✅</div>
          <div class="stat-card__value">{{ todayCheckins }}</div>
          <div class="stat-card__label">今日签到</div>
        </div>
      </div>
    </section>

    <!-- ===== 3. 即将到期会员提醒 ===== -->
    <section class="dashboard__section" v-if="expiringMembers.length > 0">
      <div class="expire-alert">
        <div class="expire-alert__header">
          <span class="expire-alert__icon">⚠️</span>
          <h3 class="section-title" style="margin-bottom:0">即将到期会员</h3>
          <span class="expire-alert__count">{{ expiringMembers.length }} 人</span>
        </div>
        <div class="expire-cards">
          <div class="expire-card" v-for="m in expiringMembers" :key="m.id">
            <div class="expire-card__avatar">{{ m.avatar }}</div>
            <div class="expire-card__info">
              <span class="expire-card__name">{{ m.name }}</span>
              <span class="expire-card__type">{{ m.membershipType }} · {{ m.endDate }} 到期</span>
            </div>
            <div class="expire-card__days" :class="daysRemaining(m.endDate) <= 2 ? 'expire-card__days--urgent' : ''">
              {{ daysRemaining(m.endDate) === 0 ? '今天' : daysRemaining(m.endDate) + '天' }}
            </div>
            <button class="expire-card__btn" @click="router.push('/members')">续费</button>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 4. 器材维护提醒 ===== -->
    <section class="dashboard__section" v-if="overdueEquipment.length > 0">
      <div class="maintain-alert">
        <div class="maintain-alert__header">
          <span class="maintain-alert__icon">🔧</span>
          <h3 class="section-title" style="margin-bottom:0">超期未维护器材</h3>
          <span class="maintain-alert__count">{{ overdueEquipment.length }} 台</span>
        </div>
        <div class="maintain-cards">
          <div class="maintain-card" v-for="eq in overdueEquipment" :key="eq.id">
            <div class="maintain-card__info">
              <span class="maintain-card__name">{{ eq.name }}</span>
              <span class="maintain-card__meta">{{ eq.brand }} · {{ eq.location }} · 上次维护 {{ eq.lastMaintenance }}</span>
            </div>
            <div class="maintain-card__days">
              {{ daysSinceMaintenance(eq.lastMaintenance) }}天未维护
            </div>
            <button class="maintain-card__btn" @click="router.push('/equipment')">去维护</button>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 5. 图片卡片墙（健身氛围图） ===== -->
    <section class="dashboard__section">
      <h3 class="section-title">场馆掠影</h3>
      <div class="image-gallery">
        <div class="image-card">
          <img
            src="/images/strength-area.jpg"
            alt="力量训练区"
            loading="lazy"
          />
          <div class="image-card__label">力量训练区</div>
        </div>
        <div class="image-card">
          <img
            src="/images/free-weights-area.jpg"
            alt="自由器械区"
            loading="lazy"
          />
          <div class="image-card__label">自由器械区</div>
        </div>
        <div class="image-card">
          <img
            src="/images/cardio-area.jpg"
            alt="有氧运动区"
            loading="lazy"
          />
          <div class="image-card__label">有氧运动区</div>
        </div>
      </div>
    </section>

    <!-- ===== 6. 快捷操作 ===== -->
    <section class="dashboard__section">
      <h3 class="section-title">快捷操作</h3>
      <div class="quick-actions">
        <div class="quick-card quick-card--orange" @click="goToMembers">
          <span class="quick-card__icon">➕</span>
          <span class="quick-card__label">新增会员</span>
        </div>
        <div class="quick-card quick-card--purple" @click="goToCourses">
          <span class="quick-card__icon">📅</span>
          <span class="quick-card__label">排课管理</span>
        </div>
        <div class="quick-card quick-card--green" @click="goToAttendance">
          <span class="quick-card__icon">✅</span>
          <span class="quick-card__label">会员签到</span>
        </div>
        <div class="quick-card quick-card--blue" @click="handleSettings">
          <span class="quick-card__icon">⚙️</span>
          <span class="quick-card__label">系统设置</span>
        </div>
      </div>
    </section>

    <!-- ===== 7. 最近动态 ===== -->
    <section class="dashboard__section">
      <h3 class="section-title">最近动态</h3>
      <div class="activity-list" v-if="activitiesList.length > 0">
        <div class="activity-item" v-for="item in activitiesList" :key="item.id">
          <div class="activity-item__dot"></div>
          <div class="activity-item__content">
            <p class="activity-item__text">{{ item.content }}</p>
            <span class="activity-item__time">{{ item.time }}</span>
          </div>
        </div>
      </div>
      <div class="activity-list" v-else>
        <div class="activity-item">
          <div class="activity-item__dot"></div>
          <div class="activity-item__content">
            <p class="activity-item__text">暂无动态记录</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getDashboardStats } from '@/api/dashboard'
import { getActivities } from '@/api/activities'
import { getMembers } from '@/api/members'
import { getEquipment } from '@/api/equipment'
import { getAttendances } from '@/api/attendances'

const router = useRouter()
const stats = ref(null)
const loading = ref(true)
const loadError = ref(false)
const membersList = ref([])
const equipmentList = ref([])
const activitiesList = ref([])
const attendancesList = ref([])

/*
  即将到期会员 — 7 天内会员卡到期的会员
*/
const expiringMembers = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const sevenDaysLater = new Date(today)
  sevenDaysLater.setDate(sevenDaysLater.getDate() + 7)

  return membersList.value
    .filter((m) => {
      if (m.status !== 'active') return false
      const end = new Date(m.endDate)
      return end >= today && end <= sevenDaysLater
    })
    .sort((a, b) => new Date(a.endDate) - new Date(b.endDate))
})

/* 计算剩余天数 */
function daysRemaining(endDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const end = new Date(endDate)
  const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24))
  return diff
}

/*
  超期未维护器材 — 超过 90 天未维护且状态正常的器材
*/
const overdueEquipment = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const threshold = new Date(today)
  threshold.setDate(threshold.getDate() - 90)

  return equipmentList.value
    .filter((e) => {
      if (e.status !== 'normal') return false
      const lastMaintenance = new Date(e.lastMaintenance)
      return lastMaintenance < threshold
    })
    .sort((a, b) => new Date(a.lastMaintenance) - new Date(b.lastMaintenance))
})

/* 距上次维护的天数 */
function daysSinceMaintenance(date) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const last = new Date(date)
  return Math.ceil((today - last) / (1000 * 60 * 60 * 24))
}

/* 今日签到人数 */
const todayStr = new Date().toISOString().slice(0, 10)
const todayCheckins = computed(() =>
  attendancesList.value.filter((a) => a.date === todayStr).length
)

onMounted(async () => {
  try {
    const [statsData, membersData, equipmentData, activitiesData, attendancesData] =
      await Promise.all([
        getDashboardStats(),
        getMembers(),
        getEquipment(),
        getActivities(),
        getAttendances(),
      ])
    stats.value = statsData
    membersList.value = membersData
    equipmentList.value = equipmentData
    activitiesList.value = activitiesData
    attendancesList.value = attendancesData
  } catch (e) {
    console.error('获取仪表盘数据失败:', e)
    loadError.value = true
  } finally {
    loading.value = false
  }
})

/* 快捷操作 */
function goToMembers() { router.push('/members') }
function goToCourses() { router.push('/courses') }
function goToAttendance() { router.push('/attendance') }
function handleSettings() { router.push('/settings') }
</script>

<style scoped>

/* ===== 顶部横幅 ===== */
.hero-banner {
  position: relative;
  width: 100%;
  /* 16:9 比例，舒展大气，适合展示图片 */
  aspect-ratio: 16 / 9;
  min-height: 320px;
  max-height: 520px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  margin-bottom: 28px;
  box-shadow: var(--shadow-lg);
}
.hero-banner__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
/* 暗色渐变叠加层：底部更暗，顶部稍透明 */
.hero-banner__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    rgba(15, 15, 26, 0.45) 0%,
    rgba(15, 15, 26, 0.25) 40%,
    rgba(15, 15, 26, 0.65) 100%
  );
  z-index: 1;
}
/* 横幅文字 */
.hero-banner__content {
  position: absolute;
  left: 40px;
  bottom: 36px;
  z-index: 2;
  color: #ffffff;
}
.hero-banner__title {
  font-size: 32px;
  font-weight: 800;
  letter-spacing: 3px;
  margin-bottom: 6px;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
}
.hero-banner__subtitle {
  font-size: 16px;
  font-weight: 500;
  opacity: 0.9;
  margin-bottom: 8px;
}
.hero-banner__desc {
  font-size: 13px;
  opacity: 0.7;
  max-width: 360px;
}

/* ===== 通用区块间距 ===== */
.dashboard__section {
  margin-bottom: 28px;
}

/* ===== 统计卡片 ===== */
.stat-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  max-width: 100%;
}
.stat-card {
  background: var(--card-bg);
  border-radius: var(--radius-md);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  text-align: center;
  transition: box-shadow var(--transition-fast);
}
.stat-card:hover {
  box-shadow: var(--shadow-md);
}
.stat-card__icon { font-size: 32px; margin-bottom: 12px; }
.stat-card__value { font-size: 28px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
.stat-card__label { font-size: 13px; color: var(--text-secondary); }

/* ===== 即将到期会员提醒 ===== */
.expire-alert {
  background: linear-gradient(135deg, #fffbeb, #fff7ed);
  border: 1px solid #fde68a;
  border-radius: var(--radius-md);
  padding: 20px 24px;
  max-width: 100%;
}
.expire-alert__header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}
.expire-alert__icon { font-size: 20px; }
.expire-alert__count {
  margin-left: auto;
  background: #f59e0b;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 20px;
}
.expire-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 10px;
}
.expire-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  background: #ffffff;
  border-radius: var(--radius-sm);
  border: 1px solid #fde68a;
  transition: box-shadow var(--transition-fast);
}
.expire-card:hover { box-shadow: var(--shadow-sm); }
.expire-card__avatar {
  width: 40px; height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #f59e0b, #fbbf24);
  color: #fff; font-size: 15px; font-weight: 600;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.expire-card__info {
  flex: 1;
  display: flex; flex-direction: column;
  min-width: 0;
}
.expire-card__name { font-size: 15px; font-weight: 600; color: var(--text-primary); }
.expire-card__type { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }
.expire-card__days {
  font-size: 20px; font-weight: 700; color: #f59e0b;
  white-space: nowrap;
}
.expire-card__days--urgent { color: #ef4444; }
.expire-card__btn {
  padding: 6px 16px;
  border: none; border-radius: var(--radius-sm);
  background: var(--color-primary); color: #fff;
  font-size: 13px; font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background var(--transition-fast);
}
.expire-card__btn:hover { background: var(--color-primary-hover); }

/* ===== 超期未维护器材提醒 ===== */
.maintain-alert {
  background: linear-gradient(135deg, #eff6ff, #f0f9ff);
  border: 1px solid #bfdbfe;
  border-radius: var(--radius-md);
  padding: 20px 24px;
  max-width: 100%;
}
.maintain-alert__header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}
.maintain-alert__icon { font-size: 20px; }
.maintain-alert__count {
  margin-left: auto;
  background: #3b82f6;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 20px;
}
.maintain-cards {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.maintain-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  background: #ffffff;
  border-radius: var(--radius-sm);
  border: 1px solid #bfdbfe;
  transition: box-shadow var(--transition-fast);
}
.maintain-card:hover { box-shadow: var(--shadow-sm); }
.maintain-card__info {
  flex: 1;
  display: flex; flex-direction: column;
  min-width: 0;
}
.maintain-card__name { font-size: 15px; font-weight: 600; color: var(--text-primary); }
.maintain-card__meta { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }
.maintain-card__days {
  font-size: 14px; font-weight: 600; color: #3b82f6;
  white-space: nowrap;
}
.maintain-card__btn {
  padding: 6px 16px;
  border: none; border-radius: var(--radius-sm);
  background: #3b82f6; color: #fff;
  font-size: 13px; font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background var(--transition-fast);
}
.maintain-card__btn:hover { background: #2563eb; }

/* ===== 图片卡片墙 ===== */
.image-gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  max-width: 100%;
}
.image-card {
  position: relative;
  border-radius: var(--radius-md);
  overflow: hidden;
  aspect-ratio: 4 / 3;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: transform var(--transition-normal), box-shadow var(--transition-normal);
}
.image-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}
.image-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}
.image-card:hover img {
  transform: scale(1.05);
}
.image-card__label {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
}

/* ===== 快捷操作 ===== */
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
  max-width: 100%;
}
.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  max-width: 100%;
}
.quick-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 28px 16px;
  border-radius: var(--radius-md);
  color: #fff;
  font-weight: 500;
  cursor: pointer;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}
.quick-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}
.quick-card__icon { font-size: 28px; line-height: 1; }
.quick-card__label { font-size: 14px; }
.quick-card--orange { background: linear-gradient(135deg, #f97316, #fb923c); }
.quick-card--purple { background: linear-gradient(135deg, #7c3aed, #a78bfa); }
.quick-card--green  { background: linear-gradient(135deg, #059669, #34d399); }
.quick-card--blue   { background: linear-gradient(135deg, #2563eb, #60a5fa); }

/* ===== 动态列表骨架 ===== */
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 100%;
}
.activity-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  background: var(--card-bg);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-sm);
}
.activity-item__dot {
  width: 10px; height: 10px;
  border-radius: 50%;
  background: var(--color-primary);
  flex-shrink: 0;
}
.activity-item__skeleton {
  height: 14px;
  width: 60%;
  background: linear-gradient(90deg, #e5e7eb, #f3f4f6, #e5e7eb);
  border-radius: 4px;
  animation: shimmer 1.5s infinite;
}
.activity-item__text {
  font-size: 14px;
  color: var(--text-primary);
  margin-bottom: 4px;
}
.activity-item__time {
  font-size: 12px;
  color: var(--text-muted);
}
@keyframes shimmer {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

/* 骨架屏 */
.skeleton-icon {
  width: 32px; height: 32px;
  border-radius: 8px;
  background: linear-gradient(90deg, #e5e7eb, #f3f4f6, #e5e7eb);
  animation: shimmer 1.5s infinite;
  margin: 0 auto 12px;
}
.skeleton-text {
  height: 14px;
  border-radius: 4px;
  background: linear-gradient(90deg, #e5e7eb, #f3f4f6, #e5e7eb);
  animation: shimmer 1.5s infinite;
  margin-bottom: 4px;
  width: 60%;
}
.skeleton-text--lg {
  height: 28px; width: 50%;
  margin-bottom: 8px;
}

/* 加载错误提示 */
.stat-card__error {
  position: absolute;
  top: 8px;
  right: 10px;
  font-size: 14px;
  cursor: help;
}
.stat-card { position: relative; }
</style>
