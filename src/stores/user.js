// src/stores/user.js
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 1. 状态：初始化时尝试从本地存储读取
  const user = ref(JSON.parse(localStorage.getItem('user')) || null)

  // 2. 动作：登录
  const login = (userData) => {
    user.value = userData
    localStorage.setItem('user', JSON.stringify(userData))
  }

  // 3. 动作：注销
  const logout = () => {
    user.value = null
    localStorage.removeItem('user')
  }

  return { user, login, logout }
})