# Gabberish Frontend — Design Spec

**Date:** 2026-06-09  
**Backend API:** Gibberish (`github.com/ChenXinBest/gibberish`) — OpenAPI 3.1 spec in `openapi.yaml`

---

## 1. 项目概述

Gabberish 是智能工单系统 **Gibberish** 的前端项目，采用 Vue 3 单页应用架构，通过 RESTful API 与后端交互。第一版覆盖后端全部接口，包括普通用户功能（工单管理、AI 审核、知识搜索）和 admin 功能（Provider 管理）。

---

## 2. 技术栈

| 技术 | 版本/说明 | 用途 |
|---|---|---|
| Vue | 3.4+ | 框架，Composition API + `<script setup>` |
| Vite | 5+ | 构建工具 |
| TypeScript | 5+ | 类型安全 |
| Pinia | 最新稳定版 | 状态管理 |
| Vue Router | 4 | SPA 路由 |
| Axios | 最新稳定版 | HTTP 客户端 |
| Element Plus | 最新稳定版 | UI 组件库 |
| Tailwind CSS | 3+ | 原子化样式补充 |

---

## 3. 目录结构

```
gabberish/
├── public/
├── src/
│   ├── api/              # 按后端模块封装的 API 函数
│   │   ├── auth.ts
│   │   ├── ticket.ts
│   │   ├── ticketLink.ts
│   │   ├── ai.ts
│   │   └── admin.ts
│   ├── assets/           # 静态资源（logo、图片等）
│   ├── components/       # 通用业务组件
│   │   ├── AppHeader.vue
│   │   ├── AppSidebar.vue
│   │   ├── TicketTable.vue
│   │   ├── TicketFilters.vue
│   │   ├── TicketLinks.vue
│   │   ├── ReviewResult.vue
│   │   └── SimilarTickets.vue
│   ├── composables/      # 可复用组合式函数
│   │   ├── useAuth.ts
│   │   └── useTickets.ts
│   ├── layouts/          # 页面布局
│   │   ├── DefaultLayout.vue    # 侧边栏 + 顶部栏 + 主内容区
│   │   └── AuthLayout.vue       # 登录/注册：全屏居中卡片
│   ├── router/           # 路由表 + 导航守卫
│   │   └── index.ts
│   ├── stores/           # Pinia stores
│   │   ├── auth.ts
│   │   └── ticket.ts
│   ├── types/            # TypeScript 类型定义
│   │   └── api.ts        # 从后端 OpenAPI 映射的接口类型
│   ├── utils/
│   │   └── request.ts    # Axios 实例 + 拦截器
│   ├── views/            # 页面级组件
│   │   ├── LoginView.vue
│   │   ├── RegisterView.vue
│   │   ├── TicketListView.vue
│   │   ├── TicketDetailView.vue
│   │   ├── TicketCreateView.vue
│   │   └── Admin/
│   │       └── ProviderView.vue
│   ├── App.vue
│   └── main.ts
├── .env                  # 环境变量（VITE_API_BASE_URL）
├── .env.example
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── tailwind.config.js
```

---

## 4. 路由设计

| 路径 | 页面 | 布局 | 认证 | 角色 |
|---|---|---|---|---|
| `/login` | 登录页 | AuthLayout | 公开 | 任意 |
| `/register` | 注册页 | AuthLayout | 公开 | 任意 |
| `/` | 仪表盘 | DefaultLayout | 需登录 | 任意 |
| `/tickets` | 工单列表 | DefaultLayout | 需登录 | 任意 |
| `/tickets/:id` | 工单详情 | DefaultLayout | 需登录 | 任意 |
| `/tickets/create` | 创建工单 | DefaultLayout | 需登录 | 任意 |
| `/admin/providers` | Provider 管理 | DefaultLayout | 需登录 | admin |

