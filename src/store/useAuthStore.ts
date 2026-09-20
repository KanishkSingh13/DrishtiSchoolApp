import { create } from 'zustand'
import { User, Role, TeacherPermissions } from '../types'
import { authService, mockUsers } from '../services/authService'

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
  user: mockUsers['student1'], // Start with student demo for instant display
  role: 'STUDENT',
  isAuthenticated: true,
  isLoading: false,
  activeClassSection: { className: 'Class X', section: 'A' },

  setUser: (user) => set({ user, role: user?.role || null, isAuthenticated: !!user }),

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
            ? { className: user.studentDetails?.className || 'Class X', section: user.studentDetails?.section || 'A' }
            : user.teacherDetails?.classTeacherOf
            ? user.teacherDetails.classTeacherOf
            : { className: 'Class X', section: 'A' },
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
      localStorage.setItem('drishti_current_user', JSON.stringify(user))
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
    await authService.logout()
    set({ user: null, role: null, isAuthenticated: false, isLoading: false })
  },

  updateTeacherPermissions: (permissions) => {
    const { user } = get()
    if (user && user.role === 'TEACHER') {
      const updatedUser: User = {
        ...user,
        permissions,
        teacherDetails: user.teacherDetails ? { ...user.teacherDetails, permissions } : undefined,
      }
      localStorage.setItem('drishti_current_user', JSON.stringify(updatedUser))
      set({ user: updatedUser })
    }
  },
}))
