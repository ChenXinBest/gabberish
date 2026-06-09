# Gabberish Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vue 3 SPA frontend for the Gibberish ticket system backend, covering all REST APIs including auth, ticket CRUD, AI review, ticket links, and admin provider management.

**Architecture:** Standard Vue 3 SPA with Vite + TypeScript + Pinia for state management + Axios for API calls + Element Plus for UI + Vue Router for navigation. All backend API calls go through typed axios modules with automatic JWT handling.

**Tech Stack:** Vue 3, Vite, TypeScript, Pinia, Vue Router, Axios, Element Plus, Tailwind CSS

---

## File Structure Map

| File | Responsibility |
|---|---|
| `package.json` | Dependencies and npm scripts |
| `vite.config.ts` | Vite build config with Element Plus auto-import |
| `tsconfig.json` | TypeScript base config |
| `tsconfig.app.json` | App-specific TS config |
| `tsconfig.node.json` | Vite/Node TS config |
| `index.html` | Entry HTML |
| `tailwind.config.js` | Tailwind CSS config |
| `.env` / `.env.example` | API base URL |
| `src/main.ts` | App bootstrap: create Vue app, pinia, router, Element Plus |
| `src/App.vue` | Root component with `<router-view>` |
| `src/types/api.ts` | All TypeScript interfaces from backend OpenAPI schemas |
| `src/utils/request.ts` | Axios instance with JWT interceptor and error handling |
| `src/api/auth.ts` | Auth API functions |
| `src/api/ticket.ts` | Ticket API functions |
| `src/api/ticketLink.ts` | Ticket link API functions |
| `src/api/ai.ts` | AI review API functions |
| `src/api/admin.ts` | Admin provider API functions |
| `src/stores/auth.ts` | Pinia store for authentication state |
| `src/stores/ticket.ts` | Pinia store for ticket list and current ticket |
| `src/router/index.ts` | Route definitions + navigation guards |
| `src/layouts/AuthLayout.vue` | Full-screen centered layout for login/register |
| `src/layouts/DefaultLayout.vue` | Sidebar + header + main content layout |
| `src/components/AppHeader.vue` | Top bar with logo, username, role, logout |
| `src/components/AppSidebar.vue` | Navigation sidebar menu |
| `src/components/TicketTable.vue` | Reusable ticket list table |
| `src/components/TicketFilters.vue` | Type/status filter controls |
| `src/components/ReviewResult.vue` | AI review score and suggestions display |
| `src/components/TicketLinks.vue` | Ticket links list + add form |
| `src/components/SimilarTickets.vue` | Similar tickets search results |
| `src/views/LoginView.vue` | Login page |
| `src/views/RegisterView.vue` | Register page |
| `src/views/TicketListView.vue` | Ticket list with filters and pagination |
| `src/views/TicketCreateView.vue` | Create ticket form |
| `src/views/TicketDetailView.vue` | Ticket detail with AI review, links, similar |
| `src/views/Admin/ProviderView.vue` | Admin provider management |
| `src/assets/main.css` | Global styles and Tailwind directives |
| `AGENTS.md` | Updated with frontend dev commands |

---

## Task 1: Project Initialization & Dependencies

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `tsconfig.node.json`
- Create: `index.html`
- Create: `tailwind.config.js`
- Create: `.env`
- Create: `.env.example`
- Modify: `.gitignore`

- [ ] **Step 1: Write package.json**

```json
{
  "name": "gabberish",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.5.0",
    "vue-router": "^4.4.0",
    "pinia": "^2.2.0",
    "axios": "^1.7.0",
    "element-plus": "^2.8.0",
    "@element-plus/icons-vue": "^2.3.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.4.0",
    "vue-tsc": "^2.0.0",
    "typescript": "^5.5.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "unplugin-auto-import": "^0.18.0",
    "unplugin-vue-components": "^0.27.0"
  }
}
```

