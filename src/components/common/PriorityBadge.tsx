import React from 'react'
import { AlertTriangle, AlertCircle, Info } from 'lucide-react'
import { cn } from '../../lib/utils'
import { NoticePriority } from '../../types'

interface PriorityBadgeProps {
  priority: NoticePriority
  className?: string
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className }) => {
  switch (priority) {
    case 'URGENT':
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-800 border border-rose-200',
            className
          )}
        >
          <AlertCircle className="h-3 w-3 text-rose-600 shrink-0" />
          <span>Urgent</span>
        </span>
      )
    case 'IMPORTANT':
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200',
            className
          )}
        >
          <AlertTriangle className="h-3 w-3 text-amber-600 shrink-0" />
          <span>Important</span>
        </span>
      )
    case 'NORMAL':
    default:
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 border border-slate-200',
            className
          )}
        >
          <Info className="h-3 w-3 text-slate-500 shrink-0" />
          <span>General</span>
        </span>
      )
  }
}
