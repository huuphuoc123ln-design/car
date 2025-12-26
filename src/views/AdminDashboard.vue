<template>
  <div class="admin-dashboard">
    <el-container style="height: 100vh;">
      <el-aside width="220px" class="aside-menu">
        <div class="admin-title">
             <el-icon style="margin-right: 8px;"><Monitor /></el-icon> 管理控制台
        </div>
        <el-menu :default-active="activeTab" @select="handleSelect" class="el-menu-vertical">
          <el-menu-item index="stats"><el-icon><TrendCharts /></el-icon><span>数据统计与分析</span></el-menu-item>
          <el-menu-item index="orders"><el-icon><List /></el-icon><span>订单审核中心</span></el-menu-item>
          <el-menu-item index="vehicles"><el-icon><Van /></el-icon><span>车辆与策略管理</span></el-menu-item>
          <el-menu-item index="users"><el-icon><User /></el-icon><span>用户注册信息</span></el-menu-item>
          <el-menu-item index="news"><el-icon><Bell /></el-icon><span>新闻公告管理</span></el-menu-item>
        </el-menu>
      </el-aside>
      
      <el-main class="main-content">
        <div v-if="activeTab === 'stats'">
            <h2 class="section-title">经营数据大屏</h2>
            <el-row :gutter="20">
                <el-col :span="6"><el-card shadow="hover" class="data-card"><div class="label">本月营收</div><div class="num">¥ 428,500</div></el-card></el-col>
                <el-col :span="6"><el-card shadow="hover" class="data-card"><div class="label">出租率</div><div class="num success">85.4%</div></el-card></el-col>
                <el-col :span="6"><el-card shadow="hover" class="data-card"><div class="label">待审订单</div><div class="num warning">12</div></el-card></el-col>
                <el-col :span="6"><el-card shadow="hover" class="data-card"><div class="label">注册用户</div><div class="num">2,103</div></el-card></el-col>
            </el-row>
            <div class="charts-box">
                <el-row :gutter="20">
                    <el-col :span="10"><el-card header="营收趋势"><div id="incomeChart" style="height: 300px;"></div></el-card></el-col>
                    <el-col :span="8"><el-card header="热门车型"><div id="carChart" style="height: 300px;"></div></el-card></el-col>
                    <el-col :span="6"><el-card header="实时出租率"><div id="rateChart" style="height: 300px;"></div></el-card></el-col>
                </el-row>
            </div>
        </div>

        <div v-else-if="activeTab === 'orders'">
          <h2 class="section-title">订单审核</h2>
          <el-table :data="pendingOrders" border stripe>
            <el-table-column prop="orderId" label="单号" width="80" />
            <el-table-column prop="userId" label="用户ID" width="80" />
            <el-table-column label="申请车辆" width="200"><template #default="{row}">{{ row.vehicle?.brand }}</template></el-table-column>
            <el-table-column label="租期"><template #default="{row}">{{ row.startDate }} ~ {{ row.endDate }}</template></el-table-column>
            <el-table-column label="操作">
              <template #default="{row}">
                <el-button type="success" size="small" @click="handleApprove(row.orderId, 'true')">通过</el-button>
                <el-button type="danger" size="small" @click="handleApprove(row.orderId, 'false')">拒绝</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-else-if="activeTab === 'vehicles'">
          <div class="header-actions">
            <h2 class="section-title">车辆库</h2>
            <el-button type="primary" @click="openVehicleDialog()">+ 新增</el-button>
          </div>
          <el-table :data="vehicleList" border stripe>
             <el-table-column prop="brand" label="品牌" width="120" />
             <el-table-column prop="model" label="型号" />
             <el-table-column prop="dailyPrice" label="日租" width="100" />
             <el-table-column label="策略" width="200">
                <template #default="{row}">
                    <el-tag v-if="row.weekendPrice>0" type="warning" size="small">周末加价</el-tag>
                    <el-tag v-if="row.longRentDiscount<1" type="success" size="small">长租优惠</el-tag>
                </template>
             </el-table-column>
             <el-table-column label="操作" width="150">
                <template #default="{row}">
                   <el-button size="small" link type="primary" @click="openVehicleDialog(row)">编辑</el-button>
                   <el-button size="small" link type="danger" @click="handleDeleteVehicle(row.id)">删除</el-button>
                </template>
             </el-table-column>
          </el-table>
        </div>

        <div v-else-if="activeTab === 'users'">
             <div class="header-actions"><h2 class="section-title">用户维护</h2></div>
             <el-table :data="userListMock" border stripe>
                 <el-table-column prop="username" label="用户名" />
                 <el-table-column prop="realname" label="姓名" />
                 <el-table-column prop="phone" label="手机" />
                 <el-table-column prop="role" label="角色" />
                 <el-table-column label="状态">
                     <template #default="{row}">
                        <el-switch v-model="row.status" active-text="正常" inactive-text="禁用"/>
                     </template>
                 </el-table-column>
             </el-table>
        </div>

        <div v-else-if="activeTab === 'news'">
          <div class="header-actions"><h2 class="section-title">新闻公告</h2><el-button type="primary" @click="openNewsDialog()">+ 发布</el-button></div>
          <el-table :data="newsList" border>
             <el-table-column prop="content" label="内容" />
             <el-table-column label="有效期"><template #default="{row}">{{ row.startDate }}~{{ row.endDate }}</template></el-table-column>
             <el-table-column label="操作" width="150">
                <template #default="{row}">
                    <el-button size="small" link type="danger" @click="handleDeleteNews(row.id)">删除</el-button>
                </template>
             </el-table-column>
          </el-table>
        </div>
      </el-main>
    </el-container>

    <el-dialog v-model="vehicleDialogVisible" title="车辆信息" width="500px">
        <el-form :model="vehicleForm" label-width="80px">
            <el-form-item label="品牌"><el-input v-model="vehicleForm.brand"/></el-form-item>
            <el-form-item label="型号"><el-input v-model="vehicleForm.model"/></el-form-item>
            <el-form-item label="租金"><el-input-number v-model="vehicleForm.dailyPrice"/></el-form-item>
            <el-form-item label="周末价"><el-input-number v-model="vehicleForm.weekendPrice"/></el-form-item>
            <el-form-item label="长租折"><el-input-number v-model="vehicleForm.longRentDiscount" :step="0.1" :max="1"/></el-form-item>
        </el-form>
        <template #footer><el-button type="primary" @click="submitVehicle">保存</el-button></template>
    </el-dialog>
    <el-dialog v-model="newsDialogVisible" title="发布公告" width="500px">
        <el-form :model="newsForm"><el-form-item label="内容"><el-input type="textarea" v-model="newsForm.content"/></el-form-item></el-form>
        <template #footer><el-button type="primary" @click="submitNews">发布</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { Monitor, List, Van, Bell, TrendCharts, User } from '@element-plus/icons-vue'
