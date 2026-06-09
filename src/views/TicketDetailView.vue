<template>
  <div v-loading="ticketStore.loading" class="space-y-4">
    <el-empty v-if="!ticket" description="工单不存在" />

    <template v-else>
      <!-- Ticket Info Card -->
      <el-card>
        <div class="flex items-start justify-between mb-4">
          <div>
            <h1 class="text-2xl font-bold">{{ ticket.title }}</h1>
            <div class="flex gap-2 mt-2">
              <el-tag>{{ ticket.type }}</el-tag>
              <el-tag :type="statusType">{{ ticket.status }}</el-tag>
            </div>
          </div>
          <el-button v-if="ticket.status === 'draft'" type="primary" @click="isEditing = true">
            编辑
          </el-button>
        </div>

        <div class="text-sm text-gray-500 mb-4">
          创建人: {{ ticket.created_by }} | 创建时间: {{ formatDate(ticket.created_at) }} |
          更新时间: {{ formatDate(ticket.updated_at) }}
        </div>

        <div v-if="!isEditing" class="bg-gray-50 p-4 rounded">
          <p class="whitespace-pre-wrap">{{ ticket.description }}</p>
        </div>

        <el-form v-else :model="editForm" :rules="editRules" ref="editFormRef" label-width="60px">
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
          <el-form-item>
            <el-button type="primary" @click="confirmEdit">保存</el-button>
            <el-button @click="isEditing = false">取消</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- Actions -->
      <el-card v-if="ticket.status === 'draft'">
        <el-button type="primary" :loading="actionLoading" @click="handleSubmit">
          提交审核
        </el-button>
      </el-card>

      <el-card v-else-if="ticket.status === 'ai-reviewing'">
        <el-button type="primary" :loading="actionLoading" @click="handleReview">
          触发 AI 审核
        </el-button>
      </el-card>

      <el-card v-if="review">
        <div class="flex gap-2 mb-2">
          <el-button type="success" :loading="actionLoading" @click="handleConfirm(true)">
            确认方案
          </el-button>
          <el-button type="danger" :loading="actionLoading" @click="handleConfirm(false)">
            拒绝方案
          </el-button>
        </div>
      </el-card>

      <ReviewResult :review="review" />

      <TicketLinks
        :links="links"
        :loading="linksLoading"
        @add="handleAddLink"
        @delete="handleDeleteLink"
      />

      <SimilarTickets :similar="similar" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTicketStore } from '@/stores/ticket'
import { triggerReview, confirmSolution } from '@/api/ai'
import { getLinks, createLink, deleteLink } from '@/api/ticketLink'
import { getReview, getSimilar } from '@/api/ai'
import ReviewResult from '@/components/ReviewResult.vue'
import TicketLinks from '@/components/TicketLinks.vue'
import SimilarTickets from '@/components/SimilarTickets.vue'
import type { TicketType, ReviewResult as ReviewResultType, TicketLink, SearchResult } from '@/types/api'

const route = useRoute()
const ticketStore = useTicketStore()

const ticket = computed(() => ticketStore.currentTicket)
const actionLoading = ref(false)
const isEditing = ref(false)
const editFormRef = ref()
const editForm = reactive({
  title: '',
  type: '' as TicketType,
  description: '',
})
const editRules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
}

const review = ref<ReviewResultType | null>(null)
const links = ref<TicketLink[]>([])
const linksLoading = ref(false)
const similar = ref<SearchResult[]>([])

const statusType = computed(() => {
  const map: Record<string, string> = {
    draft: 'info',
    'ai-reviewing': 'primary',
    'knowledge-searching': 'warning',
    'pending-development': 'warning',
    resolved: 'success',
    closed: 'success',
    blocked: 'danger',
  }
  return map[ticket.value?.status || ''] || 'info'
})

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('zh-CN')
}

async function loadTicket(id: number) {
  await ticketStore.fetchTicket(id)
  if (ticket.value) {
    editForm.title = ticket.value.title
    editForm.type = ticket.value.type
    editForm.description = ticket.value.description
    loadReview(id)
    loadLinks(id)
    loadSimilar(id)
  }
}

async function loadReview(id: number) {
  try {
    const res = await getReview(id)
    review.value = res.review
  } catch {
    review.value = null
  }
}

async function loadLinks(id: number) {
  linksLoading.value = true
  try {
    const res = await getLinks(id)
    links.value = res.links
  } finally {
    linksLoading.value = false
  }
}

async function loadSimilar(id: number) {
  try {
    const res = await getSimilar(id)
    similar.value = res.similar
  } catch {
    similar.value = []
  }
}

async function handleSubmit() {
  if (!ticket.value) return
  actionLoading.value = true
  try {
    await ticketStore.submit(ticket.value.id)
    loadReview(ticket.value.id)
  } finally {
    actionLoading.value = false
  }
}

async function handleReview() {
  if (!ticket.value) return
  actionLoading.value = true
  try {
    await triggerReview(ticket.value.id)
    await loadReview(ticket.value.id)
    await ticketStore.fetchTicket(ticket.value.id)
  } finally {
    actionLoading.value = false
  }
}

async function handleConfirm(resolved: boolean) {
  if (!ticket.value) return
  actionLoading.value = true
  try {
    await confirmSolution(ticket.value.id, resolved)
    await ticketStore.fetchTicket(ticket.value.id)
  } finally {
    actionLoading.value = false
  }
}

async function confirmEdit() {
  const valid = await editFormRef.value?.validate().catch(() => false)
  if (!valid || !ticket.value) return
  await ticketStore.update(ticket.value.id, {
    title: editForm.title,
    type: editForm.type,
    description: editForm.description,
  })
  isEditing.value = false
}

async function handleAddLink(targetId: number, linkType: TicketLink['link_type']) {
  if (!ticket.value) return
  await createLink(ticket.value.id, { target_id: targetId, link_type: linkType })
  loadLinks(ticket.value.id)
}

async function handleDeleteLink(linkId: number) {
  if (!ticket.value) return
  await deleteLink(ticket.value.id, linkId)
  loadLinks(ticket.value.id)
}

watch(
  () => route.params.id,
  (id) => {
    if (id) loadTicket(Number(id))
  },
  { immediate: true }
)
</script>
