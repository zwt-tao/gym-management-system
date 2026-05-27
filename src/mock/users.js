/*
  模拟用户数据 — 替代后端数据库
  有了真实后端后，直接删除此文件即可
*/

// 模拟用户表
const users = [
  {
    id: 1,
    username: 'admin',
    // 真实项目密码绝不会明文存储，这里是模拟演示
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
  检查用户名是否已存在，通过后创建新用户
  注意：刷新页面后注册的用户会丢失（数据仅在内存中）
*/
export function mockRegister({ username, password, nickname }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // 检查用户名是否已被占用
      if (users.find((u) => u.username === username)) {
        reject(new Error('该账号已被注册'))
        return
      }
      // 创建新用户
      const newUser = {
        id: users.length + 1,
        username,
        password,
        nickname,
        role: 'staff',              // 新注册用户默认角色
        avatar: nickname.charAt(0), // 取昵称首字做头像
      }
      users.push(newUser)
      resolve({ message: '注册成功' })
    }, 300 + Math.random() * 300)
  })
}
