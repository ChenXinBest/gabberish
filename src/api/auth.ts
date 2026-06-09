import request from '@/utils/request'
import type { LoginRequest, RegisterRequest, AuthResponse, UserPublic } from '@/types/api'

export const login = (data: LoginRequest): Promise<AuthResponse> =>
  request.post('/api/auth/login', data)

export const register = (data: RegisterRequest): Promise<AuthResponse> =>
  request.post('/api/auth/register', data)

export const getMe = (): Promise<UserPublic> =>
  request.get('/api/auth/me')
