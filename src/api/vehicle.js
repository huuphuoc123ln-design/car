import request from '../utils/request'

export function getVehicleList(params) {
    return request({
        url: '/vehicles',
        method: 'get',
        params // 包含 page, size, brand, minPrice, maxPrice, availableDate
    })
}

export function addVehicle(data) {
    const formData = new URLSearchParams()
    for(let key in data) if(data[key] !== null) formData.append(key, data[key])
    return request({ url: '/admin/vehicles', method: 'post', data: formData })
}

// 更新车辆信息 (包括价格策略)
export function updateVehicle(id, data) {
    const formData = new URLSearchParams()
    for(let key in data) if(data[key] !== null) formData.append(key, data[key])
    
    return request({
        url: `/admin/vehicles/${id}`,
        method: 'put',
        data: formData, // 注意：虽然是 PUT，但文档说 Content-Type 是 x-www-form-urlencoded
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
}

export function deleteVehicle(id) {
    return request({ url: `/admin/vehicles/${id}/delete`, method: 'delete' })
}