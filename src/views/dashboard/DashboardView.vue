<template>
  <div class="dashboard">
    <!-- ===== 1. 顶部图片横幅（健身主题大图 + 文字叠加） ===== -->
    <section class="hero-banner">
      <img
        class="hero-banner__img"
        src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80"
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
      <div class="stat-cards">
        <div class="stat-card">
          <div class="stat-card__icon">👤</div>
          <div class="stat-card__value">--</div>
          <div class="stat-card__label">会员总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon">🏋️</div>
          <div class="stat-card__value">--</div>
          <div class="stat-card__label">教练总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon">📚</div>
          <div class="stat-card__value">--</div>
          <div class="stat-card__label">课程总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon">🔧</div>
          <div class="stat-card__value">--</div>
          <div class="stat-card__label">器材总数</div>
        </div>
      </div>
    </section>

    <!-- ===== 3. 图片卡片墙（健身氛围图） ===== -->
    <section class="dashboard__section">
      <h3 class="section-title">场馆掠影</h3>
      <div class="image-gallery">
        <div class="image-card">
          <img
            src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600&q=80"
            alt="力量训练区"
            loading="lazy"
          />
          <div class="image-card__label">力量训练区</div>
        </div>
        <div class="image-card">
          <img
            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80"
            alt="自由器械区"
            loading="lazy"
          />
          <div class="image-card__label">自由器械区</div>
        </div>
        <div class="image-card">
          <img
            src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&q=80"
            alt="有氧运动区"
            loading="lazy"
          />
          <div class="image-card__label">有氧运动区</div>
        </div>
      </div>
    </section>

    <!-- ===== 4. 快捷操作 ===== -->
    <section class="dashboard__section">
      <h3 class="section-title">快捷操作</h3>
      <div class="quick-actions">
        <div class="quick-card quick-card--orange">
          <span class="quick-card__icon">➕</span>
          <span class="quick-card__label">新增会员</span>
        </div>
        <div class="quick-card quick-card--purple">
          <span class="quick-card__icon">📅</span>
          <span class="quick-card__label">排课管理</span>
        </div>
        <div class="quick-card quick-card--green">
          <span class="quick-card__icon">📋</span>
          <span class="quick-card__label">导出报表</span>
        </div>
        <div class="quick-card quick-card--blue">
          <span class="quick-card__icon">⚙️</span>
          <span class="quick-card__label">系统设置</span>
        </div>
      </div>
    </section>

    <!-- ===== 5. 最近动态 ===== -->
    <section class="dashboard__section">
      <h3 class="section-title">最近动态</h3>
      <div class="activity-list">
        <div class="activity-item" v-for="i in 5" :key="i">
          <div class="activity-item__dot"></div>
          <div class="activity-item__content">
            <div class="activity-item__skeleton"></div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
// 仪表盘数据将在第四步实现
</script>

<style scoped>
.dashboard {
  /* 取消最大宽度限制，让横幅撑满 */
}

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
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  max-width: 1200px;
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

/* ===== 图片卡片墙 ===== */
.image-gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  max-width: 1200px;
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
  max-width: 1200px;
}
.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  max-width: 1200px;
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
  max-width: 1200px;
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
@keyframes shimmer {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
</style>
