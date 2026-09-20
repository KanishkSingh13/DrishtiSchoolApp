import React from 'react'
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
  School,
  LogOut,
  Settings,
  ChevronRight,
} from 'lucide-react'
import { cn } from '../../lib/utils'

export const DesktopSidebar: React.FC = () => {
  const { user, role, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()

  if (!role) return null

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  // Teacher permissions
  const canMarkAttn = user?.permissions?.canMarkAttendance ?? true
  const canHomework = user?.permissions?.canUploadHomework ?? true
  const canNotices = user?.permissions?.canPublishNotice ?? true

  const studentLinks = [
    { label: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Attendance', path: '/student/attendance', icon: CalendarCheck },
    { label: 'Daily Homework', path: '/student/homework', icon: BookOpen },
    { label: 'Assignments', path: '/student/assignments', icon: FileText },
    { label: 'Exams & Results', path: '/student/exams', icon: Award },
    { label: 'Notices & Events', path: '/student/notices', icon: Bell },
    { label: 'My Profile', path: '/student/profile', icon: User },
  ]

  const teacherLinks = [
    { label: 'Dashboard', path: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'My Classes', path: '/teacher/classes', icon: Users },
    ...(canMarkAttn ? [{ label: 'Mark Attendance', path: '/teacher/attendance', icon: CalendarCheck }] : []),
    { label: 'Assignments', path: '/teacher/assignments', icon: FileText },
    { label: 'Exam Marks Entry', path: '/teacher/exams', icon: Award },
    ...(canHomework ? [{ label: 'Upload Homework', path: '/teacher/homework', icon: BookOpen }] : []),
    ...(canNotices ? [{ label: 'Publish Notices', path: '/teacher/notices', icon: Bell }] : []),
    { label: 'Teacher Profile', path: '/teacher/profile', icon: User },
  ]

  const adminLinks = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Student Management', path: '/admin/students', icon: Users },
    { label: 'Teacher Management', path: '/admin/teachers', icon: School },
    { label: 'Classes & Sections', path: '/admin/classes', icon: Layers },
    { label: 'Permissions Matrix', path: '/admin/permissions', icon: ShieldCheck },
    { label: 'Notice Management', path: '/admin/notices', icon: Bell },
    { label: 'Attendance & Exams', path: '/admin/attendance', icon: CalendarCheck },
    { label: 'School Settings', path: '/admin/settings', icon: Settings },
  ]

  const navLinks = role === 'STUDENT' ? studentLinks : role === 'TEACHER' ? teacherLinks : adminLinks

  return (
    <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200/80 bg-white min-h-screen shrink-0 sticky top-0 h-screen overflow-y-auto">
      {/* Brand Header */}
      <div className="flex items-center gap-3 p-5 border-b border-slate-100">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-sm shadow-brand-500/20">
          <School className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-base font-extrabold text-slate-900 tracking-tight">Drishti</span>
            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-brand-50 text-brand-700 border border-brand-200/50">
              v2.0
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium truncate">Drishti Vidya Mandir</p>
        </div>
      </div>

      {/* Role Indicator Banner */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/60">
          <div className="flex items-center gap-2.5 min-w-0">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-xl object-cover border border-slate-200" />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-brand-700 font-bold text-xs">
                {user?.name?.[0] || 'U'}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-brand-600">{role}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-3 py-3 space-y-1">
        <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Main Navigation
        </p>

        {navLinks.map((link) => {
          const Icon = link.icon
          const isActive = location.pathname === link.path

          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={cn(
                'flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all group',
                isActive
                  ? 'bg-brand-50 text-brand-600 font-bold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    'h-4 w-4 transition-colors',
                    isActive ? 'text-brand-500 stroke-[2.5px]' : 'text-slate-400 group-hover:text-slate-600'
                  )}
                />
                <span>{link.label}</span>
              </div>
              {isActive && <ChevronRight className="h-4 w-4 text-brand-500" />}
            </NavLink>
          )
        })}
      </div>

      {/* Bottom Logout Action */}
      <div className="p-3 border-t border-slate-100">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
