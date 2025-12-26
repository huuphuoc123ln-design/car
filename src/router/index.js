import { createRouter, createWebHistory } from 'vue-router'

const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', component: () => import('../views/Login.vue') },
    { path: '/register', component: () => import('../views/Register.vue') },
    
    // 用户端
    { 
        path: '/home', 
        component: () => import('../views/VehicleList.vue'),
        meta: { requiresAuth: true, role: 'USER' }
    },
    { 
        path: '/my-orders', 
        component: () => import('../views/MyOrders.vue'),
        meta: { requiresAuth: true, role: 'USER' }
    },
    { 
        path: '/news', 
        component: () => import('../views/NewsList.vue'),
        meta: { requiresAuth: true, role: 'USER' }
    },

    // 管理端
    {
        path: '/admin',
        component: () => import('../views/AdminDashboard.vue'),
        meta: { requiresAuth: true, role: 'ADMIN' } 
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

router.beforeEach((to, from, next) => {
    const userStr = localStorage.getItem('user')
    const user = userStr ? JSON.parse(userStr) : null

    if (to.meta.requiresAuth) {
        if (!user) {
            next('/login')
            return
        }
        // 权限校验
        if (to.meta.role && user.role !== to.meta.role) {
            // 如果是管理员想去用户页，踢回 admin
            if (user.role === 'ADMIN') next('/admin')
            // 如果是用户想去管理页，踢回 home
            else next('/home')
            return
        }
    }
    next()
})

export default router