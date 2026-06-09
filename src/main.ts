import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import './assets/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

// Restore auth state on refresh
const authStore = useAuthStore()
if (authStore.token) {
  authStore.fetchMe().catch(() => {
    authStore.logout()
  })
}

app.mount('#app')
