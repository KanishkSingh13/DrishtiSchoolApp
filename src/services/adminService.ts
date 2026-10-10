import { StudentProfile, TeacherProfile, SchoolClass, SchoolSection, SchoolSubject, TeacherPermissions } from '../types'
import { mockStudents } from '../data/mock/students'
import { mockTeachers } from '../data/mock/teachers'
import { mockClasses, mockSections, mockSubjects } from '../data/mock/classes'
import { supabase } from '../lib/supabase'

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

// Helpers to map Supabase snake_case to TypeScript camelCase
function mapDbStudentToProfile(row: any): StudentProfile {
  return {
    id: row.id,
    studentId: row.student_id || row.studentId,
    loginId: row.profiles?.login_id || row.login_id || row.loginId,
    name: row.name,
    rollNo: row.roll_no || row.rollNo,
    className: row.class_name || row.className,
    section: row.section,
    dob: row.dob || '2010-01-01',
    gender: row.gender || 'Male',
    parentName: row.parent_name || row.parentName || '',
    parentPhone: row.parent_phone || row.parentPhone || '',
    parentEmail: row.parent_email || row.parentEmail,
    address: row.address,
    bloodGroup: row.blood_group || row.bloodGroup,
    attendanceRate: Number(row.attendance_rate ?? row.attendanceRate ?? 90.0),
    avatar: row.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
  }
}

function mapDbTeacherToProfile(row: any): TeacherProfile {
  return {
    id: row.id,
    teacherId: row.teacher_id || row.teacherId,
    name: row.name,
    email: row.email,
    phone: row.phone,
    isClassTeacher: Boolean(row.is_class_teacher ?? row.isClassTeacher),
    classTeacherOf: row.class_teacher_of || row.classTeacherOf || undefined,
    subjectAssignments: row.subject_assignments || row.subjectAssignments || [],
    avatar: row.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    status: row.status || 'Active',
    permissions: row.permissions || {
      canMarkAttendance: false,
      canUploadAssignment: true,
      canUploadExamMarks: true,
      canUploadHomework: false,
      canPublishNotice: false,
    },
  }
}

