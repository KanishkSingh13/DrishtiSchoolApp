import { useQuery } from '@tanstack/react-query'
import { assignmentService } from '../services/assignmentService'

export function useAssignments() {
  return useQuery({
    queryKey: ['assignments'],
    queryFn: () => assignmentService.getAssignments(),
  })
}
