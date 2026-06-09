<template>
  <el-table :data="tickets" style="width: 100%" v-loading="loading">
    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="title" label="标题" min-width="200">
      <template #default="{ row }">
        <router-link :to="`/tickets/${row.id}`" class="text-blue-500 hover:underline">
          {{ row.title }}
        </router-link>
      </template>
    </el-table-column>
    <el-table-column prop="type" label="类型" width="120">
      <template #default="{ row }">
        <el-tag size="small">{{ row.type }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="status" label="状态" width="120">
      <template #default="{ row }">
        <el-tag size="small" :type="statusType(row.status)">
          {{ row.status }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="created_at" label="创建时间" width="180">
      <template #default="{ row }">
        {{ formatDate(row.created_at) }}
      </template>
    </el-table-column>
    <el-table-column label="操作" width="180">
      <template #default="{ row }">
        <el-button link type="primary" @click="$emit('view', row.id)">查看</el-button>
        <el-button link type="primary" @click="$emit('edit', row)">编辑</el-button>
        <el-popconfirm title="确定删除此工单？" @confirm="$emit('delete', row.id)">
          <template #reference>
            <el-button link type="danger">删除</el-button>
          </template>
        </el-popconfirm>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import type { Ticket, TicketStatus } from '@/types/api'

defineProps<{
  tickets: Ticket[]
  loading: boolean
}>()

defineEmits<{
  view: [id: number]
  edit: [ticket: Ticket]
  delete: [id: number]
}>()

function statusType(status: TicketStatus) {
  const map: Record<TicketStatus, string> = {
    draft: 'info',
    'ai-reviewing': 'primary',
    'knowledge-searching': 'warning',
    'pending-development': 'warning',
    resolved: 'success',
    closed: 'success',
    blocked: 'danger',
  }
  return map[status] || 'info'
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('zh-CN')
}
</script>
