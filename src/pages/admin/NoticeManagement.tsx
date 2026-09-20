import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { PriorityBadge } from '../../components/common/PriorityBadge'
import { noticeService } from '../../services/noticeService'
import { Notice, NoticeType, NoticePriority } from '../../types'
import { Bell, Plus, Trash2, Edit2, CheckCircle2, FileText, Download } from 'lucide-react'
import { toast } from 'sonner'

export const NoticeManagement: React.FC = () => {
  const [notices, setNotices] = useState<Notice[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deletingNotice, setDeletingNotice] = useState<Notice | null>(null)

  // Form State
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<NoticeType>('NORMAL')
  const [priority, setPriority] = useState<NoticePriority>('NORMAL')
  const [targetAudience, setTargetAudience] = useState('All Classes')
  const [deadline, setDeadline] = useState('')
  const [attachmentName, setAttachmentName] = useState('')

  useEffect(() => {
    loadNotices()
  }, [])

  const loadNotices = async () => {
    const list = await noticeService.getNotices()
    setNotices(list)
  }

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) {
      toast.error('Please enter title and notice body')
      return
    }

    const created = await noticeService.createNotice({
      title,
      description,
      type,
      priority,
      publishedBy: 'Dr. Sunita Rao (Principal)',
      publisherRole: 'ADMIN',
      targetAudience: [targetAudience],
      deadline: deadline || undefined,
      attachmentName: attachmentName ? `${attachmentName}.pdf` : undefined,
    })

    setNotices([created, ...notices])
    setIsModalOpen(false)
    setTitle('')
    setDescription('')
    setAttachmentName('')
    setDeadline('')
    toast.success('Notice Published to School Portal!')
  }

  const handleDeleteNotice = async () => {
    if (!deletingNotice) return
    await noticeService.deleteNotice(deletingNotice.id)
    toast.success('Notice Deleted')
    setNotices((prev) => prev.filter((n) => n.id !== deletingNotice.id))
    setDeletingNotice(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="School Notice & Circular Operations"
        subtitle="Publish institutional circulars, parent notices, and event registration forms"
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create Notice
          </Button>
        }
      />

      <div className="space-y-3">
        {notices.map((notice) => (
          <Card key={notice.id} className="p-4 sm:p-5 space-y-3 hover:border-brand-200 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <PriorityBadge priority={notice.priority} />
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {notice.type}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Audience: <strong className="text-slate-800">{notice.targetAudience.join(', ')}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">{notice.publishedDate}</span>
                <button
                  onClick={() => setDeletingNotice(notice)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  aria-label="Delete notice"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-slate-900">{notice.title}</h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{notice.description}</p>
            </div>

            {notice.attachmentName && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                <FileText className="h-3.5 w-3.5 text-brand-500" />
                <span>{notice.attachmentName}</span>
              </div>
            )}

            {notice.type === 'ENROLLMENT' && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-brand-600 font-bold">
                  {notice.applicantCount || 0} Registered Applicants
                </span>
                {notice.deadline && (
                  <span className="text-slate-500">Registration closes: {notice.deadline}</span>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Create Notice Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Compose Official Circular"
        size="md"
      >
        <form onSubmit={handleCreateNotice} className="space-y-4 pt-1">
          <Input
            label="Notice Title"
            placeholder="e.g. CBSE Board Registration Verification"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as NoticeType)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="NORMAL">Normal Circular</option>
                <option value="ENROLLMENT">Event / Enrollment</option>
              </select>
            </div>

            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as NoticePriority)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="NORMAL">General (Normal)</option>
                <option value="IMPORTANT">Important</option>
                <option value="URGENT">Urgent Alert</option>
              </select>
            </div>

            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Audience</label>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="All Classes">All Classes</option>
                <option value="Class X">Class X</option>
                <option value="Class IX">Class IX</option>
                <option value="Class XI">Class XI</option>
                <option value="Class XII">Class XII</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Notice Full Body
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide complete circular information..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              required
            />
          </div>

          {type === 'ENROLLMENT' && (
            <Input
              type="date"
              label="Application Deadline"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          )}

          <Input
            label="Attachment Name (Optional)"
            placeholder="e.g. Circular_Schedule"
            value={attachmentName}
            onChange={(e) => setAttachmentName(e.target.value)}
            rightIcon={<span className="text-xs text-slate-400">.pdf</span>}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Broadcast Notice
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deletingNotice}
        onClose={() => setDeletingNotice(null)}
        onConfirm={handleDeleteNotice}
        title="Delete Notice"
        message={`Are you sure you want to permanently delete "${deletingNotice?.title}"? It will be removed from all student and staff feeds.`}
        confirmLabel="Delete Notice"
        isDestructive={true}
      />
    </div>
  )
}
