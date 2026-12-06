import React from 'react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Assignment } from '../../types'
import { Calendar, User, FileText, Download, Eye, Trash2 } from 'lucide-react'
import { formatDateDDMMYYYY } from '../../lib/utils'

interface AssignmentCardProps {
  assignment: Assignment
  onViewClick?: (assignment: Assignment) => void
  onDownloadClick?: (assignment: Assignment) => void
  onDeleteClick?: (assignment: Assignment) => void
}

export const AssignmentCard: React.FC<AssignmentCardProps> = ({
  assignment,
  onViewClick,
  onDownloadClick,
  onDeleteClick,
}) => {
  return (
    <Card className="flex flex-col justify-between space-y-3 p-4 sm:p-5 hover:border-brand-200 transition-all">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200/60">
            {assignment.subject}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/70">
              {assignment.className} - {assignment.section}
            </span>
            {onDeleteClick && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onDeleteClick(assignment)
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Delete Assignment"
                aria-label="Delete Assignment"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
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
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onDownloadClick?.(assignment)
            }}
            className="group inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-50/80 border border-brand-200/80 text-xs font-semibold text-brand-700 hover:bg-brand-500 hover:text-white transition-all"
            title="Click to download assignment PDF"
          >
            <FileText className="h-3.5 w-3.5 text-brand-500 group-hover:text-white shrink-0 transition-colors" />
            <span className="truncate max-w-[210px]">{assignment.attachmentName}</span>
            {assignment.attachmentSize && (
              <span className="text-brand-400 group-hover:text-orange-100 text-[10px]">
                ({assignment.attachmentSize})
              </span>
            )}
            <Download className="h-3 w-3 text-brand-500 group-hover:text-white shrink-0 ml-0.5 transition-colors" />
          </button>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <User className="h-3.5 w-3.5 text-slate-400" />
            <span>{assignment.teacherName}</span>
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-500">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>Uploaded: {formatDateDDMMYYYY(assignment.uploadedDate)}</span>
          </span>
          {assignment.dueDate && (
            <span className="text-[11px] font-medium text-slate-400">
              • Target: {formatDateDDMMYYYY(assignment.dueDate)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {assignment.attachmentName && onDownloadClick && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => onDownloadClick(assignment)}
              leftIcon={<Download className="h-3.5 w-3.5" />}
              className="w-full sm:w-auto"
            >
              Download
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={() => onViewClick?.(assignment)}
            leftIcon={<Eye className="h-3.5 w-3.5" />}
            className="text-xs text-slate-700"
          >
            View
          </Button>
        </div>
      </div>
    </Card>
  )
}
