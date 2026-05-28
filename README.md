<p align="center">
  <a href="https://github.com/zwt-tao/gym-management-system">
    <img src="https://img.shields.io/badge/Vue-3.5.x-brightgreen?logo=vue.js" alt="Vue" />
  </a>
  <a href="https://github.com/zwt-tao/gym-management-system">
    <img src="https://img.shields.io/badge/Vite-8.x-646cff?logo=vite" alt="Vite" />
  </a>
  <a href="https://github.com/zwt-tao/gym-management-system">
    <img src="https://img.shields.io/badge/Pinia-3.x-f7d023?logo=pinia" alt="Pinia" />
  </a>
  <a href="https://github.com/zwt-tao/gym-management-system">
    <img src="https://img.shields.io/badge/Express-5.x-000000?logo=express" alt="Express" />
  </a>
  <a href="https://github.com/zwt-tao/gym-management-system/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-blue" alt="License" />
  </a>
</p>

<br />

<h1 align="center">FITNESS PRO — 健身房管理系统</h1>

<p align="center">
  基于 <b>Vue 3 + Pinia + Express</b> 前后端分离架构的健身房运营管理平台<br />
  涵盖会员、教练、课程、器材、签到、排课、报表的完整业务闭环
</p>

---

## 平台简介

FITNESS PRO 是一套面向健身房日常运营的管理系统。前端采用 **Vue 3 组合式 API** + **Pinia 状态管理** + **Vue Router 4**，后端采用 **Express 5** + **JSON 文件存储**，前后端通过 RESTful API 通信。

核心设计理念：**零依赖安装即用** —— 不需要安装 MySQL、Redis 等数据库，clone 后两条命令即可启动完整的前后端。

**配套学习资料**：
- [`学习笔记/项目完全指南-零基础版.md`](./学习笔记/项目完全指南-零基础版.md) — 14 章从零讲透架构、范式、数据流
- [`学习笔记/ElementPlus对比示范.html`](./学习笔记/ElementPlus对比示范.html) — 手写 UI vs 组件库 可视化对比

---

## 技术栈

| 技术层 | 技术 | 版本 | 说明 |
|--------|------|------|------|
| 框架 | **Vue 3** | 3.5.x | Composition API + `<script setup>` 语法 |
| 构建 | **Vite** | 8.x | 开发服务器 + 生产打包 |
| 状态管理 | **Pinia** | 3.x | Vue 官方推荐的轻量级状态管理 |
| 路由 | **Vue Router** | 4.x | 嵌套路由 + 全局守卫 + 懒加载 |
| HTTP | **Axios** | 1.x | 请求/响应拦截器统一处理 |
| 后端 | **Express** | 5.x | RESTful API 服务器 |
| 存储 | **JSON 文件** | — | 学习阶段的数据持久化方案 |
| 持久化 | **localStorage** | — | 浏览器端数据持久化 |
| 导出 | **纯 JS** | — | CSV 导出（BOM + 字段转义） |

---

## 内置功能

| 序号 | 模块 | 功能描述 |
|:---:|------|---------|
| 1 | **仪表盘** | 统计卡片 + 到期会员提醒 + 器材维护警告 + 最近动态 |
| 2 | **会员管理** | 增删改查 + 会员卡续费 + 报名课程查看 |
| 3 | **教练管理** | 增删改查 + 专业资质记录 + 授课记录 |
| 4 | **课程管理** | 增删改查 + 会员报名/取消报名 + 报名进度 |
| 5 | **器材管理** | 增删改查 + 维护状态追踪（超期警告） |
| 6 | **签到管理** | 搜索会员签到 + 签退 + 今日记录 + 在场统计 |
| 7 | **排课日历** | 周视图日历 + 排课字符串解析 + 课程冲突检测 |
| 8 | **导出报表** | CSV 格式导出各模块数据 + 一键全部导出 |
| 9 | **通知系统** | 头栏铃铛 + 未读计数 + 下拉面板 + 点击跳转 |
| 10 | **系统设置** | 修改密码 + 数据管理（用量统计/一键清空） |
| 11 | **权限控制** | 3 种角色 + 路由级/操作级双重权限矩阵 |

