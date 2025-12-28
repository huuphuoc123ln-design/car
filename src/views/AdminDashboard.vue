<template>
  <el-container class="layout-container">
    <el-aside width="220px" class="aside">
      <div class="logo">🛠️ 管理后台</div>
      <el-menu :default-active="activeTab" class="menu" @select="key => activeTab = key" text-color="#fff" background-color="#304156" active-text-color="#409EFF">
        <el-menu-item index="1"><el-icon><DataLine /></el-icon> 数据统计 (功能6)</el-menu-item>
        <el-menu-item index="2"><el-icon><Van /></el-icon> 车辆维护 (功能1/4)</el-menu-item>
        <el-menu-item index="3"><el-icon><List /></el-icon> 订单审核 (功能5)</el-menu-item>
        <el-menu-item index="4"><el-icon><Bell /></el-icon> 新闻发布 (功能3)</el-menu-item>
        <el-menu-item index="5"><el-icon><User /></el-icon> 用户管理 (功能1)</el-menu-item>
      </el-menu>
    </el-aside>
    
    <el-container>
      <el-header class="header">
        <div class="breadcrumb">工大租车管理系统 / {{ tabName }}</div>
        <el-button type="danger" size="small" @click="$router.push('/login')">退出登录</el-button>
      </el-header>
      
      <el-main class="main">
        <div v-if="activeTab === '1'">
          <div class="filter-bar">
             <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始" end-placeholder="结束" value-format="YYYY-MM-DD" @change="loadStats" />
          </div>
          <el-row :gutter="20" style="margin-top: 20px">
            <el-col :span="12">
              <el-card shadow="hover">
                <template #header>📊 租车收入与出租率</template>
                <div id="incomeChart" style="height: 350px;"></div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card shadow="hover">
                <template #header>🔥 热门车型 Top 5</template>
                <div id="modelChart" style="height: 350px;"></div>
              </el-card>
            </el-col>
          </el-row>
        </div>

        <div v-if="activeTab === '2'">
          <el-button type="primary" icon="Plus" @click="openCarDialog()" style="margin-bottom: 15px">上架新车</el-button>
          <el-table :data="vehicleList" border stripe v-loading="loading">
            <el-table-column prop="id" label="ID" width="60" />
            <el-table-column label="图片" width="120">
               <template #default="{row}"><img :src="row.imageUrl" style="width:100px;height:60px;object-fit:cover"/></template>
            </el-table-column>
            <el-table-column prop="brand" label="品牌" />
            <el-table-column prop="model" label="型号" />
            <el-table-column label="价格策略 (功能4)">
               <template #default="{row}">
                 <div>平日: <span style="color:red">¥{{row.dailyPrice}}</span></div>
                 <div>周末: <span style="color:orange">¥{{row.weekendPrice}}</span></div>
                 <div>长租: <el-tag type="success">{{row.longRentDiscount * 10}}折</el-tag></div>
               </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" />
            <el-table-column label="操作" width="150">
               <template #default="{row}">
                 <el-button link type="primary" @click="openCarDialog(row)">编辑</el-button>
                 <el-button link type="danger" @click="handleDeleteCar(row.id)">下架</el-button>
               </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-if="activeTab === '3'">
           <el-alert title="需后端实现 GET /admin/orders 接口才可显示真实数据，目前仅演示逻辑" type="info" show-icon style="margin-bottom:10px"/>
           <el-table :data="orderList" border>
             <el-table-column prop="id" label="订单号" />
             <el-table-column prop="vehicle.brand" label="预订车辆" />
             <el-table-column prop="startDate" label="开始时间" />
             <el-table-column prop="endDate" label="结束时间" />
             <el-table-column prop="status" label="当前状态">
                <template #default="{row}">
                  <el-tag :type="row.status==='待审核'?'warning':'success'">{{row.status}}</el-tag>
                </template>
             </el-table-column>
             <el-table-column label="审批操作">
                <template #default="{row}">
                   <div v-if="row.status === '待审核'">
                     <el-button size="small" type="success" @click="auditOrder(row.id, true)">通过</el-button>
                     <el-button size="small" type="danger" @click="auditOrder(row.id, false)">拒绝</el-button>
                   </div>
                   <span v-else>已完成</span>
                </template>
             </el-table-column>
           </el-table>
        </div>

        <div v-if="activeTab === '4'">
           <el-button type="primary" @click="newsDialogVisible=true" style="margin-bottom:15px">发布优惠活动</el-button>
           <el-table :data="newsList" border>
             <el-table-column prop="content" label="公告内容" />
             <el-table-column prop="startDate" label="生效日期" />
             <el-table-column prop="endDate" label="失效日期" />
             <el-table-column label="操作"><template #default="{row}"><el-button type="danger" link @click="delNews(row.id)">删除</el-button></template></el-table-column>
           </el-table>
        </div>

        <div v-if="activeTab === '5'">
           <el-empty description="后端暂未提供获取用户列表接口，请补充 /admin/users" />
        </div>
      </el-main>
    </el-container>

    <el-dialog v-model="carDialogVisible" :title="isEdit?'编辑车辆':'新车上架'">
      <el-form :model="carForm" label-width="100px">
        <el-form-item label="品牌"><el-input v-model="carForm.brand"/></el-form-item>
        <el-form-item label="型号"><el-input v-model="carForm.model"/></el-form-item>
        <el-divider content-position="left">价格与优惠策略 (功能4)</el-divider>
        <el-form-item label="平日日租"><el-input-number v-model="carForm.dailyPrice" :min="0"/></el-form-item>
        <el-form-item label="周末价格"><el-input-number v-model="carForm.weekendPrice" :min="0"/><span class="tip">周六日自动生效</span></el-form-item>
        <el-form-item label="长租折扣"><el-input-number v-model="carForm.longRentDiscount" :step="0.1" :max="1" :min="0.1"/><span class="tip">7天以上自动生效(0.1-1.0)</span></el-form-item>
        <el-divider />
        <el-form-item label="图片URL"><el-input v-model="carForm.imageUrl"/></el-form-item>
        <el-form-item label="状态"><el-select v-model="carForm.status"><el-option value="可用" label="可用"/><el-option value="维护中" label="维护中"/></el-select></el-form-item>
      </el-form>
      <template #footer><el-button type="primary" @click="submitCar">保存</el-button></template>
    </el-dialog>

    <el-dialog v-model="newsDialogVisible" title="发布公告">
       <el-form :model="newsForm">
         <el-form-item label="内容"><el-input type="textarea" v-model="newsForm.content"/></el-form-item>
         <el-form-item label="有效期"><el-date-picker v-model="newsForm.range" type="daterange" value-format="YYYY-MM-DD"/></el-form-item>
       </el-form>
       <template #footer><el-button type="primary" @click="submitNews">发布</el-button></template>
    </el-dialog>

  </el-container>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import { getVehicleList, addVehicle, updateVehicle, deleteVehicle } from '../api/vehicle'
