import React from 'react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { StatusBadge } from '../common/StatusBadge'
import { Assignment } from '../../types'
import { Calendar, User, FileText, UploadCloud, CheckCircle2 } from 'lucide-react'
import { formatDateDDMMYYYY } from '../../lib/utils'

interface AssignmentCardProps {
  assignment: Assignment
  onSubmitClick?: (assignment: Assignment) => void
  onViewClick?: (assignment: Assignment) => void
  isStudent?: boolean
}

export const AssignmentCard: React.FC<AssignmentCardProps> = ({
  assignment,
  onSubmitClick,
  onViewClick,
  isStudent = true,
}) => {
  const isOverdue = assignment.status === 'OVERDUE'
  const isSubmitted = assignment.status === 'SUBMITTED' || assignment.status === 'COMPLETED'

  return (
    <Card className="flex flex-col justify-between space-y-3 p-4 sm:p-5 hover:border-brand-200 transition-all">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200/60">
            {assignment.subject}
          </span>
          <StatusBadge type="assignment" status={assignment.status} />
        </div>

        <h3
          onClick={() => onViewClick?.(assignment)}
          className="text-base font-bold text-slate-900 leading-snug cursor-pointer hover:text-brand-600 transition-colors"
        >
          {assignment.title}
        </h3>

        <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {assignment.description}
        </p>

        {assignment.attachmentName && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
            <FileText className="h-3.5 w-3.5 text-brand-500 shrink-0" />
            <span className="truncate max-w-[200px]">{assignment.attachmentName}</span>
            {assignment.attachmentSize && (
              <span className="text-slate-400 text-[10px]">({assignment.attachmentSize})</span>
            )}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <User className="h-3.5 w-3.5 text-slate-400" />
            <span>{assignment.teacherName}</span>
          </span>
          <span className={`inline-flex items-center gap-1 font-medium ${isOverdue ? 'text-rose-600' : 'text-slate-500'}`}>
            <Calendar className="h-3.5 w-3.5 text-current" />
            <span>Due: {formatDateDDMMYYYY(assignment.dueDate)}</span>
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {isStudent && !isSubmitted && (
            <Button
              size="sm"
              variant={isOverdue ? 'destructive' : 'primary'}
              onClick={() => onSubmitClick?.(assignment)}
              leftIcon={<UploadCloud className="h-3.5 w-3.5" />}
              className="w-full sm:w-auto"
            >
              Submit Work
            </Button>
          )}

          {isStudent && isSubmitted && (
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Turn-in recorded
            </span>
          )}

          <Button
            size="sm"
            variant="ghost"
            onClick={() => onViewClick?.(assignment)}
            className="text-xs text-slate-600 hover:text-slate-900"
          >
            View
          </Button>
        </div>
      </div>
    </Card>
  )
}
