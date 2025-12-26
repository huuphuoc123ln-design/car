import request from '../utils/request'

// ¶ÔÓ¦ default.md -> /admin/statistics
export function getStatistics(params) {
    return request({
        url: '/admin/statistics',
        method: 'get',
        params // °üº¬ startDate, endDate, topNum, botNum
    })
}