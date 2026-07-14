<template>
  <!--
    整体布局 — 侧边栏 + 顶栏 + 内容区
    登录页不使用此布局（由路由决定）
  -->
  <div class="app-layout">
    <!-- 左侧：固定侧边栏 -->
    <Sidebar
      :mobile-open="sidebarOpen"
      @close="sidebarOpen = false"
    />

    <!-- 右侧：顶栏 + 可滚动内容区 -->
    <div class="app-layout__main">
      <HeaderBar @toggle-sidebar="sidebarOpen = !sidebarOpen" />

      <!--
        内容区设为可滚动
        backdrop-filter 需要内容「穿过」 sticky header 才能看到模糊效果
      -->
      <main class="app-layout__content">
        <!-- :key 确保快速切换页面时组件完全销毁重建，避免渲染竞态 -->
        <router-view :key="$route.fullPath" />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Sidebar from './Sidebar.vue'
import HeaderBar from './HeaderBar.vue'

const sidebarOpen = ref(false)
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;           /* 锁定全屏高度，防止 body 滚动 */
  overflow: hidden;         /* 禁止整体页面滚动 */
}

/* 右侧区域：占满剩余宽度，自身可垂直滚动 */
.app-layout__main {
  margin-left: var(--sidebar-width);
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow-y: auto;         /* ← 这里是滚动容器 */
  position: relative;       /* 为 sticky header 提供定位参照 */
}

/* 内容区：撑满剩余高度，有呼吸感边距 */
.app-layout__content {
  flex: 1;
  padding: 28px;
}

/* ===== 响应式：移动端 ===== */
@media (max-width: 768px) {
  .app-layout__main {
    margin-left: 0;
  }
  .app-layout__content {
    padding: 16px;
  }
}
</style>
