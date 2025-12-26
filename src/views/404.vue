<template>
  <div class="not-found">
    <div class="content">
      <div class="code">404</div>
      <div class="desc">抱歉，您访问的页面好像迷路了...</div>
      <div class="actions">
        <el-button type="primary" size="large" @click="$router.push('/')">返回首页</el-button>
        <el-button size="large" @click="$router.go(-1)">返回上一页</el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f0f2f5;
  text-align: center;
}
.code { font-size: 120px; font-weight: bold; color: #2c3e50; line-height: 1.2; }
.desc { font-size: 24px; color: #909399; margin-bottom: 30px; }
.actions { display: flex; gap: 20px; justify-content: center; }
</style>