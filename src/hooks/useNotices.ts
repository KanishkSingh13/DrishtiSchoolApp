import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { noticeService } from '../services/noticeService'

export function useNotices(params?: { type?: string; priority?: string; search?: string }) {
  return useQuery({
    queryKey: ['notices', params],
    queryFn: () => noticeService.getNotices(params),
  })
}

export function useApplyNotice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (noticeId: string) => noticeService.applyToNotice(noticeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] })
    },
  })
}