**路由守卫规则：**
1. 未登录用户访问需要认证的页面 → 重定向到 `/login`
2. 已登录用户访问 `/login` 或 `/register` → 重定向到 `/`
3. 非 admin 用户访问 `/admin/*` → 重定向到 403 页面或隐藏菜单项

---

## 5. 布局设计

### DefaultLayout（业务页面）

```
┌─────────────────────────────────────────────┐
│  Logo + 系统名          [用户名] [角色] [退出] │  ← AppHeader
├──────────┬──────────────────────────────────┤
│          │                                  │
│  工单    │                                  │
│  ├── 列表│                                  │
│  └── 新建│        <router-view />           │  ← AppMain
│          │                                  │
│  管理    │                                  │
│  └── AI  │                                  │  ← AppSidebar
│     配置 │                                  │
│          │                                  │
└──────────┴──────────────────────────────────┘
```

- **顶部栏（AppHeader）**：左侧 Logo + 系统名；右侧当前用户名 + 角色标签（`el-tag`）+ 退出登录按钮
- **侧边栏（AppSidebar）**：`el-menu`，分组显示导航项。工单组（列表、创建）对所有用户可见；管理组（Provider 管理）仅对 admin 可见
- **主内容区**：`el-main`，白色背景，页面内容通过 `<router-view />` 渲染

### AuthLayout（登录/注册）
- 全屏浅灰色背景（`#f5f7fa`）
- 居中白色卡片（`el-card`，宽度约 400px）
- 卡片内：表单字段 + 提交按钮 + 登录/注册切换链接

---

## 6. 状态管理（Pinia Stores）

### `authStore`

管理用户认证状态，token 持久化到 `localStorage`。

**State:**
- `token: string | null` — JWT，从 `localStorage` 初始化
- `user: UserPublic | null` — 当前用户信息

**Getters:**
- `isLoggedIn: boolean` — `!!token && !!user`
- `isAdmin: boolean` — `user?.role === 'admin'`

**Actions:**
- `login(credentials: LoginRequest): Promise<void>` — 调用 API，保存 token 和 user
- `register(credentials: RegisterRequest): Promise<void>` — 同 login，注册后自动登录
- `logout(): void` — 清除 token、user、localStorage，跳转 `/login`
- `fetchMe(): Promise<void>` — 调 GET `/api/auth/me`，恢复用户状态（用于页面刷新后）

**初始化行为：**
- store 初始化时，若 `localStorage` 中存在 token，自动调用 `fetchMe()` 恢复登录态；若 `fetchMe()` 返回 401，清除 token 视为未登录。

### `ticketStore`

管理工单列表和当前工单数据。

**State:**
- `tickets: Ticket[]` — 当前页工单列表
- `total: number` — 命中总数（与分页无关）
- `offset: number` — 当前偏移量，默认 0
- `limit: number` — 每页条数，默认 20
- `filters: { type?: TicketType; status?: TicketStatus }`
- `currentTicket: Ticket | null`
- `loading: boolean`

**Actions:**
- `fetchTickets(): Promise<void>` — 根据当前 offset/limit/filters 调 GET `/api/tickets`
- `createTicket(data: CreateTicketRequest): Promise<Ticket>` — 调 POST `/api/tickets`
- `updateTicket(id: number, data: UpdateTicketRequest): Promise<Ticket>` — 调 PATCH `/api/tickets/:id`
- `deleteTicket(id: number): Promise<void>` — 调 DELETE，成功后从列表移除
- `fetchTicket(id: number): Promise<void>` — 调 GET `/api/tickets/:id`，存入 `currentTicket`
- `submitTicket(id: number): Promise<void>` — 调 POST `/api/tickets/:id/submit`
- `setFilters(filters): void` — 更新筛选条件并重置 offset 为 0
- `setPagination(offset: number, limit: number): void`

---

## 7. API 封装

### Axios 实例（`utils/request.ts`）

```typescript
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 10000,
})
```

