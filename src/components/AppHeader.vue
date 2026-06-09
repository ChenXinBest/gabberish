<template>
  <el-header class="flex items-center justify-between bg-white border-b px-6">
    <div class="flex items-center gap-3">
      <el-icon :size="28" class="text-blue-500"><Ticket /></el-icon>
      <span class="text-xl font-bold">Gabberish</span>
    </div>
    <div v-if="authStore.isLoggedIn" class="flex items-center gap-4">
      <div class="flex items-center gap-2">
        <span class="text-sm text-gray-600">{{ authStore.user?.username }}</span>
        <el-tag size="small" :type="roleTagType">{{ authStore.user?.role }}</el-tag>
      </div>
      <el-button type="danger" size="small" @click="handleLogout">
        退出
      </el-button>
    </div>
  </el-header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

const roleTagType = computed(() => {
  const role = authStore.user?.role
  if (role === 'admin') return 'danger'
  if (role === 'developer') return 'warning'
  return 'info'
})

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>
