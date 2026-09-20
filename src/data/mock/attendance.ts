import { DailyAttendanceRecord, StudentAttendanceStats, ClassAttendanceStudent } from '../../types'
import { mockStudents } from './students'

// Generate calendar dates for September 2026
// Note: September 2026 starts on Tuesday (Sept 1). Sundays are holidays (6, 13, 20, 27).
export const mockStudentAttendanceRecords: Record<string, DailyAttendanceRecord> = {
  // September 2026 records up to Sept 20
  '2026-09-01': { date: '2026-09-01', status: 'PRESENT' },
  '2026-09-02': { date: '2026-09-02', status: 'PRESENT' },
  '2026-09-03': { date: '2026-09-03', status: 'PRESENT' },
  '2026-09-04': { date: '2026-09-04', status: 'ABSENT', reason: 'Unexcused Absence' },
  '2026-09-05': { date: '2026-09-05', status: 'PRESENT' },
  '2026-09-06': { date: '2026-09-06', status: 'HOLIDAY', reason: 'Sunday' },
  '2026-09-07': { date: '2026-09-07', status: 'PRESENT' },
  '2026-09-08': { date: '2026-09-08', status: 'PRESENT' },
  '2026-09-09': { date: '2026-09-09', status: 'LEAVE', reason: 'Approved Medical Leave' },
  '2026-09-10': { date: '2026-09-10', status: 'PRESENT' },
  '2026-09-11': { date: '2026-09-11', status: 'PRESENT' },
  '2026-09-12': { date: '2026-09-12', status: 'PRESENT' },
  '2026-09-13': { date: '2026-09-13', status: 'HOLIDAY', reason: 'Sunday' },
  '2026-09-14': { date: '2026-09-14', status: 'PRESENT' },
  '2026-09-15': { date: '2026-09-15', status: 'PRESENT' },
  '2026-09-16': { date: '2026-09-16', status: 'ABSENT', reason: 'Viral Fever reported' },
  '2026-09-17': { date: '2026-09-17', status: 'LEAVE', reason: 'Doctor consultation' },
  '2026-09-18': { date: '2026-09-18', status: 'PRESENT' },
  '2026-09-19': { date: '2026-09-19', status: 'PRESENT' },
  '2026-09-20': { date: '2026-09-20', status: 'HOLIDAY', reason: 'Sunday' },

  // August 2026 (Selected sample for previous month display)
  '2026-08-25': { date: '2026-08-25', status: 'PRESENT' },
  '2026-08-26': { date: '2026-08-26', status: 'PRESENT' },
  '2026-08-27': { date: '2026-08-27', status: 'PRESENT' },
  '2026-08-28': { date: '2026-08-28', status: 'ABSENT' },
  '2026-08-29': { date: '2026-08-29', status: 'PRESENT' },
  '2026-08-30': { date: '2026-08-30', status: 'HOLIDAY' },
  '2026-08-31': { date: '2026-08-31', status: 'PRESENT' },
}

export const mockAttendanceStats: StudentAttendanceStats = {
  overallPercentage: 87.5,
  totalClasses: 40,
  attendedClasses: 35,
  presentCount: 35,
  absentCount: 3,
  leaveCount: 2,
  monthlyRecords: mockStudentAttendanceRecords,
}

export const mockMonthlyTrend = [
  { month: 'Jun', percentage: 92.0, classes: 24, attended: 22 },
  { month: 'Jul', percentage: 89.5, classes: 26, attended: 23 },
  { month: 'Aug', percentage: 86.2, classes: 25, attended: 21 },
  { month: 'Sep', percentage: 87.5, classes: 40, attended: 35 },
]

export const attendanceRules = [
  {
    title: 'Minimum Attendance Requirement',
    description: 'Students must maintain a minimum of 75% attendance across all subjects to be eligible to sit for the Term and Board Examinations.',
  },
  {
    title: 'Approved Medical Leave',
    description: 'Leave requests supported by a valid medical certificate submitted within 3 days will be officially recorded as "Leave (L)". Such leaves grant exemption during condonation reviews.',
  },
  {
    title: 'Attendance Calculation Formula',
    description: 'Attendance Percentage = (Total Present Days / Total Scheduled Working Days) × 100. Sundays and gazetted holidays are excluded.',
  },
  {
    title: 'Working Session Definition',
    description: 'A working session consists of minimum 4 academic periods attended on a regular school timetable day.',
  },
]

// Generate teacher's class roster for marking attendance (Class X-A)
export const initialClassRoster: ClassAttendanceStudent[] = mockStudents.map((s, idx) => ({
  studentId: s.id,
  rollNo: s.rollNo,
  name: s.name,
  avatar: s.avatar,
  status: idx === 4 ? 'ABSENT' : idx === 7 ? 'LEAVE' : 'PRESENT',
}))