import { getNewsList, publishNews, deleteNews } from '../api/news'
import { approveOrder } from '../api/order' // 需自行补充 getAllOrders
import { getStatistics } from '../api/statistics'
import { ElMessage, ElMessageBox } from 'element-plus'
import { DataLine, Van, List, Bell, User } from '@element-plus/icons-vue'

const activeTab = ref('1')
const loading = ref(false)
const vehicleList = ref([])
const newsList = ref([])
const orderList = ref([]) // 待审核订单列表
const dateRange = ref(['2025-01-01', '2025-12-31'])

const tabName = computed(() => {
    const map = {'1':'数据统计','2':'车辆管理','3':'订单审核','4':'新闻管理','5':'用户管理'}
    return map[activeTab.value]
})

// 监听Tab切换加载数据
watch(activeTab, (val) => {
    if(val === '1') setTimeout(loadStats, 100)
    if(val === '2') loadCars()
    if(val === '3') loadOrders()
    if(val === '4') loadNews()
})

onMounted(() => { setTimeout(loadStats, 100) })

// === 功能6: 数据统计 ===
const loadStats = async () => {
    const chart1 = echarts.init(document.getElementById('incomeChart'))
    const chart2 = echarts.init(document.getElementById('modelChart'))
    
    // 模拟数据 (后端接口未通时的兜底)
    // 真实情况：const res = await getStatistics(...)
    chart1.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { data: ['1月','2月','3月','4月','5月'] },
        yAxis: {},
        series: [{ type: 'bar', name: '收入', data: [12000, 15000, 18000, 14000, 21000] }, { type: 'line', name: '出租率%', data: [60, 70, 85, 65, 90] }]
    })
    chart2.setOption({
        tooltip: { trigger: 'item' },
        series: [{ type: 'pie', data: [{value:30, name:'Benz'}, {value:25, name:'BMW'}, {value:20, name:'Audi'}, {value:15, name:'Tesla'}, {value:10, name:'Toyota'}] }]
    })
}

