<template>
  <div class="login-container-fixed">
    <div class="atmosphere-overlay"></div>
    
    <div class="login-content">
      <div class="glass-card">
        <div class="header">
          <div class="logo-box"><div class="logo-icon">✨</div></div>
          <div class="title-group">
            <h1>大弯钩租车平台</h1>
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
            <span class="link-text" @click="ElMessage.info('请联系客服找回')">忘记密码?</span>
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

<script setup>
import { ref, reactive, watch } from 'vue'
import { login } from '../api/auth'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { setUser } from '../utils/auth'
import { User, Lock } from '@element-plus/icons-vue'

const router = useRouter()
const activeTab = ref('user')
const form = reactive({ username: '', password: '' })
const loading = ref(false)

// 切换Tab时清空表单，避免混淆
watch(activeTab, () => {
  form.username = ''
  form.password = ''
})

const handleLogin = async () => {
  if(!form.username || !form.password) {
      ElMessage.warning('请输入完整的账号和密码')
      return
  }
  
  loading.value = true
  try {
    const res = await login(form.username, form.password)
    
    if (res.code === 0) {
        let user = res.data || {}
        
        // --- 角色判断逻辑 (适配后端) ---
        // 如果后端没返回role，根据用户名模拟：admin开头的算管理员
        if (!user.role) {
            user.role = (form.username === 'admin' || form.username.startsWith('admin')) ? 'ADMIN' : 'USER'
            user.username = form.username
        }

        // --- 核心：身份隔离校验 ---
        // 1. 管理员在用户口登录 -> 拦截
        if (activeTab.value === 'user' && user.role === 'ADMIN') {
            ElMessage.warning('检测到管理员账号，请切换到【我是管理员】页签登录')
            activeTab.value = 'admin' // 自动切过去方便用户
            loading.value = false
            return
        }
        // 2. 普通用户在管理员口登录 -> 拦截
        if (activeTab.value === 'admin' && user.role !== 'ADMIN') {
            ElMessage.error('权限拒绝：该账号无管理权限，请去【我是租客】登录')
            loading.value = false
            return
        }

        ElMessage.success('登录成功')
        setUser(user)
        router.push(user.role === 'ADMIN' ? '/admin' : '/home')

    } else {
        ElMessage.error(res.message || '账号或密码错误')
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('登录服务连接失败 (请检查后端是否启动)')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* 修复层级问题：z-index 设为 100，保证比 ElMessage (20000) 低 */
.login-container-fixed {
  position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
  z-index: 100; 
  background-image: url('/images/Benz.jpg');
  background-size: cover; 
  background-position: center 25%; /* 露出立标 */
  background-repeat: no-repeat;
  display: flex; justify-content: center; align-items: center;
}
.atmosphere-overlay {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  background: radial-gradient(circle at center, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.7) 100%);
}
.glass-card {
  position: relative; z-index: 10; width: 380px; padding: 40px;
  background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(20px);
  border-radius: 20px; border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3); color: #fff;
}
.header { text-align: center; margin-bottom: 20px; }
.logo-icon { width: 50px; height: 50px; background: #fff; border-radius: 12px; font-size: 24px; line-height: 50px; margin: 0 auto 10px; color: #333; }
.title-group h1 { font-size: 24px; margin: 0; font-weight: 600; }
.slogan { font-size: 12px; opacity: 0.8; letter-spacing: 2px; }

:deep(.custom-tabs .el-tabs__item) { color: rgba(255,255,255,0.6); font-size: 16px; }
:deep(.custom-tabs .el-tabs__item.is-active) { color: #fff; font-weight: bold; }
:deep(.custom-tabs .el-tabs__active-bar) { background-color: #409EFF; }
:deep(.custom-tabs .el-tabs__nav-wrap::after) { background-color: rgba(255,255,255,0.1); }

:deep(.custom-input .el-input__wrapper) {
  background-color: rgba(0, 0, 0, 0.25) !important;
  box-shadow: none !important; border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px; height: 45px;
}
:deep(.custom-input .el-input__inner) { color: #fff; height: 45px; }

.submit-btn {
  width: 100%; height: 45px; font-size: 16px; font-weight: bold; border: none;
  background: linear-gradient(90deg, #409EFF 0%, #3a8ee6 100%);
  margin-top: 20px; border-radius: 8px; transition: all 0.3s;
}
.submit-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(64,158,255,0.4); }

.footer-links { margin-top: 20px; display: flex; justify-content: space-between; font-size: 14px; }
.link-text { color: rgba(255,255,255,0.7); cursor: pointer; }
.link-text.active { color: #fff; font-weight: bold; border-bottom: 1px dashed rgba(255,255,255,0.5); }
</style>