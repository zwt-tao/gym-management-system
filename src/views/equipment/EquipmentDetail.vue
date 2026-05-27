<template>
  <div class="detail" v-if="equip">
    <!-- 返回按钮 -->
    <button class="back-btn" @click="router.push('/equipment')">
      ← 返回器材列表
    </button>

    <!-- ===== 器材基本信息卡片 ===== -->
    <div class="profile-card">
      <div class="profile-card__left">
        <div class="profile-avatar">{{ equip.name.charAt(0) }}</div>
        <div class="profile-basic">
          <h2 class="profile-name">{{ equip.name }}</h2>
          <span class="category-tag">{{ equip.category }}</span>
          <span :class="['tag', statusTagClass(equip.status)]">
            {{ statusLabel(equip.status) }}
          </span>
        </div>
      </div>
      <div class="profile-card__right">
        <span class="equip-count">× {{ equip.quantity }} 台</span>
        <button class="btn btn--secondary" @click="router.push('/equipment')">返回列表</button>
      </div>
    </div>

    <!-- ===== 详细信息网格 ===== -->
    <div class="info-grid">
      <div class="info-card">
        <h3 class="info-card__title">📋 基本信息</h3>
        <div class="info-row">
          <span class="info-row__label">器材名称</span>
          <span class="info-row__value font-bold">{{ equip.name }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">器材类别</span>
          <span class="info-row__value"><span class="category-tag">{{ equip.category }}</span></span>
        </div>
        <div class="info-row">
          <span class="info-row__label">品牌</span>
          <span class="info-row__value">{{ equip.brand }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">数量</span>
          <span class="info-row__value highlight">{{ equip.quantity }} 台</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">存放位置</span>
          <span class="info-row__value">{{ equip.location }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">购入日期</span>
          <span class="info-row__value">{{ equip.purchaseDate }}</span>
        </div>
      </div>

      <div class="info-card">
        <h3 class="info-card__title">🔧 维护信息</h3>
        <div class="info-row">
          <span class="info-row__label">最近维护</span>
          <span class="info-row__value">{{ equip.lastMaintenance }}</span>
        </div>
        <div class="info-row">
          <span class="info-row__label">距上次维护</span>
          <span class="info-row__value" :class="maintenanceDaysClass">
            {{ maintenanceDays }} 天
          </span>
        </div>
        <div class="info-row">
          <span class="info-row__label">维护状态</span>
          <span :class="['tag', statusTagClass(equip.status)]">
            {{ statusLabel(equip.status) }}
          </span>
        </div>
        <!-- 超期维护警告 -->
        <div v-if="equip.status === 'normal' && maintenanceDays > 90" class="maintain-warning">
          ⚠️ 该器材已超过 90 天未维护，建议尽快安排检修
        </div>
        <!-- 已报废提示 -->
        <div v-if="equip.status === 'scrapped'" class="scrapped-notice">
          🗑️ 该器材已于 {{ equip.lastMaintenance }} 后报废
        </div>
      </div>
    </div>

    <!-- ===== 器材使用时长 ===== -->
    <div class="info-card">
      <h3 class="info-card__title">⏱️ 使用概况</h3>
      <div class="usage-stats">
        <div class="usage-stat">
          <span class="usage-stat__value">{{ daysSincePurchase }}</span>
          <span class="usage-stat__label">购入天数</span>
        </div>
        <div class="usage-stat">
          <span class="usage-stat__value">{{ equip.quantity }}</span>
          <span class="usage-stat__label">在用数量</span>
        </div>
        <div class="usage-stat">
          <span class="usage-stat__value">{{ maintenanceDays }}</span>
          <span class="usage-stat__label">距上次维护天数</span>
        </div>
        <div class="usage-stat">
          <span class="usage-stat__value">{{ equip.location }}</span>
          <span class="usage-stat__label">存放区域</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 器材不存在 -->
  <div class="detail" v-else>
    <button class="back-btn" @click="router.push('/equipment')">← 返回器材列表</button>
    <div class="empty-state">
      <span class="empty-state__icon">🔍</span>
      <p>器材不存在或已移除</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { equipment } from '@/mock/equipment'

const route = useRoute()
const router = useRouter()

const equipId = computed(() => Number(route.params.id))
const equip = computed(() => equipment.find((e) => e.id === equipId.value) || null)

/* 距上次维护的天数 */
const maintenanceDays = computed(() => {
  if (!equip.value) return 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const last = new Date(equip.value.lastMaintenance)
  return Math.ceil((today - last) / (1000 * 60 * 60 * 24))
})

/* 购入天数 */
const daysSincePurchase = computed(() => {
  if (!equip.value) return 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const purchase = new Date(equip.value.purchaseDate)
  return Math.ceil((today - purchase) / (1000 * 60 * 60 * 24))
})

const maintenanceDaysClass = computed(() => {
  if (!equip.value || equip.value.status !== 'normal') return 'text-muted'
  if (maintenanceDays.value > 90) return 'text-danger'
  if (maintenanceDays.value > 60) return 'text-warning'
  return 'text-success'
})

function statusTagClass(status) {
  if (status === 'normal') return 'tag--green'
  if (status === 'maintenance') return 'tag--orange'
  return 'tag--red'
}

function statusLabel(status) {
  if (status === 'normal') return '正常'
  if (status === 'maintenance') return '维护中'
  return '已报废'
}
</script>

<style scoped>
.detail { max-width: 1000px; }

/* ===== 顶部卡片 ===== */
.profile-card {
  display: flex; justify-content: space-between; align-items: center;
  background: var(--card-bg); border-radius: var(--radius-lg);
  padding: 28px 32px; margin-bottom: 20px;
  box-shadow: var(--shadow-sm);
}
.profile-card__left { display: flex; align-items: center; gap: 20px; }
.profile-avatar {
  width: 72px; height: 72px; border-radius: 18px;
  background: linear-gradient(135deg, #2563eb, #60a5fa);
  color: #fff; font-size: 28px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 20px rgba(37, 99, 235, 0.3);
}
.profile-basic { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.profile-name { font-size: 24px; font-weight: 700; }
.profile-card__right { display: flex; align-items: center; gap: 20px; }

.equip-count {
  font-size: 24px; font-weight: 700; color: var(--color-primary);
}

/* ===== 信息网格 ===== */
.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }

.info-card {
  background: var(--card-bg); border-radius: var(--radius-md);
  padding: 24px; box-shadow: var(--shadow-sm);
  margin-bottom: 20px;
}
.info-card__title { font-size: 16px; font-weight: 600; margin-bottom: 16px; }
.info-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
.info-row:last-child { border-bottom: none; }
.info-row__label { font-size: 14px; color: var(--text-secondary); }
.info-row__value { font-size: 14px; font-weight: 500; }
.highlight { color: var(--color-primary); font-weight: 600; }
.font-bold { font-weight: 600; }

.category-tag { display: inline-block; padding: 2px 10px; background: #eff6ff; color: #2563eb; border-radius: 4px; font-size: 12px; font-weight: 500; }

/* 维护警告 / 报废提示 */
.maintain-warning {
  margin-top: 16px; padding: 12px 16px;
  background: #fffbeb; border: 1px solid #fde68a;
  border-radius: var(--radius-sm);
  font-size: 13px; color: #92400e;
}
.scrapped-notice {
  margin-top: 16px; padding: 12px 16px;
  background: #fef2f2; border: 1px solid #fecaca;
  border-radius: var(--radius-sm);
  font-size: 13px; color: #991b1b;
}

/* 使用概况 */
.usage-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.usage-stat {
  text-align: center;
  padding: 16px 8px;
  background: #f9fafb;
  border-radius: var(--radius-sm);
}
.usage-stat__value {
  display: block;
  font-size: 22px; font-weight: 700;
  color: var(--color-primary);
  margin-bottom: 4px;
}
.usage-stat__label {
  font-size: 12px; color: var(--text-secondary);
}
</style>
