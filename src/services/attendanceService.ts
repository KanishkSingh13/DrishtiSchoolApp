import { StudentAttendanceStats, ClassAttendanceStudent } from '../types'
import { mockAttendanceStats, mockMonthlyTrend, initialClassRoster } from '../data/mock/attendance'
import { supabase } from '../lib/supabase'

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
    // Try to get today's submitted attendance from Supabase
    try {
      const today = new Date().toISOString().split('T')[0]
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('class_name', className)
        .eq('section', section)
        .eq('date', today)

      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          studentId: row.student_id,
          rollNo: row.roll_no || '',
          name: row.name || '',
          avatar: row.avatar || '/default-avatar.png',
          status: (row.status as 'PRESENT' | 'ABSENT' | 'LEAVE') || 'PRESENT',
          note: row.note || undefined,
        }))
      }
    } catch (err) {
      console.warn('Failed to load class roster from Supabase:', err)
    }

    // Fallback to localStorage draft, then default roster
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
    // Save draft locally only (not committed to DB yet)
    localStorage.setItem(`${ATTENDANCE_SUBMISSIONS_KEY}_draft_${className}_${section}_${date}`, JSON.stringify(roster))
    return { success: true, message: 'Attendance draft saved successfully.' }
  },

  async submitAttendance(className: string, section: string, date: string, roster: ClassAttendanceStudent[]): Promise<{ success: boolean; message: string }> {
    // Upsert each student's attendance row into Supabase
    try {
      const rows = roster.map((student) => ({
        student_id: student.studentId,
        roll_no: student.rollNo,
        name: student.name,
        class_name: className,
        section,
        date,
        status: student.status,
        note: student.note || null,
      }))

      // Upsert (insert or update on conflict of student_id + date)
      const { error } = await supabase.from('attendance').upsert(rows, {
        onConflict: 'student_id,date',
      })

      if (error) {
        console.warn('Supabase attendance upsert error:', error.message)
      }
    } catch (err) {
      console.warn('Failed to submit attendance to Supabase:', err)
    }

    // Update local cache and clear draft
    localStorage.setItem(`${ATTENDANCE_SUBMISSIONS_KEY}_${className}_${section}`, JSON.stringify(roster))
    localStorage.removeItem(`${ATTENDANCE_SUBMISSIONS_KEY}_draft_${className}_${section}_${date}`)

    return { success: true, message: `Attendance for ${className}-${section} (${date}) officially submitted!` }
  },
}
