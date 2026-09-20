import { TeacherProfile, TimetableSlot } from '../types'
import { mockTeachers } from '../data/mock/teachers'
import { mockTeacherTimetable } from '../data/mock/timetable'

export const teacherService = {
  async getTeacherProfile(teacherId: string = 't-201'): Promise<TeacherProfile> {
    await new Promise((resolve) => setTimeout(resolve, 150))
    const teacher = mockTeachers.find((t) => t.id === teacherId || t.teacherId === teacherId) || mockTeachers[0]
    return teacher
  },

  async getTeacherSchedule(): Promise<TimetableSlot[]> {
    await new Promise((resolve) => setTimeout(resolve, 150))
    return [...mockTeacherTimetable]
  },

  async getMyClasses(teacherId: string = 't-201') {
    await new Promise((resolve) => setTimeout(resolve, 150))
    const teacher = mockTeachers.find((t) => t.id === teacherId) || mockTeachers[0]
    return teacher.subjectAssignments.map((sa) => ({
      className: sa.className,
      section: sa.section,
      subject: sa.subject,
      studentCount: sa.className === 'Class X' && sa.section === 'A' ? 42 : sa.className === 'Class X' ? 40 : 38,
      isClassTeacher: teacher.classTeacherOf?.className === sa.className && teacher.classTeacherOf?.section === sa.section,
    }))
  },
}
