import request from '../utils/request'

export function getStatistics(startDate, endDate) {
    return request({
        url: '/admin/statistics',
        method: 'get',
        params: { startDate, endDate, topNum: 5, botNum: 5 }
    })
}