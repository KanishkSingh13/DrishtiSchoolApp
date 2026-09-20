import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { MainLayout } from '../layouts/MainLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { useAuthStore } from '../store/useAuthStore'

// Auth Pages
import { LoginPage } from '../pages/auth/LoginPage'
import { AccessDeniedPage } from '../pages/auth/AccessDeniedPage'
import { NotFoundPage } from '../pages/auth/NotFoundPage'

// Student Pages
import { StudentDashboard } from '../pages/student/StudentDashboard'
import { StudentAttendance } from '../pages/student/StudentAttendance'
import { StudentNotices } from '../pages/student/StudentNotices'
import { StudentAssignments } from '../pages/student/StudentAssignments'
import { StudentExams } from '../pages/student/StudentExams'
import { StudentHomework } from '../pages/student/StudentHomework'
import { StudentProfile } from '../pages/student/StudentProfile'

// Teacher Pages
import { TeacherDashboard } from '../pages/teacher/TeacherDashboard'
import { TeacherClasses } from '../pages/teacher/TeacherClasses'
import { TeacherAttendance } from '../pages/teacher/TeacherAttendance'
import { TeacherAssignments } from '../pages/teacher/TeacherAssignments'
import { TeacherExamMarks } from '../pages/teacher/TeacherExamMarks'
import { TeacherNotices } from '../pages/teacher/TeacherNotices'
import { TeacherHomework } from '../pages/teacher/TeacherHomework'
import { TeacherProfile } from '../pages/teacher/TeacherProfile'

// Admin Pages
import { AdminDashboard } from '../pages/admin/AdminDashboard'
import { StudentManagement } from '../pages/admin/StudentManagement'
import { TeacherManagement } from '../pages/admin/TeacherManagement'
import { ClassSectionManagement } from '../pages/admin/ClassSectionManagement'
import { PermissionManagement } from '../pages/admin/PermissionManagement'
import { NoticeManagement } from '../pages/admin/NoticeManagement'
import { AdminAttendanceExams } from '../pages/admin/AdminAttendanceExams'
import { AdminSettings } from '../pages/admin/AdminSettings'

const RootRedirect: React.FC = () => {
  const { isAuthenticated, role } = useAuthStore()

  if (!isAuthenticated || !role) {
    return <Navigate to="/login" replace />
  }

  if (role === 'STUDENT') return <Navigate to="/student/dashboard" replace />
  if (role === 'TEACHER') return <Navigate to="/teacher/dashboard" replace />
  if (role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />

  return <Navigate to="/login" replace />
}

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Login Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Root redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Student Module Protected Routes */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['STUDENT']}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/student/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="attendance" element={<StudentAttendance />} />
        <Route path="notices" element={<StudentNotices />} />
        <Route path="assignments" element={<StudentAssignments />} />
        <Route path="exams" element={<StudentExams />} />
        <Route path="homework" element={<StudentHomework />} />
        <Route path="profile" element={<StudentProfile />} />
      </Route>

      {/* Teacher Module Protected Routes */}
      <Route
        path="/teacher"
        element={
          <ProtectedRoute allowedRoles={['TEACHER']}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/teacher/dashboard" replace />} />
        <Route path="dashboard" element={<TeacherDashboard />} />
        <Route path="classes" element={<TeacherClasses />} />
        <Route path="attendance" element={<TeacherAttendance />} />
        <Route path="assignments" element={<TeacherAssignments />} />
        <Route path="exams" element={<TeacherExamMarks />} />
        <Route path="notices" element={<TeacherNotices />} />
        <Route path="homework" element={<TeacherHomework />} />
        <Route path="profile" element={<TeacherProfile />} />
      </Route>

      {/* Admin Module Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="teachers" element={<TeacherManagement />} />
        <Route path="classes" element={<ClassSectionManagement />} />
        <Route path="sections" element={<ClassSectionManagement />} />
        <Route path="subjects" element={<ClassSectionManagement />} />
        <Route path="assignments" element={<TeacherAssignments />} />
        <Route path="attendance" element={<AdminAttendanceExams />} />
        <Route path="exams" element={<AdminAttendanceExams />} />
        <Route path="homework" element={<StudentHomework />} />
        <Route path="notices" element={<NoticeManagement />} />
        <Route path="permissions" element={<PermissionManagement />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Status Routes */}
      <Route path="/403" element={<AccessDeniedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
