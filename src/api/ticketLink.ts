import request from '@/utils/request'
import type { TicketLink, CreateTicketLinkRequest, LinkType, MessageResponse } from '@/types/api'

export const getLinks = (id: number, type?: LinkType): Promise<{ links: TicketLink[] }> =>
  request.get(`/api/tickets/${id}/links`, { params: { type } })

export const createLink = (id: number, data: CreateTicketLinkRequest): Promise<TicketLink> =>
  request.post(`/api/tickets/${id}/links`, data)

export const deleteLink = (id: number, linkId: number): Promise<MessageResponse> =>
  request.delete(`/api/tickets/${id}/links/${linkId}`)