- [ ] **Step 2: Write vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
    }),
    Components({
      resolvers: [ElementPlusResolver()],
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})
```

- [ ] **Step 3: Write tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 4: Write tsconfig.app.json**

```json
{
  "extends": "@vue/tsconfig/tsconfig.dom.json",
  "include": ["env.d.ts", "src/**/*", "src/**/*.vue"],
  "exclude": ["src/**/__tests__/*"],
  "compilerOptions": {
    "composite": true,
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

- [ ] **Step 5: Write tsconfig.node.json**

```json
{
  "extends": "@tsconfig/node20/tsconfig.json",
  "include": ["vite.config.*", "vitest.config.*", "cypress.config.*"],
  "compilerOptions": {
    "composite": true,
    "noEmit": true,
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "module": "ESNext",
    "types": ["node"]
  }
}
```

- [ ] **Step 6: Write index.html**

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Gabberish - 工单系统</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 7: Write tailwind.config.js**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

- [ ] **Step 8: Write .env and .env.example**

`.env`:
```
VITE_API_BASE_URL=http://localhost:8080
```

`.env.example`:
```
VITE_API_BASE_URL=http://localhost:8080
```

- [ ] **Step 9: Update .gitignore**

Add to `.gitignore` (create if not exists):
```
node_modules/
dist/
.env
.DS_Store
*.local
```

- [ ] **Step 10: Install dependencies**

Run:
```bash
npm install
```
Expected: `node_modules/` created, no errors.

- [ ] **Step 11: Commit**

```bash
git add package.json vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json index.html tailwind.config.js .env .env.example .gitignore
# Do NOT add node_modules
# Add package-lock.json if it exists
git add package-lock.json 2>/dev/null || true
git commit -m "chore: init Vue 3 + Vite + TypeScript project"
```

---

## Task 2: TypeScript Type Definitions

**Files:**
- Create: `src/types/api.ts`

- [ ] **Step 1: Write all API types**

```typescript
export type UserRole = 'user' | 'developer' | 'admin'

export interface UserPublic {
  id: number
  username: string
  role: UserRole
}

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
}

export interface AuthResponse {
  token: string
  user: UserPublic
}

export type TicketType = 'bug' | 'feature' | 'improvement' | 'data-operation'

export type TicketStatus =
  | 'draft'
  | 'ai-reviewing'
  | 'knowledge-searching'
  | 'pending-development'
  | 'resolved'
  | 'closed'
  | 'blocked'

export interface Ticket {
  id: number
  title: string
  type: TicketType
  status: TicketStatus
  description: string
  ai_review: string | null
  created_by: number
  assigned_to: number | null
  created_at: string
  updated_at: string
}

export interface CreateTicketRequest {
  title: string
  type: TicketType
  description: string
}

export interface UpdateTicketRequest {
  title?: string
  description?: string
  type?: TicketType
}

export interface TicketListResponse {
  tickets: Ticket[]
  total: number
  offset: number
  limit: number
}

export type LinkType =
  | 'derives_from'
  | 'blocks'
  | 'blocked_by'
  | 'duplicate_of'
  | 'related_to'
  | 'similar_to'

export interface TicketLink {
  id: number
  source_id: number
  target_id: number
  link_type: LinkType
  description: string
  created_by: number
  created_at: string
}

export interface CreateTicketLinkRequest {
  target_id: number
  link_type: LinkType
  description?: string
}

export interface ReviewDimensions {
  clarity: number
  completeness: number
  consistency: number
  actionability: number
}

export interface ReviewResult {
  overall_score: number
  dimensions: ReviewDimensions
  issues: string[]
  suggestions: string[]
}

export interface SearchResult {
  ticket: Ticket
  score: number
  solution?: string
  is_duplicate: boolean
}

export interface MessageResponse {
  message: string
}

export interface HealthResponse {
  status: 'ok'
}
```

- [ ] **Step 2: Commit**

```bash
git add src/types/api.ts
git commit -m "feat: add TypeScript types from backend OpenAPI schemas"
```

---

## Task 3: Axios Instance & API Modules

**Files:**
- Create: `src/utils/request.ts`
- Create: `src/api/auth.ts`
- Create: `src/api/ticket.ts`
- Create: `src/api/ticketLink.ts`
- Create: `src/api/ai.ts`
- Create: `src/api/admin.ts`

- [ ] **Step 1: Write Axios request utility**

`src/utils/request.ts`:
```typescript
import axios, { AxiosError } from 'axios'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 10000,
})

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<{ error?: string }>) => {
    const status = error.response?.status
    const msg = error.response?.data?.error || error.message || '未知错误'

    if (status === 401) {
      const authStore = useAuthStore()
      authStore.logout()
      ElMessage.error('登录已过期，请重新登录')
    } else {
      ElMessage.error(msg)
    }

    return Promise.reject(error)
  }
)

export default request
```

- [ ] **Step 2: Write auth API module**

`src/api/auth.ts`:
```typescript
import request from '@/utils/request'
import type { LoginRequest, RegisterRequest, AuthResponse, UserPublic } from '@/types/api'

export const login = (data: LoginRequest): Promise<AuthResponse> =>
  request.post('/api/auth/login', data)

export const register = (data: RegisterRequest): Promise<AuthResponse> =>
  request.post('/api/auth/register', data)

export const getMe = (): Promise<UserPublic> =>
  request.get('/api/auth/me')
```

- [ ] **Step 3: Write ticket API module**

`src/api/ticket.ts`:
```typescript
import request from '@/utils/request'
import type {
  Ticket,
  TicketListResponse,
  CreateTicketRequest,
  UpdateTicketRequest,
  MessageResponse,
  TicketType,
  TicketStatus,
} from '@/types/api'

export interface TicketListParams {
  offset?: number
  limit?: number
  type?: TicketType
  status?: TicketStatus
}

export const getTickets = (params?: TicketListParams): Promise<TicketListResponse> =>
  request.get('/api/tickets', { params })

export const getTicket = (id: number): Promise<Ticket> =>
  request.get(`/api/tickets/${id}`)

export const createTicket = (data: CreateTicketRequest): Promise<Ticket> =>
  request.post('/api/tickets', data)

export const updateTicket = (id: number, data: UpdateTicketRequest): Promise<Ticket> =>
  request.patch(`/api/tickets/${id}`, data)

export const deleteTicket = (id: number): Promise<MessageResponse> =>
  request.delete(`/api/tickets/${id}`)

export const submitTicket = (id: number): Promise<{ message: string; ticket: Ticket }> =>
  request.post(`/api/tickets/${id}/submit`)
```

- [ ] **Step 4: Write ticket link API module**

`src/api/ticketLink.ts`:
```typescript
import request from '@/utils/request'
import type { TicketLink, CreateTicketLinkRequest, LinkType, MessageResponse } from '@/types/api'

export const getLinks = (id: number, type?: LinkType): Promise<{ links: TicketLink[] }> =>
  request.get(`/api/tickets/${id}/links`, { params: { type } })

export const createLink = (id: number, data: CreateTicketLinkRequest): Promise<TicketLink> =>
  request.post(`/api/tickets/${id}/links`, data)

export const deleteLink = (id: number, linkId: number): Promise<MessageResponse> =>
  request.delete(`/api/tickets/${id}/links/${linkId}`)
```

- [ ] **Step 5: Write AI API module**

`src/api/ai.ts`:
```typescript
import request from '@/utils/request'
import type { MessageResponse, ReviewResult, SearchResult, Ticket } from '@/types/api'

export const triggerReview = (id: number): Promise<MessageResponse> =>
  request.post(`/api/tickets/${id}/review`)

export const getReview = (id: number): Promise<{ review: ReviewResult | null }> =>
  request.get(`/api/tickets/${id}/review`)

export const getSimilar = (id: number): Promise<{ similar: SearchResult[] }> =>
  request.get(`/api/tickets/${id}/similar`)

export const confirmSolution = (id: number, resolved: boolean): Promise<{ message: string; ticket: Ticket }> =>
  request.post(`/api/tickets/${id}/confirm-solution`, { resolved })
```

- [ ] **Step 6: Write admin API module**

`src/api/admin.ts`:
```typescript
import request from '@/utils/request'

export const getProviders = (): Promise<{
  providers: string[]
  routes: Record<string, string>
}> => request.get('/api/admin/providers')

export const getProviderHealth = (name: string): Promise<{
  provider: string
  status: 'healthy' | 'unhealthy'
  error?: string
}> => request.get(`/api/admin/providers/${name}/health`)

export const getRoutes = (): Promise<{
  routes: Record<string, string>
  defaultProvider: string[]
}> => request.get('/api/admin/providers/routes')
```

- [ ] **Step 7: Commit**

```bash
git add src/utils/request.ts src/api/
git commit -m "feat: add axios instance and typed API modules"
```

---

## Task 4: Pinia Stores

**Files:**
- Create: `src/stores/auth.ts`
- Create: `src/stores/ticket.ts`

- [ ] **Step 1: Write auth store**

`src/stores/auth.ts`:
```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, register as apiRegister, getMe } from '@/api/auth'
import type { LoginRequest, RegisterRequest, UserPublic } from '@/types/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<UserPublic | null>(null)

  const isLoggedIn = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  async function login(credentials: LoginRequest) {
    const res = await apiLogin(credentials)
    token.value = res.token
    user.value = res.user
    localStorage.setItem('token', res.token)
  }

  async function register(credentials: RegisterRequest) {
    const res = await apiRegister(credentials)
    token.value = res.token
    user.value = res.user
    localStorage.setItem('token', res.token)
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
  }

  async function fetchMe() {
    const me = await getMe()
    user.value = me
  }

  return { token, user, isLoggedIn, isAdmin, login, register, logout, fetchMe }
})
```

- [ ] **Step 2: Write ticket store**

`src/stores/ticket.ts`:
```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  getTickets,
  getTicket,
  createTicket,
  updateTicket,
  deleteTicket,
  submitTicket,
} from '@/api/ticket'
import type {
  Ticket,
  TicketType,
  TicketStatus,
  CreateTicketRequest,
  UpdateTicketRequest,
} from '@/types/api'

export const useTicketStore = defineStore('ticket', () => {
  const tickets = ref<Ticket[]>([])
  const total = ref(0)
  const offset = ref(0)
  const limit = ref(20)
  const filters = ref<{ type?: TicketType; status?: TicketStatus }>({})
  const currentTicket = ref<Ticket | null>(null)
  const loading = ref(false)

  async function fetchTickets() {
    loading.value = true
    try {
      const res = await getTickets({
        offset: offset.value,
        limit: limit.value,
        ...filters.value,
      })
      tickets.value = res.tickets
      total.value = res.total
    } finally {
      loading.value = false
    }
  }

  async function fetchTicket(id: number) {
    loading.value = true
    try {
      const res = await getTicket(id)
      currentTicket.value = res
    } finally {
      loading.value = false
    }
  }

  async function create(data: CreateTicketRequest) {
    const res = await createTicket(data)
    return res
  }

  async function update(id: number, data: UpdateTicketRequest) {
    const res = await updateTicket(id, data)
    if (currentTicket.value?.id === id) {
      currentTicket.value = res
    }
    return res
  }

  async function remove(id: number) {
    await deleteTicket(id)
    tickets.value = tickets.value.filter((t) => t.id !== id)
  }

  async function submit(id: number) {
    const res = await submitTicket(id)
    if (currentTicket.value?.id === id) {
      currentTicket.value = res.ticket
    }
    return res
  }

  function setFilters(newFilters: { type?: TicketType; status?: TicketStatus }) {
    filters.value = newFilters
    offset.value = 0
  }

  function setPagination(newOffset: number, newLimit: number) {
    offset.value = newOffset
    limit.value = newLimit
  }

  return {
    tickets,
    total,
    offset,
    limit,
    filters,
    currentTicket,
    loading,
    fetchTickets,
    fetchTicket,
    create,
    update,
    remove,
    submit,
    setFilters,
    setPagination,
  }
})
```

- [ ] **Step 3: Commit**

```bash
git add src/stores/
git commit -m "feat: add Pinia auth and ticket stores"
```

---

## Task 5: Router & Layouts

**Files:**
- Create: `src/router/index.ts`
- Create: `src/layouts/AuthLayout.vue`
- Create: `src/layouts/DefaultLayout.vue`

- [ ] **Step 1: Write router with navigation guards**

`src/router/index.ts`:
```typescript
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: () => import('@/layouts/DefaultLayout.vue'),
      redirect: '/tickets',
      children: [
        {
          path: 'tickets',
          name: 'TicketList',
          component: () => import('@/views/TicketListView.vue'),
        },
        {
          path: 'tickets/create',
          name: 'TicketCreate',
          component: () => import('@/views/TicketCreateView.vue'),
        },
        {
          path: 'tickets/:id',
          name: 'TicketDetail',
          component: () => import('@/views/TicketDetailView.vue'),
        },
        {
          path: 'admin/providers',
          name: 'AdminProviders',
          component: () => import('@/views/Admin/ProviderView.vue'),
          meta: { requiresAdmin: true },
        },
      ],
    },
  ],
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const isLoggedIn = authStore.isLoggedIn

  if (to.meta.public && isLoggedIn) {
    next('/')
    return
  }

  if (!to.meta.public && !isLoggedIn) {
    next('/login')
    return
  }

  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    next('/')
    return
  }

  next()
})

export default router
```

- [ ] **Step 2: Write AuthLayout**

`src/layouts/AuthLayout.vue`:
```vue
<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center">
    <el-card class="w-full max-w-md">
      <slot />
    </el-card>
  </div>
</template>
```

- [ ] **Step 3: Write DefaultLayout**

`src/layouts/DefaultLayout.vue`:
```vue
<template>
  <el-container class="h-screen">
    <AppHeader />
    <el-container>
      <AppSidebar />
      <el-main class="bg-gray-50 p-6">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import AppHeader from '@/components/AppHeader.vue'
import AppSidebar from '@/components/AppSidebar.vue'
</script>
```

- [ ] **Step 4: Commit**

```bash
git add src/router/ src/layouts/
git commit -m "feat: add router with guards and layouts"
```

---

## Task 6: Shared Components (Header & Sidebar)

**Files:**
- Create: `src/components/AppHeader.vue`
- Create: `src/components/AppSidebar.vue`

- [ ] **Step 1: Write AppHeader**

`src/components/AppHeader.vue`:
```vue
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
```

- [ ] **Step 2: Write AppSidebar**

`src/components/AppSidebar.vue`:
```vue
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
```

- [ ] **Step 3: Commit**

```bash
git add src/components/AppHeader.vue src/components/AppSidebar.vue
git commit -m "feat: add AppHeader and AppSidebar components"
```

---

## Task 7: Login & Register Views

**Files:**
- Create: `src/views/LoginView.vue`
- Create: `src/views/RegisterView.vue`

- [ ] **Step 1: Write LoginView**

`src/views/LoginView.vue`:
```vue
<template>
  <AuthLayout>
    <div class="text-center mb-6">
      <h2 class="text-2xl font-bold">登录</h2>
      <p class="text-gray-500 text-sm mt-1">Gabberish 工单系统</p>
    </div>
    <el-form :model="form" :rules="rules" ref="formRef" @submit.prevent="handleSubmit">
      <el-form-item prop="username">
        <el-input v-model="form.username" placeholder="用户名" prefix-icon="User" />
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="密码"
          prefix-icon="Lock"
          show-password
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" class="w-full" :loading="loading" @click="handleSubmit">
          登录
        </el-button>
      </el-form-item>
    </el-form>
    <div class="text-center text-sm text-gray-500">
      还没有账号？<router-link to="/register" class="text-blue-500">立即注册</router-link>
    </div>
  </AuthLayout>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AuthLayout from '@/layouts/AuthLayout.vue'

const router = useRouter()
const authStore = useAuthStore()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await authStore.login(form)
    router.push('/tickets')
  } finally {
    loading.value = false
  }
}
</script>
```

- [ ] **Step 2: Write RegisterView**

`src/views/RegisterView.vue`:
```vue
<template>
  <AuthLayout>
    <div class="text-center mb-6">
      <h2 class="text-2xl font-bold">注册</h2>
      <p class="text-gray-500 text-sm mt-1">创建 Gabberish 账号</p>
    </div>
    <el-form :model="form" :rules="rules" ref="formRef" @submit.prevent="handleSubmit">
      <el-form-item prop="username">
        <el-input v-model="form.username" placeholder="用户名" prefix-icon="User" />
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="密码（至少8位）"
          prefix-icon="Lock"
          show-password
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" class="w-full" :loading="loading" @click="handleSubmit">
          注册
        </el-button>
      </el-form-item>
    </el-form>
    <div class="text-center text-sm text-gray-500">
      已有账号？<router-link to="/login" class="text-blue-500">立即登录</router-link>
    </div>
  </AuthLayout>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AuthLayout from '@/layouts/AuthLayout.vue'

const router = useRouter()
const authStore = useAuthStore()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, message: '密码至少8位', trigger: 'blur' },
  ],
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await authStore.register(form)
    router.push('/tickets')
  } finally {
    loading.value = false
  }
}
</script>
```

- [ ] **Step 3: Commit**

```bash
git add src/views/LoginView.vue src/views/RegisterView.vue
git commit -m "feat: add Login and Register views"
```

---

## Task 8: Ticket List View with Filters & Table

**Files:**
- Create: `src/components/TicketFilters.vue`
- Create: `src/components/TicketTable.vue`
- Create: `src/views/TicketListView.vue`

- [ ] **Step 1: Write TicketFilters**

`src/components/TicketFilters.vue`:
```vue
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
```

- [ ] **Step 2: Write TicketTable**

`src/components/TicketTable.vue`:
```vue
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
```

- [ ] **Step 3: Write TicketListView**

`src/views/TicketListView.vue`:
```vue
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
```

- [ ] **Step 4: Commit**

```bash
git add src/components/TicketFilters.vue src/components/TicketTable.vue src/views/TicketListView.vue
git commit -m "feat: add ticket list view with filters, table, and pagination"
```

---

## Task 9: Ticket Create View

**Files:**
- Create: `src/views/TicketCreateView.vue`

- [ ] **Step 1: Write TicketCreateView**

`src/views/TicketCreateView.vue`:
```vue
<template>
  <div class="bg-white p-6 rounded shadow max-w-2xl mx-auto">
    <h2 class="text-xl font-bold mb-6">创建工单</h2>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
      <el-form-item label="标题" prop="title">
        <el-input v-model="form.title" maxlength="255" show-word-limit />
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select v-model="form.type" placeholder="请选择">
          <el-option label="Bug" value="bug" />
          <el-option label="Feature" value="feature" />
          <el-option label="Improvement" value="improvement" />
          <el-option label="Data Operation" value="data-operation" />
        </el-select>
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input v-model="form.description" type="textarea" rows="6" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" @click="handleSubmit">提交</el-button>
        <el-button @click="router.back()">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useTicketStore } from '@/stores/ticket'

const router = useRouter()
const ticketStore = useTicketStore()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  title: '',
  type: '' as 'bug' | 'feature' | 'improvement' | 'data-operation',
  description: '',
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }],
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const ticket = await ticketStore.create(form)
    router.push(`/tickets/${ticket.id}`)
  } finally {
    loading.value = false
  }
}
</script>
```

- [ ] **Step 2: Commit**

```bash
git add src/views/TicketCreateView.vue
git commit -m "feat: add ticket create view"
```

---

## Task 10: Ticket Detail Sub-components

**Files:**
- Create: `src/components/ReviewResult.vue`
- Create: `src/components/TicketLinks.vue`
- Create: `src/components/SimilarTickets.vue`

- [ ] **Step 1: Write ReviewResult**

`src/components/ReviewResult.vue`:
```vue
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
```

- [ ] **Step 2: Write TicketLinks**

`src/components/TicketLinks.vue`:
```vue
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
```

- [ ] **Step 3: Write SimilarTickets**

`src/components/SimilarTickets.vue`:
```vue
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
```

- [ ] **Step 4: Commit**

```bash
git add src/components/ReviewResult.vue src/components/TicketLinks.vue src/components/SimilarTickets.vue
git commit -m "feat: add ReviewResult, TicketLinks, SimilarTickets components"
```

---

## Task 11: Ticket Detail View

**Files:**
- Create: `src/views/TicketDetailView.vue`

- [ ] **Step 1: Write TicketDetailView**

`src/views/TicketDetailView.vue`:
```vue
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
import { getReview, triggerReview, confirmSolution } from '@/api/ai'
import { getLinks, createLink, deleteLink } from '@/api/ticketLink'
import { getSimilar } from '@/api/ai'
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
```

- [ ] **Step 2: Commit**

```bash
git add src/views/TicketDetailView.vue
git commit -m "feat: add ticket detail view with AI review, links, and similar tickets"
```

---

## Task 12: Admin Provider Management View

**Files:**
- Create: `src/views/Admin/ProviderView.vue`

- [ ] **Step 1: Write ProviderView**

`src/views/Admin/ProviderView.vue`:
```vue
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
```

- [ ] **Step 2: Commit**

```bash
git add src/views/Admin/ProviderView.vue
git commit -m "feat: add admin provider management view"
```

---

## Task 13: App Entry & Global Styles

**Files:**
- Create: `src/assets/main.css`
- Create: `src/main.ts`
- Modify: `src/App.vue`
- Modify: `AGENTS.md`

- [ ] **Step 1: Write main.css**

`src/assets/main.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

- [ ] **Step 2: Write main.ts**

`src/main.ts`:
```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import './assets/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

// Restore auth state on refresh
const authStore = useAuthStore()
if (authStore.token) {
  authStore.fetchMe().catch(() => {
    authStore.logout()
  })
}

app.mount('#app')
```

- [ ] **Step 3: Write App.vue**

`src/App.vue`:
```vue
<template>
  <router-view />
</template>
```

- [ ] **Step 4: Update AGENTS.md**

Append to `AGENTS.md` (after existing content):
```markdown
## 开发命令

```bash
npm install          # 安装依赖
npm run dev          # 启动开发服务器（Vite，默认 http://localhost:5173）
npm run build        # 构建生产环境静态文件到 dist/
npm run preview      # 预览生产构建
```

## 技术栈
- Vue 3 + TypeScript + Vite
- Pinia（状态管理）
- Vue Router（路由）
- Axios（HTTP 客户端）
- Element Plus（UI 组件库）
- Tailwind CSS（原子化样式）

## 架构
- `src/api/` — 按后端模块封装的 API 函数
- `src/stores/` — Pinia stores
- `src/router/` — 路由表 + 导航守卫
- `src/layouts/` — 页面布局
- `src/components/` — 可复用业务组件
- `src/views/` — 页面级组件
- `src/types/api.ts` — 与后端 OpenAPI 对应的 TypeScript 类型
- `src/utils/request.ts` — Axios 实例（自动 JWT + 错误处理）

## 注意事项
- 开发时 Vite 代理已将 `/api` 转发到 `http://localhost:8080`
- 生产部署需要配置后端 CORS 或将前端后端部署在同域名下
```

- [ ] **Step 5: Commit**

```bash
git add src/assets/main.css src/main.ts src/App.vue AGENTS.md
git commit -m "feat: wire up app entry, global styles, and update AGENTS.md"
```

---

## Task 14: Build Verification

**Files:**
- Modify: `package.json` (add proxy config note — no change needed, already in vite.config.ts)

- [ ] **Step 1: Verify build**

Run:
```bash
npm run build
```
Expected: No TypeScript errors, `dist/` directory created with `index.html` and static assets.

- [ ] **Step 2: Check for missing imports**

Run:
```bash
npx vue-tsc --noEmit
```
Expected: No errors.

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "chore: verify build and finalize frontend"
```

---

## Self-Review Checklist

### 1. Spec Coverage

| Spec Section | Implementing Task | Status |
|---|---|---|
| Vue 3 + Vite + TypeScript + Pinia + Element Plus + Tailwind | Task 1 | ✅ |
| TypeScript types from OpenAPI | Task 2 | ✅ |
| Axios instance with JWT & error handling | Task 3 | ✅ |
| API modules (auth, ticket, ticketLink, ai, admin) | Task 3 | ✅ |
| Auth store (login, register, logout, fetchMe) | Task 4 | ✅ |
| Ticket store (fetch, create, update, delete, submit) | Task 4 | ✅ |
| Router with guards (public, auth, admin) | Task 5 | ✅ |
| DefaultLayout + AuthLayout | Task 5 | ✅ |
| AppHeader (logo, user, role, logout) | Task 6 | ✅ |
| AppSidebar (menu, admin conditional) | Task 6 | ✅ |
| Login view | Task 7 | ✅ |
| Register view | Task 7 | ✅ |
| Ticket list (filters, table, pagination) | Task 8 | ✅ |
| Ticket create | Task 9 | ✅ |
| Ticket detail (info, edit, actions, AI review, links, similar) | Task 10, 11 | ✅ |
| Admin provider management | Task 12 | ✅ |
| App entry + auth restore on refresh | Task 13 | ✅ |
| Error handling (ElMessage, 401 redirect) | Task 3 (request.ts) | ✅ |
| Build verification | Task 14 | ✅ |

**No gaps found.**

### 2. Placeholder Scan
- No "TBD", "TODO", "implement later" found.
- No vague requirements like "add appropriate error handling" — all error handling is concrete (401 clears token, ElMessage.error with specific text).
- No "similar to Task N" references.
- All steps have complete code.

### 3. Type Consistency
- `TicketStatus` type used consistently across `TicketTable.vue`, `TicketFilters.vue`, `TicketDetailView.vue`.
- `ReviewResult` type used in `ReviewResult.vue` and `TicketDetailView.vue`.
- `LinkType` used in `TicketLinks.vue` and `api/ticketLink.ts`.
- All API function names match spec (`triggerReview`, `getReview`, `confirmSolution`, etc.).
- Store action names consistent: `ticketStore.fetchTickets`, `ticketStore.create`, `ticketStore.update`, `ticketStore.remove`, `ticketStore.submit`.

**No inconsistencies found.**

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-06-09-gabberish-frontend.md`.

**Two execution options:**

**1. Subagent-Driven (recommended)** — I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** — Execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?
