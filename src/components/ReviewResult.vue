<template>
  <el-card v-if="review" class="mb-4">
    <template #header>
      <div class="flex items-center justify-between">
        <span class="font-bold">AI 审核结果</span>
        <el-tag :type="review.overall_score >= 0.7 ? 'success' : 'warning'">
          综合得分: {{ (review.overall_score * 100).toFixed(0) }}%
        </el-tag>
      </div>
    </template>

    <div class="space-y-4">
      <div>
        <p class="text-sm text-gray-500 mb-2">维度评分</p>
        <div class="grid grid-cols-2 gap-4">
          <div v-for="(val, key) in review.dimensions" :key="key">
            <div class="flex justify-between text-sm mb-1">
              <span>{{ dimensionLabel(key) }}</span>
              <span>{{ (val * 100).toFixed(0) }}%</span>
            </div>
            <el-progress :percentage="val * 100" :color="val >= 0.7 ? '#67c23a' : '#e6a23c'" />
          </div>
        </div>
      </div>

      <div v-if="review.issues.length">
        <p class="text-sm text-gray-500 mb-2">发现的问题</p>
        <ul class="list-disc list-inside text-sm space-y-1">
          <li v-for="(issue, i) in review.issues" :key="i" class="text-red-600">
            {{ issue }}
          </li>
        </ul>
      </div>

      <div v-if="review.suggestions.length">
        <p class="text-sm text-gray-500 mb-2">改进建议</p>
        <ul class="list-disc list-inside text-sm space-y-1">
          <li v-for="(s, i) in review.suggestions" :key="i" class="text-orange-600">
            {{ s }}
          </li>
        </ul>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import type { ReviewResult } from '@/types/api'

defineProps<{
  review: ReviewResult | null
}>()

function dimensionLabel(key: string) {
  const labels: Record<string, string> = {
    clarity: '清晰度',
    completeness: '完整性',
    consistency: '一致性',
    actionability: '可操作性',
  }
  return labels[key] || key
}
</script>
