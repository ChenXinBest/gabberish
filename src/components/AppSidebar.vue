<template>
  <el-aside width="200px" class="bg-white border-r">
    <el-menu :default-active="activeIndex" router class="border-r-0">
      <el-menu-item index="/tickets">
        <el-icon><Document /></el-icon>
        <span>工单列表</span>
      </el-menu-item>
      <el-menu-item index="/tickets/create">
        <el-icon><Plus /></el-icon>
        <span>创建工单</span>
      </el-menu-item>
      <el-sub-menu v-if="authStore.isAdmin" index="admin">
        <template #title>
          <el-icon><Setting /></el-icon>
          <span>管理</span>
        </template>
        <el-menu-item index="/admin/providers">
          <el-icon><Cpu /></el-icon>
          <span>Provider 管理</span>
        </el-menu-item>
      </el-sub-menu>
    </el-menu>
  </el-aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const authStore = useAuthStore()

const activeIndex = computed(() => route.path)
</script>
