import request from '../utils/request'

// 登录接口 【完全仿照注册接口的写法】
export function login(username, password) {
    // 1. 把参数构造成表单格式 (key=value&key=value)
    // 既然注册用这个能成，登录用这个也一定能成！
    const data = { username, password }
    const formData = Object.keys(data)
        .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(data[key]))
        .join('&');

    return request({
        url: '/auth/login',
        method: 'post',
        
        // 2. 发送表单字符串
        data: formData,
        
        // 3. 告诉后端我是表单
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
        }
    })
}

// 注册接口 (保持不变，这个是通的)
export function register(data) {
    const formData = Object.keys(data)
        .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(data[key]))
        .join('&');

    return request({
        url: '/auth/register',
        method: 'post', 
        data: formData,
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
        }
    })
}