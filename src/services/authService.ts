import { User, Role } from '../types'
import { mockStudents } from '../data/mock/students'
import { mockTeachers } from '../data/mock/teachers'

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
    // Simulate slight network delay
    await new Promise((resolve) => setTimeout(resolve, 250))

    const cleanId = loginId.trim().toLowerCase()
    const user = mockUsers[cleanId]

    if (!user) {
      // Fallback: auto-match demo login by role if user typed standard username
      if (role === 'STUDENT') return mockUsers['student1']
      if (role === 'TEACHER') return mockUsers['teacher1']
      if (role === 'ADMIN') return mockUsers['admin1']
      throw new Error('Invalid login credentials. Please use one of the demo accounts.')
    }

    if (role && user.role !== role) {
      throw new Error(`Account ${loginId} is not registered as a ${role}.`)
    }

    // Save session in localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    return user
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
    // Default to student1 for initial instant load demo
    return mockUsers['student1']
  },

  async logout(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 150))
    localStorage.removeItem(STORAGE_KEY)
  },
}
