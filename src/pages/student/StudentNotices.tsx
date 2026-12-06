import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { NoticeCard } from '../../components/cards/NoticeCard'
import { SearchBar } from '../../components/common/SearchBar'
import { FilterBar, FilterOption } from '../../components/common/FilterBar'
import { EmptyState } from '../../components/common/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { PriorityBadge } from '../../components/common/PriorityBadge'
import { StatusBadge } from '../../components/common/StatusBadge'
import { noticeService, doesNoticeMatchAudience } from '../../services/noticeService'
import { useAuthStore } from '../../store/useAuthStore'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { Notice } from '../../types'
import { Bell, Calendar, User, FileText, CheckCircle2, Download } from 'lucide-react'
import { toast } from 'sonner'

export const StudentNotices: React.FC = () => {
  const { user } = useAuthStore()
  const studentClass = user?.studentDetails?.className

  const [notices, setNotices] = useState<Notice[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null)
  const [isApplying, setIsApplying] = useState<string | null>(null)

  useEffect(() => {
    loadNotices()
  }, [studentClass])

  const loadNotices = async () => {
    setIsLoading(true)
    try {
      const list = await noticeService.getNotices()
      const filtered = list.filter((n) => doesNoticeMatchAudience(n.targetAudience, studentClass))
      setNotices(filtered)
    } catch (err) {
      console.warn('Failed to fetch notices:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const filterOptions: FilterOption[] = [
    { label: 'All Notices', value: 'ALL', count: notices.length },
    { label: 'Urgent', value: 'URGENT', count: notices.filter((n) => n.priority === 'URGENT').length },
    { label: 'Events & Registration', value: 'ENROLLMENT', count: notices.filter((n) => n.type === 'ENROLLMENT').length },
    { label: 'Important', value: 'IMPORTANT', count: notices.filter((n) => n.priority === 'IMPORTANT').length },
  ]

  const handleApply = async (noticeId: string) => {
    setIsApplying(noticeId)
    try {
      const updated = await noticeService.applyToNotice(noticeId)
      setNotices((prev) => prev.map((n) => (n.id === noticeId ? updated : n)))
      toast.success('Registration Confirmed!', {
        description: `You are successfully registered for "${updated.title}". Confirmation email sent.`,
      })
    } catch (err: any) {
      toast.error('Registration failed', { description: err.message })
    } finally {
      setIsApplying(null)
    }
  }

  // Filter and search
  const filteredNotices = notices.filter((notice) => {
    const matchesSearch =
      notice.title.toLowerCase().includes(search.toLowerCase()) ||
      notice.description.toLowerCase().includes(search.toLowerCase())

    if (!matchesSearch) return false

    if (activeFilter === 'ALL') return true
    if (activeFilter === 'URGENT') return notice.priority === 'URGENT'
    if (activeFilter === 'IMPORTANT') return notice.priority === 'IMPORTANT'
    if (activeFilter === 'ENROLLMENT') return notice.type === 'ENROLLMENT'

    return true
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="School Circulars & Notices"
        subtitle="Official school administrative announcements, academic circulars, and event registrations"
      />

      {/* Search and Filters */}
      <div className="space-y-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search notices by keyword, topic or author..."
        />
        <FilterBar
          options={filterOptions}
          selected={activeFilter}
          onSelect={setActiveFilter}
        />
      </div>

      {/* Notices Grid */}
      {isLoading ? (
        <div className="p-8 text-center text-xs text-slate-500 font-semibold">
          Loading latest school circulars and notices...
        </div>
      ) : filteredNotices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotices.map((notice) => (
            <NoticeCard
              key={notice.id}
              notice={notice}
              onApply={handleApply}
              onView={(n) => setSelectedNotice(n)}
              isApplying={isApplying === notice.id}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No notices found"
          description="There are no announcements matching your current search or filter criteria."
          icon={<Bell className="h-8 w-8" />}
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('')
            setActiveFilter('ALL')
          }}
        />
      )}

      {/* Notice Detail Modal */}
      {selectedNotice && (
        <Modal
          isOpen={!!selectedNotice}
          onClose={() => setSelectedNotice(null)}
          title={selectedNotice.title}
          size="md"
        >
          <div className="space-y-4 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <PriorityBadge priority={selectedNotice.priority} />
              {selectedNotice.type === 'ENROLLMENT' && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 text-xs font-bold border border-brand-200">
                  Event / Enrollment
                </span>
              )}
              {selectedNotice.type === 'ENROLLMENT' && selectedNotice.enrollmentStatus && (
                <StatusBadge type="enrollment" status={selectedNotice.enrollmentStatus} />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 py-2 border-y border-slate-100">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>Published: {formatDateDDMMYYYY(selectedNotice.publishedDate)}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-slate-400" />
                <span>By: {selectedNotice.publishedBy}</span>
              </span>
              {selectedNotice.deadline && (
                <span className="text-rose-600 font-semibold">
                  Deadline: {formatDateDDMMYYYY(selectedNotice.deadline)}
                </span>
              )}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedNotice.description}
            </p>

            {selectedNotice.attachmentName && (
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-800">
                  <FileText className="h-4 w-4 text-brand-500" />
                  <span>{selectedNotice.attachmentName}</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => {
                    noticeService.downloadNoticeAttachment(selectedNotice)
                    toast.success(`Downloading ${selectedNotice.attachmentName}...`)
                  }}
                >
                  Download
                </Button>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setSelectedNotice(null)}>
                Close
              </Button>
              {selectedNotice.type === 'ENROLLMENT' && selectedNotice.enrollmentStatus === 'NOT_APPLIED' && (
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={isApplying === selectedNotice.id}
                  onClick={() => {
                    handleApply(selectedNotice.id)
                    setSelectedNotice(null)
                  }}
                  leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                >
                  Confirm Registration
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
