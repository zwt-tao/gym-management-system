import express from 'express'
import cors from 'cors'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import jwt from 'jsonwebtoken'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
// 数据目录：Render 生产环境通过环境变量 DATA_DIR 指向持久化磁盘
// 本地开发未设置此变量时，默认使用 server/data/
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data')

const JWT_SECRET = process.env.JWT_SECRET || 'gym_fitness_pro_secret_2026'
const JWT_EXPIRES_IN = '7d'

const app = express()
app.use(cors())
app.use(express.json())

// 生产环境：托管前端构建产物
const DIST_DIR = path.join(__dirname, '..', 'dist')
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
}

// ================================================
// JSON 文件存储工具
// ================================================

/* 确保 data 目录存在 */
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

/* 读取 JSON 文件 */
function readJSON(filename) {
  const filePath = path.join(DATA_DIR, filename)
  if (!fs.existsSync(filePath)) return null
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  } catch {
    return null
  }
}

/* 写入 JSON 文件 */
function writeJSON(filename, data) {
  fs.writeFileSync(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2), 'utf-8')
}

/* 获取或初始化数据 */
function getStore(name, defaults) {
  const filename = name + '.json'
  let data = readJSON(filename)
  if (!data) {
    data = defaults
    writeJSON(filename, data)
  }
  return {
    read() {
      return readJSON(filename) || defaults
    },
    write(newData) {
      writeJSON(filename, newData)
    },
    nextId() {
      const list = this.read()
      return list.length > 0 ? Math.max(...list.map((i) => i.id)) + 1 : 1
    },
  }
}

// ================================================
// 默认数据
// ================================================

const defaultUsers = [
  { id: 1, username: 'admin', password: '123456', nickname: '管理员', role: 'super_admin', avatar: '管' },
  { id: 2, username: 'coach01', password: '123456', nickname: '张教练', role: 'coach', avatar: '张' },
  { id: 3, username: 'staff01', password: '123456', nickname: '李前台', role: 'staff', avatar: '李' },
]

const defaultMembers = [
  { id: 1, name: '李明', phone: '13800001001', gender: 'male', membershipType: '年卡', startDate: '2026-01-15', endDate: '2027-01-14', status: 'active', joinDate: '2026-01-15', avatar: '李' },
  { id: 2, name: '王芳', phone: '13800001002', gender: 'female', membershipType: '季卡', startDate: '2026-03-01', endDate: '2026-06-01', status: 'active', joinDate: '2026-03-01', avatar: '王' },
  { id: 3, name: '张伟', phone: '13800001003', gender: 'male', membershipType: '月卡', startDate: '2026-05-01', endDate: '2026-06-01', status: 'expired', joinDate: '2026-05-01', avatar: '张' },
  { id: 4, name: '赵丽', phone: '13800001004', gender: 'female', membershipType: '年卡', startDate: '2025-09-01', endDate: '2026-09-01', status: 'active', joinDate: '2025-09-01', avatar: '赵' },
  { id: 5, name: '刘洋', phone: '13800001005', gender: 'male', membershipType: '半年卡', startDate: '2026-02-01', endDate: '2026-08-01', status: 'active', joinDate: '2026-02-01', avatar: '刘' },
  { id: 6, name: '陈静', phone: '13800001006', gender: 'female', membershipType: '季卡', startDate: '2026-04-15', endDate: '2026-07-15', status: 'active', joinDate: '2026-04-15', avatar: '陈' },
  { id: 7, name: '周杰', phone: '13800001007', gender: 'male', membershipType: '年卡', startDate: '2026-01-01', endDate: '2027-01-01', status: 'active', joinDate: '2026-01-01', avatar: '周' },
  { id: 8, name: '吴敏', phone: '13800001008', gender: 'female', membershipType: '月卡', startDate: '2026-05-20', endDate: '2026-06-20', status: 'active', joinDate: '2026-05-20', avatar: '吴' },
]

