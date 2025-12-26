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
      <span class="logo-text">🚗 工大租车</span>
    </el-menu-item>
    
    <div class="flex-grow" />

    <template v-if="user">
      <el-menu-item index="/home">租车大厅</el-menu-item>
      <el-menu-item index="/my-orders">我的订单</el-menu-item>
      <el-menu-item index="/admin" v-if="user.role === 'ADMIN'">后台管理</el-menu-item>
      
      <el-sub-menu index="user-center">
        <template #title>👤 {{ user.realname || user.username }}</template>
        <el-menu-item @click="handleLogout">退出登录</el-menu-item>
      </el-sub-menu>
    </template>
  </el-menu>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { getUser, removeUser } from '../utils/auth'

const router = useRouter()
const route = useRoute()
const activeIndex = ref(route.path)

const user = computed(() => getUser())
// 判断当前是否是登录或注册页
const isAuthPage = computed(() => ['/login', '/register'].includes(route.path))

const handleLogout = () => {
  removeUser()
  router.push('/login')
}
</script>

<style scoped>
.flex-grow { flex-grow: 1; }
.nav-menu { padding: 0 40px; border-bottom: solid 1px #e6e6e6; }
.logo-text { font-size: 20px; font-weight: bold; color: #409EFF; }
</style>