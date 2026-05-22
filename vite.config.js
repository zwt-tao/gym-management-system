import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // '@' 符号指向 src 目录（和 Vue CLI 项目的约定一致）
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
