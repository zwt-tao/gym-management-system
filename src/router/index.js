import { createRouter, createWebHistory } from 'vue-router'

/*
  路由设计说明：
  - 登录页是独立路由（不需要侧边栏布局）
  - 其余页面嵌套在 AppLayout 里（带侧边栏 + 顶栏）
  - 嵌套路由通过 <router-view /> 在 AppLayout 里渲染子页面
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
        path: 'equipment',
        name: 'Equipment',
        component: () => import('@/views/equipment/EquipmentList.vue'),
        meta: { title: '器材管理', icon: '🔧' },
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
*/
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title
    ? `${to.meta.title} - 健身房管理系统`
    : '健身房管理系统'

  // 直接从 localStorage 读取 token
  // 为什么不用 Pinia store？路由守卫执行时太早，直接读 localStorage 更可靠
  const token = localStorage.getItem('token')

  // 情况 1：访问需要登录的页面，但没有 token → 跳转登录页
  if (to.meta.requiresAuth && !token) {
    next('/login')
  }
  // 情况 2：已登录却访问 /login → 跳转仪表盘（没必要再登录一次）
  else if (to.path === '/login' && token) {
    next('/dashboard')
  }
  // 情况 3：正常放行
  else {
    next()
  }
})

export default router
