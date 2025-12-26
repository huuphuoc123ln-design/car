import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173, // 你的前端端口
    host: '0.0.0.0', // 允许局域网访问你的前端（可选，方便他也看你的页面）
    proxy: {
      '/api': {
        // 关键修改：这里改成后端同学的 IP 和端口
        target: 'http://192.168.103.37:8080', 
        changeOrigin: true, // 必须开启，骗过浏览器的跨域限制
        rewrite: (path) => path.replace(/^\/api/, '') // 去掉 /api 前缀
      }
    }
  }
})