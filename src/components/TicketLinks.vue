<template>
  <el-card class="mb-4">
    <template #header>
      <div class="flex items-center justify-between">
        <span class="font-bold">工单关联</span>
        <el-button type="primary" size="small" @click="dialogVisible = true">
          添加关联
        </el-button>
      </div>
    </template>

    <el-table :data="links" v-loading="loading" empty-text="暂无关联">
      <el-table-column prop="target_id" label="目标工单" width="100">
        <template #default="{ row }">
          <router-link :to="`/tickets/${row.target_id}`" class="text-blue-500">
            #{{ row.target_id }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column prop="link_type" label="关联类型" width="140" />
      <el-table-column prop="description" label="描述" />
      <el-table-column label="操作" width="80">
        <template #default="{ row }">
          <el-popconfirm title="确定删除此关联？" @confirm="$emit('delete', row.id)">
            <template #reference>
              <el-button link type="danger" size="small">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" title="添加关联" width="400px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="目标工单ID" prop="target_id">
          <el-input-number v-model="form.target_id" :min="1" />
        </el-form-item>
        <el-form-item label="关联类型" prop="link_type">
          <el-select v-model="form.link_type">
            <el-option label="derives_from" value="derives_from" />
            <el-option label="blocks" value="blocks" />
            <el-option label="blocked_by" value="blocked_by" />
            <el-option label="duplicate_of" value="duplicate_of" />
            <el-option label="related_to" value="related_to" />
            <el-option label="similar_to" value="similar_to" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAdd">添加</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { TicketLink, LinkType } from '@/types/api'

defineProps<{
  links: TicketLink[]
  loading: boolean
}>()

const emit = defineEmits<{
  add: [targetId: number, linkType: LinkType]
  delete: [linkId: number]
}>()

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive({
  target_id: 1,
  link_type: 'related_to' as LinkType,
})

const rules = {
  target_id: [{ required: true, message: '请输入目标工单ID', trigger: 'blur' }],
  link_type: [{ required: true, message: '请选择关联类型', trigger: 'change' }],
}

async function handleAdd() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  emit('add', form.target_id, form.link_type)
  dialogVisible.value = false
}
</script>
