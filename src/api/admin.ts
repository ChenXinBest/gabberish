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
