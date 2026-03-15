export type Role = 'ADMIN' | 'AGENT' | 'DEVELOPER' | 'CLIENT'

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'PENDING' | 'RESOLVED' | 'CLOSED'
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type TicketCategory =
  | 'TECHNICAL'
  | 'BILLING'
  | 'GENERAL'
  | 'FEATURE_REQUEST'
  | 'BUG'
  | 'OTHER'

export interface AuthResponse {
  token: string
  tokenType: string
  userId: string
  name: string
  email: string
  role: Role
}

export interface UserResponse {
  id: string
  name: string
  email: string
  role: string
  active: boolean
  createdAt: string
}

export interface ClientResponse {
  id: string
  companyName: string
  contactName: string
  email: string
  phone: string
  active: boolean
  createdAt: string
  userId: string
}

export interface TicketResponse {
  id: string
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  client: ClientResponse
  assignee: UserResponse | null
  createdBy: UserResponse
  createdAt: string
  updatedAt: string
  resolvedAt: string | null
  commentCount: number
}

export interface CommentResponse {
  id: string
  content: string
  internal: boolean
  author: UserResponse
  createdAt: string
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

export interface DashboardStatsResponse {
  totalTickets: number
  openTickets: number
  inProgressTickets: number
  resolvedTickets: number
  closedTickets: number
  criticalTickets: number
  highTickets: number
  ticketsByStatus: Record<string, number>
  ticketsByPriority: Record<string, number>
  recentTickets: TicketResponse[]
}

export interface TicketFilters {
  status?: string
  priority?: string
  category?: string
  page?: number
  size?: number
  search?: string
}

export interface CreateTicketRequest {
  title: string
  description: string
  priority: TicketPriority
  category: TicketCategory
  clientId?: string
}

export interface UpdateTicketRequest {
  title?: string
  description?: string
  status?: TicketStatus
  priority?: TicketPriority
  category?: TicketCategory
}

export interface CreateCommentRequest {
  content: string
  internal: boolean
}

export interface CreateClientRequest {
  companyName: string
  contactName: string
  email: string
  phone: string
  password: string
}

export interface UpdateClientRequest {
  companyName?: string
  contactName?: string
  email?: string
  phone?: string
  active?: boolean
}

export interface CreateUserRequest {
  name: string
  email: string
  password: string
  role: Role
}

export interface UpdateUserRequest {
  name?: string
  email?: string
  role?: Role
  active?: boolean
}
