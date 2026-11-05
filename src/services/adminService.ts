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

function compareRollNo(a: string, b: string): number {
  const numA = parseInt(a, 10)
  const numB = parseInt(b, 10)
  if (!isNaN(numA) && !isNaN(numB)) {
    return numA - numB
  }
  return a.localeCompare(b, undefined, { numeric: true })
}

function sortStudentsByRollAndClass(list: StudentProfile[]): StudentProfile[] {
  return [...list].sort((a, b) => {
    if (a.className !== b.className) {
      return a.className.localeCompare(b.className, undefined, { numeric: true })
    }
    if (a.section !== b.section) {
      return a.section.localeCompare(b.section, undefined, { numeric: true })
    }
    return compareRollNo(a.rollNo, b.rollNo)
  })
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
      const localClasses = getStored<SchoolClass[]>(CLASSES_KEY, mockClasses)
      const localSections = getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)
      const localStudents = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents)
      const localTeachers = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)

      return {
        totalStudents: localStudents.length || 1240,
        totalTeachers: localTeachers.length || 68,
        totalClasses: localClasses.length,
        totalSections: localSections.length,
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
        list = sortStudentsByRollAndClass(list)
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
    list = sortStudentsByRollAndClass(list)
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
      // 1. Create or link student profile in profiles table
      const profileData: any = {
        login_id: loginId,
        name: data.name,
        email: data.parentEmail || `${loginId}@student.drishti.edu.in`,
        phone: data.parentPhone,
        role: 'STUDENT',
        avatar: data.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      }

      let profileId: string | null = null

      // Check if profile with this login_id already exists (e.g. from a prior incomplete attempt)
      const { data: existingProf } = await supabase
        .from('profiles')
        .select('id')
        .eq('login_id', loginId)
        .maybeSingle()

      if (existingProf) {
        profileId = existingProf.id
      } else {
        const { data: createdProfile, error: profileErr } = await supabase
          .from('profiles')
          .insert({ ...profileData, password })
          .select()
          .maybeSingle()

        if (profileErr) {
          // If collision on email or password, retry with unique suffix
          const fallbackLoginId = `${loginId}_${Date.now().toString().slice(-4)}`
          const { data: fallbackProfile } = await supabase
            .from('profiles')
            .insert({ ...profileData, login_id: fallbackLoginId, password })
            .select()
            .maybeSingle()
          profileId = fallbackProfile?.id || null
        } else {
          profileId = createdProfile?.id || null
        }
      }

      // 2. Ensure student_id is unique
      let studentIdToInsert = data.studentId
      const { data: existingStudentWithId } = await supabase
        .from('students')
        .select('id')
        .eq('student_id', studentIdToInsert)
        .maybeSingle()

      if (existingStudentWithId) {
        studentIdToInsert = `STU-2026-${Date.now().toString().slice(-6)}`
      }

      // 3. Insert into students table with user_id
      const { error: studentErr } = await supabase.from('students').insert({
        id,
        user_id: profileId,
        student_id: studentIdToInsert,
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

      if (studentErr) {
        console.error('Failed to insert student in Supabase:', studentErr)
        throw new Error(studentErr.message || 'Database insert failed')
      }

      // 4. Update student count in sections table
      try {
        const cleanSectionLetter = data.section.includes(' ') ? data.section.split(' ')[1] : data.section
        const { count: enrolledCount } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true })
          .eq('class_name', data.className)
          .or(`section.eq.${data.section},section.eq.${cleanSectionLetter}`)

        if (enrolledCount !== null && enrolledCount !== undefined) {
          await supabase
            .from('sections')
            .update({ student_count: enrolledCount })
            .eq('class_name', data.className)
            .or(`section_name.eq.${data.section},section_name.eq.${cleanSectionLetter}`)
        }
      } catch (cntErr) {
        console.warn('Failed updating section student count:', cntErr)
      }
    } catch (err: any) {
      console.warn('Failed to insert student in Supabase:', err)
      throw err
    }

    // Also update local storage (keep sorted by roll number)
    let list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents)
    const newStudent: StudentProfile = {
      ...data,
      id,
      loginId,
      attendanceRate: 100.0,
      avatar: data.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    }
    list.push(newStudent)
    list = sortStudentsByRollAndClass(list)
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

    let list = getStored<StudentProfile[]>(STUDENTS_KEY, mockStudents)
    const index = list.findIndex((s) => s.id === id)
    if (index !== -1) {
      list[index] = { ...list[index], ...updates }
      list = sortStudentsByRollAndClass(list)
      setStored(STUDENTS_KEY, list)
      return list.find((s) => s.id === id) || list[index]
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

    // 1. Ensure class teacher perks are granted if isClassTeacher is true
    const permissions: TeacherPermissions = {
      canMarkAttendance: data.isClassTeacher ? true : Boolean(data.permissions?.canMarkAttendance),
      canUploadAssignment: true,
      canUploadExamMarks: true,
      canUploadHomework: data.isClassTeacher ? true : Boolean(data.permissions?.canUploadHomework),
      canPublishNotice: data.isClassTeacher ? true : Boolean(data.permissions?.canPublishNotice),
      canManageClasses: Boolean(data.permissions?.canManageClasses),
    }

    // Ensure subjectAssignments includes their classTeacherOf section if designated
    let subjectAssignments = [...(data.subjectAssignments || [])]
    if (data.isClassTeacher && data.classTeacherOf) {
      const alreadyHas = subjectAssignments.some(
        (sa) => sa.className === data.classTeacherOf!.className && sa.section === data.classTeacherOf!.section
      )
      if (!alreadyHas) {
        const primarySub = subjectAssignments[0]?.subject || 'Core Subject'
        subjectAssignments.push({
          subject: primarySub,
          className: data.classTeacherOf.className,
          section: data.classTeacherOf.section,
        })
      }
    }

    const finalData: Omit<TeacherProfile, 'id'> = {
      ...data,
      permissions,
      subjectAssignments,
    }

    try {
      // 1. Insert into Supabase teachers table
      const { error: teacherErr } = await supabase.from('teachers').insert({
        id,
        teacher_id: finalData.teacherId,
        name: finalData.name,
        email: finalData.email,
        phone: finalData.phone,
        is_class_teacher: Boolean(finalData.isClassTeacher),
        class_teacher_of: finalData.classTeacherOf || null,
        subject_assignments: finalData.subjectAssignments || [],
        avatar: finalData.avatar,
        status: finalData.status || 'Active',
        permissions: finalData.permissions,
      })

      // 2. Also register in profiles table so the teacher can log in
      if (!teacherErr) {
        const { data: profData } = await supabase
          .from('profiles')
          .insert({
            login_id: loginId,
            name: finalData.name,
            email: finalData.email,
            phone: finalData.phone,
            role: 'TEACHER',
            avatar: finalData.avatar,
            permissions: finalData.permissions,
          })
          .select('id')
          .maybeSingle()

        if (profData?.id) {
          await supabase.from('teachers').update({ user_id: profData.id }).eq('id', id)
        }
      }

      // 3. If assigned as Class Teacher, update sections table and clean previous teacher
      if (finalData.isClassTeacher && finalData.classTeacherOf) {
        const { className, section } = finalData.classTeacherOf

        // Clear any previous teacher assigned to this section
        await supabase
          .from('teachers')
          .update({
            is_class_teacher: false,
            class_teacher_of: null,
          })
          .eq('is_class_teacher', true)
          .filter('class_teacher_of->>className', 'eq', className)
          .filter('class_teacher_of->>section', 'eq', section)

        await supabase
          .from('sections')
          .update({
            class_teacher_name: finalData.name,
            class_teacher_id: id,
          })
          .eq('class_name', className)
          .eq('section_name', section)
      }
    } catch (err) {
      console.warn('Failed inserting teacher into Supabase:', err)
    }

    // 4. Update localStorage / memory cache
    const sections = getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)
    const teachers = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)

    if (finalData.isClassTeacher && finalData.classTeacherOf) {
      const { className, section } = finalData.classTeacherOf
      // Reassign in local cache if another teacher held it
      teachers.forEach((t) => {
        if (t.isClassTeacher && t.classTeacherOf?.className === className && t.classTeacherOf?.section === section) {
          t.isClassTeacher = false
          t.classTeacherOf = undefined
          t.permissions.canMarkAttendance = false
          t.permissions.canUploadHomework = false
        }
      })

      const secIdx = sections.findIndex((s) => s.className === className && s.sectionName === section)
      if (secIdx !== -1) {
        sections[secIdx].classTeacherName = finalData.name
        sections[secIdx].classTeacherId = id
        setStored(SECTIONS_KEY, sections)
      }
    }

    const newTeacher: TeacherProfile = {
      ...finalData,
      id,
    }
    teachers.push(newTeacher)
    setStored(TEACHERS_KEY, teachers)
    return newTeacher
  },

  async updateTeacher(id: string, updates: Partial<TeacherProfile>): Promise<TeacherProfile> {
    const teachers = getStored<TeacherProfile[]>(TEACHERS_KEY, mockTeachers)
    const index = teachers.findIndex((t) => t.id === id)
    if (index === -1) throw new Error('Teacher not found')

    const currentTeacher = teachers[index]
    const effectiveIsClassTeacher =
      updates.isClassTeacher !== undefined ? updates.isClassTeacher : currentTeacher.isClassTeacher
    const effectiveClassTeacherOf =
      updates.classTeacherOf !== undefined ? updates.classTeacherOf : currentTeacher.classTeacherOf

    let newPermissions: TeacherPermissions = updates.permissions
      ? { ...updates.permissions }
      : { ...currentTeacher.permissions }

    if (effectiveIsClassTeacher) {
      newPermissions.canMarkAttendance = true
      newPermissions.canUploadHomework = true
      newPermissions.canPublishNotice = true
      newPermissions.canUploadAssignment = true
      newPermissions.canUploadExamMarks = true
    } else if (updates.isClassTeacher === false) {
      newPermissions.canMarkAttendance = false
      newPermissions.canUploadHomework = false
    }

    updates.permissions = newPermissions

    try {
      const dbUpdates: Record<string, any> = {}
      if (updates.name !== undefined) dbUpdates.name = updates.name
      if (updates.email !== undefined) dbUpdates.email = updates.email
      if (updates.phone !== undefined) dbUpdates.phone = updates.phone
      if (updates.status !== undefined) dbUpdates.status = updates.status
      if (updates.isClassTeacher !== undefined) dbUpdates.is_class_teacher = updates.isClassTeacher
      if (updates.classTeacherOf !== undefined) dbUpdates.class_teacher_of = updates.classTeacherOf || null
      if (updates.subjectAssignments !== undefined) dbUpdates.subject_assignments = updates.subjectAssignments
      if (updates.permissions !== undefined) dbUpdates.permissions = updates.permissions

      await supabase.from('teachers').update(dbUpdates).eq('id', id)

      // Section assignments update in Supabase
      if (updates.isClassTeacher !== undefined || updates.classTeacherOf !== undefined) {
        // Clear previous sections for this teacher
        await supabase
          .from('sections')
          .update({ class_teacher_name: null, class_teacher_id: null })
          .eq('class_teacher_id', id)

        if (effectiveIsClassTeacher && effectiveClassTeacherOf) {
          await supabase
            .from('sections')
            .update({
              class_teacher_name: updates.name || currentTeacher.name,
              class_teacher_id: id,
            })
            .eq('class_name', effectiveClassTeacherOf.className)
            .eq('section_name', effectiveClassTeacherOf.section)
        }
      }

      // Sync permissions with profiles table
      if (updates.permissions !== undefined) {
        await supabase
          .from('profiles')
          .update({ permissions: updates.permissions })
          .eq('email', updates.email || currentTeacher.email)
      }
    } catch (err) {
      console.warn('Failed updating teacher in Supabase:', err)
    }

    const sections = getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)
    if (updates.isClassTeacher !== undefined || updates.classTeacherOf !== undefined) {
      sections.forEach((s) => {
        if (s.classTeacherId === id) {
          s.classTeacherName = undefined
          s.classTeacherId = undefined
        }
      })

      if (effectiveIsClassTeacher && effectiveClassTeacherOf) {
        // Clear any other teacher for that section
        teachers.forEach((t) => {
          if (
            t.id !== id &&
            t.isClassTeacher &&
            t.classTeacherOf?.className === effectiveClassTeacherOf.className &&
            t.classTeacherOf?.section === effectiveClassTeacherOf.section
          ) {
            t.isClassTeacher = false
            t.classTeacherOf = undefined
            t.permissions.canMarkAttendance = false
            t.permissions.canUploadHomework = false
          }
        })

        const secIdx = sections.findIndex(
          (s) =>
            s.className === effectiveClassTeacherOf.className && s.sectionName === effectiveClassTeacherOf.section
        )
        if (secIdx !== -1) {
          sections[secIdx].classTeacherName = updates.name || currentTeacher.name
          sections[secIdx].classTeacherId = id
        }
      }
      setStored(SECTIONS_KEY, sections)
    }

    teachers[index] = { ...teachers[index], ...updates, permissions: newPermissions }
    setStored(TEACHERS_KEY, teachers)
    return teachers[index]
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
    const streamsMap = getStored<Record<string, string[]>>('drishti_class_streams', {})
    const sectionStreamsMap = getStored<Record<string, string>>('drishti_section_streams', {})

    try {
      const { data, error } = await supabase.from('classes').select('*').order('grade_level', { ascending: true })
      if (!error && data && data.length > 0) {
        const list = data.map((c) => {
          const isSeniorSecondary = c.name === 'Class XI' || c.name === 'Class XII' || c.grade_level >= 11
          let parsedSections: string[] = []
          let parsedStreams: string[] | undefined = undefined

          if (c.sections && typeof c.sections === 'object' && !Array.isArray(c.sections)) {
            const secList = (c.sections as any).sections || []
            parsedSections = secList.map((s: any) => {
              if (typeof s === 'string') return s
              if (s && s.name) {
                if (s.stream) {
                  sectionStreamsMap[`${c.name}-${s.name}`] = s.stream
                }
                return s.name
              }
              return String(s)
            })
            if (Array.isArray((c.sections as any).availableStreams) && (c.sections as any).availableStreams.length > 0) {
              const streamList: string[] = (c.sections as any).availableStreams
              parsedStreams = streamList
              streamsMap[c.name] = streamList
            }
          } else if (Array.isArray(c.sections)) {
            parsedSections = c.sections.map((s: any) => {
              if (typeof s === 'string') return s
              if (s && s.name) {
                if (s.stream) {
                  sectionStreamsMap[`${c.name}-${s.name}`] = s.stream
                }
                return s.name
              }
              return String(s)
            })
          }

          if (parsedSections.length === 0) {
            parsedSections = isSeniorSecondary ? ['A', 'B'] : ['A', 'B', 'C', 'D']
          }

          const effectiveStreams =
            parsedStreams ||
            streamsMap[c.name] ||
            (isSeniorSecondary ? ['Non-Med', 'Med', 'Humanities', 'Commerce'] : undefined)

          return {
            id: c.id,
            name: c.name,
            gradeLevel: c.grade_level,
            sections: parsedSections,
            streams: effectiveStreams,
          }
        })

        setStored('drishti_section_streams', sectionStreamsMap)
        setStored('drishti_class_streams', streamsMap)
        setStored(CLASSES_KEY, list)
        return list
      }
    } catch (err) {
      console.warn('Failed fetching classes from Supabase:', err)
    }
    return getStored<SchoolClass[]>(CLASSES_KEY, mockClasses)
  },

  async getSections(): Promise<SchoolSection[]> {
    // Ensure classes and section-to-stream mappings are freshly synchronized from Supabase
    await this.getClasses()
    const streamsMap = getStored<Record<string, string[]>>('drishti_class_streams', {})
    const sectionStreamsMap = getStored<Record<string, string>>('drishti_section_streams', {})

    try {
      const [{ data, error }, { data: enrolledStudents }] = await Promise.all([
        supabase.from('sections').select('*'),
        supabase.from('students').select('class_name, section'),
      ])

      if (!error && data && data.length > 0) {
        const list = data.map((s) => {
          const isSeniorSecondary = s.class_name === 'Class XI' || s.class_name === 'Class XII'
          const effectiveStreams =
            streamsMap[s.class_name] ||
            (isSeniorSecondary ? ['Non-Med', 'Med', 'Humanities', 'Commerce'] : undefined)
          const assignedStream = sectionStreamsMap[`${s.class_name}-${s.section_name}`] || s.stream

          // Calculate real enrolled student count from students table
          const liveCount = enrolledStudents
            ? enrolledStudents.filter(
                (st) =>
                  st.class_name === s.class_name &&
                  (st.section === s.section_name ||
                    st.section.endsWith(` ${s.section_name}`) ||
                    st.section.endsWith(`-${s.section_name}`))
              ).length
            : (s.student_count ?? 0)

          return {
            id: s.id,
            className: s.class_name,
            sectionName: s.section_name,
            classTeacherName: s.class_teacher_name,
            classTeacherId: s.class_teacher_id,
            studentCount: liveCount,
            streams: effectiveStreams,
            stream: assignedStream,
          }
        })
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

    const updatedPermissions: TeacherPermissions = {
      ...teacher.permissions,
      canMarkAttendance: true,
      canUploadHomework: true,
      canPublishNotice: true,
    }

    // Ensure teacher subject assignments include this class teacher section
    const currentSubjectAssignments = [...(teacher.subjectAssignments || [])]
    const alreadyHas = currentSubjectAssignments.some(
      (sa) => sa.className === className && sa.section === sectionName
    )
    if (!alreadyHas) {
      const primarySub = currentSubjectAssignments[0]?.subject || 'Class In-Charge'
      currentSubjectAssignments.unshift({
        subject: primarySub,
        className,
        section: sectionName,
      })
    }
    teacher.subjectAssignments = currentSubjectAssignments

    try {
      // 1. Unassign previous teacher of this section in Supabase
      await supabase
        .from('teachers')
        .update({
          is_class_teacher: false,
          class_teacher_of: null,
        })
        .eq('is_class_teacher', true)
        .filter('class_teacher_of->>className', 'eq', className)
        .filter('class_teacher_of->>section', 'eq', sectionName)

      // 2. Clear old section this teacher might have held
      await supabase
        .from('sections')
        .update({ class_teacher_name: null, class_teacher_id: null })
        .eq('class_teacher_id', teacher.id)

      // 3. Assign new section & grant perks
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
            subject_assignments: currentSubjectAssignments,
            permissions: updatedPermissions,
          })
          .eq('id', teacherId),
        supabase
          .from('profiles')
          .update({ permissions: updatedPermissions })
          .eq('email', teacher.email),
      ])
    } catch (err) {
      console.warn('Failed assigning class teacher in Supabase:', err)
    }

    const sections = getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)
    sections.forEach((s) => {
      if (s.classTeacherId === teacher.id) {
        s.classTeacherName = undefined
        s.classTeacherId = undefined
      }
    })

    const secIndex = sections.findIndex((s) => s.className === className && s.sectionName === sectionName)
    if (secIndex !== -1) {
      sections[secIndex].classTeacherName = teacher.name
      sections[secIndex].classTeacherId = teacher.id
      setStored(SECTIONS_KEY, sections)
    }

    // Unassign previous teacher in local storage
    teachers.forEach((t) => {
      if (
        t.id !== teacher.id &&
        t.isClassTeacher &&
        t.classTeacherOf?.className === className &&
        t.classTeacherOf?.section === sectionName
      ) {
        t.isClassTeacher = false
        t.classTeacherOf = undefined
        t.permissions.canMarkAttendance = false
        t.permissions.canUploadHomework = false
      }
    })

    teacher.isClassTeacher = true
    teacher.classTeacherOf = { className, section: sectionName }
    teacher.permissions = updatedPermissions
    setStored(TEACHERS_KEY, teachers)

    // Update active user session if current user is this teacher
    try {
      const storedUser = localStorage.getItem('drishti_current_user')
      if (storedUser) {
        const u = JSON.parse(storedUser)
        if (
          u.teacherDetails?.id === teacher.id ||
          u.email?.toLowerCase() === teacher.email?.toLowerCase() ||
          u.name?.toLowerCase() === teacher.name?.toLowerCase()
        ) {
          u.teacherDetails = teacher
          u.permissions = updatedPermissions
          localStorage.setItem('drishti_current_user', JSON.stringify(u))
        }
      }
    } catch (e) {
      // ignore
    }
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

  async addClass(newClass: Omit<SchoolClass, 'id'> & { id?: string }): Promise<SchoolClass> {
    const id = newClass.id || `cls-${newClass.gradeLevel || Date.now()}`
    const classData: SchoolClass = {
      ...newClass,
      id,
      sections: [...newClass.sections],
      streams: newClass.streams,
    }

    // 1. Persist custom streams to local storage map
    if (classData.streams && classData.streams.length > 0) {
      const streamsMap = getStored<Record<string, string[]>>('drishti_class_streams', {})
      streamsMap[classData.name] = classData.streams
      setStored('drishti_class_streams', streamsMap)
    }

    // 2. Persist class in Supabase classes table (upsert)
    const sectionStreamsMap = getStored<Record<string, string>>('drishti_section_streams', {})
    const sectionObjects = classData.sections.map((sec) => ({
      name: sec,
      stream: sectionStreamsMap[`${classData.name}-${sec}`] || undefined,
    }))
    const sectionsPayload =
      classData.gradeLevel >= 11
        ? {
            sections: sectionObjects,
            availableStreams: classData.streams || ['Non-Med', 'Med', 'Humanities', 'Commerce'],
          }
        : classData.sections

    try {
      const { error: clsError } = await supabase.from('classes').upsert({
        id,
        name: classData.name,
        grade_level: classData.gradeLevel,
        sections: sectionsPayload,
      })
      if (clsError) {
        console.warn('Failed upserting class to Supabase:', clsError)
      }
    } catch (err) {
      console.warn('Failed inserting/updating class in Supabase:', err)
    }

    // 3. Sync sections in Supabase & Local Cache
    const existingAllSections = getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)
    const existingForClass = existingAllSections.filter((s) => s.className === classData.name)

    // Build desired sections
    const newSections: SchoolSection[] = classData.sections.map((secName) => {
      const existing = existingForClass.find((s) => s.sectionName === secName)
      const secId =
        existing?.id ||
        `sec-${classData.name.toLowerCase().replace(/[^a-z0-9]/g, '')}-${secName.toLowerCase()}`
      const assignedStream = sectionStreamsMap[`${classData.name}-${secName}`] || existing?.stream
      return {
        id: secId,
        className: classData.name,
        sectionName: secName,
        classTeacherName: existing?.classTeacherName,
        classTeacherId: existing?.classTeacherId,
        studentCount: existing?.studentCount ?? 0,
        streams: classData.streams,
        stream: assignedStream,
      }
    })

    // Upsert into Supabase sections
    try {
      for (const s of newSections) {
        await supabase.from('sections').upsert({
          id: s.id,
          class_name: s.className,
          section_name: s.sectionName,
          class_teacher_name: s.classTeacherName || null,
          class_teacher_id: s.classTeacherId || null,
          student_count: s.studentCount ?? 0,
        })
      }

      // Delete sections that were removed/unticked
      const removedSections = existingForClass.filter((s) => !classData.sections.includes(s.sectionName))
      for (const rem of removedSections) {
        await supabase
          .from('sections')
          .delete()
          .eq('class_name', classData.name)
          .eq('section_name', rem.sectionName)
      }
    } catch (err) {
      console.warn('Failed syncing sections in Supabase:', err)
    }

    // 4. Update local storage cache
    const classes = getStored<SchoolClass[]>(CLASSES_KEY, mockClasses)
    const existingIdx = classes.findIndex(
      (c) => c.name.toLowerCase() === classData.name.toLowerCase() || c.id === classData.id
    )
    if (existingIdx !== -1) {
      classes[existingIdx] = classData
    } else {
      classes.push(classData)
    }
    setStored(CLASSES_KEY, classes)

    // Sync sections in local storage
    const remainingSections = existingAllSections.filter((s) => {
      if (s.className !== classData.name) return true
      return classData.sections.includes(s.sectionName)
    })
    newSections.forEach((ns) => {
      const idx = remainingSections.findIndex((s) => s.id === ns.id)
      if (idx !== -1) {
        remainingSections[idx] = { ...remainingSections[idx], ...ns }
      } else {
        remainingSections.push(ns)
      }
    })
    setStored(SECTIONS_KEY, remainingSections)

    return classData
  },

  async addSectionToClass(className: string, sectionName: string): Promise<SchoolSection> {
    const classes = await this.getClasses()
    const targetClass = classes.find((c) => c.name.toLowerCase() === className.toLowerCase())
    const upperSec = sectionName.trim().toUpperCase()

    if (!targetClass) {
      throw new Error(`Class ${className} does not exist. Please create the class first.`)
    }

    if (!targetClass.sections.includes(upperSec)) {
      const updatedSections = [...targetClass.sections, upperSec].sort()
      await this.addClass({
        ...targetClass,
        sections: updatedSections,
      })
    }

    const sections = await this.getSections()
    const found = sections.find((s) => s.className === className && s.sectionName === upperSec)
    return (
      found || {
        id: `sec-${className.toLowerCase().replace(/[^a-z0-9]/g, '')}-${upperSec.toLowerCase()}`,
        className,
        sectionName: upperSec,
        studentCount: 0,
        streams: targetClass.streams,
      }
    )
  },

  async deleteSectionFromClass(className: string, sectionName: string): Promise<void> {
    const classes = await this.getClasses()
    const targetClass = classes.find((c) => c.name.toLowerCase() === className.toLowerCase())
    if (!targetClass) return

    const upperSec = sectionName.trim().toUpperCase()
    const updatedSections = targetClass.sections.filter((s) => s !== upperSec)

    try {
      await supabase
        .from('sections')
        .delete()
        .eq('class_name', className)
        .eq('section_name', upperSec)
    } catch (err) {
      console.warn('Failed deleting section from Supabase sections table:', err)
    }

    const sectionStreamsMap = getStored<Record<string, string>>('drishti_section_streams', {})
    delete sectionStreamsMap[`${className}-${upperSec}`]
    setStored('drishti_section_streams', sectionStreamsMap)

    await this.addClass({
      ...targetClass,
      sections: updatedSections,
    })
  },

  async deleteClass(className: string): Promise<void> {
    try {
      // 1. Delete all sections for this class from Supabase
      await supabase.from('sections').delete().eq('class_name', className)

      // 2. Delete class from Supabase classes table
      await supabase.from('classes').delete().eq('name', className)
    } catch (err) {
      console.warn('Failed deleting class from Supabase:', err)
    }

    // 3. Update localStorage classes
    const classes = getStored<SchoolClass[]>(CLASSES_KEY, mockClasses)
    const updatedClasses = classes.filter((c) => c.name.toLowerCase() !== className.toLowerCase())
    setStored(CLASSES_KEY, updatedClasses)

    // 4. Update localStorage sections
    const sections = getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)
    const updatedSections = sections.filter((s) => s.className.toLowerCase() !== className.toLowerCase())
    setStored(SECTIONS_KEY, updatedSections)

    // 5. Clean up stream caches
    const streamsMap = getStored<Record<string, string[]>>('drishti_class_streams', {})
    delete streamsMap[className]
    setStored('drishti_class_streams', streamsMap)

    const sectionStreamsMap = getStored<Record<string, string>>('drishti_section_streams', {})
    Object.keys(sectionStreamsMap).forEach((key) => {
      if (key.startsWith(`${className}-`)) {
        delete sectionStreamsMap[key]
      }
    })
    setStored('drishti_section_streams', sectionStreamsMap)
  },

  async assignSectionStream(className: string, sectionName: string, stream: string): Promise<void> {
    const classes = await this.getClasses()
    const targetClass = classes.find((c) => c.name.toLowerCase() === className.toLowerCase())
    if (!targetClass) throw new Error(`Class ${className} not found`)

    const upperSec = sectionName.trim().toUpperCase()
    const trimmedStream = stream.trim()

    // 1. Update section stream mapping in storage
    const sectionStreamsMap = getStored<Record<string, string>>('drishti_section_streams', {})
    sectionStreamsMap[`${targetClass.name}-${upperSec}`] = trimmedStream
    setStored('drishti_section_streams', sectionStreamsMap)

    // 2. Update available streams if new stream added
    const currentStreams = targetClass.streams && targetClass.streams.length > 0
      ? [...targetClass.streams]
      : ['Non-Med', 'Med', 'Humanities', 'Commerce']
    if (!currentStreams.includes(trimmedStream)) {
      currentStreams.push(trimmedStream)
    }

    const streamsMap = getStored<Record<string, string[]>>('drishti_class_streams', {})
    streamsMap[targetClass.name] = currentStreams
    setStored('drishti_class_streams', streamsMap)

    // 3. Ensure section is in targetClass.sections
    if (!targetClass.sections.includes(upperSec)) {
      targetClass.sections.push(upperSec)
      targetClass.sections.sort()
    }

    // 4. Update Supabase classes table
    const sectionObjects = targetClass.sections.map((sec) => ({
      name: sec,
      stream: sec === upperSec ? trimmedStream : sectionStreamsMap[`${targetClass.name}-${sec}`] || undefined,
    }))

    try {
      const { error } = await supabase.from('classes').upsert({
        id: targetClass.id,
        name: targetClass.name,
        grade_level: targetClass.gradeLevel,
        sections: {
          sections: sectionObjects,
          availableStreams: currentStreams,
        },
      })
      if (error) {
        console.warn('Failed to assign section stream in Supabase:', error)
      }
    } catch (err) {
      console.warn('Error in assignSectionStream Supabase update:', err)
    }

    // 5. Update local storage sections cache
    const allSections = getStored<SchoolSection[]>(SECTIONS_KEY, mockSections)
    const idx = allSections.findIndex((s) => s.className === targetClass.name && s.sectionName === upperSec)
    if (idx !== -1) {
      allSections[idx].stream = trimmedStream
      allSections[idx].streams = currentStreams
      setStored(SECTIONS_KEY, allSections)
    }

    // 6. Update local storage classes cache
    targetClass.streams = currentStreams
    const classIdx = classes.findIndex((c) => c.id === targetClass.id)
    if (classIdx !== -1) {
      classes[classIdx] = targetClass
      setStored(CLASSES_KEY, classes)
    }
  },

  async addStreamToClass(className: string, streamName: string): Promise<string[]> {
    const classes = await this.getClasses()
    const targetClass = classes.find((c) => c.name.toLowerCase() === className.toLowerCase())
    if (!targetClass) throw new Error(`Class ${className} not found`)

    const trimmed = streamName.trim()
    const currentStreams = targetClass.streams && targetClass.streams.length > 0
      ? [...targetClass.streams]
      : ['Non-Med', 'Med', 'Humanities', 'Commerce']

    if (!currentStreams.includes(trimmed)) {
      currentStreams.push(trimmed)
    }

    const streamsMap = getStored<Record<string, string[]>>('drishti_class_streams', {})
    streamsMap[targetClass.name] = currentStreams
    setStored('drishti_class_streams', streamsMap)

    const sectionStreamsMap = getStored<Record<string, string>>('drishti_section_streams', {})
    const sectionObjects = targetClass.sections.map((sec) => ({
      name: sec,
      stream: sectionStreamsMap[`${targetClass.name}-${sec}`] || undefined,
    }))

    try {
      await supabase.from('classes').upsert({
        id: targetClass.id,
        name: targetClass.name,
        grade_level: targetClass.gradeLevel,
        sections: {
          sections: sectionObjects,
          availableStreams: currentStreams,
        },
      })
    } catch (err) {
      console.warn('Failed adding stream to class in Supabase:', err)
    }

    targetClass.streams = currentStreams
    const classIdx = classes.findIndex((c) => c.id === targetClass.id)
    if (classIdx !== -1) {
      classes[classIdx] = targetClass
      setStored(CLASSES_KEY, classes)
    }

    return currentStreams
  },
}
