import request from '../utils/request'

// 提交订单
export function saveOrder(data) {
    return request({
        url: '/orders',
        method: 'post',
        data: data 
    })
}

// 我的订单
export function getMyOrders() {
    return request({
        url: '/orders/me',
        method: 'get'
    })
}

// 取消订单
export function cancelOrder(orderId) {
    return request({
        url: `/orders/${orderId}/cancel`,
        method: 'post'
    })
}

// 【新增】管理员审核订单
// 对应 default.md -> /orders/{orderId}/approve (PATCH)
export function approveOrder(orderId, approved, remark) {
    return request({
        url: `/orders/${orderId}/approve`,
        method: 'patch',
        params: { approved, remark } // 文档显示这些是 query 参数
    })
}