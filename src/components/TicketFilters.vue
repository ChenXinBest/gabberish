<template>
  <div class="flex gap-4 mb-4">
    <el-select v-model="localType" clearable placeholder="工单类型" style="width: 150px">
      <el-option label="Bug" value="bug" />
      <el-option label="Feature" value="feature" />
      <el-option label="Improvement" value="improvement" />
      <el-option label="Data Operation" value="data-operation" />
    </el-select>
    <el-select v-model="localStatus" clearable placeholder="状态" style="width: 150px">
      <el-option label="草稿" value="draft" />
      <el-option label="AI审核中" value="ai-reviewing" />
      <el-option label="知识搜索中" value="knowledge-searching" />
      <el-option label="待开发" value="pending-development" />
      <el-option label="已解决" value="resolved" />
      <el-option label="已关闭" value="closed" />
      <el-option label="已阻塞" value="blocked" />
    </el-select>
    <el-button type="primary" @click="emitFilter">筛选</el-button>
    <el-button @click="clearFilter">重置</el-button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { TicketType, TicketStatus } from '@/types/api'

const emit = defineEmits<{
  filter: [type: TicketType | undefined, status: TicketStatus | undefined]
}>()

const localType = ref<TicketType | ''>('')
const localStatus = ref<TicketStatus | ''>('')

function emitFilter() {
  emit('filter', localType.value || undefined, localStatus.value || undefined)
}

function clearFilter() {
  localType.value = ''
  localStatus.value = ''
  emit('filter', undefined, undefined)
}
</script>
