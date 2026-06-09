<template>
  <div class="bg-white p-6 rounded shadow">
    <h2 class="text-xl font-bold mb-6">AI Provider 管理</h2>

    <el-card class="mb-4">
      <template #header>
        <span class="font-bold">已注册的 Provider</span>
      </template>
      <el-table :data="providers" v-loading="loading">
        <el-table-column prop="name" label="名称" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button size="small" @click="checkHealth(row.name)">
              健康检查
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag v-if="healthMap[row.name]" :type="healthMap[row.name].status === 'healthy' ? 'success' : 'danger'">
              {{ healthMap[row.name].status }}
            </el-tag>
            <span v-else class="text-gray-400 text-sm">未检查</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card>
      <template #header>
        <span class="font-bold">任务路由</span>
      </template>
      <el-descriptions :column="1" border>
        <el-descriptions-item v-for="(provider, task) in routes" :key="task" :label="task">
          {{ provider }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getProviders, getProviderHealth } from '@/api/admin'

interface ProviderHealth {
  status: 'healthy' | 'unhealthy'
  error?: string
}

const providers = ref<{ name: string }[]>([])
const routes = ref<Record<string, string>>({})
const healthMap = ref<Record<string, ProviderHealth>>({})
const loading = ref(false)

async function loadProviders() {
  loading.value = true
  try {
    const res = await getProviders()
    providers.value = res.providers.map((name) => ({ name }))
    routes.value = res.routes
  } finally {
    loading.value = false
  }
}

async function checkHealth(name: string) {
  try {
    const res = await getProviderHealth(name)
    healthMap.value[name] = { status: res.status }
  } catch {
    healthMap.value[name] = { status: 'unhealthy', error: '检查失败' }
  }
}

onMounted(loadProviders)
</script>
