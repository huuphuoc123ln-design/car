import { createRouter, createWebHistory } from 'vue-router'

// 1. 定义路由规则
const routes = [
  {
    path: '/',
    redirect: '/login' // 访问根目录时，自动跳到登录页
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue')
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/Home.vue')
  },
  // === 新增：我的订单页面 ===
  {
    path: '/my-orders',
    name: 'MyOrders',
    component: () => import('../views/MyOrders.vue')
  },
  // === 新增：管理员后台页面 (必须加这个，否则管理员登录后会白屏) ===
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('../views/AdminDashboard.vue')
  }
]

// 2. 创建路由实例
const router = createRouter({
  // 使用 HTML5 模式
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// 3. 全局路由守卫
router.beforeEach((to, from, next) => {
  // 从 Pinia 或 localStorage 获取 token
  // 注意：这里最好只判断 token 是否存在，或者配合 userStore 使用
  const token = localStorage.getItem('token') // 假设你的后端返回 token 并存了

  // 定义白名单（不需要登录就能访问的页面）
  const whiteList = ['/login', '/register']

  if (whiteList.includes(to.path)) {
    next() // 白名单直接放行
  } else {
    // 其他页面需要登录
    // 这里简单判断：如果有 token 就放行，没有就踢回登录
    // 实际项目中可能需要更严谨的校验
    if (token || localStorage.getItem('user_info')) { 
       next() 
    } else {
       next('/login') 
    }
  }
})

export default router