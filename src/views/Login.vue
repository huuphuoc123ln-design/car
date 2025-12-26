<script setup>
import { ref, reactive, watch } from 'vue'
import { login } from '../api/auth'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()
const activeTab = ref('user')
const form = reactive({ username: '', password: '' })
const loading = ref(false)

watch(activeTab, () => { form.username = ''; form.password = '' })

const handleLogin = async () => {
  if(!form.username || !form.password) return ElMessage.warning('请输入完整的账号和密码')
  
  loading.value = true
  try {
    const res = await login(form.username, form.password)
    
    // 200 表示成功
    if (res.code === 200) {
        ElMessage.success('登录成功')
        
        // 1. 获取后端返回的数据
        const userData = res.data || {}
        
        // 2. 存入 Pinia/LocalStorage (这一步非常关键，否则跳转后会被踢回来)
        userStore.login(userData)

        // 3. 根据角色判断跳转
        // 如果后端没返回 role，默认当成普通用户 'USER'
        const role = userData.role || 'USER'
        
        if (role === 'ADMIN') {
            router.push('/admin')
        } else {
            router.push('/home')
        }

    } else {
        ElMessage.error(res.message || '登录失败')
    }
  } catch (error) {
    console.error('登录逻辑出错:', error)
    // 只有网络崩了才报这个错，拦截器通常已经处理过了
  } finally {
    // 【关键】无论成功失败，必须关掉 loading，否则进度条会一直转
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container-fixed">
    <div class="atmosphere-overlay"></div>
    <div class="login-content">
      <div class="glass-card">
        <div class="header">
          <div class="logo-box"><div class="logo-icon">✨</div></div>
          <div class="title-group">
            <h1>工大租车平台</h1>
            <p class="slogan">尊享驾悦 · 智行未来</p>
          </div>
        </div>

        <el-tabs v-model="activeTab" class="custom-tabs" stretch>
          <el-tab-pane label="我是租客" name="user"></el-tab-pane>
          <el-tab-pane label="我是管理员" name="admin"></el-tab-pane>
        </el-tabs>

        <el-form :model="form" class="login-form" @keyup.enter="handleLogin">
          <el-form-item>
            <el-input 
              v-model="form.username" 
              :placeholder="activeTab === 'user' ? '请输入用户名' : '请输入管理员账号'" 
              :prefix-icon="User"
              class="custom-input"
            />
          </el-form-item>
          <el-form-item>
            <el-input 
              type="password" 
              v-model="form.password" 
              placeholder="请输入密码" 
              :prefix-icon="Lock"
              class="custom-input"
              show-password 
            />
          </el-form-item>
          
          <el-button type="primary" class="submit-btn" @click="handleLogin" :loading="loading">
            {{ activeTab === 'user' ? '立即用车' : '进入管理后台' }}
          </el-button>
          
          <div class="footer-links" v-if="activeTab === 'user'">
            <span class="link-text" @click="ElMessage.info('请联系管理员重置')">忘记密码?</span>
            <router-link to="/register" class="link-text active">注册新账号 →</router-link>
          </div>
          <div class="footer-links" v-else style="justify-content: center;">
             <span class="link-text" style="opacity: 0.5; font-size: 12px; cursor: default;">内部系统 · 禁止外部注册</span>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 保持原有样式不变 */
.login-container-fixed { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: 100; background-image: url('/images/Benz.jpg'); background-size: cover; background-position: center 25%; background-repeat: no-repeat; display: flex; justify-content: center; align-items: center; }
.atmosphere-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: radial-gradient(circle at center, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.75) 100%); z-index: 1; }
.glass-card { position: relative; z-index: 10; width: 380px; padding: 40px; background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border-radius: 16px; border: 1px solid rgba(255, 255, 255, 0.2); box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3); color: #fff; animation: fadeIn 0.6s ease-out; }
.header { text-align: center; margin-bottom: 25px; }
.logo-icon { width: 50px; height: 50px; background: #fff; border-radius: 12px; font-size: 24px; line-height: 50px; margin: 0 auto 10px; color: #333; }
.title-group h1 { font-size: 24px; margin: 0; font-weight: 600; text-shadow: 0 2px 4px rgba(0,0,0,0.3); }
.slogan { font-size: 12px; opacity: 0.8; letter-spacing: 3px; margin-top: 5px; }
:deep(.custom-tabs .el-tabs__item) { color: rgba(255,255,255,0.6); font-size: 16px; }
:deep(.custom-tabs .el-tabs__item.is-active) { color: #fff; font-weight: bold; }
:deep(.custom-tabs .el-tabs__active-bar) { background-color: #409EFF; }
:deep(.custom-tabs .el-tabs__nav-wrap::after) { background-color: rgba(255,255,255,0.1); }
:deep(.custom-input .el-input__wrapper) { background-color: rgba(0, 0, 0, 0.25) !important; box-shadow: none !important; border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 8px; height: 45px; }
:deep(.custom-input .el-input__inner) { color: #fff; height: 45px; }
:deep(.custom-input .el-input__inner::placeholder) { color: rgba(255,255,255,0.5); }
:deep(.el-input__prefix-inner) { color: rgba(255,255,255,0.8); font-size: 18px; }
.submit-btn { width: 100%; height: 45px; font-size: 16px; font-weight: bold; border: none; background: linear-gradient(90deg, #409EFF 0%, #3a8ee6 100%); margin-top: 20px; border-radius: 8px; transition: transform 0.2s; }
.submit-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(64,158,255,0.4); }
.footer-links { margin-top: 20px; display: flex; justify-content: space-between; font-size: 14px; }
.link-text { color: rgba(255,255,255,0.7); cursor: pointer; transition: color 0.3s; }
.link-text:hover { color: #fff; }
.link-text.active { color: #fff; font-weight: bold; border-bottom: 1px dashed rgba(255,255,255,0.5); text-decoration: none; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
</style>