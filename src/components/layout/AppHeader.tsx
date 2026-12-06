import React, { useState, useEffect } from 'react'
import { useAuthStore } from '../../store/useAuthStore'
import { Bell, LogOut, ChevronDown, Check, UserCheck } from 'lucide-react'
import drishtiLogo from '../../assets/drishti-logo.png'
import { useNavigate } from 'react-router-dom'
import { noticeService } from '../../services/noticeService'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { Notice } from '../../types'

export const AppHeader: React.FC = () => {
  const { user, role, logout, quickLoginAs } = useAuthStore()
  const navigate = useNavigate()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false)
  const [notices, setNotices] = useState<Notice[]>([])

  useEffect(() => {
    noticeService.getNotices().then(setNotices).catch(() => {})
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const roleColors = {
    STUDENT: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    TEACHER: 'bg-brand-50 text-brand-700 border-brand-200',
    ADMIN: 'bg-orange-50 text-orange-700 border-orange-200',
  }

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Left: Brand Logo & School Title */}
        <div className="flex items-center gap-3">
          <img
            src={drishtiLogo}
            alt="Drishti School Logo"
            className="h-10 w-10 shrink-0 object-contain"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold text-slate-900 tracking-tight">Drishti School</span>
              <span className="hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                Portal
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-400 truncate max-w-[170px] sm:max-w-none">
              Learning to Excel
            </p>
          </div>
        </div>

        {/* Right: Quick Switcher, Notification Bell & User Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Demo Role Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowRoleSwitcher(!showRoleSwitcher)
                setShowNotifications(false)
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
              title="Switch demo account"
            >
              <UserCheck className="h-3.5 w-3.5 text-brand-500" />
              <span className="hidden md:inline font-semibold text-slate-500">Demo Role:</span>
              <span className="text-brand-600 font-extrabold">{role}</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {showRoleSwitcher && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50 animate-fade-in">
                <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Switch Demo Account
                </div>
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      quickLoginAs('student1')
                      navigate('/student/dashboard')
                      setShowRoleSwitcher(false)
                    }}
                    className="w-full flex items-center justify-between p-2 rounded-xl text-left hover:bg-slate-50 text-xs transition-colors"
                  >
                    <div>
                      <p className="font-bold text-slate-900">Aarav Sharma</p>
                      <p className="text-slate-500 text-[11px]">Student • Class X-A</p>
                    </div>
                    {role === 'STUDENT' && <Check className="h-4 w-4 text-brand-500" />}
                  </button>

                  <button
                    onClick={() => {
                      quickLoginAs('teacher1')
                      navigate('/teacher/dashboard')
                      setShowRoleSwitcher(false)
                    }}
                    className="w-full flex items-center justify-between p-2 rounded-xl text-left hover:bg-slate-50 text-xs transition-colors"
                  >
                    <div>
                      <p className="font-bold text-slate-900">Ms. Anita Sharma</p>
                      <p className="text-slate-500 text-[11px]">Class Teacher (Full access)</p>
                    </div>
                    {user?.loginId === 'teacher1' && <Check className="h-4 w-4 text-brand-500" />}
                  </button>

                  <button
                    onClick={() => {
                      quickLoginAs('teacher2')
                      navigate('/teacher/dashboard')
                      setShowRoleSwitcher(false)
                    }}
                    className="w-full flex items-center justify-between p-2 rounded-xl text-left hover:bg-slate-50 text-xs transition-colors"
                  >
                    <div>
                      <p className="font-bold text-slate-900">Mr. Rajesh Gupta</p>
                      <p className="text-slate-500 text-[11px]">Subject Teacher (Partial access)</p>
                    </div>
                    {user?.loginId === 'teacher2' && <Check className="h-4 w-4 text-brand-500" />}
                  </button>

                  <button
                    onClick={() => {
                      quickLoginAs('admin1')
                      navigate('/admin/dashboard')
                      setShowRoleSwitcher(false)
                    }}
                    className="w-full flex items-center justify-between p-2 rounded-xl text-left hover:bg-slate-50 text-xs transition-colors"
                  >
                    <div>
                      <p className="font-bold text-slate-900">Dr. Sunita Rao</p>
                      <p className="text-slate-500 text-[11px]">Principal / Super Admin</p>
                    </div>
                    {role === 'ADMIN' && <Check className="h-4 w-4 text-brand-500" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => {
                const next = !showNotifications
                setShowNotifications(next)
                setShowRoleSwitcher(false)
                if (next) {
                  noticeService.getNotices().then(setNotices).catch(() => {})
                }
              }}
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
              </span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl z-50 animate-fade-in space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-sm font-bold text-slate-900">Recent Notices & Alerts</h4>
                  <span className="text-[11px] font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
                    {notices.length} New
                  </span>
                </div>
                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto space-y-2">
                  {notices.slice(0, 3).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        setShowNotifications(false)
                        navigate(`/${role?.toLowerCase()}/notices`)
                      }}
                      className="pt-2 pb-1 cursor-pointer hover:bg-slate-50 p-1.5 rounded-xl transition-colors"
                    >
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">{n.title}</p>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{n.description}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">{formatDateDDMMYYYY(n.publishedDate)}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => {
                    setShowNotifications(false)
                    navigate(`/${role?.toLowerCase()}/notices`)
                  }}
                  className="w-full text-center text-xs font-bold text-brand-600 hover:text-brand-700 pt-1"
                >
                  View All Notices
                </button>
              </div>
            )}
          </div>

          {/* User Profile Info & Logout */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-9 w-9 rounded-xl object-cover border border-slate-200"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-brand-700 font-bold text-xs">
                {user?.name?.[0] || 'U'}
              </div>
            )}

            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-slate-900 truncate max-w-[120px]">{user?.name}</p>
              <span
                className={`inline-block text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded-md border ${
                  role ? roleColors[role] : ''
                }`}
              >
                {role}
              </span>
            </div>

            <button
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