const defaultCoaches = [
  { id: 1, name: '张教练', phone: '13800002001', gender: 'male', specialties: ['增肌', '减脂', '体能训练'], experience: 8, certification: 'NSCA-CPT', status: 'active', joinDate: '2024-03-01', avatar: '张' },
  { id: 2, name: '王教练', phone: '13800002002', gender: 'female', specialties: ['瑜伽', '普拉提', '产后恢复'], experience: 6, certification: 'RYT-500', status: 'active', joinDate: '2024-06-01', avatar: '王' },
  { id: 3, name: '刘教练', phone: '13800002003', gender: 'male', specialties: ['搏击', '拳击', '综合格斗'], experience: 10, certification: 'ACE-CPT', status: 'active', joinDate: '2023-09-01', avatar: '刘' },
  { id: 4, name: '赵教练', phone: '13800002004', gender: 'female', specialties: ['动感单车', '有氧操', '体能训练'], experience: 5, certification: 'NASM-CPT', status: 'active', joinDate: '2025-01-01', avatar: '赵' },
]

const defaultCourses = [
  { id: 1, name: '燃脂搏击操', coachId: 3, schedule: '每周一、三、五 19:00-20:00', maxStudents: 30, enrolledCount: 28, difficulty: '中级', price: 2000, status: 'active', description: '结合拳击、跆拳道等动作的高强度有氧课程' },
  { id: 2, name: '瑜伽入门', coachId: 2, schedule: '每周二、四、六 08:00-09:00', maxStudents: 25, enrolledCount: 18, difficulty: '初级', price: 1500, status: 'active', description: '适合零基础学员' },
  { id: 3, name: '动感单车', coachId: 4, schedule: '每周一至周五 18:00-18:45', maxStudents: 20, enrolledCount: 20, difficulty: '初级', price: 1200, status: 'active', description: '沉浸式骑行体验' },
  { id: 4, name: '高级力量训练', coachId: 1, schedule: '每周二、四 19:00-20:30', maxStudents: 15, enrolledCount: 10, difficulty: '高级', price: 2500, status: 'active', description: '针对有基础学员的力量提升课程' },
  { id: 5, name: '普拉提塑形', coachId: 2, schedule: '每周三、五 10:00-11:00', maxStudents: 20, enrolledCount: 14, difficulty: '中级', price: 1800, status: 'active', description: '核心肌群强化训练' },
  { id: 6, name: '拳击基础', coachId: 3, schedule: '每周六 14:00-16:00', maxStudents: 20, enrolledCount: 7, difficulty: '初级', price: 1600, status: 'inactive', description: '基础拳击动作教学和实战对抗' },
]

const defaultEquipment = [
  { id: 1, name: '跑步机', category: '有氧器械', brand: 'Life Fitness', purchaseDate: '2025-06-01', status: 'normal', lastMaintenance: '2026-04-15', location: '有氧运动区', quantity: 8 },
  { id: 2, name: '椭圆机', category: '有氧器械', brand: 'Precor', purchaseDate: '2025-06-01', status: 'normal', lastMaintenance: '2026-05-01', location: '有氧运动区', quantity: 4 },
  { id: 3, name: '卧推架', category: '力量器械', brand: 'Hammer Strength', purchaseDate: '2025-03-15', status: 'normal', lastMaintenance: '2026-02-20', location: '力量训练区', quantity: 3 },
  { id: 4, name: '哑铃套装', category: '自由器械', brand: 'Rogue', purchaseDate: '2025-01-10', status: 'normal', lastMaintenance: '2026-03-10', location: '自由器械区', quantity: 10 },
  { id: 5, name: '龙门架', category: '力量器械', brand: 'Technogym', purchaseDate: '2025-08-01', status: 'maintenance', lastMaintenance: '2026-01-05', location: '力量训练区', quantity: 2 },
]

const defaultEnrollments = [
  { id: 1, memberId: 1, courseId: 1, enrollDate: '2026-01-20' },
  { id: 2, memberId: 2, courseId: 2, enrollDate: '2026-03-05' },
  { id: 3, memberId: 4, courseId: 1, enrollDate: '2026-02-10' },
  { id: 4, memberId: 5, courseId: 3, enrollDate: '2026-03-15' },
  { id: 5, memberId: 1, courseId: 4, enrollDate: '2026-04-01' },
  { id: 6, memberId: 6, courseId: 5, enrollDate: '2026-04-20' },
  { id: 7, memberId: 7, courseId: 3, enrollDate: '2026-05-01' },
]

