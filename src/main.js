import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import './style.css'

const app = createApp(App)

// 注册 Pinia（状态管理）
app.use(createPinia())

// 注册 Vue Router（路由）
app.use(router)

app.mount('#app')
