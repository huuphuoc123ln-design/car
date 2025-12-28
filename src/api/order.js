import request from '../utils/request'

// 提交预约
export function createOrder(data) {
    const formData = new URLSearchParams()
    for(let key in data) if(data[key]) formData.append(key, data[key])
    return request({
        url: '/orders',
        method: 'post',
        data: formData,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
}

// 获取我的订单
export function getMyOrders() {
    return request({ url: '/orders/me', method: 'get' })
}

// 审批订单 (功能 5 工作流)
export function approveOrder(orderId, approved, remark) {
    const formData = new URLSearchParams()
    formData.append('approved', approved)
    formData.append('remark', remark || '')
    return request({
        url: `/orders/${orderId}/approve`,
        method: 'patch',
        data: formData,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
}

// 获取所有订单 (管理员用，需后端支持)
// 如果文档没有这个接口，暂时用 getMyOrders 模拟或自行添加后端接口
export function getAllOrders() {
    return request({ url: '/admin/orders', method: 'get' }) 
}