**请求拦截器：**
- 从 `localStorage` 读取 `token`，存在则附加到 `Authorization: Bearer <token>` 请求头

**响应拦截器：**
- **401 Unauthorized** — 清除 token 和 user，显示 `ElMessage.error('登录已过期，请重新登录')`，然后跳转到 `/login`
- **其他错误（400/403/404/409/500/503）** — 从响应体取 `error` 字段，显示 `ElMessage.error(msg)`
- **网络错误** — 显示 `ElMessage.error('网络错误，请检查网络连接')`
- **成功** — 直接返回 `response.data`

### API 模块（`src/api/*.ts`）

按后端 OpenAPI tag 拆分，每个函数返回 `Promise<TypedResponse>`：

- **`api/auth.ts`**
  - `login(data: LoginRequest): Promise<AuthResponse>`
  - `register(data: RegisterRequest): Promise<AuthResponse>`
  - `getMe(): Promise<UserPublic>`

- **`api/ticket.ts`**
  - `getTickets(params: { offset?, limit?, type?, status? }): Promise<TicketListResponse>`
  - `getTicket(id: number): Promise<Ticket>`
  - `createTicket(data: CreateTicketRequest): Promise<Ticket>`
  - `updateTicket(id: number, data: UpdateTicketRequest): Promise<Ticket>`
  - `deleteTicket(id: number): Promise<MessageResponse>`
  - `submitTicket(id: number): Promise<{ message: string; ticket: Ticket }>`

- **`api/ticketLink.ts`**
  - `getLinks(id: number, type?: LinkType): Promise<{ links: TicketLink[] }>`
  - `createLink(id: number, data: CreateTicketLinkRequest): Promise<TicketLink>`
  - `deleteLink(id: number, linkId: number): Promise<MessageResponse>`

- **`api/ai.ts`**
  - `triggerReview(id: number): Promise<MessageResponse>`
  - `getReview(id: number): Promise<{ review: ReviewResult | null }>`
  - `getSimilar(id: number): Promise<{ similar: SearchResult[] }>`
  - `confirmSolution(id: number, resolved: boolean): Promise<{ message: string; ticket: Ticket }>`

- **`api/admin.ts`**
  - `getProviders(): Promise<{ providers: string[]; routes: Record<string, string> }>`
  - `getProviderHealth(name: string): Promise<{ provider: string; status: 'healthy' | 'unhealthy'; error?: string }>`
  - `getRoutes(): Promise<{ routes: Record<string, string>; defaultProvider: string[] }>`

### TypeScript 类型（`src/types/api.ts`）

从后端 `openapi.yaml` 的 schemas 直接映射，类型名称与后端一致：

```typescript
export type UserRole = 'user' | 'developer' | 'admin'
export interface UserPublic { id: number; username: string; role: UserRole }
export interface AuthResponse { token: string; user: UserPublic }

export type TicketType = 'bug' | 'feature' | 'improvement' | 'data-operation'
export type TicketStatus = 'draft' | 'ai-reviewing' | 'knowledge-searching' | 'pending-development' | 'resolved' | 'closed' | 'blocked'
export interface Ticket { /* ... */ }

export type LinkType = 'derives_from' | 'blocks' | 'blocked_by' | 'duplicate_of' | 'related_to' | 'similar_to'
export interface TicketLink { /* ... */ }

export interface ReviewResult { overall_score: number; dimensions: ReviewDimensions; issues: string[]; suggestions: string[] }
export interface SearchResult { ticket: Ticket; score: number; solution?: string; is_duplicate: boolean }
// ... 其余类型同理
```

---

## 8. 页面设计

### 登录页 / 注册页（`LoginView.vue` / `RegisterView.vue`）

- 使用 AuthLayout
- 表单字段：用户名（`el-input`）、密码（`el-input` type="password"）
- 密码前端校验：最小 8 位
- 提交按钮调用 `authStore.login()` 或 `authStore.register()`
- 登录/注册切换链接：底部文字链接，切换路由
- 成功处理：保存 token + 用户信息，路由跳转到 `/tickets`
- 错误处理：接口返回的错误信息显示在表单下方（`el-form-item` 的 error slot）

