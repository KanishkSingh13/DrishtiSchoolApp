import { create } from 'zustand'
import { User, Role, TeacherPermissions } from '../types'
import { authService, mockUsers } from '../services/authService'

const STORAGE_KEY = 'drishti_current_user'

const getStoredUser = (): User | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      const parsed = JSON.parse(data) as User
      if (parsed && parsed.id && parsed.role) {
        return parsed
      }
    }
  } catch (err) {
    console.warn('Failed parsing saved user session:', err)
  }
  return null
}

const initialUser = getStoredUser()

interface AuthState {
  user: User | null
  role: Role | null
  isAuthenticated: boolean
  isLoading: boolean
  activeClassSection: { className: string; section: string } | null
  setUser: (user: User | null) => void
  setRole: (role: Role) => void
  login: (loginId: string, password: string, role?: Role) => Promise<User>
  quickLoginAs: (userKey: 'student1' | 'teacher1' | 'teacher2' | 'admin1') => Promise<User>
  logout: () => Promise<void>
  updateTeacherPermissions: (permissions: TeacherPermissions) => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initialUser,
  role: initialUser ? initialUser.role : null,
  isAuthenticated: !!initialUser,
  isLoading: false,
  activeClassSection:
    initialUser?.role === 'STUDENT'
      ? {
          className: initialUser.studentDetails?.className || 'Class X',
          section: initialUser.studentDetails?.section || 'A',
        }
      : initialUser?.teacherDetails?.classTeacherOf
      ? initialUser.teacherDetails.classTeacherOf
      : initialUser?.teacherDetails?.subjectAssignments?.[0]
      ? {
          className: initialUser.teacherDetails.subjectAssignments[0].className,
          section: initialUser.teacherDetails.subjectAssignments[0].section,
        }
      : null,

  setUser: (user) =>
    set({
      user,
      role: user?.role || null,
      isAuthenticated: !!user,
      activeClassSection:
        user?.role === 'STUDENT'
          ? {
              className: user.studentDetails?.className || 'Class X',
              section: user.studentDetails?.section || 'A',
            }
          : user?.teacherDetails?.classTeacherOf
          ? user.teacherDetails.classTeacherOf
          : user?.teacherDetails?.subjectAssignments?.[0]
          ? {
              className: user.teacherDetails.subjectAssignments[0].className,
              section: user.teacherDetails.subjectAssignments[0].section,
            }
          : null,
    }),

  setRole: (role) => {
    const { user } = get()
    if (user) {
      set({ role, user: { ...user, role } })
    }
  },

  login: async (loginId, password, role) => {
    set({ isLoading: true })
    try {
      const user = await authService.login(loginId, password, role)
      set({
        user,
        role: user.role,
        isAuthenticated: true,
        isLoading: false,
        activeClassSection:
          user.role === 'STUDENT'
            ? {
                className: user.studentDetails?.className || 'Class X',
                section: user.studentDetails?.section || 'A',
              }
            : user.teacherDetails?.classTeacherOf
            ? user.teacherDetails.classTeacherOf
            : user.teacherDetails?.subjectAssignments?.[0]
            ? {
                className: user.teacherDetails.subjectAssignments[0].className,
                section: user.teacherDetails.subjectAssignments[0].section,
              }
            : null,
      })
      return user
    } finally {
      set({ isLoading: false })
    }
  },

  quickLoginAs: async (userKey) => {
    set({ isLoading: true })
    try {
      const user = mockUsers[userKey]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
      set({
        user,
        role: user.role,
        isAuthenticated: true,
        isLoading: false,
        activeClassSection:
          user.role === 'STUDENT'
            ? { className: 'Class X', section: 'A' }
            : user.teacherDetails?.classTeacherOf
            ? user.teacherDetails.classTeacherOf
            : { className: 'Class X', section: 'A' },
      })
      return user
    } finally {
      set({ isLoading: false })
    }
  },

  logout: async () => {
    set({ isLoading: true })
    try {
      await authService.logout()
    } finally {
      localStorage.removeItem(STORAGE_KEY)
      set({
        user: null,
        role: null,
        isAuthenticated: false,
        isLoading: false,
        activeClassSection: null,
      })
    }
  },

  updateTeacherPermissions: (permissions) => {
    const { user } = get()
    if (user && user.role === 'TEACHER') {
      const updatedUser: User = {
        ...user,
        permissions,
        teacherDetails: user.teacherDetails ? { ...user.teacherDetails, permissions } : undefined,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser))
      set({ user: updatedUser })
    }
  },
}))
