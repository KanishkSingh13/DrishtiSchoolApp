import React, { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { DateInput } from '../../components/ui/DateInput'
import { Modal } from '../../components/ui/Modal'
import { AssignmentCard } from '../../components/cards/AssignmentCard'
import { assignmentService } from '../../services/assignmentService'
import { mockAssignments } from '../../data/mock/assignments'
import { useAuthStore } from '../../store/useAuthStore'
import { Assignment } from '../../types'
import { Plus, FileText, UploadCloud, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

export const TeacherAssignments: React.FC = () => {
  const { user } = useAuthStore()
  const teacher = user?.teacherDetails

  const assignedClasses = teacher?.subjectAssignments || [
    { className: 'Class X', section: 'A', subject: 'Mathematics' },
    { className: 'Class X', section: 'B', subject: 'Mathematics' },
    { className: 'Class IX', section: 'C', subject: 'Mathematics' },
  ]

  const [assignments, setAssignments] = useState<Assignment[]>(mockAssignments)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // Form states
  const [selectedClassIdx, setSelectedClassIdx] = useState(0)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('2026-09-28')
  const [attachmentName, setAttachmentName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const currentSelection = assignedClasses[selectedClassIdx] || assignedClasses[0]

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) {
      toast.error('Please enter a title and description')
      return
    }

    setIsSubmitting(true)
    try {
      const created = await assignmentService.createAssignment({
        title,
        description,
        dueDate,
        className: currentSelection.className,
        section: currentSelection.section,
        subject: currentSelection.subject,
        teacherName: teacher?.name || user?.name || 'Teacher',
        attachmentName: attachmentName ? `${attachmentName}.pdf` : undefined,
        attachmentSize: attachmentName ? '1.2 MB' : undefined,
      })

      setAssignments([created, ...assignments])
      setIsCreateModalOpen(false)
      setTitle('')
      setDescription('')
      setAttachmentName('')
      toast.success('Assignment Published!', {
        description: `Worksheet dispatched to students of ${created.className}-${created.section}.`,
      })
    } catch (err: any) {
      toast.error('Failed to create assignment', { description: err.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teacher Assignments"
        subtitle="Create, schedule, and review student worksheet submissions"
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create Assignment
          </Button>
        }
      />

      {/* Uploaded Assignments List */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">Active Worksheets</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.map((assignment) => (
            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              isStudent={false}
              onViewClick={(a) => {
                toast.info(`Reviewing submissions for ${a.title}`)
              }}
            />
          ))}
        </div>
      </div>

      {/* Create Assignment Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create & Publish Assignment"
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
              placeholder="Detail out question numbers, formatting criteria, and guidelines..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DateInput
              label="Submission Due Date"
              value={dueDate}
              onChange={setDueDate}
              required
            />

            <Input
              label="Attachment Name (Optional)"
              placeholder="e.g. Quadratic_Question_Bank"
              value={attachmentName}
              onChange={(e) => setAttachmentName(e.target.value)}
              rightIcon={<span className="text-xs text-slate-400">.pdf</span>}
            />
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
              isLoading={isSubmitting}
              leftIcon={<UploadCloud className="h-4 w-4" />}
            >
              Publish Assignment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
