import { StudentProfile, TeacherProfile, SchoolClass, SchoolSection, SchoolSubject, TeacherPermissions } from '../types'
import { mockStudents } from '../data/mock/students'
import { mockTeachers } from '../data/mock/teachers'
import { mockClasses, mockSections, mockSubjects } from '../data/mock/classes'

const STUDENTS_KEY = 'drishti_admin_students'
const TEACHERS_KEY = 'drishti_admin_teachers'
const CLASSES_KEY = 'drishti_admin_classes'
const SECTIONS_KEY = 'drishti_admin_sections'
const SUBJECTS_KEY = 'drishti_admin_subjects'

function getStored<T>(key: string, defaultVal: T): T {
  const data = localStorage.getItem(key)
  if (data) {
    try {
      return JSON.parse(data)
    } catch {
      // fallback
    }
  }
  return defaultVal
}

function setStored<T>(key: string, val: T): void {
  localStorage.setItem(key, JSON.stringify(val))
}

export const adminService = {
  async getDashboardMetrics() {
    await new Promise((resolve) => setTimeout(resolve, 200))
    return {
      totalStudents: 1240,
      totalTeachers: 68,
      totalClasses: 12,
      totalSections: 36,
      todayAttendanceRate: 92.4,
      attendanceTrend: [
        { day: 'Mon', rate: 94.2 },
        { day: 'Tue', rate: 93.8 },
        { day: 'Wed', rate: 91.5 },
        { day: 'Thu', rate: 92.4 },
        { day: 'Fri', rate: 90.1 },
        { day: 'Sat', rate: 88.6 },
      ],
      recentActivities: [
        { id: 'act-1', text: 'Ms. Anita Sharma marked attendance for Class X-A (39 Present, 2 Absent, 1 Leave)', time: '10 mins ago', type: 'attendance' },
        { id: 'act-2', text: 'Dr. Sunita Rao published urgent CBSE Board Verification circular', time: '1 hour ago', type: 'notice' },
        { id: 'act-3', text: 'Mr. Rajesh Gupta uploaded Science worksheet for Class IX-A', time: '3 hours ago', type: 'assignment' },
        { id: 'act-4', text: 'Class X-A Periodic Unit Test 1 marks approved and compiled', time: 'Yesterday', type: 'exam' },
      ],
    }
  },

  // Student CRUD
  async getStudents(params?: { search?: string; className?: string; section?: string }): Promise<StudentProfile[]> {
    await new Promise((resolve) => setTimeout(resolve, 180))
    let list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents)
    if (params?.className && params.className !== 'ALL') {
      list = list.filter((s) => s.className === params.className)
    }
    if (params?.section && params.section !== 'ALL') {
      list = list.filter((s) => s.section === params.section)
    }
    if (params?.search && params.search.trim()) {
      const q = params.search.toLowerCase()
      list = list.filter((s) => s.name.toLowerCase().includes(q) || s.rollNo.includes(q) || s.studentId.toLowerCase().includes(q))
    }
    return list
  },

  async addStudent(data: Omit<StudentProfile, 'id' | 'attendanceRate'>): Promise<StudentProfile> {
    await new Promise((resolve) => setTimeout(resolve, 250))
    const list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents)
    const newStudent: StudentProfile = {
      ...data,
      id: `s-${Date.now()}`,
      attendanceRate: 100.0,
      avatar: data.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    }
    list.unshift(newStudent)
    setStored(STUDENTS_KEY, list)
    return newStudent
  },

  async updateStudent(id: string, updates: Partial<StudentProfile>): Promise<StudentProfile> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents)
    const index = list.findIndex((s) => s.id === id)
    if (index === -1) throw new Error('Student not found')
    list[index] = { ...list[index], ...updates }
    setStored(STUDENTS_KEY, list)
    return list[index]
  },

  async deleteStudent(id: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents).filter((s) => s.id !== id)
    setStored(STUDENTS_KEY, list)
  },

  // Teacher CRUD & Permissions
  async getTeachers(): Promise<TeacherProfile[]> {
    await new Promise((resolve) => setTimeout(resolve, 180))
    return getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)
  },

  async addTeacher(data: Omit<TeacherProfile, 'id'>): Promise<TeacherProfile> {
    await new Promise((resolve) => setTimeout(resolve, 250))
    const list = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)
    const newTeacher: TeacherProfile = {
      ...data,
      id: `t-${Date.now()}`,
    }
    list.push(newTeacher)
    setStored(TEACHERS_KEY, list)
    return newTeacher
  },

  async updateTeacherPermissions(teacherId: string, permissions: TeacherPermissions): Promise<TeacherProfile> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const list = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)
    const index = list.findIndex((t) => t.id === teacherId)
    if (index === -1) throw new Error('Teacher not found')
    list[index] = { ...list[index], permissions }
    setStored(TEACHERS_KEY, list)
    return list[index]
  },

  // Classes & Sections
  async getClasses(): Promise<SchoolClass[]> {
    await new Promise((resolve) => setTimeout(resolve, 100))
    return getStored<SchoolClass[]>(CLASSES_KEY, mockClasses)
  },

  async getSections(): Promise<SchoolSection[]> {
    await new Promise((resolve) => setTimeout(resolve, 100))
    return getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)
  },

  async getSubjects(): Promise<SchoolSubject[]> {
    await new Promise((resolve) => setTimeout(resolve, 100))
    return getStored<SchoolSubject[]>(SUBJECTS_KEY, mockSubjects)
  },

  async assignClassTeacher(className: string, sectionName: string, teacherId: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 250))
    const teachers = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)
    const sections = getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)

    const teacher = teachers.find((t) => t.id === teacherId)
    if (!teacher) throw new Error('Teacher not found')

    // Update section class teacher
    const secIndex = sections.findIndex((s) => s.className === className && s.sectionName === sectionName)
    if (secIndex !== -1) {
      sections[secIndex].classTeacherName = teacher.name
      sections[secIndex].classTeacherId = teacher.id
      setStored(SECTIONS_KEY, sections)
    }

    // Update teacher classTeacherOf
    teacher.isClassTeacher = true
    teacher.classTeacherOf = { className, section: sectionName }
    teacher.permissions.canMarkAttendance = true
    teacher.permissions.canUploadHomework = true
    setStored(TEACHERS_KEY, teachers)
  },

  async assignSubjectTeacher(teacherId: string, subject: string, className: string, section: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const teachers = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)
    const teacher = teachers.find((t) => t.id === teacherId)
    if (!teacher) throw new Error('Teacher not found')

    const alreadyAssigned = teacher.subjectAssignments.some(
      (a) => a.subject === subject && a.className === className && a.section === section
    )
    if (!alreadyAssigned) {
      teacher.subjectAssignments.push({ subject, className, section })
      setStored(TEACHERS_KEY, teachers)
    }
  },
}
