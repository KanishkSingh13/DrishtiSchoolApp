import { StudentAttendanceStats, ClassAttendanceStudent } from '../types'
import { mockAttendanceStats, mockMonthlyTrend, initialClassRoster } from '../data/mock/attendance'

const ATTENDANCE_SUBMISSIONS_KEY = 'drishti_attendance_submissions'

export const attendanceService = {
  async getStudentStats(): Promise<StudentAttendanceStats> {
    await new Promise((resolve) => setTimeout(resolve, 180))
    return { ...mockAttendanceStats }
  },

  async getAttendanceTrend() {
    await new Promise((resolve) => setTimeout(resolve, 150))
    return [...mockMonthlyTrend]
  },

  async getClassRoster(className: string = 'Class X', section: string = 'A'): Promise<ClassAttendanceStudent[]> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const saved = localStorage.getItem(`${ATTENDANCE_SUBMISSIONS_KEY}_${className}_${section}`)
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch {
        // fallback
      }
    }
    return [...initialClassRoster]
  },

  async saveAttendanceDraft(className: string, section: string, date: string, roster: ClassAttendanceStudent[]): Promise<{ success: boolean; message: string }> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    localStorage.setItem(`${ATTENDANCE_SUBMISSIONS_KEY}_draft_${className}_${section}_${date}`, JSON.stringify(roster))
    return { success: true, message: 'Attendance draft saved successfully.' }
  },

  async submitAttendance(className: string, section: string, date: string, roster: ClassAttendanceStudent[]): Promise<{ success: boolean; message: string }> {
    await new Promise((resolve) => setTimeout(resolve, 350))
    localStorage.setItem(`${ATTENDANCE_SUBMISSIONS_KEY}_${className}_${section}`, JSON.stringify(roster))
    localStorage.removeItem(`${ATTENDANCE_SUBMISSIONS_KEY}_draft_${className}_${section}_${date}`)
    return { success: true, message: `Attendance for ${className}-${section} (${date}) officially submitted!` }
  },
}
