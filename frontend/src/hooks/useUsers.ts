import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import type { UserResponse, PageResponse, CreateUserRequest, UpdateUserRequest } from '../types'

export function useUsers(page = 0, size = 10) {
  return useQuery<PageResponse<UserResponse>>({
    queryKey: ['users', page, size],
    queryFn: async () => {
      const { data } = await api.get('/users', { params: { page, size } })
      return data
    }
  })
}

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation<UserResponse, Error, CreateUserRequest>({
    mutationFn: async (body) => {
      const { data } = await api.post('/users', body)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] })
    }
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation<UserResponse, Error, { id: string; body: UpdateUserRequest }>({
    mutationFn: async ({ id, body }) => {
      const { data } = await api.put(`/users/${id}`, body)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] })
    }
  })
}
