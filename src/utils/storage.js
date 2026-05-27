/*
  数据持久化工具 — 基于浏览器 localStorage 的读写封装

  为什么需要这个？
  之前所有 mock 数据只存在 JavaScript 内存里，刷新页面就丢失。
  localStorage 是浏览器自带的持久化存储，数据会保留在用户电脑上。

  用法：
    import { loadData, saveData } from '@/utils/storage'

    // 读取（首次访问时用默认值）
    const members = loadData('members', defaultMembers)

    // 保存
    saveData('members', members)

  注意事项：
  - localStorage 只能存字符串，对象需要 JSON.stringify/parse 转换
  - 存储上限约 5-10MB（对于管理系统数据完全够用）
  - 不同浏览器/设备之间的 localStorage 不共享
  - 这只是前端持久化，不是真正的后端数据库
*/

const PREFIX = 'gym_'   // 所有 key 加统一前缀，避免和其他网站冲突

/*
  从 localStorage 读取数据
  key    — 数据标识（如 'members'、'courses'）
  fallback — 首次访问时没有存储数据，返回这个默认值
*/
export function loadData(key, fallback = []) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) {
      // 没有存储过 → 返回默认值
      return fallback
    }
    // JSON.parse 把存储的字符串还原为 JavaScript 对象
    return JSON.parse(raw)
  } catch (e) {
    // 读取失败（数据损坏、隐私模式等）→ 返回默认值，不崩溃
    console.warn(`读取 localStorage["${PREFIX + key}"] 失败，使用默认数据`, e)
    return fallback
  }
}

/*
  把数据写入 localStorage
  key  — 数据标识
  data — 要保存的数据（对象或数组，会自动转为 JSON 字符串）
*/
export function saveData(key, data) {
  try {
    // JSON.stringify 把 JavaScript 对象转为字符串
    const json = JSON.stringify(data)
    localStorage.setItem(PREFIX + key, json)
  } catch (e) {
    // 写入失败（存储满、隐私模式等）→ 打印警告但不影响程序运行
    console.warn(`写入 localStorage["${PREFIX + key}"] 失败`, e)
  }
}

/*
  清除所有本系统的存储数据
  用于"恢复出厂设置"场景
*/
export function clearAllData() {
  try {
    // 只删除以 gym_ 开头的 key，不影响其他网站的数据
    const keysToRemove = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(PREFIX)) {
        keysToRemove.push(key)
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k))
  } catch (e) {
    console.warn('清除 localStorage 失败', e)
  }
}
