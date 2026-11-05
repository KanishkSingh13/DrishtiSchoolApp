import { User, Role } from '../types'
import { mockStudents } from '../data/mock/students'
import { mockTeachers } from '../data/mock/teachers'
import { supabase } from '../lib/supabase'

const STORAGE_KEY = 'drishti_current_user'

export const mockUsers: Record<string, User> = {
  // 1. Student Demo Account
  'student1': {
    id: 'usr-student-1',
    loginId: 'student1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@student.drishti.edu.in',
    phone: '+91 98765 43210',
    role: 'STUDENT',
    avatar: mockStudents[0].avatar,
    studentDetails: mockStudents[0],
  },
  // 2. Class Teacher Demo Account (Full Permissions)
  'teacher1': {
    id: 'usr-teacher-1',
    loginId: 'teacher1',
    name: 'Ms. Anita Sharma',
    email: 'anita.sharma@drishti.edu.in',
    phone: '+91 98111 22334',
    role: 'TEACHER',
    avatar: mockTeachers[0].avatar,
    permissions: mockTeachers[0].permissions,
    teacherDetails: mockTeachers[0],
  },
  // 3. Subject Teacher Demo Account (Restricted Permissions)
  'teacher2': {
    id: 'usr-teacher-2',
    loginId: 'teacher2',
    name: 'Mr. Rajesh Gupta',
    email: 'rajesh.gupta@drishti.edu.in',
    phone: '+91 98222 33445',
    role: 'TEACHER',
    avatar: mockTeachers[1].avatar,
    permissions: mockTeachers[1].permissions,
    teacherDetails: mockTeachers[1],
  },
  // 4. Admin Demo Account
  'admin1': {
    id: 'usr-admin-1',
    loginId: 'admin1',
    name: 'Dr. Sunita Rao',
    email: 'principal@drishti.edu.in',
    phone: '+91 98999 11223',
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=150&auto=format&fit=crop&q=80',
  },
}

export const authService = {
  async login(loginId: string, password: string, role?: Role): Promise<User> {
    const cleanId = loginId.trim().toLowerCase()

    // ── Step 1: Try Supabase (live database) ──────────────────────────────
    let supabaseReachable = false
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('login_id', cleanId)
        .maybeSingle()

      // If Supabase responded (even with null profile), mark it as reachable
      supabaseReachable = true

      if (error) {
        // Real DB error — don't silently ignore, but still allow demo fallback
        console.warn('Supabase DB error during login:', error.message)
        supabaseReachable = false
      }

      if (supabaseReachable && !profile) {
        // Supabase is online but this login_id doesn't exist → account was deleted or never created
        throw new Error(`No account found for "${loginId}". Please contact your school administrator.`)
      }

      if (profile) {
        // Password check
        if (profile.password && profile.password !== password) {
          throw new Error('Incorrect password. Please check your credentials.')
        }

        // Role check
        if (role && profile.role !== role) {
          throw new Error(
            `This account is registered as ${profile.role}. Please select the correct role tab.`
          )
        }

        // Fetch linked student/teacher details
        let studentDetails
        let teacherDetails

        if (profile.role === 'STUDENT') {
          const { data: student } = await supabase
            .from('students')
            .select('*')
            .eq('user_id', profile.id)
            .maybeSingle()
          studentDetails = student || mockStudents[0]
        } else if (profile.role === 'TEACHER') {
          let { data: teacher } = await supabase
            .from('teachers')
            .select('*')
            .eq('user_id', profile.id)
            .maybeSingle()

          if (!teacher && profile.email) {
            const { data: byEmail } = await supabase
              .from('teachers')
              .select('*')
              .ilike('email', profile.email)
              .maybeSingle()
            teacher = byEmail
          }

          if (teacher) {
            const isCT = Boolean(teacher.is_class_teacher ?? teacher.isClassTeacher)
            const ctOf = teacher.class_teacher_of || teacher.classTeacherOf || undefined
            let subAssigns = Array.isArray(teacher.subject_assignments)
              ? teacher.subject_assignments
              : Array.isArray(teacher.subjectAssignments)
              ? teacher.subjectAssignments
              : []

            if (isCT && ctOf) {
              const alreadyHas = subAssigns.some(
                (sa: any) => sa.className === ctOf.className && sa.section === ctOf.section
              )
              if (!alreadyHas) {
                const defaultSub = subAssigns[0]?.subject || 'Class In-Charge'
                subAssigns = [{ subject: defaultSub, className: ctOf.className, section: ctOf.section }, ...subAssigns]
              }
            }

            teacherDetails = {
              id: teacher.id,
              teacherId: teacher.teacher_id || teacher.teacherId || 'TCH-001',
              name: teacher.name || profile.name,
              email: teacher.email || profile.email,
              phone: teacher.phone || profile.phone,
              isClassTeacher: isCT,
              classTeacherOf: ctOf,
              subjectAssignments: subAssigns,
              avatar: teacher.avatar || profile.avatar,
              status: (teacher.status as any) || 'Active',
              permissions: teacher.permissions || profile.permissions || {
                canMarkAttendance: isCT,
                canUploadAssignment: true,
                canUploadExamMarks: true,
                canUploadHomework: isCT,
                canPublishNotice: isCT,
              },
            }
          } else {
            teacherDetails = {
              id: profile.id,
              teacherId: profile.login_id || 'TCH-001',
              name: profile.name,
              email: profile.email || '',
              phone: profile.phone || '',
              isClassTeacher: false,
              subjectAssignments: [],
              avatar: profile.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
              status: 'Active' as const,
              permissions: profile.permissions || {
                canMarkAttendance: false,
                canUploadAssignment: true,
                canUploadExamMarks: true,
                canUploadHomework: false,
                canPublishNotice: false,
              },
            }
          }
        }

        const user: User = {
          id: profile.id,
          loginId: profile.login_id,
          name: profile.name,
          email: profile.email || undefined,
          phone: profile.phone || undefined,
          role: profile.role as Role,
          avatar: profile.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
          permissions: profile.permissions || undefined,
          studentDetails,
          teacherDetails,
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
        return user
      }
    } catch (err: any) {
      // Re-throw errors that came from our own logic above (wrong password, deleted account, role mismatch)
      // Only fall through to mock users if Supabase itself was unreachable (network/config error)
      if (supabaseReachable) {
        throw err
      }
      console.warn('Supabase unreachable, falling back to demo credentials:', err?.message)
    }

    // ── Step 2: Demo fallback (only when Supabase is offline / unconfigured) ──
    await new Promise((resolve) => setTimeout(resolve, 200))
    const demoUser = mockUsers[cleanId]

    if (!demoUser) {
      throw new Error('Invalid login ID or password.')
    }

    if (role && demoUser.role !== role) {
      throw new Error(`This account is not registered as a ${role}.`)
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoUser))
    return demoUser
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (data) {
        return JSON.parse(data) as User
      }
    } catch {
      // ignore parsing error
    }
    // No session → return null so the app redirects to the login page
    return null
  },

  async logout(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 150))
    localStorage.removeItem(STORAGE_KEY)
  },
}