export const adminService = {
  async getDashboardMetrics() {
    try {
      const [studentsRes, teachersRes, classesRes, sectionsRes] = await Promise.all([
        supabase.from('students').select('*', { count: 'exact', head: true }),
        supabase.from('teachers').select('*', { count: 'exact', head: true }),
        supabase.from('classes').select('*', { count: 'exact', head: true }),
        supabase.from('sections').select('*', { count: 'exact', head: true }),
      ])

      const studentCount = studentsRes.count ?? 1240
      const teacherCount = teachersRes.count ?? 68
      const classCount = classesRes.count ?? 12
      const sectionCount = sectionsRes.count ?? 36

      return {
        totalStudents: studentCount,
        totalTeachers: teacherCount,
        totalClasses: classCount,
        totalSections: sectionCount,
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
    } catch {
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
        recentActivities: [],
      }
    }
  },

  // ==========================================
  // Student CRUD (Supabase + Fallback)
  // ==========================================
  async getStudents(params?: { search?: string; className?: string; section?: string }): Promise<StudentProfile[]> {
    try {
      let query = supabase.from('students').select('*')
      if (params?.className && params.className !== 'ALL') {
        query = query.eq('class_name', params.className)
      }
      if (params?.section && params.section !== 'ALL') {
        query = query.eq('section', params.section)
      }

      const { data, error } = await query
      if (!error && data && data.length > 0) {
        let list = data.map(mapDbStudentToProfile)
        if (params?.search && params.search.trim()) {
          const q = params.search.toLowerCase()
          list = list.filter((s) => s.name.toLowerCase().includes(q) || s.rollNo.includes(q) || s.studentId.toLowerCase().includes(q))
        }
        setStored(STUDENTS_KEY, list)
        return list
      }
    } catch (err) {
      console.warn('Failed fetching students from Supabase, using local fallback:', err)
    }

    // Local fallback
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
    const id = `s-${Date.now()}`
    const loginId = (data.loginId?.trim().toLowerCase() || data.studentId.toLowerCase().replace(/[^a-z0-9]/g, '') || `student_${Date.now()}`)
    const password = data.password?.trim() || 'student123'

    try {
      // 1. Create student profile in profiles table with custom login_id and password
      const profileData: any = {
        login_id: loginId,
        name: data.name,
        email: data.parentEmail || `${loginId}@student.drishti.edu.in`,
        phone: data.parentPhone,
        role: 'STUDENT',
        avatar: data.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      }

      let profileId: string | null = null

      // Try with password column first, fallback without password if column not yet migrated
      const { data: createdProfile, error: profileErr } = await supabase
        .from('profiles')
        .insert({ ...profileData, password })
        .select()
        .maybeSingle()

      if (profileErr) {
        const { data: fallbackProfile } = await supabase
          .from('profiles')
          .insert(profileData)
          .select()
          .maybeSingle()
        profileId = fallbackProfile?.id || null
      } else {
        profileId = createdProfile?.id || null
      }

      // 2. Insert into students table with user_id
      await supabase.from('students').insert({
        id,
        user_id: profileId,
        student_id: data.studentId,
        name: data.name,
        roll_no: data.rollNo,
        class_name: data.className,
        section: data.section,
        dob: data.dob,
        gender: data.gender,
        parent_name: data.parentName,
        parent_phone: data.parentPhone,
        parent_email: data.parentEmail,
        address: data.address,
        blood_group: data.bloodGroup,
        attendance_rate: 100.0,
        avatar: data.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      })
    } catch (err) {
      console.warn('Failed to insert student in Supabase:', err)
    }

    // Also update local storage
    const list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents)
    const newStudent: StudentProfile = {
      ...data,
      id,
      loginId,
      attendanceRate: 100.0,
      avatar: data.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    }
    list.unshift(newStudent)
    setStored(STUDENTS_KEY, list)
    return newStudent
  },

  async getStudentCredentials(studentId: string): Promise<{ loginId: string; password: string } | null> {
    try {
      // First get the user_id from students table
      const { data: student } = await supabase
        .from('students')
        .select('user_id')
        .eq('id', studentId)
        .maybeSingle()

      if (student?.user_id) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('login_id, password')
          .eq('id', student.user_id)
          .maybeSingle()

        if (profile) {
          return {
            loginId: profile.login_id || '',
            password: profile.password || '',
          }
        }
      }
    } catch (err) {
      console.warn('Failed fetching student credentials from Supabase:', err)
    }
    return null
  },

  async updateStudentCredentials(studentId: string, loginId: string, password: string): Promise<void> {
    try {
      // Get the profile id via user_id on students table
      const { data: student } = await supabase
        .from('students')
        .select('user_id')
        .eq('id', studentId)
        .maybeSingle()

      if (student?.user_id) {
        const profileUpdates: Record<string, any> = {}
        if (loginId.trim()) profileUpdates.login_id = loginId.trim().toLowerCase()
        if (password.trim()) profileUpdates.password = password.trim()

        if (Object.keys(profileUpdates).length > 0) {
          await supabase.from('profiles').update(profileUpdates).eq('id', student.user_id)
        }
      }
    } catch (err) {
      console.warn('Failed updating student credentials in Supabase:', err)
    }

    // Also update local cache
    const list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents)
    const index = list.findIndex((s) => s.id === studentId)
    if (index !== -1) {
      if (loginId.trim()) list[index].loginId = loginId.trim().toLowerCase()
      if (password.trim()) list[index].password = password.trim()
      setStored(STUDENTS_KEY, list)
    }
  },

  async updateStudent(id: string, updates: Partial<StudentProfile>): Promise<StudentProfile> {
    try {
      const dbUpdates: Record<string, any> = {}
      if (updates.name !== undefined) dbUpdates.name = updates.name
      if (updates.rollNo !== undefined) dbUpdates.roll_no = updates.rollNo
      if (updates.className !== undefined) dbUpdates.class_name = updates.className
      if (updates.section !== undefined) dbUpdates.section = updates.section
      if (updates.parentName !== undefined) dbUpdates.parent_name = updates.parentName
      if (updates.parentPhone !== undefined) dbUpdates.parent_phone = updates.parentPhone
      if (updates.parentEmail !== undefined) dbUpdates.parent_email = updates.parentEmail
      if (updates.address !== undefined) dbUpdates.address = updates.address
      if (updates.dob !== undefined) dbUpdates.dob = updates.dob
      if (updates.gender !== undefined) dbUpdates.gender = updates.gender
      if (updates.avatar !== undefined) dbUpdates.avatar = updates.avatar

      await supabase.from('students').update(dbUpdates).eq('id', id)

      // Also sync loginId / password changes to the profiles table
      if (updates.loginId !== undefined || updates.password !== undefined) {
        await this.updateStudentCredentials(
          id,
          updates.loginId || '',
          updates.password || ''
        )
      }
    } catch (err) {
      console.warn('Failed updating student in Supabase:', err)
    }

    const list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents)
    const index = list.findIndex((s) => s.id === id)
    if (index !== -1) {
      list[index] = { ...list[index], ...updates }
      setStored(STUDENTS_KEY, list)
      return list[index]
    }
    throw new Error('Student not found')
  },

  async deleteStudent(id: string): Promise<void> {
    try {
      // Step 1: Get the student's user_id (profile link) and student_id before deleting
      const { data: student } = await supabase
        .from('students')
        .select('user_id, student_id')
        .eq('id', id)
        .maybeSingle()

      // Step 2: Delete all attendance records for this student
      await supabase.from('attendance').delete().eq('student_id', id)

      // Step 3: Delete all exam results for this student
      if (student?.student_id) {
        await supabase.from('exam_results').delete().eq('student_id', student.student_id)
      }

      // Step 4: Delete the student row itself
      await supabase.from('students').delete().eq('id', id)

      // Step 5: Delete the linked profile (login credentials) permanently
      if (student?.user_id) {
        await supabase.from('profiles').delete().eq('id', student.user_id)
      }
    } catch (err) {
      console.warn('Failed to permanently delete student from Supabase:', err)
    }

    // Also remove from local cache
    const list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents).filter((s) => s.id !== id)
    setStored(STUDENTS_KEY, list)
  },

  async updateStudentAvatar(studentId: string, avatarUrl: string): Promise<void> {
    try {
      await supabase.from('students').update({ avatar: avatarUrl }).eq('id', studentId)
      const { data: student } = await supabase.from('students').select('user_id').eq('id', studentId).maybeSingle()
      if (student?.user_id) {
        await supabase.from('profiles').update({ avatar: avatarUrl }).eq('id', student.user_id)
      }
    } catch (err) {
      console.warn('Failed updating student avatar in Supabase:', err)
    }

    const list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents)
    const index = list.findIndex((s) => s.id === studentId)
    if (index !== -1) {
      list[index].avatar = avatarUrl
      setStored(STUDENTS_KEY, list)
    }
  },

  // ==========================================
  // Teacher CRUD & Permissions (Supabase + Fallback)
  // ==========================================
  async getTeachers(): Promise<TeacherProfile[]> {
    try {
      const { data, error } = await supabase.from('teachers').select('*')
      if (!error && data && data.length > 0) {
        const list = data.map(mapDbTeacherToProfile)
        setStored(TEACHERS_KEY, list)
        return list
      }
    } catch (err) {
      console.warn('Failed fetching teachers from Supabase, using local fallback:', err)
    }

    return getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)
  },

  async addTeacher(data: Omit<TeacherProfile, 'id'>): Promise<TeacherProfile> {
    const id = `t-${Date.now()}`
    const loginId = data.email.split('@')[0].toLowerCase() || `teacher_${Date.now()}`

    try {
      // 1. Insert into Supabase teachers table
      const { error: teacherErr } = await supabase.from('teachers').insert({
        id,
        teacher_id: data.teacherId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        is_class_teacher: data.isClassTeacher,
        class_teacher_of: data.classTeacherOf || null,
        subject_assignments: data.subjectAssignments || [],
        avatar: data.avatar,
        status: data.status || 'Active',
        permissions: data.permissions,
      })

      // 2. Also register in profiles table so the teacher can log in
      if (!teacherErr) {
        await supabase.from('profiles').insert({
          login_id: loginId,
          name: data.name,
          email: data.email,
          phone: data.phone,
          role: 'TEACHER',
          avatar: data.avatar,
          permissions: data.permissions,
        })
      }
    } catch (err) {
      console.warn('Failed inserting teacher into Supabase:', err)
    }

    const list = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)
    const newTeacher: TeacherProfile = {
      ...data,
      id,
    }
    list.push(newTeacher)
    setStored(TEACHERS_KEY, list)
    return newTeacher
  },

  async updateTeacher(id: string, updates: Partial<TeacherProfile>): Promise<TeacherProfile> {
    try {
      const dbUpdates: Record<string, any> = {}
      if (updates.name !== undefined) dbUpdates.name = updates.name
      if (updates.email !== undefined) dbUpdates.email = updates.email
      if (updates.phone !== undefined) dbUpdates.phone = updates.phone
      if (updates.status !== undefined) dbUpdates.status = updates.status
      if (updates.isClassTeacher !== undefined) dbUpdates.is_class_teacher = updates.isClassTeacher
      if (updates.classTeacherOf !== undefined) dbUpdates.class_teacher_of = updates.classTeacherOf
      if (updates.subjectAssignments !== undefined) dbUpdates.subject_assignments = updates.subjectAssignments
      if (updates.permissions !== undefined) dbUpdates.permissions = updates.permissions

      await supabase.from('teachers').update(dbUpdates).eq('id', id)
    } catch (err) {
      console.warn('Failed updating teacher in Supabase:', err)
    }

    const list = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)
    const index = list.findIndex((t) => t.id === id)
    if (index !== -1) {
      list[index] = { ...list[index], ...updates }
      setStored(TEACHERS_KEY, list)
      return list[index]
    }
    throw new Error('Teacher not found')
  },

  async deleteTeacher(id: string): Promise<void> {
    try {
      await supabase.from('teachers').delete().eq('id', id)
    } catch (err) {
      console.warn('Failed deleting teacher from Supabase:', err)
    }

    const list = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers).filter((t) => t.id !== id)
    setStored(TEACHERS_KEY, list)
  },

  async updateTeacherPermissions(teacherId: string, permissions: TeacherPermissions): Promise<TeacherProfile> {
    try {
      await supabase.from('teachers').update({ permissions }).eq('id', teacherId)
    } catch (err) {
      console.warn('Failed updating teacher permissions in Supabase:', err)
    }

    const list = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)
    const index = list.findIndex((t) => t.id === teacherId)
    if (index === -1) throw new Error('Teacher not found')
    list[index] = { ...list[index], permissions }
    setStored(TEACHERS_KEY, list)
    return list[index]
  },

  // ==========================================
  // Classes, Sections & Subjects (Supabase + Fallback)
  // ==========================================
  async getClasses(): Promise<SchoolClass[]> {
    try {
      const { data, error } = await supabase.from('classes').select('*')
      if (!error && data && data.length > 0) {
        const list = data.map((c) => ({
          id: c.id,
          name: c.name,
          gradeLevel: c.grade_level,
          sections: c.sections,
        }))
        setStored(CLASSES_KEY, list)
        return list
      }
    } catch (err) {
      console.warn('Failed fetching classes from Supabase:', err)
    }
    return getStored<SchoolClass[]>(CLASSES_KEY, mockClasses)
  },

  async getSections(): Promise<SchoolSection[]> {
    try {
      const { data, error } = await supabase.from('sections').select('*')
      if (!error && data && data.length > 0) {
        const list = data.map((s) => ({
          id: s.id,
          className: s.class_name,
          sectionName: s.section_name,
          classTeacherName: s.class_teacher_name,
          classTeacherId: s.class_teacher_id,
          studentCount: s.student_count,
        }))
        setStored(SECTIONS_KEY, list)
        return list
      }
    } catch (err) {
      console.warn('Failed fetching sections from Supabase:', err)
    }
    return getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)
  },

  async getSubjects(): Promise<SchoolSubject[]> {
    try {
      const { data, error } = await supabase.from('subjects').select('*')
      if (!error && data && data.length > 0) {
        setStored(SUBJECTS_KEY, data)
        return data
      }
    } catch (err) {
      console.warn('Failed fetching subjects from Supabase:', err)
    }
    return getStored<SchoolSubject[]>(SUBJECTS_KEY, mockSubjects)
  },

  async assignClassTeacher(className: string, sectionName: string, teacherId: string): Promise<void> {
    const teachers = await this.getTeachers()
    const teacher = teachers.find((t) => t.id === teacherId)
    if (!teacher) throw new Error('Teacher not found')

    try {
      await Promise.all([
        supabase
          .from('sections')
          .update({ class_teacher_name: teacher.name, class_teacher_id: teacher.id })
          .eq('class_name', className)
          .eq('section_name', sectionName),
        supabase
          .from('teachers')
          .update({
            is_class_teacher: true,
            class_teacher_of: { className, section: sectionName },
          })
          .eq('id', teacherId),
      ])
    } catch (err) {
      console.warn('Failed assigning class teacher in Supabase:', err)
    }

    const sections = getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)
    const secIndex = sections.findIndex((s) => s.className === className && s.sectionName === sectionName)
    if (secIndex !== -1) {
      sections[secIndex].classTeacherName = teacher.name
      sections[secIndex].classTeacherId = teacher.id
      setStored(SECTIONS_KEY, sections)
    }

    teacher.isClassTeacher = true
    teacher.classTeacherOf = { className, section: sectionName }
    teacher.permissions.canMarkAttendance = true
    teacher.permissions.canUploadHomework = true
    setStored(TEACHERS_KEY, teachers)
  },

  async assignSubjectTeacher(teacherId: string, subject: string, className: string, section: string): Promise<void> {
    const teachers = await this.getTeachers()
    const teacher = teachers.find((t) => t.id === teacherId)
    if (!teacher) throw new Error('Teacher not found')

    const alreadyAssigned = teacher.subjectAssignments.some(
      (a) => a.subject === subject && a.className === className && a.section === section
    )
    if (!alreadyAssigned) {
      teacher.subjectAssignments.push({ subject, className, section })
      try {
        await supabase
          .from('teachers')
          .update({ subject_assignments: teacher.subjectAssignments })
          .eq('id', teacherId)
      } catch (err) {
        console.warn('Failed updating subject assignments in Supabase:', err)
      }
      setStored(TEACHERS_KEY, teachers)
    }
  },

  async addSubject(subject: SchoolSubject): Promise<SchoolSubject> {
    try {
      await supabase.from('subjects').insert({
        id: subject.id,
        name: subject.name,
        code: subject.code,
        category: subject.category,
      })
    } catch (err) {
      console.warn('Failed to add subject to Supabase:', err)
    }

    const list = getStored<SchoolSubject[]>(SUBJECTS_KEY, mockSubjects)
    list.push(subject)
    setStored(SUBJECTS_KEY, list)
    return subject
  },
}
