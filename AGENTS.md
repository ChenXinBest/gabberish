# gabberish - AGENTS.md

## 项目概述
- 工单系统 **gibberish** 的前端项目
- 仓库: github.com/ChenXinBest/gabberish
- 分支: master

## 当前状态
- 项目尚未初始化，仅有 README.md 和 LICENSE
- 待确定: 技术栈、构建工具、包管理器

## 约定
<!-- 项目初始化后补充以下内容: -->
<!-- - 包管理器及安装命令 -->
<!-- - 开发/构建/测试命令 -->
<!-- - 代码风格与 lint 规则 -->
<!-- - 目录结构和模块边界 -->
<!-- - CI/CD 流程 -->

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
