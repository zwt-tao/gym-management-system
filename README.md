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
    <img src="https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript" alt="TypeScript" />
  </a>
  <a href="https://github.com/zwt-tao/gym-management-system">
    <img src="https://img.shields.io/badge/Express-5.x-000000?logo=express" alt="Express" />
  </a>
  <a href="https://github.com/zwt-tao/gym-management-system">
    <img src="https://img.shields.io/badge/Docker-✓-2496ed?logo=docker" alt="Docker" />
  </a>
  <a href="https://github.com/zwt-tao/gym-management-system/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-blue" alt="License" />
  </a>
</p>

<br />

<h1 align="center">FITNESS PRO — 健身房管理系统</h1>

<p align="center">
  基于 <b>Vue 3 + TypeScript + Pinia + Express</b> 的全栈健身房运营管理平台<br />
  涵盖会员、教练、课程、器材、签到、排课、报表的完整业务闭环
</p>

---

## 平台简介

FITNESS PRO 是一套面向健身房日常运营的管理系统。前端采用 **Vue 3 Composition API** + **TypeScript** + **Pinia** + **Vue Router 4**，后端采用 **Express 5** + **JWT 鉴权**，通过 RESTful API 通信，支持 **Docker 一键部署**。

核心特点：

- **零依赖安装即用** — 无需 MySQL/Redis，clone 后两条命令即可启动
- **RBAC 三级权限模型** — 超级管理员 / 教练 / 前台，路由级 + 操作级双重权限控制
- **通用泛型 CRUD** — `useCrud<T>` 组合式函数消除 2000+ 行重复代码
- **CSS 设计系统** — CSS Variables 驱动的暗色模式 + 响应式布局
- **完整工程化体系** — ESLint 9 flat config + Prettier + Vitest + Playwright + Docker

---

## 技术栈

| 技术层 | 技术 | 说明 |
|--------|------|------|
| 框架 | **Vue 3** (3.5.x) | Composition API + `<script setup>` |
| 类型系统 | **TypeScript** | 泛型约束 + 接口定义（核心模块） |
| 构建 | **Vite** (8.x) | 开发服务器 + 生产打包 + 路径别名 |
| 状态管理 | **Pinia** (3.x) | 组合式 API 风格的轻量级状态管理 |
| 路由 | **Vue Router** (4.x) | 嵌套路由 + 懒加载 + 全局守卫 |
| HTTP | **Axios** (1.x) | 请求/响应拦截器统一 token 注入与错误处理 |
| 后端 | **Express** (5.x) | RESTful API + JWT 鉴权中间件 |
| 存储 | **JSON 文件** | 轻量级数据持久化（接口层与数据库解耦） |
| 测试 | **Vitest + Playwright** | 14 个单元测试 + E2E 测试 |
| 工程化 | **ESLint 9 + Prettier** | Flat config，0 报错 0 警告 |
| 部署 | **Docker + docker-compose** | 多阶段构建，一键启动 |

---

## 内置功能