### 工单列表页（`TicketListView.vue`）

**筛选栏：**
- `el-select` — Type（bug / feature / improvement / data-operation），可清空
- `el-select` — Status（全部 7 种 + 可清空）
- 筛选条件变化时自动触发 `ticketStore.fetchTickets()`，offset 重置为 0

**表格（`el-table`）：**
- 列：ID（窄列）、Title（可点击跳转 `/tickets/:id`）、Type（`el-tag`）、Status（color-coded `el-tag`）、Created At、操作
- Status 颜色映射：draft(灰色)、ai-reviewing(蓝色)、pending-development(橙色)、resolved(绿色)、closed(紫色)、blocked(红色)
- 操作列：查看（`el-button` link 类型）、编辑（弹窗或跳转）、删除（`el-popconfirm` 二次确认）

**分页（`el-pagination`）：**
- 配合 `offset/limit` 模式
- 页码变化时更新 `ticketStore.offset` 并重新拉取

**新建按钮：**
- 表格右上角，点击跳转 `/tickets/create`

### 工单创建页（`TicketCreateView.vue`）

- `el-form` + `el-form-item`，表单校验规则：
  - Title：必填，最大 255 字符
  - Type：必填，从 `TicketType` enum 选择
  - Description：必填，多行文本框
- 提交按钮调用 `ticketStore.createTicket()`，成功后跳转新工单详情页 `/tickets/${newTicket.id}`
- 取消按钮返回工单列表

### 工单详情页（`TicketDetailView.vue`）

**上半区 — 工单信息卡片**
- 标题行：Title（大字号）+ Type `el-tag` + Status `el-tag`（带颜色）
- 元信息：创建人、创建时间、更新时间
- Description 卡片：`el-card`，纯文本展示
- 编辑按钮：仅在 `status === 'draft'` 时显示，点击后 title/description/type 变为可编辑表单

**AI 审核区（`ReviewResult.vue`）**
- 仅在 `ticket.ai_review` 存在时显示
- 综合得分（`overall_score`）：`el-progress` 进度条，≥ 0.7 为绿色，< 0.7 为橙色
- 四个维度评分（clarity / completeness / consistency / actionability）：小进度条组
- Issues 列表：`el-tag` type="danger" 或普通列表
- Suggestions 列表：`el-tag` type="warning" 或普通列表

**操作区（状态驱动按钮）**
- `status === 'draft'` → 显示「提交审核」按钮 → 调用 `submitTicket()` → 成功后刷新
- `status === 'ai-reviewing'` → 显示「触发 AI 审核」按钮 → 调用 `triggerReview()` → loading 状态 → 成功后刷新审核结果
- 有 `review` 且 status 为 `ai-reviewing` / `knowledge-searching` / `pending-development` → 显示「确认方案」+「拒绝方案」按钮 → 调用 `confirmSolution(id, true/false)`

**关联区（`TicketLinks.vue`）**
- `el-table` 展示当前工单的关联列表
- 列：目标工单 ID（可跳转）、Link Type、描述
- 「添加关联」按钮：弹出 `el-dialog`，表单含 target_id（`el-input-number`）和 link_type（`el-select`）
- 删除关联：每行操作列，`el-popconfirm` 确认后调用 `deleteLink()`

**相似工单区（`SimilarTickets.vue`）**
- 页面加载时自动调用 `getSimilar()`
- `el-table` 展示 top 5
- 列：标题（可跳转）、相似度 score、是否 duplicate、解决方案（如果有）

### Admin — Provider 管理页（`Admin/ProviderView.vue`）

- 页面标题：「AI Provider 管理」
- Provider 列表：`el-table`
  - 列：Provider 名称、操作（健康检查按钮）
