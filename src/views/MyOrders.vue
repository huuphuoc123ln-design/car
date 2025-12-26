<template>
  <div class="my-orders-page">
    <el-card>
      <template #header>
        <div class="header">
          <h3>我的租车订单</h3>
          <el-button @click="fetchOrders" :icon="Refresh">刷新状态</el-button>
        </div>
      </template>

      <el-table :data="orders" stripe v-loading="loading">
        <el-table-column prop="orderId" label="单号" width="80" />
        <el-table-column label="车辆信息" width="280">
            <template #default="{row}">
                <div v-if="row.vehicle" style="display:flex; align-items:center">
                    <img :src="row.vehicle.imageUrl" style="width:60px; height:40px; margin-right:10px; border-radius:4px; object-fit: cover;"/>
                    <div>
                        <div style="font-weight:bold">{{ row.vehicle.brand }} {{ row.vehicle.model }}</div>
                        <div style="font-size:12px; color:#999">ID: {{ row.vehicleId }}</div>
                    </div>
                </div>
            </template>
        </el-table-column>
        <el-table-column label="租用时间" width="220">
            <template #default="{row}">{{ row.startDate }} 至 {{ row.endDate }}</template>
        </el-table-column>
        <el-table-column prop="cost" label="总费用">
            <template #default="{row}">¥{{ row.cost }}</template>
        </el-table-column>
        
        <el-table-column prop="status" label="审核状态" width="150">
            <template #default="{row}">
                <el-tag v-if="row.status === 'Pending'" type="warning">⏳ 审核中</el-tag>
                <el-tag v-else-if="row.status === 'Approved'" type="success">✅ 已通过</el-tag>
                
                <el-tooltip v-else-if="row.status === 'Rejected'" :content="row.remark || '暂无具体原因'" placement="top">
                    <el-tag type="danger" style="cursor: pointer">❌ 已拒绝 (查看原因)</el-tag>
                </el-tooltip>
                
                <el-tag v-else type="info">{{ row.status }}</el-tag>
            </template>
        </el-table-column>
        
        <el-table-column label="操作">
            <template #default="{row}">
                <el-button v-if="row.status === 'Pending'" type="danger" size="small" @click="handleCancel(row.orderId)">取消</el-button>
                <el-button v-if="row.status === 'Approved'" type="primary" size="small">去支付</el-button>
            </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getMyOrders, cancelOrder } from '../api/order'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'

const orders = ref([])
const loading = ref(false)

const fetchOrders = async () => {
    loading.value = true
    try {
        const res = await getMyOrders()
        if (res.code === 0) orders.value = res.data
    } catch (e) { console.log('API Error') } finally { loading.value = false }
}

const handleCancel = (id) => {
    ElMessageBox.confirm('确定取消申请吗?', '提示').then(async () => {
        await cancelOrder(id); ElMessage.success('已取消'); fetchOrders()
    })
}

onMounted(fetchOrders)
</script>

<style scoped>
.my-orders-page { max-width: 1000px; margin: 40px auto; padding: 0 20px; }
.header { display: flex; justify-content: space-between; align-items: center; }
</style>