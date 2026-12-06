import React, { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { AssignmentCard } from '../../components/cards/AssignmentCard'
import { FilterBar, FilterOption } from '../../components/common/FilterBar'
import { EmptyState } from '../../components/common/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { StatusBadge } from '../../components/common/StatusBadge'
import { assignmentService } from '../../services/assignmentService'
import { mockAssignments } from '../../data/mock/assignments'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { Assignment, AssignmentStatus } from '../../types'
import { FileText, UploadCloud, CheckCircle2, Download, AlertCircle, FileCheck } from 'lucide-react'
import { toast } from 'sonner'

export const StudentAssignments: React.FC = () => {
  const [assignments, setAssignments] = useState<Assignment[]>(mockAssignments)
  const [activeFilter, setActiveFilter] = useState<AssignmentStatus | 'ALL'>('ALL')
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  const [submissionModalAssignment, setSubmissionModalAssignment] = useState<Assignment | null>(null)

  const [fileName, setFileName] = useState('')
  const [remarks, setRemarks] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const filterOptions: FilterOption[] = [
    { label: 'All Assignments', value: 'ALL', count: assignments.length },
    { label: 'Pending', value: 'PENDING', count: assignments.filter((a) => a.status === 'PENDING').length },
    { label: 'Submitted', value: 'SUBMITTED', count: assignments.filter((a) => a.status === 'SUBMITTED').length },
    { label: 'Overdue', value: 'OVERDUE', count: assignments.filter((a) => a.status === 'OVERDUE').length },
    { label: 'Completed', value: 'COMPLETED', count: assignments.filter((a) => a.status === 'COMPLETED').length },
  ]

  const filtered = assignments.filter((a) => {
    if (activeFilter === 'ALL') return true
    return a.status === activeFilter
  })

  const handleOpenSubmitModal = (assignment: Assignment) => {
    setSubmissionModalAssignment(assignment)
    setFileName(`Aarav_${assignment.subject.replace(/\s+/g, '_')}_Solution.pdf`)
    setRemarks('')
  }

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!submissionModalAssignment) return
    setIsSubmitting(true)

    try {
      const updated = await assignmentService.submitAssignment(submissionModalAssignment.id, {
        fileName: fileName || 'Solution_Document.pdf',
        remarks,
      })

      setAssignments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      setSubmissionModalAssignment(null)
      toast.success('Assignment Submitted Successfully!', {
        description: `Your work for "${updated.title}" has been handed in to ${updated.teacherName}.`,
      })
    } catch (err: any) {
      toast.error('Submission failed', { description: err.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Assignments"
        subtitle="Subject tasks, project worksheets, and teacher submissions"
      />

      {/* Filter Tabs */}
      <FilterBar
        options={filterOptions}
        selected={activeFilter}
        onSelect={(val) => setActiveFilter(val as any)}
      />

      {/* Assignments List */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((assignment) => (
            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              onSubmitClick={handleOpenSubmitModal}
              onViewClick={(a) => setSelectedAssignment(a)}
              isStudent={true}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={`No ${activeFilter.toLowerCase()} assignments`}
          description="Great job! You have no assignments in this category right now."
          icon={<FileText className="h-8 w-8" />}
          actionLabel="View All"
          onAction={() => setActiveFilter('ALL')}
        />
      )}

      {/* View Assignment Modal */}
      {selectedAssignment && (
        <Modal
          isOpen={!!selectedAssignment}
          onClose={() => setSelectedAssignment(null)}
          title={selectedAssignment.title}
          size="md"
        >
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700">
                {selectedAssignment.subject} • {selectedAssignment.className}-{selectedAssignment.section}
              </span>
              <StatusBadge type="assignment" status={selectedAssignment.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-slate-500 py-2 border-y border-slate-100">
              <div>
                <p className="text-[11px] font-semibold text-slate-400">Assigned By</p>
                <p className="font-bold text-slate-800 text-sm mt-0.5">{selectedAssignment.teacherName}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-400">Due Date</p>
                <p className="font-bold text-rose-600 text-sm mt-0.5">{formatDateDDMMYYYY(selectedAssignment.dueDate)}</p>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Task Instructions</p>
              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                {selectedAssignment.description}
              </p>
            </div>

            {selectedAssignment.attachmentName && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-800">
                  <FileText className="h-4 w-4 text-brand-500" />
                  <span>{selectedAssignment.attachmentName}</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => toast.success(`Downloading ${selectedAssignment.attachmentName}...`)}
                >
                  Download
                </Button>
              </div>
            )}

            {selectedAssignment.studentSubmission && (
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Submitted Work</span>
                </div>
                <p className="text-slate-700 font-medium">{selectedAssignment.studentSubmission.fileName}</p>
                <p className="text-slate-500 text-[11px]">Turned in: {formatDateDDMMYYYY(selectedAssignment.studentSubmission.submittedAt)}</p>
                {selectedAssignment.studentSubmission.remarks && (
                  <p className="text-slate-600 italic mt-1">"{selectedAssignment.studentSubmission.remarks}"</p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setSelectedAssignment(null)}>
                Close
              </Button>
              {(selectedAssignment.status === 'PENDING' || selectedAssignment.status === 'OVERDUE') && (
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<UploadCloud className="h-3.5 w-3.5" />}
                  onClick={() => {
                    setSelectedAssignment(null)
                    handleOpenSubmitModal(selectedAssignment)
                  }}
                >
                  Submit Solution
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Submit Assignment Modal */}
      {submissionModalAssignment && (
        <Modal
          isOpen={!!submissionModalAssignment}
          onClose={() => setSubmissionModalAssignment(null)}
          title="Submit Assignment Solution"
          description={`Submitting work for: ${submissionModalAssignment.title}`}
          size="md"
        >
          <form onSubmit={handleConfirmSubmit} className="space-y-4 pt-1">
            <div className="p-4 border-2 border-dashed border-brand-300 rounded-2xl bg-brand-50/40 text-center space-y-2">
              <UploadCloud className="h-8 w-8 text-brand-500 mx-auto" />
              <div>
                <p className="text-sm font-bold text-slate-800">Upload PDF, DOCX or ZIP solution file</p>
                <p className="text-xs text-slate-500">Maximum file size 25MB</p>
              </div>
              <div className="pt-2">
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="Solution file name"
                  className="h-10 text-xs px-3 rounded-xl border border-slate-300 w-full max-w-sm bg-white"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                Remarks or Notes to Teacher (Optional)
              </label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add any context or clarification regarding your submission..."
                rows={3}
                className="w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setSubmissionModalAssignment(null)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                type="submit"
                isLoading={isSubmitting}
                leftIcon={<FileCheck className="h-4 w-4" />}
              >
                Hand In Assignment
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
