import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { assignmentService } from '../services/assignmentService'
import { AssignmentStatus } from '../types'

export function useAssignments(status?: AssignmentStatus | 'ALL') {
  return useQuery({
    queryKey: ['assignments', status],
    queryFn: () => assignmentService.getAssignments(status),
  })
}

export function useSubmitAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: { assignmentId: string; submission: { fileName: string; remarks?: string } }) =>
      assignmentService.submitAssignment(data.assignmentId, data.submission),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
    },
  })
}
