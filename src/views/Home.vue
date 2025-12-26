<template>
  <div class="app-container">
    <div class="nav-header">
       <div class="logo">✨ 工大租车</div>
       <div>
         <el-button type="text" @click="$router.push('/my-orders')">我的订单</el-button>
         <el-button type="danger" size="small" @click="handleLogout">退出</el-button>
       </div>
    </div>

    <div class="news-bar" v-if="newsList.length > 0">
       <el-carousel height="40px" direction="vertical" :autoplay="true">
          <el-carousel-item v-for="item in newsList" :key="item.id">
             <div class="news-item">📢 {{ item.content }} ({{item.startDate}} ~ {{item.endDate}})</div>
          </el-carousel-item>
       </el-carousel>
    </div>

    <div class="filter-box">
       <el-form :inline="true" :model="filters" class="filter-form">
          <el-form-item label="品牌">
             <el-input v-model="filters.brand" placeholder="例如 BMW" />
          </el-form-item>
          <el-form-item label="价格范围">
             <el-input-number v-model="filters.minPrice" :controls="false" placeholder="最低" style="width: 100px"/> - 
             <el-input-number v-model="filters.maxPrice" :controls="false" placeholder="最高" style="width: 100px"/>
          </el-form-item>
          <el-form-item label="可用日期">
             <el-date-picker v-model="filters.availableDate" type="date" value-format="YYYY-MM-DD" placeholder="选择用车日期" />
          </el-form-item>
          <el-form-item>
             <el-button type="primary" @click="searchCars">🔍 筛选车辆</el-button>
          </el-form-item>
       </el-form>
    </div>

    <div class="car-list" v-loading="loading">
       <el-empty v-if="vehicleList.length === 0" description="没有符合条件的车辆" />
       <el-row :gutter="20">
          <el-col :span="6" v-for="car in vehicleList" :key="car.id">
             <el-card shadow="hover" class="car-card">
                <img :src="car.imageUrl || '/images/Benz.jpg'" class="car-img" />
                <div class="car-info">
                   <h3>{{ car.brand }} {{ car.model }}</h3>
                   <div class="tags">
                      <el-tag size="small" type="warning" v-if="car.longRentDiscount < 1">长租{{car.longRentDiscount*10}}折</el-tag>
                   </div>
                   <div class="price-row">
                      <span class="price">¥{{ car.dailyPrice }}</span>/天
                      <el-button type="primary" size="small" @click="openBookDialog(car)">预约</el-button>
                   </div>
                </div>
             </el-card>
          </el-col>
       </el-row>
    </div>

    <el-dialog v-model="bookDialogVisible" title="提交租车预约" width="500px">
       <div class="book-summary" v-if="currentCar">
          <p>当前选择：<strong>{{ currentCar.brand }} {{ currentCar.model }}</strong></p>
          <p>基础价格：¥{{ currentCar.dailyPrice }}/天 (周末 ¥{{ currentCar.weekendPrice }})</p>
       </div>
       <el-form :model="orderForm" label-width="80px">
          <el-form-item label="取车地点"><el-input v-model="orderForm.pickupLocation" /></el-form-item>
          <el-form-item label="还车地点"><el-input v-model="orderForm.returnLocation" /></el-form-item>
          <el-form-item label="租期">
             <el-date-picker v-model="dateRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="取车" end-placeholder="还车" />
          </el-form-item>
       </el-form>
       <div class="price-estimate" v-if="estimatedPrice > 0">
          预计总价：<span class="total-price">¥{{ estimatedPrice }}</span>
          <span v-if="isLongRent" style="font-size: 12px; color: green">(已应用长租折扣)</span>
       </div>
       <template #footer>
          <el-button type="primary" @click="submitBooking">提交审核</el-button>
       </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { getVehicleList } from '../api/vehicle'
import { getNewsList } from '../api/news'
import { createOrder } from '../api/order'
import { useUserStore } from '../stores/user'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const vehicleList = ref([])
const newsList = ref([])

// 筛选条件
const filters = reactive({ brand: '', minPrice: undefined, maxPrice: undefined, availableDate: '' })

// 预约相关
const bookDialogVisible = ref(false)
const currentCar = ref(null)
const dateRange = ref([])
const orderForm = reactive({ pickupLocation: '', returnLocation: '' })

// === 功能 4: 自动计算价格策略 ===
const estimatedPrice = computed(() => {
   if (!currentCar.value || !dateRange.value) return 0
   const start = new Date(dateRange.value[0])
   const end = new Date(dateRange.value[1])
   const days = (end - start) / (1000 * 60 * 60 * 24) + 1
   if (days <= 0) return 0
   
   let total = 0
   // 简单模拟策略：如果是长租(>7天)，打折
   // 实际应用应遍历每一天判断是否周末
   let price = currentCar.value.dailyPrice
   
   // 长租优惠策略
   if (days > 7) price = price * currentCar.value.longRentDiscount
   
   return (price * days).toFixed(0)
})

const isLongRent = computed(() => {
   if (!dateRange.value) return false
   const start = new Date(dateRange.value[0])
   const end = new Date(dateRange.value[1])
   return ((end - start) / (1000 * 60 * 60 * 24) + 1) > 7
})

// 初始化
onMounted(() => {
   searchCars()
   loadNews()
})

const loadNews = async () => {
   const res = await getNewsList()
   if(res.code === 200) newsList.value = res.data
}

// === 功能 2: 组合查询 ===
const searchCars = async () => {
   loading.value = true
   const res = await getVehicleList({ page: 1, size: 20, ...filters })
   if(res.code === 200) vehicleList.value = res.data.content
   loading.value = false
}

const openBookDialog = (car) => {
   currentCar.value = car
   bookDialogVisible.value = true
}

// === 功能 5: 提交预约 ===
const submitBooking = async () => {
   if (!dateRange.value) return ElMessage.warning('请选择日期')
   
   const data = {
      vehicleId: currentCar.value.id,
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      pickupLocation: orderForm.pickupLocation,
      returnLocation: orderForm.returnLocation
   }
   
   const res = await createOrder(data)
   if (res.code === 200) {
      ElMessage.success('预约提交成功，请等待管理员审核！')
      bookDialogVisible.value = false
   } else {
      ElMessage.error(res.message)
   }
}

const handleLogout = () => {
   userStore.logout()
   router.push('/login')
}
</script>

<style scoped>
.app-container { max-width: 1200px; margin: 0 auto; padding: 20px; }
.nav-header { display: flex; justify-content: space-between; margin-bottom: 20px; align-items: center; }
.logo { font-size: 24px; font-weight: bold; color: #409EFF; }
.news-bar { background: #fdf6ec; color: #e6a23c; padding: 0 10px; border-radius: 4px; margin-bottom: 20px; }
.news-item { line-height: 40px; font-size: 14px; }
.filter-box { background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 12px 0 rgba(0,0,0,0.05); margin-bottom: 20px; }
.car-img { width: 100%; height: 180px; object-fit: cover; }
.car-info { padding: 15px; }
.price-row { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; }
.price { color: #f56c6c; font-size: 20px; font-weight: bold; }
.total-price { color: #f56c6c; font-size: 24px; font-weight: bold; margin-left: 10px; }
.price-estimate { text-align: right; margin-top: 20px; padding-top: 10px; border-top: 1px dashed #eee; }
</style>