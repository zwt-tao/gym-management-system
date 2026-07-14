import { ref, watchEffect } from 'vue'

/*
  主题管理 — 亮色/暗色模式切换

  原理：
  - 在 <html> 上设置 data-theme 属性（"light" | "dark"）
  - CSS 通过 [data-theme="dark"] 选择器覆盖 CSS Variables
  - 用户偏好持久化到 localStorage

  用法：
  const { theme, toggleTheme, isDark } = useTheme()
*/

const STORAGE_KEY = 'gym_theme'

// 全局单例（跨组件共享主题状态）
const theme = ref(loadTheme())
const isDark = ref(theme.value === 'dark')

function loadTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // localStorage 不可用
  }
  // 跟随系统偏好
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t)
  try {
    localStorage.setItem(STORAGE_KEY, t)
  } catch {
    // 静默失败
  }
}

// 监听 theme 变化并应用
watchEffect(() => {
  applyTheme(theme.value)
  isDark.value = theme.value === 'dark'
})

export function useTheme() {
  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  function setTheme(t) {
    theme.value = t
  }

  return { theme, isDark, toggleTheme, setTheme }
}
