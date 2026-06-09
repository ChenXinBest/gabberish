<template>
  <el-card v-if="similar.length" class="mb-4">
    <template #header>
      <span class="font-bold">相似工单（Top 5）</span>
    </template>
    <el-table :data="similar" size="small">
      <el-table-column prop="ticket.title" label="标题" min-width="200">
        <template #default="{ row }">
          <router-link :to="`/tickets/${row.ticket.id}`" class="text-blue-500">
            {{ row.ticket.title }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column prop="score" label="相似度" width="100">
        <template #default="{ row }">
          <el-tag size="small" :type="row.score >= 0.85 ? 'danger' : 'info'">
            {{ (row.score * 100).toFixed(0) }}%
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="is_duplicate" label="重复" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.is_duplicate" type="danger" size="small">是</el-tag>
          <span v-else class="text-gray-400 text-sm">否</span>
        </template>
      </el-table-column>
      <el-table-column prop="solution" label="解决方案">
        <template #default="{ row }">
          <span v-if="row.solution" class="text-sm text-green-600">{{ row.solution }}</span>
          <span v-else class="text-gray-400 text-sm">-</span>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup lang="ts">
import type { SearchResult } from '@/types/api'

defineProps<{
  similar: SearchResult[]
}>()
</script>
