import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { attendanceService } from '../services/attendanceService'
import { ClassAttendanceStudent } from '../types'

export function useStudentAttendance() {
  return useQuery({
    queryKey: ['student-attendance-stats'],
    queryFn: () => attendanceService.getStudentStats(),
  })
}

export function useAttendanceTrend() {
  return useQuery({
    queryKey: ['attendance-trend'],
    queryFn: () => attendanceService.getAttendanceTrend(),
  })
}

export function useClassRoster(className: string = 'Class X', section: string = 'A') {
  return useQuery({
    queryKey: ['class-roster', className, section],
    queryFn: () => attendanceService.getClassRoster(className, section),
  })
}

export function useSubmitAttendance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: { className: string; section: string; date: string; roster: ClassAttendanceStudent[] }) =>
      attendanceService.submitAttendance(data.className, data.section, data.date, data.roster),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['class-roster', variables.className, variables.section] })
      queryClient.invalidateQueries({ queryKey: ['student-attendance-stats'] })
    },
  })
}
