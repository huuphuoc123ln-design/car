<template>
  <div class="vehicle-list-page">
    <div class="hero-banner">
      <div class="hero-text"><h1>工大租车 · 智行未来</h1><p>PREMIUM CAR RENTAL SERVICE</p></div>
    </div>
    
    <div class="main-content">
      <el-card class="filter-card">
        <el-form :inline="true" :model="queryParams">
          <el-form-item label="品牌"><el-input v-model="queryParams.brand" placeholder="如: BMW" prefix-icon="Search"/></el-form-item>
          <el-form-item label="预算">
             <el-input-number v-model="queryParams.minPrice" :controls="false" placeholder="Min" style="width: 90px"/> - 
             <el-input-number v-model="queryParams.maxPrice" :controls="false" placeholder="Max" style="width: 90px"/>
          </el-form-item>
          <el-form-item label="日期"><el-date-picker v-model="queryParams.availableDate" type="date" placeholder="用车时间" value-format="YYYY-MM-DD" style="width: 140px"/></el-form-item>
          <el-form-item><el-button type="primary" color="#2c3e50" @click="fetchData">查询</el-button></el-form-item>
        </el-form>
      </el-card>

      <div v-loading="loading">
        <el-empty v-if="vehicleList.length === 0" description="暂无可用车辆" />
        <el-row :gutter="25" v-else>
            <el-col :span="6" v-for="car in vehicleList" :key="car.id">
                <el-card :body-style="{ padding: '0px' }" class="car-card">
                    <div class="img-wrapper">
                        <img :src="car.imageUrl || 'https://via.placeholder.com/300'" class="car-img"/>
                        <div class="tags">
                            <el-tag v-if="car.weekendPrice > 0" type="warning" effect="dark" size="small">周末特价</el-tag>
                            <el-tag v-if="car.longRentDiscount < 1" type="success" effect="dark" size="small">长租{{(car.longRentDiscount*10).toFixed(1)}}折</el-tag>
                        </div>
                    </div>
                    <div class="card-info">
                        <h3>{{ car.brand }} {{ car.model }}</h3>
                        <div class="price-row">
                            <span class="price">¥{{ car.dailyPrice }}<small>/天</small></span>
                            <span class="status">{{car.status}}</span>
                        </div>
                        <el-button type="primary" class="book-btn" @click="openBooking(car)">立即预订</el-button>
                    </div>
                </el-card>
            </el-col>
        </el-row>
      </div>
      <el-pagination background layout="prev, pager, next" :total="total" :page-size="queryParams.size" @current-change="val=>{queryParams.page=val;fetchData()}" class="pagination"/>
    </div>

    <el-dialog v-model="dialogVisible" title="确认订单信息" width="500px">
      <el-form :model="orderForm" label-width="80px">
        <el-form-item label="预订车辆"><strong>{{ selectedCar?.brand }} {{ selectedCar?.model }}</strong></el-form-item>
        <el-form-item label="租用日期">
            <el-date-picker v-model="dateRange" type="daterange" value-format="YYYY-MM-DD" @change="calculatePrice" style="width: 100%" start-placeholder="取车日期" end-placeholder="还车日期"/>
        </el-form-item>
        
        <div v-if="priceDetail.days > 0" class="bill-box">
            <div class="bill-title">费用明细 ({{ priceDetail.days }}天)</div>
            <div class="bill-row">
                <span>基础租金</span>
                <span>¥{{ priceDetail.base }}</span>
            </div>
            <div class="bill-row warning" v-if="priceDetail.weekend > 0">
                <span>+ 周末浮动价</span>
                <span>¥{{ priceDetail.weekend }}</span>
            </div>
            <div class="bill-row success" v-if="priceDetail.discount > 0">
                <span>- 长租优惠 ({{(selectedCar.longRentDiscount*10).toFixed(1)}}折)</span>
                <span>-¥{{ priceDetail.discount }}</span>
            </div>
            <div class="bill-total">
                <span>预估总价</span>
                <span class="total-num">¥{{ priceDetail.total }}</span>
            </div>
        </div>

        <el-form-item label="取车地点"><el-input v-model="orderForm.pickupLocation" placeholder="请填写" /></el-form-item>
        <el-form-item label="还车地点"><el-input v-model="orderForm.returnLocation" placeholder="请填写" /></el-form-item>
      </el-form>
      <template #footer><el-button type="primary" size="large" @click="confirmBooking" style="width: 100%">提交订单</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getVehicleList } from '../api/vehicle'
