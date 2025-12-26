<template>
  <div class="login-container-fixed">
    <div class="atmosphere-overlay"></div>
    <div class="login-content">
      <div class="glass-card">
        <div class="header">
          <h2>新用户注册</h2>
          <p class="slogan">JOIN US TO START</p>
        </div>

        <el-form :model="form" :rules="rules" ref="formRef" class="register-form">
          <el-form-item prop="username">
            <el-input v-model="form.username" placeholder="设置用户名" class="custom-input"/>
          </el-form-item>
          <el-form-item prop="password">
            <el-input type="password" v-model="form.password" placeholder="设置密码 (6位以上)" show-password class="custom-input"/>
          </el-form-item>
          <el-form-item prop="realname">
            <el-input v-model="form.realname" placeholder="真实姓名 (实名认证)" class="custom-input"/>
          </el-form-item>
          <el-form-item prop="phone">
            <el-input v-model="form.phone" placeholder="手机号" class="custom-input"/>
          </el-form-item>
          <el-form-item prop="email">
            <el-input v-model="form.email" placeholder="电子邮箱" class="custom-input"/>
          </el-form-item>

          <el-button type="primary" class="submit-btn" @click="handleRegister" :loading="loading">
            立即注册
          </el-button>
          
          <div class="footer-links" style="justify-content: center;">
            <router-link to="/login" class="link-text active">已有账号？去登录</router-link>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { register } from '../api/auth'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)

// 默认 role 为 USER，且前端界面不提供修改入口
const form = reactive({
  username: '', password: '', realname: '', phone: '', email: '', role: 'USER' // 锁死角色
})

const rules = {
  username: [{ required: true, message: '必填', trigger: 'blur' }],
  password: [{ required: true, min: 6, message: '至少6位', trigger: 'blur' }],
  realname: [{ required: true, message: '必填', trigger: 'blur' }],
  phone: [{ required: true, pattern: /^1[3-9]\d{9}$/, message: '格式错误', trigger: 'blur' }],
  email: [{ required: true, type: 'email', message: '格式错误', trigger: 'blur' }]
}

const handleRegister = () => {
  if (!formRef.value) return
  formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        // GET 请求 /auth/register
        const res = await register(form)
        if (res.code === 0) {
           ElMessage.success('注册成功')
           router.push('/login')
        } else {
           ElMessage.error(res.message || '注册失败')
        }
      } catch (error) {
        ElMessage.error('注册服务异常')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
/* 与登录页样式一致，确保视觉连续性 */
.login-container-fixed {
  position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
  z-index: 100;
  background-image: url('/images/Benz.jpg');
  background-size: cover; background-position: center 25%; background-repeat: no-repeat;
  display: flex; justify-content: center; align-items: center;
}
.atmosphere-overlay {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  background: radial-gradient(circle at center, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.7) 100%);
}
.glass-card {
  position: relative; z-index: 10; width: 400px; padding: 35px;
  background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(20px);
  border-radius: 20px; border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3); color: #fff;
}
.header { text-align: center; margin-bottom: 20px; }
.header h2 { margin: 0; font-size: 24px; }
.slogan { font-size: 12px; opacity: 0.7; letter-spacing: 2px; }

:deep(.custom-input .el-input__wrapper) {
  background-color: rgba(0, 0, 0, 0.25) !important;
  box-shadow: none !important; border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px; height: 40px;
}
:deep(.custom-input .el-input__inner) { color: #fff; height: 40px; }

.submit-btn {
  width: 100%; height: 42px; font-weight: bold; border: none;
  background: linear-gradient(90deg, #409EFF 0%, #3a8ee6 100%);
  margin-top: 20px; border-radius: 8px;
}
.footer-links { margin-top: 15px; display: flex; justify-content: center; font-size: 14px; }
.link-text { color: #fff; text-decoration: none; border-bottom: 1px dashed rgba(255,255,255,0.5); }
</style>