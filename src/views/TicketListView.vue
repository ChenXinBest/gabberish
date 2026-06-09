<template>
  <div class="bg-white p-6 rounded shadow">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold">工单列表</h2>
      <el-button type="primary" @click="router.push('/tickets/create')">
        <el-icon><Plus /></el-icon> 新建工单
      </el-button>
    </div>
    <TicketFilters @filter="handleFilter" />
    <TicketTable
      :tickets="ticketStore.tickets"
      :loading="ticketStore.loading"
      @view="handleView"
      @edit="handleEdit"
      @delete="handleDelete"
    />
    <el-pagination
      class="mt-4 justify-end"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :total="ticketStore.total"
      :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next"
      @change="handlePageChange"
    />

    <el-dialog v-model="editDialogVisible" title="编辑工单" width="500px">
      <el-form :model="editForm" :rules="editRules" ref="editFormRef">
        <el-form-item label="标题" prop="title">
          <el-input v-model="editForm.title" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="editForm.type">
            <el-option label="Bug" value="bug" />
            <el-option label="Feature" value="feature" />
            <el-option label="Improvement" value="improvement" />
            <el-option label="Data Operation" value="data-operation" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="editForm.description" type="textarea" rows="4" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTicketStore } from '@/stores/ticket'
import TicketFilters from '@/components/TicketFilters.vue'
import TicketTable from '@/components/TicketTable.vue'
import type { Ticket, TicketType } from '@/types/api'

const router = useRouter()
const ticketStore = useTicketStore()

const currentPage = computed({
  get: () => Math.floor(ticketStore.offset / ticketStore.limit) + 1,
  set: (val) => {
    ticketStore.setPagination((val - 1) * ticketStore.limit, ticketStore.limit)
  },
})

const pageSize = computed({
  get: () => ticketStore.limit,
  set: (val) => {
    ticketStore.setPagination(0, val)
  },
})

function handleFilter(type?: TicketType, status?: Ticket['status']) {
  ticketStore.setFilters({ type, status })
}

function handlePageChange() {
  ticketStore.fetchTickets()
}

function handleView(id: number) {
  router.push(`/tickets/${id}`)
}

const editDialogVisible = ref(false)
const editFormRef = ref()
const editForm = reactive({
  id: 0,
  title: '',
  type: '' as TicketType,
  description: '',
})

const editRules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
}

function handleEdit(ticket: Ticket) {
  editForm.id = ticket.id
  editForm.title = ticket.title
  editForm.type = ticket.type
  editForm.description = ticket.description
  editDialogVisible.value = true
}

async function confirmEdit() {
  const valid = await editFormRef.value?.validate().catch(() => false)
  if (!valid) return

  await ticketStore.update(editForm.id, {
    title: editForm.title,
    type: editForm.type,
    description: editForm.description,
  })
  editDialogVisible.value = false
  ticketStore.fetchTickets()
}

async function handleDelete(id: number) {
  await ticketStore.remove(id)
}

watch(
  () => [ticketStore.offset, ticketStore.limit, ticketStore.filters],
  () => ticketStore.fetchTickets(),
  { immediate: true, deep: true }
)
</script>
