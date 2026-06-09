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
