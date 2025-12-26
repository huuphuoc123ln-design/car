import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173, // 前端端口
    proxy: {
      '/api': {
        target: 'http://localhost:8080', // 对应 default.md 中的 HOST
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '') // 关键：去除 /api 前缀
      }
    }
  }
})