---

## 演示账号

| 角色 | 用户名 | 密码 | 权限范围 |
|------|--------|------|---------|
| 超级管理员 | `admin` | `123456` | 全部功能，含删除权限 |
| 教练 | `coach01` | `123456` | 仪表盘 + 会员查看 + 课程管理 + 签到 |
| 前台员工 | `staff01` | `123456` | 仪表盘 + 会员增删 + 课程 + 器材 + 签到 |

---

## 项目结构

```
gym-management-system/
│
├── server/                     # ═══ 后端 Express 服务 ═══
│   ├── index.js                # 服务器入口（CRUD 路由工厂 + 认证 + 统计）
│   └── data/                   # JSON 数据文件（.gitignore 忽略）
│
├── src/                        # ═══ 前端 Vue 应用 ═══
│   ├── main.js                 # 应用入口（创建 Vue 实例 + 插件注册）
│   ├── App.vue                 # 根组件
│   ├── style.css               # 全局样式 + CSS 变量 + 共享组件样式
│   │
│   ├── api/                    # API 调用层（axios 封装）
│   │   ├── request.js          # Axios 实例 + 请求/响应拦截器
│   │   ├── auth.js             # 登录/注册/改密 API
│   │   └── [members|coaches|courses|equipment|...].js  # 各模块 CRUD API
│   │
│   ├── mock/                   # 模拟数据层（前端内置数据库）
│   │   ├── members.js          # 会员数据 + 统计（reactive + localStorage 持久化）
│   │   ├── coaches.js          # 教练数据
│   │   ├── courses.js          # 课程数据
│   │   ├── equipment.js        # 器材数据
│   │   ├── enrollments.js      # 报名数据（会员↔课程多对多中间表）
│   │   ├── attendances.js      # 签到数据（签到/签退/在场统计）
│   │   ├── activities.js       # 全局活动日志（通知系统数据源）
│   │   ├── dashboard.js        # 仪表盘聚合统计
│   │   └── users.js            # 用户账号 + 登录/注册模拟
│   │
│   ├── router/                 # 路由配置
│   │   └── index.js            # 路由表 + 全局前置守卫（登录+权限检查）
│   │
│   ├── stores/                 # Pinia 状态管理
│   │   └── auth.js             # 认证 Store（token/用户信息/登录/退出）
│   │
│   ├── composables/            # 组合式函数（逻辑复用）
│   │   ├── useAuth.js          # 登录/注册/退出业务逻辑
│   │   ├── useCrud.js          # 通用 CRUD：搜索 + 分页 + 弹窗 + 增删改
│   │   └── useNotifications.js # 通知系统：未读计数 + 下拉面板 + 已读标记
│   │
│   ├── components/layout/      # 布局组件
│   │   ├── AppLayout.vue       # 整体布局（Sidebar + HeaderBar + router-view）
│   │   ├── HeaderBar.vue       # 顶栏（标题 + 通知铃铛 + 用户信息）
│   │   └── Sidebar.vue         # 侧边栏（Logo + 动态导航菜单 + 退出）
│   │
│   ├── views/                  # 页面视图
│   │   ├── login/LoginView.vue          # 登录/注册页
│   │   ├── dashboard/DashboardView.vue  # 仪表盘首页
│   │   ├── member/MemberList.vue        # 会员列表
│   │   ├── member/MemberDetail.vue      # 会员详情
│   │   ├── coach/CoachList.vue          # 教练列表
│   │   ├── coach/CoachDetail.vue        # 教练详情
│   │   ├── course/CourseList.vue        # 课程列表
│   │   ├── course/CourseDetail.vue      # 课程详情
│   │   ├── equipment/EquipmentList.vue  # 器材列表
│   │   ├── equipment/EquipmentDetail.vue # 器材详情
│   │   ├── attendance/AttendanceView.vue # 签到管理
│   │   ├── schedule/CoachScheduleView.vue # 排课日历
│   │   ├── reports/ReportsView.vue      # 导出报表
│   │   └── settings/SettingsView.vue    # 系统设置
│   │
│   └── utils/                  # 工具函数
│       ├── helpers.js          # 日期格式化 + 难度/状态标签映射
│       ├── permissions.js      # 角色-路由-操作 权限矩阵
│       ├── storage.js          # localStorage 读写封装（loadData/saveData）
│       └── export.js           # CSV 导出工具（BOM + 字段转义 + Blob 下载）
│
├── 学习笔记/                    # 配套学习资料
│   ├── 项目完全指南-零基础版.md    # 14 章完整学习指南
│   └── ElementPlus对比示范.html   # 手写 UI vs 组件库可视化对比
│
├── package.json                # 依赖配置 + 脚本命令
├── vite.config.js              # Vite 配置（@ 别名 + Vue 插件）
└── index.html                  # HTML 入口
```

