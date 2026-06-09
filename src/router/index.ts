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
