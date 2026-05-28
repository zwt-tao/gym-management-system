import { loadData, saveData } from '@/utils/storage'

/*
  模拟用户数据 — 替代后端数据库
  数据通过 localStorage 持久化，刷新不丢失
  有了真实后端后，直接删除此文件即可
*/

const defaultUsers = [
  {
    id: 1,
    username: 'admin',
    password: '123456',
    nickname: '管理员',
    role: 'super_admin',
    avatar: '管',
  },
  {
    id: 2,
    username: 'coach01',
    password: '123456',
    nickname: '张教练',
    role: 'coach',
    avatar: '张',
  },
  {
    id: 3,
    username: 'staff01',
    password: '123456',
    nickname: '李前台',
    role: 'staff',
    avatar: '李',
  },
]

/* 优先从 localStorage 读取，首次访问使用默认数据 */
const users = loadData('users', defaultUsers)

/*
  模拟登录校验
*/
export function mockLogin(username, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = users.find(
        (u) => u.username === username && u.password === password
      )
      if (user) {
        resolve({
          token: 'mock_token_' + user.id + '_' + Date.now(),
          userInfo: {
            id: user.id,
            username: user.username,
            nickname: user.nickname,
            role: user.role,
            avatar: user.avatar,
          },
        })
      } else {
        reject(new Error('账号或密码错误'))
      }
    }, 300 + Math.random() * 300)
  })
}

/*
  模拟注册
*/
export function mockRegister({ username, password, nickname }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (users.find((u) => u.username === username)) {
        reject(new Error('该账号已被注册'))
        return
      }
      const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1
      const newUser = {
        id: newId,
        username,
        password,
        nickname,
        role: 'staff',
        avatar: nickname.charAt(0),
      }
      users.push(newUser)
      saveData('users', users)
      resolve({ message: '注册成功' })
    }, 300 + Math.random() * 300)
  })
}

/*
  修改密码
  验证旧密码 → 更新为新密码 → 持久化
  返回 Promise，和 mockLogin 保持一致的接口风格
*/
export function changePassword(userId, oldPassword, newPassword) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = users.find((u) => u.id === userId)
      if (!user) {
        reject(new Error('用户不存在'))
        return
      }
      if (user.password !== oldPassword) {
        reject(new Error('旧密码不正确'))
        return
      }
      if (newPassword.length < 6) {
        reject(new Error('新密码长度不能少于 6 位'))
        return
      }
      user.password = newPassword
      saveData('users', users)
      resolve({ message: '密码修改成功' })
    }, 200 + Math.random() * 200)
  })
}
