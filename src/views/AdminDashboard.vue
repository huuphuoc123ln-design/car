<template>
  <el-container class="admin-layout">
    <el-aside width="200px" class="admin-aside">
      <div class="logo">管理后台</div>
      <el-menu default-active="1" class="el-menu-vertical" @select="handleSelect">
        <el-menu-item index="1"><el-icon><DataLine /></el-icon>数据统计</el-menu-item>
        <el-menu-item index="2"><el-icon><Van /></el-icon>车辆管理</el-menu-item>
        <el-menu-item index="3"><el-icon><List /></el-icon>订单审核</el-menu-item>
        <el-menu-item index="4"><el-icon><Bell /></el-icon>新闻公告</el-menu-item>
      </el-menu>
      <div class="logout-btn">
        <el-button type="danger" style="width: 80%" @click="$router.push('/login')">退出系统</el-button>
      </div>
    </el-aside>
    
    <el-main class="admin-main">
      <div v-if="activeTab === '1'">
        <h2>📊 运营数据大屏</h2>
        <el-date-picker v-model="statsDate" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" @change="loadStats" value-format="YYYY-MM-DD" style="margin-bottom: 20px"/>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card>
              <template #header>车辆出租率与收入概览</template>
              <div id="revenueChart" style="height: 300px;"></div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card>
              <template #header>热门车型 Top 5</template>
              <div id="popularChart" style="height: 300px;"></div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <div v-if="activeTab === '2'">
        <div class="panel-header">
          <h2>车辆信息与价格策略</h2>
          <el-button type="primary" @click="openCarDialog()">上架新车</el-button>
        </div>
        <el-table :data="vehicleList" border stripe>
          <el-table-column prop="brand" label="品牌" width="100" />
          <el-table-column prop="model" label="型号" width="100" />
          <el-table-column label="价格策略">
             <template #default="{row}">
               <div>日租: ¥{{row.dailyPrice}}</div>
               <div style="color: #E6A23C">周末: ¥{{row.weekendPrice}}</div>
               <div style="color: #67C23A">长租折扣: {{row.longRentDiscount * 10}}折</div>
             </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
             <template #default="{row}">
                <el-tag :type="row.status === '可用' ? 'success' : 'info'">{{row.status}}</el-tag>
             </template>
          </el-table-column>
          <el-table-column label="操作" width="180">
            <template #default="scope">
              <el-button size="small" @click="openCarDialog(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="handleDeleteCar(scope.row.id)">下架</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div v-if="activeTab === '3'">
        <h2>📝 租车订单审核</h2>
        <el-empty description="请先在后端实现 GET /admin/orders 接口" />
      </div>

      <div v-if="activeTab === '4'">
        <div class="panel-header">
           <h2>优惠活动与新闻</h2>
           <el-button type="primary" @click="newsDialogVisible = true">发布公告</el-button>
        </div>
        <el-table :data="newsList" border>
          <el-table-column prop="content" label="内容" />
          <el-table-column prop="startDate" label="开始时间" width="180" />
          <el-table-column prop="endDate" label="结束时间" width="180" />
          <el-table-column label="操作" width="100">
            <template #default="scope">
              <el-button size="small" type="danger" @click="handleDeleteNews(scope.row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-main>

    <el-dialog v-model="carDialogVisible" :title="isEdit ? '编辑车辆策略' : '新车上架'">
      <el-form :model="carForm" label-width="100px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="品牌"><el-input v-model="carForm.brand" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="型号"><el-input v-model="carForm.model" /></el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">价格与优惠策略 (Feature 4)</el-divider>
        <el-form-item label="基础日租金">
           <el-input-number v-model="carForm.dailyPrice" :min="0" />
           <span class="tip">基础价格</span>
        </el-form-item>
        <el-form-item label="周末价格">
           <el-input-number v-model="carForm.weekendPrice" :min="0" />
           <span class="tip">周六日自动应用此价格</span>
        </el-form-item>
        <el-form-item label="长租折扣">
           <el-input-number v-model="carForm.longRentDiscount" :step="0.1" :max="1" :min="0.1" />
           <span class="tip">例如 0.8 表示 8 折 (租期>7天自动生效)</span>
        </el-form-item>
        <el-divider />
        <el-form-item label="车辆图片URL">
           <el-input v-model="carForm.imageUrl" placeholder="/images/Benz.jpg" />
        </el-form-item>
        <el-form-item label="车辆描述">
           <el-input type="textarea" v-model="carForm.description" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="carDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCar">保存配置</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="newsDialogVisible" title="发布优惠活动">
       <el-form :model="newsForm">
          <el-form-item label="活动内容">
             <el-input type="textarea" v-model="newsForm.content" rows="4" />
          </el-form-item>
          <el-form-item label="有效期">
             <el-date-picker v-model="newsDateRange" type="daterange" value-format="YYYY-MM-DD" />
          </el-form-item>
       </el-form>
       <template #footer>
         <el-button type="primary" @click="submitNews">发布</el-button>
       </template>
    </el-dialog>

  </el-container>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { getVehicleList, addVehicle, updateVehicle, deleteVehicle } from '../api/vehicle'
