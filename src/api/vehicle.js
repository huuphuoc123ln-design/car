import request from '../utils/request'

export function getVehicleList(params) {
    return request({ url: '/vehicles', method: 'get', params })
}

export function addVehicle(data) {
    return request({ url: '/admin/vehicles', method: 'post', data })
}

// 新增: 对应 default.md -> /admin/vehicles/{vehicleId}/delete
export function deleteVehicle(vehicleId) {
    return request({
        url: `/admin/vehicles/${vehicleId}/delete`,
        method: 'delete'
    })
}