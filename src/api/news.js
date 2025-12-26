import request from '../utils/request'

// 获取新闻列表 (用户端)
export function getNewsList() {
    return request({
        url: '/news',
        method: 'get'
    })
}

// 发布新闻 (管理员)
export function publishNews(newsData) {
    const params = new URLSearchParams()
    // 假设后端对象接收格式，这里根据文档平铺参数
    if(newsData.content) params.append('content', newsData.content)
    if(newsData.startDate) params.append('startDate', newsData.startDate)
    if(newsData.endDate) params.append('endDate', newsData.endDate)
    
    return request({
        url: '/admin/news',
        method: 'post',
        data: params,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
}

// 删除新闻
export function deleteNews(id) {
    return request({
        url: `/admin/news/delete/${id}`,
        method: 'delete'
    })
}