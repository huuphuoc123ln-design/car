import request from '../utils/request'

// 创建订单 (租车)
export function createOrder(data) {
    // 必须参数: vehicleId, startDate, endDate, pickupLocation, returnLocation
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
    return request({
        url: '/orders/me',
        method: 'get'
    })
}

// 管理员审批订单 (PATCH)
export function approveOrder(orderId, approved, remark) {
    const formData = new URLSearchParams()
    formData.append('approved', approved) // "true" or "false"
    formData.append('remark', remark)

    return request({
        url: `/orders/${orderId}/approve`,
        method: 'patch',
        data: formData,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
}