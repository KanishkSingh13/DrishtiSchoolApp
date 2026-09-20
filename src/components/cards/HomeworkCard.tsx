import React from 'react'
import { HomeworkItem } from '../../types'
import { FileText, CheckCircle, Circle } from 'lucide-react'
import { cn } from '../../lib/utils'

interface HomeworkCardProps {
  item: HomeworkItem
  onToggleComplete?: (id: string, completed: boolean) => void
  readOnly?: boolean
}

export const HomeworkCard: React.FC<HomeworkCardProps> = ({ item, onToggleComplete, readOnly = false }) => {
  const isDone = !!item.isCompleted

  return (
    <div
      className={cn(
        'group flex items-start gap-3 p-3.5 sm:p-4 rounded-xl border bg-white transition-all duration-200',
        isDone ? 'border-emerald-200/80 bg-emerald-50/20' : 'border-slate-200/80 hover:border-slate-300'
      )}
    >
      {!readOnly && (
        <button
          onClick={() => onToggleComplete?.(item.id, !isDone)}
          aria-label={isDone ? 'Mark as incomplete' : 'Mark as complete'}
          className="mt-0.5 shrink-0 rounded-full p-1 text-slate-400 hover:text-brand-500 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          {isDone ? (
            <CheckCircle className="h-5 w-5 text-emerald-600 fill-emerald-100" />
          ) : (
            <Circle className="h-5 w-5 text-slate-300 hover:text-brand-400" />
          )}
        </button>
      )}

      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-800">
            {item.subject}
          </span>
          {isDone && (
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/50">
              Completed
            </span>
          )}
        </div>

        <p
          className={cn(
            'text-xs sm:text-sm text-slate-800 leading-relaxed break-words',
            isDone && 'line-through text-slate-400'
          )}
        >
          {item.task}
        </p>

        {item.attachmentName && (
          <div className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-brand-600 hover:text-brand-700">
            <FileText className="h-3.5 w-3.5" />
            <span className="truncate max-w-[220px]">{item.attachmentName}</span>
          </div>
        )}
      </div>
    </div>
  )
}
