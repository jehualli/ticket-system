import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import type {
  TicketResponse,
  PageResponse,
  TicketFilters,
  CreateTicketRequest,
  UpdateTicketRequest
} from '../types'

export function useTickets(filters: TicketFilters = {}) {
  const { search, ...rest } = filters
  const params: Record<string, string | number> = {}

  if (rest.status) params.status = rest.status
  if (rest.priority) params.priority = rest.priority
  if (rest.category) params.category = rest.category
  if (rest.page !== undefined) params.page = rest.page
  if (rest.size !== undefined) params.size = rest.size
  if (search) params.search = search

  return useQuery<PageResponse<TicketResponse>>({
    queryKey: ['tickets', filters],
    queryFn: async () => {
      const { data } = await api.get('/tickets', { params })
      return data
    }
  })
}

export function useTicket(id: string) {
  return useQuery<TicketResponse>({
    queryKey: ['tickets', id],
    queryFn: async () => {
      const { data } = await api.get(`/tickets/${id}`)
      return data
    },
    enabled: !!id
  })
}

export function useCreateTicket() {
  const qc = useQueryClient()
  return useMutation<TicketResponse, Error, CreateTicketRequest>({
    mutationFn: async (body) => {
      const { data } = await api.post('/tickets', body)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tickets'] })
    }
  })
}

export function useUpdateTicket() {
  const qc = useQueryClient()
  return useMutation<TicketResponse, Error, { id: string; body: UpdateTicketRequest }>({
    mutationFn: async ({ id, body }) => {
      const { data } = await api.put(`/tickets/${id}`, body)
      return data
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['tickets'] })
      qc.invalidateQueries({ queryKey: ['tickets', id] })
    }
  })
}

export function useDeleteTicket() {
  const qc = useQueryClient()
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`/tickets/${id}`)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tickets'] })
    }
  })
}

export function useAssignTicket() {
  const qc = useQueryClient()
  return useMutation<TicketResponse, Error, { id: string; assigneeId: string }>({
    mutationFn: async ({ id, assigneeId }) => {
      const { data } = await api.put(`/tickets/${id}/assign`, { assigneeId })
      return data
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['tickets'] })
      qc.invalidateQueries({ queryKey: ['tickets', id] })
    }
  })
}
