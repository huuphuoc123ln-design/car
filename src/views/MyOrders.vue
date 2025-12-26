<template>
  <div class="container">
    <h2>我的租车记录</h2>
    <el-button @click="$router.push('/home')">返回首页</el-button>
    <el-table :data="list" style="margin-top: 20px">
       <el-table-column prop="vehicle.brand" label="车辆" />
       <el-table-column prop="startDate" label="开始" />
       <el-table-column prop="endDate" label="结束" />
       <el-table-column prop="status" label="审核状态">
          <template #default="{row}">
             <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
          </template>
       </el-table-column>
       <el-table-column label="操作">
          <template #default="{row}">
             <el-button v-if="row.status === '待审核'" type="danger" size="small">取消申请</el-button>
          </template>
       </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getMyOrders } from '../api/order'

const list = ref([])
onMounted(async () => {
   const res = await getMyOrders()
   if(res.code === 200) list.value = res.data
})

const getStatusType = (s) => {
   if(s === '已批准' || s === 'Approved') return 'success'
   if(s === '拒绝' || s === 'Rejected') return 'danger'
   return 'warning'
}
</script>
<style scoped>
.container { max-width: 800px; margin: 50px auto; }
</style>