import { createRouter, createWebHistory } from 'vue-router'
import { canAccessRoute } from '@/utils/permissions'

/*
  路由设计说明：
  - 登录页是独立路由（不需要侧边栏布局）
  - 其余页面嵌套在 AppLayout 里（带侧边栏 + 顶栏）
  - 嵌套路由通过 <router-view /> 在 AppLayout 里渲染子页面
  - 角色权限通过 beforeEach 守卫 + canAccessRoute 实现
*/

const routes = [
  {
    path: '/login',
    name: 'Login',
    // 路由懒加载：只有访问 /login 时才加载登录页面组件
    component: () => import('@/views/login/LoginView.vue'),
    meta: { title: '登录', noAuth: true },
  },
  {
    path: '/',
    // AppLayout 作为父级布局，不直接显示业务内容
    component: () => import('@/components/layout/AppLayout.vue'),
    // 进入该布局下的所有页面都需要登录（路由守卫会检查）
    meta: { requiresAuth: true },
    // 子路由会渲染到 AppLayout 里的 <router-view />
    children: [
      {
        path: '',                    // 访问 / 时自动重定向
        redirect: '/dashboard',
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: '仪表盘', icon: '📊' },
      },
      {
        path: 'members',
        name: 'Members',
        component: () => import('@/views/member/MemberList.vue'),
        meta: { title: '会员管理', icon: '👤' },
      },
      {
        path: 'members/:id',
        name: 'MemberDetail',
        component: () => import('@/views/member/MemberDetail.vue'),
        meta: { title: '会员详情' },
      },
      {
        path: 'coaches',
        name: 'Coaches',
        component: () => import('@/views/coach/CoachList.vue'),
        meta: { title: '教练管理', icon: '🏋️' },
      },
      {
        path: 'coaches/:id',
        name: 'CoachDetail',
        component: () => import('@/views/coach/CoachDetail.vue'),
        meta: { title: '教练详情' },
      },
      {
        path: 'courses',
        name: 'Courses',
        component: () => import('@/views/course/CourseList.vue'),
        meta: { title: '课程管理', icon: '📚' },
      },
      {
        path: 'courses/:id',
        name: 'CourseDetail',
        component: () => import('@/views/course/CourseDetail.vue'),
        meta: { title: '课程详情' },
      },
      {
        path: 'equipment',
        name: 'Equipment',
        component: () => import('@/views/equipment/EquipmentList.vue'),
        meta: { title: '器材管理', icon: '🔧' },
      },
      {
        path: 'equipment/:id',
        name: 'EquipmentDetail',
        component: () => import('@/views/equipment/EquipmentDetail.vue'),
        meta: { title: '器材详情' },
      },
      {
        path: 'attendance',
        name: 'Attendance',
        component: () => import('@/views/attendance/AttendanceView.vue'),
        meta: { title: '签到管理', icon: '✅' },
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/settings/SettingsView.vue'),
        meta: { title: '系统设置', icon: '⚙️' },
      },
      {
        path: 'reports',
        name: 'Reports',
        component: () => import('@/views/reports/ReportsView.vue'),
        meta: { title: '导出报表', icon: '📋' },
      },
      {
        path: 'schedule',
        name: 'Schedule',
        component: () => import('@/views/schedule/CoachScheduleView.vue'),
        meta: { title: '排课日历', icon: '📅' },
      },
    ],
  },
  {
    // 所有不匹配的路径重定向到仪表盘
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  // createWebHistory：URL 不带 # 号，看着像正经网站
  // 缺点是需要服务器端配合（Vite 开发模式已自动处理）
  history: createWebHistory(),
  routes,
})

/*
  全局前置守卫 — 每次路由跳转前执行
  这是整个系统的"门禁"，检查用户是否有权限访问目标页面
  两层检查：① 是否登录  ② 角色是否有权限
*/
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title
    ? `${to.meta.title} - 健身房管理系统`
    : '健身房管理系统'

  // 直接从 localStorage 读取 token（比 Pinia store 更早可用）
  const token = localStorage.getItem('token')

  // 情况 1：访问需要登录的页面，但没有 token → 跳转登录页
  if (to.meta.requiresAuth && !token) {
    next('/login')
    return
  }

  // 情况 2：已登录却访问 /login → 跳转仪表盘（没必要再登录一次）
  if (to.path === '/login' && token) {
    next('/dashboard')
    return
  }

  // 情况 3：已登录，但角色无权限访问目标页面 → 跳转仪表盘
  // 关键防护：如果目标已经是 /dashboard，则直接放行，避免死循环重定向
  if (to.meta.requiresAuth && token && !canAccessRoute(to.path)) {
    if (to.path === '/dashboard') {
      // /dashboard 对所有角色开放，如果走到这里说明 canAccessRoute 异常，
      // 直接放行以避免无限重定向导致页面空白
      console.warn('[路由守卫] canAccessRoute 对 /dashboard 返回了 false，已强制放行')
      next()
      return
    }
    next('/dashboard')
    return
  }

  // 情况 4：正常放行
  next()
})

/*
  全局错误处理 — 导航过程中出现异常时的恢复机制
  捕获包括：组件懒加载失败、redirect 死循环、guard 抛出异常 等
  出现错误后自动跳转到仪表盘，避免页面白屏
*/
router.onError((error) => {
  console.error('[路由错误恢复] 导航过程中出现异常，正在跳转到仪表盘:', error.message || error)

  // 如果当前已在仪表盘，不做无意义的重定向
  if (router.currentRoute.value.path === '/dashboard') return

  // 延迟一帧再跳转，避免在错误处理中间触发新的错误
  setTimeout(() => {
    router.push('/dashboard').catch(() => {
      // 连 /dashboard 都跳不过去，最后兜底：强制刷新
      window.location.href = '/dashboard'
    })
  }, 0)
})

export default router
