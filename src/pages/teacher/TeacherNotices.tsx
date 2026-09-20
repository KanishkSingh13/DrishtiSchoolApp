import React, { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { NoticeCard } from '../../components/cards/NoticeCard'
import { noticeService } from '../../services/noticeService'
import { mockNotices } from '../../data/mock/notices'
import { useAuthStore } from '../../store/useAuthStore'
import { Notice, NoticeType, NoticePriority } from '../../types'
import { Plus, Bell, Lock, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'

export const TeacherNotices: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const canPublishNotice = user?.permissions?.canPublishNotice ?? false

  const [notices, setNotices] = useState<Notice[]>(mockNotices)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Form State
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<NoticeType>('NORMAL')
  const [priority, setPriority] = useState<NoticePriority>('NORMAL')
  const [targetClass, setTargetClass] = useState('Class X')
  const [deadline, setDeadline] = useState('')
  const [attachmentName, setAttachmentName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!canPublishNotice) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 mb-4 shadow-sm">
          <Lock className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Notice Publishing Permission Required</h2>
        <p className="text-sm text-slate-500 max-w-md mt-1 mb-6">
          Your staff account does not currently have permissions to broadcast school-wide or class circulars. Contact the administration office to request notice publishing rights.
        </p>
        <Button variant="primary" onClick={() => navigate('/teacher/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    )
  }

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) {
      toast.error('Title and description are required')
      return
    }

    setIsSubmitting(true)
    try {
      const created = await noticeService.createNotice({
        title,
        description,
        type,
        priority,
        publishedBy: user?.name || 'Staff Teacher',
        publisherRole: 'TEACHER',
        targetAudience: [targetClass],
        deadline: deadline || undefined,
        attachmentName: attachmentName ? `${attachmentName}.pdf` : undefined,
      })

      setNotices([created, ...notices])
      setIsModalOpen(false)
      setTitle('')
      setDescription('')
      setAttachmentName('')
      setDeadline('')
      toast.success('Notice Published Successfully!', {
        description: `Broadcasted to ${targetClass} students.`,
      })
    } catch (err: any) {
      toast.error('Failed to publish notice', { description: err.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="School Circulars & Event Notices"
        subtitle="Publish announcements, extracurricular events, and academic circulars"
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {notices.map((notice) => (
          <NoticeCard key={notice.id} notice={notice} />
        ))}
      </div>

      {/* Notice Creation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Publish Circular / Notice"
        size="md"
      >
        <form onSubmit={handlePublish} className="space-y-4 pt-1">
          <Input
            label="Notice Title"
            placeholder="e.g. Science Olympiad 2026 Participation Notice"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Notice Type</label>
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
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Priority Level</label>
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
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Target Audience</label>
              <select
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="Class X">Class X</option>
                <option value="Class IX">Class IX</option>
                <option value="All Classes">All Classes</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Notice Content</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write the full circular announcement..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              required
            />
          </div>

          {type === 'ENROLLMENT' && (
            <Input
              type="date"
              label="Registration Deadline"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          )}

          <Input
            label="Attachment Name (Optional)"
            placeholder="e.g. Schedule_Brochure"
            value={attachmentName}
            onChange={(e) => setAttachmentName(e.target.value)}
            rightIcon={<span className="text-xs text-slate-400">.pdf</span>}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={isSubmitting}>
              Broadcast Notice
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
