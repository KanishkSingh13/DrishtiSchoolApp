import React, { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/useAuthStore'
import {
  LayoutDashboard,
  CalendarCheck,
  BookOpen,
  FileText,
  Award,
  Bell,
  User,
  Users,
  ShieldCheck,
  Layers,
  MoreHorizontal,
  ChevronRight,
  School,
  Settings,
} from 'lucide-react'
import { Modal } from '../ui/Modal'
import { cn } from '../../lib/utils'

export const MobileBottomNav: React.FC = () => {
  const { role, user } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [isMoreOpen, setIsMoreOpen] = useState(false)

  if (!role) return null

  // Student Nav Items
  const studentPrimary = [
    { label: 'Home', path: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Attendance', path: '/student/attendance', icon: CalendarCheck },
    { label: 'Homework', path: '/student/homework', icon: BookOpen },
    { label: 'Assignments', path: '/student/assignments', icon: FileText },
  ]
  const studentSecondary = [
    { label: 'Examinations & Results', path: '/student/exams', icon: Award },
    { label: 'Circulars & Notices', path: '/student/notices', icon: Bell },
    { label: 'Student Profile', path: '/student/profile', icon: User },
  ]

  // Teacher Nav Items (Permission-checked)
  const canMarkAttn = user?.permissions?.canMarkAttendance ?? true
  const canHomework = user?.permissions?.canUploadHomework ?? true
  const canNotices = user?.permissions?.canPublishNotice ?? true

  const teacherPrimary = [
    { label: 'Home', path: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'Classes', path: '/teacher/classes', icon: Users },
    ...(canMarkAttn ? [{ label: 'Attendance', path: '/teacher/attendance', icon: CalendarCheck }] : []),
    { label: 'Assignments', path: '/teacher/assignments', icon: FileText },
  ]
  const teacherSecondary = [
    { label: 'Exam Marks Entry', path: '/teacher/exams', icon: Award },
    ...(canHomework ? [{ label: 'Upload Daily Homework', path: '/teacher/homework', icon: BookOpen }] : []),
    ...(canNotices ? [{ label: 'Publish Notices', path: '/teacher/notices', icon: Bell }] : []),
    { label: 'Teacher Profile', path: '/teacher/profile', icon: User },
  ]

  // Admin Nav Items
  const adminPrimary = [
    { label: 'Home', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Students', path: '/admin/students', icon: Users },
    { label: 'Teachers', path: '/admin/teachers', icon: School },
    { label: 'Classes', path: '/admin/classes', icon: Layers },
  ]
  const adminSecondary = [
    { label: 'Permissions Matrix', path: '/admin/permissions', icon: ShieldCheck },
    { label: 'Notices Hub', path: '/admin/notices', icon: Bell },
    { label: 'Attendance & Exams Oversight', path: '/admin/attendance', icon: CalendarCheck },
    { label: 'School Settings', path: '/admin/settings', icon: Settings },
  ]

  const primaryItems =
    role === 'STUDENT' ? studentPrimary : role === 'TEACHER' ? teacherPrimary : adminPrimary
  const secondaryItems =
    role === 'STUDENT' ? studentSecondary : role === 'TEACHER' ? teacherSecondary : adminSecondary

  const isMoreActive = secondaryItems.some((item) => location.pathname === item.path)

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden border-t border-slate-200/90 bg-white/95 backdrop-blur-lg pb-safe">
        <div className="flex h-16 items-center justify-around px-2">
          {primaryItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  'flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all rounded-xl touch-press min-h-[44px]',
                  isActive ? 'text-brand-500 font-extrabold' : 'text-slate-500 hover:text-slate-800 font-medium'
                )}
              >
                <div className="relative">
                  <Icon className={cn('h-5 w-5', isActive && 'stroke-[2.5px] text-brand-500')} />
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-brand-500" />
                  )}
                </div>
                <span className="text-[10px] mt-1 tracking-tight truncate max-w-[64px]">{item.label}</span>
              </NavLink>
            )
          })}

          {/* More Menu Trigger */}
          <button
            onClick={() => setIsMoreOpen(true)}
            className={cn(
              'flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all rounded-xl touch-press min-h-[44px]',
              isMoreActive ? 'text-brand-500 font-extrabold' : 'text-slate-500 hover:text-slate-800 font-medium'
            )}
          >
            <div className="relative">
              <MoreHorizontal className={cn('h-5 w-5', isMoreActive && 'stroke-[2.5px] text-brand-500')} />
              {isMoreActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-brand-500" />
              )}
            </div>
            <span className="text-[10px] mt-1 tracking-tight">More</span>
          </button>
        </div>
      </nav>

      {/* More Options Modal / Bottom Sheet */}
      <Modal
        isOpen={isMoreOpen}
        onClose={() => setIsMoreOpen(false)}
        title="More Sections"
        description={`${role.toLowerCase()} navigation options`}
      >
        <div className="divide-y divide-slate-100 py-1">
          {secondaryItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path

            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path)
                  setIsMoreOpen(false)
                }}
                className={cn(
                  'w-full flex items-center justify-between p-3.5 rounded-xl text-left transition-colors min-h-[48px]',
                  isActive ? 'bg-brand-50 text-brand-600 font-bold' : 'hover:bg-slate-50 text-slate-800 font-medium'
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-xl',
                      isActive ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-sm">{item.label}</span>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
            )
          })}
        </div>
      </Modal>
    </>
  )
}
