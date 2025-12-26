import request from '../utils/request'

// 获取新闻列表
export function getNewsList(date) {
    return request({
        url: '/news',
        method: 'get',
        params: { date }
    })
}

// 发布新闻
export function publishNews(data) {
    return request({
        url: '/admin/news',
        method: 'post',
        data: data 
    })
}

// 删除新闻
export function deleteNews(id) {
    return request({
        url: `/admin/news/delete/${id}`,
        method: 'delete'
    })
}

// 【新增】更新新闻 (对应 default.md 的 PUT 接口)
export function updateNews(id, data) {
    return request({
        url: `/admin/news/update/${id}`,
        method: 'put',
        data: data
    })
}