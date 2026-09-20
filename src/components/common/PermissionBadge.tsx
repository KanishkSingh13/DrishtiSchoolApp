import React from 'react'
import { Check, X } from 'lucide-react'
import { cn } from '../../lib/utils'

interface PermissionBadgeProps {
  label: string
  isGranted: boolean
  className?: string
}

export const PermissionBadge: React.FC<PermissionBadgeProps> = ({ label, isGranted, className }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors',
        isGranted
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
          : 'bg-slate-50 text-slate-400 border-slate-200 line-through opacity-70',
        className
      )}
    >
      {isGranted ? (
        <Check className="h-3 w-3 text-emerald-600 shrink-0" />
      ) : (
        <X className="h-3 w-3 text-slate-400 shrink-0" />
      )}
      <span>{label}</span>
    </span>
  )
}
