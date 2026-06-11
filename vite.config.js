import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],

  // 只扫描项目入口文件，避免 Vite 去检查「学习笔记」等其他目录中的文件
  optimizeDeps: {
    entries: ['./index.html'],
  },

  // 告诉 Vite 的文件监听器忽略「学习笔记」目录
  server: {
    watch: {
      ignored: ['**/学习笔记/**'],
    },
  },

  resolve: {
    alias: {
      // '@' 符号指向 src 目录（和 Vue CLI 项目的约定一致）
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
