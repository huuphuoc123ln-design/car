<template>
  <div class="container">
    <div class="header">
       <h2>我的租车记录</h2>
       <el-button @click="$router.push('/home')">返回首页</el-button>
    </div>
    <el-table :data="list" border stripe style="margin-top: 20px">
       <el-table-column prop="vehicle.brand" label="车辆" />
       <el-table-column prop="startDate" label="开始时间" />
       <el-table-column prop="endDate" label="结束时间" />
       <el-table-column prop="cost" label="预估费用" />
       <el-table-column prop="status" label="审核状态">
          <template #default="{row}">
             <el-tag :type="getTagType(row.status)">{{ row.status }}</el-tag>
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
   if(res.code===200) list.value = res.data
})

const getTagType = (s) => {
    if(s==='已批准'||s==='同意') return 'success'
    if(s==='拒绝') return 'danger'
    return 'warning'
}
</script>

<style scoped>
.container { max-width: 900px; margin: 50px auto; padding: 20px; background: #fff; box-shadow: 0 2px 12px rgba(0,0,0,0.1); border-radius: 8px; }
.header { display: flex; justify-content: space-between; align-items: center; }
</style>