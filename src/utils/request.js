import axios from 'axios'
import qs from 'qs' // 需要 npm install qs

const service = axios.create({
    baseURL: '/api', // 配合 vite.config.js 的代理
    timeout: 10000
})

// 请求拦截器
service.interceptors.request.use(config => {
    // 设置请求头，符合文档要求
    config.headers['Content-Type'] = 'application/x-www-form-urlencoded';
    
    // 如果是 POST/PUT 请求，序列化 data
    if ((config.method === 'post' || config.method === 'put') && config.data) {
        config.data = qs.stringify(config.data);
    }
    
    // 如果是 GET 请求，axios 会自动将 params 序列化为 URL 参数 (?key=value)
    // 无需额外处理
    
    return config;
}, error => {
    return Promise.reject(error);
})

// 响应拦截器
service.interceptors.response.use(response => {
    const res = response.data;
    // 根据 default.md 示例，code 0 为成功
    if (res.code === 0) {
        return res;
    } else {
        // 如果后端返回非0，视为业务错误
        return Promise.reject(new Error(res.message || 'Error'));
    }
}, error => {
    // 这里处理 HTTP 状态码错误，比如 404, 500
    console.error('API Error:', error) 
    return Promise.reject(error);
})

export default service;