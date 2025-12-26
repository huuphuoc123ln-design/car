import { createRouter, createWebHistory } from 'vue-router'
import NProgress from 'nprogress' // 引入进度条
import { useUserStore } from '../stores/user' // 引入我们刚才写的 Store

// 配置 NProgress
NProgress.configure({ showSpinner: false }) // 去掉右上角那个转圈圈

const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', component: () => import('../views/Login.vue') },
    { path: '/register', component: () => import('../views/Register.vue') },
    
    // 业务页面
    { 
        path: '/home', 
        component: () => import('../views/VehicleList.vue'),
        meta: { title: '租车大厅', requiresAuth: true, role: 'USER' }
    },
    { 
        path: '/my-orders', 
        component: () => import('../views/MyOrders.vue'),
        meta: { title: '我的订单', requiresAuth: true, role: 'USER' }
    },
    { 
        path: '/news', 
        component: () => import('../views/NewsList.vue'),
        meta: { title: '新闻公告', requiresAuth: true, role: 'USER' }
    },
    {
        path: '/admin',
        component: () => import('../views/AdminDashboard.vue'),
        meta: { title: '管理后台', requiresAuth: true, role: 'ADMIN' } 
    },
    // 404 页面 (捕获所有未定义路由)
    {
        path: '/:pathMatch(.*)*',
        component: () => import('../views/404.vue'),
        meta: { title: '页面未找到' }
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 全局路由守卫
router.beforeEach((to, from, next) => {
    // 1. 开启进度条
    NProgress.start()
    
    // 2. 设置网页标题
    if (to.meta.title) {
        document.title = `${to.meta.title} - 工大租车平台`
    }

    // 3. 获取 User Store (必须在 beforeEach 内部获取)
    const userStore = useUserStore()

    // 4. 权限校验逻辑
    if (to.meta.requiresAuth) {
        if (!userStore.user) {
            next('/login')
            return
        }
        if (to.meta.role && userStore.user.role !== to.meta.role) {
            // 越权访问，踢回对应的主页
            if (userStore.user.role === 'ADMIN') next('/admin')
            else next('/home')
            return
        }
    }
    next()
})

router.afterEach(() => {
    // 关闭进度条
    NProgress.done()
})

export default router