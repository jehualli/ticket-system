import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import type { CommentResponse, CreateCommentRequest } from '../types'

export function useComments(ticketId: string) {
  return useQuery<CommentResponse[]>({
    queryKey: ['comments', ticketId],
    queryFn: async () => {
      const { data } = await api.get(`/tickets/${ticketId}/comments`)
      return data
    },
    enabled: !!ticketId
  })
}

export function useAddComment() {
  const qc = useQueryClient()
  return useMutation<CommentResponse, Error, { ticketId: string; body: CreateCommentRequest }>({
    mutationFn: async ({ ticketId, body }) => {
      const { data } = await api.post(`/tickets/${ticketId}/comments`, body)
      return data
    },
    onSuccess: (_, { ticketId }) => {
      qc.invalidateQueries({ queryKey: ['comments', ticketId] })
      qc.invalidateQueries({ queryKey: ['tickets', ticketId] })
    }
  })
}

export function useDeleteComment() {
  const qc = useQueryClient()
  return useMutation<void, Error, { ticketId: string; commentId: string }>({
    mutationFn: async ({ ticketId, commentId }) => {
      await api.delete(`/tickets/${ticketId}/comments/${commentId}`)
    },
    onSuccess: (_, { ticketId }) => {
      qc.invalidateQueries({ queryKey: ['comments', ticketId] })
      qc.invalidateQueries({ queryKey: ['tickets', ticketId] })
    }
  })
}
