import request from '../utils/request'

// 登录接口
export function login(username, password) {
    return request({
        // 1. 这里的地址必须问清楚后端同学！
        // 如果后端写的是 @RequestMapping("/auth") 和 @PostMapping("/login")，那就是 /auth/login
        // 如果后端直接是 @PostMapping("/login")，请把下面改成 '/login'
        url: '/auth/login', 
        
        method: 'post',
        
        // 2. 关键修改！！！
        // 之前可能是 params: { ... }，这会拼在 URL 后面 (login?username=xx)
        // 现在改为 data: { ... }，这是发 JSON Body，Spring Boot 的 @RequestBody 需要这个
        data: {
            username,
            password
        }
    })
}

// 注册接口
export function register(data) {
    return request({
        url: '/auth/register', // 同理，确认是 /register 还是 /auth/register
        method: 'post',
        data: data
    })
}