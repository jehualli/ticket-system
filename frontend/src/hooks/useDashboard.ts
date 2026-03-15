import { useQuery } from '@tanstack/react-query'
import api from '../lib/axios'
import type { DashboardStatsResponse } from '../types'

export function useDashboardStats() {
  return useQuery<DashboardStatsResponse>({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/stats')
      return data
    },
    staleTime: 1000 * 60 // 1 minute
  })
}