import { getNewsList, publishNews, deleteNews } from '../api/news'
import { getStatistics } from '../api/statistics'
import { ElMessage, ElMessageBox } from 'element-plus'
import { DataLine, Van, List, Bell } from '@element-plus/icons-vue'

const activeTab = ref('1')
const statsDate = ref(['2025-01-01', '2025-12-31'])
const vehicleList = ref([])
const newsList = ref([])

// 车辆表单
const carDialogVisible = ref(false)
const isEdit = ref(false)
const carForm = reactive({ id: null, brand: '', model: '', dailyPrice: 0, weekendPrice: 0, longRentDiscount: 1.0, imageUrl: '', description: '', status: '可用', availableDate: '2025-01-01' })

// 新闻表单
const newsDialogVisible = ref(false)
const newsForm = reactive({ content: '' })
const newsDateRange = ref([])

const handleSelect = (key) => {
  activeTab.value = key
  if (key === '1') nextTick(() => loadStats())
  if (key === '2') loadCars()
  if (key === '4') loadNews()
}

// === 功能 6: 数据统计 ===
const loadStats = async () => {
  if(!statsDate.value) return
  // 模拟数据，防止接口没通时报错
  // const res = await getStatistics(statsDate.value[0], statsDate.value[1]) 
  // const data = res.data
  
  // 初始化图表 1
  const revChart = echarts.init(document.getElementById('revenueChart'))
  revChart.setOption({
     tooltip: {},
     xAxis: { data: ['1月', '2月', '3月', '4月', '5月', '6月'] },
     yAxis: {},
     series: [{ name: '收入', type: 'bar', data: [5000, 20000, 36000, 10000, 10000, 20000] }]
  })
  
  // 初始化图表 2
  const popChart = echarts.init(document.getElementById('popularChart'))
  popChart.setOption({
     series: [{
        type: 'pie',
        data: [
           { value: 1048, name: 'Benz C200' },
           { value: 735, name: 'Audi A6L' },
           { value: 580, name: 'BMW 530' }
        ]
     }]
  })
}

// === 功能 1 & 4: 车辆维护与价格策略 ===
const loadCars = async () => {
  const res = await getVehicleList({ page: 1, size: 100 })
  if (res.code === 200) vehicleList.value = res.data.content
}

const openCarDialog = (row) => {
   carDialogVisible.value = true
   if (row) {
      isEdit.value = true
      Object.assign(carForm, row)
   } else {
      isEdit.value = false
      Object.assign(carForm, { id: null, brand: '', model: '', dailyPrice: 200, weekendPrice: 250, longRentDiscount: 0.9 })
   }
}

const submitCar = async () => {
   const api = isEdit.value ? updateVehicle : addVehicle
   const args = isEdit.value ? [carForm.id, carForm] : [carForm]
   
   const res = await api(...args)
   if (res.code === 200) {
      ElMessage.success(isEdit.value ? '策略更新成功' : '上架成功')
      carDialogVisible.value = false
      loadCars()
   } else {
      ElMessage.error(res.message)
   }
}

const handleDeleteCar = (id) => {
   ElMessageBox.confirm('确认下架？').then(async () => {
      await deleteVehicle(id)
      loadCars()
   })
}

// === 功能 3: 新闻管理 ===
const loadNews = async () => {
   const res = await getNewsList()
   if(res.code === 200) newsList.value = res.data
}

const submitNews = async () => {
   const data = {
      content: newsForm.content,
      startDate: newsDateRange.value ? newsDateRange.value[0] : '',
      endDate: newsDateRange.value ? newsDateRange.value[1] : ''
   }
   const res = await publishNews(data)
   if(res.code === 200) {
      ElMessage.success('发布成功')
      newsDialogVisible.value = false
      loadNews()
   }
}

const handleDeleteNews = async (id) => {
   await deleteNews(id)
   loadNews()
}

onMounted(() => {
   handleSelect('1') // 默认加载统计
})
</script>

<style scoped>
.admin-layout { height: 100vh; }
.admin-aside { background: #304156; color: #fff; }
.admin-main { background: #f0f2f5; }
.logo { height: 60px; line-height: 60px; text-align: center; font-size: 20px; font-weight: bold; background: #2b3649; }
.panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.tip { margin-left: 10px; font-size: 12px; color: #999; }
</style>