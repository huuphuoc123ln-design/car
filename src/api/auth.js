import request from '../utils/request'

// 登录接口
// 文档: /auth/login (POST)
export function login(username, password) {
    return request({
        url: '/auth/login',
        method: 'post',
        data: { username, password }
    })
}

// 注册接口
// 文档: /auth/register (GET) 
// 注意：文档中写的是 GET，这很特殊，但必须遵守。
export function register(data) {
    return request({
        url: '/auth/register',
        method: 'get', // 👈 严格遵照文档
        params: data   // 👈 GET 请求参数会自动拼接到 URL 后 (?username=xx&...)
    })
}