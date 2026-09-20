import React from 'react'
import { CheckCircle2, XCircle, Clock, AlertCircle, CalendarCheck, HelpCircle } from 'lucide-react'
import { cn } from '../../lib/utils'
import { AttendanceStatus, AssignmentStatus, EnrollmentStatus } from '../../types'

interface StatusBadgeProps {
  type: 'attendance' | 'assignment' | 'enrollment'
  status: AttendanceStatus | AssignmentStatus | EnrollmentStatus | string
  className?: string
  size?: 'sm' | 'md'
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, status, className, size = 'sm' }) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs gap-1' : 'px-2.5 py-1 text-sm gap-1.5'

  // 1. Attendance
  if (type === 'attendance') {
    switch (status) {
      case 'PRESENT':
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60', sizeClasses, className)}>
            <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
            <span>Present</span>
          </span>
        )
      case 'ABSENT':
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-rose-50 text-rose-700 border border-rose-200/60', sizeClasses, className)}>
            <XCircle className="h-3 w-3 text-rose-600 shrink-0" />
            <span>Absent</span>
          </span>
        )
      case 'LEAVE':
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-amber-50 text-amber-800 border border-amber-200/60', sizeClasses, className)}>
            <span className="font-bold text-[11px] leading-none shrink-0">L</span>
            <span>Leave</span>
          </span>
        )
      case 'HOLIDAY':
      default:
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-slate-100 text-slate-600 border border-slate-200', sizeClasses, className)}>
            <CalendarCheck className="h-3 w-3 text-slate-500 shrink-0" />
            <span>Holiday</span>
          </span>
        )
    }
  }

  // 2. Assignment
  if (type === 'assignment') {
    switch (status) {
      case 'PENDING':
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200/60', sizeClasses, className)}>
            <Clock className="h-3 w-3 text-amber-600 shrink-0" />
            <span>Pending</span>
          </span>
        )
      case 'SUBMITTED':
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-sky-50 text-sky-700 border border-sky-200/60', sizeClasses, className)}>
            <CheckCircle2 className="h-3 w-3 text-sky-600 shrink-0" />
            <span>Submitted</span>
          </span>
        )
      case 'OVERDUE':
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-rose-50 text-rose-700 border border-rose-200/60', sizeClasses, className)}>
            <AlertCircle className="h-3 w-3 text-rose-600 shrink-0" />
            <span>Overdue</span>
          </span>
        )
      case 'COMPLETED':
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60', sizeClasses, className)}>
            <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
            <span>Completed</span>
          </span>
        )
    }
  }

  // 3. Enrollment
  if (type === 'enrollment') {
    switch (status) {
      case 'APPLIED':
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60', sizeClasses, className)}>
            <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
            <span>Applied</span>
          </span>
        )
      case 'CLOSED':
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-slate-100 text-slate-500 border border-slate-200', sizeClasses, className)}>
            <XCircle className="h-3 w-3 text-slate-400 shrink-0" />
            <span>Closed</span>
          </span>
        )
      default:
        return (
          <span className={cn('inline-flex items-center font-medium rounded-full bg-slate-100 text-slate-600 border border-slate-200', sizeClasses, className)}>
            <HelpCircle className="h-3 w-3 text-slate-500 shrink-0" />
            <span>Open</span>
          </span>
        )
    }
  }

  return null
}
