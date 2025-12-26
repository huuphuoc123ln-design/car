<template>
  <el-menu
    v-if="!isAuthPage" 
    :default-active="activeIndex"
    mode="horizontal"
    :ellipsis="false"
    router
    class="nav-menu"
  >
    <el-menu-item index="/home" class="logo-item">
      <div class="logo-icon">🚗</div>
      <span class="logo-text">工大租车平台</span>
    </el-menu-item>
    
    <div class="flex-grow" />

    <template v-if="userStore.user">
      <el-menu-item index="/home">租车大厅</el-menu-item>
      <el-menu-item index="/news">最新公告</el-menu-item>
      
      <el-menu-item index="/my-orders" v-if="userStore.user.role !== 'ADMIN'">我的订单</el-menu-item>
      
      <el-menu-item index="/admin" v-if="userStore.user.role === 'ADMIN'">
        <el-icon><Monitor /></el-icon>管理后台
      </el-menu-item>
      
      <el-sub-menu index="user-center">
        <template #title>
          <span class="user-name">
            <el-icon><User /></el-icon> 
            {{ userStore.user.realname || userStore.user.username }}
            <el-tag size="small" effect="plain" round style="margin-left:5px">
                {{ userStore.user.role === 'ADMIN' ? '管理员' : '用户' }}
            </el-tag>
          </span>
        </template>
        <el-menu-item @click="handleLogout">退出登录</el-menu-item>
      </el-sub-menu>
    </template>

    <template v-else>
      <el-menu-item index="/login">登录</el-menu-item>
    </template>
  </el-menu>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Monitor, User } from '@element-plus/icons-vue'
// 【核心修改】引入 Pinia
import { useUserStore } from '../stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore() // 【核心修改】初始化
const activeIndex = ref(route.path)

watch(() => route.path, (newPath) => {
  activeIndex.value = newPath
})

const isAuthPage = computed(() => ['/login', '/register'].includes(route.path))

const handleLogout = () => {
  // 【核心修改】使用 Store 动作
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
/* 样式保持不变 */
.nav-menu { padding: 0 40px; border-bottom: solid 1px #e6e6e6; background-color: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.05); position: relative; z-index: 1000; }
.flex-grow { flex-grow: 1; }
.logo-item { display: flex; align-items: center; font-size: 20px; font-weight: bold; color: #2c3e50 !important; background: transparent !important; }
.logo-item:hover { background: transparent !important; }
.logo-icon { margin-right: 10px; font-size: 24px; }
.logo-text { letter-spacing: 1px; }
.user-name { font-weight: 500; color: #2c3e50; }
</style>