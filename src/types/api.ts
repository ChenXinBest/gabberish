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
