import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import type {
  ClientResponse,
  PageResponse,
  CreateClientRequest,
  UpdateClientRequest
} from '../types'

export function useClients(page = 0, size = 10) {
  return useQuery<PageResponse<ClientResponse>>({
    queryKey: ['clients', page, size],
    queryFn: async () => {
      const { data } = await api.get('/clients', { params: { page, size } })
      return data
    }
  })
}

export function useClient(id: string) {
  return useQuery<ClientResponse>({
    queryKey: ['clients', id],
    queryFn: async () => {
      const { data } = await api.get(`/clients/${id}`)
      return data
    },
    enabled: !!id
  })
}

export function useCreateClient() {
  const qc = useQueryClient()
  return useMutation<ClientResponse, Error, CreateClientRequest>({
    mutationFn: async (body) => {
      const { data } = await api.post('/clients', body)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['clients'] })
    }
  })
}

export function useUpdateClient() {
  const qc = useQueryClient()
  return useMutation<ClientResponse, Error, { id: string; body: UpdateClientRequest }>({
    mutationFn: async ({ id, body }) => {
      const { data } = await api.put(`/clients/${id}`, body)
      return data
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['clients'] })
      qc.invalidateQueries({ queryKey: ['clients', id] })
    }
  })
}
