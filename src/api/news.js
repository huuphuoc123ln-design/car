import request from '../utils/request'

// 获取新闻列表
export function getNewsList() {
    return request({ url: '/news', method: 'get' })
}

// 发布新闻 (管理员)
export function publishNews(data) {
    const params = new URLSearchParams()
    if(data.content) params.append('content', data.content)
    if(data.startDate) params.append('startDate', data.startDate)
    if(data.endDate) params.append('endDate', data.endDate)
    // 根据文档，参数名为 news 对象下的属性，这里简化处理，具体看后端接收方式
    // 如果后端用 @ModelAttribute News news，则直接传参即可
    return request({
        url: '/admin/news',
        method: 'post',
        data: params,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
}

// 删除新闻
export function deleteNews(id) {
    return request({ url: `/admin/news/delete/${id}`, method: 'delete' })
}