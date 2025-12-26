import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router' // 👈 确保引入了路由
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

const app = createApp(App)

app.use(router) // 👈 确保挂载了路由
app.use(ElementPlus)
app.mount('#app')