| 序号 | 模块 | 功能描述 |
|:---:|------|---------|
| 1 | **仪表盘** | 统计卡片 + 到期会员提醒 + 器材维护警告 + 最近动态 + 快捷操作 |
| 2 | **会员管理** | 增删改查 + 手机号/日期校验 + 会员卡续费 + 报名课程查看 + 详情页 |
| 3 | **教练管理** | 增删改查 + 专业资质记录 + 授课记录 + 详情页 |
| 4 | **课程管理** | 增删改查 + 会员报名/取消报名 + 报名进度 + 已报名学员列表 + 详情页 |
| 5 | **器材管理** | 增删改查 + 维护状态追踪 + 超期警告 |
| 6 | **签到管理** | 搜索会员签到 + 签退 + 今日记录 + 在场统计 |
| 7 | **排课日历** | 周视图日历 + 排课字符串解析 + 课程冲突检测 |
| 8 | **导出报表** | CSV 格式导出各模块数据 + 一键全部导出 |
| 9 | **通知系统** | 铃铛图标 + 未读计数 + 下拉面板 + 点击跳转对应页面 |
| 10 | **系统设置** | 修改密码 + 数据管理（用量统计/重置） |
| 11 | **权限控制** | 3 种角色 + 路由级菜单过滤 + 操作级按钮显隐 |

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
├── server/                     # Express 后端
│   ├── index.js                # 入口：CRUD 路由工厂 + JWT 鉴权 + SPA fallback
│   └── data/                   # JSON 数据文件（运行时生成，.gitignore 忽略）
│
├── src/                        # Vue 3 前端
│   ├── main.js                 # 应用入口
│   ├── App.vue                 # 根组件
│   ├── style.css               # 全局样式 + CSS Variables 设计系统
│   │
│   ├── api/                    # API 调用层
│   │   ├── request.js          # Axios 实例 + 拦截器（token 注入 / 401 处理）
│   │   └── [members|coaches|courses|equipment|...].js
│   │
│   ├── mock/                   # 前端数据层
│   │   └── activities.js       # 全局活动日志（通知系统数据源）
│   │
│   ├── types/                  # TypeScript 类型定义
│   │   └── api.ts              # 实体接口 + 联合类型 + 泛型约束
│   │
│   ├── router/                 # 路由配置
│   │   └── index.js            # 路由表 + beforeEach 全局守卫 + onError 恢复
│   │
│   ├── stores/                 # Pinia 状态管理
│   │   └── auth.ts             # 认证 Store（token / userInfo / login / logout）
│   │
│   ├── composables/            # 组合式函数（逻辑复用）
│   │   ├── useCrud.ts          # 通用泛型 CRUD（搜索 + 分页 + 弹窗 + 增删改）
│   │   ├── useAuth.ts          # 登录/注册业务逻辑
│   │   ├── useTheme.js         # 暗色模式切换 + localStorage 持久化
│   │   ├── useToast.js         # 全局 Toast 通知（单例模式）
│   │   └── useNotifications.js # 通知系统（未读计数 + 下拉面板）
│   │
│   ├── components/layout/      # 布局组件
│   │   ├── AppLayout.vue       # 整体布局（侧边栏 + 顶栏 + router-view）
│   │   ├── HeaderBar.vue       # 顶栏（暗色模式切换 + 通知铃铛 + 用户菜单）
│   │   └── Sidebar.vue         # 侧边栏（导航菜单 + 移动端覆盖层 + 折叠）
│   │
│   ├── views/                  # 页面视图（11 个模块）
│   │   ├── login/              # 登录/注册
│   │   ├── dashboard/          # 仪表盘首页
│   │   ├── member/             # 会员管理（列表 + 详情）
│   │   ├── coach/              # 教练管理（列表 + 详情）
│   │   ├── course/             # 课程管理（列表 + 详情）
│   │   ├── equipment/          # 器材管理（列表 + 详情）
│   │   ├── attendance/         # 签到管理
│   │   ├── schedule/           # 排课日历
│   │   ├── reports/            # 导出报表
│   │   └── settings/           # 系统设置
│   │
│   └── utils/                  # 工具函数
│       ├── helpers.js          # 日期格式化 + 标签映射
│       ├── permissions.ts      # RBAC 权限矩阵（角色-路由-操作）
│       ├── validators.js       # 表单校验（手机号/日期/价格）
│       ├── storage.js          # localStorage 封装
│       └── export.js           # CSV 导出工具
│
├── e2e/                        # Playwright E2E 测试
│   ├── login.spec.js           # 登录流程测试
│   └── member.spec.js          # 会员 CRUD 流程测试
│
├── Dockerfile                  # 多阶段构建（builder + production）
├── docker-compose.yml          # 一键部署（app + dev profile）
├── eslint.config.js            # ESLint 9 flat config
├── tsconfig.json               # TypeScript 配置
└── index.html                  # HTML 入口
```

---

## 快速开始

### 环境要求

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x

### 开发模式

```bash
# 克隆项目
git clone https://github.com/zwt-tao/gym-management-system.git
cd gym-management-system

# 安装依赖
npm install

# 终端 1：启动后端 API
npm run server          # → http://localhost:3000

# 终端 2：启动前端开发服务器
npm run dev             # → http://localhost:5173
```

Vite 开发服务器通过 proxy 将 `/api` 请求转发到后端，前后端协同工作。

### 生产构建

```bash
npm run build           # 构建前端到 dist/
node server/index.js    # Express 托管前端 + API → http://localhost:3000
```

### Docker 部署

```bash
docker-compose up -d    # → http://localhost:3000
```

---

## 架构设计

### 三层数据流

```
视图层（Views）      →  用户交互与数据展示
    ↓
逻辑层（Composables） →  业务规则与逻辑复用（useCrud / useAuth / useNotifications）
    ↓
数据层（API / Mock）  →  数据读写与持久化（Express API → JSON 文件存储）
```

### 权限模型

```
路由级权限  →  roleRoutes 矩阵  →  侧边栏菜单过滤 + beforeEach 路由守卫拦截
操作级权限  →  roleActions 矩阵 →  按钮级 v-if 显隐控制
```

三种内置角色覆盖不同权限层级，所有规则集中在 `src/utils/permissions.ts` 中管理。

### 关键设计决策

- **DRY 原则**：`useCrud<T>` 泛型组合式函数服务于 4 个模块的列表页，消除重复代码
- **单一数据源**：每个实体数据只存一份，仪表盘等聚合页只读取不复制
- **TypeScript 渐进迁移**：核心模块（CRUD/权限/认证）使用 TS，视图组件保持 JS，兼顾类型安全与开发效率
- **CSS 工程化**：全局 CSS Variables 统一管理颜色/圆角/阴影/过渡，一套变量同时支持亮色与暗色主题

---

## 脚本命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 生产构建 |
| `npm run server` | 启动 Express 后端 |
| `npm run lint` | ESLint 检查 + 自动修复 |
| `npm run format` | Prettier 格式化 |
| `npm test` | 运行 Vitest 单元测试 |
| `npm run test:e2e` | 运行 Playwright E2E 测试 |
| `npm run test:all` | 运行全部测试 |

---

## 许可证

[MIT License](./LICENSE)

---

<p align="center">
  <sub>Built with 💪 by <a href="https://github.com/zwt-tao">zwt-tao</a></sub>
</p>