- 健康检查结果：按钮旁显示 `el-tag`（healthy 绿色 / unhealthy 红色）+ 错误信息
- 路由表展示：`el-descriptions` 或简单 key-value 列表，显示 task → provider 映射

---

## 9. 认证流程

```
用户访问页面
    ↓
authStore 初始化（main.ts 中 app.use(pinia) 后）
    ↓
localStorage 有 token?
    ├─ 是 → 调用 fetchMe() 恢复用户状态
    │         ├─ 成功 → 用户保持登录，正常访问
    │         └─ 401 → 清除 token，视为未登录，跳 /login
    └─ 否 → 视为未登录
              ├─ 访问公开页（/login, /register）→ 允许
              └─ 访问需认证页 → 路由守卫重定向到 /login

用户提交登录/注册表单
    ↓
调用 authStore.login() / register()
    ↓
API 返回 token + user
    ↓
保存 token 到 localStorage，user 到 store
    ↓
跳转 /tickets
    ↓
后续请求自动带 Authorization: Bearer <token>

用户点击退出
    ↓
调用 authStore.logout()
    ↓
清除 localStorage token，清除 store state
    ↓
跳转 /login
```

---

## 10. 错误处理

| 场景 | 处理方式 |
|---|---|
| 401 Unauthorized | 清除登录态，`ElMessage.error('登录已过期，请重新登录')`，跳转 `/login` |
| 400 Bad Request | 显示后端返回的 `error` 字段内容 |
| 403 Forbidden | `ElMessage.error('权限不足')` |
| 404 Not Found | 页面内显示空状态（`el-empty`），工单 404 显示「工单不存在」+ 返回列表按钮 |
| 409 Conflict | 显示后端返回的 `error` 字段内容（如「用户名已存在」） |
| 500/503 Server Error | `ElMessage.error('服务器错误，请稍后重试')` |
| 网络错误 | `ElMessage.error('网络错误，请检查网络连接')` |
| 表单校验失败 | `el-form` 内置校验提示，不触发 API 请求 |

**全局错误处理原则：**
- 所有 API 错误在 `request.ts` 拦截器统一处理，不需要每个组件重复写错误提示
- 组件层只需处理成功后的业务逻辑和特定错误码的额外行为（如 401 跳转）
- Loading 状态：表格拉取时显示 `v-loading`，按钮提交时显示 `el-button` 的 `:loading` 属性

---

## 11. 环境变量

| 变量名 | 说明 | 默认值 |
|---|---|---|
| `VITE_API_BASE_URL` | 后端 API 根地址 | `http://localhost:8080` |

开发时通过 `.env` 文件配置，构建后前端为纯静态文件，生产环境可在构建时通过环境变量注入。

---

## 12. 部署

### 开发
```bash
npm install
npm run dev          # Vite dev server，默认 http://localhost:5173
```

### 构建
```bash
npm run build        # 输出 dist/ 目录，静态文件
```

### 生产部署
将 `dist/` 目录部署到任意静态文件服务器（nginx、Vercel、Netlify、Cloudflare Pages 等）。

**CORS 注意：** 后端目前未配置 CORS 中间件，浏览器直接访问会跨域被拦。生产部署时建议：
1. 前端和后端部署在同域名下（如前端 `/`，后端 `/api`），通过 nginx 反向代理解决；或
2. 后端增加 CORS 配置（需修改 Gibberish 后端代码）。

---

## 13. 测试策略

| 类型 | 工具 | 范围 |
|---|---|---|
| 组件测试 | Vitest + Vue Test Utils | 通用组件（如 TicketTable、ReviewResult）的 props/事件/渲染 |
| E2E 测试 | Playwright | 核心用户链路：注册 → 登录 → 创建工单 → 提交审核 → 查看详情 |

第一版可先建立 Vitest 测试基础设施，核心组件补充测试用例；E2E 测试在功能稳定后补充。