const defaultAttendances = [
  { id: 1, memberId: 1, memberName: '李明', date: '2026-05-27', checkInTime: '2026-05-27 08:15', checkOutTime: null },
  { id: 2, memberId: 2, memberName: '王芳', date: '2026-05-27', checkInTime: '2026-05-27 09:30', checkOutTime: '2026-05-27 11:00' },
  { id: 3, memberId: 5, memberName: '刘洋', date: '2026-05-27', checkInTime: '2026-05-27 14:00', checkOutTime: null },
  { id: 4, memberId: 7, memberName: '周杰', date: '2026-05-27', checkInTime: '2026-05-27 16:20', checkOutTime: null },
]

const defaultActivities = [
  { id: 1, type: 'system', content: '系统初始化完成，欢迎使用 FITNESS PRO', time: '2026-05-26 09:00', icon: '💪' },
]

// ================================================
// 初始化所有数据存储
// ================================================

const stores = {
  users: getStore('users', defaultUsers),
  members: getStore('members', defaultMembers),
  coaches: getStore('coaches', defaultCoaches),
  courses: getStore('courses', defaultCourses),
  equipment: getStore('equipment', defaultEquipment),
  enrollments: getStore('enrollments', defaultEnrollments),
  attendances: getStore('attendances', defaultAttendances),
  activities: getStore('activities', defaultActivities),
}

// ================================================
// JWT 鉴权中间件
// ================================================

/*
  验证请求头中的 Bearer token：
  1. 从 Authorization header 中提取 token
  2. 使用 jsonwebtoken 库验证签名和过期时间
  3. 验证通过 → 将解析出的用户信息挂到 req.user 上，继续处理
  4. 验证失败 → 返回 401

  白名单路径（无需鉴权）：
  - POST /api/login    → 登录
  - POST /api/register → 注册
*/
function verifyToken(req, res, next) {
  // 白名单路径跳过鉴权（req.path 是相对挂载点 /api 的路径）
  const whiteList = ['/login', '/register']
  if (whiteList.includes(req.path)) {
    return next()
  }

  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未登录，请先登录' })
  }

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded // { id, username, role, iat, exp }
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: '登录已过期，请重新登录' })
    }
    return res.status(401).json({ error: '无效的登录凭证' })
  }
}

// 全局应用鉴权中间件（在所有 /api 路由之前）
app.use('/api', verifyToken)

// ================================================
// 通用 CRUD 路由工厂
// ================================================

function crudRoutes(storeName) {
  const store = stores[storeName]
  const prefix = '/api/' + storeName

  // GET 列表（支持 ?q=搜索词）
  app.get(prefix, (req, res) => {
    let list = store.read()
    const q = (req.query.q || '').toLowerCase()
    if (q) {
      list = list.filter((item) => {
        return Object.values(item).some((v) =>
          String(v).toLowerCase().includes(q)
        )
      })
    }
    res.json(list)
  })

  // GET 单条
  app.get(prefix + '/:id', (req, res) => {
    const list = store.read()
    const item = list.find((i) => i.id === Number(req.params.id))
    if (!item) return res.status(404).json({ error: '未找到' })
    res.json(item)
  })

  // POST 新增
  app.post(prefix, (req, res) => {
    const list = store.read()
    const newItem = { id: store.nextId(), ...req.body }
    list.push(newItem)
    store.write(list)
    res.status(201).json(newItem)
  })

  // PUT 更新
  app.put(prefix + '/:id', (req, res) => {
    const list = store.read()
    const idx = list.findIndex((i) => i.id === Number(req.params.id))
    if (idx === -1) return res.status(404).json({ error: '未找到' })
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id }
    store.write(list)
    res.json(list[idx])
  })

  // DELETE 删除
  app.delete(prefix + '/:id', (req, res) => {
    const list = store.read()
    const idx = list.findIndex((i) => i.id === Number(req.params.id))
    if (idx === -1) return res.status(404).json({ error: '未找到' })
    const removed = list.splice(idx, 1)[0]
    store.write(list)
    res.json(removed)
  })
}

