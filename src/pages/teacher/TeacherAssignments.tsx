import React, { useState, useEffect, useRef } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { DateInput } from '../../components/ui/DateInput'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { AssignmentCard } from '../../components/cards/AssignmentCard'
import { assignmentService, formatFileSize } from '../../services/assignmentService'
import { useAuthStore } from '../../store/useAuthStore'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { Assignment } from '../../types'
import { Plus, FileText, UploadCloud, Download, Paperclip, X, Calendar, User } from 'lucide-react'
import { toast } from 'sonner'

export const TeacherAssignments: React.FC = () => {
  const { user } = useAuthStore()
  const teacher = user?.teacherDetails

  const assignedClasses = teacher?.subjectAssignments || [
    { className: 'Class X', section: 'A', subject: 'Mathematics' },
    { className: 'Class X', section: 'B', subject: 'Mathematics' },
    { className: 'Class IX', section: 'C', subject: 'Mathematics' },
  ]

  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [viewingAssignment, setViewingAssignment] = useState<Assignment | null>(null)
  const [deletingAssignment, setDeletingAssignment] = useState<Assignment | null>(null)

  // Form states
  const [selectedClassIdx, setSelectedClassIdx] = useState(0)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; dataUrl: string } | null>(null)
  const [isPublishing, setIsPublishing] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const currentSelection = assignedClasses[selectedClassIdx] || assignedClasses[0]

  useEffect(() => {
    loadAssignments()
  }, [])

  const loadAssignments = async () => {
    setIsLoading(true)
    try {
      const list = await assignmentService.getAssignments()
      setAssignments(list)
    } catch (err) {
      console.warn('Failed to load assignments:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string
      setSelectedFile({
        name: file.name,
        size: formatFileSize(file.size),
        dataUrl,
      })
    }
    reader.readAsDataURL(file)
  }

  const openCreateModal = () => {
    setTitle('')
    setDescription('')
    setDueDate(new Date().toISOString().split('T')[0])
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    setIsCreateModalOpen(true)
  }

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) {
      toast.error('Please enter a title and description')
      return
    }

    setIsPublishing(true)
    try {
      const created = await assignmentService.createAssignment(
        {
          title: title.trim(),
          description: description.trim(),
          dueDate,
          className: currentSelection.className,
          section: currentSelection.section,
          subject: currentSelection.subject,
          teacherName: teacher?.name || user?.name || 'Teacher',
        },
        selectedFile || undefined
      )

      setAssignments([created, ...assignments])
      setIsCreateModalOpen(false)
      setTitle('')
      setDescription('')
      setSelectedFile(null)
      toast.success('Assignment Published!', {
        description: `Worksheet shared with students of ${created.className}-${created.section}.`,
      })
    } catch (err: any) {
      toast.error('Failed to publish assignment', { description: err.message })
    } finally {
      setIsPublishing(false)
    }
  }

  const handleDownload = (assignment: Assignment) => {
    assignmentService.downloadAssignmentAttachment(assignment)
    toast.success(`Downloading ${assignment.attachmentName || `${assignment.title}.pdf`}...`)
  }

  const handleDeleteConfirm = async () => {
    if (!deletingAssignment) return
    try {
      await assignmentService.deleteAssignment(deletingAssignment.id)
      setAssignments((prev) => prev.filter((a) => a.id !== deletingAssignment.id))
      toast.success('Assignment removed')
    } catch {
      toast.error('Failed to remove assignment')
    } finally {
      setDeletingAssignment(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teacher Assignments"
        subtitle="Upload assignment PDFs and publish subject worksheets for your assigned classes"
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={openCreateModal}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Upload Assignment
          </Button>
        }
      />

      {/* Uploaded Assignments List */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
          Published Assignments ({assignments.length})
        </h3>
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500 font-semibold">
            Loading assignments...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignments.map((assignment) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                onViewClick={(a) => setViewingAssignment(a)}
                onDownloadClick={handleDownload}
                onDeleteClick={(a) => setDeletingAssignment(a)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Assignment Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Upload & Publish Assignment"
        description="Only assigned classes and subjects are accessible"
        size="md"
      >
        <form onSubmit={handlePublish} className="space-y-4 pt-1">
          {/* Target Class / Subject Select (Restricted to teacher's assignments) */}
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Assigned Class & Subject
            </label>
            <select
              value={selectedClassIdx}
              onChange={(e) => setSelectedClassIdx(Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              {assignedClasses.map((item, idx) => (
                <option key={idx} value={idx}>
                  {item.className} - Section {item.section} ({item.subject})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Assignment Title"
            placeholder="e.g. Chapter 4 NCERT Exemplar Problems"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Description & Specific Instructions
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail out question numbers, practice topics, and guidelines..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              required
            />
          </div>

          <DateInput
            label="Target Completion Date"
            value={dueDate}
            onChange={setDueDate}
            required
          />

          {/* Local PDF / Document File Upload */}
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Assignment PDF / Worksheet</span>
              <span className="text-[11px] font-normal text-slate-400">PDF, DOCX, Images, etc.</span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,*/*"
              onChange={handleFileChange}
              className="hidden"
              id="teacher-assignment-pdf-input"
            />

            {!selectedFile ? (
              <label
                htmlFor="teacher-assignment-pdf-input"
                className="flex items-center justify-center gap-2 p-3.5 rounded-xl border-2 border-dashed border-slate-200 hover:border-brand-400 bg-slate-50/60 hover:bg-orange-50/40 text-xs font-semibold text-slate-600 hover:text-brand-600 cursor-pointer transition-colors"
              >
                <UploadCloud className="h-4 w-4 text-brand-500" />
                <span>Upload assignment PDF</span>
              </label>
            ) : (
              <div className="flex items-center justify-between p-2.5 rounded-xl border border-brand-200 bg-orange-50/70 text-xs font-medium text-slate-800">
                <div className="flex items-center gap-2 truncate">
                  <Paperclip className="h-4 w-4 text-brand-500 shrink-0" />
                  <span className="font-semibold text-brand-700 truncate">{selectedFile.name}</span>
                  <span className="text-slate-400 text-[11px] shrink-0">({selectedFile.size})</span>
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
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              isLoading={isPublishing}
              leftIcon={<UploadCloud className="h-4 w-4" />}
            >
              Publish Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Assignment Details Modal */}
      {viewingAssignment && (
        <Modal
          isOpen={!!viewingAssignment}
          onClose={() => setViewingAssignment(null)}
          title={viewingAssignment.title}
          size="md"
        >
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 border border-brand-200/70">
                {viewingAssignment.subject} • {viewingAssignment.className}-{viewingAssignment.section}
              </span>
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Uploaded: {formatDateDDMMYYYY(viewingAssignment.uploadedDate)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-slate-500 py-2 border-y border-slate-100">
              <div>
                <p className="text-[11px] font-semibold text-slate-400">Published By</p>
                <p className="font-bold text-slate-800 text-sm mt-0.5 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  {viewingAssignment.teacherName}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-400">Target Completion Date</p>
                <p className="font-bold text-slate-800 text-sm mt-0.5">
                  {formatDateDDMMYYYY(viewingAssignment.dueDate)}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Instructions</p>
              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100 whitespace-pre-line">
                {viewingAssignment.description}
              </p>
            </div>

            {viewingAssignment.attachmentName && (
              <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-brand-200/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 min-w-0">
                  <FileText className="h-4 w-4 text-brand-500 shrink-0" />
                  <span className="truncate">{viewingAssignment.attachmentName}</span>
                  {viewingAssignment.attachmentSize && (
                    <span className="text-slate-400 font-normal shrink-0">
                      ({viewingAssignment.attachmentSize})
                    </span>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => handleDownload(viewingAssignment)}
                >
                  Download PDF
                </Button>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setViewingAssignment(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={!!deletingAssignment}
        onClose={() => setDeletingAssignment(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Assignment"
        message={`Are you sure you want to remove "${deletingAssignment?.title}"? Students will no longer be able to view or download it.`}
        confirmLabel="Delete Assignment"
        isDestructive={true}
      />
    </div>
  )
}