import { saveOrder } from '../api/order'
import { getUser } from '../utils/auth'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { Search } from '@element-plus/icons-vue'

const router = useRouter()
const loading = ref(false)
const vehicleList = ref([])
const total = ref(0)
const queryParams = ref({ page: 1, size: 8, brand: '', minPrice: null, maxPrice: null })
const dialogVisible = ref(false)
const selectedCar = ref(null)
const dateRange = ref([])
const orderForm = ref({ vehicleId: null, startDate: '', endDate: '', pickupLocation: '', returnLocation: '' })
const priceDetail = reactive({ days: 0, base: 0, weekend: 0, discount: 0, total: 0 })

const fetchData = async () => {
    loading.value = true
    try { const res = await getVehicleList(queryParams.value); if(res.code===0) { vehicleList.value=res.data.content; total.value=res.data.total } } catch(e){} finally { loading.value=false }
}

const openBooking = (car) => {
    if(!getUser()) return router.push('/login')
    selectedCar.value = car; orderForm.value.vehicleId = car.id; dialogVisible.value = true; dateRange.value = []
    Object.assign(priceDetail, { days: 0, base: 0, weekend: 0, discount: 0, total: 0 })
}

// 核心：模拟价格计算策略
const calculatePrice = () => {
    if(!dateRange.value || dateRange.value.length < 2) return
    const start = new Date(dateRange.value[0]), end = new Date(dateRange.value[1])
    const days = (end - start) / (1000 * 3600 * 24) + 1
    
    let base = days * selectedCar.value.dailyPrice
    let weekend = 0
    // 简易逻辑：如果包含周末，假设20%的时间按周末价算（实际项目需遍历每一天check）
    if(selectedCar.value.weekendPrice > 0) weekend = Math.floor(days * 0.2) * (selectedCar.value.weekendPrice - selectedCar.value.dailyPrice)
    if(weekend < 0) weekend = 0

    let subTotal = base + weekend
    let discount = 0
    if(days >= 7 && selectedCar.value.longRentDiscount < 1) {
        discount = subTotal * (1 - selectedCar.value.longRentDiscount)
    }
    
    priceDetail.days = days
    priceDetail.base = base
    priceDetail.weekend = Math.round(weekend)
    priceDetail.discount = Math.round(discount)
    priceDetail.total = Math.round(subTotal - discount)
    
    orderForm.value.startDate = dateRange.value[0]
    orderForm.value.endDate = dateRange.value[1]
}

const confirmBooking = async () => {
    if(!orderForm.value.startDate) return ElMessage.warning('请选择日期')
    try { const res = await saveOrder(orderForm.value); if(res.code===0) { ElMessage.success('提交成功'); dialogVisible.value=false; router.push('/my-orders') } } catch(e){}
}

onMounted(fetchData)
</script>

<style scoped>
.hero-banner { height: 260px; background: #2c3e50; color: #fff; display: flex; align-items: center; justify-content: center; }
.hero-text h1 { margin: 0; letter-spacing: 2px; }
.main-content { max-width: 1200px; margin: -50px auto 0; padding: 20px; position: relative; }
.car-card { border-radius: 12px; transition: transform 0.3s; overflow: hidden; margin-bottom: 20px; }
.car-card:hover { transform: translateY(-5px); }
.img-wrapper { height: 180px; position: relative; }
.car-img { width: 100%; height: 100%; object-fit: cover; }
.tags { position: absolute; top: 10px; right: 10px; display: flex; flex-direction: column; gap: 5px; }
.card-info { padding: 15px; }
.price-row { display: flex; justify-content: space-between; align-items: center; margin: 10px 0; }
.price { color: #f56c6c; font-size: 20px; font-weight: bold; }
.book-btn { width: 100%; background-color: #2c3e50; border-color: #2c3e50; }

/* 报价单样式 */
.bill-box { background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px; font-size: 14px; }
.bill-title { font-weight: bold; margin-bottom: 10px; border-bottom: 1px dashed #ddd; padding-bottom: 5px; }
.bill-row { display: flex; justify-content: space-between; margin-bottom: 6px; color: #666; }
.bill-row.warning { color: #e6a23c; }
.bill-row.success { color: #67c23a; }
.bill-total { display: flex; justify-content: space-between; margin-top: 10px; border-top: 2px solid #eee; padding-top: 10px; font-weight: bold; font-size: 16px; }
.total-num { color: #f56c6c; font-size: 22px; }
</style>