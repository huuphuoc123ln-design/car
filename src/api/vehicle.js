import request from '../utils/request'

// 组合查询 (功能 2)
export function getVehicleList(params) {
    return request({
        url: '/vehicles',
        method: 'get',
        params // 包含 brand, minPrice, maxPrice, availableDate
    })
}

// 添加车辆 (功能 1, 4)
export function addVehicle(data) {
    const formData = new URLSearchParams()
    for(let key in data) if(data[key] !== null && data[key] !== undefined) formData.append(key, data[key])
    return request({
        url: '/admin/vehicles',
        method: 'post',
        data: formData,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
}

// 更新车辆
export function updateVehicle(id, data) {
    const formData = new URLSearchParams()
    for(let key in data) if(data[key] !== null && data[key] !== undefined) formData.append(key, data[key])
    return request({
        url: `/admin/vehicles/${id}`,
        method: 'put',
        data: formData,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
}

export function deleteVehicle(id) {
    return request({ url: `/admin/vehicles/${id}/delete`, method: 'delete' })
}