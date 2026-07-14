import { ref } from 'vue'

/*
  轻量级 Toast 通知系统 — 替代浏览器原生 alert()

  设计思路：
  - 全局单例：所有组件共享同一个 toast 列表
  - 自动消失：默认 3 秒后自动移除
  - 四种类型：success / error / warning / info
  - 纯 CSS 动画，不依赖任何 UI 库

  用法：
  import { toast } from '@/composables/useToast'
  toast.success('操作成功')
  toast.error('操作失败：' + err.message)
  toast.warning('请先选择会员')
  toast.info('正在加载...')
*/

// 全局响应式状态（模块级单例）
const toasts = ref([])
let nextId = 0

function addToast(message, type = 'info', duration = 3000) {
  const id = nextId++
  toasts.value.push({ id, message, type })

  if (duration > 0) {
    setTimeout(() => {
      removeToast(id)
    }, duration)
  }

  return id
}

function removeToast(id) {
  const idx = toasts.value.findIndex((t) => t.id === id)
  if (idx !== -1) {
    toasts.value.splice(idx, 1)
  }
}

// 公开的便捷方法
export const toast = {
  success(msg, duration) { return addToast(msg, 'success', duration) },
  error(msg, duration)   { return addToast(msg, 'error', duration || 5000) },
  warning(msg, duration) { return addToast(msg, 'warning', duration || 4000) },
  info(msg, duration)    { return addToast(msg, 'info', duration) },
  remove(id)             { removeToast(id) },
}

// 暴露响应式数据给 ToastContainer 组件
export function useToast() {
  return { toasts, removeToast }
}