// === 功能1 & 4: 车辆管理 ===
const carDialogVisible = ref(false)
const isEdit = ref(false)
const carForm = reactive({ id:null, brand:'', model:'', dailyPrice:200, weekendPrice:250, longRentDiscount:0.9, imageUrl:'', status:'可用' })

const loadCars = async () => {
    loading.value = true
    const res = await getVehicleList({ page:1, size:100 })
    if(res.code===200) vehicleList.value = res.data.content
    loading.value = false
}
const openCarDialog = (row) => {
    carDialogVisible.value = true
    if(row) { isEdit.value=true; Object.assign(carForm, row) }
    else { isEdit.value=false; Object.assign(carForm, {id:null, brand:'', model:'', dailyPrice:200, weekendPrice:250, longRentDiscount:0.9}) }
}
const submitCar = async () => {
    const api = isEdit.value ? updateVehicle : addVehicle
    const args = isEdit.value ? [carForm.id, carForm] : [carForm]
    const res = await api(...args)
    if(res.code===200) { ElMessage.success('操作成功'); carDialogVisible.value=false; loadCars() }
}
const handleDeleteCar = (id) => {
    ElMessageBox.confirm('确认删除?').then(async()=>{ await deleteVehicle(id); loadCars() })
}

// === 功能5: 订单审核 ===
const loadOrders = async () => {
    // 这里需要后端提供 admin/orders 接口，暂时模拟数据
    orderList.value = [
        { id: 101, vehicle: {brand:'BMW'}, startDate:'2025-05-01', endDate:'2025-05-03', status:'待审核' }
    ]
}
const auditOrder = async (id, pass) => {
    const res = await approveOrder(id, pass, pass?'同意':'库存不足')
    if(res.code===200) { ElMessage.success('已审批'); loadOrders() }
}

// === 功能3: 新闻 ===
const newsDialogVisible = ref(false)
const newsForm = reactive({ content:'', range:[] })
const loadNews = async () => { const res = await getNewsList(); if(res.code===200) newsList.value = res.data }
const submitNews = async () => {
    const res = await publishNews({ content: newsForm.content, startDate: newsForm.range[0], endDate: newsForm.range[1] })
    if(res.code===200) { ElMessage.success('发布成功'); newsDialogVisible.value=false; loadNews() }
}
const delNews = async(id) => { await deleteNews(id); loadNews() }
</script>

<style scoped>
.layout-container { height: 100vh; }
.aside { background: #304156; color: white; display: flex; flex-direction: column; }
.logo { height: 60px; line-height: 60px; text-align: center; font-size: 20px; font-weight: bold; background: #263445; }
.header { background: #fff; border-bottom: 1px solid #dcdfe6; display: flex; justify-content: space-between; align-items: center; }
.tip { font-size: 12px; color: #999; margin-left: 10px; }
</style>