---

## 快速开始

### 环境要求

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x

### 启动前端（开发模式）

```bash
# 克隆项目
git clone https://github.com/zwt-tao/gym-management-system.git

# 进入目录
cd gym-management-system

# 安装依赖
npm install

# 启动开发服务器
npm run dev
# → http://localhost:5173
```

### 启动后端 API（可选）

如果不启动后端，项目会使用前端内置的 mock 数据层运行，所有 CRUD 操作走 localStorage 持久化。

```bash
# 启动 Express 服务器
npm run server
# → http://localhost:3000
```

启动后端后，`src/composables/useAuth.js` 中的登录请求会走真实 API，其他模块仍走前端 mock。这是一种渐进式对接策略。

### 构建生产版本

```bash
npm run build    # 输出到 dist/
npm run preview  # 预览构建结果
```

---

## 架构设计

### 三层数据流

```
视图层（Views）      →  用户交互，展示数据
    ↓
逻辑层（Composables） →  业务规则，复用逻辑（useCrud / useAuth / useNotifications）
    ↓
数据层（Mock / API）  →  数据读写，持久化（reactive 数组 → localStorage → JSON 文件）
```

### 权限模型

```
路由级权限  →  roleRoutes 矩阵  →  Sidebar 菜单过滤 + beforeEach 守卫拦截
操作级权限  →  roleActions 矩阵 →  v-if="canDelete('members')" 按钮显隐
```

三种内置角色（超级管理员 / 教练 / 前台）覆盖不同权限层级，所有规则集中在 `src/utils/permissions.js` 一个文件中。

### 编程范式

本项目采用 **函数式 + 组件化** 范式，而非 Java 后端常见的面向对象范式：

- 数据用 `reactive()` / `ref()` 变成响应式数据
- 复用逻辑用 composable 函数封装（`useCrud` 一个函数服务 4 个列表模块）
- UI 用 Vue 单文件组件（`.vue`）声明式描述
- 数据变化自动驱动视图更新（`UI = f(state)`）

详见 [`学习笔记/项目完全指南-零基础版.md`](./学习笔记/项目完全指南-零基础版.md) 第 2 章「编程范式」。

---

## 开发说明

### 为什么用 JSON 文件而不是数据库？

学习阶段降低环境复杂度。JSON 文件可读可改（用记事本打开即可查看），无需安装配置 MySQL/MongoDB。迁移到真实数据库时，只需替换 `server/index.js` 中的 `readJSON`/`writeJSON` 为数据库操作，前端代码完全不变。

### 为什么同时有 mock/ 和 api/ 两层？

这是一种渐进式架构演进策略：

- `src/mock/` — 当前活跃的数据层，CRUD 直接操作 reactive 数组
- `src/api/` — 为后端迁移预留的接口层，格式已对齐 RESTful 规范

当前认证模块（登录/注册/改密）已切换到真实 API 调用，其他模块逐步迁移。

### 代码设计原则

- **DRY 原则**：`useCrud.js` 消除了 4 个列表页的 600+ 行重复代码
- **单一数据源**：每个实体的数据只存在一个 reactive 数组中，仪表盘等聚合页只读取不复制
- **YAGNI 原则**：通知系统复用 activities 日志而非新建通知表，够用为止

---

## 许可证

[MIT License](./LICENSE)

---

<p align="center">
  <sub>Built with 💪 by <a href="https://github.com/zwt-tao">zwt-tao</a></sub>
</p>
