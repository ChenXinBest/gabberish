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
