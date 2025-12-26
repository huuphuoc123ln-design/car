<template>
  <div class="news-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>🔔 最新优惠与公告</span>
        </div>
      </template>
      <div v-loading="loading">
        <el-empty v-if="newsList.length === 0" description="暂无最新公告" />
        <ul v-else class="news-list">
          <li v-for="item in newsList" :key="item.id" class="news-item">
            <div class="news-content">
                <el-tag size="small" effect="dark">活动</el-tag>
                <span class="text">{{ item.content }}</span>
            </div>
            <span class="date">{{ item.startDate }} 至 {{ item.endDate }}</span>
          </li>
        </ul>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getNewsList } from '../api/news'

const newsList = ref([])
const loading = ref(false)

onMounted(async () => {
    loading.value = true
    try {
        const res = await getNewsList()
        if (res.code === 0) newsList.value = res.data
    } catch(e) {
        console.log('后端未连接')
    } finally {
        loading.value = false
    }
})
</script>

<style scoped>
.news-container { max-width: 800px; margin: 20px auto; }
.news-list { list-style: none; padding: 0; }
.news-item { display: flex; justify-content: space-between; align-items: center; padding: 15px 0; border-bottom: 1px solid #eee; }
.news-content { display: flex; align-items: center; gap: 10px; }
.text { font-size: 16px; font-weight: 500; }
.date { color: #999; font-size: 12px; }
</style>