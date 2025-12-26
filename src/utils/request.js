import axios from 'axios'
import { ElMessage } from 'element-plus'

const service = axios.create({
    baseURL: '/api',
    timeout: 10000
})

// 响应拦截器
service.interceptors.response.use(
    response => {
        // 【核心修改】
        // 不管 code 是多少，直接返回数据，让 Login.vue 自己去判断
        // 这样就不会触发 catch 里的“服务连接失败”了
        return response.data
    },
    error => {
        console.log('err' + error)
        let msg = error.message || '请求失败'
        
        // 只拦截真正的网络层错误（比如断网、404接口找不到）
        if (msg.includes('timeout')) msg = '请求超时，后端可能未启动'
        if (msg.includes('Network Error')) msg = '网络错误，请检查IP地址'
        if (error.response && error.response.status === 404) msg = '接口地址错误 (404)'
        
        ElMessage.error(msg)
        return Promise.reject(error)
    }
)

export default service