// ================================================
// 注册所有模块的 CRUD 路由
// ================================================

crudRoutes('members')
crudRoutes('coaches')
crudRoutes('courses')
crudRoutes('equipment')
crudRoutes('enrollments')
crudRoutes('attendances')
crudRoutes('activities')

// ================================================
// 认证路由
// ================================================

/* 登录 */
app.post('/api/login', (req, res) => {
  const { username, password } = req.body
  const users = stores.users.read()
  const user = users.find((u) => u.username === username && u.password === password)
  if (!user) {
    return res.status(401).json({ error: '账号或密码错误' })
  }
  // 生成真实 JWT（payload 包含用户标识信息，签名防篡改）
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN },
  )
  res.json({
    token,
    userInfo: {
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      role: user.role,
      avatar: user.avatar,
    },
  })
})

/* 注册 */
app.post('/api/register', (req, res) => {
  const { username, password, nickname } = req.body
  const users = stores.users.read()
  if (users.find((u) => u.username === username)) {
    return res.status(400).json({ error: '该账号已被注册' })
  }
  const newUser = {
    id: stores.users.nextId(),
    username,
    password,
    nickname,
    role: 'staff',
    avatar: nickname.charAt(0),
  }
  users.push(newUser)
  stores.users.write(users)
  res.status(201).json({ message: '注册成功' })
})

/* 修改密码 */
app.put('/api/users/:id/password', (req, res) => {
  const { oldPassword, newPassword } = req.body
  const users = stores.users.read()
  const user = users.find((u) => u.id === Number(req.params.id))
  if (!user) return res.status(404).json({ error: '用户不存在' })
  if (user.password !== oldPassword) return res.status(400).json({ error: '旧密码不正确' })
  if (newPassword.length < 6) return res.status(400).json({ error: '新密码长度不能少于 6 位' })
  user.password = newPassword
  stores.users.write(users)
  res.json({ message: '密码修改成功' })
})

// ================================================
// 仪表盘统计
// ================================================

app.get('/api/dashboard/stats', (req, res) => {
  const members = stores.members.read()
  const coaches = stores.coaches.read()
  const courses = stores.courses.read()
  const equipment = stores.equipment.read()
  const attendances = stores.attendances.read()

  const today = new Date().toISOString().slice(0, 10)
  res.json({
    memberCount: members.filter((m) => m.status === 'active').length,
    coachCount: coaches.filter((c) => c.status === 'active').length,
    courseCount: courses.filter((c) => c.status === 'active').length,
    equipmentCount: equipment.reduce((sum, e) => sum + e.quantity, 0),
    todayCheckins: attendances.filter((a) => a.date === today).length,
  })
})

// ================================================
// 清除所有数据（重置为默认值）
// ================================================

app.post('/api/reset', (req, res) => {
  Object.entries(stores).forEach(([name, store]) => {
    store.write(getDefaultFor(name))
  })
  res.json({ message: '数据已重置' })
})

function getDefaultFor(name) {
  const map = { users: defaultUsers, members: defaultMembers, coaches: defaultCoaches, courses: defaultCourses, equipment: defaultEquipment, enrollments: defaultEnrollments, attendances: defaultAttendances, activities: defaultActivities }
  return map[name] || []
}

// 生产环境 SPA fallback：不匹配 API 的请求返回 index.html（Vue Router history 模式）
if (fs.existsSync(DIST_DIR)) {
  app.use((req, res) => {
    // 跳过 API 路径
    if (req.path.startsWith('/api/')) return
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`\n🏋️  FITNESS PRO API Server 已启动`)
  console.log(`   地址：http://localhost:${PORT}`)
  console.log(`   数据目录：${DATA_DIR}\n`)
})
