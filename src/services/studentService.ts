import { StudentProfile, TimetableSlot } from '../types'
import { mockStudents } from '../data/mock/students'
import { mockStudentTimetable } from '../data/mock/timetable'
import { mockAssignments } from '../data/mock/assignments'
import { mockNotices } from '../data/mock/notices'
import { mockHomework } from '../data/mock/homework'
import { mockUpcomingExams } from '../data/mock/exams'

export interface StudentDashboardSummary {
  student: StudentProfile
  attendancePercentage: number
  attendedClasses: number
  totalClasses: number
  pendingAssignmentsCount: number
  todayTimetable: TimetableSlot[]
  latestNotices: typeof mockNotices
  latestHomework: typeof mockHomework[0]
  upcomingExam: typeof mockUpcomingExams[0]
}

export const studentService = {
  async getProfile(studentId: string = 's-101'): Promise<StudentProfile> {
    await new Promise((resolve) => setTimeout(resolve, 150))
    const student = mockStudents.find((s) => s.id === studentId || s.studentId === studentId) || mockStudents[0]
    return student
  },

  async getTimetable(): Promise<TimetableSlot[]> {
    await new Promise((resolve) => setTimeout(resolve, 150))
    return [...mockStudentTimetable]
  },

  async getDashboardSummary(): Promise<StudentDashboardSummary> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const pendingAssignments = mockAssignments.filter((a) => a.status === 'PENDING' || a.status === 'OVERDUE')

    return {
      student: mockStudents[0],
      attendancePercentage: 87.5,
      attendedClasses: 35,
      totalClasses: 40,
      pendingAssignmentsCount: pendingAssignments.length,
      todayTimetable: mockStudentTimetable,
      latestNotices: mockNotices.slice(0, 3),
      latestHomework: mockHomework[0],
      upcomingExam: mockUpcomingExams[0],
    }
  },
}
