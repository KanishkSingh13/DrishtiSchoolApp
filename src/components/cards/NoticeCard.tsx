import React from 'react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { PriorityBadge } from '../common/PriorityBadge'
import { StatusBadge } from '../common/StatusBadge'
import { Notice } from '../../types'
import { noticeService } from '../../services/noticeService'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { Calendar, User, FileText, CheckCircle2, Download } from 'lucide-react'
import { toast } from 'sonner'

interface NoticeCardProps {
  notice: Notice
  onApply?: (id: string) => void
  onView?: (notice: Notice) => void
  isApplying?: boolean
}

export const NoticeCard: React.FC<NoticeCardProps> = ({ notice, onApply, onView, isApplying }) => {
  return (
    <Card className="flex flex-col justify-between space-y-3 p-4 sm:p-5 hover:border-brand-200 transition-colors">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PriorityBadge priority={notice.priority} />
            {notice.type === 'ENROLLMENT' && (
              <span className="inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 border border-brand-200/60">
                Event / Enrollment
              </span>
            )}
          </div>
          {notice.type === 'ENROLLMENT' && notice.enrollmentStatus && (
            <StatusBadge type="enrollment" status={notice.enrollmentStatus} />
          )}
        </div>

        <h3
          onClick={() => onView?.(notice)}
          className="text-base font-bold text-slate-900 leading-snug cursor-pointer hover:text-brand-600 transition-colors"
        >
          {notice.title}
        </h3>

        <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
          {notice.description}
        </p>

        {notice.attachmentName && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              noticeService.downloadNoticeAttachment(notice)
              toast.info(`Downloading attachment: ${notice.attachmentName}`)
            }}
            className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-50 border border-brand-200/80 text-xs font-semibold text-brand-700 hover:bg-brand-500 hover:text-white transition-all text-left"
            title="Click to download attachment"
          >
            <FileText className="h-3.5 w-3.5 text-brand-500 group-hover:text-white shrink-0 transition-colors" />
            <span className="truncate max-w-[200px]">{notice.attachmentName}</span>
            <Download className="h-3 w-3 text-brand-400 group-hover:text-white shrink-0 ml-0.5 transition-colors" />
          </button>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{formatDateDDMMYYYY(notice.publishedDate)}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <User className="h-3.5 w-3.5 text-slate-400" />
            <span className="truncate max-w-[150px]">{notice.publishedBy}</span>
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {notice.type === 'ENROLLMENT' && notice.enrollmentStatus === 'NOT_APPLIED' && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => onApply?.(notice.id)}
              isLoading={isApplying}
              leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
              className="w-full sm:w-auto"
            >
              Apply / Register
            </Button>
          )}

          {notice.type === 'ENROLLMENT' && notice.enrollmentStatus === 'APPLIED' && (
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Registered
            </span>
          )}

          <Button
            size="sm"
            variant="ghost"
            onClick={() => onView?.(notice)}
            className="text-xs text-slate-600 hover:text-slate-900"
          >
            Details
          </Button>
        </div>
      </div>
    </Card>
  )
}