import { getVehicleList, addVehicle, deleteVehicle } from '../api/vehicle'
import { approveOrder } from '../api/order' 
import { getNewsList, publishNews, deleteNews } from '../api/news'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'

const activeTab = ref('stats')
const loading = ref(false)
const vehicleList = ref([])
const pendingOrders = ref([])
const newsList = ref([])
const userListMock = ref([{ username: 'dong', realname: '冬亚辛', phone: '137xxxx', role: 'USER', status: true }])

const vehicleDialogVisible = ref(false); const vehicleForm = reactive({})
const newsDialogVisible = ref(false); const newsForm = reactive({})

const handleSelect = (key) => { activeTab.value = key; fetchData(key); if(key==='stats') nextTick(initCharts) }

// 初始化图表 (包含新增的仪表盘)
const initCharts = () => {
    const c1 = echarts.init(document.getElementById('incomeChart'))
    c1.setOption({ xAxis: { data: ['7月','8月','9月','10月','11月','12月'] }, yAxis: {}, series: [{ type: 'line', data: [15, 23, 22, 21, 35, 42], smooth: true, areaStyle: {} }] })
    
    const c2 = echarts.init(document.getElementById('carChart'))
    c2.setOption({ series: [{ type: 'pie', data: [{value:10, name:'Benz'},{value:7, name:'BMW'},{value:5, name:'Audi'}] }] })
    
    // 新增：出租率仪表盘
    const c3 = echarts.init(document.getElementById('rateChart'))
    c3.setOption({ series: [{ type: 'gauge', detail: { formatter: '{value}%' }, data: [{ value: 85, name: '出租率' }] }] })
}

const fetchData = async (key) => {
    if(key === 'vehicles') { const res = await getVehicleList({page:1, size:100}); if(res.code===0) vehicleList.value=res.data.content }
    else if(key === 'news') { const res = await getNewsList(); if(res.code===0) newsList.value=res.data }
    else if(key === 'orders') pendingOrders.value = [{orderId:1, vehicle:{brand:'BMW'}, startDate:'2025-01-01', endDate:'2025-01-03', status:'Pending'}]
}

// 简化的操作函数
const openVehicleDialog = (row) => { vehicleDialogVisible.value=true; Object.assign(vehicleForm, row || {dailyPrice:200, weekendPrice:0, longRentDiscount:1}) }
const submitVehicle = async () => { await addVehicle(vehicleForm); vehicleDialogVisible.value=false; fetchData('vehicles') }
const handleDeleteVehicle = async (id) => { await deleteVehicle(id); fetchData('vehicles') }
const openNewsDialog = () => { newsDialogVisible.value=true }
const submitNews = async () => { await publishNews({content:newsForm.content, startDate:'2025-01-01', endDate:'2025-12-31'}); newsDialogVisible.value=false; fetchData('news') }
const handleDeleteNews = async (id) => { await deleteNews(id); fetchData('news') }
const handleApprove = async (id, app) => { 
    if(app === 'false') {
        const { value } = await ElMessageBox.prompt('请输入拒绝理由', '提示');
        await approveOrder(id, app, value); 
    } else {
        await approveOrder(id, app, '通过');
    }
    ElMessage.success('操作完成'); fetchData('orders') 
}

onMounted(() => { if(activeTab.value==='stats') nextTick(initCharts) })
</script>

<style scoped>
.admin-dashboard { background-color: #f0f2f5; display: flex; }
.aside-menu { background: #fff; border-right: 1px solid #e6e6e6; }
.admin-title { height: 60px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 16px; color: #333; }
.main-content { padding: 20px; overflow-y: auto; }
.section-title { font-size: 20px; margin-bottom: 20px; border-left: 4px solid #409EFF; padding-left: 12px; }
.data-card { text-align: center; }
.num { font-size: 24px; font-weight: bold; margin-top: 5px; color: #303133; }
.success { color: #67C23A; } .warning { color: #E6A23C; }
.header-actions { display: flex; justify-content: space-between; margin-bottom: 15px; }
</style>