import React from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

interface LoadingStateProps {
  message?: string
  skeletonCount?: number
  type?: 'spinner' | 'card' | 'table'
  className?: string
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading data...',
  skeletonCount = 3,
  type = 'card',
  className,
}) => {
  if (type === 'spinner') {
    return (
      <div className={cn('flex flex-col items-center justify-center p-12 space-y-3', className)}>
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        <p className="text-xs font-medium text-slate-500">{message}</p>
      </div>
    )
  }

  return (
    <div className={cn('space-y-3 w-full', className)}>
      {Array.from({ length: skeletonCount }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-slate-200/70 bg-white p-4 sm:p-5 shadow-soft-sm animate-pulse space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-1/3 bg-slate-200 rounded-md" />
            <div className="h-5 w-16 bg-slate-200 rounded-full" />
          </div>
          <div className="h-3 w-2/3 bg-slate-100 rounded-md" />
          <div className="h-3 w-1/2 bg-slate-100 rounded-md" />
          <div className="flex justify-between items-center pt-2 border-t border-slate-100">
            <div className="h-3 w-20 bg-slate-100 rounded-md" />
            <div className="h-8 w-24 bg-slate-200 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  )
}
