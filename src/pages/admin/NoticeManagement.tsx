import React, { useState, useEffect, useRef } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { DateInput } from '../../components/ui/DateInput'
import { Modal } from '../../components/ui/Modal'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { PriorityBadge } from '../../components/common/PriorityBadge'
import { noticeService } from '../../services/noticeService'
import { Notice, NoticeType, NoticePriority } from '../../types'
import { Plus, Trash2, Edit2, FileText, Download, Paperclip, X, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'

export const NoticeManagement: React.FC = () => {
  const [notices, setNotices] = useState<Notice[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null)
  const [deletingNotice, setDeletingNotice] = useState<Notice | null>(null)

  // Form State (Create / Edit)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<NoticeType>('NORMAL')
  const [priority, setPriority] = useState<NoticePriority>('NORMAL')
  const [targetAudience, setTargetAudience] = useState('All Classes')
  const [deadline, setDeadline] = useState('')
  const [selectedFile, setSelectedFile] = useState<{ name: string; dataUrl: string } | null>(null)
  const [existingAttachmentName, setExistingAttachmentName] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const editFileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadNotices()
  }, [])

  const loadNotices = async () => {
    const list = await noticeService.getNotices()
    setNotices(list)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Read file as base64 data URL
    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string
      setSelectedFile({
        name: file.name,
        dataUrl,
      })
    }
    reader.readAsDataURL(file)
  }

  const openCreateModal = () => {
    setTitle('')
    setDescription('')
    setType('NORMAL')
    setPriority('NORMAL')
    setTargetAudience('All Classes')
    setDeadline('')
    setSelectedFile(null)
    setExistingAttachmentName(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    setIsModalOpen(true)
  }

  const openEditModal = (notice: Notice) => {
    setEditingNotice(notice)
    setTitle(notice.title)
    setDescription(notice.description)
    setType(notice.type)
    setPriority(notice.priority)
    setTargetAudience(notice.targetAudience[0] || 'All Classes')
    setDeadline(notice.deadline || '')
    setSelectedFile(null)
    setExistingAttachmentName(notice.attachmentName || null)
    if (editFileInputRef.current) editFileInputRef.current.value = ''
    setIsEditModalOpen(true)
  }

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) {
      toast.error('Please enter title and notice body')
      return
    }

    try {
      const created = await noticeService.createNotice(
        {
          title,
          description,
          type,
          priority,
          publishedBy: 'Dr. Sunita Rao (Principal)',
          publisherRole: 'ADMIN',
          targetAudience: [targetAudience],
          deadline: deadline || undefined,
        },
        selectedFile || undefined
      )

      setNotices([created, ...notices])
      setIsModalOpen(false)
      setSelectedFile(null)
      toast.success('Notice Published and Saved to Database!')
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create notice')
    }
  }

  const handleUpdateNotice = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingNotice) return
    if (!title.trim() || !description.trim()) {
      toast.error('Please enter title and notice body')
      return
    }

    try {
      const updated = await noticeService.updateNotice(
        editingNotice.id,
        {
          title,
          description,
          type,
          priority,
          targetAudience: [targetAudience],
          deadline: deadline || undefined,
          attachmentName: selectedFile ? selectedFile.name : existingAttachmentName || undefined,
        },
        selectedFile || undefined
      )

      setNotices((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
      setIsEditModalOpen(false)
      setEditingNotice(null)
      setSelectedFile(null)
      toast.success('Notice updated successfully in Database!')
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update notice')
    }
  }

  const handleDeleteNotice = async () => {
    if (!deletingNotice) return
    try {
      await noticeService.deleteNotice(deletingNotice.id)
      setNotices((prev) => prev.filter((n) => n.id !== deletingNotice.id))
      toast.success('Notice Deleted from Database!')
    } catch (err: any) {
      toast.error('Failed to delete notice')
    } finally {
      setDeletingNotice(null)
    }
  }

  const handleDownload = (notice: Notice, e: React.MouseEvent) => {
    e.stopPropagation()
    noticeService.downloadNoticeAttachment(notice)
    toast.info(`Downloading attachment: ${notice.attachmentName}`)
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
            onClick={openCreateModal}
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
                <span className="text-xs text-slate-400">{formatDateDDMMYYYY(notice.publishedDate)}</span>
                <button
                  onClick={() => openEditModal(notice)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                  title="Edit notice"
                  aria-label="Edit notice"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setDeletingNotice(notice)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Delete notice"
                  aria-label="Delete notice"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-slate-900">{notice.title}</h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">{notice.description}</p>
            </div>

            {notice.attachmentName && (
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={(e) => handleDownload(notice, e)}
                  className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-50/80 border border-brand-200/80 text-xs font-semibold text-brand-700 hover:bg-brand-500 hover:text-white transition-all shadow-xs"
                >
                  <FileText className="h-4 w-4 text-brand-500 group-hover:text-white shrink-0 transition-colors" />
                  <span className="max-w-[240px] truncate">{notice.attachmentName}</span>
                  <Download className="h-3.5 w-3.5 text-brand-400 group-hover:text-white shrink-0 ml-1 transition-colors" />
                </button>
                <span className="text-[11px] text-slate-400 font-medium">(Click to download)</span>
              </div>
            )}

            {notice.type === 'ENROLLMENT' && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-brand-600 font-bold">
                  {notice.applicantCount || 0} Registered Applicants
                </span>
                {notice.deadline && (
                  <span className="text-slate-500">Registration closes: {formatDateDDMMYYYY(notice.deadline)}</span>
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="All Classes">All Classes</option>
                <option value="Class X">Class X</option>
                <option value="Class XII">Class XII</option>
                <option value="Class IX">Class IX</option>
                <option value="Class XI">Class XI</option>
                <option value="Class I to V">Class I to V</option>
                <option value="Class VI to VIII">Class VI to VIII</option>
                <option value="Class IX to XII">Class IX to XII</option>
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
            <DateInput
              label="Application Deadline"
              value={deadline}
              onChange={setDeadline}
              required
            />
          )}

          {/* Local File Attachment Input */}
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Attachment Document / Image (Optional)</span>
              <span className="text-[11px] font-normal text-slate-400">PDF, DOCX, JPEG, PNG, etc.</span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="*/*"
              onChange={handleFileChange}
              className="hidden"
              id="create-notice-file-input"
            />

            {!selectedFile ? (
              <label
                htmlFor="create-notice-file-input"
                className="flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-slate-200 hover:border-brand-400 bg-slate-50/60 hover:bg-orange-50/40 text-xs font-semibold text-slate-600 hover:text-brand-600 cursor-pointer transition-colors"
              >
                <UploadCloud className="h-4 w-4 text-brand-500" />
                <span>Choose file from your local PC</span>
              </label>
            ) : (
              <div className="flex items-center justify-between p-2.5 rounded-xl border border-brand-200 bg-orange-50/70 text-xs font-medium text-slate-800">
                <div className="flex items-center gap-2 truncate">
                  <Paperclip className="h-4 w-4 text-brand-500 shrink-0" />
                  <span className="font-semibold text-brand-700 truncate">{selectedFile.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  className="p-1 rounded-lg hover:bg-orange-100 text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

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

      {/* Edit Notice Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit School Circular"
        size="md"
      >
        <form onSubmit={handleUpdateNotice} className="space-y-4 pt-1">
          <Input
            label="Notice Title"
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="All Classes">All Classes</option>
                <option value="Class X">Class X</option>
                <option value="Class XII">Class XII</option>
                <option value="Class IX">Class IX</option>
                <option value="Class XI">Class XI</option>
                <option value="Class I to V">Class I to V</option>
                <option value="Class VI to VIII">Class VI to VIII</option>
                <option value="Class IX to XII">Class IX to XII</option>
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
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              required
            />
          </div>

          {type === 'ENROLLMENT' && (
            <DateInput
              label="Application Deadline"
              value={deadline}
              onChange={setDeadline}
              required
            />
          )}

          {/* Attachment management in Edit Modal */}
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Attachment</span>
              <span className="text-[11px] font-normal text-slate-400">Any file from PC</span>
            </label>

            <input
              ref={editFileInputRef}
              type="file"
              accept="*/*"
              onChange={handleFileChange}
              className="hidden"
              id="edit-notice-file-input"
            />

            {selectedFile ? (
              <div className="flex items-center justify-between p-2.5 rounded-xl border border-brand-200 bg-orange-50/70 text-xs font-medium text-slate-800">
                <div className="flex items-center gap-2 truncate">
                  <Paperclip className="h-4 w-4 text-brand-500 shrink-0" />
                  <span className="font-semibold text-brand-700 truncate">{selectedFile.name} (New)</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null)
                    if (editFileInputRef.current) editFileInputRef.current.value = ''
                  }}
                  className="p-1 rounded-lg hover:bg-orange-100 text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : existingAttachmentName ? (
              <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="h-4 w-4 text-brand-500 shrink-0" />
                  <span className="font-medium truncate">{existingAttachmentName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="edit-notice-file-input"
                    className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-brand-600 hover:bg-orange-50 cursor-pointer"
                  >
                    Replace
                  </label>
                  <button
                    type="button"
                    onClick={() => setExistingAttachmentName(null)}
                    className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                    title="Remove attachment"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="edit-notice-file-input"
                className="flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-slate-200 hover:border-brand-400 bg-slate-50/60 hover:bg-orange-50/40 text-xs font-semibold text-slate-600 hover:text-brand-600 cursor-pointer transition-colors"
              >
                <UploadCloud className="h-4 w-4 text-brand-500" />
                <span>Upload attachment from PC</span>
              </label>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Save Changes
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
        message={`Are you sure you want to permanently delete "${deletingNotice?.title}"? It will be removed from the database and all student and staff feeds.`}
        confirmLabel="Delete Notice"
        isDestructive={true}
      />
    </div>
  )
}
